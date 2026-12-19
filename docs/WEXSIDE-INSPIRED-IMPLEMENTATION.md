# WECIDE — Wexside-inspired UI implementation plan

This document tracks an original WECIDE interface inspired by the broad interaction patterns of configurable Minecraft clients. It does not copy Wexside source code, logos, artwork, proprietary assets, or exact screen designs.

## Visual direction
- Dark graphite surfaces with violet accents and restrained glow.
- Left category rail, module list, and a dedicated settings panel.
- Compact module rows with enabled state, description, and settings affordance.
- Responsive tablet layout: landscape first, portrait collapses the category rail.
- Floating W button opens/closes the ClickGUI.
- Smooth but lightweight transitions; reduced-motion support.
- Original WECIDE branding and icons.

## Categories and module catalogue

### Combat (manual / informational only)
- Target HUD — show supported target information when exposed by Bedrock APIs.
- Hit Estimate — clearly labelled estimate, never guaranteed server damage.
- Combat Stats — session counters where the API exposes reliable values.
- Nearby Entities — informational list; no automatic targeting or attacks.

### Movement
- Sprint Status
- Movement HUD
- Coordinates
- Direction
- Waypoint Distance
- Safe Walk status (informational only unless a supported API exists)

### Visuals
- Coordinates HUD
- Entity Counter
- Entity Labels (only where supported)
- Effect Timers
- Armor HUD
- Held Item HUD
- Durability HUD
- World / Biome Info

### Player
- Health Monitor
- Hunger Monitor
- Equipment Summary
- Inventory Summary
- Selected Slot
- Active Effects
- Respawn / session information when available

### World
- Waypoints (HOME / A / B / C)
- Waypoint Manager
- Dimension and Day Time
- Biome Information
- Nearby Entity Summary
- World Diagnostics

### Display
- Array List of enabled WECIDE modules
- Notifications
- HUD Layout Presets
- Compact / Expanded HUD
- Refresh Interval
- Color and Opacity
- Scale and Position

### Settings
- Profiles
- Language
- Theme
- Module Search
- Reset Settings
- Import / Export supported settings

## Implementation status rules
Every module must be marked as one of:
- **Implemented** — code exists and is covered by a test.
- **Partial** — only a limited, documented version is available.
- **Planned** — not implemented yet.
- **Unavailable** — Bedrock APIs or platform restrictions prevent the feature.

Do not mark a module implemented based only on a UI toggle. A working data source and behavior are required.

## Platform limits
A normal Bedrock behavior pack cannot read Minecraft process memory or create an arbitrary Android overlay over the game. It cannot safely promise Java-client-only features such as unrestricted ESP through walls, reach/hitbox manipulation, aim automation, trigger automation, or automatic player attacks. WECIDE will use supported Bedrock Script APIs and clearly label unavailable features.

## Delivery sequence
1. ClickGUI shell and responsive layout.
2. Category navigation, module search, module state, and settings panel.
3. Theme, scale, opacity, and HUD layout controls.
4. Connect each supported module to real Bedrock data.
5. Add automated source and manifest tests.
6. Build and verify the .mcpack artifact; then test on Minecraft Bedrock 26.70.
