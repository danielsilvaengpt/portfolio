import React from 'react'
import { useI18n } from '../../hooks/useI18n'
import { Section } from '../ui/Section'

export const About: React.FC = () => {
  const { t } = useI18n()

  return (
    <Section id="sobre" title={t('about.title')}>
      <p className="text-xl sm:text-2xl leading-snug tracking-tight text-text-primary mb-6">{t('about.pullQuote')}</p>
      <p className="leading-relaxed text-text-secondary mb-4">{t('about.p1')}</p>
      <p className="leading-relaxed text-text-secondary mb-6">{t('about.p2')}</p>
      <p className="text-sm text-text-tertiary">{t('about.factoids.languages')}</p>
    </Section>
  )
}
