"use client"

import { motion } from 'framer-motion'

interface Destination {
  name: string
  code: string
  description: string
  emoji: string
  gradient: string
}

const destinations: Destination[] = [
  {
    name: 'Dubai',
    code: 'DXB',
    description: 'Luxury shopping & desert adventures',
    emoji: '🏙️',
    gradient: 'from-orange-500 to-red-600',
  },
  {
    name: 'London',
    code: 'LHR',
    description: 'Royal heritage & modern culture',
    emoji: '🇬🇧',
    gradient: 'from-blue-600 to-indigo-600',
  },
  {
    name: 'Tokyo',
    code: 'NRT',
    description: 'Futuristic technology & tradition',
    emoji: '🗾',
    gradient: 'from-red-500 to-pink-600',
  },
  {
    name: 'Paris',
    code: 'CDG',
    description: 'Art, romance & culinary excellence',
    emoji: '🗼',
    gradient: 'from-purple-600 to-pink-600',
  },
  {
    name: 'Singapore',
    code: 'SIN',
    description: 'Tropical paradise & innovation hub',
    emoji: '🏝️',
    gradient: 'from-green-500 to-cyan-500',
  },
  {
    name: 'Sydney',
    code: 'SYD',
    description: 'Iconic landmarks & coastal beauty',
    emoji: '🦘',
    gradient: 'from-cyan-500 to-blue-500',
  },
]

export default function DestinationShowcase() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section className="container-premium section-padding-lg">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
        <h2 className="heading-section text-center mb-4">Premium Destinations</h2>
        <p className="text-center text-text-secondary max-w-2xl mx-auto">
          Explore our most popular routes with luxury travel experiences
        </p>
      </motion.div>

      <motion.div variants={containerVariants} initial="hidden" whileInView="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.map((dest, i) => (
          <motion.div key={dest.code} variants={itemVariants} className="group">
            <motion.div
              whileHover={{ y: -12, scale: 1.02 }}
              className="glass-premium p-6 rounded-2xl cursor-pointer overflow-hidden relative h-48"
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${dest.gradient} opacity-10 group-hover:opacity-20 transition`} />

              {/* Content */}
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div className="text-5xl mb-3">{dest.emoji}</div>

                <div>
                  <div className="flex items-baseline gap-3 mb-2">
                    <h3 className="text-2xl font-bold">{dest.name}</h3>
                    <span className="text-sm font-mono text-cyan-400">{dest.code}</span>
                  </div>
                  <p className="text-sm text-text-secondary">{dest.description}</p>
                </div>

                {/* Hover CTA */}
                <motion.div initial={{ opacity: 0 }} whileHover={{ opacity: 1 }} className="text-xs text-cyan-400 font-semibold mt-3">
                  Explore →
                </motion.div>
              </div>

              {/* Glow border on hover */}
              <motion.div
                className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-cyan-400/40 pointer-events-none"
                transition={{ duration: 0.3 }}
              />
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}
