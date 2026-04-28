const mongoose = require('mongoose');
const User = require('./models/User');
const Task = require('./models/Task');
const StudyLog = require('./models/StudyLog');
const Subject = require('./models/Subject');
const Flashcard = require('./models/Flashcard');
const bcrypt = require('bcrypt');
require('dotenv').config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/study_planner');
    console.log('Seed: Connected to MongoDB');

    // Clear existing
    await User.deleteMany({});
    await Task.deleteMany({});
    await StudyLog.deleteMany({});
    await Subject.deleteMany({});
    await Flashcard.deleteMany({});

    // Create demo user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    const user = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: hashedPassword
    });

    // Create subjects
    const subjects = await Subject.insertMany([
      { userId: user._id, name: 'Computer Science', color: '#6366f1' },
      { userId: user._id, name: 'Mathematics', color: '#ec4899' },
      { userId: user._id, name: 'Physics', color: '#10b981' }
    ]);

    // Create tasks
    await Task.insertMany([
      { userId: user._id, subjectId: subjects[0]._id, title: 'Learn React Hooks', priority: 'high', status: 'completed' },
      { userId: user._id, subjectId: subjects[0]._id, title: 'API Integration', priority: 'medium', status: 'pending' },
      { userId: user._id, subjectId: subjects[1]._id, title: 'Calculus Assignment', priority: 'high', status: 'pending' }
    ]);

    // Create study logs
    const now = new Date();
    await StudyLog.insertMany([
      { userId: user._id, subjectId: subjects[0]._id, date: now, hours: 2.5 },
      { userId: user._id, subjectId: subjects[1]._id, date: new Date(now.setDate(now.getDate() - 1)), hours: 1.5 },
      { userId: user._id, subjectId: subjects[2]._id, date: new Date(now.setDate(now.getDate() - 2)), hours: 3.0 }
    ]);

    // Create flashcards
    await Flashcard.insertMany([
      { userId: user._id, subjectId: subjects[0]._id, question: 'What is a React Hook?', answer: 'A special function that lets you "hook into" React features like state and lifecycle.' },
      { userId: user._id, subjectId: subjects[0]._id, question: 'What is the purpose of useEffect?', answer: 'To perform side effects in functional components, such as data fetching or subscriptions.' },
      { userId: user._id, subjectId: subjects[1]._id, question: 'What is a Derivative?', answer: 'The rate at which a function is changing at any given point.' }
    ]);

    console.log('Seed: Demo data created successfully!');
    process.exit();
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();
