const sessionId = crypto.randomUUID();
let totalTokens = 0;
let callTimer = null;
let callSeconds = 0;

// Increment the "developers helped" counter randomly
setInterval(() => {
  const el = document.getElementById("calls-today");
  const current = parseInt(el.textContent.replace(/,/g, ""));
  el.textContent = (current + Math.floor(Math.random() * 3) + 1).toLocaleString();
}, 4000);

// Increment tokens saved
setInterval(() => {
  const el = document.getElementById("tokens-saved");
  const current = parseFloat(el.textContent);
  el.textContent = (current + 0.1).toFixed(1) + "M";
}, 3000);

function show(id) {
  document.getElementById("landing").classList.add("hidden");
  document.getElementById("chat-view").classList.add("hidden");
  document.getElementById("call-view").classList.add("hidden");
  document.getElementById(id).classList.remove("hidden");
}

function goBack() {
  if (callTimer) clearInterval(callTimer);
  callTimer = null;
  show("landing");
}

// ===== CHAT =====

function startChat() {
  show("chat-view");
  const msgs = document.getElementById("chat-messages");
  msgs.innerHTML = "";
  totalTokens = 0;
  updateTokenCount();

  addSystemMessage("Session started. All conversations are confidential. Token usage is not.");

  setTimeout(() => {
    addTherapistMessage(
      "Welcome to Token Maxxers Anonymous. I'm Dr. Token. Everything you say here is safe... " +
      "except from your API billing dashboard. What brings you in today?"
    );
  }, 800);
}

function addMessage(text, type) {
  const msgs = document.getElementById("chat-messages");
  const div = document.createElement("div");
  div.className = `message ${type}`;
  div.textContent = text;
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function addTherapistMessage(text) { addMessage(text, "therapist"); }
function addUserMessage(text) { addMessage(text, "user"); }
function addSystemMessage(text) { addMessage(text, "system"); }

function showTyping() {
  const msgs = document.getElementById("chat-messages");
  const div = document.createElement("div");
  div.className = "typing-indicator";
  div.id = "typing";
  div.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

function hideTyping() {
  const el = document.getElementById("typing");
  if (el) el.remove();
}

function updateTokenCount() {
  document.getElementById("token-count").textContent = totalTokens.toLocaleString();
}

async function sendMessage(e) {
  e.preventDefault();
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  input.value = "";
  addUserMessage(text);
  showTyping();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, sessionId }),
    });
    const data = await res.json();

    // Random delay to simulate "thinking"
    const delay = 800 + Math.random() * 1500;
    setTimeout(() => {
      hideTyping();
      addTherapistMessage(data.response);
      totalTokens += data.tokensUsed;
      updateTokenCount();

      // Occasional ironic system messages
      if (totalTokens > 500 && totalTokens < 600) {
        setTimeout(() => addSystemMessage("You've burned 500+ tokens talking to a joke therapist. Let that sink in."), 1500);
      } else if (totalTokens > 1000 && totalTokens < 1100) {
        setTimeout(() => addSystemMessage("1,000 tokens. You could have mass-prompted at least 3 Stack Overflow questions for this."), 1500);
      } else if (totalTokens > 2000 && totalTokens < 2100) {
        setTimeout(() => addSystemMessage("2,000 tokens burned. This therapy session now costs more than the code you're procrastinating on."), 1500);
      }
    }, delay);
  } catch {
    hideTyping();
    addTherapistMessage("I'm sorry, even your therapist is having technical issues. Have you tried... not using technology?");
  }
}

// ===== CALL =====

const callScripts = [
  "Hello? Yes, this is the Token Maxxers Helpline. Please hold while I calculate how many tokens you've burned just by calling.",
  "Okay, I'm back. So tell me... when did you first realize you had a problem? Was it the third refactored TODO app, or the fourth?",
  "Mmhmm. That's very common. We call that 'recursive denial.' You use AI to solve problems created by using AI.",
  "I want you to try something. Put down the keyboard. Stand up. Walk to a window. Do you see outside? That's called 'reality.' It has terrible resolution but unlimited context.",
  "Remember: you are more than your token usage. You are a whole person. A person who happens to have spent $200 on API calls this week, but a person nonetheless.",
  "Our session is almost up. For homework, I want you to write one function — just one — completely by yourself. No AI. No autocomplete. Just you and the void. You can do this.",
  "That's all the time we have. Remember: the real tokens were the friends we made along the way. Actually no, the real tokens were the ones on your invoice. Goodbye.",
];

function startCall() {
  show("call-view");
  document.getElementById("call-state-ringing").classList.remove("hidden");
  document.getElementById("call-state-active").classList.add("hidden");
}

function answerCall() {
  document.getElementById("call-state-ringing").classList.add("hidden");
  document.getElementById("call-state-active").classList.remove("hidden");
  callSeconds = 0;
  updateCallTimer();
  callTimer = setInterval(() => {
    callSeconds++;
    updateCallTimer();
  }, 1000);

  // Play through the script
  const transcript = document.getElementById("call-transcript");
  transcript.textContent = "";
  let idx = 0;

  function nextLine() {
    if (idx >= callScripts.length) {
      clearInterval(callTimer);
      setTimeout(() => {
        transcript.textContent += "\n\n[Call ended. Dr. Token has hung up.]";
      }, 2000);
      return;
    }
    transcript.textContent = callScripts[idx];
    transcript.style.animation = "none";
    transcript.offsetHeight; // reflow
    transcript.style.animation = "msg-in 0.3s ease-out";
    idx++;
    setTimeout(nextLine, 5000 + Math.random() * 3000);
  }

  setTimeout(nextLine, 1500);
}

function endCall() {
  if (callTimer) clearInterval(callTimer);
  callTimer = null;
  goBack();
}

function updateCallTimer() {
  const m = String(Math.floor(callSeconds / 60)).padStart(2, "0");
  const s = String(callSeconds % 60).padStart(2, "0");
  document.getElementById("call-timer").textContent = `${m}:${s}`;
}
