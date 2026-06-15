import { useEffect, useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  X,
  Loader2,
  AlertTriangle,
  Send,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import AnswerSheet from '@/components/AnswerSheet'
import Empty from '@/components/Empty'
import { useUIStore } from '@/store/ui'
import { questionsApi } from '@/api/questions'
import { examRecordsApi } from '@/api/examRecords'
import type { Question } from '../../../shared/types'

const EXAM_DURATION = 45 * 60
const EXAM_QUESTION_COUNT = 100

export default function ExamPage() {
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)

  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION)
  const [showAnswerSheet, setShowAnswerSheet] = useState(false)
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [examStarted, setExamStarted] = useState(false)

  const timerRef = useRef<number | null>(null)
  const touchStartX = useRef<number | null>(null)
  const touchEndX = useRef<number | null>(null)

  useEffect(() => {
    loadQuestions()
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (examStarted && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) {
              clearInterval(timerRef.current)
            }
            handleSubmitExam(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [examStarted])

  const loadQuestions = async () => {
    setLoading(true)
    try {
      const res = await questionsApi.getRandomQuestions(EXAM_QUESTION_COUNT)
      if (res.success && res.data) {
        setQuestions(res.data)
      }
    } finally {
      setLoading(false)
    }
  }

  const startExam = () => {
    setExamStarted(true)
  }

  const handleSelectAnswer = (answerIndex: number) => {
    if (!currentQuestion) return
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answerIndex,
    }))
  }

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
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handleSelectFromSheet = (index: number) => {
    setCurrentIndex(index)
    setShowAnswerSheet(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const handleSubmitExam = useCallback(
    async (autoSubmit = false) => {
      if (submitting) return

      setSubmitting(true)
      try {
        let correctCount = 0
        const wrongQuestionIds: number[] = []

        questions.forEach((q) => {
          const userAnswer = answers[q.id]
          if (userAnswer !== undefined) {
            if (userAnswer === q.answer) {
              correctCount++
            } else {
              wrongQuestionIds.push(q.id)
            }
          }
        })

        const score = Math.round((correctCount / questions.length) * 100)
        const duration = EXAM_DURATION - timeLeft

        const res = await examRecordsApi.submitExamRecord({
          score,
          totalQuestions: questions.length,
          correctCount,
          duration,
          wrongQuestionIds,
        })

        if (res.success && res.data) {
          if (autoSubmit) {
            showToast('info', '考试时间到，已自动交卷')
          } else {
            showToast('success', '交卷成功')
          }
          navigate(`/student/exam-result/${res.data.id}`)
        } else {
          showToast('error', res.message || '交卷失败')
        }
      } finally {
        setSubmitting(false)
        setShowConfirmSubmit(false)
      }
    },
    [questions, answers, timeLeft, submitting, navigate, showToast]
  )

  const currentQuestion = questions[currentIndex]
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined
  const answeredCount = Object.keys(answers).length

  const isTimeWarning = timeLeft <= 300

  if (loading) {
    return (
      <StudentLayout title="模拟考试">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          <p className="mt-3 text-sm text-slate-500">正在准备试卷...</p>
        </div>
      </StudentLayout>
    )
  }

  if (questions.length === 0) {
    return (
      <StudentLayout title="模拟考试">
        <Empty title="暂无题目" description="请稍后再试" />
      </StudentLayout>
    )
  }

  if (!examStarted) {
    return (
      <StudentLayout title="模拟考试">
        <div className="p-6">
          <div className="card text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
                <Clock className="h-10 w-10 text-primary-600" />
              </div>
            </div>

            <h2 className="mb-2 text-xl font-bold text-slate-800">全真模拟考试</h2>
            <p className="mb-6 text-sm text-slate-500">
              检验你的学习成果，挑战真实考试难度
            </p>

            <div className="mb-6 space-y-3 rounded-xl bg-slate-50 p-4 text-left">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">题目数量</span>
                <span className="text-sm font-medium text-slate-800">
                  {EXAM_QUESTION_COUNT} 道题
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">考试时长</span>
                <span className="text-sm font-medium text-slate-800">45 分钟</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">及格分数</span>
                <span className="text-sm font-medium text-success-600">90 分</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">题目类型</span>
                <span className="text-sm font-medium text-slate-800">随机抽取</span>
              </div>
            </div>

            <div className="mb-6 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-left">
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-500" />
              <div className="text-xs text-amber-700">
                <p className="font-medium">温馨提示</p>
                <p className="mt-1">
                  考试开始后请保持专注，时间到将自动交卷。考试过程中请勿退出，否则成绩无效。
                </p>
              </div>
            </div>

            <button onClick={startExam} className="btn-primary w-full">
              开始考试
            </button>
          </div>
        </div>
      </StudentLayout>
    )
  }

  const getOptionStyle = (index: number) => {
    if (selectedAnswer === index) {
      return 'border-primary-500 bg-primary-50 text-primary-700'
    }
    return 'border-slate-200 bg-white text-slate-700 hover:border-primary-300 hover:bg-primary-50/50'
  }

  return (
    <StudentLayout title="模拟考试">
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
            <div
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
                isTimeWarning
                  ? 'bg-danger-100 text-danger-700 animate-pulse-soft'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-primary-500 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
            <button
              onClick={() => setShowAnswerSheet(true)}
              className="flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs text-primary-600"
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              答题卡
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {currentQuestion && (
            <div className="card">
              <div className="mb-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                    第 {currentIndex + 1} 题
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                    {currentQuestion.type === 'single' ? '单选题' : '判断题'}
                  </span>
                </div>
                <p className="text-base font-medium leading-relaxed text-slate-800">
                  {currentQuestion.question}
                </p>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelectAnswer(index)}
                    className={`flex w-full items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-all duration-200 ${getOptionStyle(
                      index
                    )}`}
                  >
                    <span
                      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium ${
                        selectedAnswer === index
                          ? 'bg-primary-500 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="flex-1 text-sm">{option}</span>
                  </button>
                ))}
              </div>
            </div>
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
            {currentIndex < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-primary-600 text-sm font-medium text-white transition-colors hover:bg-primary-700"
              >
                下一题
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <button
                onClick={() => setShowConfirmSubmit(true)}
                disabled={submitting}
                className="flex h-11 flex-1 items-center justify-center gap-1 rounded-lg bg-success-600 text-sm font-medium text-white transition-colors hover:bg-success-700 disabled:opacity-50"
              >
                <Send className="h-5 w-5" />
                交卷
              </button>
            )}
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
                    onSelect={handleSelectFromSheet}
                    showResult={false}
                  />

                  <div className="mt-4 text-center text-sm text-slate-500">
                    已答 <span className="font-medium text-primary-600">{answeredCount}</span> /{' '}
                    {questions.length} 题
                  </div>
                </div>

                <div className="sticky bottom-0 border-t border-slate-100 bg-white p-4 safe-bottom">
                  <button
                    onClick={() => {
                      setShowAnswerSheet(false)
                      setShowConfirmSubmit(true)
                    }}
                    disabled={submitting}
                    className="btn-primary w-full"
                  >
                    {submitting ? '提交中...' : '交卷'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-6 animate-fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 animate-slide-up">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
                  <AlertTriangle className="h-8 w-8 text-amber-500" />
                </div>
              </div>

              <h3 className="mb-2 text-center text-lg font-semibold text-slate-800">
                确认交卷？
              </h3>
              <p className="mb-4 text-center text-sm text-slate-500">
                已答 {answeredCount} 题，还有 {questions.length - answeredCount} 题未作答
              </p>

              {answeredCount < questions.length && (
                <div className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                  还有题目未作答，确定要交卷吗？未作答的题目将计为 0 分。
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmSubmit(false)}
                  className="btn-secondary flex-1"
                >
                  继续答题
                </button>
                <button
                  onClick={() => handleSubmitExam(false)}
                  disabled={submitting}
                  className="btn-primary flex-1"
                >
                  {submitting ? '提交中...' : '确认交卷'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
