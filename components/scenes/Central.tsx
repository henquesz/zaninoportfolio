import { TRAIL_STEPS } from '@/lib/content';

export default function Central() {
  return (
    <article className="scene scene-proj scene-central" id="p-central" data-scene="central">
      <div className="flow-group mono">Operação · Menos chamados, suporte focado na causa</div>
      <div className="central-grid">
        <div className="central-left">
          <span className="mono tag">Central de ajuda · produto digital</span>
          <h3 className="proj-title">Central de ajuda em trilha: o cliente resolve sozinho</h3>
          <div className="stat stat-inline">
            <i className="stat-rule" />
            <strong>Zero</strong>
            <span>mensagens digitadas: o cliente escolhe a dúvida e recebe o passo a passo.</span>
          </div>
          <div className="trail-h">
            <h4>Como a trilha funciona</h4>
            <small className="mono">prévia simplificada</small>
          </div>
          <ol className="trail">
            {TRAIL_STEPS.map((s) => (
              <li key={s.title}>
                <i />
                <b>{s.title}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="app-col">
          <div className="app">
            <div className="app-bar">
              <span>Central de ajuda</span>
              <span className="crumb">
                <span className="crumb-a">Início</span>
                <span className="crumb-b">Uso o cartão</span>
                <span className="crumb-c">Desbloquear</span>
              </span>
            </div>
            <div className="app-screens">
              <section className="scr scr-1">
                <h5>Como podemos te ajudar hoje?</h5>
                <p>Escolha como você usa o benefício.</p>
                <div className="opt">
                  <b>Sou da empresa</b>
                  <span>Cadastros, cartões e cargas</span>
                </div>
                <div className="opt opt-pick">
                  <b>Uso o cartão</b>
                  <span>Desbloqueio, senha e saldo</span>
                </div>
              </section>
              <section className="scr scr-2">
                <h5>Primeiros passos</h5>
                <p>Do cartão na mão até a primeira compra.</p>
                {['Baixar o app', 'Desbloquear o cartão', 'Criar a senha', 'Conferir o saldo'].map((t, i) => (
                  <div className={`li${i === 1 ? ' li-pick' : ''}`} key={t}>
                    <i>{i + 1}</i>
                    {t}
                  </div>
                ))}
              </section>
              <section className="scr scr-3">
                <h5>Desbloquear o cartão</h5>
                <ol>
                  <li>Tenha o cartão em mãos</li>
                  <li>Informe CPF, validade e CVV</li>
                  <li>Pronto: cartão ativo na hora</li>
                </ol>
                <span className="done">Dúvida resolvida</span>
              </section>
            </div>
            <i className="tap" aria-hidden="true" />
          </div>
        </div>
      </div>
    </article>
  );
}
