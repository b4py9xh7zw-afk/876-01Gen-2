import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'
import type { ExamRecord } from '../../shared/types.js'

const router = Router()

interface ExamRecordRow {
  id: number
  student_id: number
  score: number
  total_questions: number
  correct_count: number
  duration: number
  passed: number
  wrong_question_ids: string
  created_at: string
}

function mapExamRecordRow(row: ExamRecordRow): ExamRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    score: row.score,
    totalQuestions: row.total_questions,
    correctCount: row.correct_count,
    duration: row.duration,
    passed: Boolean(row.passed),
    wrongQuestionIds: row.wrong_question_ids ? JSON.parse(row.wrong_question_ids) : [],
    createdAt: row.created_at,
  }
}

router.post('/', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const { score, totalQuestions, correctCount, duration, wrongQuestionIds } = req.body

  if (score === undefined || totalQuestions === undefined || correctCount === undefined) {
    res.status(400).json({
      success: false,
      message: '请提供完整的考试信息',
    })
    return
  }

  const passed = score >= 90

  const db = getDatabase()

  const result = db
    .prepare(
      `INSERT INTO exam_records
         (student_id, score, total_questions, correct_count, duration, passed, wrong_question_ids)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      studentId,
      score,
      totalQuestions || 100,
      correctCount,
      duration || 0,
      passed ? 1 : 0,
      wrongQuestionIds ? JSON.stringify(wrongQuestionIds) : null,
    )

  const newRecord = db
    .prepare('SELECT * FROM exam_records WHERE id = ?')
    .get(result.lastInsertRowid) as ExamRecordRow

  res.json({
    success: true,
    data: mapExamRecordRow(newRecord),
  })
})

router.get('/mine', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const db = getDatabase()

  const rows = db
    .prepare(
      `SELECT * FROM exam_records
       WHERE student_id = ?
       ORDER BY created_at DESC`,
    )
    .all(studentId) as ExamRecordRow[]

  const records = rows.map(mapExamRecordRow)

  res.json({
    success: true,
    data: records,
  })
})

export default router
