import { useId } from 'react';

// Logo V (bulu) versi brutalism: tiga lapis, mint dan pink menggeser keluar dari lapisan tinta.
export default function VLogo({ className = 'vlogo', ink = '#1b1b1b', a = '#b5f2d0', b = '#ffb8d9', gap = 3 }) {
  const id = 'v' + useId().replace(/[^a-z0-9]/gi, '');
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <g id={id}>
          <path d="M8 20 L34 20 L56 66 L47 92 Z" />
          <path d="M53 70 C55 40 70 16 95 5 C94 32 80 58 53 70 Z" />
        </g>
      </defs>
      <use href={'#' + id} fill={a} transform={`translate(${-gap} ${-gap})`} />
      <use href={'#' + id} fill={b} transform={`translate(${gap} ${gap})`} />
      <use href={'#' + id} fill={ink} />
    </svg>
  );
}
