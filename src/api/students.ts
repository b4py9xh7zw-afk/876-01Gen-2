import { api } from './index'
import type { StudentStats, WeakChapter, ExamSuggestion, ExamRecord, User, ApiResponse } from '../../shared/types'

export interface StudentDetail {
  user: User
  stats: StudentStats
  unfinishedWrong: number
  totalExams: number
  latestExam: {
    score: number
    passed: boolean
    createdAt: string
  } | null
}

export const studentsApi = {
  getStudents(): Promise<ApiResponse<StudentStats[]>> {
    return api.get<StudentStats[]>('/students')
  },

  getStudent(id: number): Promise<ApiResponse<StudentDetail>> {
    return api.get<StudentDetail>(`/students/${id}`)
  },

  getWeakChapters(studentId: number): Promise<ApiResponse<WeakChapter[]>> {
    return api.get<WeakChapter[]>(`/students/${studentId}/weak-chapters`)
  },

  getExamSuggestion(studentId: number): Promise<ApiResponse<ExamSuggestion>> {
    return api.get<ExamSuggestion>(`/students/${studentId}/exam-suggestion`)
  },

  getStudentExamRecords(studentId: number): Promise<ApiResponse<ExamRecord[]>> {
    return api.get<ExamRecord[]>(`/students/${studentId}/exam-records`)
  },
}
