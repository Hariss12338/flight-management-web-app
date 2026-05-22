"use client"

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowLeft, HelpCircle, Navigation } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="min-h-[85vh] flex items-center justify-center px-4 relative overflow-hidden select-none">
      
      {/* Radar sweep ambient background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-400/[0.01] rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-premium p-8 md:p-12 rounded-3xl max-w-lg w-full text-center border border-white/10 relative z-10 flex flex-col items-center space-y-6"
      >
        
        {/* RADAR INTERACTIVE SWEET SPOT */}
        <div className="relative w-48 h-48 rounded-full border border-cyan-400/20 bg-slate-950/80 flex items-center justify-center overflow-hidden">
          
          {/* Inner rings */}
          <div className="absolute w-36 h-36 rounded-full border border-cyan-400/10 border-dashed" />
          <div className="absolute w-20 h-20 rounded-full border border-cyan-400/15" />
          <div className="absolute w-6 h-6 rounded-full border border-cyan-400/30 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          </div>
          
          {/* Radar axis lines */}
          <div className="absolute w-full h-px bg-cyan-400/10" />
          <div className="absolute h-full w-px bg-cyan-400/10" />
          
          {/* Rotating Radar Sweep Line */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            style={{ originX: 0.5, originY: 0.5 }}
            className="absolute inset-0 pointer-events-none"
          >
            <div className="absolute left-1/2 top-0 right-0 bottom-1/2 bg-gradient-to-tr from-cyan-400/30 to-transparent origin-bottom-left w-1/2 h-1/2 transform -skew-x-[45deg]" />
            <div className="absolute left-1/2 top-0 w-px h-1/2 bg-cyan-400 shadow-[0_0_8px_rgba(0,240,255,0.8)]" />
          </motion.div>

          {/* Random Blinking Flight Blips */}
          <div className="absolute top-[30px] left-[50px] w-2.5 h-2.5 bg-purple-400 rounded-full shadow-[0_0_8px_rgba(139,92,246,0.8)] animate-pulse" />
          <div className="absolute bottom-[55px] right-[40px] w-2 h-2 bg-pink-400 rounded-full shadow-[0_0_8px_rgba(255,110,199,0.8)] animate-pulse [animation-delay:1.5s]" />
          <div className="absolute top-[80px] right-[60px] w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(0,240,255,0.8)] animate-pulse [animation-delay:2.8s]" />

          {/* Sweep numbers */}
          <span className="absolute bottom-2 left-4 text-[7px] font-mono text-cyan-400/30">AZIMUTH: 304°</span>
          <span className="absolute top-2 right-4 text-[7px] font-mono text-cyan-400/30">SCAN: ACTIVE</span>
        </div>

        {/* 404 Title */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">
            ERROR LOG 404: FLIGHT PATH LOST
          </span>
          <h2 className="text-2xl md:text-3xl font-black font-syne text-white pt-2 leading-tight">
            Target Destination Unknown
          </h2>
          <p className="text-xs text-text-secondary max-w-sm mx-auto leading-relaxed">
            The flight path you entered has deviated into unmapped celestial domains. Our radar sweeps detect no record of this directory.
          </p>
        </div>

        {/* Action Button */}
        <div className="w-full pt-2">
          <Link href="/" passHref>
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: '0 0 15px rgba(0,240,255,0.2)' }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-black text-xs uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2"
            >
              <Navigation size={14} className="rotate-45" />
              <span>Re-route to Terminal Hub</span>
            </motion.button>
          </Link>
        </div>

      </motion.div>
    </main>
  )
}
