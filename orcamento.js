/* Holeshot · pedido de orçamento. Os dados só saem da página quando a pessoa envia.
   Com data-chave, o pedido vai ao e-mail do estúdio pelo Web3Forms. Sem a chave, ou se o envio falhar,
   a página mostra o texto pronto para seguir pelo e-mail da própria pessoa. */
(() => {
  const el = id => document.getElementById(id);
  const form = el('pedido'), resultado = el('resultado'), enviado = el('enviado'), texto = el('mensagem'), aviso = el('aviso');
  const { chave, email: destino } = form.dataset, agora = el('enviar-agora');
  const botoes = [form.querySelector('[type=submit]'), agora];
  const campo = nome => form.elements[nome];
  const valor = nome => campo(nome).value.trim();
  form.hidden = false;

  /* Preenchimento pelo link (botões de preço e agentes). Fica depois do #, que não vai para o servidor. */
  const preenche = () => {
    const p = new URLSearchParams(location.hash.slice(1));
    const tipo = form.querySelector(`input[name=tipo][value="${CSS.escape(p.get('tipo') ?? '')}"]`);
    if (tipo) tipo.checked = true;
    [['objetivo', 200], ['descricao', 1200]].forEach(([n, max]) => { if (p.get(n)) campo(n).value = p.get(n).slice(0, max); });
  };
  preenche(); addEventListener('hashchange', preenche);

  const erro = (nome, msg) => {
    const alvo = nome === 'tipo' ? el('grupo-tipo') : campo(nome);
    el('erro-' + nome).textContent = msg;
    msg ? alvo.setAttribute('aria-invalid', 'true') : alvo.removeAttribute('aria-invalid');
    return msg ? 1 : 0;
  };
  const confere = {
    nome: () => erro('nome', valor('nome') ? '' : 'Informe um nome para a resposta.'),
    email: () => erro('email', !valor('email') ? 'Informe um e-mail para a resposta.' : campo('email').validity.valid ? '' : 'Confira o e-mail. O formato esperado é nome@exemplo.com.'),
    tipo: () => erro('tipo', campo('tipo').value ? '' : 'Escolha um formato. Em caso de dúvida, marque "Ainda não sei".'),
    descricao: () => erro('descricao', valor('descricao') ? '' : 'Descreva em uma ou duas frases o que o negócio faz e precisa.')
  };
  form.addEventListener('input', e => { if (e.target.closest('[aria-invalid]')) confere[e.target.name]?.(); });

  const monta = () => {
    const linhas = [['Nome', 'nome'], ['E-mail', 'email'], ['Objetivo', 'objetivo'], ['Site ou rede atual', 'endereco'], ['O que o negócio precisa', 'descricao']]
      .map(([r, n]) => [r, valor(n)]).filter(([, v]) => v).map(([r, v]) => `${r}: ${v}`);
    linhas.splice(2, 0, `Tipo de projeto: ${form.querySelector('input[name=tipo]:checked').dataset.nome}`);
    return linhas.join('\n');
  };
  const link = () => {
    el('enviar-email').href = `mailto:${destino}?subject=${encodeURIComponent('Pedido de orçamento')}&body=${encodeURIComponent(texto.value).replace(/%0A/g, '%0D%0A')}`;
  };
  texto.addEventListener('input', link);

  const mostraTexto = (explicacao, podeEnviar) => {
    link(); agora.hidden = !podeEnviar; el('explica').textContent = explicacao;
    enviado.hidden = true; resultado.hidden = false; el('titulo-resultado').focus();
  };

  let enviando = false;
  const envia = async () => {
    if (enviando) return;
    enviando = true; botoes.forEach(b => { b.disabled = true; }); aviso.textContent = '';
    const rotulos = botoes.map(b => b.textContent); botoes.forEach(b => { b.textContent = 'Enviando…'; });
    let ok = false;
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ access_key: chave, subject: 'Pedido de orçamento pelo site', from_name: 'Site Holeshot', name: valor('nome'), email: valor('email'), message: texto.value, botcheck: campo('botcheck').checked })
      });
      ok = r.ok && (await r.json()).success === true;
    } catch { /* sem rede, bloqueio ou demora: segue para a alternativa por e-mail */ }
    botoes.forEach((b, i) => { b.disabled = false; b.textContent = rotulos[i]; }); enviando = false;
    if (!ok) return mostraTexto('Não foi possível confirmar o envio pelo site. O texto está pronto para seguir por e-mail.', false);
    el('email-resposta').textContent = valor('email');
    form.hidden = true; resultado.hidden = true; enviado.hidden = false; el('titulo-enviado').focus();
  };
  agora.addEventListener('click', envia);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const falhas = confere.nome() + confere.email() + confere.tipo() + confere.descricao();
    if (falhas) {
      const msg = falhas === 1 ? 'Falta 1 campo para concluir o pedido.' : `Faltam ${falhas} campos para concluir o pedido.`;
      aviso.textContent = msg; resultado.hidden = true;
      const alvo = form.querySelector('[aria-invalid]');
      (alvo.matches('fieldset') ? alvo.querySelector('input') : alvo).focus();
      if (e.agentInvoked) e.respondWith?.(Promise.resolve(msg));
      return;
    }
    texto.value = monta(); aviso.textContent = '';
    /* Um agente de IA nunca envia: a pessoa confere o texto e decide. */
    if (chave && !e.agentInvoked) return envia();
    mostraTexto('O pedido ainda não foi enviado. O texto abaixo pode ser ajustado antes do envio.', !!chave);
    if (e.agentInvoked) e.respondWith?.(Promise.resolve('Pedido montado e NÃO enviado. A pessoa precisa conferir o texto e enviar.'));
  });

  el('copiar').addEventListener('click', async () => {
    const estado = el('copiado');
    try { await navigator.clipboard.writeText(texto.value); estado.textContent = 'Texto copiado.'; }
    catch { texto.select(); estado.textContent = 'Selecione e copie o texto acima.'; }
  });
})();
