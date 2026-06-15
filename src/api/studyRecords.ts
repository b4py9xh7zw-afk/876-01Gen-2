import { api } from './index'
import type { StudyRecord, ApiResponse } from '../../shared/types'

export interface GetStudyRecordsParams {
  startDate?: string
  endDate?: string
}

export interface AddStudyRecordData {
  date: string
  questionCount: number
  correctCount?: number
  wrongCount?: number
  duration?: number
}

export const studyRecordsApi = {
  getStudyRecords(params: GetStudyRecordsParams = {}): Promise<ApiResponse<StudyRecord[]>> {
    return api.get<StudyRecord[]>('/study-records', { params })
  },

  addStudyRecord(data: AddStudyRecordData): Promise<ApiResponse<StudyRecord>> {
    return api.post<StudyRecord>('/study-records', data)
  },
}
