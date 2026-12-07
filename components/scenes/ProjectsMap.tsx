import { PROJECT_GROUPS } from '@/lib/content';

export default function ProjectsMap() {
  return (
    <div className="scene scene-projects" id="projetos" data-scene="projects">
      <div className="pj-head">
        <p className="kicker mono">
          <span className="kn">03</span>Projetos
        </p>
        <h2 className="display pj-title">
          <span className="ln">
            <span>Projetos na</span>
          </span>
          <span className="ln">
            <span>eba! Benefícios</span>
          </span>
        </h2>
        <p className="lead pj-lead">
          Quatro entregas de RevOps: duas no comercial, para gerar e destravar propostas, e duas na operação, para reduzir
          chamados.
        </p>
      </div>
      <div className="pmap">
        {PROJECT_GROUPS.map((g) => (
          <div className="pmap-group" key={g.label}>
            <span className="mono pmap-gl">{g.label}</span>
            <div className="pmap-track">
              <i className="pmap-line" />
              {g.nodes.map((n) => (
                <div className="pmap-node" key={n.label}>
                  <span className="pdot" />
                  <b>{n.label}</b>
                  <span>{n.sub}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
