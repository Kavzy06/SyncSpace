
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, LockKeyhole, Mail, UserRound, Users } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
      await register(name, email, password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.')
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
        <div className="bg-[#F5D2A9] p-8 md:p-12 flex flex-col justify-between min-h-[300px]">
          <div>
            <div className="flex items-center gap-2 text-[#35332E]">
              <div className="bg-white/70 p-2 rounded-xl">
                <Users size={24} />
              </div>
              <span className="text-2xl font-bold">SyncSpace</span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-[#35332E] mt-16 leading-tight">
              Your team's next big idea starts here.
            </h1>

            <p className="text-[#765F48] mt-5 leading-relaxed">
              Create your account and bring your projects,
              people and ideas together.
            </p>
          </div>

          <p className="text-sm text-[#765F48] mt-10">
            One space. Endless possibilities.
          </p>
        </div>

        <div className="p-8 md:p-12 flex flex-col justify-center">
          <p className="text-sm font-semibold text-[#548D87]">
            GET STARTED
          </p>

          <h2 className="text-3xl font-bold text-[#35332E] mt-2">
            Create account
          </h2>

          <p className="text-[#77736B] mt-2 mb-7">
            Let's get your workspace started.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[#35332E]">
                Full name
              </label>
              <div className="relative mt-2">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-[#88847B]" size={18} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-white border border-[#E8DCCB] rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#548D87] focus:ring-2 focus:ring-[#548D87]/20"
                />
              </div>
            </div>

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
                  minLength={8}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-white border border-[#E8DCCB] rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#548D87] focus:ring-2 focus:ring-[#548D87]/20"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-[#35332E]">
                Confirm password
              </label>
              <div className="relative mt-2">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-[#88847B]" size={18} />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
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
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="text-center text-sm text-[#77736B] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-[#548D87] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
