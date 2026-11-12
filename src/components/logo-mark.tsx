const HULL_PATH = "M127 580H168V600H750L900 585L780 762H240Q150 762 150 672V640H127Z";

/** A cargo ship whose containers rise like a bar chart. Mirrors src/app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="117 308 793 464" aria-hidden className={className}>
      <g className="fill-ink">
        <path d={HULL_PATH} />
        <rect x={212} y={406} width={54} height={80} />
        <rect x={168} y={482} width={137} height={120} />
        <rect x={355} y={476} width={129} height={101} />
        <rect x={506} y={408} width={131} height={169} />
      </g>
      <rect x={656} y={318} width={135} height={259} className="fill-merged" />
    </svg>
  );
}
