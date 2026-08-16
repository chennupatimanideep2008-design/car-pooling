import { Star } from 'lucide-react'
import clsx from 'clsx'

export default function StarRating({
  value,
  onChange,
  size = 18,
  readonly = false,
}: {
  value: number
  onChange?: (v: number) => void
  size?: number
  readonly?: boolean
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(s)}
          className={clsx(
            'transition',
            !readonly && 'hover:scale-110',
            readonly && 'cursor-default'
          )}
        >
          <Star
            size={size}
            className={clsx(
              s <= Math.round(value)
                ? 'fill-signal-400 text-signal-400'
                : 'text-slate-600'
            )}
          />
        </button>
      ))}
      {readonly && (
        <span className="ml-1 text-xs text-slate-400 tabular-nums">
          {value.toFixed(1)}
        </span>
      )}
    </div>
  )
}
