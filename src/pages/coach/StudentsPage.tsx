import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ChevronLeft, ChevronRight, Eye, User } from 'lucide-react'
import CoachLayout from '@/components/Layout/CoachLayout'
import Empty from '@/components/Empty'
import { studentsApi } from '@/api/students'
import { useUIStore } from '@/store/ui'
import type { StudentStats } from '../../../shared/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

export default function StudentsPage() {
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<StudentStats[]>([])
  const [searchKeyword, setSearchKeyword] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => {
    loadStudents()
  }, [])

  const loadStudents = async () => {
    setLoading(true)
    try {
      const res = await studentsApi.getStudents()
      if (res.success && res.data) {
        setStudents(res.data)
      } else {
          showToast('error', res.message || '加载学员列表失败')
        }
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = useMemo(() => {
    if (!searchKeyword.trim()) return students
    const keyword = searchKeyword.toLowerCase()
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(keyword) ||
        s.id.toString().includes(keyword)
    )
  }, [students, searchKeyword])

  const paginatedStudents = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredStudents.slice(start, start + PAGE_SIZE)
  }, [filteredStudents, currentPage])

  const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchKeyword])

  const getCorrectRateColor = (rate: number) => {
    if (rate >= 80) return 'text-emerald-600 bg-emerald-50'
    if (rate >= 60) return 'text-amber-600 bg-amber-50'
    return 'text-rose-600 bg-rose-50'
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}`
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
  }

  return (
    <CoachLayout title="学员管理">
      <div className="space-y-4">
        <div className="card">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-base font-semibold text-slate-800">学员列表</h3>
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索学员姓名/学号"
                className="input-base pl-10 w-full sm:w-64"
              />
            </form>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">加载中...</div>
          ) : paginatedStudents.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        序号
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        姓名
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        总刷题数
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        正确率
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        学习天数
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        注册日期
                      </th>
                      <th className="py-3 px-4 text-right text-xs font-medium text-slate-500">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedStudents.map((student, index) => (
                      <tr
                        key={student.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-600">
                            {(currentPage - 1) * PAGE_SIZE + index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100">
                              <User className="h-4 w-4 text-primary-600" />
                            </div>
                            <span className="text-sm font-medium text-slate-800">
                              {student.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-800">
                            {student.totalQuestions}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                              getCorrectRateColor(student.correctRate)
                            )}
                          >
                            {student.correctRate}%
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-600">
                            {student.studyDays} 天
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-500">
                            {formatDate(student.registerDate)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => navigate(`/coach/students/${student.id}`)}
                            className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                          >
                            <Eye className="h-4 w-4" />
                            查看详情
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm text-slate-500">
                    共 {filteredStudents.length} 条记录
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={cn(
                          'h-8 px-3 rounded-lg text-sm font-medium transition-colors',
                          currentPage === page
                            ? 'bg-primary-600 text-white'
                            : 'text-slate-600 hover:bg-slate-100'
                        )}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <Empty
              title={searchKeyword ? '未找到匹配的学员' : '暂无学员数据'}
              description={searchKeyword ? '请尝试其他搜索关键词' : '还没有学员注册'}
              className="!py-12"
            />
          )}
        </div>
      </div>
    </CoachLayout>
  )
}
