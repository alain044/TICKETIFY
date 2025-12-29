const express = require("express");
const OpenAI = require("openai");
require("dotenv").config();

const router = express.Router();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ reply: "Message is required" });
    }

    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: message,
    });

    res.json({
      reply: response.output_text,
    });

  }catch (err) {
  console.error("FULL OpenAI error:", err.response?.data || err.message);
  res.status(500).json({
    reply: err.response?.data?.error?.message || err.message
  });
}
})
console.log("API KEY LOADED:", process.env.OPENAI_API_KEY ? "YES" : "NO");

module.exports = router;
