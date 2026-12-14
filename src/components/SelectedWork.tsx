import { ScrollReveal } from './Motion'
import { ProjectShowcase } from './ProjectShowcase'
export function SelectedWork() {
  return (
    <section id="work">
      <header className="sectionHead">
        <ScrollReveal distance={16}>
          <h2 lang="en">
            SELECTED <span className="light">WORK.</span>
          </h2>
        </ScrollReveal>
        <p>Избранные проекты.</p>
      </header>
      <ProjectShowcase />
    </section>
  )
}
