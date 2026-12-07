import { REPORT_GRID } from '@/lib/content';

const FIELDS = [
  { label: 'Empresa', value: 'Empresa Exemplo Ltda' },
  { label: 'Colaboradores', value: '32' },
  { label: 'Produtos', value: 'Benefício + adicional' },
];

const RULES = ['Faixa até 50 colaboradores', 'Preço do produto adicional', 'Condição da região'];

export default function Portal() {
  const { cols, rows, regionCols, you } = REPORT_GRID;
  return (
    <article className="scene scene-proj scene-portal" id="p-portal" data-scene="portal">
      <div className="flow-group mono">Comercial · Mais propostas, menos clientes parados</div>
      <div className="proj-top">
        <div className="proj-intro">
          <span className="mono tag">Portal Máquina de Vendas · software</span>
          <h3 className="proj-title">Portal que leva a proposta do vendedor ao e-mail do cliente em poucos cliques</h3>
          <p className="proj-txt">
            Um portal único para os 400 vendedores. O orçamento sai calculado por regras, a proposta vai direto para o cliente
            e cada nível de gestão vê os próprios relatórios.
          </p>
        </div>
        <div className="stat">
          <i className="stat-rule" />
          <strong>
            <em data-count="1000">1.000</em>+
          </strong>
          <span>propostas já geradas pela plataforma</span>
        </div>
      </div>

      <div className="proj-demos demos-portal">
        <div className="card card-quote">
          <div className="card-h">
            <h4>Orçamento automático por regras</h4>
            <small className="mono">dados ilustrativos</small>
          </div>
          <div className="win">
            <div className="win-bar">
              <span>Nova proposta</span>
              <span>Portal Máquina de Vendas</span>
            </div>
            <div className="win-body">
              <div className="form">
                {FIELDS.map((f) => (
                  <div className="fgroup" key={f.label}>
                    <label>{f.label}</label>
                    <div className="field">
                      <i data-type={f.value}>{f.value}</i>
                      <b className="caret" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="rules">
                <span className="rules-h">Regras aplicadas</span>
                {RULES.map((r) => (
                  <div className="rule" key={r}>
                    <span className="chk" />
                    {r}
                  </div>
                ))}
                <div className="quote-total">
                  <span>Orçamento pronto</span>
                  <b>
                    R$ <em data-count="1240">1.240</em>/mês
                  </b>
                </div>
              </div>
            </div>
            <div className="win-foot">
              <span className="btn-send">Enviar proposta</span>
              <span className="send-path">
                <i className="send-line" />
                <i className="send-dot" />
              </span>
              <span className="inbox">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6H3v-6z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="send-state">
                <span className="ok">Enviada</span>
                <span className="recv">Na caixa do cliente</span>
              </span>
            </div>
          </div>
        </div>

        <div className="card card-reports">
          <div className="card-h">
            <h4>Relatórios por nível de acesso</h4>
            <div className="seg" aria-hidden="true">
              <i className="seg-pill" />
              <span className="seg-a">Vendedor</span>
              <span className="seg-b">Gestão</span>
            </div>
          </div>
          <div className="dotgrid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} aria-hidden="true">
            {Array.from({ length: cols * rows }, (_, i) => {
              const c = i % cols;
              const r = Math.floor(i / cols);
              const region = (regionCols as readonly number[]).includes(c);
              const isYou = c === you.col && r === you.row;
              return <i key={i} className={`${region ? 'rg' : ''}${isYou ? ' you' : ''}`} />;
            })}
          </div>
          <div className="rep-cap">
            <span className="rep-swap">
              <span className="rep-a">O vendedor vê os relatórios da sua região.</span>
              <span className="rep-b">Gerentes e diretoria veem o todo.</span>
            </span>
            <b className="rep-swap">
              <span className="rep-a">Região 3 · 48 vendedores</span>
              <span className="rep-b">Todas as regiões · 400 vendedores</span>
            </b>
          </div>
          <p className="sample">Cada ponto é um dos 400 vendedores. Gerentes e diretoria enxergam o todo.</p>
        </div>
      </div>
    </article>
  );
}
