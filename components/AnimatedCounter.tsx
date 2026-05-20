"use client"

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface AnimatedCounterProps {
  end: number
  duration?: number
  prefix?: string
  suffix?: string
  decimals?: number
}

export default function AnimatedCounter({ end, duration = 2, prefix = '', suffix = '', decimals = 0 }: AnimatedCounterProps) {
  const [count, setCount] = useState(0)
  const countRef = useRef(0)
  const hasStarted = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !hasStarted.current) {
        hasStarted.current = true
        const increment = end / (duration * 60)
        
        const interval = setInterval(() => {
          countRef.current += increment
          if (countRef.current >= end) {
            setCount(end)
            clearInterval(interval)
          } else {
            setCount(Math.floor(countRef.current * Math.pow(10, decimals)) / Math.pow(10, decimals))
          }
        }, 1000 / 60)

        return () => clearInterval(interval)
      }
    }, { threshold: 0.1 })

    const element = document.getElementById('counter-trigger')
    if (element) observer.observe(element)
    return () => observer.disconnect()
  }, [end, duration, decimals])

  return (
    <motion.div id="counter-trigger" initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
      <div className="text-4xl md:text-5xl font-bold">
        {prefix}{count.toLocaleString()}{suffix}
      </div>
    </motion.div>
  )
}
