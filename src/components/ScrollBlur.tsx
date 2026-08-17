import { useEffect, useRef, ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
}

/**
 * Cinematic rack-focus blur: sections blur as they scroll up past the viewport.
 *
 * Behavior:
 * - Section is in view or below → fully sharp
 * - Section starts exiting top → gentle blur begins (phase 1)
 * - Section is fully above → stronger blur ramps in (phase 2)
 * - Scrolling back up reverses everything smoothly
 *
 * Device-aware: mobile gets lighter blur to keep content readable.
 * Respects prefers-reduced-motion.
 */
export default function ScrollBlur({ children, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motionQuery.matches) return

    // Device-aware intensity
    const isMobile = window.innerWidth < 640
    const isTablet = window.innerWidth >= 640 && window.innerWidth < 1024
    const MAX_BLUR = isMobile ? 2 : isTablet ? 3 : 4
    const BLUR_START_OFFSET = isMobile ? 96 : 0
    const PHASE1_END = isMobile ? 0.25 : 0.35   // fraction of section height for gentle blur
    const PHASE2_DISTANCE = isMobile ? 100 : 150  // px above full exit for full blur ramp

    let ticking = false

    const onScroll = () => {
      if (ticking) return
      ticking = true

      requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect()
        // How much of the section is above viewport top (0 = top edge at viewport top)
        const aboveTop = -rect.top
        const adjustedAboveTop = Math.max(0, aboveTop - BLUR_START_OFFSET)
        const sectionH = rect.height

        if (adjustedAboveTop <= 0) {
          // Section top is still in or below viewport — fully sharp
          el.style.filter = 'none'
          el.style.opacity = '1'
        } else if (adjustedAboveTop < sectionH * PHASE1_END) {
          // Phase 1: section is partially exited — gentle blur
          const progress = adjustedAboveTop / (sectionH * PHASE1_END)
          const blur = Math.round(progress * MAX_BLUR * 0.35)
          const opacity = 1 - progress * 0.08
          el.style.filter = blur > 0 ? `blur(${blur}px)` : 'none'
          el.style.opacity = String(Math.max(0.92, opacity))
        } else {
          // Phase 2: section is mostly/fully above — stronger blur ramp
          const phase1Blur = MAX_BLUR * 0.35
          const remaining = adjustedAboveTop - sectionH * PHASE1_END
          const progress = Math.min(1, remaining / PHASE2_DISTANCE)
          const blur = Math.round(phase1Blur + progress * (MAX_BLUR - phase1Blur))
          const opacity = 0.92 - progress * 0.22

          el.style.filter = `blur(${blur}px)`
          el.style.opacity = String(Math.max(0.7, opacity))
        }

        ticking = false
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition: 'filter 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  )
}
