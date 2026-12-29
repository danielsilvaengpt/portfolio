import React, { useEffect, useRef } from 'react'
import { Section } from '../ui/Section'
import { useI18n } from '../../hooks/useI18n'

export const Skills: React.FC = () => {
  const { lang } = useI18n()

  const skillCategories = [
    {
      id: 'languages',
      titlePt: 'Linguagens',
      titleEn: 'Languages',
      skills: ['Python', 'SQL', 'PL/SQL', 'Java', 'C++', 'C', 'PHP', 'TypeScript'],
    },
    {
      id: 'data-ai',
      titlePt: 'IA & Engenharia de Dados',
      titleEn: 'AI & Data Engineering',
      skillsPt: ['Machine Learning', 'Deep Learning (Transfer Learning)', 'Arquiteturas RAG', 'Embeddings', 'PostgreSQL', 'pgvector', 'Pipelines ETL', 'Power BI'],
      skills: ['Machine Learning', 'Deep Learning (Transfer Learning)', 'RAG Architectures', 'Embeddings', 'PostgreSQL', 'pgvector', 'ETL Pipelines', 'Power BI'],
    },
    {
      id: 'erp-is',
      titlePt: 'Sistemas & Processos (ERP)',
      titleEn: 'Systems & Processes (ERP)',
      skillsPt: ['BPMN 2.0', 'OML / UML', 'Modelação de Processos', 'Fundamentos de ERP', 'Engenharia de Requisitos'],
      skills: ['BPMN 2.0', 'OML / UML', 'Process Modeling', 'ERP Foundations', 'Requirements Engineering'],
    },
    {
      id: 'backend',
      titlePt: 'Backend & Desenvolvimento Web',
      titleEn: 'Backend & Web Systems',
      skills: ['FastAPI', 'React 19', 'REST APIs', 'MySQL', 'Streamlit'],
    },
    {
      id: 'tools',
      titlePt: 'Ferramentas & Fluxo de Trabalho',
      titleEn: 'DevOps & Tooling',
      skillsPt: ['Git & GitHub', 'Linha de comandos Linux', 'Noções de Docker', 'CAD (Fusion 360)', 'Interfaces CNC'],
      skills: ['Git & GitHub', 'Linux Shell', 'Docker Basics', 'CAD (Fusion 360)', 'CNC Interfaces'],
    },
  ]

  // Every needle turns to the pointer, like compasses around a magnet
  const list = useRef<HTMLDListElement>(null)
  useEffect(() => {
    const el = list.current
    if (!el || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    let frame = 0
    let x = 0
    let y = 0
    const turn = () => {
      frame = 0
      const needles = [...el.querySelectorAll<SVGElement>('.needle')]
      const boxes = needles.map((n) => n.parentElement!.getBoundingClientRect())
      needles.forEach((n, i) => {
        const b = boxes[i]
        const goal = (Math.atan2(y - b.top - b.height / 2, x - b.left - b.width / 2) * 180) / Math.PI + 90
        // Take the short way round
        const now = Number(n.dataset.a ?? 90)
        const next = now + ((((goal - now) % 360) + 540) % 360) - 180
        n.dataset.a = String(next)
        n.style.setProperty('--a', `${next.toFixed(1)}deg`)
      })
    }
    const onMove = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!frame) frame = requestAnimationFrame(turn)
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      el.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <Section id="competencias" title={lang === 'pt' ? 'Competências' : 'Skills'}>
      <dl ref={list}>
        {skillCategories.map((cat) => (
          <div key={cat.id} className="grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-5 lg:gap-12 py-9 sm:py-11 border-t border-border-subtle">
            <dt className="text-xl sm:text-2xl font-medium tracking-tight">{lang === 'pt' ? cat.titlePt : cat.titleEn}</dt>
            <dd>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-lg text-text-secondary">
                {((lang === 'pt' && cat.skillsPt) || cat.skills).map((skill) => (
                  <li key={skill} className="flex items-center gap-4 hover:text-text-primary transition-colors">
                    <svg viewBox="0 0 20 20" className="w-5 h-5 shrink-0" aria-hidden="true">
                      <g className="needle" style={{ transformOrigin: '10px 10px' }}>
                        <path d="M10 0 12.6 10H7.4Z" fill="var(--text-primary)" />
                        <path d="M10 20 12.6 10H7.4Z" fill="#55585f" />
                      </g>
                    </svg>
                    {skill}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
