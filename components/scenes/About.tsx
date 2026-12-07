import { SERVICES } from '@/lib/content';
import ServiceIcon from '@/components/ServiceIcon';

export default function About() {
  return (
    <div className="scene scene-about" data-scene="about">
      <div className="about-left">
        <p className="kicker mono">
          <span className="kn">02</span>Sobre
        </p>
        <h2 className="display about-title">
          <span className="ln">
            <span>De dev full stack</span>
          </span>
          <span className="ln">
            <span>a Tech Lead</span>
          </span>
        </h2>
        <p className="lead about-lead">
          Comecei como desenvolvedor full stack em consultoria, atendendo clientes com problemas de todo tipo. Passei para
          engenharia e arquitetura de projetos e depois para dados. Hoje lidero tecnologia na eba! Benefícios, nos processos de
          vendas e operação.
        </p>
      </div>
      <ul className="services">
        {SERVICES.map((s) => (
          <li className="service" key={s.title}>
            <i className="svc-rule" />
            <ServiceIcon kind={s.icon} />
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
        <li className="services-end" aria-hidden="true">
          <i className="svc-rule" />
        </li>
      </ul>
    </div>
  );
}
