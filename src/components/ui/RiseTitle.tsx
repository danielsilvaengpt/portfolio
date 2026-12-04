import React from 'react'
import { InView } from './InView'

/** Heading whose words rise out of a mask, one after the other */
export const RiseTitle: React.FC<{ text: string; className: string }> = ({ text, className }) => (
  <InView>
    <h2 className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <span className="rise" aria-hidden="true">
            <span style={{ transitionDelay: `${i * 90}ms` }}>{word}</span>
          </span>{' '}
        </React.Fragment>
      ))}
    </h2>
  </InView>
)
