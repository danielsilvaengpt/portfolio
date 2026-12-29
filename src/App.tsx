import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { I18nProvider } from './hooks/useI18n'
import { Nav } from './components/Nav'
import { Page } from './components/Page'
import { Split } from './split/side'
import { Handle } from './split/Handle'
import { startLine } from './split/line'
import { startBend } from './figures/bend'
import { startPins } from './figures/pins'
import { isStill, setMoving as saveMoving } from './split/motion'
import { watch } from './split/watch'

function Site({ moving, onMoving }: { moving: boolean; onMoving: (on: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLDivElement>(null)
  // Kept here so that both sides open the same step
  const [open, setOpen] = useState<string | null>('meight')
  const toggle = useCallback((id: string) => setOpen((o) => (o === id ? null : id)), [])

  useLayoutEffect(() => {
    const stops = [startLine(root.current!, handle.current!, pill.current!), startBend(), startPins(), watch()]
    const go = () => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }) }
    go()
    const at = scrollY
    // The font changes the height of what comes before
    if (at) document.fonts.ready.then(() => { if (Math.abs(scrollY - at) < 4) go() })
    return () => stops.forEach((stop) => stop())
  }, [])

  return (
    <>
      <Nav moving={moving} onMoving={onMoving} />
      <div ref={root} className="relative overflow-clip">
        <Split><Page open={open} onToggle={toggle} /></Split>
      </div>
      <Handle ref={handle} pill={pill} />
    </>
  )
}

export default function App() {
  const [moving, setMoving] = useState(!isStill())
  // A new Site starts again with the other choice
  const choose = (on: boolean) => { saveMoving(on); setMoving(on) }
  return <I18nProvider><Site key={String(moving)} moving={moving} onMoving={choose} /></I18nProvider>
}
