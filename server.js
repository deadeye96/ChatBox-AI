require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.OPENAI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error: "AI is not configured yet. Add your OpenAI API key to the .env file and restart the server."
      });
    }

    const messages = req.body && req.body.messages;
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Please send at least one message." });
    }

    const safeMessages = messages.slice(-20).map((message) => {
      if (!message || !["user", "assistant"].includes(message.role) ||
          typeof message.content !== "string") {
        throw new Error("Invalid message format.");
      }
      return { role: message.role, content: message.content.slice(0, 8000) };
    });

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        messages: [
          { role: "system", content: "You are a helpful, friendly AI assistant. Give clear and useful answers." },
          ...safeMessages
        ],
        temperature: 0.7
      })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.error && data.error.message
        ? data.error.message
        : `AI provider returned HTTP ${response.status}.`;
      return res.status(response.status).json({ error: message });
    }

    const reply = data.choices && data.choices[0] &&
      data.choices[0].message && data.choices[0].message.content;

    if (!reply) {
      return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    }

    res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error.message);
    res.status(500).json({ error: error.message || "Something went wrong on the server." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`AI Chatbox running at http://localhost:${PORT}`);
});