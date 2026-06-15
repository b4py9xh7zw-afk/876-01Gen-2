import { api } from './index'
import type { ExamRecord, ApiResponse } from '../../shared/types'

export interface SubmitExamRecordData {
  score: number
  totalQuestions: number
  correctCount: number
  duration?: number
  wrongQuestionIds?: number[]
}

export const examRecordsApi = {
  submitExamRecord(data: SubmitExamRecordData): Promise<ApiResponse<ExamRecord>> {
    return api.post<ExamRecord>('/exam-records', data)
  },

  getMyExamRecords(): Promise<ApiResponse<ExamRecord[]>> {
    return api.get<ExamRecord[]>('/exam-records/mine')
  },
}
