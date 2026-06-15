import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Trophy,
  XCircle,
  CheckCircle2,
  Clock,
  Target,
  Home,
  RefreshCw,
  BookOpen,
  Loader2,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import { useUIStore } from '@/store/ui'
import { examRecordsApi } from '@/api/examRecords'
import type { ExamRecord } from '../../../shared/types'

const PASS_SCORE = 90

export default function ExamResultPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)

  const [loading, setLoading] = useState(true)
  const [examRecord, setExamRecord] = useState<ExamRecord | null>(null)

  useEffect(() => {
    if (id) {
      loadExamRecord(parseInt(id))
    }
  }, [id])

  const loadExamRecord = async (recordId: number) => {
    setLoading(true)
    try {
      const res = await examRecordsApi.getMyExamRecords()
      if (res.success && res.data) {
        const record = res.data.find((r) => r.id === recordId)
        if (record) {
          setExamRecord(record)
        } else {
          showToast('error', '未找到考试记录')
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}分${secs}秒`
  }

  const handleRetry = () => {
    navigate('/student/exam')
  }

  const handleReviewWrong = () => {
    if (examRecord && examRecord.wrongQuestionIds.length > 0) {
      navigate('/student/wrong')
    } else {
      showToast('info', '太棒了，没有错题！')
    }
  }

  if (loading) {
    return (
      <StudentLayout title="考试结果">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          <p className="mt-3 text-sm text-slate-500">加载中...</p>
        </div>
      </StudentLayout>
    )
  }

  if (!examRecord) {
    return (
      <StudentLayout title="考试结果">
        <div className="flex flex-col items-center justify-center py-20">
          <XCircle className="h-16 w-16 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">未找到考试记录</p>
          <button
            onClick={() => navigate('/student')}
            className="btn-primary mt-6"
          >
            返回首页
          </button>
        </div>
      </StudentLayout>
    )
  }

  const passed = examRecord.score >= PASS_SCORE
  const unanswered = examRecord.totalQuestions - examRecord.correctCount - examRecord.wrongQuestionIds.length

  return (
    <StudentLayout title="考试结果">
      <div className="p-4">
        <div
          className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-xl ${
            passed
              ? 'bg-gradient-to-br from-success-500 to-success-700'
              : 'bg-gradient-to-br from-danger-500 to-danger-700'
          }`}
        >
          <div className="absolute -right-8 -top-8 opacity-20">
            <Trophy className="h-32 w-32" />
          </div>

          <div className="relative z-10 text-center">
            <div className="mb-2 flex justify-center">
              {passed ? (
                <CheckCircle2 className="h-12 w-12" />
              ) : (
                <XCircle className="h-12 w-12" />
              )}
            </div>

            <p className="text-lg font-medium opacity-90">
              {passed ? '恭喜通过考试！' : '很遗憾，未能通过'}
            </p>

            <div className="my-4">
              <span className="text-6xl font-bold">{examRecord.score}</span>
              <span className="text-2xl">分</span>
            </div>

            <p className="text-sm opacity-80">
              及格分数：{PASS_SCORE} 分
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="card text-center">
            <div className="mb-2 flex justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success-100">
                <CheckCircle2 className="h-5 w-5 text-success-600" />
              </div>
            </div>
            <p className="text-2xl font-bold text-success-600">
              {examRecord.correctCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">答对</p>
          </div>

          <div className="card text-center">
            <div className="mb-2 flex justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-100">
                <XCircle className="h-5 w-5 text-danger-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-danger-500">
              {examRecord.wrongQuestionIds.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">答错</p>
          </div>

          <div className="card text-center">
            <div className="mb-2 flex justify-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100">
                <Target className="h-5 w-5 text-slate-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-600">
              {unanswered}
            </p>
            <p className="mt-1 text-xs text-slate-500">未答</p>
          </div>
        </div>

        <div className="mt-4 card">
          <h3 className="mb-4 text-base font-semibold text-slate-800">答题详情</h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">总题数</span>
              <span className="text-sm font-medium text-slate-800">
                {examRecord.totalQuestions} 题
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">正确率</span>
              <span className="text-sm font-medium text-success-600">
                {Math.round((examRecord.correctCount / examRecord.totalQuestions) * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">用时</span>
              <span className="text-sm font-medium text-slate-800">
                <Clock className="mr-1 inline h-4 w-4" />
                {formatDuration(examRecord.duration)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">考试时间</span>
              <span className="text-sm text-slate-500">
                {new Date(examRecord.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {examRecord.wrongQuestionIds.length > 0 && (
          <div className="mt-4 card">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary-500" />
              <div className="flex-1">
                <h4 className="text-sm font-medium text-slate-800">
                  还有 {examRecord.wrongQuestionIds.length} 道错题需要复习
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  及时复习错题，巩固薄弱知识点，下次一定能通过！
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-3">
          {examRecord.wrongQuestionIds.length > 0 && (
            <button
              onClick={handleReviewWrong}
              className="btn-accent flex w-full items-center justify-center gap-2"
            >
              <BookOpen className="h-5 w-5" />
              查看错题回顾
            </button>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              className="btn-secondary flex flex-1 items-center justify-center gap-2"
            >
              <RefreshCw className="h-5 w-5" />
              重新考试
            </button>
            <button
              onClick={() => navigate('/student')}
              className="btn-primary flex flex-1 items-center justify-center gap-2"
            >
              <Home className="h-5 w-5" />
              返回首页
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
