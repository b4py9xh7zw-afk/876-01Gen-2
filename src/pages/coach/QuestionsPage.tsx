import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  Filter,
  BookOpen,
  Tag,
} from 'lucide-react'
import CoachLayout from '@/components/Layout/CoachLayout'
import Empty from '@/components/Empty'
import { questionsApi } from '@/api/questions'
import { chaptersApi } from '@/api/chapters'
import { useUIStore } from '@/store/ui'
import type { Question, Chapter } from '../../../shared/types'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

export default function QuestionsPage() {
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)
  const [loading, setLoading] = useState(true)
  const [questions, setQuestions] = useState<Question[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [total, setTotal] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [selectedChapter, setSelectedChapter] = useState<number | ''>('')
  const [selectedType, setSelectedType] = useState<string>('')
  const [showFilter, setShowFilter] = useState(false)
  const [questionVersion, setQuestionVersion] = useState('v1.0')

  useEffect(() => {
    loadChapters()
  }, [])

  useEffect(() => {
    loadQuestions()
  }, [currentPage, selectedChapter, selectedType])

  const loadChapters = async () => {
    try {
      const res = await chaptersApi.getChapters()
      if (res.success && res.data) {
        setChapters(res.data)
      }
    } catch (error) {
      console.error('Failed to load chapters:', error)
    }
  }

  const loadQuestions = async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = {
        page: currentPage,
        pageSize: PAGE_SIZE,
      }
      if (selectedChapter) {
        params.chapterId = selectedChapter
      }
      const res = await questionsApi.getQuestions(params)
      if (res.success && res.data) {
        let filtered = res.data.list
        if (searchKeyword.trim()) {
          const keyword = searchKeyword.toLowerCase()
          filtered = filtered.filter((q) =>
            q.question.toLowerCase().includes(keyword)
          )
        }
        if (selectedType) {
          filtered = filtered.filter((q) => q.type === selectedType)
        }
        setQuestions(filtered)
        setTotal(res.data.total)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = useCallback(() => {
    setCurrentPage(1)
    loadQuestions()
  }, [searchKeyword, selectedChapter, selectedType])

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这道题目吗？')) return
    try {
      const res = await questionsApi.deleteQuestion(id)
      if (res.success) {
        showToast('success', '删除成功')
        loadQuestions()
      } else {
        showToast('error', res.message || '删除失败')
      }
    } catch (error) {
      showToast('error', '删除失败')
    }
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const getTypeLabel = (type: string) => {
    return type === 'single' ? '单选题' : '判断题'
  }

  const getDifficultyLabel = (id: number) => {
    const difficulties = ['简单', '中等', '困难']
    return difficulties[id % 3]
  }

  const getDifficultyColor = (id: number) => {
    const colors = [
      'bg-emerald-50 text-emerald-700',
      'bg-amber-50 text-amber-700',
      'bg-rose-50 text-rose-700',
    ]
    return colors[id % 3]
  }

  const truncateQuestion = (text: string, maxLength = 50) => {
    if (text.length <= maxLength) return text
    return text.slice(0, maxLength) + '...'
  }

  const handleFilterReset = () => {
    setSelectedChapter('')
    setSelectedType('')
    setSearchKeyword('')
    setCurrentPage(1)
  }

  return (
    <CoachLayout title="题库管理">
      <div className="space-y-4">
        <div className="card">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-semibold text-slate-800">题目列表</h3>
              <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
                共 {total} 题
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                版本 {questionVersion}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                  showFilter
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                )}
              >
                <Filter className="h-4 w-4" />
                筛选
              </button>
              <button
                onClick={() => navigate('/coach/questions/new')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                <Plus className="h-4 w-4" />
                新增题目
              </button>
            </div>
          </div>

          {showFilter && (
            <div className="mb-4 space-y-3 rounded-lg bg-slate-50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    搜索题目
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="输入题目关键词"
                      className="input-base pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    所属章节
                  </label>
                  <select
                    value={selectedChapter}
                    onChange={(e) =>
                      setSelectedChapter(e.target.value ? Number(e.target.value) : '')
                    }
                    className="input-base"
                  >
                    <option value="">全部章节</option>
                    {chapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    题目类型
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="input-base"
                  >
                    <option value="">全部类型</option>
                    <option value="single">单选题</option>
                    <option value="judge">判断题</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={handleFilterReset}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  重置
                </button>
                <button
                  onClick={handleSearch}
                  className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  查询
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">加载中...</div>
          ) : questions.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        序号
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        题目摘要
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        题型
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        章节
                      </th>
                      <th className="py-3 px-4 text-left text-xs font-medium text-slate-500">
                        难度
                      </th>
                      <th className="py-3 px-4 text-right text-xs font-medium text-slate-500">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions.map((question, index) => (
                      <tr
                        key={question.id}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        <td className="py-3 px-4">
                          <span className="text-sm text-slate-600">
                            {(currentPage - 1) * PAGE_SIZE + index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-sm text-slate-800 text-ellipsis-2 max-w-md">
                            {truncateQuestion(question.question)}
                          </p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                            {getTypeLabel(question.type)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                            <span className="text-sm text-slate-600 text-ellipsis-1 max-w-32">
                              {question.chapterName || '未分类'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={cn(
                              'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                              getDifficultyColor(question.id)
                            )}
                          >
                            {getDifficultyLabel(question.id)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => navigate(`/coach/questions/${question.id}/edit`)}
                              className="p-1.5 text-slate-500 hover:text-primary-600 hover:bg-primary-50 rounded"
                              title="编辑"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(question.id)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                              title="删除"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm text-slate-500">共 {total} 条记录</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let page = i + 1
                      if (totalPages > 5 && currentPage > 3) {
                        page = currentPage - 2 + i
                      }
                      if (page > totalPages) return null
                      return (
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
                      )
                    })}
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
              title="暂无题目数据"
              description="点击新增题目按钮添加题目"
              action={
                <button
                  onClick={() => navigate('/coach/questions/new')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
                >
                  <Plus className="h-4 w-4" />
                  新增题目
                </button>
              }
              className="!py-12"
            />
          )}
        </div>
      </div>
    </CoachLayout>
  )
}
