
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, LockKeyhole, Mail, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to log in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F0D9BA] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl grid md:grid-cols-2 bg-[#FFF9EF] rounded-[32px] overflow-hidden shadow-xl"
      >
        <div className="bg-[#B9DAD2] p-8 md:p-12 flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center gap-2 text-[#35332E]">
              <div className="bg-white/70 p-2 rounded-xl">
                <Users size={24} />
              </div>
              <span className="text-2xl font-bold">SyncSpace</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-[#35332E] mt-16 leading-tight">
              Great things happen when we work together.
            </h1>

            <p className="text-[#4D625C] mt-5 leading-relaxed">
              Your team's ideas, tasks and conversations,
              all in one collaborative space.
            </p>
          </div>

          <p className="text-sm text-[#4D625C] mt-10">
            Plan together. Create together. Grow together.
          </p>
        </div>

        <div className="p-8 md:p-12 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#548D87]">
            WELCOME BACK
          </p>

          <h2 className="text-3xl font-bold text-[#35332E] mt-2">
            Sign in
          </h2>

          <p className="text-[#77736B] mt-2 mb-8">
            Pick up right where your team left off.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-[#35332E]">
                Email address
              </label>
              <div className="relative mt-2">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#88847B]" size={18} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-white border border-[#E8DCCB] rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#548D87] focus:ring-2 focus:ring-[#548D87]/20"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#35332E]">
                Password
              </label>
              <div className="relative mt-2">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#88847B]" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-[#E8DCCB] rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#548D87] focus:ring-2 focus:ring-[#548D87]/20"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#548D87] hover:bg-[#43766F] disabled:opacity-60 text-white font-semibold rounded-xl py-3 flex items-center justify-center gap-2 transition"
            >
              {loading ? 'Signing in...' : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="text-center text-sm text-[#77736B] mt-7">
            New to SyncSpace?{' '}
            <Link to="/register" className="text-[#548D87] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
