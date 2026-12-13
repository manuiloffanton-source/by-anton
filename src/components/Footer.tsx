import { Arrow, Signature } from './HeroExperience'
export function Footer() {
  return (
    <footer>
      <Signature />
      <p lang="en">Independent Digital Creator.</p>
      <a href="#top" className="inline-flex items-center gap-3">
        Наверх <Arrow rotate={180} />
      </a>
    </footer>
  )
}
