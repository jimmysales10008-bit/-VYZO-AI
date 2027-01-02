
const express = require("express");
const path = require("path");
const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json({ limit: "15mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    app: "VYZO AI",
    status: "online"
  });
});

app.get("/api/config", (req, res) => {
  res.json({
    models: ["text-to-image"],
    durations: [],
    generationEnabled: Boolean(
      process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_API_TOKEN
    )
  });
});

app.post("/api/generate", async (req, res) => {
  try {
    const { mode, prompt } = req.body || {};

    if (mode !== "text-to-image") {
      return res.status(400).json({
        success: false,
        error: "अभी सिर्फ Text to Image उपलब्ध है।"
      });
    }

    if (
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > 1000
    ) {
      return res.status(400).json({
        success: false,
        error: "कृपया सही prompt लिखें।"
      });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      console.error("Cloudflare environment variables missing");

      return res.status(503).json({
        success: false,
        error: "Cloudflare configuration missing."
      });
    }

    const endpoint =
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: prompt.trim()
      })
    });

    const responseText = await response.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      console.error(
        "Cloudflare returned non-JSON response:",
        response.status,
        responseText.slice(0, 1000)
      );

      return res.status(502).json({
        success: false,
        error: "Cloudflare returned an unexpected response."
      });
    }

    if (!response.ok || !result.success) {
      console.error(
        "Cloudflare API error:",
        response.status,
        JSON.stringify(result).slice(0, 2000)
      );

      return res.status(502).json({
        success: false,
        error: "Cloudflare image generation failed. Check Render logs."
      });
    }

    const image = result.result && result.result.image;

    if (!image || typeof image !== "string") {
      console.error(
        "Cloudflare image missing:",
        JSON.stringify(result).slice(0, 1000)
      );

      return res.status(502).json({
        success: false,
        error: "Cloudflare response did not contain an image."
      });
    }

    return res.json({
      success: true,
      image: `data:image/png;base64,${image}`
    });

  } catch (error) {
    console.error("Generation server error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Server error during image generation."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`VYZO AI running on port ${PORT}`);
});
