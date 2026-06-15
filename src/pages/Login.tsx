import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Lock, GraduationCap, Briefcase } from 'lucide-react'
import { useAuthStore } from '@/store/auth'
import { useUIStore } from '@/store/ui'
import type { UserRole } from '../../shared/types'

export default function Login() {
  const [role, setRole] = useState<UserRole>('student')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const login = useAuthStore((state) => state.login)
  const showToast = useUIStore((state) => state.showToast)
  const setLoading = useUIStore((state) => state.setLoading)
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!username.trim()) {
      showToast('error', '请输入账号')
      return
    }
    if (!password.trim()) {
      showToast('error', '请输入密码')
      return
    }

    setLoading(true)
    try {
      const success = await login(username, password, role)
      if (success) {
        showToast('success', '登录成功')
        if (role === 'student') {
          navigate('/student/home')
        } else {
          navigate('/coach/home')
        }
      } else {
        showToast('error', '账号或密码错误')
      }
    } catch {
      showToast('error', '登录失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-900 via-primary-800 to-primary-700">
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                  <GraduationCap className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-white">驾校科目一</h1>
              <p className="mt-2 text-sm text-primary-200">交规知识，轻松掌握</p>
            </div>

            <div className="overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => setRole('student')}
                  className={`flex flex-1 items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                    role === 'student'
                      ? 'text-primary-600 border-b-2 border-primary-600'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <GraduationCap className="h-4 w-4" />
                  学员登录
                </button>
                <button
                  type="button"
                  onClick={() => setRole('coach')}
                  className={`flex flex-1 items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                    role === 'coach'
                      ? 'text-primary-600 border-b-2 border-primary-600'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Briefcase className="h-4 w-4" />
                  教练登录
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      账号
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="请输入账号"
                        className="input-base pl-10"
                        autoComplete="username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      密码
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="请输入密码"
                        className="input-base pl-10"
                        autoComplete="current-password"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary mt-6 w-full"
                >
                  登录
                </button>

                <p className="mt-4 text-center text-xs text-slate-500">
                  登录即表示您同意我们的服务条款和隐私政策
                </p>
              </form>
            </div>

            <p className="mt-6 text-center text-xs text-primary-300">
              © 2024 安全员考试平台 版权所有
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
