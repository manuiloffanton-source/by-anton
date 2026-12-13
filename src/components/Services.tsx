import { useRef } from 'react'
import { useScroll } from 'motion/react'
import { AnimatedCounter, ScrollReveal, SectionTransition } from './Motion'
import { services } from '../content'
function Service({ index }: { index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'start 80%'] })
  return (
    <li ref={ref}>
      <AnimatedCounter index={index + 1} p={p} />
      <ScrollReveal distance={20}>
        <h3>{services[index][0]}</h3>
      </ScrollReveal>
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
