import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  XCircle,
  FileText,
  Target,
  Clock,
  TrendingUp,
  ChevronRight,
  AlertCircle,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import StatCard from '@/components/StatCard'
import ProgressBar from '@/components/ProgressBar'
import Empty from '@/components/Empty'
import { useAuthStore } from '@/store/auth'
import { studyRecordsApi } from '@/api/studyRecords'
import { wrongRecordsApi } from '@/api/wrongRecords'
import { chaptersApi } from '@/api/chapters'
import type { StudyRecord, WrongRecord, Chapter } from '../../../shared/types'

interface TodayStats {
  questionCount: number
  correctRate: number
  duration: number
}

export default function HomePage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [todayStats, setTodayStats] = useState<TodayStats>({
    questionCount: 0,
    correctRate: 0,
    duration: 0,
  })
  const [recentWrong, setRecentWrong] = useState<WrongRecord[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [totalProgress, setTotalProgress] = useState(0)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const today = new Date().toISOString().split('T')[0]

      const [studyRes, wrongRes, chaptersRes] = await Promise.all([
        studyRecordsApi.getStudyRecords({ startDate: today, endDate: today }),
        wrongRecordsApi.getWrongRecords({ page: 1, pageSize: 3, mastered: false }),
        chaptersApi.getChapters(),
      ])

      if (studyRes.success && studyRes.data && studyRes.data.length > 0) {
        const todayRecord = studyRes.data[0]
        const correctRate = todayRecord.questionCount > 0
          ? Math.round((todayRecord.correctCount / todayRecord.questionCount) * 100)
          : 0
        setTodayStats({
          questionCount: todayRecord.questionCount,
          correctRate,
          duration: todayRecord.duration,
        })
      }

      if (wrongRes.success && wrongRes.data) {
        setRecentWrong(wrongRes.data.list)
      }

      if (chaptersRes.success && chaptersRes.data) {
        setChapters(chaptersRes.data)
        const totalQuestions = chaptersRes.data.reduce((sum, ch) => sum + ch.questionCount, 0)
        const avgProgress = totalQuestions > 0
          ? Math.round(
              chaptersRes.data.reduce((sum, ch) => sum + (ch.progress || 0) * ch.questionCount, 0) / totalQuestions
            )
          : 0
        setTotalProgress(avgProgress)
      }
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    if (mins < 60) return `${mins}分钟`
    const hours = Math.floor(mins / 60)
    const remainMins = mins % 60
    return `${hours}小时${remainMins}分`
  }

  const quickActions = [
    {
      icon: BookOpen,
      label: '章节练习',
      description: '按章节系统练习',
      gradient: 'blue' as const,
      onClick: () => navigate('/student/chapters'),
    },
    {
      icon: XCircle,
      label: '错题重做',
      description: '巩固薄弱知识点',
      gradient: 'red' as const,
      onClick: () => navigate('/student/wrong'),
    },
    {
      icon: FileText,
      label: '全真模拟',
      description: '45分钟模拟考试',
      gradient: 'green' as const,
      onClick: () => navigate('/student/exam'),
    },
  ]

  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 6) return '夜深了'
    if (hour < 12) return '早上好'
    if (hour < 14) return '中午好'
    if (hour < 18) return '下午好'
    return '晚上好'
  }

  return (
    <StudentLayout title="首页">
      <div className="p-4 space-y-6">
        <div className="rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 p-5 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-primary-100">{greeting()}，</p>
              <h2 className="mt-1 text-xl font-bold">{user?.name || '学员'}</h2>
              <p className="mt-2 text-sm text-primary-200">今天也要加油学习哦 💪</p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-2xl">
              👋
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-slate-800">今日学习</h3>
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              icon={Target}
              value={todayStats.questionCount}
              label="刷题数"
              gradient="blue"
              className="!p-3"
            />
            <StatCard
              icon={TrendingUp}
              value={todayStats.correctRate}
              label="正确率"
              suffix="%"
              gradient="green"
              className="!p-3"
            />
            <StatCard
              icon={Clock}
              value={formatDuration(todayStats.duration)}
              label="学习时长"
              gradient="orange"
              className="!p-3"
            />
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-base font-semibold text-slate-800">快捷入口</h3>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map((action) => (
              <button
                key={action.label}
                onClick={action.onClick}
                className="card card-hover flex flex-col items-center gap-2 py-4"
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white ${
                    action.gradient === 'blue'
                      ? 'from-blue-500 to-blue-600'
                      : action.gradient === 'red'
                        ? 'from-rose-500 to-rose-600'
                        : 'from-emerald-500 to-emerald-600'
                  }`}
                >
                  <action.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-slate-800">{action.label}</span>
                <span className="text-xs text-slate-500">{action.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">学习进度</h3>
            <button
              onClick={() => navigate('/student/chapters')}
              className="flex items-center gap-1 text-sm text-primary-600"
            >
              查看详情
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <ProgressBar progress={totalProgress} size="lg" showLabel label="总体进度" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {chapters.slice(0, 4).map((chapter) => (
              <div key={chapter.id} className="rounded-lg bg-slate-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700 text-ellipsis-1">
                    {chapter.name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {chapter.progress || 0}%
                  </span>
                </div>
                <ProgressBar progress={chapter.progress || 0} size="sm" />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">最近错题</h3>
            <button
              onClick={() => navigate('/student/wrong')}
              className="flex items-center gap-1 text-sm text-primary-600"
            >
              全部错题
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">加载中...</div>
          ) : recentWrong.length > 0 ? (
            <div className="space-y-3">
              {recentWrong.map((record) => (
                <div
                  key={record.id}
                  className="flex items-start gap-3 rounded-lg bg-danger-50 p-3"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-danger-500" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 text-ellipsis-2">
                      {record.question.question}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span>做错 {record.wrongCount} 次</span>
                      <span>·</span>
                      <span className="text-ellipsis-1">{record.question.chapterName}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              title="暂无错题"
              description="继续保持，你很棒！"
              className="!py-6"
            />
          )}
        </div>
      </div>
    </StudentLayout>
  )
}
