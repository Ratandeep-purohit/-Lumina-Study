const express = require('express');
const StudyLog = require('../models/StudyLog');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/', async (req, res) => {
  try {
    const { date, hours } = req.body;
    if (!date || typeof hours !== 'number') {
      return res.status(400).json({ error: 'Date and numeric hours are required' });
    }
    const log = await StudyLog.create({
      userId: req.userId,
      date: new Date(date),
      hours
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create study log' });
  }
});

router.get('/', async (req, res) => {
  try {
    const logs = await StudyLog.find({ userId: req.userId }).sort({ date: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch study logs' });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    const result = await StudyLog.deleteOne({ _id: req.params.id, userId: req.userId });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete study log' });
  }
});

module.exports = router;


