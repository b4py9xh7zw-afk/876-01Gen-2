import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'
import type { WrongRecord, Question } from '../../shared/types.js'

const router = Router()

interface WrongRecordRow {
  id: number
  student_id: number
  question_id: number
  question_snapshot: string
  user_answer: number
  wrong_count: number
  last_wrong_at: string
  mastered: number
  question_version: string
  created_at: string
}

function mapWrongRecordRow(row: WrongRecordRow): WrongRecord {
  const question = JSON.parse(row.question_snapshot) as Question
  return {
    id: row.id,
    studentId: row.student_id,
    questionId: row.question_id,
    question,
    userAnswer: row.user_answer,
    wrongCount: row.wrong_count,
    lastWrongAt: row.last_wrong_at,
    mastered: Boolean(row.mastered),
    questionVersion: row.question_version,
    createdAt: row.created_at,
  }
}

router.get('/', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const { mastered, page = '1', pageSize = '20' } = req.query
  const db = getDatabase()

  let whereClause = ' WHERE wr.student_id = ?'
  const params: (string | number)[] = [studentId]

  if (mastered !== undefined) {
    whereClause += ' AND wr.mastered = ?'
    params.push(mastered === 'true' ? 1 : 0)
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM wrong_records wr${whereClause}`)
    .get(...params) as { total: number }

  const total = countRow.total

  const currentPage = Number(page)
  const size = Number(pageSize)
  const offset = (currentPage - 1) * size

  const rows = db
    .prepare(
      `SELECT wr.*
       FROM wrong_records wr
       ${whereClause}
       ORDER BY wr.last_wrong_at DESC
       LIMIT ? OFFSET ?`,
    )
    .all(...params, size, offset) as WrongRecordRow[]

  const records = rows.map(mapWrongRecordRow)

  res.json({
    success: true,
    data: {
      list: records,
      total,
      page: currentPage,
      pageSize: size,
    },
  })
})

router.post('/', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const studentId = req.user!.id
  const { questionId, userAnswer } = req.body

  if (!questionId || userAnswer === undefined) {
    res.status(400).json({
      success: false,
      message: '请提供题目ID和用户答案',
    })
    return
  }

  const db = getDatabase()

  const questionRow = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       WHERE q.id = ?`,
    )
    .get(questionId) as
    | {
        id: number
        chapter_id: number
        chapterName: string
        type: string
        question: string
        options: string
        answer: number
        explanation: string
        human_explanation: string
        regulation: string
        version: string
        created_at: string
        updated_at: string
      }
    | undefined

  if (!questionRow) {
    res.status(400).json({
      success: false,
      message: '题目不存在',
    })
    return
  }

  const questionSnapshot: Question = {
    id: questionRow.id,
    chapterId: questionRow.chapter_id,
    chapterName: questionRow.chapterName,
    type: questionRow.type as Question['type'],
    question: questionRow.question,
    options: JSON.parse(questionRow.options),
    answer: questionRow.answer,
    explanation: questionRow.explanation,
    humanExplanation: questionRow.human_explanation,
    regulation: questionRow.regulation,
    version: questionRow.version,
    createdAt: questionRow.created_at,
    updatedAt: questionRow.updated_at,
  }

  const existingRecord = db
    .prepare(
      'SELECT * FROM wrong_records WHERE student_id = ? AND question_id = ? AND mastered = 0',
    )
    .get(studentId, questionId) as WrongRecordRow | undefined

  if (existingRecord) {
    db.prepare(
      `UPDATE wrong_records SET
         question_snapshot = ?,
         user_answer = ?,
         wrong_count = wrong_count + 1,
         last_wrong_at = CURRENT_TIMESTAMP,
         question_version = ?
       WHERE id = ?`,
    ).run(
      JSON.stringify(questionSnapshot),
      userAnswer,
      questionRow.version,
      existingRecord.id,
    )

    const updated = db
      .prepare('SELECT * FROM wrong_records WHERE id = ?')
      .get(existingRecord.id) as WrongRecordRow

    res.json({
      success: true,
      data: mapWrongRecordRow(updated),
    })
  } else {
    const result = db
      .prepare(
        `INSERT INTO wrong_records
           (student_id, question_id, question_snapshot, user_answer, question_version)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        studentId,
        questionId,
        JSON.stringify(questionSnapshot),
        userAnswer,
        questionRow.version,
      )

    const newRecord = db
      .prepare('SELECT * FROM wrong_records WHERE id = ?')
      .get(result.lastInsertRowid) as WrongRecordRow

    res.json({
      success: true,
      data: mapWrongRecordRow(newRecord),
    })
  }
})

router.put('/:id/mastered', authMiddleware, requireRole('student'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const studentId = req.user!.id
  const db = getDatabase()

  const record = db
    .prepare('SELECT * FROM wrong_records WHERE id = ? AND student_id = ?')
    .get(id, studentId) as WrongRecordRow | undefined

  if (!record) {
    res.status(404).json({
      success: false,
      message: '错题记录不存在',
    })
    return
  }

  db.prepare('UPDATE wrong_records SET mastered = 1 WHERE id = ?').run(id)

  const updated = db
    .prepare('SELECT * FROM wrong_records WHERE id = ?')
    .get(id) as WrongRecordRow

  res.json({
    success: true,
    data: mapWrongRecordRow(updated),
  })
})

export default router
