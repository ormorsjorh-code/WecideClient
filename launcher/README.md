# WECIDE Android Launcher

Native Android launcher foundation for WECIDE.

## Current implemented launcher features
- Purple Compose interface designed to adapt to phones and tablets.
- WECIDE / WECIDE PRO edition selection, persisted locally.
- Russian / English UI toggle, persisted locally.
- PLAY button starts the installed Minecraft Bedrock app when available.
- Import button opens Android's document picker and hands the selected pack to an Android app for import.

## Important boundaries
- This launcher does not inject code into Minecraft, modify its APK, read game memory, or bypass server rules.
- Edition selection currently persists the user's choice; it does not yet download or install edition-specific packs automatically.
- Pack import is user-confirmed through Android's document picker and app chooser.
- This is a debug APK build foundation, not a Play Store release.

## Build
GitHub Actions workflow `.github/workflows/build-launcher.yml` builds `app-debug.apk` and uploads it as `WECIDE-Android-Launcher-debug`.
