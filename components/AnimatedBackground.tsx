"use client"

import { useEffect } from 'react'
import { motion } from 'framer-motion'

export default function AnimatedBackground(){
  useEffect(()=>{
    const onMove = (e: MouseEvent) => {
      const cursor = document.getElementById('cursor-glow') as HTMLElement | null
      if(!cursor) return
      cursor.style.left = e.clientX + 'px'
      cursor.style.top = e.clientY + 'px'
      cursor.style.opacity = '1'
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  },[])

  return (
    <>
      <div className="floating-blob" style={{width:400,height:400,left:-120,top:-80, background:'radial-gradient(circle at 30% 30%, rgba(139,92,246,0.18), transparent 30%)'}} />
      <div className="floating-blob" style={{width:360,height:320,right:-100,bottom:-120, background:'radial-gradient(circle at 70% 70%, rgba(0,240,255,0.12), transparent 30%)'}} />
      <div id="cursor-glow" className="cursor-glow" />
    </>
  )
}
