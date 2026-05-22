"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { AlertCircle, RotateCcw, Home, Terminal } from 'lucide-react'

export default function GlobalError({ error, reset }: { error: Error; reset?: () => void }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    console.error('Diagnostic error caught by boundary:', error)
  }, [error])

  if (!mounted) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0e1a] px-4 py-12 relative overflow-hidden">
      
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-500/[0.02] rounded-full blur-3xl pointer-events-none" />

      <motion.main
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-premium p-8 rounded-3xl max-w-xl w-full border border-red-500/20 relative z-10 space-y-6"
      >
        {/* Header indicator */}
        <div className="flex items-center justify-between border-b border-white/5 pb-4 select-none">
          <div className="flex items-center gap-2 text-red-400 font-syne font-bold text-sm">
            <AlertCircle size={18} className="animate-pulse" />
            <span>SYSTEM CONFLICT DIAGNOSTIC</span>
          </div>
          <span className="text-[8px] font-mono text-white/30 uppercase tracking-widest">Core: Boundary-Active</span>
        </div>

        {/* Error notice */}
        <div className="space-y-2 select-none">
          <h1 className="text-xl md:text-2xl font-black text-white font-syne">Anomalous State Detected</h1>
          <p className="text-xs text-text-secondary leading-relaxed">
            A software transaction conflict occurred during real-time synchronization. The local execution console logged the following parameters:
          </p>
        </div>

        {/* Diagnostic logs */}
        <div className="bg-slate-950/70 border border-white/10 rounded-xl p-4 font-mono text-[11px] text-red-300 relative overflow-hidden">
          <div className="absolute top-2 right-3 text-[8px] text-white/20 select-none flex items-center gap-1">
            <Terminal size={10} /> console.log
          </div>
          <p className="font-bold text-red-400 select-none mb-1">Error trace:</p>
          <pre className="overflow-x-auto whitespace-pre-wrap select-all font-mono">
            {error?.message || 'Unknown state execution boundary violation.'}
          </pre>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          {reset && (
            <motion.button
              onClick={() => reset()}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="py-3 rounded-xl border border-white/10 hover:border-cyan-400/30 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
            >
              <RotateCcw size={14} className="text-cyan-400" />
              <span>Retry Session</span>
            </motion.button>
          )}
          
          <Link href="/" passHref className={!reset ? 'col-span-2' : ''}>
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 0 15px rgba(0,240,255,0.15)' }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3 bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest rounded-xl flex items-center justify-center gap-2"
            >
              <Home size={14} />
              <span>Return Home</span>
            </motion.button>
          </Link>
        </div>

      </motion.main>
    </div>
  )
}
