import { useEffect, useRef } from 'react'
// Print a single particle study at display resolution only when the chapter is near.
export function Grains({ loop = false }: { loop?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext('2d')
    if (!ctx) return
    function paint() {
      if (!ctx) return
      const size = c.clientWidth
      if (!size) return
      const d = devicePixelRatio
      c.width = c.height = Math.round(size * d)
      ctx.scale(d, d)
      let seed = 9871
      const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      const { sin, cos, PI } = Math
      ctx.fillStyle = '#deddf8'
      for (let i = 0; i < 96500; i++) {
        const a = rand() * 2 * PI,
          b = (2 * PI * (Math.floor(rand() * 132) + rand() * 0.32)) / 132 + 1.5 * a
        const turn = 1.5 * a + 0.6 * sin(2 * a) - 0.62
        const tube = 0.128 * cos(b) * (1 + 0.23 * sin(4 * b - 3 * a))
        const depth = 0.076 * sin(b)
        const halo = rand() ** 14
        const r =
          0.334 +
          0.047 * cos(3 * a + 0.65) +
          tube * cos(turn) -
          depth * sin(turn) +
          halo * (rand() - 0.5) * 0.136
        const z = sin(2 * a + 0.6) * 0.116 + tube * sin(turn) + depth * cos(turn)
        const x = 0.5 + r * cos(a),
          y = 0.5 + r * sin(a) + 0.21 * z
        ctx.globalAlpha = Math.min(
          0.94,
          (0.28 + 0.7 * rand()) * (0.68 + 1.7 * z) * (0.25 + 0.75 * cos(b + turn) ** 2),
        )
        const grain = (0.47 + rand() ** 3 * 1.25) * Math.max(0.92, size / 850)
        ctx.fillRect(x * size, y * size, grain, grain)
      }
    }
    const ro = new ResizeObserver(paint)
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) ro.observe(c)
        else ro.disconnect()
      },
      { rootMargin: '45% 0px' },
    )
    io.observe(c)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])
  return <canvas aria-hidden ref={ref} className={loop ? 'fallback' : 'grains'} />
}
