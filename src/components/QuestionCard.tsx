import { useState } from 'react'
import { Check, X, ChevronDown, ChevronUp, BookOpen, Lightbulb } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Question } from '../../shared/types'

interface QuestionCardProps {
  question: Question
  selectedAnswer?: number
  onSelect?: (answerIndex: number) => void
  showResult?: boolean
  showExplanation?: boolean
  disabled?: boolean
  questionNumber?: number
  className?: string
}

export default function QuestionCard({
  question,
  selectedAnswer,
  onSelect,
  showResult = false,
  showExplanation: initialShowExplanation = false,
  disabled = false,
  questionNumber,
  className,
}: QuestionCardProps) {
  const [showExplanation, setShowExplanation] = useState(initialShowExplanation)

  const handleSelect = (index: number) => {
    if (disabled) return
    onSelect?.(index)
  }

  const getOptionStyle = (index: number) => {
    if (!showResult && selectedAnswer === index) {
      return 'border-primary-500 bg-primary-50 text-primary-700'
    }

    if (showResult) {
      if (index === question.answer) {
        return 'border-success-500 bg-success-50 text-success-700'
      }
      if (selectedAnswer === index && index !== question.answer) {
        return 'border-danger-500 bg-danger-50 text-danger-700'
      }
    }

    return 'border-slate-200 bg-white text-slate-700 hover:border-primary-300 hover:bg-primary-50/50'
  }

  const isCorrect = selectedAnswer === question.answer

  return (
    <div className={cn('card', className)}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            {questionNumber !== undefined && (
              <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                第 {questionNumber} 题
              </span>
            )}
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {question.type === 'single' ? '单选题' : '判断题'}
            </span>
            {question.chapterName && (
              <span className="rounded-full bg-accent-50 px-2.5 py-0.5 text-xs font-medium text-accent-600">
                {question.chapterName}
              </span>
            )}
          </div>
          <p className="text-base font-medium leading-relaxed text-slate-800">
            {question.question}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleSelect(index)}
            disabled={disabled}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-all duration-200',
              getOptionStyle(index),
              disabled && 'cursor-not-allowed opacity-90'
            )}
          >
            <span
              className={cn(
                'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium',
                showResult && index === question.answer
                  ? 'bg-success-500 text-white'
                  : showResult && selectedAnswer === index && index !== question.answer
                    ? 'bg-danger-500 text-white'
                    : selectedAnswer === index
                      ? 'bg-primary-500 text-white'
                      : 'bg-slate-100 text-slate-600'
              )}
            >
              {String.fromCharCode(65 + index)}
            </span>
            <span className="flex-1 text-sm">{option}</span>
            {showResult && index === question.answer && (
              <Check className="h-5 w-5 flex-shrink-0 text-success-500" />
            )}
            {showResult && selectedAnswer === index && index !== question.answer && (
              <X className="h-5 w-5 flex-shrink-0 text-danger-500" />
            )}
          </button>
        ))}
      </div>

      {showResult && (
        <div className="mt-4">
          <div
            className={cn(
              'rounded-lg p-3 text-sm font-medium',
              isCorrect ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-700'
            )}
          >
            {isCorrect ? '✓ 回答正确！' : '✗ 回答错误'}
          </div>

          <button
            type="button"
            onClick={() => setShowExplanation(!showExplanation)}
            className="mt-3 flex w-full items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-700 transition-colors hover:bg-slate-100"
          >
            <span className="flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              查看解析
            </span>
            {showExplanation ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showExplanation && (
            <div className="mt-3 space-y-3 animate-fade-in">
              <div className="rounded-lg bg-amber-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-amber-700">
                  <Lightbulb className="h-4 w-4" />
                  讲人话
                </div>
                <p className="text-sm leading-relaxed text-amber-800">
                  {question.humanExplanation}
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-700">
                  <BookOpen className="h-4 w-4" />
                  法规原文
                </div>
                <p className="text-sm leading-relaxed text-blue-800">
                  {question.regulation}
                </p>
              </div>

              <div className="rounded-lg bg-slate-50 p-4">
                <div className="mb-2 text-sm font-medium text-slate-700">
                  参考答案解析
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  {question.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
