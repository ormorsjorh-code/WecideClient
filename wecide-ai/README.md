# WECIDE AI

Cross-platform AI workspace for Android, web, and desktop-ready browsers.

## Architecture
- **Client:** React + Vite, responsive PWA; can be wrapped for Android with Capacitor.
- **Server:** Node.js + Express. API keys stay on the server and are never shipped in the APK.
- **Model:** OpenAI-compatible chat-completions endpoint configured with environment variables.
- **Agent permissions:** tool actions are proposed first and require explicit user approval before execution. The initial MVP has chat only; no shell, file, GitHub, or device actions are silently enabled.

## Run locally
1. Copy `.env.example` to `.env` and set `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL`.
2. In `server/`: `npm install`, then `npm run dev`.
3. In `web/`: `npm install`, then `npm run dev`.

The server defaults to `http://localhost:8787`; Vite proxies `/api` to it.

## Android
The same responsive client is designed to be packaged with Capacitor after the web MVP is validated. Android packaging and device testing are not yet complete.

## Security
Never commit API keys. Use server-side secrets in deployment. Any future tool/action integration must use an approval record, scoped permissions, audit logs, and a clear cancel path.
