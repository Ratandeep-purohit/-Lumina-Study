# 💡 Lumina Study – The AI-Powered Study Ecosystem

[![License: MIT](https://img.shields.io/badge/License-MIT-6200ee.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-success)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue)](https://reactjs.org/)
[![AI](https://img.shields.io/badge/AI-Advanced%20Intelligence-7000ff)](https://luminastudy.app/)

**Lumina Study** is a high-performance, AI-driven study planning platform designed to eliminate academic friction. Featuring a state-of-the-art **Glassmorphic Light Theme**, Lumina leverages a premium **Advanced AI API** to provide students with intelligent task management, automated study aids, and data-driven progress insights.

---

## ✨ Why Lumina Study?

Traditional study planners are static. **Lumina is dynamic.** It doesn't just list your tasks; it understands them.

*   **🧠 AI Task Decomposition**: Don't just "Study for Physics." Lumina breaks complex goals into actionable sub-tasks.
*   **⚡ Automated Active Recall**: Generate high-quality flashcards for any topic in seconds using AI.
*   **📊 Productivity Analytics**: Track your focus time and subject-wise performance with beautiful, interactive visualizations.
*   **🎨 Premium Aesthetics**: A "Proper Bright" interface designed for focus, clarity, and a modern student lifestyle.

---

## 🚀 Core Modules

| Module | Intelligent Features |
| :--- | :--- |
| **Command Center** | A high-level overview of pending tasks, weekly productivity trends, and AI-powered motivational insights. |
| **AI Study Advisor** | Your personal tutor. Generate comprehensive study plans for exams or break down difficult topics instantly. |
| **Smart Tasks** | Prioritize your workload with a drag-and-drop feel, featuring AI-suggested steps for every task. |
| **Recall Lab** | 3D interactive flashcards with AI generation. Perfect for mastering complex subjects quickly. |
| **Focus Engine** | Integrated Pomodoro timer with automatic session logging to track every minute of your progress. |

---

## 🛠 Technical Architecture

Lumina is built on a robust **MERN Stack** optimized for performance and security.

*   **Frontend**: React 18, Vite, Tailwind CSS v4 (Light Mode), DaisyUI, Recharts for data visualization.
*   **Backend**: Node.js & Express 5 (latest) with MongoDB/Mongoose.
*   **Intelligence**: Advanced AI Model for low-latency responses.
*   **Security**: JWT-based authentication, bcrypt hashing, Helmet.js headers, and Joi validation.

---

## 📦 Rapid Setup

### 1. Prerequisites
- Node.js 18+ & MongoDB
- Advanced AI API Key

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-username/lumina-study.git
cd lumina-study

# Install dependencies
npm install
cd client && npm install && cd ..
```

### 3. Configuration
Create a `.env` file in the root:
```env
PORT=3000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
AI_API_KEY=your_ai_api_key_here
```

### 4. Seed & Start
```bash
# Populate with demo data
npm run seed

# Run the ecosystem
npm run dev
```
Visit `http://localhost:5173` to start learning.

---

## 🗺 Roadmap
- [ ] **Phase 1**: Real-time collaborative study groups.
- [ ] **Phase 2**: AI-powered PDF summarization and note-taking.
- [ ] **Phase 3**: Mobile app (React Native) for study-on-the-go.

---

## 📄 License
Distributed under the MIT License. See `LICENSE` for more information.

---
**Crafted with 💖 for the next generation of learners.**
