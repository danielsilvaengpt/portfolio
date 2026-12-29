import React from 'react'

export const Section: React.FC<{
  id: string
  title: string
  children: React.ReactNode
}> = ({ id, title, children }) => (
  <section id={id} className="max-w-2xl mx-auto px-6 py-16 sm:py-20 border-t border-border-subtle">
    <h2 className="text-sm font-medium text-text-tertiary mb-8">{title}</h2>
    {children}
  </section>
)
