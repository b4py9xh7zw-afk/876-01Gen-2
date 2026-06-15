import { useEffect, useState, useRef, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  X,
  Loader2,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import QuestionCard from '@/components/QuestionCard'
import AnswerSheet from '@/components/AnswerSheet'
import Empty from '@/components/Empty'
import { usePracticeStore } from '@/store/practice'
import { useUIStore } from '@/store/ui'
import { questionsApi } from '@/api/questions'
import { wrongRecordsApi } from '@/api/wrongRecords'
import type { Question } from '../../../shared/types'

export default function PracticePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)

  const chapterId = searchParams.get('chapterId')
  const mode = searchParams.get('mode') || 'order'
  const isWrongMode = searchParams.get('wrong') === 'true'

  const [loading, setLoading] = useState(true)
  const [showAnswerSheet, setShowAnswerSheet] = useState(false)
  const [answeredWrong, setAnsweredWrong] = useState<Set<number>>(new Set())
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  const {
    questions,
    currentIndex,
    answers,
    startPractice,
    submitAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    getCurrentQuestion,
    getProgress,
  } = usePracticeStore()

  const currentQuestion = getCurrentQuestion()
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined
  const showResult = currentQuestion ? answers[currentQuestion.id] !== undefined : false

  useEffect(() => {
    loadQuestions()
    return () => {
      usePracticeStore.getState().resetPractice()
    }
  }, [chapterId, mode, isWrongMode])

  const loadQuestions = async () => {
    setLoading(true)
    try {
      let questionList: Question[] = []

      if (isWrongMode) {
        const wrongRes = await wrongRecordsApi.getWrongRecords({ pageSize: 100, mastered: false })
        if (wrongRes.success && wrongRes.data) {
          questionList = wrongRes.data.list.map((r) => r.question)
        }
      } else if (chapterId) {
        const chId = parseInt(chapterId)
        if (mode === 'random') {
          const res = await questionsApi.getRandomQuestions(50, chId)
          if (res.success && res.data) {
            questionList = res.data
          }
        } else {
          const res = await questionsApi.getQuestions({
            chapterId: chId,
            pageSize: 100,
          })
          if (res.success && res.data) {
            questionList = res.data.list
          }
        }
      }

      if (questionList.length > 0) {
        startPractice(
          isWrongMode ? 'wrong' : 'chapter',
          questionList,
          chapterId ? parseInt(chapterId) : undefined
        )
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAnswer = useCallback(
    (answerIndex: number) => {
      if (!currentQuestion || showResult) return

      submitAnswer(currentQuestion.id, answerIndex)

      const isCorrect = answerIndex === currentQuestion.answer
      if (!isCorrect) {
        setAnsweredWrong((prev) => new Set(prev).add(currentQuestion.id))
        wrongRecordsApi.addWrongRecord({
          questionId: currentQuestion.id,
          userAnswer: answerIndex,
        })
      }
    },
    [currentQuestion, showResult, submitAnswer]
  )

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    if (touchStartX.current === null || touchEndX.current === null) return

    const diff = touchStartX.current - touchEndX.current
    const minSwipeDistance = 50

    if (Math.abs(diff) > minSwipeDistance) {
      if (diff > 0) {
        handleNext()
      } else {
        handlePrev()
      }
    }

    touchStartX.current = null
    touchEndX.current = null
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      prevQuestion()
    }
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      nextQuestion()
    } else {
      showToast('success', '已完成全部练习')
    }
  }

  const handleSelectFromSheet = (index: number) => {
    goToQuestion(index)
    setShowAnswerSheet(false)
  }

  if (loading) {
    return (
      <StudentLayout title="练习">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          <p className="mt-3 text-sm text-slate-500">加载题目中...</p>
        </div>
      </StudentLayout>
    )
  }

  if (questions.length === 0) {
    return (
      <StudentLayout title="练习">
        <Empty
          title="暂无题目"
          description={isWrongMode ? '还没有错题，继续加油！' : '该章节暂无题目'}
        />
      </StudentLayout>
    )
  }

  const correctAnswers: Record<number, number> = {}
  questions.forEach((q) => {
    correctAnswers[q.id] = q.answer
  })

  return (
    <StudentLayout title="练习">
      <div
        className="flex h-full flex-col"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="sticky top-0 z-30 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">
                第 <span className="font-semibold text-primary-600">{currentIndex + 1}</span> /{' '}
                {questions.length} 题
              </span>
            </div>
            <button
              onClick={() => setShowAnswerSheet(true)}
              className="flex items-center gap-1 rounded-lg bg-primary-50 px-3 py-1.5 text-sm text-primary-600"
            >
              <Grid3X3 className="h-4 w-4" />
              答题卡
            </button>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-primary-500 transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              selectedAnswer={selectedAnswer}
              onSelect={handleSelectAnswer}
              showResult={showResult}
              showExplanation={showResult && !answeredWrong.has(currentQuestion.id) ? false : true}
              questionNumber={currentIndex + 1}
            />
          )}
        </div>

        <div className="sticky bottom-0 z-30 border-t border-slate-200 bg-white px-4 py-3 safe-bottom">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="flex h-11 flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-5 w-5" />
              上一题
            </button>
            <button
              onClick={handleNext}
              className="flex h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-primary-600 text-sm font-medium text-white transition-colors hover:bg-primary-700"
            >
              下一题
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {showAnswerSheet && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 animate-fade-in">
            <div className="w-full max-w-lg animate-slide-up">
              <div className="relative max-h-[70vh] overflow-hidden rounded-t-2xl bg-white">
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
                  <h3 className="text-base font-semibold text-slate-800">答题卡</h3>
                  <button
                    onClick={() => setShowAnswerSheet(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="overflow-y-auto p-4">
                  <AnswerSheet
                    total={questions.length}
                    currentIndex={currentIndex}
                    answers={answers}
                    correctAnswers={correctAnswers}
                    onSelect={handleSelectFromSheet}
                    showResult={true}
                  />

                  <div className="mt-4 flex gap-3">
                    <div className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-success-50 py-2 text-sm text-success-700">
                      <CheckCircle className="h-4 w-4" />
                      对 {usePracticeStore.getState().getCorrectCount()}
                    </div>
                    <div className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-danger-50 py-2 text-sm text-danger-700">
                      <XCircle className="h-4 w-4" />
                      错 {usePracticeStore.getState().getWrongCount()}
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 border-t border-slate-100 bg-white p-4 safe-bottom">
                  <button
                    onClick={() => {
                      setShowAnswerSheet(false)
                      navigate('/student')
                    }}
                    className="btn-secondary w-full"
                  >
                    返回首页
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
