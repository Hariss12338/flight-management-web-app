"use client"

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'

interface Testimonial {
  name: string
  role: string
  content: string
  rating: number
  avatar: string
}

const testimonials: Testimonial[] = [
  {
    name: 'Sarah Anderson',
    role: 'Business Executive',
    content: 'AeroSuite transformed how I book flights. The experience feels like luxury every step of the way. Their customer service is unmatched.',
    rating: 5,
    avatar: '👩‍💼',
  },
  {
    name: 'James Mitchell',
    role: 'Frequent Traveler',
    content: 'The interface is stunning and intuitive. I found the best deals in seconds. This is the future of airline booking.',
    rating: 5,
    avatar: '👨‍✈️',
  },
  {
    name: 'Emma Richardson',
    role: 'Travel Enthusiast',
    content: 'Every time I travel, AeroSuite makes it special. The attention to detail and premium experience is incredible.',
    rating: 5,
    avatar: '👩‍🦰',
  },
  {
    name: 'Michael Chen',
    role: 'Corporate Traveler',
    content: 'Finally, a booking platform that understands luxury travel. Seamless, elegant, and incredibly efficient.',
    rating: 5,
    avatar: '👨‍💼',
  },
]

export default function LuxuryTestimonials() {
  const [current, setCurrent] = useState(0)

  const next = () => setCurrent((current + 1) % testimonials.length)
  const prev = () => setCurrent((current - 1 + testimonials.length) % testimonials.length)

  return (
    <section className="container-premium section-padding-lg">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <h2 className="heading-section text-center mb-4">Loved by Elite Travelers</h2>
        <p className="text-center text-text-secondary max-w-2xl mx-auto mb-12">
          Join thousands of satisfied travelers who've discovered the premium AeroSuite experience
        </p>
      </motion.div>

      <div className="relative max-w-3xl mx-auto">
        {/* Testimonial carousel */}
        <div className="glass-premium p-8 md:p-12 rounded-2xl min-h-80 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-center"
            >
              {/* Rating */}
              <div className="flex gap-1 justify-center mb-4">
                {[...Array(testimonials[current].rating)].map((_, i) => (
                  <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }}>
                    <Star size={20} fill="#ffd700" stroke="#ffd700" />
                  </motion.div>
                ))}
              </div>

              {/* Quote */}
              <p className="text-2xl font-light leading-relaxed mb-6 text-text-primary">
                "{testimonials[current].content}"
              </p>

              {/* Author */}
              <div className="flex items-center justify-center gap-3">
                <div className="text-4xl">{testimonials[current].avatar}</div>
                <div className="text-left">
                  <p className="font-semibold text-white">{testimonials[current].name}</p>
                  <p className="text-sm text-text-secondary">{testimonials[current].role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center mt-8">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={prev}
            className="glass p-3 rounded-full hover:bg-white/10 transition"
          >
            <ChevronLeft size={24} className="text-cyan-400" />
          </motion.button>

          {/* Dots */}
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <motion.button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-2 rounded-full transition ${i === current ? 'bg-cyan-400 w-8' : 'bg-white/20 w-2'}`}
                whileHover={{ scale: 1.2 }}
              />
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={next}
            className="glass p-3 rounded-full hover:bg-white/10 transition"
          >
            <ChevronRight size={24} className="text-cyan-400" />
          </motion.button>
        </div>
      </div>
    </section>
  )
}
