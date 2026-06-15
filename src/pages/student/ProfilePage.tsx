import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  User,
  Target,
  TrendingUp,
  Calendar,
  BookOpen,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  Loader2,
  Trophy,
  XCircle,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import ProgressBar from '@/components/ProgressBar'
import Empty from '@/components/Empty'
import { useAuthStore } from '@/store/auth'
import { useUIStore } from '@/store/ui'
import { studentsApi } from '@/api/students'
import { chaptersApi } from '@/api/chapters'
import { studyRecordsApi } from '@/api/studyRecords'
import type { StudentStats, Chapter, StudyRecord, ExamRecord } from '../../../shared/types'

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)

  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<StudentStats | null>(null)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [studyRecords, setStudyRecords] = useState<StudyRecord[]>([])
  const [examRecords, setExamRecords] = useState<ExamRecord[]>([])

  useEffect(() => {
    loadData()
  }, [user?.id])

  const loadData = async () => {
    if (!user) return

    setLoading(true)
    try {
      const [studentRes, chaptersRes, studyRes] = await Promise.all([
        studentsApi.getStudent(user.id),
        chaptersApi.getChapters(),
        studyRecordsApi.getStudyRecords(),
      ])

      if (studentRes.success && studentRes.data) {
        setStats(studentRes.data.stats)
      }

      if (chaptersRes.success && chaptersRes.data) {
        setChapters(chaptersRes.data.sort((a, b) => a.sort - b.sort))
      }

      if (studyRes.success && studyRes.data) {
        setStudyRecords(studyRes.data.slice(0, 7))
      }

      if (studentRes.success && studentRes.data) {
        const examRes = await studentsApi.getStudentExamRecords(user.id)
        if (examRes.success && examRes.data) {
          setExamRecords(examRes.data.slice(0, 5))
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    showToast('success', '已退出登录')
    navigate('/login')
  }

  const getTrendData = () => {
    const last7Days = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const record = studyRecords.find((r) => r.date === dateStr)
      const correctRate = record && record.questionCount > 0
        ? Math.round((record.correctCount / record.questionCount) * 100)
        : 0
      last7Days.push({
        date: dateStr.slice(5),
        value: correctRate,
        hasData: !!record,
      })
    }

    return last7Days
  }

  const trendData = getTrendData()
  const maxValue = Math.max(...trendData.map((d) => d.value), 100)

  if (loading) {
    return (
      <StudentLayout title="我的">
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          <p className="mt-3 text-sm text-slate-500">加载中...</p>
        </div>
      </StudentLayout>
    )
  }

  return (
    <StudentLayout title="我的">
      <div className="pb-4">
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 px-4 pt-6 pb-8 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
              {user?.name.charAt(0) || '学'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">{user?.name || '学员'}</h2>
              <p className="mt-1 text-sm text-primary-200">
                学号：{user?.id || '-'}
              </p>
              <p className="mt-0.5 text-xs text-primary-300">
                注册于 {stats ? new Date(stats.registerDate).toLocaleDateString() : '-'}
              </p>
            </div>
            <button
              onClick={() => {}}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="-mt-4 px-4">
          <div className="card">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold text-primary-600">
                  {stats?.totalQuestions || 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">总刷题数</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-success-600">
                  {stats?.correctRate || 0}%
                </p>
                <p className="mt-1 text-xs text-slate-500">正确率</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent-600">
                  {stats?.studyDays || 0}
                </p>
                <p className="mt-1 text-xs text-slate-500">学习天数</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 px-4">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">
                <TrendingUp className="mr-2 inline h-5 w-5 text-primary-500" />
                正确率趋势
              </h3>
              <span className="text-xs text-slate-500">近7天</span>
            </div>

            <div className="flex h-32 items-end justify-between gap-2">
              {trendData.map((day, index) => (
                <div key={index} className="flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex h-full w-full items-end justify-center">
                    <div
                      className={`w-full max-w-[24px] rounded-t-md transition-all duration-500 ${
                        day.hasData
                          ? 'bg-gradient-to-t from-primary-500 to-primary-400'
                          : 'bg-slate-200'
                      }`}
                      style={{
                        height: `${(day.value / maxValue) * 100}%`,
                        minHeight: day.hasData ? '4px' : '2px',
                      }}
                    />
                    {day.value > 0 && (
                      <span className="absolute -top-5 text-[10px] font-medium text-slate-600">
                        {day.value}%
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500">{day.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 px-4">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">
                <BookOpen className="mr-2 inline h-5 w-5 text-primary-500" />
                章节掌握度
              </h3>
              <button
                onClick={() => navigate('/student/chapters')}
                className="text-xs text-primary-600"
              >
                查看全部
              </button>
            </div>

            <div className="space-y-3">
              {chapters.slice(0, 5).map((chapter) => (
                <div key={chapter.id}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-sm text-slate-700 text-ellipsis-1 max-w-[180px]">
                      {chapter.name}
                    </span>
                    <span className="text-sm font-medium text-slate-800">
                      {chapter.progress || 0}%
                    </span>
                  </div>
                  <ProgressBar
                    progress={chapter.progress || 0}
                    size="sm"
                    color={
                      (chapter.progress || 0) >= 80
                        ? 'success'
                        : (chapter.progress || 0) >= 50
                          ? 'primary'
                          : 'warning'
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 px-4">
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">
                <FileText className="mr-2 inline h-5 w-5 text-primary-500" />
                考试记录
              </h3>
              <button
                onClick={() => navigate('/student/exam')}
                className="text-xs text-primary-600"
              >
                去考试
              </button>
            </div>

            {examRecords.length > 0 ? (
              <div className="space-y-3">
                {examRecords.map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between rounded-lg bg-slate-50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          record.passed
                            ? 'bg-success-100'
                            : 'bg-danger-100'
                        }`}
                      >
                        {record.passed ? (
                          <Trophy className="h-5 w-5 text-success-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-danger-500" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {record.score} 分
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(record.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-400" />
                  </div>
                ))}
              </div>
            ) : (
              <Empty
                title="暂无考试记录"
                description="去参加一次模拟考试吧"
                className="!py-6"
              />
            )}
          </div>
        </div>

        <div className="mt-4 px-4">
          <div className="card overflow-hidden">
            <button
              onClick={() => {}}
              className="flex w-full items-center justify-between py-3 text-sm text-slate-700 transition-colors hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5 text-slate-500" />
                <span>设置</span>
              </div>
              <ChevronRight className="h-5 w-5 text-slate-400" />
            </button>

            <div className="h-px bg-slate-100" />

            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-between py-3 text-sm text-danger-600 transition-colors hover:bg-danger-50"
            >
              <div className="flex items-center gap-3">
                <LogOut className="h-5 w-5" />
                <span>退出登录</span>
              </div>
              <ChevronRight className="h-5 w-5 text-danger-300" />
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
