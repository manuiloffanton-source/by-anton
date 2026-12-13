import { useEffect, useRef } from 'react'
// Static, low-cost ink study used for the closing chapter and no-WebGL fallback.
export function Grains({ loop = false }: { loop?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext('2d')
    if (!ctx) return
    const ro = new ResizeObserver(() => {
      const w = (c.width = Math.round(c.clientWidth * devicePixelRatio)),
        h = (c.height = Math.round(c.clientHeight * devicePixelRatio))
      let seed = 9871
      const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      ctx.fillStyle = '#deddf8'
      for (let i = 0; i < 38000; i++) {
        const a = rand() * 6.283,
          b = rand() * 6.283
        const j = 0.02 * (rand() - 0.5) + 0.12 * rand() ** 14
        const r = 0.33 + 0.041 * Math.cos(3 * a) + (0.1 + 0.052 * Math.sin(3 * a)) * Math.cos(b) + j
        const x = loop ? 0.5 + r * Math.cos(a) : a / 6.283
        const y = loop
          ? 0.5 + r * Math.sin(a)
          : 0.47 + 0.21 * Math.cos(5 * x + b * 0.32) + 0.15 * Math.sin(8 * x + b * 0.15) + j
        ctx.globalAlpha = 0.05 + 0.74 * rand() ** 3
        const size = devicePixelRatio * (0.32 + 0.91 * rand())
        ctx.fillRect(x * w, y * h, size, size)
      }
    })
    ro.observe(c)
    return () => ro.disconnect()
  }, [loop])
  return <canvas aria-hidden ref={ref} className={loop ? 'fallback' : 'grains'} />
}
