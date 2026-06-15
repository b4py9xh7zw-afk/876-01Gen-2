import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { initAndSeed } from './db/seed.js'
import authRoutes from './routes/auth.js'
import chapterRoutes from './routes/chapters.js'
import questionRoutes from './routes/questions.js'
import wrongRecordRoutes from './routes/wrong-records.js'
import studyRecordRoutes from './routes/study-records.js'
import studentRoutes from './routes/students.js'
import examRecordRoutes from './routes/exam-records.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

initAndSeed()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.use('/api/auth', authRoutes)
app.use('/api/chapters', chapterRoutes)
app.use('/api/questions', questionRoutes)
app.use('/api/wrong-records', wrongRecordRoutes)
app.use('/api/study-records', studyRecordRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/exam-records', examRecordRoutes)

app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error)
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'API not found',
  })
})

export default app
