import { useRef } from 'react'
import { useScroll, useTransform, motion, type MotionValue } from 'motion/react'
import { useReducedMotion } from '../responsive'
import { ScrollReveal } from './Motion'
function Plane({ line, i, p }: { line: string; i: number; p: MotionValue<number> }) {
  const stops = [0.025 + i * 0.042, 0.32 + i * 0.045, 0.65, 0.95]
  const x = useTransform(p, stops, [i === 1 ? '21vw' : '-18vw', '0vw', '0vw', i === 1 ? '-9vw' : '10vw'])
  const rotateX = useTransform(p, stops, [i === 1 ? -55 : 51, 0, 0, -23])
  const scale = useTransform(p, stops, [i === 0 ? 1.32 : 0.78, 1, 1, 1.08])
  const opacity = useTransform(p, stops, [0.3, 1, 1, 0.45])
  return <motion.span style={useReducedMotion() ? {} : { x, rotateX, scale, opacity }}>{line}</motion.span>
}
export function About() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section id="about" ref={ref} className="chapter">
      <h2 lang="en">
        {['DESIGN.', 'TECHNOLOGY.', 'EXPERIENCE.'].map((line, i) => (
          <Plane key={line} line={line} i={i} p={p} />
        ))}
      </h2>
      <div className="intro">
        <ScrollReveal>
          <p>Привет, я Антон.</p>
        </ScrollReveal>
        <ScrollReveal distance={64}>
          <p>
            Создаю индивидуальные сайты, объединяя современный дизайн, технологии и интерактивную анимацию.{' '}
            <span>
              Для меня сайт — это не просто набор страниц, а полноценный цифровой опыт, который помогает
              бизнесу выделяться.
            </span>
          </p>
        </ScrollReveal>
      </div>
    </section>
  )
}
