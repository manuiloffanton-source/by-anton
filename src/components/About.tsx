import { useRef } from 'react'
import { useScroll } from 'motion/react'
import { ScrollReveal, ScrollParallax } from './Motion'
export function About() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  return (
    <section id="about" ref={ref} className="chapter">
      <h2 lang="en">
        <ScrollParallax p={p} range={['0vw', '8vw']}>
          DESIGN.
        </ScrollParallax>
        <ScrollParallax p={p} className="light" range={['8vw', '0vw']}>
          TECHNOLOGY.
        </ScrollParallax>
        <ScrollParallax p={p} range={['0vw', '5vw']}>
          EXPERIENCE.
        </ScrollParallax>
      </h2>
      <div className="intro">
        <ScrollReveal>
          <p>Привет, я Антон.</p>
        </ScrollReveal>
        <ScrollReveal distance={68}>
          <p>
            Создаю индивидуальные сайты, объединяя современный дизайн, технологии и интерактивную анимацию.
            Для меня сайт — это не просто набор страниц, а полноценный цифровой опыт, который помогает
            бизнесу выделяться.
          </p>
        </ScrollReveal>
      </div>
    </section>
  )
}
