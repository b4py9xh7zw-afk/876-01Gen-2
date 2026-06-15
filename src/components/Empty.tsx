import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

interface EmptyProps {
  icon?: React.ComponentType<{ className?: string }>
  title?: string
  description?: string
  action?: React.ReactNode
  className?: string
}

export default function Empty({
  icon: Icon = Inbox,
  title = '暂无数据',
  description,
  action,
  className,
}: EmptyProps) {
  return (
    <div className={cn('flex h-full flex-col items-center justify-center py-12 px-4', className)}>
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Icon className="h-8 w-8 text-slate-400" />
      </div>
      <h3 className="mb-1 text-base font-medium text-slate-800">{title}</h3>
      {description && (
        <p className="mb-4 text-center text-sm text-slate-500">{description}</p>
      )}
      {action}
    </div>
  )
}
