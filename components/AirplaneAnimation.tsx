"use client"

import { motion } from 'framer-motion'

export default function AirplaneAnimation() {
  return (
    <div className="relative w-full h-96 flex items-center justify-center">
      <svg viewBox="0 0 800 400" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse" opacity="0.1">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(0,240,255,0.3)" strokeWidth="0.5" />
          </pattern>
          
          {/* Glowing effect */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Animation gradient */}
          <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(0,240,255,0.2)" />
            <stop offset="50%" stopColor="rgba(0,240,255,0.6)" />
            <stop offset="100%" stopColor="rgba(139,92,246,0.2)" />
          </linearGradient>
        </defs>

        {/* Grid */}
        <rect width="800" height="400" fill="url(#grid)" />

        {/* Curved flight paths */}
        <motion.path
          d="M 50 200 Q 200 50 400 150 T 750 200"
          stroke="url(#pathGradient)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="500"
          initial={{ strokeDashoffset: 500 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 3, ease: "easeInOut" }}
          opacity="0.8"
        />

        {/* Secondary path */}
        <motion.path
          d="M 50 300 Q 250 100 400 250 T 750 150"
          stroke="url(#pathGradient)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="500"
          initial={{ strokeDashoffset: 500 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 4, ease: "easeInOut", delay: 0.5 }}
          opacity="0.6"
        />

        {/* Animated airplane 1 */}
        <motion.g
          animate={{ x: 700, y: 50 }}
          transition={{ duration: 5, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
        >
          <g filter="url(#glow)">
            <path d="M 0 0 L -15 8 L -8 0 L -15 -8 Z" fill="#00f0ff" opacity="0.9" />
            <circle cx="-8" cy="0" r="4" fill="#fff" opacity="0.8" />
          </g>
        </motion.g>

        {/* Animated airplane 2 */}
        <motion.g
          animate={{ x: 700, y: 200 }}
          transition={{ duration: 6, ease: "easeInOut", repeat: Infinity, repeatType: "reverse", delay: 1 }}
        >
          <g filter="url(#glow)">
            <path d="M 0 0 L -15 8 L -8 0 L -15 -8 Z" fill="#8b5cf6" opacity="0.8" />
            <circle cx="-8" cy="0" r="4" fill="#fff" opacity="0.7" />
          </g>
        </motion.g>

        {/* Glowing waypoints */}
        {[
          { x: 100, y: 200 },
          { x: 400, y: 150 },
          { x: 700, y: 200 },
        ].map((point, i) => (
          <motion.circle
            key={i}
            cx={point.x}
            cy={point.y}
            r="6"
            fill="rgba(0,240,255,0.3)"
            animate={{ r: [6, 12, 6] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
          />
        ))}
      </svg>
    </div>
  )
}
