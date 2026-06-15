import { type Request, type Response, type NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { getDatabase } from '../db/database.js'
import type { User, UserRole } from '../../shared/types.js'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export interface AuthRequest extends Request {
  user?: User
}

export function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      message: '未提供认证令牌',
    })
    return
  }

  const token = authHeader.slice(7)

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number }
    const db = getDatabase()
    const userRow = db
      .prepare(
        'SELECT id, username, name, role, created_at as createdAt FROM users WHERE id = ?',
      )
      .get(decoded.userId) as User | undefined

    if (!userRow) {
      res.status(401).json({
        success: false,
        message: '用户不存在',
      })
      return
    }

    req.user = userRow
    next()
  } catch {
    res.status(401).json({
      success: false,
      message: '无效的认证令牌',
    })
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: '未认证',
      })
      return
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: '权限不足',
      })
      return
    }

    next()
  }
}

export default authMiddleware
