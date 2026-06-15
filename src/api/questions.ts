import { api } from './index'
import type { Question, ApiResponse } from '../../shared/types'

export interface PaginatedResponse<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface GetQuestionsParams {
  chapterId?: number
  page?: number
  pageSize?: number
  random?: boolean
}

export interface CreateQuestionData {
  chapterId: number
  type: Question['type']
  question: string
  options: string[]
  answer: number
  explanation?: string
  humanExplanation?: string
  regulation?: string
}

export type UpdateQuestionData = Partial<CreateQuestionData>

export const questionsApi = {
  getQuestions(params: GetQuestionsParams = {}): Promise<ApiResponse<PaginatedResponse<Question>>> {
    return api.get<PaginatedResponse<Question>>('/questions', { params })
  },

  getQuestion(id: number): Promise<ApiResponse<Question>> {
    return api.get<Question>(`/questions/${id}`)
  },

  getRandomQuestions(count: number, chapterId?: number): Promise<ApiResponse<Question[]>> {
    return api.get<Question[]>(`/questions/random/${count}`, {
      params: chapterId !== undefined ? { chapterId } : undefined,
    })
  },

  createQuestion(data: CreateQuestionData): Promise<ApiResponse<Question>> {
    return api.post<Question>('/questions', data)
  },

  updateQuestion(id: number, data: UpdateQuestionData): Promise<ApiResponse<Question>> {
    return api.put<Question>(`/questions/${id}`, data)
  },

  deleteQuestion(id: number): Promise<ApiResponse<void>> {
    return api.delete<void>(`/questions/${id}`)
  },
}
