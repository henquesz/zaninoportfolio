import { PROJECT_GROUPS } from '@/lib/content';
import About from '@/components/scenes/About';
import Career from '@/components/scenes/Career';
import ProjectsMap from '@/components/scenes/ProjectsMap';
import Portal from '@/components/scenes/Portal';
import Lia from '@/components/scenes/Lia';
import Beni from '@/components/scenes/Beni';
import Central from '@/components/scenes/Central';

/**
 * Palco fixo: no desktop fica preso na tela e as cenas são "construídas" pelo scroll.
 * No mobile (ou com movimento reduzido) as cenas viram seções normais, uma abaixo da outra.
 * A caixa tem um tamanho de referência (1280 x 720) e é escalada para caber na janela.
 */
export default function Stage() {
  const nodes = PROJECT_GROUPS.flatMap((g) => g.nodes);
  return (
    <section className="stage" id="sobre" aria-label="Sobre e projetos">
      <div className="stage-pin" id="stagePin">
        <div className="stage-box" id="stageBox">
          <div className="proj-chrome" aria-hidden="true">
            <div className="pc-group">
              <span className="mono pc-g" id="pcGroup">
                {PROJECT_GROUPS[0].label}
              </span>
              <span className="pc-t" id="pcTitle">
                {PROJECT_GROUPS[0].title}
              </span>
            </div>
            <ol className="pc-track">
              {nodes.map((n, i) => (
                <li key={n.label} className={`${i === 0 ? 'is-on' : ''}${i === 2 ? ' gap' : ''}`}>
                  <i />
                  <span>{n.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <About />
          <Career />
          <ProjectsMap />
          <Portal />
          <Lia />
          <Beni />
          <Central />
        </div>
      </div>
    </section>
  );
}
