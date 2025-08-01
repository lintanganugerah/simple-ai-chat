let aiRawMarkdown = ""; // Buffer global untuk hasil markdown AI

document.getElementById("chat-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const input = document.getElementById("message");
  const message = input.value.trim();
  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  const aiBubble = addMessage("Processing...", "ai");

  try {
    const response = await fetch("/api/v1/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });

    if (!response.ok || !response.body) {
      throw new Error("Gagal mendapatkan respons dari server");
    }

    clearTextAIBubble(aiBubble);
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();

    let accumulatedText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = value.split("\n").filter(Boolean); // buang baris kosong murni
      if (lines.length === 0) continue;

      const eventLine = lines[0].startsWith("event:")
        ? lines[0].slice(6).trim()
        : null;

      switch (eventLine) {
        case "END":
          break;

        case "ABORTED":
          updateAIBubble(aiBubble, "[❗ Chat dibatalkan]");
          return;

        case "COMPLETED":
          // Data Completed Terletak Setelah Index 0, dan 4 Index terakhir
          const contentLines = lines.slice(1, lines.length - 4);
          const finalText = contentLines
            .map((line) =>
              line === "" ? "\n" : line.replace(/^data:/, "").trim()
            )
            .join("\n");

          updateAIBubble(aiBubble, finalText);
          return;

        default:
          // Bagian ini merupakan event stream biasa
          // Streaming biasa: proses semua baris (kecuali event)
          const content = lines
            .filter((line) => !line.startsWith("event:"))
            .map((line) => {
              if (line === "") return "\n";
              return line.startsWith("data:")
                ? line.slice(5).trim()
                : line.trim();
            })
            .join("\n");

          accumulatedText += content;
          updateAIBubble(aiBubble, accumulatedText);
      }
    }
  } catch (err) {
    console.error("Streaming error:", err);
    updateAIBubble(aiBubble, "[⚠️ Error koneksi atau server]");
  }
});

function addMessage(text, sender) {
  const container = document.getElementById("chat-container");

  const welcome = document.getElementById("welcome-message");
  if (welcome) welcome.remove();

  const bubble = document.createElement("div");
  bubble.classList.add(
    "flex",
    "items-start",
    "space-x-2",
    "w-full",
    sender === "user" ? "justify-end" : "justify-start"
  );

  const inner = document.createElement("div");
  inner.classList.add(
    "p-3",
    "rounded-lg",
    "shadow",
    "max-w-xl",
    "mr-3",
    sender === "user" ? "bg-gray-600" : "bg-green-800",
    "text-white",
    "whitespace-pre-wrap",
    "prose",
    "prose-invert",
    "break-words",
    "overflow-x-auto"
  );

  const p = document.createElement("p");
  p.classList.add("text-sm");
  p.textContent = text;
  inner.appendChild(p);

  bubble.appendChild(inner);
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;

  return bubble;
}

function updateAIBubble(bubbleElement, teks) {
  const div = bubbleElement.querySelector("div > div");
  if (div) {
    div.innerHTML = marked.parse(teks);
  }
}

function clearTextAIBubble(bubbleElement) {
  const div = bubbleElement.querySelector("div > div");
  if (div) div.innerHTML = "";
}
