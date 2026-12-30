const MOODS = {
  angry: {
    key: "angry",
    name: "Angry",
    emoji: "😠",
    title: "Angry Mode",
    tagline: "Short-tempered, blunt, and mildly furious about everything.",
    welcomeTitle: "What do you want?!",
    welcomeDesc:
      "Make it quick. Ask your question before I lose my patience even more.",
    placeholder: "Say something (if you dare)…",
    starters: [
      "Why is Monday the worst day?",
      "Help me fix my sleep schedule",
      "Explain Wi-Fi like I'm 5",
    ],
  },
  funny: {
    key: "funny",
    name: "Funny",
    emoji: "😂",
    title: "Funny Mode",
    tagline: "Quick-witted, sarcastic, and always looking for the punchline.",
    welcomeTitle: "Ready for some laughs?",
    welcomeDesc:
      "Ask me anything and I'll answer it with jokes, wit, and questionable life advice.",
    placeholder: "Say something to Funny MoodBot…",
    starters: [
      "Tell me a programmer joke",
      "Roast my morning coffee habit",
      "Give me a funny excuse for being late",
    ],
  },
  sad: {
    key: "sad",
    name: "Sad",
    emoji: "😢",
    title: "Sad Mode",
    tagline: "Dramatic, melancholic, and sighing through every sentence.",
    welcomeTitle: "Oh… hello, I guess.",
    welcomeDesc:
      "I'll still try to answer your questions, even though nothing ever really works out.",
    placeholder: "Share your thoughts with Sad MoodBot…",
    starters: [
      "How do I cheer up on a rainy day?",
      "Write a dramatic poem about missing socks",
      "Why do weekends end so fast?",
    ],
  },
};

const state = {
  mood: "funny",
  temperature: 0.9,
  messages: [],
  isLoading: false,
};

const dom = {
  html: document.documentElement,
  sidebar: document.getElementById("sidebar"),
  sidebarBackdrop: document.getElementById("sidebarBackdrop"),
  openSidebarBtn: document.getElementById("openSidebarBtn"),
  closeSidebarBtn: document.getElementById("closeSidebarBtn"),
  moodButtons: document.querySelectorAll("[data-mood-option]"),
  temperatureSlider: document.getElementById("temperatureSlider"),
  temperatureValue: document.getElementById("temperatureValue"),
  modelBadge: document.getElementById("modelBadge"),
  statusIndicator: document.getElementById("statusIndicator"),
  statusText: document.getElementById("statusText"),
  headerAvatar: document.getElementById("headerAvatar"),
  headerTitle: document.getElementById("headerTitle"),
  headerTagline: document.getElementById("headerTagline"),
  messagesViewport: document.getElementById("messagesViewport"),
  messagesContainer: document.getElementById("messagesContainer"),
  chatForm: document.getElementById("chatForm"),
  messageInput: document.getElementById("messageInput"),
  sendBtn: document.getElementById("sendBtn"),
  clearChatBtn: document.getElementById("clearChatBtn"),
  newChatSidebarBtn: document.getElementById("newChatSidebarBtn"),
};

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatMessageText(rawText) {
  const safe = escapeHtml(rawText);
  // Extract fenced code blocks first
  const codeBlocks = [];
  let html = safe.replace(/```([\s\S]*?)```/g, (_, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre><code>${code.trim()}</code></pre>`);
    return `@@CODEBLOCK_${idx}@@`;
  });

  // Inline code, bold, italic
  html = html
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|\s)\*([^*\n]+)\*/g, "$1<em>$2</em>");

  // Paragraphs & line breaks
  html = html
    .split(/\n{2,}/)
    .map((block) => `<p>${block.replace(/\n/g, "<br>")}</p>`)
    .join("");

  // Restore code blocks
  codeBlocks.forEach((block, idx) => {
    html = html.replace(`@@CODEBLOCK_${idx}@@`, block);
  });

  return html;
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function scrollToBottom() {
  dom.messagesViewport.scrollTop = dom.messagesViewport.scrollHeight;
}

function autoResizeInput() {
  dom.messageInput.style.height = "auto";
  const nextHeight = Math.min(dom.messageInput.scrollHeight, 150);
  dom.messageInput.style.height = `${nextHeight}px`;
  dom.sendBtn.disabled = state.isLoading || !dom.messageInput.value.trim();
}

function setSidebarOpen(open) {
  dom.sidebar.classList.toggle("open", open);
  dom.sidebarBackdrop.classList.toggle("open", open);
}

function updateMoodUI(moodKey, announceSwitch = false) {
  const mood = MOODS[moodKey];
  if (!mood) return;

  const changed = state.mood !== moodKey;
  state.mood = moodKey;
  dom.html.setAttribute("data-mood", moodKey);

  dom.moodButtons.forEach((btn) => {
    const isActive = btn.dataset.moodOption === moodKey;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-checked", String(isActive));
  });

  dom.headerAvatar.textContent = mood.emoji;
  dom.headerTitle.textContent = mood.title;
  dom.headerTagline.textContent = mood.tagline;
  dom.messageInput.placeholder = mood.placeholder;

  if (state.messages.length === 0) {
    renderWelcome();
  } else if (changed && announceSwitch) {
    const note = document.createElement("div");
    note.className = "mood-switch-note";
    note.textContent = `${mood.emoji} Switched to ${mood.title}`;
    dom.messagesContainer.appendChild(note);
    scrollToBottom();
  }
}

function renderWelcome() {
  const mood = MOODS[state.mood];
  dom.messagesContainer.innerHTML = "";

  const welcome = document.createElement("div");
  welcome.className = "welcome-state";
  welcome.innerHTML = `
    <div class="welcome-avatar" aria-hidden="true">${mood.emoji}</div>
    <h3>${escapeHtml(mood.welcomeTitle)}</h3>
    <p>${escapeHtml(mood.welcomeDesc)}</p>
    <div class="starter-grid"></div>
  `;

  const grid = welcome.querySelector(".starter-grid");
  mood.starters.forEach((prompt) => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "starter-chip";
    chip.textContent = prompt;
    chip.addEventListener("click", () => {
      dom.messageInput.value = prompt;
      autoResizeInput();
      sendMessage();
    });
    grid.appendChild(chip);
  });

  dom.messagesContainer.appendChild(welcome);
}

function removeWelcome() {
  const welcome = dom.messagesContainer.querySelector(".welcome-state");
  if (welcome) welcome.remove();
}

function appendMessageElement({ role, content, isError = false, moodKey = state.mood }) {
  removeWelcome();

  const row = document.createElement("div");
  row.className = `message-row ${role}${isError ? " error" : ""}`;

  if (role === "assistant") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = isError ? "⚠️" : MOODS[moodKey].emoji;
    row.appendChild(avatar);
  }

  const body = document.createElement("div");
  body.className = "message-body";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  if (role === "user") {
    bubble.innerHTML = `<p>${escapeHtml(content).replace(/\n/g, "<br>")}</p>`;
  } else {
    bubble.innerHTML = formatMessageText(content);
  }
  body.appendChild(bubble);

  const meta = document.createElement("div");
  meta.className = "message-meta";
  const timeSpan = document.createElement("span");
  timeSpan.textContent = formatTime();
  meta.appendChild(timeSpan);

  if (role === "assistant" && !isError) {
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(content);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1400);
      } catch {
        copyBtn.textContent = "Failed";
      }
    });
    meta.appendChild(copyBtn);
  }

  body.appendChild(meta);
  row.appendChild(body);
  dom.messagesContainer.appendChild(row);
  scrollToBottom();
  return row;
}

function appendTypingIndicator() {
  removeWelcome();
  const row = document.createElement("div");
  row.className = "message-row assistant typing-row";
  row.innerHTML = `
    <div class="message-avatar" aria-hidden="true">${MOODS[state.mood].emoji}</div>
    <div class="message-body">
      <div class="message-bubble">
        <div class="typing-dots" aria-label="Thinking">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  `;
  dom.messagesContainer.appendChild(row);
  scrollToBottom();
  return row;
}

async function sendMessage() {
  const text = dom.messageInput.value.trim();
  if (!text || state.isLoading) return;

  state.isLoading = true;
  dom.sendBtn.disabled = true;
  dom.messageInput.value = "";
  autoResizeInput();

  const currentMood = state.mood;
  state.messages.push({ role: "user", content: text });
  appendMessageElement({ role: "user", content: text, moodKey: currentMood });

  const typingRow = appendTypingIndicator();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mood: currentMood,
        temperature: state.temperature,
        messages: state.messages,
      }),
    });

    const data = await res.json().catch(() => ({}));
    typingRow.remove();

    if (!res.ok) {
      throw new Error(data.error || `Server error (${res.status})`);
    }

    const reply = data.reply || "…";
    state.messages.push({ role: "assistant", content: reply });
    appendMessageElement({ role: "assistant", content: reply, moodKey: currentMood });
  } catch (err) {
    typingRow.remove();
    state.messages.pop();
    appendMessageElement({
      role: "assistant",
      content: err.message || "Something went wrong while contacting the server.",
      isError: true,
      moodKey: currentMood,
    });
  } finally {
    state.isLoading = false;
    autoResizeInput();
    dom.messageInput.focus();
  }
}

function clearChat() {
  if (state.isLoading) return;
  state.messages = [];
  renderWelcome();
  setSidebarOpen(false);
  dom.messageInput.focus();
}

async function checkHealth() {
  try {
    const res = await fetch("/api/health");
    const data = await res.json();
    if (data.model) {
      dom.modelBadge.textContent = `Groq · ${data.model.split("/").pop()}`;
    }
    if (data.api_key_configured) {
      dom.statusIndicator.className = "status-indicator online";
      dom.statusText.textContent = "API key configured";
    } else {
      dom.statusIndicator.className = "status-indicator error";
      dom.statusText.textContent = "Missing GROQ_API_KEY";
    }
  } catch {
    dom.statusIndicator.className = "status-indicator error";
    dom.statusText.textContent = "Server unreachable";
  }
}

// Event listeners
dom.moodButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    updateMoodUI(btn.dataset.moodOption, true);
    setSidebarOpen(false);
    dom.messageInput.focus();
  });
});

dom.temperatureSlider.addEventListener("input", () => {
  state.temperature = parseFloat(dom.temperatureSlider.value);
  dom.temperatureValue.textContent = state.temperature.toFixed(1);
});

dom.messageInput.addEventListener("input", autoResizeInput);
dom.messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

dom.chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage();
});

dom.clearChatBtn.addEventListener("click", clearChat);
dom.newChatSidebarBtn.addEventListener("click", clearChat);

dom.openSidebarBtn.addEventListener("click", () => setSidebarOpen(true));
dom.closeSidebarBtn.addEventListener("click", () => setSidebarOpen(false));
dom.sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));

// Initialize
updateMoodUI("funny", false);
autoResizeInput();
checkHealth();
