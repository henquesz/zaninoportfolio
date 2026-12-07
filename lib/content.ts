export type NavId = 'top' | 'metodo' | 'sobre' | 'projetos' | 'contato';

export const NAV: { id: NavId; label: string; n: string }[] = [
  { id: 'metodo', label: 'Método', n: '01' },
  { id: 'sobre', label: 'Sobre', n: '02' },
  { id: 'projetos', label: 'Projetos', n: '03' },
  { id: 'contato', label: 'Contato', n: '04' },
];

export const METHOD_STEPS = [
  {
    title: 'Dados perdidos',
    text: 'A informação costuma existir, dividida entre planilhas, sistemas e o dia a dia da equipe.',
  },
  {
    title: 'Engenharia de dados',
    text: 'Junto as fontes, limpo e organizo tudo em uma base confiável.',
  },
  {
    title: 'Análise de dados',
    text: 'Comparo os dados com o processo real para ver onde ele trava, demora ou se repete.',
  },
  {
    title: 'Problema ou oportunidade',
    text: 'Defino a causa da falha ou o gargalo do processo, com o tamanho do impacto.',
  },
  {
    title: 'Engenharia da solução',
    text: 'Construo o que resolve: software sob medida, integração via API ou automação, conforme o problema pede.',
  },
  {
    title: 'Entrega com guia',
    text: 'Cada entrega vem com um guia de uso. Se é uma ferramenta, ensino a usar. Se é um painel, ensino a ler os números.',
  },
] as const;

export const SERVICES = [
  { icon: 'diagnostico', title: 'Diagnóstico com dados', text: 'Mostro onde um processo falha ou perde tempo, com números.' },
  { icon: 'software', title: 'Software sob medida', text: 'Sistemas feitos para o problema do negócio, da primeira versão à produção.' },
  { icon: 'processos', title: 'Melhoria de processos', text: 'Processos que já funcionam, mais rápidos e com menos trabalho manual.' },
  { icon: 'automacao', title: 'Automação e integrações', text: 'Sistemas trocando dados via API, sem retrabalho.' },
] as const;

export type ServiceIcon = (typeof SERVICES)[number]['icon'];

export const CAREER = [
  { tag: 'Konecta · consultoria', title: 'Dev full stack', text: 'Anos atendendo clientes em várias stacks e tipos de problema.', order: 0 },
  { tag: 'GNX · consultoria', title: 'Engenharia e arquitetura', text: 'Passei a desenhar a estrutura dos projetos, além do código.', order: 0.4 },
  { tag: 'Freelance', title: 'Clientes próprios', text: 'Projetos de ponta a ponta. A eba! era cliente e me contratou.', order: 0.75 },
  { tag: 'eba! Benefícios · atual', title: 'Tech Lead', text: 'Dados e tecnologia aplicados aos processos de vendas e operação.', order: 1, now: true },
] as const;

export interface ProjectGroup {
  label: string;
  title: string;
  nodes: { label: string; sub: string }[];
}

export const PROJECT_GROUPS: ProjectGroup[] = [
  {
    label: 'Comercial',
    title: 'Mais propostas, menos clientes parados',
    nodes: [
      { label: 'Proposta', sub: 'Portal Máquina de Vendas' },
      { label: 'Follow-up', sub: 'Lia, IA no WhatsApp' },
    ],
  },
  {
    label: 'Operação',
    title: 'Menos chamados, suporte focado na causa',
    nodes: [
      { label: 'Atendimento', sub: 'Beni, IA de suporte' },
      { label: 'Autoatendimento', sub: 'Central de ajuda' },
    ],
  },
];

export const LIA_STEPS = [
  { title: 'Detecta', text: 'Lê o sistema e identifica quem travou no funil.' },
  { title: 'Chama', text: 'Abre a conversa no WhatsApp.' },
  { title: 'Entende', text: 'Descobre o que está impedindo o avanço.' },
  { title: 'Resolve', text: 'Passa a solução em poucos passos.' },
] as const;

export const TRAIL_STEPS = [
  { title: 'Diz quem é', text: 'Empresa (RH) ou quem usa o cartão. Cada perfil tem sua trilha.' },
  { title: 'Segue a trilha', text: 'Etapas na ordem em que acontecem, do primeiro acesso ao dia a dia.' },
  { title: 'Recebe o passo a passo', text: 'Instruções curtas, com o caminho exato no sistema.' },
  { title: 'Resolve sozinho', text: 'Sem abrir chamado e sem digitar nada.' },
] as const;

export const CONTACT = {
  linkedin: { label: 'linkedin.com/in/henriquezanino', href: 'https://www.linkedin.com/in/henriquezanino' },
  email: { label: 'henriquezanino26@gmail.com', href: 'mailto:henriquezanino26@gmail.com' },
  whatsapp: { label: '(11) 96704-0751', href: 'https://wa.me/5511967040751' },
} as const;

/** Relatórios: grade de 25 x 16 = 400 vendedores; a região 3 ocupa 3 colunas (48 vendedores). */
export const REPORT_GRID = { cols: 25, rows: 16, regionCols: [11, 12, 13], you: { col: 12, row: 6 } } as const;

/** Beni: barras ilustrativas (proporções) de motivos por volume. */
export const BENI_BARS = [1, 0.78, 0.6, 0.41, 0.3, 0.2] as const;
