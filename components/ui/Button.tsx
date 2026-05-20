"use client"

import { ReactNode } from 'react'
import { motion } from 'framer-motion'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  className?: string
}

const MotionButton = motion.button as any

export default function Button({ children, className = '', ...props }: ButtonProps) {
  return (
    <MotionButton
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={`px-5 py-2 rounded-full bg-gradient-to-r from-cyan-400/8 to-purple-600/8 border border-white/6 text-white backdrop-blur-md hover:brightness-105 transition ${className}`}
      {...props}
    >
      {children}
    </MotionButton>
  )
}
