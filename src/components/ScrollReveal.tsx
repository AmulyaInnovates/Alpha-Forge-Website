import { useEffect, useRef, ReactNode } from 'react'

type RevealVariant = 'up' | 'scale' | 'left' | 'right'

interface Props {
  children: ReactNode
  className?: string
  delay?: number
  variant?: RevealVariant
  threshold?: number
}

const variantClasses: Record<RevealVariant, string> = {
  up: 'reveal',
  scale: 'reveal-scale',
  left: 'reveal-left',
  right: 'reveal-right',
}

export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  variant = 'up',
  threshold = 0.1,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Reduce delay on mobile for snappier feel
    const isMobile = window.innerWidth < 640
    const adjustedDelay = isMobile ? delay * 0.5 : delay

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('visible')
          observer.unobserve(el)
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, delay])

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640
  const adjustedDelay = isMobile ? delay * 0.5 : delay

  return (
    <div
      ref={ref}
      className={`${variantClasses[variant]} ${className}`}
      style={{ transitionDelay: `${adjustedDelay}s` }}
    >
      {children}
    </div>
  )
}
