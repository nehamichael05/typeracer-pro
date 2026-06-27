import { useEffect, useRef } from 'react'

export default function TypingArea({ paragraph, typed, onChange, finished, started }) {
  const ref = useRef()

  useEffect(() => {
    if (!finished && ref.current) ref.current.focus()
  }, [paragraph, finished])

  // Render each character with colour
  const chars = paragraph.split('').map((ch, i) => {
    let color = 'text-slate-500'
    if (i < typed.length) {
      color = typed[i] === ch ? 'text-emerald-400' : 'text-rose-400'
    } else if (i === typed.length) {
      color = 'text-white'
    }
    const bg = typed[i] !== ch && i < typed.length ? 'bg-rose-900/30' : ''
    const cursor = i === typed.length ? 'border-l-2 border-violet-400 animate-pulse' : ''
    return (
      <span key={i} className={`${color} ${bg} ${cursor} font-mono text-xl leading-relaxed`}>
        {ch}
      </span>
    )
  })

  return (
    <div className="relative">
      {/* Display paragraph */}
      <div
        className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 mb-4 leading-loose cursor-text select-none"
        onClick={() => ref.current?.focus()}
      >
        {chars}
      </div>

      {/* Hidden textarea */}
      <textarea
        ref={ref}
        value={typed}
        onChange={e => !finished && onChange(e.target.value)}
        className="absolute opacity-0 top-0 left-0 w-full h-full resize-none cursor-default"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />

      {!started && !finished && (
        <p className="text-center text-slate-500 text-sm mt-2">
          Click the text above and start typing to begin the test
        </p>
      )}
    </div>
  )
}
