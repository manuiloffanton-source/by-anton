import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource-variable/inter'
import './style.css'
import { HeroExperience } from './components/HeroExperience'
import { Showreel } from './components/Showreel'
import { About } from './components/About'
import { SelectedWork } from './components/SelectedWork'
import { Services } from './components/Services'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main>
        <HeroExperience />
        <Showreel />
        <About />
        <SelectedWork />
        <Services />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
