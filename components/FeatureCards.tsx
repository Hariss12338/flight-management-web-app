"use client"

import { motion } from 'framer-motion'

const features = [
  { title: 'Smart Booking', desc: 'Find best routes and fares', icon: '✈️' },
  { title: 'Real-time Tracking', desc: 'Live flight status', icon: '🛰️' },
  { title: 'Secure Payments', desc: 'PCI compliant', icon: '🔒' },
  { title: 'AI Recommendations', desc: 'Personalized trips', icon: '🤖' },
  { title: 'Luxury Experience', desc: 'Premium services', icon: '🌟' },
  { title: 'Fast Check-in', desc: 'Skip lines', icon: '⚡' },
]

export default function FeatureCards(){
  return (
    <section className="max-w-7xl mx-auto px-6 mt-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div key={f.title} whileHover={{y:-6}} className="glass p-6 neon-border card-animate">
            <div className="text-3xl">{f.icon}</div>
            <div className="mt-3 font-semibold text-lg">{f.title}</div>
            <div className="text-sm text-slate-300 mt-1">{f.desc}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
