import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUIStore, type ToastType, type ToastMessage } from '@/store/ui'

const toastConfig: Record<ToastType, { icon: typeof CheckCircle; bgClass: string; borderClass: string; iconClass: string }> = {
  success: {
    icon: CheckCircle,
    bgClass: 'bg-success-50',
    borderClass: 'border-success-200',
    iconClass: 'text-success-500',
  },
  error: {
    icon: XCircle,
    bgClass: 'bg-danger-50',
    borderClass: 'border-danger-200',
    iconClass: 'text-danger-500',
  },
  info: {
    icon: Info,
    bgClass: 'bg-primary-50',
    borderClass: 'border-primary-200',
    iconClass: 'text-primary-500',
  },
  warning: {
    icon: AlertTriangle,
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    iconClass: 'text-amber-500',
  },
}

interface ToastItemProps {
  toast: ToastMessage
}

function ToastItem({ toast }: ToastItemProps) {
  const hideToast = useUIStore((state) => state.hideToast)
  const config = toastConfig[toast.type]
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg animate-slide-up',
        config.bgClass,
        config.borderClass
      )}
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0 mt-0.5', config.iconClass)} />
      <p className="flex-1 text-sm text-slate-700">{toast.message}</p>
      <button
        type="button"
        onClick={() => hideToast(toast.id)}
        className="flex-shrink-0 rounded p-1 text-slate-400 hover:bg-white/50 hover:text-slate-600 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export default function Toast() {
  const toasts = useUIStore((state) => state.toasts)
  const visibleToasts = toasts.slice(-3)

  if (visibleToasts.length === 0) return null

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 space-y-2">
      {visibleToasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
