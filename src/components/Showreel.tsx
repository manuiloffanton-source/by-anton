import { useReducedMotion, useNarrow } from '../responsive'
import { useRef, useEffect } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { photo, media, showreel } from '../content'
import { ScrollParallax } from './Motion'

export function Showreel() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion(),
    narrow = useNarrow()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotateX = useTransform(p, [0, 0.36, 0.78, 1], [19, 2, 0, -12])
  const rotateZ = useTransform(p, [0, 0.45, 0.95], [-3.4, 0, 1.8])
  const scale = useTransform(p, [0, 0.45, 1], [0.78, 1, 1.05])
  const aperture = useTransform(p, [0, 0.29], ['inset(0% 40% 0% 40%)', 'inset(0% 0% 0% 0%)'])
  const opacity = useTransform(p, [0, 0.2], [0, 1])
  useEffect(() => {
    const videos = Array.from(ref.current!.querySelectorAll('video'))
    const ratios = new Map<HTMLVideoElement, number>()
    function sync() {
      const priority = (v: HTMLVideoElement) => {
        const row = v.closest('.strip')
        const upper = row === ref.current?.querySelector('.strip')
        return (ratios.get(v) ?? 0) + (upper && p.get() < 0.455 ? 1 : 0)
      }
      const candidates = videos
        .filter((v) => (ratios.get(v) ?? 0) > 0.12)
        .sort((a, b) => priority(b) - priority(a))
      // During the handoff the GPU is still drawing the full particle field.
      // Lead with the static posters and admit video once the strip opens.
      const playing =
        document.hidden || reduced || p.get() < 0.34 ? [] : candidates.slice(0, narrow ? 1 : 2)
      for (const v of videos) {
        if (!playing.includes(v)) {
          v.pause()
          continue
        }
        if (!v.hasAttribute('src')) v.src = v.dataset.url!
        if (v.paused) void v.play().catch(() => {})
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(e.target as HTMLVideoElement, e.intersectionRatio)
        sync()
      },
      { threshold: [0, 0.12, 0.3, 0.55, 0.8, 1] },
    )
    videos.forEach((v) => observer.observe(v))
    const phase = (value: number) => (value < 0.34 ? 0 : value < 0.455 ? 1 : 2)
    let open = phase(p.get())
    const stop = p.on('change', (value) => {
      if (open !== phase(value)) {
        open = phase(value)
        sync()
      }
    })
    document.addEventListener('visibilitychange', sync)
    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      videos.forEach((v) => v.pause())
    }
  }, [narrow, reduced, p])
  return (
    <section ref={ref} id="showreel" aria-label="Фрагменты проектов">
      <motion.div
        className="strips"
        style={reduced ? {} : { rotateX, rotateZ, scale, clipPath: aperture, opacity }}
      >
        {showreel.map((row, i) => (
          <ScrollParallax
            key={i}
            p={p}
            className="strip"
            range={
              narrow
                ? i
                  ? ['-174vw', '-28vw']
                  : ['-9vw', '-159vw']
                : i
                  ? ['-59vw', '-7vw']
                  : ['-1vw', '-44vw']
            }
          >
            {row.map((m) => (
              <div className={'shot ' + m.kind} key={m.name}>
                {m.kind === 'film' ? (
                  <video
                    muted
                    playsInline
                    loop
                    preload="none"
                    data-url={media(m.name + '.mp4')}
                    poster={photo(m.name + '-poster')}
                    aria-label={m.alt}
                  />
                ) : (
                  <img src={photo(m.name)} alt={m.alt} loading="lazy" />
                )}
              </div>
            ))}
          </ScrollParallax>
        ))}
      </motion.div>
    </section>
  )
}
