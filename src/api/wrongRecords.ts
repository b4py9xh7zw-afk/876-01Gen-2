import { api } from './index'
import type { WrongRecord, ApiResponse } from '../../shared/types'
import type { PaginatedResponse } from './questions'

export interface GetWrongRecordsParams {
  mastered?: boolean
  page?: number
  pageSize?: number
}

export interface AddWrongRecordData {
  questionId: number
  userAnswer: number
}

export const wrongRecordsApi = {
  getWrongRecords(params: GetWrongRecordsParams = {}): Promise<ApiResponse<PaginatedResponse<WrongRecord>>> {
    return api.get<PaginatedResponse<WrongRecord>>('/wrong-records', { params })
  },

  addWrongRecord(data: AddWrongRecordData): Promise<ApiResponse<WrongRecord>> {
    return api.post<WrongRecord>('/wrong-records', data)
  },

  markMastered(id: number): Promise<ApiResponse<WrongRecord>> {
    return api.put<WrongRecord>(`/wrong-records/${id}/mastered`)
  },
}
