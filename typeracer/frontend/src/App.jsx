import { useState, useEffect, useRef, useCallback } from 'react'
import { Keyboard, RefreshCcw, Trophy, Play, CheckCircle2, Zap } from 'lucide-react'
import TypingArea  from './components/TypingArea'
import StatBar     from './components/StatBar'
import Leaderboard from './components/Leaderboard'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const CATEGORIES = ['random', 'programming', 'motivation', 'science', 'literature']

export default function App() {
  const [tab,       setTab]       = useState('test')   // test | leaderboard
  const [paragraph, setParagraph] = useState('')
  const [category,  setCategory]  = useState('random')
  const [pCat,      setPCat]      = useState('')
  const [typed,     setTyped]     = useState('')
  const [started,   setStarted]   = useState(false)
  const [finished,  setFinished]  = useState(false)
  const [wpm,       setWpm]       = useState(0)
  const [accuracy,  setAccuracy]  = useState(100)
  const [elapsed,   setElapsed]   = useState(0)
  const [errors,    setErrors]    = useState(0)
  const startTime = useRef(null)
  const timer     = useRef(null)

  async function loadParagraph(cat = category) {
    try {
      const res = await fetch(`${API}/paragraph?category=${cat}`)
      const data = await res.json()
      setParagraph(data.text)
      setPCat(data.category)
    } catch {
      setParagraph("The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!")
      setPCat('fallback')
    }
    setTyped('')
    setStarted(false)
    setFinished(false)
    setWpm(0)
    setAccuracy(100)
    setElapsed(0)
    setErrors(0)
    startTime.current = null
    clearInterval(timer.current)
  }

  useEffect(() => { loadParagraph() }, [])

  // Live WPM and timer
  useEffect(() => {
    if (started && !finished) {
      timer.current = setInterval(() => {
        const secs = (Date.now() - startTime.current) / 1000
        setElapsed(Math.round(secs))
        const words = typed.trim().split(/\s+/).filter(Boolean).length
        setWpm(Math.round((words / secs) * 60))
      }, 500)
    }
    return () => clearInterval(timer.current)
  }, [started, finished, typed])

  function handleType(value) {
    if (finished) return

    if (!started && value.length > 0) {
      setStarted(true)
      startTime.current = Date.now()
    }

    setTyped(value)

    // Count errors
    let errs = 0
    for (let i = 0; i < value.length; i++) {
      if (value[i] !== paragraph[i]) errs++
    }
    setErrors(errs)

    const total = value.length
    const correct = total - errs
    setAccuracy(total > 0 ? Math.round((correct / total) * 100) : 100)

    // Check if finished
    if (value === paragraph) {
      clearInterval(timer.current)
      setFinished(true)
      const secs = (Date.now() - startTime.current) / 1000
      const words = paragraph.split(' ').length
      const finalWpm  = Math.round((words / secs) * 60)
      const finalAcc  = Math.round(((total - errs) / total) * 100)
      setWpm(finalWpm)
      setAccuracy(finalAcc)

      // Save score
      fetch(`${API}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wpm: finalWpm, accuracy: finalAcc, category: pCat }),
      }).catch(() => {})
    }
  }

  const progress = paragraph ? Math.round((typed.length / paragraph.length) * 100) : 0

  const wpmColor = wpm >= 80 ? 'text-emerald-400' : wpm >= 50 ? 'text-amber-400' : 'text-rose-400'
  const accColor = accuracy >= 95 ? 'text-emerald-400' : accuracy >= 80 ? 'text-amber-400' : 'text-rose-400'

  return (
    <div className="min-h-screen bg-slate-900">

      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-20 bg-slate-900/90 backdrop-blur">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center">
              <Keyboard size={18} className="text-white" />
            </div>
            <div>
              <div className="font-extrabold text-white leading-none">TypeRacer Pro</div>
              <div className="text-xs text-slate-500">How fast can you type?</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTab('test')}
              className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${tab === 'test' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Zap size={14} className="inline mr-1" />Test
            </button>
            <button
              onClick={() => setTab('leaderboard')}
              className={`px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${tab === 'leaderboard' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Trophy size={14} className="inline mr-1" />Scores
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">

        {/* ── TEST TAB ── */}
        {tab === 'test' && (
          <div className="space-y-6">

            {/* Category selector */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => { setCategory(c); loadParagraph(c) }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-full capitalize transition-colors
                    ${category === c
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white border border-slate-700'}`}
                >
                  {c}
                </button>
              ))}
              <button
                onClick={() => loadParagraph()}
                className="ml-auto px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-800 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center gap-1.5 transition-colors"
              >
                <RefreshCcw size={11} />
                New text
              </button>
            </div>

            {/* Live stats */}
            <div className="grid grid-cols-4 gap-3">
              <StatBar label="WPM"      value={wpm}        color={wpmColor} />
              <StatBar label="Accuracy" value={`${accuracy}%`} color={accColor} />
              <StatBar label="Errors"   value={errors}     color={errors > 0 ? 'text-rose-400' : 'text-slate-400'} />
              <StatBar label="Time"     value={`${elapsed}s`} color="text-cyan-400" />
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Typing area */}
            {paragraph && (
              <TypingArea
                paragraph={paragraph}
                typed={typed}
                onChange={handleType}
                finished={finished}
                started={started}
              />
            )}

            {/* Finished banner */}
            {finished && (
              <div className="bg-emerald-900/30 border border-emerald-500/30 rounded-2xl p-6 text-center">
                <CheckCircle2 size={32} className="text-emerald-400 mx-auto mb-3" />
                <h2 className="text-2xl font-extrabold text-white">Test Complete! 🎉</h2>
                <p className="text-slate-400 mt-1 mb-4">
                  You typed <span className="text-violet-400 font-bold">{wpm} WPM</span> with{' '}
                  <span className="text-emerald-400 font-bold">{accuracy}% accuracy</span>
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => loadParagraph()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 transition-colors"
                  >
                    <Play size={15} />
                    Try Again
                  </button>
                  <button
                    onClick={() => setTab('leaderboard')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-600 transition-colors"
                  >
                    <Trophy size={15} />
                    View Scores
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── LEADERBOARD TAB ── */}
        {tab === 'leaderboard' && <Leaderboard />}
      </main>
    </div>
  )
}
