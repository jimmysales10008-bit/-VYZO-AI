
const express = require("express");
const path = require("path");

const app = express();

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
    durations: [10, 15, 20, 30, 35, 60],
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
        error: "Abhi sirf Text to Image available hai."
      });
    }

    if (
      typeof prompt !== "string" ||
      !prompt.trim() ||
      prompt.length > 1000
    ) {
      return res.status(400).json({
        error: "Valid prompt likhiye."
      });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return res.status(503).json({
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

    const result = await response.json();

    if (!response.ok || !result.success) {
      console.error("Cloudflare generation failed");
      return res.status(502).json({
        error: "Image generation failed. Check Cloudflare settings."
      });
    }

    const image = result.result?.image;

    if (!image) {
      return res.status(502).json({
        error: "Image response missing."
      });
    }

    res.json({
      success: true,
      image: `data:image/jpeg;base64,${image}`
    });

  } catch (error) {
    console.error("Generation error:", error.message);

    res.status(500).json({
      error: "Server error during image generation."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`VYZO AI running on port ${PORT}`);
});
