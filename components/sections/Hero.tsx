const LINES = [
  { text: 'Com dados,', accent: false },
  { text: 'descubro', accent: false },
  { text: 'problemas.', accent: false },
  { text: 'Com tecnologia,', accent: true },
  { text: 'crio soluções.', accent: true },
];

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="kicker mono hero-kicker">Tech Lead · RevOps · Dados</p>
          <h1 className="hero-title" aria-label="Com dados, descubro problemas. Com tecnologia, crio soluções.">
            {LINES.map((l) => (
              <span key={l.text} className={`ln${l.accent ? ' accent' : ''}`} aria-hidden="true">
                <span>{l.text}</span>
              </span>
            ))}
          </h1>
          <p className="hero-lead">
            <strong>Henrique Zanino</strong>, Tech Lead na <strong>eba! Benefícios</strong>. Encontro nos dados onde um
            processo trava ou perde dinheiro e construo o sistema, a integração ou a automação que resolve.
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#projetos" data-nav="projetos">
              Ver projetos
            </a>
            <a className="btn btn-ghost" href="#metodo" data-nav="metodo">
              Como trabalho
            </a>
          </div>
        </div>
        {/* Âncora das esferas 3D (o WebGL lê o retângulo deste elemento) */}
        <div className="hero-stage" id="heroStage" aria-hidden="true" />
      </div>
      <div className="wrap hero-foot mono" aria-hidden="true">
        <span>Role para ver o método</span>
        <span className="scroll-ind">
          <i />
        </span>
        <span>São Paulo · BR</span>
      </div>
    </section>
  );
}
