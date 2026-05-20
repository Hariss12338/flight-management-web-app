"use client"

import { motion } from 'framer-motion'

interface CityPin {
  name: string
  x: number
  y: number
  delay: number
}

export default function GlowingWorldMap() {
  const cities: CityPin[] = [
    { name: 'Dubai', x: 55, y: 45, delay: 0 },
    { name: 'London', x: 48, y: 35, delay: 0.2 },
    { name: 'Singapore', x: 68, y: 55, delay: 0.4 },
    { name: 'New York', x: 25, y: 35, delay: 0.1 },
    { name: 'Tokyo', x: 80, y: 32, delay: 0.3 },
    { name: 'Sydney', x: 85, y: 72, delay: 0.5 },
  ]

  return (
    <div className="relative w-full bg-gradient-to-b from-slate-950 to-slate-900 rounded-2xl p-8 overflow-hidden">
      {/* Animated background */}
      <motion.div
        className="absolute inset-0 opacity-20"
        animate={{
          backgroundPosition: ['0% 0%', '100% 100%'],
        }}
        transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse' }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-600 opacity-10" />
      </motion.div>

      {/* Map SVG */}
      <svg viewBox="0 0 100 80" className="w-full h-64 relative z-10">
        <defs>
          <filter id="cityGlow">
            <feGaussianBlur stdDeviation="1" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Simple world map outline (simplified) */}
        <g opacity="0.3" stroke="rgba(0,240,255,0.2)" strokeWidth="0.2" fill="none">
          {/* Simplified continents */}
          <path d="M 5 20 L 15 15 L 20 25 L 15 30 Z" /> {/* North America */}
          <path d="M 30 15 L 50 10 L 55 30 L 40 35 Z" /> {/* Europe */}
          <path d="M 50 40 L 70 35 L 75 60 L 60 65 Z" /> {/* Asia */}
          <path d="M 15 50 L 30 48 L 32 65 L 18 60 Z" /> {/* Africa */}
          <path d="M 70 65 L 85 62 L 88 75 L 75 78 Z" /> {/* Australia */}
        </g>

        {/* Animated city pins */}
        {cities.map((city, i) => (
          <g key={city.name}>
            {/* Glow ring */}
            <motion.circle
              cx={city.x}
              cy={city.y}
              r="1.5"
              fill="none"
              stroke="rgba(0,240,255,0.5)"
              strokeWidth="0.2"
              animate={{ r: [1.5, 3, 1.5] }}
              transition={{ duration: 2, repeat: Infinity, delay: city.delay }}
            />

            {/* City dot */}
            <motion.circle
              cx={city.x}
              cy={city.y}
              r="0.6"
              fill="url(#cityGradient)"
              filter="url(#cityGlow)"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: city.delay }}
            />
          </g>
        ))}

        <defs>
          <radialGradient id="cityGradient">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </radialGradient>
        </defs>
      </svg>

      {/* City legend */}
      <motion.div className="mt-6 grid grid-cols-2 md:grid-cols-6 gap-3 relative z-10">
        {cities.map((city, i) => (
          <motion.div
            key={city.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
            className="text-center text-xs text-slate-300 hover:text-cyan-300 transition"
          >
            {city.name}
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}
