/** [x%, y%, mărime % din lățimea pozei] — vârful fiecărei flăcări din poză. */
export type Flacara = [number, number, number];

/**
 * Flăcări care pâlpâie, așezate exact peste flăcările din poză.
 * Trebuie pus într-un container care are exact proporția pozei.
 */
export function Flacari({ puncte }: { puncte?: Flacara[] }) {
  if (!puncte?.length) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {puncte.map(([x, y, s], i) => (
        <span
          key={i}
          className="flacara"
          style={
            {
              left: `${x}%`,
              top: `${y}%`,
              width: `${s}%`,
              '--d': `${0.8 + ((i * 37) % 9) / 10}s`,
              '--d2': `${1.9 + ((i * 53) % 13) / 10}s`,
              '--t': `${-((i * 29) % 17) / 10}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </span>
  );
}
