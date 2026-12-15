import { useReducedMotion } from '../responsive'
import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { MaskedText } from './Motion'
import { Grains } from './Grains'
export const Signature = () => (
  <span className="signature" lang="en">
    <i>by</i> ANTON.
  </span>
)
export const Arrow = ({ rotate = 0 }: { rotate?: number }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    style={{ rotate: rotate + 'deg' }}
    aria-hidden
  >
    <path d="M12 2v19M4 13l8 8 8-8" />
  </svg>
)
function Preloader({ ready }: { ready: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 bg-black pointer-events-none"
      initial={false}
      animate={{ opacity: ready ? 0 : 1 }}
      transition={{ duration: 0.25 }}
    />
  )
}
export function HeroExperience() {
  const ref = useRef<HTMLElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false),
    [fallback, setFallback] = useState(false)
  const [key, reset] = useState(0)
  const reduced = !!useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end 35%'] })
  const opacity = useTransform(p, [0, 0.095, 0.36], [1, 0.98, 0])
  const clipPath = useTransform(p, [0.035, 0.38], ['inset(0 0% 0 0)', 'inset(0 100% 0 0)'])
  const fade = useTransform(p, [0, 0.34, 0.67, 0.91], [1, 0.95, 0.42, 0])
  const y = useTransform(p, [0, 0.4], ['0%', '-9%'])
  const x = useTransform(p, [0, 0.4], ['0%', '-8%'])
  useEffect(() => {
    let alive = true,
      stop: (() => void) | undefined
    const fail = () => {
      if (alive) {
        setFallback(true)
        setReady(true)
        stop?.()
      }
    }
    const timeout = setTimeout(() => {
      if (alive) setReady(true)
    }, 2800)
    import('../gl/ParticleSystem')
      .then(({ start }) => {
        if (alive && canvas.current)
          stop = start(
            canvas.current,
            () => p.get(),
            reduced,
            () => setReady(true),
            fail,
            () => reset((i) => i + 1),
          )
      })
      .catch(fail)
    return () => {
      alive = false
      clearTimeout(timeout)
      stop?.()
    }
  }, [key, p, reduced])
  return (
    <section ref={ref} id="top" className="hero" aria-label="Введение">
      <div className="stage">
        <motion.div className="art" style={reduced ? {} : { opacity: fade }}>
          {fallback ? (
            <Grains loop />
          ) : (
            <canvas key={key + '-' + reduced} className="surface" ref={canvas} aria-hidden />
          )}
          <Preloader ready={ready || reduced} />
        </motion.div>
        <motion.div className="heroUi" style={reduced ? {} : { opacity, clipPath, y, x }}>
          <div className="brand">
            <MaskedText show={ready} delay={0.66}>
              <Signature />
            </MaskedText>
          </div>
          <div className="heroContact">
            <MaskedText show={ready} delay={0.66}>
              <a href="#contact">
                Связаться <Arrow rotate={-135} />
              </a>
            </MaskedText>
          </div>
          <div className="heroCopy">
            <h1 lang="en">
              <MaskedText show={ready} delay={0.92}>
                DIGITAL
              </MaskedText>{' '}
              <MaskedText className="light" show={ready} delay={1.06}>
                EXPERIENCES.
              </MaskedText>
            </h1>
            <p>
              <MaskedText show={ready} delay={1.29}>
                Дизайн и разработка сайтов.
              </MaskedText>
              <MaskedText show={ready} delay={1.36}>
                Интерактивные цифровые решения.
              </MaskedText>
            </p>
          </div>
          <div className="invite">
            <MaskedText show={ready} delay={1.55}>
              <a href="#showreel" className="inline-flex items-center gap-4">
                <span className="arrow">
                  <Arrow />
                </span>
                Листайте, чтобы начать
              </a>
            </MaskedText>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
