import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  XCircle,
  ChevronRight,
  CheckCircle2,
  Filter,
  Loader2,
  RefreshCw,
  BookOpen,
  Tag,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import Empty from '@/components/Empty'
import { useUIStore } from '@/store/ui'
import { wrongRecordsApi } from '@/api/wrongRecords'
import { chaptersApi } from '@/api/chapters'
import type { WrongRecord, Chapter } from '../../../shared/types'

export default function WrongBookPage() {
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)

  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [wrongRecords, setWrongRecords] = useState<WrongRecord[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null)
  const [showFilter, setShowFilter] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const pageSize = 20

  const loadChapters = useCallback(async () => {
    try {
      const res = await chaptersApi.getChapters()
      if (res.success && res.data) {
        setChapters(res.data)
      }
    } catch {
      //
    }
  }, [])

  const loadWrongRecords = useCallback(
    async (pageNum: number, isRefresh = false) => {
      if (pageNum === 1) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }

      try {
        const res = await wrongRecordsApi.getWrongRecords({
          page: pageNum,
          pageSize,
          mastered: false,
          ...(selectedChapterId ? { chapterId: selectedChapterId } : {}),
        })

        if (res.success && res.data) {
          if (isRefresh || pageNum === 1) {
            setWrongRecords(res.data.list)
          } else {
            setWrongRecords((prev) => [...prev, ...res.data.list])
          }
          setHasMore(res.data.list.length >= pageSize)
          setPage(pageNum)
        }
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [selectedChapterId]
  )

  useEffect(() => {
    loadChapters()
  }, [loadChapters])

  useEffect(() => {
    loadWrongRecords(1, true)
  }, [selectedChapterId, loadWrongRecords])

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadWrongRecords(page + 1)
    }
  }

  const handleStartPractice = () => {
    if (wrongRecords.length === 0) {
      showToast('info', '暂无错题')
      return
    }
    navigate('/student/practice?wrong=true')
  }

  const handleMarkMastered = async (recordId: number) => {
    try {
      const res = await wrongRecordsApi.markMastered(recordId)
      if (res.success) {
        showToast('success', '已标记为已掌握')
        setWrongRecords((prev) => prev.filter((r) => r.id !== recordId))
      } else {
        showToast('error', res.message || '操作失败')
      }
    } catch {
      showToast('error', '操作失败')
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    if (scrollHeight - scrollTop - clientHeight < 100) {
      handleLoadMore()
    }
  }

  return (
    <StudentLayout title="错题本">
      <div className="flex h-full flex-col">
        <div className="sticky top-0 z-30 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-danger-500" />
                <span className="text-base font-semibold text-slate-800">
                  共 {wrongRecords.length} 道错题
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                及时复习，巩固薄弱知识点
              </p>
            </div>
            <button
              onClick={() => setShowFilter(!showFilter)}
              className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm transition-colors ${
                showFilter || selectedChapterId
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Filter className="h-4 w-4" />
              筛选
            </button>
          </div>

          {showFilter && (
            <div className="mt-3 animate-fade-in">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedChapterId(null)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    selectedChapterId === null
                      ? 'bg-primary-500 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  全部
                </button>
                {chapters.map((chapter) => (
                  <button
                    key={chapter.id}
                    onClick={() => setSelectedChapterId(chapter.id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedChapterId === chapter.id
                        ? 'bg-primary-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {chapter.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {wrongRecords.length > 0 && (
          <div className="px-4 py-3">
            <button
              onClick={handleStartPractice}
              className="btn-primary flex w-full items-center justify-center gap-2"
            >
              <RefreshCw className="h-5 w-5" />
              开始错题重做
            </button>
          </div>
        )}

        <div
          className="flex-1 overflow-y-auto px-4 pb-4"
          onScroll={handleScroll}
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
              <p className="mt-3 text-sm text-slate-500">加载中...</p>
            </div>
          ) : wrongRecords.length > 0 ? (
            <div className="space-y-3">
              {wrongRecords.map((record) => (
                <div key={record.id} className="card card-hover">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-danger-100 px-2 py-0.5 text-xs font-medium text-danger-700">
                          做错 {record.wrongCount} 次
                        </span>
                        {record.question.chapterName && (
                          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            <BookOpen className="h-3 w-3" />
                            {record.question.chapterName}
                          </span>
                        )}
                        <span className="flex items-center gap-1 rounded-full bg-accent-50 px-2 py-0.5 text-xs text-accent-600">
                          <Tag className="h-3 w-3" />
                          v{record.questionVersion}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800 text-ellipsis-2">
                        {record.question.question}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 flex-shrink-0 text-slate-400" />
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      最近错误：{new Date(record.lastWrongAt).toLocaleDateString()}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleMarkMastered(record.id)
                      }}
                      className="flex items-center gap-1 text-xs font-medium text-success-600 hover:text-success-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      已掌握
                    </button>
                  </div>
                </div>
              ))}

              {loadingMore && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-primary-500" />
                  <span className="ml-2 text-sm text-slate-500">加载更多...</span>
                </div>
              )}

              {!hasMore && wrongRecords.length > 0 && (
                <div className="py-4 text-center text-xs text-slate-400">
                  已加载全部错题
                </div>
              )}
            </div>
          ) : (
            <Empty
              icon={XCircle}
              title="暂无错题"
              description="继续保持，你很棒！"
              action={
                <button
                  onClick={() => navigate('/student/chapters')}
                  className="btn-primary"
                >
                  去练习
                </button>
              }
            />
          )}
        </div>
      </div>
    </StudentLayout>
  )
}
