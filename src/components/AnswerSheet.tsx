import { cn } from '@/lib/utils'

type QuestionStatus = 'unanswered' | 'answered' | 'current' | 'correct' | 'wrong'

interface AnswerSheetProps {
  total: number
  currentIndex: number
  answers: Record<number, number>
  correctAnswers?: Record<number, number>
  onSelect: (index: number) => void
  showResult?: boolean
  className?: string
}

export default function AnswerSheet({
  total,
  currentIndex,
  answers,
  correctAnswers,
  onSelect,
  showResult = false,
  className,
}: AnswerSheetProps) {
  const getStatus = (index: number): QuestionStatus => {
    if (index === currentIndex) {
      return 'current'
    }

    if (showResult && answers[index] !== undefined && correctAnswers) {
      return answers[index] === correctAnswers[index] ? 'correct' : 'wrong'
    }

    return answers[index] !== undefined ? 'answered' : 'unanswered'
  }

  const getButtonStyle = (status: QuestionStatus) => {
    switch (status) {
      case 'current':
        return 'bg-primary-500 text-white ring-2 ring-primary-200 ring-offset-2'
      case 'answered':
        return 'bg-primary-100 text-primary-700'
      case 'correct':
        return 'bg-success-500 text-white'
      case 'wrong':
        return 'bg-danger-500 text-white'
      default:
        return 'bg-slate-100 text-slate-600 hover:bg-slate-200'
    }
  }

  const answeredCount = Object.keys(answers).length

  return (
    <div className={cn('bg-white rounded-xl p-4 shadow-card', className)}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">答题卡</h3>
        <span className="text-sm text-slate-500">
          已答 <span className="font-medium text-primary-600">{answeredCount}</span> / {total}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
        {Array.from({ length: total }, (_, index) => {
          const status = getStatus(index)
          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelect(index)}
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-lg text-sm font-medium transition-all duration-200',
                getButtonStyle(status)
              )}
            >
              {index + 1}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-slate-100"></span>
          <span>未答</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-primary-100"></span>
          <span>已答</span>
        </div>
        {showResult && (
          <>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-success-500"></span>
              <span>正确</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-danger-500"></span>
              <span>错误</span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
