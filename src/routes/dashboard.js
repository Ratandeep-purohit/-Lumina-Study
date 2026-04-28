const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const StudyLog = require('../models/StudyLog');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/summary', async (req, res) => {
  try {
    const [totalTasks, completedTasks, pendingTasks, recentTasks, subjectLogs] = await Promise.all([
      Task.countDocuments({ userId: req.userId }),
      Task.countDocuments({ userId: req.userId, status: 'completed' }),
      Task.countDocuments({ userId: req.userId, status: 'pending' }),
      Task.find({ userId: req.userId, status: 'pending' })
        .sort({ deadline: 1, createdAt: -1 })
        .limit(5)
        .populate('subjectId', 'name color'),
      StudyLog.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(req.userId) } },
        {
          $group: {
            _id: '$subjectId',
            totalHours: { $sum: '$hours' }
          }
        },
        {
          $lookup: {
            from: 'subjects',
            localField: '_id',
            foreignField: '_id',
            as: 'subject'
          }
        },
        { $unwind: '$subject' },
        {
          $project: {
            name: '$subject.name',
            color: '$subject.color',
            hours: '$totalHours'
          }
        },
        { $sort: { hours: -1 } }
      ])
    ]);

    const today = new Date();
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    const logs = await StudyLog.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.userId), date: { $gte: start } } },
      {
        $group: {
          _id: {
            y: { $year: '$date' },
            m: { $month: '$date' },
            d: { $dayOfMonth: '$date' }
          },
          totalHours: { $sum: '$hours' }
        }
      },
      { $sort: { '_id.y': 1, '_id.m': 1, '_id.d': 1 } }
    ]);

    const map = new Map();
    logs.forEach(({ _id, totalHours }) => {
      const key = `${_id.y}-${_id.m}-${_id.d}`;
      map.set(key, totalHours);
    });

    const weekly = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      weekly.push({ date: d.toISOString().slice(0, 10), hours: map.get(key) || 0 });
    }

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      recentTasks,
      subjectBreakdown: subjectLogs,
      weeklyStudy: weekly
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute dashboard summary' });
  }
});

module.exports = router;

