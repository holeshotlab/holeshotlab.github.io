/* Holeshot · ferramentas para agentes de IA (WebMCP).
   Camada opcional: sem suporte no navegador, nada acontece e o site segue igual.
   Todas as ferramentas só leem dados/holeshot.json ou preparam um texto. Nenhuma envia nada. */
/* Nas páginas em inglês, os dados, os textos e os endereços também são em inglês. */
const INGLES = globalThis.document?.documentElement.lang === 'en';
const t = (pt, en) => INGLES ? en : pt;
const DADOS = new URL(t('dados/holeshot.json', 'dados/holeshot.en.json'), import.meta.url);
const FORMULARIO = t('orcamento.html', 'en/quote.html');
let cache;
const dados = () => (cache ??= fetch(DADOS).then(r => {
  if (!r.ok) throw new Error(t('Informações indisponíveis. Leia a página ou fale com o estúdio.', 'Information unavailable. Read the page or contact the studio.'));
  return r.json();
}).catch(e => { cache = undefined; throw e; }));

const absoluto = caminho => new URL(caminho, import.meta.url).href;
const corta = (valor, max) => String(valor ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max);
const contato = e => ({ email: e.email, formulario: absoluto(FORMULARIO) });
const texto = description => ({ type: 'string', description });
const objeto = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const TIPOS = ['landing-page', 'site-sob-medida', 'projeto-especial', 'nao-sei'];
const saida = { type: 'object' };

export const ferramentas = [
  {
    name: 'get_studio_information',
    description: t('Informações oficiais da Holeshot, estúdio de web design: o que faz, para quem, processo de trabalho e canais de contato.', 'Official information about Holeshot, a web design studio: what it does, who it is for, work process and contact channels.'),
    inputSchema: objeto(), outputSchema: saida,
    async run() { const d = await dados(); return { ...d.estudio, processo: d.processo, contato: contato(d.estudio) }; }
  },
  {
    name: 'get_services',
    description: t('Lista os formatos de projeto da Holeshot, com resumo, prazo, preço inicial por região e manutenção. Use para comparar opções.', 'Lists Holeshot project formats, with summary, timeline, starting price by region and maintenance. Use it to compare options.'),
    inputSchema: objeto(), outputSchema: saida,
    async run() {
      const d = await dados();
      return { servicos: d.servicos.map(({ id, nome, resumo, tamanho, prazo, preco_texto, precos_iniciais }) => ({ id, nome, resumo, tamanho, prazo, preco_brasil: preco_texto, precos_iniciais })), manutencao: d.manutencao, fora_do_pacote: d.fora_do_pacote, condicoes: d.condicoes, regioes: d.regioes };
    }
  },
  {
    name: 'get_service_details',
    description: t('Detalhes de um formato de projeto: para quem serve, o que inclui, prazo, pagamento, quando escolher e preço inicial por região.', 'Details of one project format: who it is for, what it includes, timeline, payment, when to choose it and starting price by region.'),
    inputSchema: objeto({ id: { type: 'string', enum: TIPOS.slice(0, 3), description: t('Identificador devolvido por get_services.', 'Identifier returned by get_services.') } }, ['id']), outputSchema: saida,
    async run({ id }) {
      const d = await dados(), s = d.servicos.find(x => x.id === id);
      if (!s) return { erro: t('Serviço não encontrado.', 'Service not found.'), ids_validos: d.servicos.map(x => x.id) };
      return { ...s, fora_do_pacote: d.fora_do_pacote, condicoes: d.condicoes, pagina: absoluto(t('servicos.html#', 'en/services.html#') + s.id) };
    }
  },
  {
    name: 'get_portfolio_projects',
    description: t('Lista os projetos do portfólio da Holeshot com a situação de cada um (no ar ou ainda não publicado).', 'Lists the projects in the Holeshot portfolio with the status of each one (live or not yet published).'),
    inputSchema: objeto(), outputSchema: saida,
    async run() { const d = await dados(); return { projetos: d.projetos.map(({ id, nome, categoria, ano, situacao }) => ({ id, nome, categoria, ano, situacao })) }; }
  },
  {
    name: 'get_project_details',
    description: t('Detalhes de um projeto do portfólio: contexto, desafio, solução e endereço, quando houver.', 'Details of one portfolio project: context, challenge, solution and address, when available.'),
    inputSchema: objeto({ id: texto(t('Identificador devolvido por get_portfolio_projects.', 'Identifier returned by get_portfolio_projects.')) }, ['id']), outputSchema: saida,
    async run({ id }) {
      const d = await dados(), p = d.projetos.find(x => x.id === id);
      return p ? { ...p, pagina: absoluto(p.pagina) } : { erro: t('Projeto não encontrado.', 'Project not found.'), ids_validos: d.projetos.map(x => x.id) };
    }
  },
  {
    name: 'get_faq',
    description: t('Perguntas frequentes sobre conteúdo, prazo, celular, Google, manutenção e pagamento, com as respostas publicadas.', 'Frequent questions about content, timeline, mobile, Google, maintenance and payment, with the published answers.'),
    inputSchema: objeto({ assunto: texto(t('Opcional. Palavra para filtrar, por exemplo "prazo" ou "pagamento".', 'Optional. Word to filter by, for example "timeline" or "payment".')) }), outputSchema: saida,
    async run({ assunto } = {}) {
      const d = await dados(), limpa = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const termo = limpa(corta(assunto, 60));
      const achadas = d.perguntas.filter(p => limpa(p.assunto + ' ' + p.pergunta + ' ' + p.resposta).includes(termo));
      return achadas.length ? { perguntas: achadas } : { perguntas: [], assuntos: d.perguntas.map(p => p.assunto) };
    }
  },
  {
    name: 'prepare_project_inquiry',
    description: t('Prepara o texto de um pedido de orçamento e um link para o formulário já preenchido. NÃO envia nada: a pessoa abre o formulário, confere e envia. Não inclua nome, telefone, e-mail nem outros dados pessoais.', 'Prepares the text of a quote request and a link to the form already filled in. It does NOT send anything: the person opens the form, reviews it and sends it. Do not include name, phone, email or other personal data.'),
    inputSchema: objeto({
      tipo: { type: 'string', enum: TIPOS, description: t('Formato do projeto. Use "nao-sei" quando houver dúvida.', 'Project format. Use "nao-sei" when unsure.') },
      objetivo: texto(t('O que o site precisa conseguir, em uma frase.', 'What the website needs to achieve, in one sentence.')),
      descricao: texto(t('O que o negócio faz e o que precisa, em poucas frases.', 'What the business does and what it needs, in a few sentences.'))
    }, ['tipo', 'descricao']), outputSchema: saida, conteudoDeTerceiros: true,
    async run({ tipo, objetivo, descricao }) {
      const d = await dados(), tp = TIPOS.includes(tipo) ? tipo : 'nao-sei';
      const nome = d.servicos.find(s => s.id === tp)?.nome ?? t('Ainda não sei', 'Not sure yet');
      const obj = corta(objetivo, 200), desc = corta(descricao, 1200);
      if (!desc) return { erro: t('Falta a descrição do que o negócio precisa.', 'The description of what the business needs is missing.') };
      const link = new URL(FORMULARIO, import.meta.url);
      link.hash = new URLSearchParams({ tipo: tp, objetivo: obj, descricao: desc }).toString();
      return {
        enviado: false,
        mensagem: [`${t('Tipo de projeto', 'Project type')}: ${nome}`, obj && `${t('Objetivo', 'Goal')}: ${obj}`, `${t('O que o negócio precisa', 'What the business needs')}: ${desc}`].filter(Boolean).join('\n'),
        formulario_preenchido: link.href,
        proximo_passo: t('Abrir o formulário, completar nome e e-mail, conferir o texto e enviar.', 'Open the form, add name and email, review the text and send it.'),
        contato: contato(d.estudio)
      };
    }
  }
];

/* A API ainda muda de nome. Chrome e Edge usam document.modelContext; versões antigas, navigator.modelContext;
   o rascunho atual, window.toolManager com os textos em naturalLanguageProperties. */
export async function registrar(alvo = globalThis) {
  const annotations = f => ({ readOnlyHint: true, untrustedContentHint: !!f.conteudoDeTerceiros });
  const execute = f => async entrada => {
    try { return await f.run(entrada ?? {}); } catch (e) { return { erro: e.message }; }
  };
  const novo = alvo.toolManager, atual = alvo.document?.modelContext ?? alvo.navigator?.modelContext;
  const api = novo?.registerTool ? novo : atual?.registerTool ? atual : null;
  if (!api) return 0;
  let total = 0;
  for (const f of ferramentas) {
    const textos = { description: f.description, inputSchema: f.inputSchema, annotations: annotations(f) };
    try {
      await api.registerTool(api === novo
        ? { name: f.name, naturalLanguageProperties: { ...textos, outputSchema: f.outputSchema }, execute: execute(f) }
        : { name: f.name, ...textos, execute: execute(f) });
      total++;
    } catch { /* recurso experimental: falhar aqui não pode afetar a página */ }
  }
  return total;
}
registrar();
