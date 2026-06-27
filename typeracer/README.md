# ⌨️ TypeRacer Pro — Typing Speed Test

A full-stack typing speed test app. Type a paragraph, get your WPM, accuracy, and error count in real time. Scores are saved to a leaderboard.

## ✨ Features
- **Real-time WPM** — updates every 500ms as you type
- **Live accuracy** — green/red character highlighting  
- **4 categories** — Programming, Motivation, Science, Literature
- **Leaderboard** — top 10 scores saved to SQLite via FastAPI
- **Overall stats** — total tests, average WPM, best WPM

## 🛠 Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Python + FastAPI |
| Database | SQLite |

## 🚀 Run Locally

**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 📦 Deploy
- **Backend** → Render (Python web service)
- **Frontend** → Vercel (set VITE_API_URL env variable to your Render URL)

## 📝 License
MIT
