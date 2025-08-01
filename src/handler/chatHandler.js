const { default: OpenAI } = require("openai");
const chatJoiSchema = require("../validator/chatJOISchema");
const {
  sendHttpResFormatted,
  sendSSEResFormatted,
} = require("../utils/sendResFormatted");
const changeToSSE = require("../utils/changeConnectionSSE");
require("dotenv").config();

//Pastikan Model adalah free, bisa dilihat di https://openrouter.ai/models?order=pricing-low-to-high
const selectedModel = "google/gemini-2.5-flash:free";
const openrouterClient = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_KEY,
});
const controller = new AbortController();

async function startChat(req, res) {
  const body = req.body;
  const validBody = chatJoiSchema.validate(body);
  if (validBody.error)
    sendHttpResFormatted({ res: res, msg: validBody.error, status: 400 });

  const messageBuilt = [
    {
      role: "user",
      content: validBody.value.message,
    },
  ];

  try {
    res = changeToSSE(res);
    const completion = await openrouterClient.chat.completions.create(
      {
        model: selectedModel,
        messages: messageBuilt,
        stream: true,
      },
      { signal: controller.signal }
    );
    await streamReadWrite(completion, res);
  } catch (error) {
    if (error.name === "AbortError") {
      sendSSEResFormatted({
        res: res,
        msg: "Chat Aborted",
        event: "ABORTED",
      });
      console.log("Stream cancelled");
    }
    throw error;
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
}

async function streamReadWrite(stream, res) {
  const MIN_CHUNK_SIZE = 5; // Minimal teks chunk untuk ditampilkan
  let buffer = "";
  let fullMsg = "";
  for await (const chunk of stream) {
    const chunkText = chunk.choices[0]?.delta?.content || "";
    buffer += chunkText; // Tambahkan teks baru ke buffer
    fullMsg += chunkText;

    if (buffer.length >= MIN_CHUNK_SIZE) {
      process.stdout.write(buffer);
      sendSSEResFormatted({
        message: buffer,
        event: "STREAM",
        res: res,
      });
      buffer = ""; // Kosongkan buffer
    }
  }

  process.stdout.write(buffer);
  sendSSEResFormatted({
    message: fullMsg,
    event: "COMPLETED",
    res: res,
  });
  sendSSEResFormatted({
    message: buffer,
    event: "END",
    res: res,
  });
}

module.exports = { startChat };
