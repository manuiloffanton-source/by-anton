import { useReducedMotion, useNarrow } from '../responsive'
import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { assets, showreel, type Asset } from '../content'
import { ScrollParallax } from './Motion'
export function Capture({ name, className }: { name: Asset; className?: string }) {
  const base = import.meta.env.BASE_URL + 'work/' + name + '-'
  const { width, height, sizes, alt } = assets[name]
  const srcSet = sizes.map((w) => base + w + '.webp ' + w + 'w').join(', ')
  return (
    <img
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={className}
      alt={alt}
      src={base + width + '.webp'}
      srcSet={srcSet}
      sizes="(max-width: 760px) 94vw, 58vw"
    />
  )
}
export function Showreel() {
  const ref = useRef<HTMLElement>(null),
    reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const rotateX = useTransform(p, [0, 0.56], [19, 0])
  const opacity = useTransform(p, [0, 0.27], [0.05, 1])
  const narrow = useNarrow()
  const rows = showreel
  return (
    <section aria-label="Фрагменты проектов" id="showreel" ref={ref}>
      <motion.div className="strips" style={reduced ? {} : { rotateX, opacity }}>
        {rows.map((row, i) => (
          <ScrollParallax
            className="strip"
            p={p}
            key={i}
            range={
              narrow
                ? i
                  ? ['-124vw', '-14vw']
                  : ['-6vw', '-110vw']
                : i
                  ? ['-54vw', '-3vw']
                  : ['-1vw', '-29vw']
            }
          >
            {row.map((name) => (
              <Capture name={name} key={name} />
            ))}
          </ScrollParallax>
        ))}
      </motion.div>
    </section>
  )
}
