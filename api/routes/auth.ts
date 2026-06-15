import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getDatabase } from '../db/database.js'
import type { User, LoginRequest, LoginResponse } from '../../shared/types.js'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = '7d'

interface UserRow {
  id: number
  username: string
  password_hash: string
  name: string
  role: string
  created_at: string
}

router.post('/login', (req: Request, res: Response): void => {
  const { username, password, role } = req.body as LoginRequest

  if (!username || !password || !role) {
    res.status(400).json({
      success: false,
      message: '请提供用户名、密码和角色',
    })
    return
  }

  const db = getDatabase()
  const userRow = db
    .prepare('SELECT * FROM users WHERE username = ? AND role = ?')
    .get(username, role) as UserRow | undefined

  if (!userRow) {
    res.status(401).json({
      success: false,
      message: '用户名或密码错误',
    })
    return
  }

  const isValidPassword = bcrypt.compareSync(password, userRow.password_hash)

  if (!isValidPassword) {
    res.status(401).json({
      success: false,
      message: '用户名或密码错误',
    })
    return
  }

  const token = jwt.sign({ userId: userRow.id, role: userRow.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  })

  const user: User = {
    id: userRow.id,
    username: userRow.username,
    name: userRow.name,
    role: userRow.role as User['role'],
    createdAt: userRow.created_at,
  }

  const data: LoginResponse = {
    token,
    user,
  }

  res.json({
    success: true,
    data,
  })
})

export default router
