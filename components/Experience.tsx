'use client';

import { useEffect, useRef } from 'react';

/**
 * Canvas WebGL fixo + orquestrador de animações. Todo o resto da página é HTML do servidor;
 * este componente só liga o 3D, o smooth scroll e as timelines depois da hidratação.
 */
export default function Experience() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    import('@/lib/motion/setup').then(({ initExperience }) => {
      if (cancelled || !canvasRef.current) return;
      cleanup = initExperience(canvasRef.current);
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return <canvas id="gl" ref={canvasRef} aria-hidden="true" />;
}
