import { LIA_STEPS } from '@/lib/content';

export default function Lia() {
  return (
    <article className="scene scene-proj scene-lia" id="p-lia" data-scene="lia">
      <div className="flow-group mono">Comercial · Mais propostas, menos clientes parados</div>
      <div className="lia-grid">
        <div className="lia-left">
          <span className="mono tag">Lia · inteligência artificial</span>
          <h3 className="proj-title">IA que reativa clientes parados pelo WhatsApp</h3>
          <p className="proj-txt">
            A Lia lê o funil e encontra propostas paradas. Chama o cliente no WhatsApp, pergunta o que travou e passa a solução
            em poucos passos.
          </p>
          <div className="stat stat-inline">
            <i className="stat-rule" />
            <strong>Todo dia</strong>
            <span>procura clientes parados e puxa a conversa, sem ninguém da equipe</span>
          </div>
        </div>

        <div className="vsteps-wrap">
          <span className="vsteps-line" aria-hidden="true">
            <i />
          </span>
          <ol className="vsteps">
            {LIA_STEPS.map((s) => (
              <li key={s.title}>
                <i />
                <b>{s.title}</b>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="phone-col">
          <div className="phone">
            <div className="phone-h">
              <span className="av">L</span>
              <div>
                <b>Lia</b>
                <small>online</small>
              </div>
            </div>
            <div className="chat">
              <div className="msg in">Oi, Marina! A proposta da Empresa Exemplo está parada há 9 dias. Posso ajudar?</div>
              <div className="msg out">Oi! Travei no cadastro dos colaboradores.</div>
              <div className="msg in">
                Resolvo com você agora, são 3 passos:
                <ol>
                  <li>Abra o link do aceite</li>
                  <li>Envie a planilha modelo</li>
                  <li>Confirme os dados</li>
                </ol>
              </div>
              <div className="msg out">Pronto, deu certo!</div>
              <div className="msg sys">Proposta aceita. Cadastro em andamento.</div>
              <div className="typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
          <p className="sample">Conversa ilustrativa.</p>
        </div>
      </div>
    </article>
  );
}
