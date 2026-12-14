import { useReducedMotion } from '../responsive'
import { motion, useTransform, useScroll, useSpring, type MotionValue } from 'motion/react'
import { useRef, type ReactNode } from 'react'
type Block = { children: ReactNode; className?: string }
export function MaskedText({
  children,
  delay = 0,
  show = true,
  className,
}: Block & { delay?: number; show?: boolean }) {
  const reduced = useReducedMotion()
  return (
    <span className={'mask ' + (className ?? '')}>
      <motion.span
        initial={reduced ? false : { y: '78%', x: '-3%', clipPath: 'polygon(0 0,0% 0,0% 100%,0 100%)' }}
        animate={
          show || reduced
            ? { y: '0%', x: '0%', clipPath: 'polygon(0 0,114% 0,100% 100%,0 100%)' }
            : { y: '78%', x: '-3%', clipPath: 'polygon(0 0,0% 0,0% 100%,0 100%)' }
        }
        transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : delay, ease: [0.16, 0.85, 0.25, 1] }}
      >
        {children}
      </motion.span>
    </span>
  )
}
export function ScrollReveal({ children, className, distance = 44 }: Block & { distance?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start 66%'] })
  const y = useTransform(p, [0, 1], [distance, 0])
  const opacity = useTransform(p, [0, 0.9], [0.16, 1])
  const clipPath = useTransform(p, [0, 1], ['inset(0 0 42% 0)', 'inset(0 0 0% 0)'])
  return (
    <div ref={ref} className={className}>
      <motion.div style={reduced ? {} : { y, opacity, clipPath }}>{children}</motion.div>
    </div>
  )
}
export function ScrollParallax({
  children,
  p,
  range,
  className,
}: Block & { p: MotionValue<number>; range: [string, string] }) {
  const x = useTransform(p, [0, 1], range)
  return (
    <motion.div className={className} style={{ x: useReducedMotion() ? range[0] : x }}>
      {children}
    </motion.div>
  )
}
export function MagneticInteraction({ children }: Block) {
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 25 }),
    y = useSpring(0, { stiffness: 220, damping: 25 })
  return (
    <motion.div
      className="magnetic"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== 'mouse') return
        const b = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - b.x - b.width / 2) * 0.09)
        y.set((e.clientY - b.y - b.height / 2) * 0.16)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.div>
  )
}
export const number = (n: number) => String(n).padStart(2, '0')
export function AnimatedCounter({ index, p }: { index: number; p: MotionValue<number> }) {
  const y = useTransform(p, [0, 0.85], ['80%', '0%'])
  return (
    <span className="mask counter">
      <motion.span style={{ y: useReducedMotion() ? 0 : y }}>{number(index)}</motion.span>
    </span>
  )
}
export function SectionTransition({ children, className }: Block) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 45%'] })
  const scaleX = useTransform(scrollYProgress, [0, 1], [0.94, 1])
  return (
    <motion.div ref={ref} style={{ scaleX: useReducedMotion() ? 1 : scaleX }} className={className}>
      {children}
    </motion.div>
  )
}
