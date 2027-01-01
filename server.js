
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = process.env.PORT || 3000;

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    app: "VYZO AI",
    status: "starter"
  });
});

app.get("/api/config", (req, res) => {
  res.json({
    modes: [
      "text-to-image",
      "text-to-video",
      "image-to-video"
    ],
    durations: [10, 15, 20, 30, 35, 60],
    generationEnabled: Boolean(
      process.env.AI_PROVIDER_API_KEY
    )
  });
});

app.post("/api/generate", async (req, res) => {
  const { mode, prompt, duration } = req.body || {};

  const allowedModes = [
    "text-to-image",
    "text-to-video",
    "image-to-video"
  ];

  const allowedDurations = [10, 15, 20, 30, 35, 60];

  if (!allowedModes.includes(mode)) {
    return res.status(400).json({
      error: "Invalid generation mode."
    });
  }

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "Prompt is required."
    });
  }

  if (
    mode !== "text-to-image" &&
    !allowedDurations.includes(Number(duration))
  ) {
    return res.status(400).json({
      error: "Unsupported video duration."
    });
  }

  if (!process.env.AI_PROVIDER_API_KEY) {
    return res.status(503).json({
      error: "AI provider is not connected yet."
    });
  }

  return res.status(501).json({
    error: "Provider adapter not configured."
  });
});

app.listen(PORT, () => {
  console.log(`VYZO AI running on port ${PORT}`);
});

