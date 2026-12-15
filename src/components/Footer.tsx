import { contact } from '../content'
import { Arrow, Signature } from './HeroExperience'
export function Footer() {
  return (
    <footer>
      <Signature />
      <p lang="en">Independent Digital Creator.</p>
      <div className="footerLinks">
        <a href={contact.telegram.href}>
          Telegram <Arrow rotate={-135} />
        </a>
        <a href={contact.max.href}>
          MAX <Arrow rotate={-135} />
        </a>
        <a href={contact.phone.href}>
          Позвонить <Arrow rotate={-135} />
        </a>
        <a href="#top">
          Наверх <Arrow rotate={180} />
        </a>
      </div>
    </footer>
  )
}
