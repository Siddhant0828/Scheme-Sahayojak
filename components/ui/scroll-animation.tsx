"use client"

import { ReactNode } from 'react'
import { useScrollAnimation } from '@/hooks/use-scroll-animation'

interface ScrollAnimationProps {
  children: ReactNode
  className?: string
  animation?: 
    | 'reveal' 
    | 'reveal-left' 
    | 'reveal-right' 
    | 'reveal-up' 
    | 'reveal-scale' 
    | 'reveal-rotate'
    | 'stagger'
    | 'fade-in'
    | 'slide-in-bottom'
    | 'slide-in-top'
    | 'bounce'
    | 'flip'
    | 'zoom'
    | 'glow'
  delay?: number
  threshold?: number
  rootMargin?: string
  triggerOnce?: boolean
}

export function ScrollAnimation({
  children,
  className = '',
  animation = 'reveal',
  delay = 0,
  threshold = 0.1,
  rootMargin = '0px 0px -50px 0px',
  triggerOnce = true
}: ScrollAnimationProps) {
  const { elementRef, isVisible } = useScrollAnimation({
    threshold,
    rootMargin,
    triggerOnce
  })

  const animationClass = `scroll-${animation}`
  const revealedClass = isVisible ? 'revealed' : ''

  return (
    <div
      ref={elementRef}
      className={`${animationClass} ${revealedClass} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
} 