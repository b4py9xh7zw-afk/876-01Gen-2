import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  X,
  AlertCircle,
  BookOpen,
  FileText,
  Scale,
  MessageSquare,
} from 'lucide-react'
import CoachLayout from '@/components/Layout/CoachLayout'
import { questionsApi } from '@/api/questions'
import { chaptersApi } from '@/api/chapters'
import { useUIStore } from '@/store/ui'
import type { Question, Chapter } from '../../../shared/types'
import { cn } from '@/lib/utils'

interface FormData {
  chapterId: number | ''
  type: 'single' | 'judge'
  question: string
  options: string[]
  answer: number
  explanation: string
  humanExplanation: string
  regulation: string
}

interface FormErrors {
  chapterId?: string
  question?: string
  options?: string
  answer?: string
  explanation?: string
}

export default function QuestionForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const showToast = useUIStore((state) => state.showToast)
  const isEdit = id !== 'new' && id !== undefined
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [formData, setFormData] = useState<FormData>({
    chapterId: '',
    type: 'single',
    question: '',
    options: ['', '', '', ''],
    answer: 0,
    explanation: '',
    humanExplanation: '',
    regulation: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})

  useEffect(() => {
    loadChapters()
    if (isEdit && id) {
      loadQuestion(Number(id))
    }
  }, [id, isEdit])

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

  const loadQuestion = async (questionId: number) => {
    setLoading(true)
    try {
      const res = await questionsApi.getQuestion(questionId)
      if (res.success && res.data) {
        const q = res.data
        setFormData({
          chapterId: q.chapterId,
          type: q.type,
          question: q.question,
          options: q.options,
          answer: q.answer,
          explanation: q.explanation,
          humanExplanation: q.humanExplanation,
          regulation: q.regulation,
        })
      } else {
        showToast('error', res.message || '加载题目失败')
        navigate('/coach/questions')
      }
    } finally {
      setLoading(false)
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.chapterId) {
      newErrors.chapterId = '请选择所属章节'
    }
    if (!formData.question.trim()) {
      newErrors.question = '请输入题目内容'
    }
    if (formData.type === 'single') {
      const validOptions = formData.options.filter((o) => o.trim())
      if (validOptions.length < 2) {
        newErrors.options = '单选题至少需要2个选项'
      }
    }
    if (formData.type === 'judge') {
      if (formData.options.length < 2 || !formData.options[0] || !formData.options[1]) {
        newErrors.options = '判断题需要两个选项'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setSaving(true)
    try {
      const data = {
        chapterId: formData.chapterId as number,
        type: formData.type,
        question: formData.question.trim(),
        options:
          formData.type === 'judge'
            ? formData.options.slice(0, 2)
            : formData.options.filter((o) => o.trim()),
        answer: formData.answer,
        explanation: formData.explanation.trim(),
        humanExplanation: formData.humanExplanation.trim(),
        regulation: formData.regulation.trim(),
      }

      if (isEdit && id) {
        const res = await questionsApi.updateQuestion(Number(id), data)
        if (res.success) {
          showToast('success', '题目更新成功')
          navigate('/coach/questions')
        } else {
          showToast('error', res.message || '更新失败')
        }
      } else {
        const res = await questionsApi.createQuestion(data)
        if (res.success) {
          showToast('success', '题目创建成功')
          navigate('/coach/questions')
        } else {
          showToast('error', res.message || '创建失败')
        }
      }
    } catch (error) {
      showToast('error', isEdit ? '更新失败' : '创建失败')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    navigate('/coach/questions')
  }

  const handleTypeChange = (type: 'single' | 'judge') => {
    setFormData((prev) => ({
      ...prev,
      type,
      options: type === 'judge' ? ['正确', '错误'] : ['', '', '', ''],
      answer: 0,
    }))
    setErrors((prev) => ({ ...prev, options: undefined }))
  }

  const handleOptionChange = (index: number, value: string) => {
    setFormData((prev) => {
      const newOptions = [...prev.options]
      newOptions[index] = value
      return { ...prev, options: newOptions }
    })
  }

  const addOption = () => {
    if (formData.options.length >= 8) {
      showToast('warning', '最多只能添加8个选项')
      return
    }
    setFormData((prev) => ({
      ...prev,
      options: [...prev.options, ''],
    }))
  }

  const removeOption = (index: number) => {
    if (formData.type === 'judge') {
      showToast('warning', '判断题不能删除选项')
      return
    }
    if (formData.options.length <= 2) {
      showToast('warning', '至少需要2个选项')
      return
    }
    setFormData((prev) => {
      const newOptions = prev.options.filter((_, i) => i !== index)
      let newAnswer = prev.answer
      if (prev.answer >= index && prev.answer > 0) {
        newAnswer = prev.answer - 1
      }
      if (newAnswer >= newOptions.length) {
        newAnswer = newOptions.length - 1
      }
      return { ...prev, options: newOptions, answer: newAnswer }
    })
  }

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index)
  }

  if (loading) {
    return (
      <CoachLayout title={isEdit ? '编辑题目' : '新增题目'}>
        <div className="py-12 text-center text-sm text-slate-500">加载中...</div>
      </CoachLayout>
    )
  }

  return (
    <CoachLayout title={isEdit ? '编辑题目' : '新增题目'}>
      <div className="space-y-6">
        <button
          onClick={handleCancel}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          返回题目列表
        </button>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <h3 className="mb-4 text-base font-semibold text-slate-800">基本信息</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  所属章节 <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    value={formData.chapterId}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        chapterId: e.target.value ? Number(e.target.value) : '',
                      }))
                    }
                    className={cn(
                      'input-base pl-10',
                      errors.chapterId && 'border-rose-400 focus:ring-rose-500'
                    )}
                  >
                    <option value="">请选择章节</option>
                    {chapters.map((chapter) => (
                      <option key={chapter.id} value={chapter.id}>
                        {chapter.name}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.chapterId && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                    <AlertCircle className="h-3 w-3" />
                    {errors.chapterId}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  题目类型
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => handleTypeChange('single')}
                    className={cn(
                      'flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
                      formData.type === 'single'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    )}
                  >
                    单选题
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTypeChange('judge')}
                    className={cn(
                      'flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors',
                      formData.type === 'judge'
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    )}
                  >
                    判断题
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4 text-base font-semibold text-slate-800">题目内容</h3>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                题目内容 <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <textarea
                  value={formData.question}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, question: e.target.value }))
                  }
                  placeholder="请输入题目内容..."
                  rows={4}
                  className={cn(
                    'input-base pl-10',
                    errors.question && 'border-rose-400 focus:ring-rose-500'
                  )}
                />
              </div>
              {errors.question && (
                <p className="mt-1 flex items-center gap-1 text-xs text-rose-500">
                  <AlertCircle className="h-3 w-3" />
                  {errors.question}
                </p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800">选项设置</h3>
              {formData.type === 'single' && (
                <button
                  type="button"
                  onClick={addOption}
                  className="inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                >
                  <Plus className="h-4 w-4" />
                  添加选项
                </button>
              )}
            </div>

            {errors.options && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                {errors.options}
              </div>
            )}

            <div className="space-y-3">
              {formData.options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-medium',
                      formData.answer === index
                        ? 'bg-primary-500 text-white'
                        : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {getOptionLabel(index)}
                  </div>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`选项 ${getOptionLabel(index)} 的内容`}
                      className="input-base"
                      readOnly={formData.type === 'judge'}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, answer: index }))}
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
                      formData.answer === index
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-600'
                        : 'border-slate-200 text-slate-400 hover:border-emerald-300 hover:text-emerald-500'
                    )}
                    title="设为正确答案"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </button>
                  {formData.type === 'single' && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                      title="删除选项"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-slate-500">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                当前正确答案：{getOptionLabel(formData.answer)}（
                {formData.options[formData.answer] || '未设置'}）
              </span>
            </div>
          </div>

          <div className="card">
            <h3 className="mb-4 text-base font-semibold text-slate-800">题目解析</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <Scale className="h-4 w-4 text-slate-400" />
                  法规解释
                </label>
                <textarea
                  value={formData.explanation}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, explanation: e.target.value }))
                  }
                  placeholder="请输入法规解释内容..."
                  rows={3}
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <MessageSquare className="h-4 w-4 text-slate-400" />
                  讲人话解释
                </label>
                <textarea
                  value={formData.humanExplanation}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, humanExplanation: e.target.value }))
                  }
                  placeholder="请输入通俗易懂的解释..."
                  rows={3}
                  className="input-base"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700">
                  <BookOpen className="h-4 w-4 text-slate-400" />
                  关联法规条款
                </label>
                <input
                  type="text"
                  value={formData.regulation}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, regulation: e.target.value }))
                  }
                  placeholder="如：道路交通安全法第XX条"
                  className="input-base"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              取消
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="h-4 w-4" />
              {saving ? '保存中...' : isEdit ? '保存修改' : '创建题目'}
            </button>
          </div>
        </form>
      </div>
    </CoachLayout>
  )
}
