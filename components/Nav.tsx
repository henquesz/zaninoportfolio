'use client';

import { useEffect, useState } from 'react';
import { NAV } from '@/lib/content';

export default function Nav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="nav" id="nav">
        <a className="brand" href="#top" data-nav="top">
          henrique<span>.</span>zanino
        </a>
        <nav className="links" aria-label="Seções">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} data-nav={n.id}>
              {n.label}
            </a>
          ))}
        </nav>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? 'Fechar' : 'Menu'}</span>
          <i />
        </button>
      </header>
      <div className="menu" id="menu" hidden={!open} onClick={() => setOpen(false)}>
        {NAV.map((n) => (
          <a key={n.id} href={`#${n.id}`} data-nav={n.id}>
            <small className="mono">{n.n}</small>
            {n.label}
          </a>
        ))}
      </div>
    </>
  );
}
