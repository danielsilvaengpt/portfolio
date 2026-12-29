import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useI18n } from '../../hooks/useI18n'
import { InView } from '../ui/InView'

const Word: React.FC<{ progress: MotionValue<number>; range: [number, number]; children: string }> = ({
  progress, range, children,
}) => {
  const opacity = useTransform(progress, range, [0.22, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

/** The statement lights up word by word as it is scrolled through */
const Statement: React.FC<{ text: string }> = ({ text }) => {
  const ref = useRef<HTMLParagraphElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] })
  const words = text.split(' ')
  return (
    <p ref={ref} className="wide text-[clamp(1.9rem,5vw,4.4rem)] font-medium leading-[1.08] tracking-tight max-w-[19ch] sm:max-w-none">
      {still
        ? text
        : words.map((w, i) => (
            <Word key={`${i}-${w}`} progress={scrollYProgress} range={[i / words.length, (i + 1.5) / (words.length + 0.5)]}>
              {w}
            </Word>
          ))}
    </p>
  )
}

export const About: React.FC = () => {
  const { t } = useI18n()

  return (
    <section id="sobre" data-stage="quiet" className="max-w-content mx-auto px-6 lg:px-12 py-32 sm:py-52">
      <h2 className="sr-only">{t('about.title')}</h2>
      <Statement text={t('about.pullQuote')} />
      <InView className="mt-16 sm:mt-24 grid md:grid-cols-2 gap-8 md:gap-16 text-lg leading-relaxed text-text-secondary lg:ml-[25%]">
        <p className="fade">{t('about.p1')}</p>
        <div className="fade" style={{ '--i': 1 } as React.CSSProperties}>
          <p>{t('about.p2')}</p>
          <p className="mt-6 text-base text-text-tertiary">{t('about.factoids.languages')}</p>
        </div>
      </InView>
    </section>
  )
}
