"use client"

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, User, LogOut, BarChart3, ShieldCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/context/AuthContext'

export default function Header(){
  const [open, setOpen] = useState(false)
  const { user, isAuthenticated, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    setOpen(false)
  }

  return (
    <header className="fixed top-4 left-4 right-4 z-50 pointer-events-auto">
      <div className="glass flex items-center justify-between px-6 py-3 backdrop-blur-md shadow-lg">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-cyan-400 flex items-center justify-center text-white font-bold shadow-md">AS</div>
          <div className="hidden md:block">
            <div className="text-white font-semibold">AeroSuite</div>
            <div className="text-xs text-slate-300">Luxury Travel</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-slate-300">
          <Link href="/#home" className="hover:text-white transition">Home</Link>
          <Link href="/#flights" className="hover:text-white transition">Flights</Link>
          <Link href="/#destinations" className="hover:text-white transition">Destinations</Link>
          <Link href="/admin/login" className="hover:text-white transition flex items-center gap-2"><ShieldCheck size={16} />Admin</Link>
          {isAuthenticated && <Link href="/dashboard" className="hover:text-white transition flex items-center gap-2"><BarChart3 size={16} />Dashboard</Link>}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="hidden md:inline text-sm text-slate-300">{user?.email}</span>
              <button onClick={handleSignOut} className="hidden md:inline-flex px-4 py-2 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 hover:border-red-500/50 transition">
                <LogOut size={16} className="mr-2" /> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hidden md:inline-flex px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400/10 to-purple-600/8 border border-transparent hover:from-cyan-400/20 hover:to-purple-600/14 text-white transition">
                <User className="mr-2" size={16} /> Sign In
              </Link>
            </>
          )}

          <button onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-md bg-white/5">
            {open ? <X size={18} color="#fff" /> : <Menu size={18} color="#fff" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{opacity:0, y:-8}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-8}} className="mt-2 md:hidden glass p-4">
            <div className="flex flex-col gap-3">
              <Link href="/#home" onClick={() => setOpen(false)} className="text-white">Home</Link>
              <Link href="/#flights" onClick={() => setOpen(false)} className="text-white">Flights</Link>
              <Link href="/#destinations" onClick={() => setOpen(false)} className="text-white">Destinations</Link>
              {isAuthenticated && <Link href="/dashboard" onClick={() => setOpen(false)} className="text-white">Dashboard</Link>}
              <div className="border-t border-white/10 pt-3 mt-3">
                {isAuthenticated ? (
                  <>
                    <p className="text-sm text-slate-400 mb-3">{user?.email}</p>
                    <button onClick={handleSignOut} className="w-full px-4 py-2 rounded-full bg-red-500/10 border border-red-500/30 text-red-400">Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link href="/auth/login" onClick={() => setOpen(false)} className="block w-full px-4 py-2 rounded-full bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-semibold text-center">Sign In</Link>
                    <Link href="/admin/login" onClick={() => setOpen(false)} className="block w-full px-4 py-2 rounded-full bg-slate-900/80 border border-white/10 text-white font-semibold text-center">Admin Login</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

