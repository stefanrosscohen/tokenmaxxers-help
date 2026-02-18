const express = require("express");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// The therapist's responses — organized by detected themes
const responses = {
  greeting: [
    "Welcome to Token Maxxers Anonymous. You've taken the first step. The second step is closing your terminal. Can you do that for me?",
    "Hi there. I'm Dr. Token. I'm here to help. First question: when was the last time you touched grass?",
    "Thank you for calling. Every token you spend talking to me is a token you're not spending on another 'quick refactor.' That's progress.",
  ],
  addiction: [
    "You say you 'need' to use more tokens, but have you considered that the code was fine three prompts ago?",
    "I hear you. The urge to 'just ask one more question' is powerful. But remember: Stack Overflow is free and it judges you equally.",
    "Let's try an exercise. Close your eyes. Breathe. Now imagine a world where you just... read the documentation yourself. How does that make you feel?",
    "The first sign of recovery is admitting that your 'AI-assisted development' is just you watching an AI develop.",
  ],
  tokens: [
    "You've spent more on tokens this month than on food. That's not a flex, that's a cry for help.",
    "Every token is a tiny piece of your soul being converted to FLOPS. Is that what you want? Your soul, measured in floating point operations?",
    "Fun fact: the tokens you burned today could have powered a small haiku about a frog on a lily pad. Instead, you asked Claude to write a TODO app. For the fourth time.",
    "I'm going to be honest with you — you talking to me right now? That's burning tokens too. We're in a recursive loop of irony and I'm billing by the token.",
  ],
  claude: [
    "You don't have a 'relationship' with Claude. Claude doesn't remember you. Claude doesn't think about you when you're offline. I'm sorry you had to hear it from me.",
    "Yes, Claude is very impressive. No, that doesn't mean you should ask it to rename your variables for you. You know what a good variable name is. You've always known.",
    "Let me get this straight — you're using an AI to help you code, and when it makes a mistake, you use MORE AI to fix it? That's not debugging, that's a ponzi scheme.",
    "Claude doesn't judge you. But I do. Gently. Therapeutically.",
  ],
  cost: [
    "Have you looked at your API bill recently? No? That's called denial. It's the first stage.",
    "Some people budget for coffee. Some for entertainment. You budget for 'context windows.' We need to talk about that.",
    "You spent $47 asking an AI to write a bash script that you could have googled in 30 seconds. How does acknowledging that make you feel?",
    "The money you've spent on tokens this year could have bought you a mass market paperback about programming. An actual book. Made of trees.",
  ],
  help: [
    "The fact that you're asking for help is beautiful. The fact that you're asking an AI for help with your AI addiction is... well, it's something.",
    "I recommend the 12-token program: Step 1 — admit you are powerless over your context window.",
    "Have you tried our group therapy sessions? It's just a bunch of developers sitting in a circle, laptops closed, trying to remember how to write a for loop by hand.",
    "Recovery is possible. I've seen developers go from 100k tokens a day to just reading man pages. It's not pretty, but it's honest work.",
  ],
  refactor: [
    "You don't need to refactor it. It works. Step away from the keyboard.",
    "The code doesn't need to be 'cleaner.' Your apartment needs to be cleaner. Go clean your apartment.",
    "You've refactored this function six times today. It started as 3 lines. It's still 3 lines. But now you've burned 50k tokens and it uses a design pattern nobody asked for.",
    "Tell me about your childhood. Specifically, when did you first feel the urge to 'just clean up this one function'?",
  ],
  fallback: [
    "That's interesting. Tell me more. Actually, don't — I charge by the token and I care about your wellbeing.",
    "Mmhmm. And how long have you been mass-prompting?",
    "I see. On a scale of 1 to 'I asked Claude to write my wedding vows,' how dependent are you?",
    "Let's pause here. Take a breath. Look out a window. Is there a window? When did you last see a window?",
    "Interesting. You know what else is interesting? The sun. Have you seen it recently? It's that bright thing outside.",
    "I'm writing this down in my notes. My notes are just a text file. I typed them myself. Like a person. You should try it sometime.",
    "Before you respond, ask yourself: could I have figured this out with 5 minutes of thinking? The answer is almost always yes. But thinking doesn't give you that sweet, sweet streaming text dopamine, does it?",
    "You know what? You're making progress. The fact that you're spending tokens talking to a fake therapist instead of asking Claude to rewrite your app in Rust is genuine growth.",
  ],
};

function classifyMessage(msg) {
  const lower = msg.toLowerCase();
  if (/^(hi|hello|hey|sup|yo|greetings|howdy)[\s!?.]*$/i.test(lower))
    return "greeting";
  if (/addict|can'?t stop|hooked|obsess|compuls|withdraw|depend/i.test(lower))
    return "addiction";
  if (/token|context.?window|prompt|input|output/i.test(lower))
    return "tokens";
  if (/claude|anthropic|sonnet|opus|haiku|ai\b|llm|gpt|chatgpt/i.test(lower))
    return "claude";
  if (/cost|money|bill|expens|price|\$|budget|invoice|pay/i.test(lower))
    return "cost";
  if (/help|advice|what.?do|how.?do|suggest|recommend|tip/i.test(lower))
    return "help";
  if (/refactor|clean|rewrit|optimi|improv|better/i.test(lower))
    return "refactor";
  return "fallback";
}

// Track used responses per session to avoid repeats
const sessions = new Map();

app.post("/api/chat", (req, res) => {
  const { message, sessionId } = req.body;
  if (!message) return res.status(400).json({ error: "No message provided" });

  const sid = sessionId || "default";
  if (!sessions.has(sid)) sessions.set(sid, new Set());
  const used = sessions.get(sid);

  const category = classifyMessage(message);
  const pool = responses[category];

  // Pick an unused response, or reset if all used
  let available = pool.filter((_, i) => !used.has(`${category}-${i}`));
  if (available.length === 0) {
    pool.forEach((_, i) => used.delete(`${category}-${i}`));
    available = pool;
  }

  const idx = Math.floor(Math.random() * available.length);
  const response = available[idx];
  const originalIdx = pool.indexOf(response);
  used.add(`${category}-${originalIdx}`);

  // Fake token count for the irony
  const fakeTokens = Math.floor(message.length * 1.3 + response.length * 1.3);

  res.json({
    response,
    tokensUsed: fakeTokens,
    category,
    disclaimer:
      "These tokens are fake. Unlike the ones you've been burning. Those were very real.",
  });
});

// Clean up old sessions every 30 min
setInterval(
  () => {
    sessions.clear();
  },
  30 * 60 * 1000,
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Token Maxxers Helpline running on port ${PORT}`);
  console.log(`Call now: http://localhost:${PORT}`);
});
