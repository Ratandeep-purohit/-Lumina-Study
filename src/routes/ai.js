const express = require('express');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

async function callAI(prompt) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    throw new Error('AI_API_KEY not set');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`AI API error: ${err}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// POST /api/ai/study-plan
// Body: { subject, hoursPerDay, daysAvailable, goal }
router.post('/study-plan', async (req, res) => {
  try {
    const { subject, hoursPerDay, daysAvailable, goal } = req.body;
    if (!subject || !hoursPerDay || !daysAvailable) {
      return res.status(400).json({ error: 'subject, hoursPerDay and daysAvailable are required' });
    }
    const prompt = `You are a professional academic advisor. Create a detailed, structured study plan for the following:
Subject/Topic: ${subject}
Goal/Objective: ${goal || 'Master the subject'}
Hours available per day: ${hoursPerDay}
Days available: ${daysAvailable}

Provide a day-by-day study plan in JSON format like this:
{
  "overview": "brief overall plan description",
  "totalHours": number,
  "days": [
    {
      "day": 1,
      "topic": "topic name",
      "tasks": ["task 1", "task 2"],
      "duration": "X hours",
      "resources": ["resource 1"]
    }
  ],
  "tips": ["tip 1", "tip 2"]
}
Only respond with the JSON, no extra text.`;

    const text = await callAI(prompt);
    let plan;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      plan = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    } catch {
      plan = { overview: text, days: [], tips: [] };
    }
    res.json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI service failed' });
  }
});

// POST /api/ai/task-breakdown
// Body: { task, context }
router.post('/task-breakdown', async (req, res) => {
  try {
    const { task, context } = req.body;
    if (!task) return res.status(400).json({ error: 'task is required' });
    const prompt = `You are a productivity expert. Break down this academic task into actionable subtasks:
Task: ${task}
Context: ${context || 'Academic/Study task'}

Respond with JSON:
{
  "subtasks": [
    { "title": "subtask title", "duration": "estimated time", "priority": "high|medium|low" }
  ],
  "estimatedTotal": "total estimated time",
  "advice": "brief motivational advice"
}
Only respond with the JSON, no extra text.`;

    const text = await callAI(prompt);
    let result;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      result = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    } catch {
      result = { subtasks: [], estimatedTotal: 'N/A', advice: text };
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI service failed' });
  }
});

// POST /api/ai/motivate
// Body: { userName, completedTasks, studyHours, pendingTasks }
router.post('/motivate', async (req, res) => {
  try {
    const { userName, completedTasks, studyHours, pendingTasks } = req.body;
    const prompt = `You are an encouraging academic coach. Give a personalized motivational message for a student named ${userName || 'Student'} who has:
- Completed ${completedTasks || 0} tasks
- Studied ${studyHours || 0} hours this week
- Has ${pendingTasks || 0} pending tasks

Keep it concise, warm, and specific (2-3 sentences). Be genuine and encouraging.`;

    const text = await callAI(prompt);
    res.json({ message: text.trim() });
  } catch (err) {
    res.status(500).json({ error: err.message || 'AI service failed' });
  }
});

module.exports = router;
