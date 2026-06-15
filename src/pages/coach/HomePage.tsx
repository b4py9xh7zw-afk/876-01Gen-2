import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Activity,
  TrendingUp,
  AlertCircle,
  BarChart3,
  FileText,
  Clock,
  ChevronRight,
  Trophy,
} from 'lucide-react'
import CoachLayout from '@/components/Layout/CoachLayout'
import StatCard from '@/components/StatCard'
import Empty from '@/components/Empty'
import { studentsApi } from '@/api/students'
import { questionsApi } from '@/api/questions'
import type { StudentStats, ExamRecord, Question } from '../../../shared/types'

interface DailyStats {
  date: string
  questionCount: number
}

interface WrongRankItem {
  id: number
  name: string
  wrongCount: number
}

export default function HomePage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<StudentStats[]>([])
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([])
  const [wrongRanks, setWrongRanks] = useState<WrongRankItem[]>([])
  const [recentExams, setRecentExams] = useState<ExamRecord[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [studentsRes, questionsRes] = await Promise.all([
        studentsApi.getStudents(),
        questionsApi.getQuestions({ pageSize: 100 }),
      ])

      if (studentsRes.success && studentsRes.data) {
        setStudents(studentsRes.data)
      }

      if (questionsRes.success && questionsRes.data) {
        setTotalQuestions(questionsRes.data.total)
      }

      generateMockDailyStats()
      generateMockWrongRanks()
      generateMockRecentExams()
    } finally {
      setLoading(false)
    }
  }

  const generateMockDailyStats = () => {
    const stats: DailyStats[] = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      stats.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        questionCount: Math.floor(Math.random() * 200) + 50,
      })
    }
    setDailyStats(stats)
  }

  const generateMockWrongRanks = () => {
    const ranks: WrongRankItem[] = [
      { id: 1, name: '道路交通安全法', wrongCount: 156 },
      { id: 2, name: '机动车驾驶证申领和使用规定', wrongCount: 132 },
      { id: 3, name: '道路交通安全违法行为记分管理办法', wrongCount: 98 },
      { id: 4, name: '机动车登记规定', wrongCount: 76 },
      { id: 5, name: '道路交通事故处理程序规定', wrongCount: 54 },
    ]
    setWrongRanks(ranks)
  }

  const generateMockRecentExams = () => {
    const exams: ExamRecord[] = [
      {
        id: 1,
        studentId: 1,
        score: 92,
        totalQuestions: 100,
        correctCount: 92,
        duration: 1800,
        passed: true,
        wrongQuestionIds: [],
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 2,
        studentId: 2,
        score: 85,
        totalQuestions: 100,
        correctCount: 85,
        duration: 2100,
        passed: true,
        wrongQuestionIds: [],
        createdAt: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: 3,
        studentId: 3,
        score: 78,
        totalQuestions: 100,
        correctCount: 78,
        duration: 2400,
        passed: false,
        wrongQuestionIds: [],
        createdAt: new Date(Date.now() - 10800000).toISOString(),
      },
    ]
    setRecentExams(exams)
  }

  const getTotalStudents = () => students.length

  const getTodayActiveStudents = () => {
    const today = new Date().toISOString().split('T')[0]
    return students.filter((s) => s.lastStudyDate === today).length
  }

  const getAvgCorrectRate = () => {
    if (students.length === 0) return 0
    const totalRate = students.reduce((sum, s) => sum + s.correctRate, 0)
    return Math.round(totalRate / students.length)
  }

  const getPendingAdviceCount = () => {
    return students.filter((s) => s.correctRate < 70).length
  }

  const getMaxQuestionCount = () => {
    if (dailyStats.length === 0) return 100
    return Math.max(...dailyStats.map((d) => d.questionCount))
  }

  const getStudentName = (studentId: number) => {
    const student = students.find((s) => s.id === studentId)
    return student?.name || `学员${studentId}`
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    return `${mins}分钟`
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
  }

  return (
    <CoachLayout title="数据概览">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Users}
            value={getTotalStudents()}
            label="学员总数"
            gradient="blue"
          />
          <StatCard
            icon={Activity}
            value={getTodayActiveStudents()}
            label="今日活跃"
            gradient="green"
          />
          <StatCard
            icon={TrendingUp}
            value={getAvgCorrectRate()}
            label="平均正确率"
            suffix="%"
            gradient="purple"
          />
          <StatCard
            icon={AlertCircle}
            value={getPendingAdviceCount()}
            label="待建议学员"
            gradient="orange"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="card lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">学员学习情况</h3>
              <span className="text-xs text-slate-500">最近7天</span>
            </div>
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-500">加载中...</div>
            ) : dailyStats.length > 0 ? (
              <div className="flex h-64 items-end justify-between gap-2 px-2">
                {dailyStats.map((item, index) => {
                  const height = (item.questionCount / getMaxQuestionCount()) * 100
                  return (
                    <div key={index} className="flex flex-1 flex-col items-center gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        {item.questionCount}
                      </span>
                      <div className="relative flex w-full flex-1 items-end">
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-primary-500 to-primary-400 transition-all duration-500"
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="text-xs text-slate-500">{item.date}</span>
                    </div>
                  )
                })}
              </div>
            ) : (
              <Empty title="暂无学习数据" className="!py-12" />
            )}
          </div>

          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">易错法规 TOP5</h3>
              <Trophy className="h-5 w-5 text-amber-500" />
            </div>
            {loading ? (
              <div className="py-8 text-center text-sm text-slate-500">加载中...</div>
            ) : wrongRanks.length > 0 ? (
              <div className="space-y-3">
                {wrongRanks.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div
                      className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        index === 0
                          ? 'bg-amber-100 text-amber-700'
                          : index === 1
                            ? 'bg-slate-200 text-slate-600'
                            : index === 2
                              ? 'bg-orange-100 text-orange-600'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-800 text-ellipsis-1">
                        {item.name}
                      </p>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-rose-400"
                          style={{
                            width: `${(item.wrongCount / wrongRanks[0].wrongCount) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-rose-500">
                      {item.wrongCount}次
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="暂无数据" className="!py-8" />
            )}
          </div>
        </div>

        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-800">最近考试记录</h3>
            <button
              onClick={() => navigate('/coach/students')}
              className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
            >
              查看全部
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">加载中...</div>
          ) : recentExams.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                      学员
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                      分数
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                      状态
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                      用时
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                      时间
                    </th>
                    <th className="py-3 px-4 text-right text-xs font-medium text-slate-500">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentExams.map((exam) => (
                    <tr key={exam.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-800">
                          {getStudentName(exam.studentId)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-sm font-semibold ${
                            exam.passed ? 'text-emerald-600' : 'text-rose-600'
                          }`}
                        >
                          {exam.score}分
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            exam.passed
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {exam.passed ? '通过' : '未通过'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-600">
                          {formatDuration(exam.duration)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-slate-500">
                          {formatTime(exam.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => navigate(`/coach/students/${exam.studentId}`)}
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          查看详情
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty title="暂无考试记录" className="!py-8" />
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="card card-hover cursor-pointer" onClick={() => navigate('/coach/students')}>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">学员管理</h4>
                <p className="text-sm text-slate-500">查看所有学员</p>
              </div>
            </div>
          </div>
          <div className="card card-hover cursor-pointer" onClick={() => navigate('/coach/questions')}>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
                <FileText className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">题库管理</h4>
                <p className="text-sm text-slate-500">共 {totalQuestions} 道题</p>
              </div>
            </div>
          </div>
          <div className="card card-hover cursor-pointer" onClick={() => navigate('/coach/students')}>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div>
                <h4 className="font-medium text-slate-800">学习记录</h4>
                <p className="text-sm text-slate-500">查看学习进度</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CoachLayout>
  )
}
