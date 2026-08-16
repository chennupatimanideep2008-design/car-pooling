import clsx from 'clsx'

export default function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80
      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
      : score >= 60
        ? 'bg-signal-500/20 text-signal-400 border-signal-500/40'
        : score >= 40
          ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
          : 'bg-slate-700 text-slate-400 border-slate-600'

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold tabular-nums',
        color
      )}
    >
      {score}
    </span>
  )
}
