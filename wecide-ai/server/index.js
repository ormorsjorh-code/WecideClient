import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
const port = Number(process.env.PORT || 8787);
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(",") || true }));
app.use(express.json({ limit: "256kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "wecide-ai", version: "0.1.0" });
});

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body ?? {};
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > 40) {
    return res.status(400).json({ error: "messages must be an array of 1–40 messages" });
  }
  if (!process.env.AI_API_KEY || !process.env.AI_MODEL) {
    return res.status(503).json({ error: "AI provider is not configured on the server" });
  }
  const safeMessages = messages.map((m) => ({
    role: m?.role === "assistant" ? "assistant" : "user",
    content: String(m?.content ?? "").slice(0, 12000)
  }));
  try {
    const response = await fetch(`${(process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.AI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        messages: [
          { role: "system", content: "You are WECIDE AI, a helpful bilingual Russian/English development assistant. Be honest about limitations. Never claim an action was performed unless a tool confirms it. Ask for explicit approval before consequential external actions." },
          ...safeMessages
        ],
        temperature: 0.6
      }),
      signal: AbortSignal.timeout(60000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || "AI provider request failed" });
    }
    res.json({ reply: data?.choices?.[0]?.message?.content || "The model returned an empty response." });
  } catch (error) {
    res.status(502).json({ error: error?.name === "TimeoutError" ? "AI provider timed out" : "Could not reach AI provider" });
  }
});

app.listen(port, () => {
  console.log(`WECIDE AI API listening on :${port}`);
});
