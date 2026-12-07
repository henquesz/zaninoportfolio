import type { ServiceIcon as Kind } from '@/lib/content';

const SCATTER: [number, number, number][] = [
  [6, 11, 1.6], [12, 6, 1.3], [15, 15, 1.6], [7, 21, 1.3], [20, 8, 1.1],
  [5, 31, 1.6], [13, 27, 1.3], [10, 38, 1.6], [19, 34, 1.1],
];

export default function ServiceIcon({ kind }: { kind: Kind }) {
  return (
    <svg className="svc-ico" viewBox="0 0 48 48" aria-hidden="true">
      {kind === 'diagnostico' && (
        <>
          <g fill="currentColor" className="ico-part">
            {SCATTER.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
          <circle className="ico-draw" cx="34" cy="24" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle className="ico-part" cx="34" cy="24" r="3" fill="currentColor" />
        </>
      )}
      {kind === 'software' && (
        <g fill="currentColor">
          {Array.from({ length: 16 }, (_, i) => (
            <rect
              key={i}
              className="ico-part"
              x={5 + (i % 4) * 10}
              y={5 + Math.floor(i / 4) * 10}
              width="8"
              height="8"
              rx="2"
              opacity={i < 4 ? 1 : 0.42}
            />
          ))}
        </g>
      )}
      {kind === 'processos' && (
        <>
          <path className="ico-part" d="M18 38 L30 24 L40 17 L40 38 Z" fill="currentColor" opacity=".18" />
          <polyline
            className="ico-draw"
            points="4,38 18,38 30,24 40,17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle className="ico-part" cx="40" cy="17" r="3" fill="currentColor" />
        </>
      )}
      {kind === 'automacao' && (
        <>
          <circle className="ico-draw" cx="9" cy="24" r="5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path
            className="ico-part"
            d="M15 24 C 22 18, 26 30, 33 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="2 3"
          />
          <circle className="ico-part" cx="39" cy="24" r="5" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
