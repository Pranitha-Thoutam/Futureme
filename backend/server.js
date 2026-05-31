const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Google Gemini API
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey === 'your_api_key_here') {
  console.warn("WARNING: GEMINI_API_KEY environment variable is not configured properly in .env!");
}

const genAI = new GoogleGenerativeAI(apiKey || "");

// Helper to sanitize and parse JSON response from Gemini
function cleanAndParseJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

// 1. POST /api/generate-futureme
app.post('/api/generate-futureme', async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "All configuration inputs (name, age, goal, struggle, oneYearVision, tone) are required."
      });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
      return res.status(500).json({
        success: false,
        error: "FutureMe could not respond right now: Gemini API Key is missing on the server. Please add your key to the backend/.env file."
      });
    }

    const systemPrompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}
(Note: 
- "Motivational" means warm, inspiring, supportive, encouraging
- "Brutally Honest" means direct, sharp, no excuses, rigorous reality check
- "Calm Mentor" means peaceful, wise, grounded, balanced, patient
- "CEO Mode" means strategic, focused, execution-heavy, systems and performance-oriented)

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return ONLY valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self addressing the current self. Make it emotionally deep, specific to their struggles, and inspiring.",
  "futureIdentity": "A concise description of who the user is becoming (e.g. 'The Visionary Builder', 'The Execution Machine').",
  "nextMoves": [
    "Action 1 - specific first-step tactical move",
    "Action 2 - specific architectural shift",
    "Action 3 - specific milestone tracker"
  ],
  "habit": "One small specific daily habit they should start today.",
  "warning": "One mistake or pattern of self-sabotage their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Ensure all keys match exactly. Do not wrap in markdown or add notes before/after. Return only pure JSON content.`;

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    
    try {
      const data = cleanAndParseJSON(responseText);
      res.json({
        success: true,
        data: data
      });
    } catch (parseError) {
      console.error("Failed to parse Gemini JSON output:", responseText, parseError);
      res.status(500).json({
        success: false,
        error: "FutureMe could not respond right now: API generated invalid configuration coordinates. Please try again."
      });
    }

  } catch (error) {
    console.error("Gemini Generate FutureMe API Error:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// 2. POST /api/chat-futureme
app.post('/api/chat-futureme', async (req, res) => {
  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: "User Profile and question are required."
      });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
      return res.status(500).json({
        success: false,
        error: "FutureMe could not respond right now: Gemini API Key is missing on the server. Please add your key to the backend/.env file."
      });
    }

    // Format chat history
    let formattedHistory = "";
    if (chatHistory && Array.isArray(chatHistory)) {
      formattedHistory = chatHistory.map(chat => {
        const sender = chat.role === 'user' ? 'User' : 'FutureMe';
        return `${sender}: ${chat.message}`;
      }).join('\n');
    }

    const chatPrompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the user's future self.

User profile:
Name: ${userProfile.name}
Age: ${userProfile.age}
Goal: ${userProfile.goal}
Struggle: ${userProfile.struggle}
One-year vision: ${userProfile.oneYearVision}
Tone: ${userProfile.tone}
(Note on Tone:
- "Motivational": warm, inspiring, supportive
- "Brutally Honest": direct, sharp, no excuses
- "Calm Mentor": peaceful, wise, grounded
- "CEO Mode": strategic, focused, execution-heavy)

Recent chat history:
${formattedHistory}

Current question from the user's current self:
"${question}"

Reply in 2-5 short paragraphs. Give at least one clear, immediate action. Stay in character completely.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(chatPrompt);
    const replyText = result.response.text();

    res.json({
      success: true,
      reply: replyText.trim()
    });

  } catch (error) {
    console.error("Gemini Chat FutureMe API Error:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// Fallback for serving frontend index.html for undefined routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`FutureMe server active on http://localhost:${PORT}`);
  console.log(`Serving frontend static site on the root URL!`);
  console.log(`==================================================`);
});
