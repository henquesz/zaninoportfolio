import { CAREER } from '@/lib/content';

export const CAREER_DOTS = 40;

export default function Career() {
  return (
    <div className="scene scene-career" data-scene="career">
      <p className="kicker mono career-kicker">
        <span className="kn">02</span>Trajetória
      </p>
      <div className="career-wrap">
        <div className="career-line" aria-hidden="true">
          <i />
        </div>
        <ol className="career">
          {CAREER.map((c) => (
            <li className={`cstep${'now' in c && c.now ? ' is-now' : ''}`} data-order={c.order} key={c.title}>
              {/* Do espalhado ao organizado: cada etapa tem os pontos um pouco mais em ordem */}
              <div className="cdots" aria-hidden="true">
                {Array.from({ length: CAREER_DOTS }, (_, i) => (
                  <i key={i} />
                ))}
              </div>
              <span className="cnode" />
              <span className="mono ctag">{c.tag}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
