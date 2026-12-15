import { useReducedMotion } from '../responsive'
import { useRef, useEffect, useState, type ReactNode } from 'react'
import { useScroll, useTransform, motion, type MotionValue, AnimatePresence } from 'motion/react'
import { projects, media, photo, type Project } from '../content'
import { AnimatedCounter, MagneticInteraction, number } from './Motion'
import { Arrow } from './HeroExperience'

function StickyProject({
  index,
  children,
}: {
  index: number
  children: (p: MotionValue<number>) => ReactNode
}) {
  const marker = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: marker, offset: ['start end', 'start start'] })
  const { scrollYProgress: out } = useScroll({ target: marker, offset: ['start start', 'start -100vh'] })
  const last = index === projects.length - 1
  const scale = useTransform(out, [0, 1], [1, 1 - Math.min(4, projects.length - 1 - index) * 0.024])
  const opacity = useTransform(out, [0, 0.85, 1], [1, last ? 1 : 0.52, last ? 1 : 0])
  const y = useTransform(out, [0, 1], ['0%', last ? '0%' : '-9%'])
  const reduced = useReducedMotion()
  return (
    <>
      <div ref={marker} className="marker" />
      <motion.article
        className="project"
        onFocus={(e) => {
          if (!e.target.matches(':focus-visible') || !marker.current) return
          const top = marker.current.getBoundingClientRect().top
          if (top < -40 || top > innerHeight * 0.55)
            marker.current.scrollIntoView({ block: 'start', behavior: 'instant' })
        }}
        style={reduced ? {} : { scale, opacity, y }}
      >
        {children(p)}
      </motion.article>
    </>
  )
}

function Gallery({ q, p }: { q: Project; p: MotionValue<number> }) {
  const [active, setActive] = useState(0)
  const reduced = useReducedMotion()
  const y = useTransform(p, [0.05, 0.94], ['14%', '0%'])
  const scale = useTransform(p, [0, 1], [1.14, 1])
  const mobileY = useTransform(p, [0.25, 1], ['44%', '0%'])
  const [file, label] = q.frames[active]
  return (
    <motion.div className="previews" style={reduced ? {} : { y }}>
      <div className="screenFrame">
        <motion.div className="display" style={reduced ? {} : { scale }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={file}
              initial={{ opacity: 0, x: reduced ? 0 : 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduced ? 0 : 0.42 }}
              src={photo(q.id + '-' + file)}
              alt={q.title + ' — ' + label}
              loading={active ? 'eager' : 'lazy'}
            />
          </AnimatePresence>
          {!active && !reduced && (
            <video muted playsInline loop preload="none" aria-hidden="true"
              data-url={media(q.id + '.mp4')} poster={photo(q.id + '-poster')} />
          )}
        </motion.div>
        <motion.div
          className="phone"
          style={reduced ? {} : { y: mobileY }}
          animate={{ opacity: active ? 0 : 1, scale: active ? 0.88 : 1 }}
          aria-hidden={active !== 0}
        >
          <img src={photo(q.id + '-mobile')} alt={q.title + ' на смартфоне'} loading="lazy" />
        </motion.div>
      </div>
      <div className="galleryNav" role="group" aria-label={'Экраны ' + q.title}>
        {q.frames.map(([key, title], i) => (
          <button
            type="button"
            key={key}
            aria-pressed={i === active}
            aria-label={title}
            onClick={() => setActive(i)}
          >
            <span>{number(i + 1)}</span>
          </button>
        ))}
        <span aria-live="polite">{label}</span>
      </div>
    </motion.div>
  )
}
function ProjectLayout({
  project: q,
  index,
  p,
}: {
  project: Project
  index: number
  p: MotionValue<number>
}) {
  const reduced = useReducedMotion()
  const y = useTransform(p, [0, 0.8], ['66%', '0%'])
  const bgScale = useTransform(p, [0, 1], [1.38, 1.05])
  return (
    <div className={'projectInner ' + q.id + (q.light ? ' pale' : '')} style={{ backgroundColor: q.color }}>
      <motion.div className="atmosphere" aria-hidden style={reduced ? {} : { scale: bgScale }}>
        <img src={photo(q.id + '-' + q.atmosphere)} loading="lazy" alt="" />
      </motion.div>
      <div className="projectHeading">
        <div className="caseMeta">
          <AnimatedCounter p={p} index={index + 1} />
          <p lang="en">{q.category}</p>
        </div>
        <div className="titleClip">
          <motion.h3 style={reduced ? {} : { y }} lang={q.id === 'tish' ? 'ru' : 'en'}>
            {q.title}
          </motion.h3>
        </div>
      </div>
      <Gallery q={q} p={p} />
      <div className="projectText">
        <p className="description">{q.description}</p>
        {q.url && (
          <MagneticInteraction>
            <a
              href={q.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={'Открыть сайт ' + q.title}
              className="textLink"
            >
              Открыть сайт <Arrow rotate={-135} />
            </a>
          </MagneticInteraction>
        )}
      </div>
    </div>
  )
}
export function ProjectShowcase() {
  const stack = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const root = stack.current!
    const markers = Array.from(root.querySelectorAll('.marker'))
    let current: HTMLVideoElement | null = null
    function sync() {
      let next: HTMLVideoElement | null = null
      if (!document.hidden && root.getBoundingClientRect().bottom > innerHeight * .35) {
        for (const marker of markers) {
          if (marker.getBoundingClientRect().top > innerHeight * .45) break
          next = marker.nextElementSibling!.querySelector('video')
        }
        const rect = next?.getBoundingClientRect()
        if (rect && (rect.top >= innerHeight || rect.bottom <= 0)) next = null
      }
      if (current === next) return
      current?.pause()
      current = next
      if (next) {
        if (!next.hasAttribute('src')) next.src = next.dataset.url!
        void next.play().catch(() => {})
      }
    }
    const observer = new MutationObserver(sync)
    observer.observe(root, {childList:true, subtree:true})
    window.addEventListener('scroll', sync, {passive:true})
    window.addEventListener('resize', sync)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      document.removeEventListener('visibilitychange', sync)
      current?.pause()
    }
  }, [])
  return (
    <div className="stack" ref={stack}>
      {projects.map((q, index) => (
        <StickyProject key={q.id} index={index}>
          {(p) => <ProjectLayout project={q} index={index} p={p} />}
        </StickyProject>
      ))}
    </div>
  )
}
