'use client';

import { useId } from 'react';

// Pinceladas dibujadas en SVG: una forma de trazo con bordes irregulares
// y textura de pincel seco (rayas finas en la dirección del trazo).
// Son decorativas: no llevan texto y los lectores de pantalla las ignoran.
const FORMAS = {
  // pasada larga de brocha
  barrido: {
    vista: '0 0 600 140',
    d: 'M18 78 C70 40 160 34 262 42 C360 50 470 30 584 52 C592 70 586 92 560 100 C470 118 360 104 262 110 C170 116 80 126 30 108 C12 100 8 88 18 78 Z',
  },
  // toque corto y grueso, como de espátula
  toque: {
    vista: '0 0 300 200',
    d: 'M30 96 C40 46 110 22 170 30 C232 38 282 70 276 112 C270 158 214 180 150 176 C88 172 22 150 30 96 Z',
  },
  // trazo delgado que se adelgaza en la punta, para subrayar
  linea: {
    vista: '0 0 600 60',
    d: 'M6 34 C90 18 220 16 340 20 C440 23 530 18 596 26 C590 36 560 40 520 40 C420 42 300 40 200 44 C120 47 50 50 10 44 C4 42 3 37 6 34 Z',
  },
};

export default function Pincelada({ forma = 'barrido', color = 'var(--p1)', opacidad = 0.85, semilla = 3, className = '', style }) {
  const id = 'p' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const f = FORMAS[forma];
  return (
    <svg className={`pincelada ${className}`} viewBox={f.vista} preserveAspectRatio="none" aria-hidden="true" focusable="false" style={style}>
      <defs>
        <filter id={id} x="-5%" y="-20%" width="110%" height="140%">
          {/* bordes irregulares */}
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed={semilla + 7} result="borde" />
          <feDisplacementMap in="SourceGraphic" in2="borde" scale="10" xChannelSelector="R" yChannelSelector="G" result="forma" />
          {/* cerdas: rayas largas y finas que dejan pasar el blanco */}
          <feTurbulence type="fractalNoise" baseFrequency="0.0018 0.09" numOctaves="3" seed={semilla} result="cerdas" />
          <feColorMatrix in="cerdas" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.9 1.62" result="rayas" />
          <feComposite in="forma" in2="rayas" operator="in" />
        </filter>
      </defs>
      <path d={f.d} fill={color} opacity={opacidad} filter={`url(#${id})`} />
    </svg>
  );
}
