import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'
import type { Question } from '../../shared/types.js'

const router = Router()

interface QuestionRow {
  id: number
  chapter_id: number
  chapterName?: string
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

function mapQuestionRow(row: QuestionRow): Question {
  return {
    id: row.id,
    chapterId: row.chapter_id,
    chapterName: row.chapterName,
    type: row.type as Question['type'],
    question: row.question,
    options: JSON.parse(row.options),
    answer: row.answer,
    explanation: row.explanation,
    humanExplanation: row.human_explanation,
    regulation: row.regulation,
    version: row.version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { chapterId, page = '1', pageSize = '20', random = 'false' } = req.query
  const db = getDatabase()

  let whereClause = ''
  const params: (string | number)[] = []

  if (chapterId) {
    whereClause += ' WHERE q.chapter_id = ?'
    params.push(Number(chapterId))
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM questions q${whereClause}`)
    .get(...params) as { total: number }

  const total = countRow.total

  let orderClause = ' ORDER BY q.id ASC'
  if (random === 'true') {
    orderClause = ' ORDER BY RANDOM()'
  }

  const currentPage = Number(page)
  const size = Number(pageSize)
  const offset = (currentPage - 1) * size

  const rows = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       ${whereClause}
       ${orderClause}
       LIMIT ? OFFSET ?`,
    )
    .all(...params, size, offset) as QuestionRow[]

  const questions = rows.map(mapQuestionRow)

  res.json({
    success: true,
    data: {
      list: questions,
      total,
      page: currentPage,
      pageSize: size,
    },
  })
})

router.get('/random/:count', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { count } = req.params
  const { chapterId } = req.query
  const db = getDatabase()

  let whereClause = ''
  const params: (string | number)[] = []

  if (chapterId) {
    whereClause += ' WHERE q.chapter_id = ?'
    params.push(Number(chapterId))
  }

  const limit = Math.min(Number(count), 200)

  const rows = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       ${whereClause}
       ORDER BY RANDOM()
       LIMIT ?`,
    )
    .all(...params, limit) as QuestionRow[]

  const questions = rows.map(mapQuestionRow)

  res.json({
    success: true,
    data: questions,
  })
})

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const row = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       WHERE q.id = ?`,
    )
    .get(id) as QuestionRow | undefined

  if (!row) {
    res.status(404).json({
      success: false,
      message: '题目不存在',
    })
    return
  }

  const question = mapQuestionRow(row)

  res.json({
    success: true,
    data: question,
  })
})

router.post('/', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { chapterId, type, question, options, answer, explanation, humanExplanation, regulation } =
    req.body

  if (!chapterId || !type || !question || !options || !Array.isArray(options) || answer === undefined) {
    res.status(400).json({
      success: false,
      message: '请提供完整的题目信息',
    })
    return
  }

  const db = getDatabase()

  const chapter = db.prepare('SELECT id FROM chapters WHERE id = ?').get(chapterId)
  if (!chapter) {
    res.status(400).json({
      success: false,
      message: '章节不存在',
    })
    return
  }

  const result = db
    .prepare(
      `INSERT INTO questions (chapter_id, type, question, options, answer, explanation, human_explanation, regulation, version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, '1.0')`,
    )
    .run(
      chapterId,
      type,
      question,
      JSON.stringify(options),
      answer,
      explanation || '',
      humanExplanation || '',
      regulation || '',
    )

  const newQuestion = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       WHERE q.id = ?`,
    )
    .get(result.lastInsertRowid) as QuestionRow

  res.json({
    success: true,
    data: mapQuestionRow(newQuestion),
  })
})

router.put('/:id', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const { chapterId, type, question, options, answer, explanation, humanExplanation, regulation } =
    req.body

  const db = getDatabase()

  const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id) as QuestionRow | undefined
  if (!existing) {
    res.status(404).json({
      success: false,
      message: '题目不存在',
    })
    return
  }

  if (chapterId) {
    const chapter = db.prepare('SELECT id FROM chapters WHERE id = ?').get(chapterId)
    if (!chapter) {
      res.status(400).json({
        success: false,
        message: '章节不存在',
      })
      return
    }
  }

  const updatedOptions = options ? JSON.stringify(options) : existing.options

  db.prepare(
    `UPDATE questions SET
       chapter_id = COALESCE(?, chapter_id),
       type = COALESCE(?, type),
       question = COALESCE(?, question),
       options = COALESCE(?, options),
       answer = COALESCE(?, answer),
       explanation = COALESCE(?, explanation),
       human_explanation = COALESCE(?, human_explanation),
       regulation = COALESCE(?, regulation),
       version = CAST((CAST(version AS DECIMAL) + 0.1) AS VARCHAR),
       updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
  ).run(
    chapterId ?? null,
    type ?? null,
    question ?? null,
    updatedOptions,
    answer ?? null,
    explanation ?? null,
    humanExplanation ?? null,
    regulation ?? null,
    id,
  )

  const updated = db
    .prepare(
      `SELECT q.*, c.name as chapterName
       FROM questions q
       LEFT JOIN chapters c ON q.chapter_id = c.id
       WHERE q.id = ?`,
    )
    .get(id) as QuestionRow

  res.json({
    success: true,
    data: mapQuestionRow(updated),
  })
})

router.delete('/:id', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const existing = db.prepare('SELECT id FROM questions WHERE id = ?').get(id)
  if (!existing) {
    res.status(404).json({
      success: false,
      message: '题目不存在',
    })
    return
  }

  db.prepare('DELETE FROM questions WHERE id = ?').run(id)

  res.json({
    success: true,
    message: '删除成功',
  })
})

export default router
