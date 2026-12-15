import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { contact } from '../content'
import { Arrow } from './HeroExperience'
import { ScrollReveal, MagneticInteraction } from './Motion'
import { useReducedMotion } from '../responsive'
import { Grains } from './Grains'
function CopyButton({ label, value }: { label: string; value: string }) {
  const [message, setMessage] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const reduced = useReducedMotion()
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setMessage('Скопировано')
    } catch {
      window.prompt('Скопируйте вручную', value)
      return
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage(''), 1800)
  }
  return (
    <button
      className="copyContact"
      onClick={copy}
      aria-label={'Скопировать ' + label}
      title={'Скопировать ' + label}
    >
      <motion.svg
        key={message}
        initial={reduced ? false : { opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        aria-hidden
      >
        {message ? (
          <path d="m4 12 5 5L20 6" />
        ) : (
          <>
            <rect x="8" y="8" width="12" height="13" rx="2" />
            <path d="M5 16H4V3h12v2" />
          </>
        )}
      </motion.svg>
      <span role="status">{message}</span>
    </button>
  )
}

export function Contact() {
  const dialog = useRef<HTMLDialogElement>(null)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (location.hash !== '#contact') return
    void document.fonts.ready.then(() => {
      if (location.hash === '#contact') ref.current?.scrollIntoView({ behavior: 'instant' })
    })
  }, [])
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
            <p>Создадим сайт, который выделит ваш бизнес и запомнится вашим клиентам.</p>
          </ScrollReveal>
          <MagneticInteraction>
            <a className="discuss" href={contact.telegram.href}>
              Написать в Telegram <Arrow rotate={-135} />
            </a>
          </MagneticInteraction>
        </div>
        <div className="channels">
          {Object.values(contact).map((item, i) => (
            <motion.div
              key={item.label}
              className="channel"
              initial={reduced ? false : { clipPath: 'inset(0 100% 0 0)' }}
              whileInView={{ clipPath: 'inset(0 0% 0 0)' }}
              viewport={{ once: true }}
              transition={{
                duration: reduced ? 0 : 0.65,
                delay: reduced ? 0 : i * 0.07,
                ease: [0.16, 0.85, 0.25, 1],
              }}
            >
              <a href={item.href}>
                <span>{item.label}</span>
                <span>
                  {item.value}
                  <Arrow rotate={-135} />
                </span>
              </a>
              {'qr' in item && (
                <button
                  className="qrOpen"
                  aria-label="Показать QR-код MAX"
                  aria-haspopup="dialog"
                  onClick={() => dialog.current?.showModal()}
                >
                  QR
                </button>
              )}
              <CopyButton
                label={item === contact.max ? 'ссылку MAX' : item.label}
                value={item === contact.max ? item.href : item.value}
              />
            </motion.div>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="maxDialog"
        aria-label="QR-код профиля MAX"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <button onClick={() => dialog.current?.close()}>Закрыть ×</button>
          <img
            src={contact.max.qr}
            loading="lazy"
            alt="Отсканируйте QR-код, чтобы открыть профиль Антона в MAX"
          />
          <a href={contact.max.href}>
            Открыть MAX <Arrow rotate={-135} />
          </a>
        </div>
      </dialog>
    </section>
  )
}
