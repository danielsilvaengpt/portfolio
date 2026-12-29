import { useState } from 'react'
import { I18nProvider } from './hooks/useI18n'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Projects } from './components/sections/Projects'
import { Experience } from './components/sections/Experience'
import { Skills } from './components/sections/Skills'
import { Learning } from './components/sections/Learning'
import { Contact } from './components/sections/Contact'
import { Filings } from './filings/Filings'

export default function App() {
  const [paused, setPaused] = useState(false)

  return (
    <I18nProvider>
      <Filings paused={paused} />
      <div className="relative z-10 selection:bg-brand-primary selection:text-dark-base">
        <Navbar paused={paused} onPause={() => setPaused(!paused)} />
        <main id="main-content">
          <Hero />
          <About />
          <Projects />
          <Experience />
          <Skills />
          <Learning />
          <Contact />
        </main>
        <Footer />
      </div>
    </I18nProvider>
  )
}
