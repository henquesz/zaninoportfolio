import { BENI_BARS } from '@/lib/content';

export default function Beni() {
  return (
    <article className="scene scene-proj scene-beni" id="p-beni" data-scene="beni">
      <div className="flow-group mono">Operação · Menos chamados, suporte focado na causa</div>
      <div className="proj-top">
        <div className="proj-intro">
          <span className="mono tag">Beni · análise de dados + IA</span>
          <h3 className="proj-title">IA de atendimento que resolve mais da metade dos chamados</h3>
          <p className="proj-txt">
            Analisei os dados de atendimento para achar os motivos mais frequentes, montei um plano de resolução e reescrevi a
            base de conhecimento da Beni a partir dele.
          </p>
        </div>
        <div className="stat">
          <i className="stat-rule" />
          <strong>
            <em data-count="57">57</em>%
          </strong>
          <span>dos chamados resolvidos pela IA. A equipe de suporte passou a tratar a origem dos problemas.</span>
        </div>
      </div>

      <div className="proj-demos demos-beni">
        <div className="card card-bars">
          <div className="card-h">
            <h4>1. Dados: motivos por volume</h4>
            <small className="mono">ilustrativo</small>
          </div>
          <div className="hbars">
            {BENI_BARS.map((w, i) => (
              <div className={`hbar${i < 3 ? ' top' : ''}`} key={i}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <i style={{ ['--w' as string]: w }} />
              </div>
            ))}
          </div>
          <p className="sample">Os maiores motivos viraram o plano de ação e o conteúdo da IA.</p>
        </div>
        <div className="card card-waffle">
          <div className="card-h">
            <h4>2. IA: chamados resolvidos</h4>
          </div>
          <div className="waffle-wrap">
            <div className="waffle" aria-hidden="true">
              {Array.from({ length: 100 }, (_, i) => (
                <i key={i} className={i < 57 ? 'on' : ''} />
              ))}
            </div>
            <div className="waffle-txt">
              <b>
                <em data-count="57">57</em> de cada 100
              </b>
              <p>chamados terminam na IA, sem fila de atendimento.</p>
            </div>
          </div>
          <p className="sample">Cada quadrado é 1% dos chamados.</p>
        </div>
      </div>
    </article>
  );
}
