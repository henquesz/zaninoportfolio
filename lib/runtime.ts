/**
 * Pequeno registro de funções que o orquestrador (Experience) publica para os componentes,
 * sem precisar de contexto React. Ex.: o botão "voltar ao topo" chama runtime.scrollTo('top').
 */
export const runtime: { scrollTo: (id: string) => void } = {
  scrollTo: (id) => {
    const el = id === 'top' ? document.body : document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  },
};
