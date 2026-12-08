/* ==========================================================================
   SEUS DADOS
   Edite aqui. Para adicionar um projeto novo, copie um bloco { ... } da
   lista PROJECTS e cole no topo. O site se monta sozinho.
   Depois de editar, rode  node ferramentas/html-estatico.mjs  para gravar a lista
   também no HTML (é o que buscadores e prévias de link leem).
   status: "no-ar" (público) | "pronto" (finalizado, uso próprio) | "construcao"
   media (opcional): imagem em assets/, shape "portrait" (print de celular) ou "landscape"
   featured: true  -> entra na vitrine do topo (precisa de media). Ideal: 3 a 5 projetos.
   category        -> grupo no índice "Todos os projetos" (veja CATEGORIES abaixo).
   Com mais de 8 projetos, o índice ganha filtros por categoria sozinho.
   ========================================================================== */

const PROFILE = {
  brand: "Holeshot",
  // como o nome se divide nas linhas gigantes do topo
  brandLines: ["Hole", "shot"],
  role: "Portfólio de projetos",
  intro:
    "Construo produtos digitais, ferramentas e marcas, do zero até estar no ar. Este é o registro de tudo que já saiu do papel e do que está saindo agora.",
  email: "holeshot.lab@proton.me",
  location: "Brasil",
  timezone: "America/Sao_Paulo",
  links: [
    { label: "GitHub", url: "https://github.com/holeshotlab" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/joao-lucas-mello/" },
  ],
};

const PROJECTS = [
  {
    title: "Telhado Solar",
    category: "Sites",
    featured: true,
    kind: "Estudo de caso: landing page com simulador",
    year: 2026,
    status: "no-ar",
    summary:
      "Landing page para uma instaladora de energia solar, com marca fictícia. A pessoa digita a conta de luz e vê na hora a economia, quantas placas precisa e em quanto tempo o sistema se paga. O botão do WhatsApp já leva esses números, e a instaladora recebe um contato qualificado em vez de um “quanto custa?”.",
    stack: ["Direção visual", "Simulador", "HTML, CSS e JavaScript", "Cloudflare"],
    url: "projetos/telhado-solar/",
    urlLabel: "Ler o estudo de caso",
    media: {
      src: "projetos/telhado-solar/img/04-final.webp",
      alt: "Versão final da Telhado Solar no computador: foto de um bairro com placas solares, o título “Sua conta de luz pode trabalhar a seu favor” e o cartão com R$ 351 por mês de economia e o botão de pedir orçamento no WhatsApp.",
      shape: "landscape",
    },
  },
  {
    title: "Dossiês",
    category: "Publicação",
    featured: true,
    kind: "Publicação interativa sobre games",
    year: 2026,
    status: "construcao",
    summary:
      "Uma série sobre as histórias que os games esqueceram, um dossiê por mês. Cada um é uma página para explorar, com pesquisa, ficha técnica e fontes, e vira vídeo no Bit Perdido. O primeiro conta como a Tectoy fez a Sega vencer a Nintendo no Brasil.",
    stack: ["Pesquisa", "Texto", "Design interativo", "Canvas"],
    url: "dossies/",
    urlLabel: "Ler os dossiês",
    media: {
      src: "assets/dossies.webp",
      alt: "Capa do dossiê da Tectoy: o título TECTOY em branco na frente de uma tela de TV com 132 cartuchos em pixel art.",
      shape: "landscape",
    },
  },
  {
    title: "Contado",
    category: "Apps",
    featured: true,
    kind: "App de finanças para celular",
    year: 2026,
    status: "no-ar",
    summary:
      "App para quem quer sair do liso, um real de cada vez. Anota um gasto em dois toques, conta os dias seguidos de hábito e acompanha metas como a reserva de emergência. Os valores ficam só no celular: sem conta e sem assinatura. Nasceu do Caixa Preta, um organizador financeiro que eu usava no computador.",
    stack: ["Web app para celular", "Hábitos e metas", "Dados só no aparelho"],
    url: "https://contadoapp.netlify.app/",
    urlLabel: "Abrir o app",
    media: {
      src: "assets/contado.webp",
      alt: "Tela inicial do Contado: quanto está livre pra gastar no mês, dias seguidos anotando, reserva de emergência e próxima missão.",
      shape: "portrait",
    },
  },
  {
    title: "Bit Perdido",
    category: "Conteúdo",
    featured: true,
    kind: "Canal no YouTube",
    year: 2026,
    status: "no-ar",
    summary:
      "Canal sobre as histórias que a tecnologia esqueceu de contar: games, hardware e IA, com vídeo novo toda semana. Identidade própria, do logo às thumbnails.",
    stack: ["YouTube", "Roteiro", "Vídeo", "Identidade visual"],
    url: "https://www.youtube.com/@bitperdidotv",
    urlLabel: "Ver o canal",
    media: {
      src: "assets/bit-perdido.webp",
      alt: "Página do canal Bit Perdido no YouTube, com o banner da marca e as thumbnails dos vídeos sobre Sega, GTA e o jogo enterrado em 1983.",
      shape: "landscape",
    },
  },
  {
    title: "Recorte",
    category: "Marcas e produtos",
    featured: true,
    kind: "Marca e produto digital",
    year: 2026,
    status: "no-ar",
    summary:
      "Kit de estudos de 324 páginas para a prova de Policial Penal de Pernambuco. Criei a marca, a frase “Só o que cai.”, a página de vendas, uma página gratuita de entrada, a sequência de e-mails e os criativos de anúncio.",
    stack: ["Branding", "Copy", "Funil de vendas", "E-mail marketing", "Cloudflare Pages"],
    url: "https://recorteconcursos.pages.dev",
    urlLabel: "Visitar o site",
    media: {
      src: "assets/recorte.webp",
      alt: "Página de vendas do Recorte: título “Só o que cai na prova de Policial Penal de PE”, botão do kit por R$ 27 e a capa do material em PDF.",
      shape: "landscape",
    },
  },
  {
    title: "Otimizar PC",
    category: "Ferramentas",
    kind: "Ferramenta para Windows",
    year: 2026,
    status: "pronto",
    summary:
      "Script que deixa um Windows novo pronto para trabalhar em minutos: limpa, otimiza, configura o terminal e guarda um backup de tudo que mudou.",
    stack: ["PowerShell", "Windows Terminal"],
    url: "",
  },
  {
    title: "Canal IA",
    category: "Conteúdo",
    kind: "Canal de conteúdo",
    year: 2026,
    status: "construcao",
    summary: "Canal de vídeos produzido com inteligência artificial, do roteiro à edição.",
    stack: ["IA generativa", "Vídeo"],
    url: "",
  },
];

/* Ordem dos grupos no índice. Categoria nova? Acrescente aqui. */
const CATEGORIES = ["Sites", "Publicação", "Apps", "Conteúdo", "Marcas e produtos", "Ferramentas"];

/* As etapas de um projeto, na ordem em que acontecem. Aparecem na seção Sobre. */
const CAPABILITIES = [
  { title: "Ideia", items: ["Pesquisa e validação", "Oferta e preço", "Plano de lançamento"] },
  { title: "Marca", items: ["Nome e identidade", "Tom de voz", "Criativos"] },
  { title: "Produto", items: ["Site e página de vendas", "App ou ferramenta", "Conteúdo e vídeo"] },
  { title: "Lançamento", items: ["Funil e e-mails", "Anúncios", "Ajustes com dados"] },
];
