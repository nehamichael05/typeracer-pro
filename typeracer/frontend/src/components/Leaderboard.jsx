import { Trophy, RefreshCcw } from 'lucide-react'
import { useState, useEffect } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Leaderboard() {
  const [scores, setScores] = useState([])
  const [stats,  setStats]  = useState(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const [lb, st] = await Promise.all([
        fetch(`${API}/leaderboard`).then(r => r.json()),
        fetch(`${API}/stats`).then(r => r.json()),
      ])
      setScores(lb.scores)
      setStats(st)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="space-y-4">
      {/* Overall stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Tests Taken', value: stats.total_tests, color: 'text-violet-400' },
            { label: 'Avg WPM',     value: stats.avg_wpm,     color: 'text-cyan-400'   },
            { label: 'Best WPM',    value: stats.best_wpm,    color: 'text-amber-400'  },
            { label: 'Avg Accuracy',value: `${stats.avg_accuracy}%`, color: 'text-emerald-400' },
          ].map(s => (
            <div key={s.label} className="bg-slate-800/60 border border-slate-700 rounded-xl p-3 text-center">
              <div className={`text-2xl font-extrabold font-mono ${s.color}`}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Top scores */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Trophy size={16} className="text-amber-400" />
            <span className="font-bold text-slate-200">Top Scores</span>
          </div>
          <button onClick={load} className="text-slate-500 hover:text-slate-300 transition-colors">
            <RefreshCcw size={14} />
          </button>
        </div>

        {loading && (
          <div className="text-center py-8 text-slate-500 text-sm">Loading...</div>
        )}

        {!loading && scores.length === 0 && (
          <div className="text-center py-8 text-slate-500 text-sm">
            No scores yet — complete a test to appear here!
          </div>
        )}

        {!loading && scores.map((s, i) => (
          <div key={i} className={`flex items-center px-5 py-3 ${i % 2 === 0 ? 'bg-slate-800/30' : ''} border-b border-slate-700/50 last:border-0`}>
            <span className="w-8 text-lg">{medals[i] || `#${i + 1}`}</span>
            <span className="font-mono font-bold text-violet-400 w-16">{s.wpm}</span>
            <span className="text-slate-400 text-sm w-16">WPM</span>
            <span className="font-mono text-emerald-400 text-sm w-16">{s.accuracy}%</span>
            <span className="text-slate-600 text-xs capitalize ml-auto">{s.category}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
