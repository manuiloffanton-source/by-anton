import { contact } from '../content'
import { Arrow } from './HeroExperience'
import { ScrollReveal, MagneticInteraction } from './Motion'
import { Grains } from './Grains'
export function Contact() {
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email) ? 'mailto:' + contact.email : ''
  const tg = /^https:\/\/t\.me\/[a-zA-Z0-9_]{5,32}$/.test(contact.telegram) ? contact.telegram : ''
  return (
    <section id="contact" className="chapter">
      <Grains />
      <div className="relative">
        <ScrollReveal>
          <h2 lang="en">
            LET'S CREATE
            <br />
            <span className="light">SOMETHING.</span>
          </h2>
        </ScrollReveal>
        <div className="closing">
          <ScrollReveal>
            <p>Обсудим ваш проект?</p>
            <p>Создадим сайт, который выделит ваш бизнес и запомнится вашим клиентам.</p>
          </ScrollReveal>
          {(tg || email) && (
            <MagneticInteraction>
              <a className="textLink" href={tg || email}>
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
