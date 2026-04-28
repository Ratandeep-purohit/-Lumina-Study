const express = require('express');
const Flashcard = require('../models/Flashcard');
const auth = require('../middleware/auth');
const router = express.Router();

async function callAI(prompt) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) throw new Error('AI_API_KEY not set');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  if (!res.ok) throw new Error(`AI API error: ${await res.text()}`);
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// Get all flashcards
router.get('/', auth, async (req, res) => {
  try {
    const flashcards = await Flashcard.find({ userId: req.userId }).populate('subjectId');
    res.json(flashcards);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create flashcard manually
router.post('/', auth, async (req, res) => {
  try {
    const { question, answer, subjectId } = req.body;
    const newCard = new Flashcard({
      userId: req.userId,
      question,
      answer,
      subjectId
    });
    await newCard.save();
    res.json(newCard);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Generate flashcards with AI
router.post('/generate', auth, async (req, res) => {
  try {
    const { topic, count = 5 } = req.body;
    const prompt = `Generate ${count} study flashcards for the topic: "${topic}". 
    Format the response ONLY as a JSON array of objects with "question" and "answer" fields.
    Keep questions concise and answers informative. No markdown formatting.`;

    const text = await callAI(prompt);
    let cards;
    try {
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      cards = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    } catch {
      throw new Error('AI returned invalid format');
    }
    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI generation failed' });
  }
});

module.exports = router;
