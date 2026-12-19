# WECIDE

WECIDE is an Android-first companion project for Minecraft Bedrock Edition 26.70, designed around a purple tablet-friendly interface.

## Project status

**Early development — no installable APK is published yet.**

The repository is being initialized. The first milestone is a reliable Bedrock add-on/companion prototype using supported APIs. A separate Android launcher and independently installable client APKs are later milestones and must be validated on a real Android device before being described as working.

## Planned editions

- **WECIDE** — planned 90-function edition.
- **WECIDE PRO** — planned 130-function edition.

The counts are product targets, not a claim that all functions are implemented. Only features that work through supported Minecraft Bedrock and Android interfaces will be marked complete.

## Target environment

- Minecraft Bedrock Edition 26.70
- Android 14
- Xiaomi Pad 6
- Tablet-first layout; landscape primary, portrait adaptive
- Purple visual theme, floating W mark, profiles, ClickGUI/settings and Target HUD concept

## Technical boundaries

A normal Bedrock Behavior Pack cannot read Minecraft process memory or draw an arbitrary overlay over the game. Android overlays require explicit user permission and do not automatically provide game-state access. The project will use supported Bedrock APIs and clearly label unavailable or approximate data.

Combat automation against players, hidden game manipulation, and automatic attacks are out of scope. Target information and damage values will only be shown where the supported API exposes reliable data; estimates will be labelled as estimates.

## Development principles

1. Do not redistribute Minecraft or proprietary game files.
2. Do not describe mock UI or untested code as a finished feature.
3. Validate add-on compatibility in Minecraft 26.70 and Android builds on-device.
4. Keep WECIDE and WECIDE PRO as separate editions with independently verified feature counts.

## Roadmap

- [ ] Repository structure and technical specification
- [ ] Bedrock add-on prototype using stable APIs
- [ ] Validate supported HUD, equipment, effects and waypoint features in-game
- [ ] Implement and test the 90-function edition
- [ ] Implement and test the 130-function PRO edition
- [ ] Android launcher prototype
- [ ] Device testing and release builds
