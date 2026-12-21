/* Holeshot · ferramentas para agentes de IA (WebMCP).
   Camada opcional: sem suporte no navegador, nada acontece e o site segue igual.
   Todas as ferramentas só leem dados/holeshot.json ou preparam um texto. Nenhuma envia nada. */
const ESPERA = new URL('dados/holeshot.json', import.meta.url);
let cache;
const dados = () => (cache ??= fetch(ESPERA).then(r => {
  if (!r.ok) throw new Error('Informações indisponíveis. Leia a página ou fale com o estúdio.');
  return r.json();
}).catch(e => { cache = undefined; throw e; }));

const absoluto = caminho => new URL(caminho, import.meta.url).href;
const corta = (valor, max) => String(valor ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, max);
const contato = e => ({ email: e.email, formulario: absoluto('orcamento.html') });
const texto = description => ({ type: 'string', description });
const objeto = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const TIPOS = ['landing-page', 'site-sob-medida', 'projeto-especial', 'nao-sei'];
const saida = { type: 'object' };

export const ferramentas = [
  {
    name: 'get_studio_information',
    description: 'Informações oficiais da Holeshot, estúdio de web design: o que faz, para quem, processo de trabalho e canais de contato.',
    inputSchema: objeto(), outputSchema: saida,
    async run() { const d = await dados(); return { ...d.estudio, processo: d.processo, contato: contato(d.estudio) }; }
  },
  {
    name: 'get_services',
    description: 'Lista os formatos de projeto da Holeshot, com resumo, prazo, preço inicial publicado para o Brasil e manutenção. Use para comparar opções.',
    inputSchema: objeto(), outputSchema: saida,
    async run() {
      const d = await dados();
      return { servicos: d.servicos.map(({ id, nome, resumo, tamanho, prazo, preco_texto }) => ({ id, nome, resumo, tamanho, prazo, preco_brasil: preco_texto })), manutencao: d.manutencao, fora_do_pacote: d.fora_do_pacote, condicoes: d.condicoes, precos_de_outros_paises: absoluto('index.html#precos') };
    }
  },
  {
    name: 'get_service_details',
    description: 'Detalhes de um formato de projeto: para quem serve, o que inclui, prazo, pagamento, quando escolher e preço inicial no Brasil.',
    inputSchema: objeto({ id: { type: 'string', enum: TIPOS.slice(0, 3), description: 'Identificador devolvido por get_services.' } }, ['id']), outputSchema: saida,
    async run({ id }) {
      const d = await dados(), s = d.servicos.find(x => x.id === id);
      if (!s) return { erro: 'Serviço não encontrado.', ids_validos: d.servicos.map(x => x.id) };
      return { ...s, fora_do_pacote: d.fora_do_pacote, condicoes: d.condicoes, pagina: absoluto('servicos.html#' + s.id) };
    }
  },
  {
    name: 'get_portfolio_projects',
    description: 'Lista os projetos do portfólio da Holeshot com a situação de cada um (no ar ou ainda não publicado).',
    inputSchema: objeto(), outputSchema: saida,
    async run() { const d = await dados(); return { projetos: d.projetos.map(({ id, nome, categoria, ano, situacao }) => ({ id, nome, categoria, ano, situacao })) }; }
  },
  {
    name: 'get_project_details',
    description: 'Detalhes de um projeto do portfólio: contexto, desafio, solução e endereço, quando houver.',
    inputSchema: objeto({ id: texto('Identificador devolvido por get_portfolio_projects.') }, ['id']), outputSchema: saida,
    async run({ id }) {
      const d = await dados(), p = d.projetos.find(x => x.id === id);
      return p ? { ...p, pagina: absoluto(p.pagina) } : { erro: 'Projeto não encontrado.', ids_validos: d.projetos.map(x => x.id) };
    }
  },
  {
    name: 'get_faq',
    description: 'Perguntas frequentes sobre conteúdo, prazo, celular, Google, manutenção e pagamento, com as respostas publicadas.',
    inputSchema: objeto({ assunto: texto('Opcional. Palavra para filtrar, por exemplo "prazo" ou "pagamento".') }), outputSchema: saida,
    async run({ assunto } = {}) {
      const d = await dados(), limpa = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const termo = limpa(corta(assunto, 60));
      const achadas = d.perguntas.filter(p => limpa(p.assunto + ' ' + p.pergunta + ' ' + p.resposta).includes(termo));
      return achadas.length ? { perguntas: achadas } : { perguntas: [], assuntos: d.perguntas.map(p => p.assunto) };
    }
  },
  {
    name: 'prepare_project_inquiry',
    description: 'Prepara o texto de um pedido de orçamento e um link para o formulário já preenchido. NÃO envia nada: a pessoa abre o formulário, confere e envia. Não inclua nome, telefone, e-mail nem outros dados pessoais.',
    inputSchema: objeto({
      tipo: { type: 'string', enum: TIPOS, description: 'Formato do projeto. Use "nao-sei" quando houver dúvida.' },
      objetivo: texto('O que o site precisa conseguir, em uma frase.'),
      descricao: texto('O que o negócio faz e o que precisa, em poucas frases.')
    }, ['tipo', 'descricao']), outputSchema: saida, conteudoDeTerceiros: true,
    async run({ tipo, objetivo, descricao }) {
      const d = await dados(), t = TIPOS.includes(tipo) ? tipo : 'nao-sei';
      const nome = d.servicos.find(s => s.id === t)?.nome ?? 'Ainda não sei';
      const obj = corta(objetivo, 200), desc = corta(descricao, 1200);
      if (!desc) return { erro: 'Falta a descrição do que o negócio precisa.' };
      const link = new URL('orcamento.html', import.meta.url);
      link.hash = new URLSearchParams({ tipo: t, objetivo: obj, descricao: desc }).toString();
      return {
        enviado: false,
        mensagem: [`Tipo de projeto: ${nome}`, obj && `Objetivo: ${obj}`, `O que o negócio precisa: ${desc}`].filter(Boolean).join('\n'),
        formulario_preenchido: link.href,
        proximo_passo: 'Abrir o formulário, completar nome e e-mail, conferir o texto e enviar.',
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
