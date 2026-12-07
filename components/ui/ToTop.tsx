'use client';

import { runtime } from '@/lib/runtime';

export default function ToTop() {
  return (
    <button className="totop" type="button" aria-label="Voltar ao topo" onClick={() => runtime.scrollTo('top')}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 19V5M5 12l7-7 7 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
