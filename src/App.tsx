import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { I18nProvider, useI18n } from './hooks/useI18n'
import { Nav } from './components/Nav'
import { Contact, Opening, Projects } from './components/Scenes'
import { About, Path } from './components/Pages'
import { Everything } from './components/Everything'
import { Room } from './shadow/Room'
import type { Director } from './shadow/director'

const PLAIN = '#tudo'

function Lit({ onFail }: { onFail: () => void }) {
  const { lang } = useI18n()
  const [paused, setPaused] = useState(false)
  const [scene, setScene] = useState(0)
  const director = useRef<Director | null>(null)

  const go = useCallback((id: string) => {
    try {
      history.replaceState(null, '', id === 'inicio' ? location.pathname + location.search : `#${id}`)
    } catch { /* not allowed inside some frames */ }
    if (director.current) director.current.jump(id)
    else document.getElementById(id)?.scrollIntoView()
    // Reading and tabbing continue from the section that was asked for
    const section = document.getElementById(id)
    section?.setAttribute('tabindex', '-1')
    section?.focus({ preventScroll: true })
  }, [])

  // A link to a section opens there
  useLayoutEffect(() => {
    const section = location.hash && document.getElementById(location.hash.slice(1))
    if (!section) return
    section.scrollIntoView({ behavior: 'instant' })
    const at = scrollY
    // The font changes the height of what comes before
    document.fonts.ready.then(() => { if (Math.abs(scrollY - at) < 4) section.scrollIntoView({ behavior: 'instant' }) })
  }, [])

  return (
    <>
      <Room lang={lang} paused={paused} directorRef={director} onScene={setScene} onFail={onFail} />
      <Nav scene={scene} paused={paused} onPause={() => setPaused(!paused)} onGo={go} />
      <main className="relative">
        <Opening onGo={go} />
        <Projects scene={scene} onGo={go} />
        <Path />
        <About />
        <Contact />
      </main>
    </>
  )
}

export default function App() {
  const [plain, setPlain] = useState(() => location.hash === PLAIN)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const change = () => setPlain(location.hash === PLAIN)
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (plain) scrollTo({ top: 0, behavior: 'instant' })
  }, [plain])

  return (
    <I18nProvider>
      {plain || failed ? <Everything canReturn={!failed} /> : <Lit onFail={() => setFailed(true)} />}
    </I18nProvider>
  )
}
