/**
 * Brâu cu motive tradiționale (romburi „cusute” ca la ie, cu cruce la mijloc),
 * același ca pe contractul de sponsorizare. Pur decorativ.
 */
export function Brau({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  const red = dark ? '#EAC784' : '#81231B';
  const gold = dark ? '#c9a361' : '#c9a361';
  const soft = dark ? '#3a120d' : '#f1dfb6';
  const id = dark ? 'brau-d' : 'brau-l';
  return (
    <div className={`relative flex items-center justify-center ${className}`} aria-hidden>
      <svg className="h-5 w-full max-w-3xl" viewBox="0 0 600 20" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={id} width="30" height="20" patternUnits="userSpaceOnUse">
            <path d="M8 10 L15 3 L22 10 L15 17 Z" fill={red} />
            <path d="M12.5 10 L15 7.5 L17.5 10 L15 12.5 Z" fill={soft} />
            <path d="M27 10 L30 7 L33 10 L30 13 Z" fill={gold} />
            <path d="M-3 10 L0 7 L3 10 L0 13 Z" fill={gold} />
          </pattern>
        </defs>
        <line x1="0" y1="1" x2="600" y2="1" stroke={gold} strokeWidth="0.8" />
        <line x1="0" y1="19" x2="600" y2="19" stroke={gold} strokeWidth="0.8" />
        <rect x="0" y="2" width="600" height="16" fill={`url(#${id})`} />
      </svg>
      <span
        className={`absolute flex h-8 w-8 items-center justify-center rounded-full border ${dark ? 'border-gold/60 bg-[#1f0906] text-gold' : 'border-gold/60 bg-cream text-burgundy'}`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
          <rect x="11" y="2" width="2" height="20" />
          <rect x="6" y="8" width="12" height="2" />
          <rect x="8.5" y="4.5" width="7" height="1.6" />
          <rect x="7.5" y="16.5" width="9" height="1.6" transform="rotate(-20 12 17.3)" />
        </svg>
      </span>
    </div>
  );
}
