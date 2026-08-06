import { useMemo } from 'react'

export default function Particles({ count = 35 }: { count?: number }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: 2 + Math.random() * 3,
      duration: 7 + Math.random() * 8,
      delay: Math.random() * 12,
      opacity: 0.3 + Math.random() * 0.5,
    }))
  }, [count])

  return (
    <>
      {/* Static glow fallback */}
      <div className="particle-fallback ember-glow" />

      {/* Animated particles */}
      <div className="particle-container">
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{
              left: p.left,
              bottom: '-10px',
              width: `${p.size}px`,
              height: `${p.size}px`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              opacity: p.opacity,
            }}
          />
        ))}
      </div>
    </>
  )
}
