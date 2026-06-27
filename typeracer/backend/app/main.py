from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random, time, sqlite3, os

app = FastAPI(title="TypeRacer Pro API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Database setup ────────────────────────────────────────────────────────────
DB = os.path.join(os.path.dirname(__file__), "scores.db")

def init_db():
    conn = sqlite3.connect(DB)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS scores (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            wpm       REAL NOT NULL,
            accuracy  REAL NOT NULL,
            category  TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

init_db()

# ── Paragraphs ────────────────────────────────────────────────────────────────
PARAGRAPHS = {
    "programming": [
        "The best code is code that never needs to be written. Simplicity is the soul of efficiency and every line you add is a line that can break.",
        "Clean code always looks like it was written by someone who cares. It is not enough for code to work — it must also be readable and maintainable.",
        "First make it work, then make it right, then make it fast. Premature optimization is the root of all evil in software development.",
        "A good programmer is someone who always looks both ways before crossing a one-way street. Always test your assumptions before deploying.",
        "Programming is not about typing, it is about thinking. The keyboard is just the tool that translates your thoughts into instructions a machine can follow.",
        "Any fool can write code that a computer can understand. Good programmers write code that humans can understand too.",
        "The most important property of a program is whether it accomplishes the intention of its user. Everything else is secondary.",
    ],
    "motivation": [
        "The secret of getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks.",
        "Success is not final, failure is not fatal — it is the courage to continue that counts. Every setback is a setup for a comeback.",
        "Do not watch the clock. Do what it does and keep going. Time waits for no one, so make every second count in everything you do.",
        "The only way to do great work is to love what you do. If you have not found it yet, keep looking — do not settle for anything less.",
        "Believe you can and you are halfway there. The mind is everything — what you think, you become. Your attitude determines your direction.",
        "It does not matter how slowly you go as long as you do not stop. Persistence and determination alone are omnipotent forces in life.",
    ],
    "science": [
        "The important thing is to not stop questioning. Curiosity has its own reason for existing. One cannot help but be in awe when contemplating the mysteries of eternity.",
        "Science is not only a disciple of reason but also one of romance and passion. It is the poetry of reality written in the language of mathematics.",
        "In science it often happens that scientists say that they know something is true even before they can show it. That is called intuition.",
        "The universe is under no obligation to make sense to you. It operates by its own rules, and our job is to discover and understand those rules.",
        "Research is to see what everybody else has seen and to think what nobody else has thought. Innovation begins where convention ends.",
    ],
    "literature": [
        "Not all those who wander are lost. The old that is strong does not wither, deep roots are not reached by the frost, and in the darkness light shall spring.",
        "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief.",
        "To be or not to be, that is the question. Whether it is nobler in the mind to suffer the slings and arrows of outrageous fortune or to take arms against a sea of troubles.",
        "All happy families are alike but each unhappy family is unhappy in its own way. The truth of this observation extends far beyond the family into all of human experience.",
        "It is a truth universally acknowledged that a single man in possession of a good fortune must be in want of a wife. Society shapes us more than we realise.",
    ],
}

ALL = [p for ps in PARAGRAPHS.values() for p in ps]

# ── Models ────────────────────────────────────────────────────────────────────
class ScoreIn(BaseModel):
    wpm:      float
    accuracy: float
    category: str

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "TypeRacer Pro API Running!"}

@app.get("/paragraph")
def get_paragraph(category: str = "random"):
    if category == "random" or category not in PARAGRAPHS:
        text = random.choice(ALL)
        cat  = next(k for k, v in PARAGRAPHS.items() if text in v)
    else:
        text = random.choice(PARAGRAPHS[category])
        cat  = category
    return {"text": text, "category": cat, "word_count": len(text.split())}

@app.get("/categories")
def get_categories():
    return {"categories": list(PARAGRAPHS.keys()) + ["random"]}

@app.post("/score")
def save_score(score: ScoreIn):
    conn = sqlite3.connect(DB)
    conn.execute(
        "INSERT INTO scores (wpm, accuracy, category) VALUES (?, ?, ?)",
        (score.wpm, score.accuracy, score.category)
    )
    conn.commit()
    conn.close()
    return {"message": "Score saved!"}

@app.get("/leaderboard")
def get_leaderboard():
    conn = sqlite3.connect(DB)
    rows = conn.execute(
        "SELECT wpm, accuracy, category, timestamp FROM scores ORDER BY wpm DESC LIMIT 10"
    ).fetchall()
    conn.close()
    return {"scores": [
        {"wpm": r[0], "accuracy": r[1], "category": r[2], "timestamp": r[3]}
        for r in rows
    ]}

@app.get("/stats")
def get_stats():
    conn = sqlite3.connect(DB)
    row = conn.execute(
        "SELECT COUNT(*), AVG(wpm), MAX(wpm), AVG(accuracy) FROM scores"
    ).fetchone()
    conn.close()
    return {
        "total_tests": row[0],
        "avg_wpm":     round(row[1] or 0, 1),
        "best_wpm":    round(row[2] or 0, 1),
        "avg_accuracy":round(row[3] or 0, 1),
    }
