import { useState } from 'react';
import { LOGO } from '../config/site.js';

/**
 * Renders the original KALESH logo file untouched.
 * If the file has not been added yet, shows a white typographic placeholder.
 */
export default function Logo({ className = '', imgClassName = '', textClassName = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={`inline-flex items-center justify-center ${className}`}>
      {!failed ? (
        <img
          src={LOGO.src}
          alt={LOGO.alt}
          className={`h-auto w-full select-none object-contain ${imgClassName}`}
          draggable="false"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          role="img"
          aria-label={LOGO.alt}
          className={`font-display leading-none tracking-wide text-white display-shadow ${textClassName}`}
        >
          KALESH
        </span>
      )}
    </span>
  );
}
