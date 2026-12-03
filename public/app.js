const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messagesEl = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");
const clearBtn = document.getElementById("clearBtn");

let history = [];
let busy = false;

function addMessage(role, content, isError = false) {
  welcome.hidden = true;
  const row = document.createElement("div");
  row.className = `message ${role}${isError ? " error" : ""}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "Y" : "✦";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  // textContent keeps model output safe: HTML returned by the AI is never executed.
  bubble.textContent = content;

  row.append(avatar, bubble);
  messagesEl.appendChild(row);
  messagesEl.scrollIntoView({ behavior: "smooth", block: "end" });
  return row;
}

function showTyping() {
  const row = document.createElement("div");
  row.className = "message";
  row.innerHTML = '<div class="avatar">✦</div><div class="bubble typing" aria-label="AI is typing"><i></i><i></i><i></i></div>';
  messagesEl.appendChild(row);
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return row;
}

function setBusy(value) {
  busy = value;
  sendBtn.disabled = value;
  input.disabled = value;
  sendBtn.innerHTML = value ? "…" : "<span>↑</span>";
}

async function sendMessage(text) {
  const content = text.trim();
  if (!content || busy) return;

  addMessage("user", content);
  history.push({ role: "user", content });
  input.value = "";
  resizeInput();
  setBusy(true);
  const typing = showTyping();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);

    const reply = typeof data.reply === "string" ? data.reply.trim() : "";
    if (!reply) throw new Error("The AI returned an empty response. Please try again.");

    typing.remove();
    addMessage("assistant", reply);
    history.push({ role: "assistant", content: reply });
    // Keep the conversation within a manageable context size.
    if (history.length > 20) history = history.slice(-20);
  } catch (error) {
    typing.remove();
    addMessage("assistant", error.message || "Unable to connect. Check your server and try again.", true);
    // Keep the user's message in history so they can retry after fixing the issue.
  } finally {
    setBusy(false);
    input.focus();
  }
}

function resizeInput() {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener("input", resizeInput);
input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

function resetChat() {
  if (busy) return;
  history = [];
  messagesEl.replaceChildren();
  welcome.hidden = false;
  input.value = "";
  resizeInput();
  input.focus();
}
newChatBtn.addEventListener("click", resetChat);
clearBtn.addEventListener("click", resetChat);

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || ""));
});

input.focus();