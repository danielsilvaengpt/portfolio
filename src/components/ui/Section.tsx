import React from 'react'
import { InView } from './InView'

export const Section: React.FC<{
  id: string
  title: string
  stage?: string
  children: React.ReactNode
}> = ({ id, title, stage, children }) => (
  <section id={id} data-stage={stage} className="max-w-content mx-auto px-6 lg:px-12 py-28 sm:py-40">
    <InView className="mb-14 sm:mb-20">
      <h2 className="wide text-4xl sm:text-6xl font-medium tracking-tight">
        <span className="slot"><span>{title}</span></span>
      </h2>
    </InView>
    {children}
  </section>
)
