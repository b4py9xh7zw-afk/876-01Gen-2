import { api } from './index'
import type { Chapter, ApiResponse } from '../../shared/types'

export const chaptersApi = {
  getChapters(): Promise<ApiResponse<Chapter[]>> {
    return api.get<Chapter[]>('/chapters')
  },

  getChapter(id: number): Promise<ApiResponse<Chapter>> {
    return api.get<Chapter>(`/chapters/${id}`)
  },
}
