import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("bedrock-pack/scripts/main.js", "utf8");
const manifest = JSON.parse(readFileSync("bedrock-pack/manifest.json", "utf8"));

test("manifest has the expected script entry and dependencies", () => {
  assert.equal(manifest.format_version, 2);
  assert.equal(manifest.modules[0].entry, "scripts/main.js");
  assert.deepEqual(manifest.dependencies.map(x => x.module_name).sort(),
    ["@minecraft/server", "@minecraft/server-ui"].sort());
});

test("source parses as an ES module", async () => {
  const { spawnSync } = await import("node:child_process");
  const { writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const temp = join(tmpdir(), "wecide-main-check.mjs");
  writeFileSync(temp, source);
  const result = spawnSync(process.execPath, ["--check", temp], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("core gameplay utility features are wired to menu or HUD", () => {
  for (const token of [
    "showSettings", "showWaypoints", "showProfiles", "showStatus",
    "showArmor", "showEffects", "showNearby", "showWorldInfo", "showInventory",
    "updateHud", "checkAlerts", "saveProfile", "loadProfile",
    "minecraft:durability", "minecraft:equippable", "minecraft:inventory",
    "getEffects()", "getBiome(", "getEntities("
  ]) assert.ok(source.includes(token), "missing feature wiring: " + token);
});

test("unsafe automatic combat and process injection are absent", () => {
  assert.doesNotMatch(source, /attackEntity|.attack\s*\(|process memory|injector/i);
});

test("HUD settings expose refresh cadence and welcome-message controls", () => {
  assert.match(source, /slider\("HUD refresh \\(seconds\\)", 1, 5, 1, s\.refreshSeconds\)/);
  assert.match(source, /toggle\("Welcome message", s\.welcome\)/);
  assert.match(source, /refreshSeconds:v\[16\]/);
});

test("waypoint rename avoids overwriting and preserves current selection", () => {
  assert.match(source, /hasOwnProperty\.call\(points, next\)/);
  assert.match(source, /wecide:selected_waypoint", next/);
});
