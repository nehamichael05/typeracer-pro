export default function StatBar({ label, value, unit, color = 'text-violet-400' }) {
  return (
    <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-4 text-center">
      <div className={`text-3xl font-extrabold font-mono ${color}`}>{value}</div>
      <div className="text-xs text-slate-400 mt-1 font-medium uppercase tracking-wider">{label}</div>
      {unit && <div className="text-xs text-slate-600 mt-0.5">{unit}</div>}
    </div>
  )
}
