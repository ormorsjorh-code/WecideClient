# WECIDE Bedrock prototype

This is an early, installable Behavior Pack prototype — not a finished client and not an Android APK.

## Included and implemented
- Compass opens the WECIDE menu (only when the item-use event comes from a player).
- Per-player HUD settings: coordinates, dimension, world day, low-health warning and low-hunger warning.
- Actionbar HUD for coordinates, dimension and optional world day.
- Save the current position as HOME and display saved waypoint coordinates.
- Settings and waypoint data are stored on the player as dynamic properties.

## Install
1. Download the `WECIDE.mcpack` artifact from the successful GitHub Actions run.
2. Open the file on Android and choose Minecraft.
3. Activate the Behavior Pack in a test world.
4. Hold/use a compass to open WECIDE.

## Important limits
- This pack does not modify Minecraft's APK or process and does not provide an external overlay.
- It does not teleport players; waypoints currently save and display coordinates only.
- It does not contain automatic PvP attacks or hidden server bypasses.
- A server/world must allow the pack and its Script API dependencies. It cannot be guaranteed to work on every public server.
- Syntax, manifest and archive checks run in CI; actual in-game testing on Minecraft 26.70 is still required.

The build pipeline enforces a maximum archive size of 5 MiB. The limit is a ceiling, not a reason to add filler files.
