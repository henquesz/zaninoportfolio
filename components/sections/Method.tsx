import { METHOD_STEPS } from '@/lib/content';

export default function Method() {
  return (
    <>
      <section className="method-head" id="metodo">
        <div className="wrap method-head-grid">
          <p className="kicker mono">
            <span className="kn">01</span>Método
          </p>
          <h2 className="display method-title">
            <span className="ln">
              <span>Como eu</span>
            </span>
            <span className="ln">
              <span>trabalho</span>
            </span>
          </h2>
          <p className="lead method-lead">
            Seis etapas, do dado espalhado até a solução em uso. Vale para corrigir uma falha ou para acelerar um processo que
            já funciona.
          </p>
        </div>
      </section>

      <section className="method" id="methodPin" aria-label="Etapas do método">
        <div className="wrap method-grid">
          <div className="method-visual">
            {/* Moldura do "laboratório": as partículas 3D são desenhadas dentro deste retângulo */}
            <div className="panel" id="methodPanel" aria-hidden="true">
              <i className="crn tl" />
              <i className="crn tr" />
              <i className="crn bl" />
              <i className="crn br" />
              <span className="hud hud-tl mono" id="hudFig">
                fig. 01 — dados perdidos
              </span>
              <span className="hud hud-tr mono" id="hudXY">
                x 0.00 · y 0.00
              </span>
              <span className="hud hud-bl mono" id="hudN">
                n = 2.400 pontos
              </span>
              <span className="hud hud-br mono" id="hudStep">
                1/6
              </span>
            </div>
            <div className="progress" aria-hidden="true">
              <div className="dashes">
                {METHOD_STEPS.map((s) => (
                  <i key={s.title}>
                    <b />
                  </i>
                ))}
              </div>
              <span className="mono" id="stepLabel">
                Etapa 1 de 6 · Dados perdidos
              </span>
            </div>
          </div>

          <div className="method-steps">
            {METHOD_STEPS.map((s, i) => (
              <article className="step" data-step={i} key={s.title}>
                <span className="step-num mono" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mono step-tag">Etapa {i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
