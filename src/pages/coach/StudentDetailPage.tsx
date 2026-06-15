import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Target,
  TrendingUp,
  Calendar,
  Award,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Edit3,
  Save,
  X,
  FileText,
  BarChart3,
} from 'lucide-react'
import CoachLayout from '@/components/Layout/CoachLayout'
import StatCard from '@/components/StatCard'
import ProgressBar from '@/components/ProgressBar'
import Empty from '@/components/Empty'
import { studentsApi } from '@/api/students'
import { useUIStore } from '@/store/ui'
import type {
  WeakChapter,
  ExamSuggestion,
  ExamRecord,
  StudyRecord,
} from '../../../shared/types'
import type { StudentDetail } from '@/api/students'
import { cn } from '@/lib/utils'

interface WrongRegulation {
  id: number
  name: string
  wrongCount: number
  wrongRate: number
}

interface TimelineItem {
  date: string
  questionCount: number
  correctRate: number
}

export default function StudentDetailPage() {
  const { studentId } = useParams<{ studentId: string }>()
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)
  const [loading, setLoading] = useState(true)
  const [studentDetail, setStudentDetail] = useState<StudentDetail | null>(null)
  const [weakChapters, setWeakChapters] = useState<WeakChapter[]>([])
  const [examSuggestion, setExamSuggestion] = useState<ExamSuggestion | null>(null)
  const [examRecords, setExamRecords] = useState<ExamRecord[]>([])
  const [studyTimeline, setStudyTimeline] = useState<TimelineItem[]>([])
  const [wrongRegulations, setWrongRegulations] = useState<WrongRegulation[]>([])
  const [isEditingSuggestion, setIsEditingSuggestion] = useState(false)
  const [editedSuggestion, setEditedSuggestion] = useState('')
  const [manualSuggest, setManualSuggest] = useState<boolean | null>(null)

  useEffect(() => {
    if (studentId) {
      loadStudentData()
    }
  }, [studentId])

  const loadStudentData = async () => {
    setLoading(true)
    try {
      const id = Number(studentId)
      const [detailRes, weakRes, suggestionRes, examsRes] = await Promise.all([
        studentsApi.getStudent(id),
        studentsApi.getWeakChapters(id),
        studentsApi.getExamSuggestion(id),
        studentsApi.getStudentExamRecords(id),
      ])

      if (detailRes.success && detailRes.data) {
        setStudentDetail(detailRes.data)
      }
      if (weakRes.success && weakRes.data) {
        setWeakChapters(weakRes.data)
      }
      if (suggestionRes.success && suggestionRes.data) {
        setExamSuggestion(suggestionRes.data)
        setEditedSuggestion(suggestionRes.data.suggestion)
      }
      if (examsRes.success && examsRes.data) {
        setExamRecords(examsRes.data)
      }

      generateMockWrongRegulations()
      generateMockStudyTimeline()
    } finally {
      setLoading(false)
    }
  }

  const generateMockWrongRegulations = () => {
    const regulations: WrongRegulation[] = [
      { id: 1, name: '道路交通安全法', wrongCount: 45, wrongRate: 35 },
      { id: 2, name: '机动车驾驶证申领和使用规定', wrongCount: 38, wrongRate: 30 },
      { id: 3, name: '道路交通安全违法行为记分管理办法', wrongCount: 32, wrongRate: 28 },
      { id: 4, name: '机动车登记规定', wrongCount: 28, wrongRate: 25 },
      { id: 5, name: '道路交通事故处理程序规定', wrongCount: 24, wrongRate: 22 },
      { id: 6, name: '道路交通安全法实施条例', wrongCount: 20, wrongRate: 20 },
      { id: 7, name: '机动车驾驶培训教学与考试大纲', wrongCount: 18, wrongRate: 18 },
      { id: 8, name: '公路安全保护条例', wrongCount: 15, wrongRate: 15 },
      { id: 9, name: '校车安全管理条例', wrongCount: 12, wrongRate: 12 },
      { id: 10, name: '危险化学品安全管理条例', wrongCount: 10, wrongRate: 10 },
    ]
    setWrongRegulations(regulations)
  }

  const generateMockStudyTimeline = () => {
    const timeline: TimelineItem[] = []
    const today = new Date()
    for (let i = 9; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const questionCount = Math.floor(Math.random() * 100) + 20
      const correctRate = Math.floor(Math.random() * 30) + 60
      timeline.push({
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        questionCount,
        correctRate,
      })
    }
    setStudyTimeline(timeline)
  }

  const handleSaveSuggestion = () => {
    showToast('success', '建议已保存')
    setIsEditingSuggestion(false)
  }

  const handleCancelEdit = () => {
    if (examSuggestion) {
      setEditedSuggestion(examSuggestion.suggestion)
      setManualSuggest(null)
    }
    setIsEditingSuggestion(false)
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    if (mins < 60) return `${mins}分钟`
    const hours = Math.floor(mins / 60)
    const remainMins = mins % 60
    return `${hours}小时${remainMins}分`
  }

  const getMaxWrongCount = () => {
    if (wrongRegulations.length === 0) return 100
    return Math.max(...wrongRegulations.map((r) => r.wrongCount))
  }

  const displaySuggest = manualSuggest !== null ? manualSuggest : examSuggestion?.suggest

  return (
    <CoachLayout title="学员详情">
      <div className="space-y-6">
        <button
          onClick={() => navigate('/coach/students')}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          返回学员列表
        </button>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">加载中...</div>
        ) : studentDetail ? (
          <>
            <div className="card">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100">
                  <User className="h-10 w-10 text-primary-600" />
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-slate-800">
                    {studentDetail.user.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    学号：{studentDetail.user.id} · 注册于{' '}
                    {formatDate(studentDetail.user.createdAt)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <BookOpen className="h-4 w-4" />
                      <span>总刷题：{studentDetail.stats.totalQuestions} 道</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Target className="h-4 w-4" />
                      <span>正确率：{studentDetail.stats.correctRate}%</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Calendar className="h-4 w-4" />
                      <span>学习天数：{studentDetail.stats.studyDays} 天</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary-600">
                      {studentDetail.totalExams}
                    </p>
                    <p className="text-xs text-slate-500">考试次数</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-rose-500">
                      {studentDetail.unfinishedWrong}
                    </p>
                    <p className="text-xs text-slate-500">未掌握错题</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="card lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-semibold text-slate-800">
                    易错法规 TOP10
                  </h3>
                  <BarChart3 className="h-5 w-5 text-rose-500" />
                </div>
                {wrongRegulations.length > 0 ? (
                  <div className="space-y-3">
                    {wrongRegulations.map((item, index) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div
                          className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            index < 3
                              ? 'bg-rose-100 text-rose-600'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center justify-between">
                            <p className="text-sm font-medium text-slate-800 text-ellipsis-1">
                              {item.name}
                            </p>
                            <span className="text-xs text-slate-500">
                              错 {item.wrongCount} 次 · {item.wrongRate}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-rose-400"
                              style={{
                                width: `${(item.wrongCount / getMaxWrongCount()) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty title="暂无易错法规" className="!py-8" />
                )}
              </div>

              <div className="card">
                <h3 className="mb-4 text-base font-semibold text-slate-800">
                  薄弱章节分析
                </h3>
                {weakChapters.length > 0 ? (
                  <div className="space-y-4">
                    {weakChapters.slice(0, 5).map((chapter) => (
                      <div key={chapter.chapterId}>
                        <div className="mb-1.5 flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-700 text-ellipsis-1">
                            {chapter.chapterName}
                          </span>
                          <span className="text-xs text-rose-500">
                            错 {chapter.wrongCount} 题
                          </span>
                        </div>
                        <ProgressBar
                          progress={chapter.wrongRate}
                          color="danger"
                          size="sm"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty title="暂无薄弱章节" className="!py-8" />
                )}
              </div>
            </div>

            <div
              className={cn(
                'card border-l-4',
                displaySuggest ? 'border-emerald-500' : 'border-amber-500'
              )}
            >
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-12 w-12 items-center justify-center rounded-xl',
                      displaySuggest ? 'bg-emerald-100' : 'bg-amber-100'
                    )}
                  >
                    {displaySuggest ? (
                      <CheckCircle className="h-6 w-6 text-emerald-600" />
                    ) : (
                      <AlertTriangle className="h-6 w-6 text-amber-600" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-slate-800">
                      预约考试建议
                    </h3>
                    <p
                      className={cn(
                        'text-sm font-medium',
                        displaySuggest ? 'text-emerald-600' : 'text-amber-600'
                      )}
                    >
                      {displaySuggest ? '建议预约考试' : '暂不建议预约考试'}
                    </p>
                  </div>
                </div>
                {!isEditingSuggestion ? (
                  <button
                    onClick={() => setIsEditingSuggestion(true)}
                    className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                  >
                    <Edit3 className="h-4 w-4" />
                    调整建议
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveSuggestion}
                      className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-sm text-white hover:bg-primary-700"
                    >
                      <Save className="h-4 w-4" />
                      保存
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                    >
                      <X className="h-4 w-4" />
                      取消
                    </button>
                  </div>
                )}
              </div>

              {isEditingSuggestion && (
                <div className="mb-4 space-y-3 rounded-lg bg-slate-50 p-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      是否建议预约
                    </label>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setManualSuggest(true)}
                        className={cn(
                          'flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                          manualSuggest === true
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        )}
                      >
                        <CheckCircle className="mr-2 inline h-4 w-4" />
                        建议预约
                      </button>
                      <button
                        onClick={() => setManualSuggest(false)}
                        className={cn(
                          'flex-1 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                          manualSuggest === false
                            ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        )}
                      >
                        <XCircle className="mr-2 inline h-4 w-4" />
                        暂不建议
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      建议学习重点
                    </label>
                    <textarea
                      value={editedSuggestion}
                      onChange={(e) => setEditedSuggestion(e.target.value)}
                      rows={3}
                      className="input-base text-sm"
                      placeholder="请输入建议学习重点..."
                    />
                  </div>
                </div>
              )}

              {examSuggestion && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-sm text-slate-500 w-20 flex-shrink-0">
                      建议原因：
                    </span>
                    <p className="text-sm text-slate-700">{examSuggestion.reason}</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-sm text-slate-500 w-20 flex-shrink-0">
                      学习建议：
                    </span>
                    <p className="text-sm text-slate-700">
                      {isEditingSuggestion ? editedSuggestion : examSuggestion.suggestion}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-500 w-20 flex-shrink-0">
                      综合评分：
                    </span>
                    <span className="text-lg font-bold text-primary-600">
                      {examSuggestion.score}分
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="card">
                <h3 className="mb-4 text-base font-semibold text-slate-800">
                  学习记录时间线
                </h3>
                {studyTimeline.length > 0 ? (
                  <div className="relative">
                    <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-200" />
                    <div className="space-y-4">
                      {studyTimeline.map((item, index) => (
                        <div key={index} className="relative flex items-start gap-4 pl-8">
                          <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full bg-primary-500 ring-4 ring-primary-100" />
                          <div className="flex-1 rounded-lg bg-slate-50 p-3">
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-slate-800">
                                {item.date}
                              </span>
                              <span
                                className={cn(
                                  'text-xs font-medium',
                                  item.correctRate >= 80
                                    ? 'text-emerald-600'
                                    : item.correctRate >= 60
                                      ? 'text-amber-600'
                                      : 'text-rose-600'
                                )}
                              >
                                正确率 {item.correctRate}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                              <BookOpen className="h-3 w-3" />
                              <span>刷题 {item.questionCount} 道</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Empty title="暂无学习记录" className="!py-8" />
                )}
              </div>

              <div className="card">
                <h3 className="mb-4 text-base font-semibold text-slate-800">
                  考试记录
                </h3>
                {examRecords.length > 0 ? (
                  <div className="space-y-3">
                    {examRecords.slice(0, 5).map((exam) => (
                      <div
                        key={exam.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 p-3"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-10 w-10 items-center justify-center rounded-lg',
                              exam.passed ? 'bg-emerald-100' : 'bg-rose-100'
                            )}
                          >
                            <Award
                              className={cn(
                                'h-5 w-5',
                                exam.passed ? 'text-emerald-600' : 'text-rose-600'
                              )}
                            />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">
                              {exam.score} 分
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatDate(exam.createdAt)} · {formatDuration(exam.duration)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                            exam.passed
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          )}
                        >
                          {exam.passed ? '通过' : '未通过'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty title="暂无考试记录" className="!py-8" />
                )}
              </div>
            </div>
          </>
        ) : (
          <Empty title="学员不存在" description="请检查学员ID是否正确" className="!py-12" />
        )}
      </div>
    </CoachLayout>
  )
}
