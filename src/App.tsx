import { useState } from 'react'
import { I18nProvider } from './hooks/useI18n'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Track } from './components/sections/Track'
import { Learning } from './components/sections/Learning'
import { Contact } from './components/sections/Contact'
import { WordSpace } from './meaning/WordSpace'

export default function App() {
  const [paused, setPaused] = useState(false)

  return (
    <I18nProvider>
      <WordSpace paused={paused} />
      <div className="relative z-10 selection:bg-brand-primary selection:text-dark-base">
        <Navbar paused={paused} onPause={() => setPaused(!paused)} />
        <main id="main-content">
          <Hero />
          <Track />
          <About />
          <Learning />
          <Contact />
        </main>
        <Footer />
      </div>
    </I18nProvider>
  )
}
