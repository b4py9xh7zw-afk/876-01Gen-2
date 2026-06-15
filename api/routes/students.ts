import { Router, type Response } from 'express'
import { getDatabase } from '../db/database.js'
import { authMiddleware, requireRole } from '../middleware/auth.js'
import type { AuthRequest } from '../middleware/auth.js'
import type { StudentStats, WeakChapter, ExamSuggestion, User, ExamRecord } from '../../shared/types.js'

const router = Router()

interface StudentStatsRow {
  id: number
  name: string
  totalQuestions: number
  correctCount: number
  studyDays: number
  totalWrong: number
  registerDate: string
  lastStudyDate: string | null
}

function mapStudentStatsRow(row: StudentStatsRow): StudentStats {
  const totalQuestions = row.totalQuestions || 0
  const correctRate = totalQuestions > 0
    ? Math.round((row.correctCount / totalQuestions) * 100)
    : 0

  return {
    id: row.id,
    name: row.name,
    totalQuestions,
    correctRate,
    studyDays: row.studyDays || 0,
    totalWrong: row.totalWrong || 0,
    registerDate: row.registerDate,
    lastStudyDate: row.lastStudyDate || undefined,
  }
}

router.get('/', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const db = getDatabase()

  const rows = db
    .prepare(
      `SELECT
         u.id,
         u.name,
         COALESCE(SUM(sr.question_count), 0) as totalQuestions,
         COALESCE(SUM(sr.correct_count), 0) as correctCount,
         COUNT(DISTINCT sr.date) as studyDays,
         COALESCE(SUM(sr.wrong_count), 0) as totalWrong,
         u.created_at as registerDate,
         MAX(sr.date) as lastStudyDate
       FROM users u
       LEFT JOIN study_records sr ON sr.student_id = u.id
       WHERE u.role = 'student'
       GROUP BY u.id
       ORDER BY u.id ASC`,
    )
    .all() as StudentStatsRow[]

  const students = rows.map(mapStudentStatsRow)

  res.json({
    success: true,
    data: students,
  })
})

router.get('/:id', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const userRow = db
    .prepare(
      "SELECT id, username, name, role, created_at as createdAt FROM users WHERE id = ? AND role = 'student'",
    )
    .get(id) as (User & { createdAt: string }) | undefined

  if (!userRow) {
    res.status(404).json({
      success: false,
      message: '学员不存在',
    })
    return
  }

  const statsRow = db
    .prepare(
      `SELECT
         u.id,
         u.name,
         COALESCE(SUM(sr.question_count), 0) as totalQuestions,
         COALESCE(SUM(sr.correct_count), 0) as correctCount,
         COUNT(DISTINCT sr.date) as studyDays,
         COALESCE(SUM(sr.wrong_count), 0) as totalWrong,
         u.created_at as registerDate,
         MAX(sr.date) as lastStudyDate
       FROM users u
       LEFT JOIN study_records sr ON sr.student_id = u.id
       WHERE u.id = ?
       GROUP BY u.id`,
    )
    .get(id) as StudentStatsRow

  const stats = mapStudentStatsRow(statsRow)

  const wrongCountRow = db
    .prepare(
      "SELECT COUNT(*) as count FROM wrong_records WHERE student_id = ? AND mastered = 0",
    )
    .get(id) as { count: number }

  const examCountRow = db
    .prepare("SELECT COUNT(*) as count FROM exam_records WHERE student_id = ?")
    .get(id) as { count: number }

  const latestExamRow = db
    .prepare(
      "SELECT * FROM exam_records WHERE student_id = ? ORDER BY created_at DESC LIMIT 1",
    )
    .get(id) as
    | {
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
    | undefined

  res.json({
    success: true,
    data: {
      user: userRow,
      stats,
      unfinishedWrong: wrongCountRow.count,
      totalExams: examCountRow.count,
      latestExam: latestExamRow
        ? {
            score: latestExamRow.score,
            passed: Boolean(latestExamRow.passed),
            createdAt: latestExamRow.created_at,
          }
        : null,
    },
  })
})

router.get('/:id/weak-chapters', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const user = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(id)
  if (!user) {
    res.status(404).json({
      success: false,
      message: '学员不存在',
    })
    return
  }

  const rows = db
    .prepare(
      `SELECT
         c.id as chapterId,
         c.name as chapterName,
         COALESCE(wr_count.wrong_count, 0) as wrongCount,
         COALESCE(q_count.total_count, 0) as totalCount
       FROM chapters c
       LEFT JOIN (
         SELECT q.chapter_id, COUNT(DISTINCT wr.question_id) as wrong_count
         FROM wrong_records wr
         INNER JOIN questions q ON q.id = wr.question_id
         WHERE wr.student_id = ? AND wr.mastered = 0
         GROUP BY q.chapter_id
       ) wr_count ON wr_count.chapter_id = c.id
       LEFT JOIN (
         SELECT chapter_id, COUNT(*) as total_count
         FROM questions
         GROUP BY chapter_id
       ) q_count ON q_count.chapter_id = c.id
       ORDER BY wrongCount DESC, c.sort ASC`,
    )
    .all(id) as {
      chapterId: number
      chapterName: string
      wrongCount: number
      totalCount: number
    }[]

  const weakChapters: WeakChapter[] = rows
    .filter((row) => row.totalCount > 0)
    .map((row) => ({
      chapterId: row.chapterId,
      chapterName: row.chapterName,
      wrongCount: row.wrongCount,
      totalCount: row.totalCount,
      wrongRate: Math.round((row.wrongCount / row.totalCount) * 100),
    }))
    .filter((wc) => wc.wrongCount > 0)

  res.json({
    success: true,
    data: weakChapters,
  })
})

router.get('/:id/exam-suggestion', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const user = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(id)
  if (!user) {
    res.status(404).json({
      success: false,
      message: '学员不存在',
    })
    return
  }

  const statsRow = db
    .prepare(
      `SELECT
         COALESCE(SUM(sr.question_count), 0) as totalQuestions,
         COALESCE(SUM(sr.correct_count), 0) as correctCount
       FROM study_records sr
       WHERE sr.student_id = ?`,
    )
    .get(id) as { totalQuestions: number; correctCount: number }

  const totalQuestions = statsRow.totalQuestions || 0
  const correctRate = totalQuestions > 0
    ? Math.round((statsRow.correctCount / totalQuestions) * 100)
    : 0

  const weakChaptersRows = db
    .prepare(
      `SELECT
         c.id as chapterId,
         c.name as chapterName,
         COALESCE(wr_count.wrong_count, 0) as wrongCount,
         COALESCE(q_count.total_count, 0) as totalCount
       FROM chapters c
       LEFT JOIN (
         SELECT q.chapter_id, COUNT(DISTINCT wr.question_id) as wrong_count
         FROM wrong_records wr
         INNER JOIN questions q ON q.id = wr.question_id
         WHERE wr.student_id = ? AND wr.mastered = 0
         GROUP BY q.chapter_id
       ) wr_count ON wr_count.chapter_id = c.id
       LEFT JOIN (
         SELECT chapter_id, COUNT(*) as total_count
         FROM questions
         GROUP BY chapter_id
       ) q_count ON q_count.chapter_id = c.id
       WHERE COALESCE(wr_count.wrong_count, 0) > 0
       ORDER BY wrongCount DESC
       LIMIT 5`,
    )
    .all(id) as {
      chapterId: number
      chapterName: string
      wrongCount: number
      totalCount: number
    }[]

  const weakChapters: WeakChapter[] = weakChaptersRows.map((row) => ({
    chapterId: row.chapterId,
    chapterName: row.chapterName,
    wrongCount: row.wrongCount,
    totalCount: row.totalCount,
    wrongRate: Math.round((row.wrongCount / row.totalCount) * 100),
  }))

  const recentExams = db
    .prepare(
      "SELECT score, passed FROM exam_records WHERE student_id = ? ORDER BY created_at DESC LIMIT 5",
    )
    .all(id) as { score: number; passed: number }[]

  const avgScore =
    recentExams.length > 0
      ? Math.round(recentExams.reduce((sum, e) => sum + e.score, 0) / recentExams.length)
      : 0

  const suggest = correctRate >= 85 && avgScore >= 90 && weakChapters.length <= 2

  let reason = ''
  let suggestion = ''

  if (totalQuestions < 500) {
    reason = `练习量不足，目前仅练习了 ${totalQuestions} 道题`
    suggestion = '建议继续增加练习量，至少完成500道题再考虑预约考试'
  } else if (correctRate < 85) {
    reason = `正确率偏低，当前正确率为 ${correctRate}%`
    suggestion = '建议加强练习，提高整体正确率至85%以上'
  } else if (weakChapters.length > 2) {
    reason = `薄弱章节较多，还有 ${weakChapters.length} 个章节需要加强`
    suggestion = '建议重点攻克薄弱章节，把薄弱章节控制在2个以内'
  } else if (avgScore < 90 && recentExams.length > 0) {
    reason = `模拟考试平均分偏低，平均分仅 ${avgScore} 分`
    suggestion = '建议多进行模拟考试练习，将平均分提升到90分以上'
  } else if (recentExams.length < 3) {
    reason = '模拟考试次数不足'
    suggestion = '建议多进行几次模拟考试，熟悉考试节奏'
  } else {
    reason = '各项指标均已达到考试要求'
    suggestion = '可以预约考试了，考试时保持平常心，正常发挥即可'
  }

  const examSuggestion: ExamSuggestion = {
    suggest,
    score: correctRate,
    reason,
    suggestion,
    weakChapters,
  }

  res.json({
    success: true,
    data: examSuggestion,
  })
})

router.get('/:id/exam-records', authMiddleware, requireRole('coach'), (req: AuthRequest, res: Response): void => {
  const { id } = req.params
  const db = getDatabase()

  const user = db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").get(id)
  if (!user) {
    res.status(404).json({
      success: false,
      message: '学员不存在',
    })
    return
  }

  const rows = db
    .prepare(
      `SELECT * FROM exam_records
       WHERE student_id = ?
       ORDER BY created_at DESC`,
    )
    .all(id) as {
      id: number
      student_id: number
      score: number
      total_questions: number
      correct_count: number
      duration: number
      passed: number
      wrong_question_ids: string
      created_at: string
    }[]

  const records: ExamRecord[] = rows.map((row) => ({
    id: row.id,
    studentId: row.student_id,
    score: row.score,
    totalQuestions: row.total_questions,
    correctCount: row.correct_count,
    duration: row.duration,
    passed: Boolean(row.passed),
    wrongQuestionIds: row.wrong_question_ids ? JSON.parse(row.wrong_question_ids) : [],
    createdAt: row.created_at,
  }))

  res.json({
    success: true,
    data: records,
  })
})

export default router
