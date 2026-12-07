import { CONTACT, NAV } from '@/lib/content';
import Clock from '@/components/ui/Clock';
import ToTop from '@/components/ui/ToTop';

const WORD = 'henrique.zanino';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <div className="ft-col">
          <small className="mono">Navegação</small>
          {NAV.slice(0, 3).map((n) => (
            <a key={n.id} href={`#${n.id}`} data-nav={n.id}>
              {n.label}
            </a>
          ))}
        </div>
        <div className="ft-col">
          <small className="mono">Contato</small>
          <a href={CONTACT.linkedin.href} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={CONTACT.email.href}>E-mail</a>
          <a href={CONTACT.whatsapp.href} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
        <div className="ft-col">
          <small className="mono">São Paulo, agora</small>
          <Clock />
        </div>
        <ToTop />
      </div>

      <div className="wordmark" aria-hidden="true">
        {WORD.split('').map((ch, i) => (
          <span key={i} className={`wm${ch === '.' ? ' wm-dot' : ''}`}>
            {ch}
          </span>
        ))}
      </div>

      <div className="wrap footer-bottom mono">
        <span>Henrique Zanino · Tech Lead · {CONTACT.email.label}</span>
        <span>--henrique-zanino · 2026</span>
      </div>
    </footer>
  );
}
