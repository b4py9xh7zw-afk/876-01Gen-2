import type { ComponentType, SVGProps } from 'react'
import { cn } from '@/lib/utils'

type GradientVariant = 'blue' | 'green' | 'orange' | 'purple' | 'red'

interface StatCardProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  value: number | string
  label: string
  gradient?: GradientVariant
  suffix?: string
  className?: string
}

const gradientMap: Record<GradientVariant, string> = {
  blue: 'from-blue-500 to-blue-600',
  green: 'from-emerald-500 to-emerald-600',
  orange: 'from-orange-500 to-orange-600',
  purple: 'from-violet-500 to-violet-600',
  red: 'from-rose-500 to-rose-600',
}

export default function StatCard({
  icon: Icon,
  value,
  label,
  gradient = 'blue',
  suffix,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl p-5 text-white shadow-lg',
        'bg-gradient-to-br',
        gradientMap[gradient],
        className
      )}
    >
      <div className="absolute -right-4 -top-4 opacity-20">
        <Icon className="h-24 w-24" />
      </div>

      <div className="relative z-10">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
          <Icon className="h-5 w-5" />
        </div>

        <div className="mb-1 text-3xl font-bold">
          {value}
          {suffix && <span className="ml-1 text-lg font-medium">{suffix}</span>}
        </div>

        <p className="text-sm text-white/80">{label}</p>
      </div>
    </div>
  )
}
