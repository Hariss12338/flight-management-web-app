"use client"

import Button from './ui/Button'
import { motion } from 'framer-motion'
import AirplaneAnimation from './AirplaneAnimation'
import AnimatedCounter from './AnimatedCounter'

export default function Hero(){
  const stats = [
    { value: 120, suffix: '+', label: 'Airlines' },
    { value: 3000, suffix: '+', label: 'Routes' },
    { value: 10, suffix: 'M+', label: 'Travelers' },
  ]

  return (
    <section id="home" className="relative pt-32 pb-20 overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute -left-40 top-20 w-96 h-96 bg-gradient-to-br from-purple-600 to-transparent rounded-full blur-3xl opacity-20 animate-pulse" />
      <div className="absolute -right-40 top-1/3 w-96 h-96 bg-gradient-to-bl from-cyan-400 to-transparent rounded-full blur-3xl opacity-15 animate-pulse" />

      <div className="container-premium relative z-10">
        <motion.div initial={{opacity:0, y:30}} animate={{opacity:1, y:0}} transition={{duration:0.8}} className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
          {/* Left content */}
          <div>
            <motion.h1 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.1}} className="heading-hero leading-tight mb-6">
              Experience The Future Of Air Travel
            </motion.h1>

            <motion.p initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.2}} className="text-xl text-text-secondary leading-relaxed mb-8 max-w-xl">
              Book flights, manage journeys, and travel smarter with AeroSuite. Luxury aviation, reimagined.
            </motion.p>

            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.3}} className="flex flex-wrap gap-4 mb-12">
              <Button className="bg-gradient-to-r from-cyan-400 to-purple-600 text-black font-bold px-8 py-3 text-lg">Book Flight Now</Button>
              <Button className="bg-white/6 border border-white/20 px-8 py-3 text-lg hover:border-cyan-400/50">Explore Routes</Button>
            </motion.div>

            {/* Stats */}
            <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.4}} className="grid grid-cols-3 gap-6">
              {stats.map((stat, i) => (
                <motion.div key={i} initial={{opacity:0, scale:0.8}} whileInView={{opacity:1, scale:1}} transition={{delay:0.5+i*0.1}}>
                  <div className="glass-dark p-4 rounded-xl text-center neon-border">
                    <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    <div className="text-xs text-text-secondary mt-2">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right animation */}
          <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} transition={{delay:0.3, duration:0.8}}>
            <AirplaneAnimation />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
