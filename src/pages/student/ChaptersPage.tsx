import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  ChevronRight,
  Shuffle,
  ListOrdered,
  Loader2,
} from 'lucide-react'
import StudentLayout from '@/components/Layout/StudentLayout'
import ProgressBar from '@/components/ProgressBar'
import Empty from '@/components/Empty'
import { chaptersApi } from '@/api/chapters'
import type { Chapter } from '../../../shared/types'

type PracticeMode = 'order' | 'random'

interface ChapterCardProps {
  chapter: Chapter
  onStartPractice: (chapterId: number, mode: PracticeMode) => void
}

function ChapterCard({ chapter, onStartPractice }: ChapterCardProps) {
  const [showModeSelect, setShowModeSelect] = useState(false)

  return (
    <div className="card card-hover">
      <div
        className="cursor-pointer"
        onClick={() => setShowModeSelect(!showModeSelect)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary-100">
              <BookOpen className="h-6 w-6 text-primary-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-slate-800 text-ellipsis-1">
                {chapter.name}
              </h3>
              <p className="mt-1 text-sm text-slate-500 text-ellipsis-1">
                {chapter.description}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                <span>共 {chapter.questionCount} 题</span>
                <span>·</span>
                <span>已掌握 {chapter.progress || 0}%</span>
              </div>
            </div>
          </div>
          <ChevronRight
            className={`h-5 w-5 flex-shrink-0 text-slate-400 transition-transform duration-200 ${
              showModeSelect ? 'rotate-90' : ''
            }`}
          />
        </div>

        <div className="mt-4">
          <ProgressBar progress={chapter.progress || 0} size="md" />
        </div>
      </div>

      {showModeSelect && (
        <div className="mt-4 animate-fade-in border-t border-slate-100 pt-4">
          <p className="mb-3 text-sm text-slate-600">选择练习模式</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onStartPractice(chapter.id, 'order')}
              className="flex flex-col items-center gap-2 rounded-xl border-2 border-primary-200 bg-primary-50 py-4 transition-all hover:border-primary-400 hover:bg-primary-100"
            >
              <ListOrdered className="h-6 w-6 text-primary-600" />
              <span className="text-sm font-medium text-primary-700">顺序练习</span>
              <span className="text-xs text-primary-500">按题目顺序练习</span>
            </button>
            <button
              onClick={() => onStartPractice(chapter.id, 'random')}
              className="flex flex-col items-center gap-2 rounded-xl border-2 border-accent-200 bg-accent-50 py-4 transition-all hover:border-accent-400 hover:bg-accent-100"
            >
              <Shuffle className="h-6 w-6 text-accent-600" />
              <span className="text-sm font-medium text-accent-700">随机练习</span>
              <span className="text-xs text-accent-500">随机打乱顺序</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ChaptersPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [chapters, setChapters] = useState<Chapter[]>([])

  useEffect(() => {
    loadChapters()
  }, [])

  const loadChapters = async () => {
    setLoading(true)
    try {
      const res = await chaptersApi.getChapters()
      if (res.success && res.data) {
        setChapters(res.data.sort((a, b) => a.sort - b.sort))
      }
    } finally {
      setLoading(false)
    }
  }

  const handleStartPractice = (chapterId: number, mode: PracticeMode) => {
    navigate(`/student/practice?chapterId=${chapterId}&mode=${mode}`)
  }

  return (
    <StudentLayout title="章节练习">
      <div className="p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
            <p className="mt-3 text-sm text-slate-500">加载中...</p>
          </div>
        ) : chapters.length > 0 ? (
          <div className="space-y-4">
            {chapters.map((chapter) => (
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                onStartPractice={handleStartPractice}
              />
            ))}
          </div>
        ) : (
          <Empty title="暂无章节" description="敬请期待" />
        )}
      </div>
    </StudentLayout>
  )
}
