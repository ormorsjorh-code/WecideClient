# WECIDE — working scope

## Implemented in this first Bedrock prototype
- Compass item opens the WECIDE menu.
- HUD settings persist per player using dynamic properties.
- Actionbar can show coordinates, dimension, and world day.
- Low-health and low-hunger notifications, when the relevant player components are available.
- HOME waypoint saves the current dimension and integer coordinates.
- Saved waypoint list can be displayed in chat.

## Not claimed as implemented
This prototype does not contain a separate Android launcher, APK, injected client, arbitrary screen overlay, memory reader, ESP, X-Ray, reach modification, hitbox manipulation, aim assistance, trigger bot, automated attacks, or reliable player-vs-player target tracking.

A normal Bedrock behavior pack runs through the supported Script API. It cannot attach to or modify Minecraft's process. Android overlay permission does not grant access to Minecraft's internal game state.

## Test status
The source and manifest are committed to GitHub. Actual execution inside Minecraft Bedrock 26.70 on Android has not yet been verified. API package versions in the manifest must be validated against the installed game's scripting runtime before calling this release device-tested.

## Import
Package the contents of `bedrock-pack/` as a `.mcpack` (the manifest must be at the archive root), then open the file with Minecraft. Enable the behavior pack for a test world. Hold/use a compass to open the menu. Use a world where Script API packs are permitted.

## Next validation
1. Confirm Minecraft accepts the pack and its dependency versions.
2. Check menu opening and actionbar display.
3. Check hunger/health component availability and alert throttling.
4. Test waypoint persistence after leaving and rejoining the world.
5. Only then add features that can be demonstrated in-game.
