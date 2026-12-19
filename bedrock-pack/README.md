# WECIDE Bedrock utilities — 1.5.0

Android launcher companion and Minecraft Bedrock Behavior Pack. This pack is an API-based utility pack, not a modified Minecraft APK or an injected client.

## Implemented in this source revision

- Compass opens the WECIDE menu.
- HUD toggles: coordinates, dimension, day/time, health, hunger, heading, held item, armor-piece count, active-effect count and selected-waypoint distance.
- Configurable HUD refresh cadence (1–5 seconds) and compact/expanded actionbar formatting.
- In-menu controls for the welcome message and durability warning threshold.
- Waypoint rename protection against duplicate names; renaming the selected waypoint keeps it selected.
- Health and hunger alerts with tick-based cooldowns.
- Armor overview by equipment slot, including durability where the API exposes it.
- Held-item name, selected hotbar slot and durability summary.
- Active effects list with remaining duration.
- Nearby-entity count plus a short list of nearby living entities with distance and health, when exposed by the API.
- World information: dimension, day, time of day and biome when supported by the runtime.
- Waypoints HOME/A/B/C, list/select, rename, delete, dimension-aware distance display.
- Three local settings profiles (save/load), reset, language toggle and configurable prefix.
- Welcome message setting and about/status screens.
- Persistent settings and waypoint data stored as player dynamic properties.

## Important limits

- This code uses the Bedrock Script API. It does not read Minecraft process memory, inject into the game, draw an arbitrary Android overlay over Minecraft, or bypass server protections.
- Biome, equipment, inventory and effect details depend on the exact Bedrock runtime and world permissions. If a component is unavailable, the UI reports limited data or omits it.
- Nearby entity counts include only entities visible through the Script API in the current dimension and query radius. They are not an ESP or through-wall player tracker.
- This is not a 40-feature completion claim. The 40-item WECIDE target remains a tracked roadmap; features that require unavailable APIs (for example reliable remote-player target data, FPS, ping, exact PvP damage or arbitrary overlay drawing) are not represented as working.
- No automatic attacks, aim automation, hidden injection or server bypass.
- CI checks JavaScript syntax, manifest structure, source-level feature wiring, and archive integrity. A CI pass does not replace an in-game test on Minecraft Bedrock 26.70 and the target Android device.

## Install

1. Download the `WECIDE-Bedrock-pack` artifact from the latest successful **Build WECIDE Bedrock pack** workflow.
2. Open the `.mcpack` on Android and choose Minecraft.
3. Activate the Behavior Pack in a test world with Script API support.
4. Use a compass to open the WECIDE menu.

