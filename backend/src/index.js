import cors from "cors";
import express from "express";
import { loadWines } from "./dataStore.js";
import { answerQuestion } from "./queryProcessor.js";

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/wines", async (_req, res) => {
  try {
    const wines = await loadWines();
    res.json({ count: wines.length, wines });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/ask", async (req, res) => {
  try {
    const wines = await loadWines();
    const question = req.body?.question ?? "";
    const previousContext = req.body?.context ?? null;
    const payload = answerQuestion(question, wines, previousContext);

    res.json(payload);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/speak", async (req, res) => {
  try {
    const text = String(req.body?.text ?? "").trim();

    if (!text) {
      return res.status(400).json({ error: "Text is required for speech generation." });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "OPENAI_API_KEY is not configured on the server." });
    }

    const response = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice: "coral",
        input: text,
        response_format: "mp3"
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ error: errorText || "TTS generation failed." });
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    res.send(audioBuffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Voice Wine Explorer backend listening on http://localhost:${port}`);
});
