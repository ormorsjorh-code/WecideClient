import { world, system } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const PREFIX = "§5[WECIDE]§r ";
const SETTINGS_KEY = "wecide:settings";
const WAYPOINT_KEY = "wecide:waypoints";
const TICK_INTERVAL = 20;

function readJson(key, fallback) {
  try {
    const raw = world.getDynamicProperty(key);
    return typeof raw === "string" ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  world.setDynamicProperty(key, JSON.stringify(value));
}

function playerJson(player, key, fallback) {
  try {
    const raw = player.getDynamicProperty(key);
    return typeof raw === "string" ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function savePlayerJson(player, key, value) {
  player.setDynamicProperty(key, JSON.stringify(value));
}

function settingsFor(player) {
  return playerJson(player, SETTINGS_KEY, {
    coordinates: true,
    dimension: true,
    clock: false,
    health: true,
    hunger: true,
    healthAlerts: true,
    hungerAlerts: true
  });
}

function tell(player, message) {
  player.sendMessage(PREFIX + message);
}

function dimensionName(id) {
  if (id === "minecraft:overworld") return "Overworld";
  if (id === "minecraft:nether") return "Nether";
  if (id === "minecraft:the_end") return "The End";
  return id;
}

function openSettings(player) {
  const s = settingsFor(player);
  new ModalFormData()
    .title("WECIDE • HUD settings")
    .toggle("Coordinates", s.coordinates)
    .toggle("Dimension", s.dimension)
    .toggle("World time", s.clock)
    .toggle("Show health", s.health)
    .toggle("Show hunger", s.hunger)
    .toggle("Health warnings", s.healthAlerts)
    .toggle("Hunger warnings", s.hungerAlerts)
    .show(player)
    .then(result => {
      if (result.canceled || !result.formValues) return;
      const [coordinates, dimension, clock, health, hunger, healthAlerts, hungerAlerts] = result.formValues;
      savePlayerJson(player, SETTINGS_KEY, {
        coordinates, dimension, clock, health, hunger, healthAlerts, hungerAlerts
      });
      tell(player, "Settings saved.");
    })
    .catch(() => tell(player, "Could not open settings."));
}

function openWaypoints(player) {
  const points = playerJson(player, WAYPOINT_KEY, {});
  const form = new ActionFormData().title("WECIDE • Waypoints")
    .body("Save your current position and view saved coordinates. WECIDE does not teleport you.")
    .button("Save HOME")
    .button("Save point A")
    .button("Save point B")
    .button("Save point C")
    .button("Show saved waypoints")
    .button("Back");
  form.show(player).then(result => {
    if (result.canceled) return;
    if (result.selection >= 0 && result.selection <= 3) {
      const p = player.location;
      const name = ["HOME", "A", "B", "C"][result.selection];
      points[name] = { x: Math.floor(p.x), y: Math.floor(p.y), z: Math.floor(p.z), dimension: player.dimension.id };
      savePlayerJson(player, WAYPOINT_KEY, points);
      tell(player, name + " saved.");
    } else if (result.selection === 4) {
      const entries = Object.entries(points);
      if (!entries.length) return tell(player, "No saved waypoints yet.");
      tell(player, entries.map(([name, p]) =>
        name + ": " + p.x + ", " + p.y + ", " + p.z + " (" + dimensionName(p.dimension) + ")"
      ).join("\n"));
    } else if (result.selection === 5) {
      openMain(player);
    }
  }).catch(() => tell(player, "Could not open waypoints."));
}


function showStatus(player) {
  const h = player.getComponent("minecraft:health");
  const f = player.getComponent("minecraft:player.hunger");
  tell(player, "Health: " + (h ? h.currentValue : "unavailable") + " • Hunger: " + (f ? f.currentValue : "unavailable"));
}

function openMain(player) {
  new ActionFormData()
    .title("§5WECIDE")
    .body("Bedrock utilities • Choose a section")
    .button("HUD settings")
    .button("Waypoints")
    .button("Quick status")
    .button("About")
    .show(player)
    .then(result => {
      if (result.canceled) return;
      if (result.selection === 0) openSettings(player);
      if (result.selection === 1) openWaypoints(player);
      if (result.selection === 2) showStatus(player);
      if (result.selection === 3) tell(player, "WECIDE prototype • Supported Bedrock Script API only.");
    })
    .catch(() => tell(player, "Could not open menu."));
}

world.afterEvents.itemUse.subscribe(event => {
  if (event.itemStack.typeId !== "minecraft:compass") return;
  const player = event.source;
  if (!player || player.typeId !== "minecraft:player") return;
  openMain(player);
});

system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const s = settingsFor(player);
    const p = player.location;
    const parts = [];
    if (s.coordinates) parts.push("§dXYZ §f" + Math.floor(p.x) + " " + Math.floor(p.y) + " " + Math.floor(p.z));
    if (s.dimension) parts.push("§d" + dimensionName(player.dimension.id));
    if (s.clock) parts.push("§dDay §f" + world.getDay());
    if (s.health) { const h = player.getComponent("minecraft:health"); if (h) parts.push("§cHP §f" + Math.ceil(h.currentValue)); }
    if (s.hunger) { const f = player.getComponent("minecraft:player.hunger"); if (f) parts.push("§6Food §f" + Math.ceil(f.currentValue)); }
    if (parts.length) player.onScreenDisplay.setActionBar(parts.join(" §8|§r "));

    if (s.healthAlerts) {
      const health = player.getComponent("minecraft:health");
      if (health && health.currentValue <= 6 && health.currentValue > 0) {
        const last = player.getDynamicProperty("wecide:last_health_alert");
        if (last !== world.getDay() + ":" + Math.floor(world.getAbsoluteTime() / 100)) {
          player.sendMessage("§c[WECIDE] Low health!");
          player.setDynamicProperty("wecide:last_health_alert", world.getDay() + ":" + Math.floor(world.getAbsoluteTime() / 100));
        }
      }
    }

    if (s.hungerAlerts) {
      const hunger = player.getComponent("minecraft:player.hunger");
      if (hunger && hunger.currentValue <= 6) {
        const last = player.getDynamicProperty("wecide:last_hunger_alert");
        const bucket = Math.floor(world.getAbsoluteTime() / 200);
        if (last !== bucket) {
          player.sendMessage("§6[WECIDE] Hunger is low.");
          player.setDynamicProperty("wecide:last_hunger_alert", bucket);
        }
      }
    }
  }
}, TICK_INTERVAL);

world.afterEvents.playerSpawn.subscribe(event => {
  if (event.initialSpawn) {
    event.player.sendMessage(PREFIX + "Loaded. Use a compass to open the menu.");
  }
});