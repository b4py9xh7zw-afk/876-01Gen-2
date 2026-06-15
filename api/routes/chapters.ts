import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'
import type { Chapter } from '../../shared/types.js'

const router = Router()

interface ChapterRow {
  id: number
  name: string
  description: string
  sort: number
  questionCount: number
}

interface StudyProgressRow {
  chapter_id: number
  practiced: number
}

function mapChapterRow(row: ChapterRow): Chapter {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    questionCount: row.questionCount,
    sort: row.sort,
  }
}

router.get('/', authMiddleware, (req: AuthRequest, res: Response): void => {
  const db = getDatabase()

  const chapters = db
    .prepare(
      `SELECT c.id, c.name, c.description, c.sort,
              (SELECT COUNT(*) FROM questions q WHERE q.chapter_id = c.id) as questionCount
       FROM chapters c
       ORDER BY c.sort ASC`,
    )
    .all() as ChapterRow[]

  const result: Chapter[] = chapters.map(mapChapterRow)

  if (req.user?.role === 'student') {
    const studentId = req.user.id

    const progressRows = db
      .prepare(
        `SELECT q.chapter_id, COUNT(DISTINCT q.id) as practiced
         FROM questions q
         INNER JOIN study_records sr ON sr.student_id = ?
         INNER JOIN wrong_records wr ON wr.student_id = ? AND wr.question_id = q.id
         GROUP BY q.chapter_id`,
      )
      .all(studentId, studentId) as StudyProgressRow[]

    const progressMap = new Map<number, number>()
    for (const row of progressRows) {
      progressMap.set(row.chapter_id, row.practiced)
    }

    for (const chapter of result) {
      const practiced = progressMap.get(chapter.id) || 0
      chapter.progress = chapter.questionCount > 0
        ? Math.round((practiced / chapter.questionCount) * 100)
        : 0
    }
  }

  res.json({
    success: true,
    data: result,
  })
})

router.get('/:id', authMiddleware, (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const chapter = db
    .prepare(
      `SELECT c.id, c.name, c.description, c.sort,
              (SELECT COUNT(*) FROM questions q WHERE q.chapter_id = c.id) as questionCount
       FROM chapters c
       WHERE c.id = ?`,
    )
    .get(id) as ChapterRow | undefined

  if (!chapter) {
    res.status(404).json({
      success: false,
      message: '章节不存在',
    })
    return
  }

  const result = mapChapterRow(chapter)

  if (req.user?.role === 'student') {
    const studentId = req.user.id
    const progressRow = db
      .prepare(
        `SELECT COUNT(DISTINCT q.id) as practiced
         FROM questions q
         INNER JOIN wrong_records wr ON wr.student_id = ? AND wr.question_id = q.id
         WHERE q.chapter_id = ?`,
      )
      .get(studentId, id) as { practiced: number }

    const practiced = progressRow?.practiced || 0
    result.progress = result.questionCount > 0
      ? Math.round((practiced / result.questionCount) * 100)
      : 0
  }

  res.json({
    success: true,
    data: result,
  })
})

export default router
