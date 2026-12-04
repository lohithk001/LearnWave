'use client'

import React from 'react'
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion'
import authIllustration from '@/frontend/users/assets/auth-illustration.jpg'

export function AuthIllustration() {
  const shouldReduceMotion = useReducedMotion()
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 })
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 })

  const translateX = useTransform(smoothX, [-0.5, 0.5], [-10, 10])
  const translateY = useTransform(smoothY, [-0.5, 0.5], [-10, 10])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex-1 flex items-center justify-center overflow-hidden select-none px-4 py-6"
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { x: translateX, y: translateY }}
        animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        className="w-full max-w-[380px] flex items-center justify-center"
      >
        <img
          src={authIllustration.src}
          alt="3D illustration of LearnWave study workspace"
          className="w-full h-auto object-contain rounded-2xl mix-blend-multiply"
        />
      </motion.div>
    </div>
  )
}
