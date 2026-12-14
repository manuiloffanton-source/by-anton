import { useRef } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { AnimatedCounter, ScrollReveal, SectionTransition } from './Motion'
import { services } from '../content'
import { useReducedMotion } from '../responsive'

// Five projections of a ruled surface. Hover shifts the fold along the row.
function Study({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 170 100" fill="none" stroke="currentColor" strokeWidth=".8" aria-hidden>
      {Array.from({ length: 21 }, (_, i) => {
        const t = i / 20
        const shapes = [
          'M 6 ' +
            (14 + t * 72) +
            ' C 56 ' +
            (90 - t * 79) +
            ' 111 ' +
            (14 + t * 72) +
            ' 164 ' +
            (86 - t * 72),
          'M ' + (8 + t * 78) + ' 87 L ' + (82 + 55 * t) + ' 11 L ' + (74 + t * 88) + ' 87',
          'M 4 52 C 52 ' + (-87 + t * 242) + ' 116 ' + (178 - t * 228) + ' 166 48',
          'M 86 8 C ' +
            (20 + 192 * t) +
            ' 8 ' +
            (20 + 192 * t) +
            ' 92 86 92 C ' +
            (-41 + 192 * t) +
            ' 92 ' +
            (-41 + 192 * t) +
            ' 8 86 8',
          'M 8 ' + (85 - 54 * t) + ' Q 84 ' + (112 - 138 * t) + ' 162 ' + (72 - t * 57),
        ]
        return <path key={i} d={shapes[index]} />
      })}
    </svg>
  )
}
function Service({ index }: { index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start 67%'] })
  const shift = useMotionValue(0)
  const x = useSpring(shift, { stiffness: 150, damping: 24 })
  const rotate = useTransform(x, [-22, 22], [-7 - index, 7 + index])
  const scaleX = useTransform(p, [0, 0.82], [0, 1])
  const y = useTransform(p, [0.08, 1], ['104%', '0%'])
  return (
    <li
      ref={ref}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        const b = e.currentTarget.getBoundingClientRect()
        shift.set(44 * ((e.clientX - b.left) / b.width - 0.5))
      }}
      onPointerLeave={() => shift.set(0)}
    >
      <motion.div className="hairline" style={reduced ? {} : { scaleX }} />
      <AnimatedCounter index={index + 1} p={p} />
      <div className="serviceTitle">
        <motion.h3 style={reduced ? {} : { y }}>{services[index][0]}</motion.h3>
      </div>
      <motion.div className="study" style={reduced ? {} : { x, rotate }}>
        <Study index={index} />
      </motion.div>
      <p>{services[index][1]}</p>
    </li>
  )
}
export function Services() {
  return (
    <SectionTransition className="paper">
      <section id="services" className="chapter">
        <header className="sectionHead">
          <ScrollReveal>
            <h2 lang="en">SERVICES.</h2>
          </ScrollReveal>
          <p>Что я могу создать для вас.</p>
        </header>
        <ol>
          {services.map(([title], i) => (
            <Service key={title} index={i} />
          ))}
        </ol>
      </section>
    </SectionTransition>
  )
}
