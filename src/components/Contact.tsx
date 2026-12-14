import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { contact } from '../content'
import { Arrow } from './HeroExperience'
import { ScrollReveal, MagneticInteraction } from './Motion'
import { useReducedMotion } from '../responsive'
import { Grains } from './Grains'
export function Contact() {
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? 'mailto:' + contact.email : ''
  const tg = /^https:\/\/t\.me\/[a-zA-Z0-9_]{5,32}$/.test(contact.telegram) ? contact.telegram : ''
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const rotate = useTransform(p, [0, 1], [-28, 0])
  const scale = useTransform(p, [0, 1], [1.3, 1])
  const x = useTransform(p, [0, 1], ['12%', '0%'])
  const reduced = useReducedMotion()
  return (
    <section id="contact" className="chapter" ref={ref}>
      <motion.div className="coda" style={reduced ? {} : { rotate, scale }}>
        <Grains />
      </motion.div>
      <div className="relative">
        <ScrollReveal>
          <h2 lang="en">
            LET’S CREATE{' '}
            <motion.span style={reduced ? {} : { x }} className="light">
              SOMETHING.
            </motion.span>
          </h2>
        </ScrollReveal>
        <div className="closing">
          <ScrollReveal>
            <p>Обсудим ваш проект?</p>
            <p>Расскажите о своём бизнесе и задаче. Вместе решим, каким должен быть ваш сайт.</p>
          </ScrollReveal>
          {(tg || email) && (
            <MagneticInteraction>
              <a className="discuss" href={tg || email}>
                Обсудить проект <Arrow rotate={-135} />
              </a>
            </MagneticInteraction>
          )}
          {tg && email && (
            <a className="block" href={email}>
              {contact.email}
            </a>
          )}
          {contact.socials
            .filter((s) => /^https:\/\/[^/]+\..+/.test(s.href))
            .map((s) => (
              <a className="block" key={s.href} href={s.href}>
                {s.label}
              </a>
            ))}
        </div>
      </div>
    </section>
  )
}
