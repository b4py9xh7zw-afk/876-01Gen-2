import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'
import type { StudyRecord } from '../../shared/types.js'

const router = Router()

interface StudyRecordRow {
  id: number
  student_id: number
  date: string
  question_count: number
  correct_count: number
  wrong_count: number
  duration: number
  created_at: string
}

function mapStudyRecordRow(row: StudyRecordRow): StudyRecord {
  return {
    id: row.id,
    studentId: row.student_id,
    date: row.date,
    questionCount: row.question_count,
    correctCount: row.correct_count,
    wrongCount: row.wrong_count,
    duration: row.duration,
  }
}

router.get('/', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const { startDate, endDate } = req.query
  const db = getDatabase()

  let whereClause = ' WHERE student_id = ?'
  const params: (string | number)[] = [studentId]

  if (startDate) {
    whereClause += ' AND date >= ?'
    params.push(startDate as string)
  }
  if (endDate) {
    whereClause += ' AND date <= ?'
    params.push(endDate as string)
  }

  const rows = db
    .prepare(
      `SELECT * FROM study_records
       ${whereClause}
       ORDER BY date DESC`,
    )
    .all(...params) as StudyRecordRow[]

  const records = rows.map(mapStudyRecordRow)

  res.json({
    success: true,
    data: records,
  })
})

router.post('/', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const { date, questionCount, correctCount, wrongCount, duration } = req.body

  if (!date || questionCount === undefined) {
    res.status(400).json({
      success: false,
      message: '请提供日期和题目数量',
    })
    return
  }

  const db = getDatabase()

  const existingRecord = db
    .prepare('SELECT * FROM study_records WHERE student_id = ? AND date = ?')
    .get(studentId, date) as StudyRecordRow | undefined

  if (existingRecord) {
    db.prepare(
      `UPDATE study_records SET
         question_count = question_count + ?,
         correct_count = correct_count + ?,
         wrong_count = wrong_count + ?,
         duration = duration + ?
       WHERE id = ?`,
    ).run(
      questionCount || 0,
      correctCount || 0,
      wrongCount || 0,
      duration || 0,
      existingRecord.id,
    )

    const updated = db
      .prepare('SELECT * FROM study_records WHERE id = ?')
      .get(existingRecord.id) as StudyRecordRow

    res.json({
      success: true,
      data: mapStudyRecordRow(updated),
    })
  } else {
    const result = db
      .prepare(
        `INSERT INTO study_records
           (student_id, date, question_count, correct_count, wrong_count, duration)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(
        studentId,
        date,
        questionCount || 0,
        correctCount || 0,
        wrongCount || 0,
        duration || 0,
      )

    const newRecord = db
      .prepare('SELECT * FROM study_records WHERE id = ?')
      .get(result.lastInsertRowid) as StudyRecordRow

    res.json({
      success: true,
      data: mapStudyRecordRow(newRecord),
    })
  }
})

export default router
