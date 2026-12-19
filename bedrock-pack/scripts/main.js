import { world, system, EquipmentSlot } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";

const PREFIX_DEFAULT = "§5[WECIDE]§r ";
const SETTINGS_KEY = "wecide:settings";
const WAYPOINT_KEY = "wecide:waypoints";
const PROFILE_KEY = "wecide:profiles";
const TICK_INTERVAL = 20;
const DEFAULTS = {
  coordinates: true, dimension: true, clock: false, health: true, hunger: true,
  healthAlerts: true, hungerAlerts: true, armor: false, heldItem: false,
  effects: false, heading: false, waypointDistance: false, compact: true,
  welcome: true, prefix: PREFIX_DEFAULT, language: "ru", profile: 1,
  refreshSeconds: 1, durabilityAlerts: true, durabilityThreshold: 20
};
const SLOT_NAMES = ["Head", "Chest", "Legs", "Feet", "Offhand"];

function parseJson(raw, fallback) {
  try { return typeof raw === "string" ? JSON.parse(raw) : fallback; } catch { return fallback; }
}
function pget(player, key, fallback) { return parseJson(player.getDynamicProperty(key), fallback); }
function pset(player, key, value) { player.setDynamicProperty(key, JSON.stringify(value)); }
function settingsFor(player) { return { ...DEFAULTS, ...pget(player, SETTINGS_KEY, {}) }; }
function saveSettings(player, settings) { pset(player, SETTINGS_KEY, settings); }
function prefix(player) { return settingsFor(player).prefix || PREFIX_DEFAULT; }
function tell(player, message) { player.sendMessage(prefix(player) + message); }
function lang(s, ru, en) { return s.language === "ru" ? ru : en; }
function dimName(id) {
  return ({ "minecraft:overworld": "Overworld", "minecraft:nether": "Nether", "minecraft:the_end": "The End" })[id] || id;
}
function healthOf(entity) {
  try { return entity.getComponent("minecraft:health"); } catch { return undefined; }
}
function hungerOf(player) {
  try { return player.getComponent("minecraft:player.hunger"); } catch { return undefined; }
}
function inventoryOf(player) {
  try { return player.getComponent("minecraft:inventory")?.container; } catch { return undefined; }
}
function equipmentOf(player, slot) {
  try { return player.getComponent("minecraft:equippable")?.getEquipment(slot); } catch { return undefined; }
}
function heldItem(player) {
  const inv = inventoryOf(player);
  return inv ? inv.getItem(player.selectedSlotIndex) : undefined;
}
function itemDurability(item) {
  try {
    const d = item?.getComponent("minecraft:durability");
    return d ? { remaining: d.maxDurability - d.damage, max: d.maxDurability, damage: d.damage } : undefined;
  } catch { return undefined; }
}
function effectsOf(player) {
  try { return player.getEffects(); } catch { return []; }
}
function headingName(rotation) {
  const yaw = ((rotation.y % 360) + 360) % 360;
  return ["S", "SW", "W", "NW", "N", "NE", "E", "SE"][Math.round(yaw / 45) % 8];
}
function waypoints(player) { return pget(player, WAYPOINT_KEY, {}); }
function saveWaypoints(player, points) { pset(player, WAYPOINT_KEY, points); }
function distance(a, b) { return Math.sqrt((a.x-b.x)**2 + (a.y-b.y)**2 + (a.z-b.z)**2); }
function currentBiome(player) {
  try { return player.dimension.getBiome(player.location); } catch { return undefined; }
}
function nearbyEntities(player, maxDistance = 16) {
  try {
    return player.dimension.getEntities({ location: player.location, maxDistance }).filter(e => e.id !== player.id);
  } catch { return []; }
}
function armorSummary(player) {
  return [EquipmentSlot.Head, EquipmentSlot.Chest, EquipmentSlot.Legs, EquipmentSlot.Feet]
    .map((slot, i) => {
      const item = equipmentOf(player, slot);
      if (!item) return SLOT_NAMES[i] + ": —";
      const d = itemDurability(item);
      return SLOT_NAMES[i] + ": " + item.typeId + (d ? " (" + d.remaining + "/" + d.max + ")" : "");
    }).join("\n");
}
function effectSummary(player) {
  const effects = effectsOf(player);
  if (!effects.length) return "No active effects.";
  return effects.map(e => e.typeId + " • " + Math.ceil(e.duration / 20) + "s • Lv." + (e.amplifier + 1)).join("\n");
}
function selectedWaypoint(player) {
  const name = pget(player, "wecide:selected_waypoint", "HOME");
  return { name, point: waypoints(player)[name] };
}
function profileData(player) { return pget(player, PROFILE_KEY, {}); }
function saveProfile(player, slot) {
  const profiles = profileData(player);
  profiles[String(slot)] = settingsFor(player);
  pset(player, PROFILE_KEY, profiles);
}
function loadProfile(player, slot) {
  const profile = profileData(player)[String(slot)];
  if (!profile) return false;
  saveSettings(player, { ...DEFAULTS, ...profile, profile: slot });
  return true;
}

function showSettings(player) {
  const s = settingsFor(player);
  new ModalFormData().title("WECIDE • HUD")
    .toggle("Coordinates", s.coordinates).toggle("Dimension", s.dimension)
    .toggle("World day/time", s.clock).toggle("Health", s.health).toggle("Hunger", s.hunger)
    .toggle("Health alerts", s.healthAlerts).toggle("Hunger alerts", s.hungerAlerts)
    .toggle("Armor summary", s.armor).toggle("Held item", s.heldItem)
    .toggle("Active effects", s.effects).toggle("Heading", s.heading)
    .toggle("Waypoint distance", s.waypointDistance).toggle("Compact HUD", s.compact)
    .toggle("Durability alerts", s.durabilityAlerts)
    .toggle("Welcome message", s.welcome)
    .slider("Durability warning (%)", 5, 80, 5, s.durabilityThreshold)
    .slider("HUD refresh (seconds)", 1, 5, 1, s.refreshSeconds)
    .show(player).then(r => {
      if (r.canceled || !r.formValues) return;
      const v = r.formValues;
      saveSettings(player, { ...s, coordinates:v[0], dimension:v[1], clock:v[2], health:v[3],
        hunger:v[4], healthAlerts:v[5], hungerAlerts:v[6], armor:v[7], heldItem:v[8],
        effects:v[9], heading:v[10], waypointDistance:v[11], compact:v[12],
        durabilityAlerts:v[13], welcome:v[14], durabilityThreshold:v[15], refreshSeconds:v[16] });
      tell(player, lang(s, "Настройки сохранены.", "Settings saved."));
    }).catch(() => tell(player, "Settings form unavailable."));
}
function showWaypoints(player) {
  const points = waypoints(player);
  const names = Object.keys(points);
  const form = new ActionFormData().title("WECIDE • Waypoints")
    .body("Save and manage locations. No teleportation.");
  form.button("Save current as HOME").button("Save current as A").button("Save current as B")
    .button("Save current as C").button("List / select waypoint").button("Delete waypoint")
    .button("Rename waypoint").button("Back");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection <= 3) {
      const name = ["HOME","A","B","C"][r.selection], p = player.location;
      points[name] = { x:Math.floor(p.x), y:Math.floor(p.y), z:Math.floor(p.z), dimension:player.dimension.id };
      saveWaypoints(player, points); pset(player, "wecide:selected_waypoint", name);
      tell(player, name + " saved."); return;
    }
    if (r.selection === 4) {
      if (!names.length) return tell(player, "No waypoints saved.");
      const list = new ActionFormData().title("Select waypoint");
      names.forEach(n => list.button(n + " • " + points[n].x + ", " + points[n].y + ", " + points[n].z));
      list.show(player).then(x => {
        if (x.canceled) return;
        pset(player, "wecide:selected_waypoint", names[x.selection]);
        const p = points[names[x.selection]];
        tell(player, names[x.selection] + " • " + p.x + ", " + p.y + ", " + p.z + " • " + dimName(p.dimension));
      });
    } else if (r.selection === 5 || r.selection === 6) {
      if (!names.length) return tell(player, "No waypoints saved.");
      const f = new ModalFormData().title(r.selection === 5 ? "Delete waypoint" : "Rename waypoint")
        .dropdown("Waypoint", names.map(n => n), 0);
      if (r.selection === 6) f.textField("New name", "Name", names[0]);
      f.show(player).then(x => {
        if (x.canceled || !x.formValues) return;
        const old = names[x.formValues[0]];
        if (r.selection === 5) { delete points[old]; saveWaypoints(player, points); tell(player, old + " deleted."); }
        else {
          const next = String(x.formValues[1] || "").trim().slice(0, 20);
          if (!next) return tell(player, "Name cannot be empty.");
          if (next !== old && Object.prototype.hasOwnProperty.call(points, next)) return tell(player, "A waypoint with that name already exists.");
          points[next] = points[old]; delete points[old]; saveWaypoints(player, points);
          if (pget(player, "wecide:selected_waypoint", "HOME") === old) pset(player, "wecide:selected_waypoint", next);
          tell(player, old + " renamed.");
        }
      });
    } else openMain(player);
  }).catch(() => tell(player, "Waypoint menu unavailable."));
}
function showProfiles(player) {
  const form = new ActionFormData().title("WECIDE • Profiles")
    .button("Save profile 1").button("Load profile 1")
    .button("Save profile 2").button("Load profile 2")
    .button("Save profile 3").button("Load profile 3")
    .button("Reset settings").button("Back");
  form.show(player).then(r => {
    if (r.canceled) return;
    if (r.selection <= 5) {
      const slot = Math.floor(r.selection / 2) + 1;
      if (r.selection % 2 === 0) { saveProfile(player, slot); tell(player, "Profile " + slot + " saved."); }
      else tell(player, loadProfile(player, slot) ? "Profile " + slot + " loaded." : "Profile is empty.");
    } else if (r.selection === 6) { saveSettings(player, { ...DEFAULTS }); tell(player, "Settings reset."); }
    else openMain(player);
  });
}
function showStatus(player) {
  const h = healthOf(player), f = hungerOf(player), item = heldItem(player), d = itemDurability(item);
  tell(player, "HP " + (h?.currentValue ?? "?") + " • Food " + (f?.currentValue ?? "?") +
    " • Slot " + (player.selectedSlotIndex + 1) + " • " + (item?.typeId ?? "Empty") +
    (d ? " • Durability " + d.remaining + "/" + d.max : ""));
}
function showArmor(player) { tell(player, armorSummary(player)); }
function showEffects(player) { tell(player, effectSummary(player)); }
function showInventory(player) {
  const container = inventoryOf(player);
  if (!container) return tell(player, "Inventory component unavailable.");
  const totals = new Map();
  let occupied = 0;
  for (let i = 0; i < container.size; i++) {
    const item = container.getItem(i);
    if (!item) continue;
    occupied++;
    totals.set(item.typeId, (totals.get(item.typeId) || 0) + item.amount);
  }
  const lines = [...totals.entries()].sort((a,b) => a[0].localeCompare(b[0]))
    .map(([id,count]) => id.replace("minecraft:","") + " ×" + count);
  tell(player, "Inventory: " + occupied + "/" + container.size + " slots used\n" +
    (lines.length ? lines.join("\n") : "Empty"));
}
function showNearby(player) {
  const list = nearbyEntities(player, 16);
  const living = list.filter(e => healthOf(e));
  const lines = living.slice(0, 8).map(e => {
    const h = healthOf(e);
    return e.typeId.replace("minecraft:", "") + " • " + Math.round(distance(player.location, e.location)) +
      "m • HP " + Math.ceil(h.currentValue) + "/" + Math.ceil(h.effectiveMax);
  });
  tell(player, "Entities within 16 blocks: " + list.length +
    " • with health: " + living.length + (lines.length ? "\\n" + lines.join("\\n") : ""));
}
function showWorldInfo(player) {
  const s = settingsFor(player), biome = currentBiome(player);
  tell(player, dimName(player.dimension.id) + " • day " + world.getDay() +
    " • time " + world.getTimeOfDay() + (biome ? " • biome " + biome : ""));
}
function openMain(player) {
  new ActionFormData().title("§5WECIDE").body("Bedrock utility client")
    .button("HUD settings").button("Waypoints").button("Quick status")
    .button("Armor & durability").button("Active effects").button("Nearby entities")
    .button("World information").button("Inventory summary").button("Profiles").button("Language RU / EN")
    .button("Customize prefix").button("Reset settings").button("About / API status")
    .show(player).then(r => {
      if (r.canceled) return;
      switch (r.selection) {
        case 0: showSettings(player); break;
        case 1: showWaypoints(player); break;
        case 2: showStatus(player); break;
        case 3: showArmor(player); break;
        case 4: showEffects(player); break;
        case 5: showNearby(player); break;
        case 6: showWorldInfo(player); break;
        case 7: showInventory(player); break;
        case 8: showProfiles(player); break;
        case 9: { const s=settingsFor(player); s.language=s.language==="ru"?"en":"ru"; saveSettings(player,s); tell(player,"Language: "+s.language); break; }
        case 10: new ModalFormData().title("WECIDE • Prefix").textField("Prefix (max 16 chars)", "[WECIDE] ", settingsFor(player).prefix.replace(/§./g,"").slice(0,16))
          .show(player).then(x=>{ if(!x.canceled&&x.formValues){const s=settingsFor(player);s.prefix=String(x.formValues[0]||"").slice(0,16)+"§r ";saveSettings(player,s);tell(player,"Prefix saved.");}}); break;
        case 11: saveSettings(player,{...DEFAULTS}); tell(player,"Settings reset."); break;
        case 12: tell(player,"WECIDE • stable Script API utilities. No process injection or automatic attacks."); break;
      }
    }).catch(() => tell(player, "Menu unavailable."));
}
function updateHud(player) {
  const s = settingsFor(player), p = player.location, parts = [];
  if (s.coordinates) parts.push("§dXYZ §f"+Math.floor(p.x)+" "+Math.floor(p.y)+" "+Math.floor(p.z));
  if (s.dimension) parts.push("§d"+dimName(player.dimension.id));
  if (s.clock) parts.push("§dDay "+world.getDay()+" • "+world.getTimeOfDay());
  if (s.health) { const h=healthOf(player); if(h) parts.push("§cHP §f"+Math.ceil(h.currentValue)); }
  if (s.hunger) { const f=hungerOf(player); if(f) parts.push("§6Food §f"+Math.ceil(f.currentValue)); }
  if (s.heading) parts.push("§b"+headingName(player.getRotation()));
  if (s.heldItem) { const item=heldItem(player); parts.push("§f"+(item?.typeId?.replace("minecraft:","")||"Empty")); }
  if (s.effects) parts.push("§dEffects §f"+effectsOf(player).length);
  if (s.waypointDistance) {
    const w=selectedWaypoint(player);
    if(w.point && w.point.dimension===player.dimension.id) parts.push("§a"+w.name+" §f"+Math.round(distance(p,w.point))+"m");
  }
  if (s.armor) {
    const equipped=[EquipmentSlot.Head,EquipmentSlot.Chest,EquipmentSlot.Legs,EquipmentSlot.Feet].filter(slot=>equipmentOf(player,slot)).length;
    parts.push("§7Armor §f"+equipped+"/4");
  }
  if (parts.length) player.onScreenDisplay.setActionBar(parts.join(s.compact?" §8|§r ":"\n"));
  else player.onScreenDisplay.setActionBar("");
}
function checkAlerts(player) {
  const s=settingsFor(player), h=healthOf(player), f=hungerOf(player), now=system.currentTick;
  if(s.healthAlerts && h && h.currentValue>0 && h.currentValue<=6) {
    const last=player.getDynamicProperty("wecide:last_health_alert")||0;
    if(now-last>=100){tell(player,"§cLow health!");player.setDynamicProperty("wecide:last_health_alert",now);}
  }
  if(s.hungerAlerts && f && f.currentValue<=6) {
    const last=player.getDynamicProperty("wecide:last_hunger_alert")||0;
    if(now-last>=200){tell(player,"§6Hunger is low.");player.setDynamicProperty("wecide:last_hunger_alert",now);}
  }
  if(s.durabilityAlerts) {
    const items=[heldItem(player),...([EquipmentSlot.Head,EquipmentSlot.Chest,EquipmentSlot.Legs,EquipmentSlot.Feet].map(slot=>equipmentOf(player,slot)))];
    for(const item of items) {
      const d=itemDurability(item);
      if(d && d.max>0 && d.remaining/d.max*100<=s.durabilityThreshold) {
        const key="wecide:durability:"+item.typeId;
        const last=player.getDynamicProperty(key)||0;
        if(now-last>=1200){tell(player,"§6Low durability: "+item.typeId+" ("+d.remaining+"/"+d.max+")");player.setDynamicProperty(key,now);}
      }
    }
  }
}
world.afterEvents.itemUse.subscribe(event => {
  if (!event.itemStack || event.itemStack.typeId!=="minecraft:compass") return;
  const player=event.source;
  if(player?.typeId==="minecraft:player") openMain(player);
});
system.runInterval(() => {
  for(const player of world.getAllPlayers()) {
    const s=settingsFor(player);
    if(system.currentTick % Math.max(20,Math.floor(s.refreshSeconds*20))===0) updateHud(player);
    checkAlerts(player);
  }
}, TICK_INTERVAL);
world.afterEvents.playerSpawn.subscribe(event => {
  if(event.initialSpawn && settingsFor(event.player).welcome)
    event.player.sendMessage(prefix(event.player)+"Loaded. Use a compass to open WECIDE.");
});
