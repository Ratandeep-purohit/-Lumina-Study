const express = require('express');
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');
const router = express.Router();

// Get all subjects
router.get('/', auth, async (req, res) => {
  try {
    const subjects = await Subject.find({ userId: req.userId });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Create subject
router.post('/', auth, async (req, res) => {
  try {
    const { name, color } = req.body;
    const newSubject = new Subject({
      userId: req.userId,
      name,
      color
    });
    await newSubject.save();
    res.json(newSubject);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete subject
router.delete('/:id', auth, async (req, res) => {
  try {
    const subject = await Subject.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!subject) return res.status(404).json({ error: 'Subject not found' });
    res.json({ message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
