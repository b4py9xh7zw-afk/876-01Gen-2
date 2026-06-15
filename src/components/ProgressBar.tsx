import { cn } from '@/lib/utils'

interface ProgressBarProps {
  progress: number
  color?: 'primary' | 'success' | 'danger' | 'warning' | 'accent'
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  label?: string
  className?: string
}

const colorMap: Record<string, string> = {
  primary: 'bg-primary-500',
  success: 'bg-success-500',
  danger: 'bg-danger-500',
  warning: 'bg-amber-500',
  accent: 'bg-accent-500',
}

const sizeMap: Record<string, string> = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
}

export default function ProgressBar({
  progress,
  color = 'primary',
  size = 'md',
  showLabel = false,
  label,
  className,
}: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100)
  const displayLabel = label ?? `${Math.round(clampedProgress)}%`

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <span className="text-slate-600">{displayLabel}</span>
          <span className="font-medium text-slate-800">{Math.round(clampedProgress)}%</span>
        </div>
      )}
      <div className={cn('w-full overflow-hidden rounded-full bg-slate-200', sizeMap[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            colorMap[color]
          )}
          style={{ width: `${clampedProgress}%` }}
        />
      </div>
    </div>
  )
}
