import React from 'react'
import { RiseTitle } from './RiseTitle'

/** Editorial split: the title stays in view on the left while the content scrolls */
export const Section: React.FC<{
  id: string
  title: string
  intro?: string
  children: React.ReactNode
}> = ({ id, title, intro, children }) => (
  <section id={id} className="py-24 sm:py-36">
    <div className="max-w-content mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
      <header className="lg:col-span-4 lg:sticky lg:top-28 self-start">
        <RiseTitle
          text={title}
          className="text-4xl sm:text-5xl font-light tracking-tight leading-[1.08] text-text-primary"
        />
        {intro && <p className="mt-5 text-base leading-relaxed text-text-secondary max-w-[38ch]">{intro}</p>}
      </header>
      <div className="lg:col-span-8">{children}</div>
    </div>
  </section>
)
