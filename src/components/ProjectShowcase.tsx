import { useReducedMotion } from '../responsive'
import { useRef, type ReactNode } from 'react'
import { useScroll, useTransform, motion, type MotionValue } from 'motion/react'
import { projects, type Project } from '../content'
import { AnimatedCounter, MagneticInteraction } from './Motion'
import { Arrow } from './HeroExperience'
import { Capture } from './Showreel'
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
  const scale = useTransform(out, [0, 1], [1, 1 - (projects.length - 1 - index) * 0.03])
  const opacity = useTransform(out, [0, 1], [1, index === projects.length - 1 ? 1 : 0.55])
  const reduced = useReducedMotion()
  return (
    <>
      <div ref={marker} className="marker" />
      <motion.article className="project" style={reduced ? {} : { scale, opacity }}>
        {children(p)}
      </motion.article>
    </>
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
  const y = useTransform(p, [0, 0.93], ['12%', '0%'])
  const detailY = useTransform(p, [0, 1], ['24%', '0%'])
  return (
    <div className="projectInner" style={{ background: q.color }}>
      <div className="projectText">
        <AnimatedCounter p={p} index={index + 1} />
        <h3 lang="en">{q.title}</h3>
        <p className="category">{q.category}</p>
        <p className="description">{q.description}</p>
        {q.url && (
          <MagneticInteraction>
            <a href={q.url} target="_blank" rel="noopener noreferrer" className="textLink">
              Открыть сайт <Arrow rotate={-135} />
            </a>
          </MagneticInteraction>
        )}
      </div>
      <div className="previews">
        <motion.div className="cover" style={reduced ? {} : { y }}>
          <Capture name={q.cover} />
        </motion.div>
        <motion.div className="details" style={reduced ? {} : { y: detailY }}>
          <Capture name={q.detail} />
          {q.mobile && <Capture name={q.mobile} className="portrait" />}
        </motion.div>
      </div>
    </div>
  )
}
export function ProjectShowcase() {
  return (
    <div className="stack">
      {projects.map((q, index) => (
        <StickyProject key={q.title} index={index}>
          {(p) => <ProjectLayout project={q} index={index} p={p} />}
        </StickyProject>
      ))}
    </div>
  )
}
