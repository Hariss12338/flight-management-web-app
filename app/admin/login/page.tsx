"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { signIn, signOut } from '@/lib/auth'
import { fetchUserProfile } from '@/lib/db/users'
import { Mail, Lock, AlertCircle, ShieldCheck } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    setIsLoading(true)

    const { session, error: authError } = await signIn(email, password)

    if (authError) {
      setError(authError.message || 'Login failed. Please check your credentials.')
      setIsLoading(false)
      return
    }

    if (!session?.user?.id) {
      setError('Login succeeded, but profile was unavailable.')
      setIsLoading(false)
      return
    }

    const profile = await fetchUserProfile(session.user.id)

    if (!profile || profile.role !== 'admin') {
      await signOut()
      setError('This account is not authorized for admin access.')
      setIsLoading(false)
      return
    }

    router.push('/admin')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20 bg-slate-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="glass-premium border border-white/10 p-8 rounded-3xl shadow-xl">
          <div className="text-center mb-8">
            <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-cyan-400/10 flex items-center justify-center text-cyan-300">
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-3xl font-bold text-white">Admin Sign In</h1>
            <p className="text-text-secondary mt-2">Access the airline management console.</p>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200"
            >
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="mt-1" />
                <p className="text-sm">{error}</p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aerosuite.com"
                required
                className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="mt-2 w-full rounded-2xl bg-slate-900/80 border border-white/10 px-4 py-3 text-white outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-2xl bg-gradient-to-r from-cyan-400 to-purple-600 px-5 py-3 text-black font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign in as Admin'}
            </button>
          </form>

          <p className="text-center text-sm text-text-secondary mt-6">
            Need a normal account? <Link href="/auth/login" className="text-cyan-300 hover:text-cyan-200">User login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
