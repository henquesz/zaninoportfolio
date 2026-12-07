import { CONTACT } from '@/lib/content';
import CopyButton from '@/components/ui/CopyButton';

export default function Contact() {
  return (
    <section className="contact" id="contato">
      <div className="wrap contact-grid">
        <div className="contact-copy">
          <p className="kicker mono">
            <span className="kn">04</span>Contato
          </p>
          <h2 className="display contact-title">
            <span className="ln">
              <span>Vamos</span>
            </span>
            <span className="ln">
              <span>conversar</span>
            </span>
          </h2>
          <p className="lead contact-lead">Se um processo da sua área trava, demora ou depende de trabalho manual, me chama.</p>
          <ul className="channels">
            <li>
              <a href={CONTACT.linkedin.href} target="_blank" rel="noopener noreferrer">
                <small className="mono">LinkedIn</small>
                <b>{CONTACT.linkedin.label}</b>
                <span className="go" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
            <li>
              <div className="ch-row">
                <small className="mono">E-mail</small>
                <b>
                  <a href={CONTACT.email.href}>{CONTACT.email.label}</a>
                </b>
                <CopyButton value={CONTACT.email.label} />
              </div>
            </li>
            <li>
              <a href={CONTACT.whatsapp.href} target="_blank" rel="noopener noreferrer">
                <small className="mono">WhatsApp</small>
                <b>{CONTACT.whatsapp.label}</b>
                <span className="go" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          </ul>
        </div>
        {/* Âncora das esferas no fim: as partículas voltam a formar a bola aqui */}
        <div className="contact-stage" id="contactStage" aria-hidden="true" />
      </div>
    </section>
  );
}
