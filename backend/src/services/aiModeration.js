const fs = require("fs");
const { CATEGORIES } = require("../config/seedPolicies");

const USE_MOCK_AI = process.env.USE_MOCK_AI === "true";

/**
 * Returns mock classification results for all categories.
 * Mostly "clear" results with occasional random detections, so the
 * full workflow (flagged/blocked/appeals) can be demoed without an API key.
 */
const getMockResults = () => {
  return CATEGORIES.map((category) => {
    // ~15% chance of a "detected" result per category, for demo variety
    const isDetected = Math.random() < 0.15;
    const confidence = isDetected
      ? Math.floor(Math.random() * 30) + 65 // 65-94
      : Math.floor(Math.random() * 40) + 5; // 5-44

    return {
      category,
      result: isDetected ? "detected" : "clear",
      confidence,
      reasoning: isDetected
        ? `Mock analysis flagged visual elements consistent with ${category.toLowerCase()}.`
        : `No significant indicators of ${category.toLowerCase()} detected.`,
    };
  });
};

/**
 * Calls Claude's vision API to classify an image against all moderation categories.
 * Expects a single JSON response so we can parse it directly into our schema.
 */
const getClaudeResults = async (imagePath) => {
  const Anthropic = require("@anthropic-ai/sdk");
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString("base64");
  const ext = imagePath.split(".").pop().toLowerCase();
  const mediaType = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";

  const prompt = `You are a content moderation classifier. Analyze the attached image against EXACTLY these categories:
${CATEGORIES.map((c) => `- ${c}`).join("\n")}

Respond with ONLY a JSON array (no markdown, no preamble) where each item has:
{"category": "<exact category name>", "result": "clear" or "detected", "confidence": <0-100 integer>, "reasoning": "<one short sentence>"}

Return all ${CATEGORIES.length} categories, one object each.`;

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: base64Image } },
          { type: "text", text: prompt },
        ],
      },
    ],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
};

/**
 * Main entry point used by the submission controller.
 * Switches between mock and real AI based on USE_MOCK_AI env var.
 */
const classifyImage = async (imagePath) => {
  if (USE_MOCK_AI) {
    return getMockResults();
  }
  try {
    return await getClaudeResults(imagePath);
  } catch (err) {
    console.error("Claude AI classification failed, falling back to mock:", err.message);
    return getMockResults();
  }
};

module.exports = { classifyImage };
