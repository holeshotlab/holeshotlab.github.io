/* Holeshot · pedido de orçamento. Os dados só saem da página quando a pessoa envia.
   Com data-chave, o pedido vai ao e-mail do estúdio pelo Web3Forms. Sem a chave, ou se o envio falhar,
   a página mostra o texto pronto para seguir pelo e-mail da própria pessoa. */
(() => {
  const ingles = document.documentElement.lang === 'en', t = (pt, en) => ingles ? en : pt;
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
    nome: () => erro('nome', valor('nome') ? '' : t('Informe um nome para a resposta.', 'Enter a name for the reply.')),
    email: () => erro('email', !valor('email') ? t('Informe um e-mail para a resposta.', 'Enter an email for the reply.') : campo('email').validity.valid ? '' : t('Confira o e-mail. O formato esperado é nome@exemplo.com.', 'Check the email. The expected format is name@example.com.')),
    tipo: () => erro('tipo', campo('tipo').value ? '' : t('Escolha um formato. Em caso de dúvida, marque "Ainda não sei".', 'Choose a format. If in doubt, select "Not sure yet".')),
    descricao: () => erro('descricao', valor('descricao') ? '' : t('Descreva em uma ou duas frases o que o negócio faz e precisa.', 'Describe in one or two sentences what the business does and needs.'))
  };
  form.addEventListener('input', e => { if (e.target.closest('[aria-invalid]')) confere[e.target.name]?.(); });

  const monta = () => {
    const linhas = [[t('Nome', 'Name'), 'nome'], [t('E-mail', 'Email'), 'email'], [t('Objetivo', 'Goal'), 'objetivo'], [t('Site ou rede atual', 'Current website or social media'), 'endereco'], [t('O que o negócio precisa', 'What the business needs'), 'descricao']]
      .map(([r, n]) => [r, valor(n)]).filter(([, v]) => v).map(([r, v]) => `${r}: ${v}`);
    linhas.splice(2, 0, `${t('Tipo de projeto', 'Project type')}: ${form.querySelector('input[name=tipo]:checked').dataset.nome}`);
    return linhas.join('\n');
  };
  const link = () => {
    el('enviar-email').href = `mailto:${destino}?subject=${encodeURIComponent(t('Pedido de orçamento', 'Quote request'))}&body=${encodeURIComponent(texto.value).replace(/%0A/g, '%0D%0A')}`;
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
    const rotulos = botoes.map(b => b.textContent); botoes.forEach(b => { b.textContent = t('Enviando…', 'Sending…'); });
    let ok = false;
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ access_key: chave, subject: t('Pedido de orçamento pelo site', 'Pedido de orçamento pelo site (em inglês)'), from_name: 'Site Holeshot', name: valor('nome'), email: valor('email'), message: texto.value, botcheck: campo('botcheck').checked })
      });
      ok = r.ok && (await r.json()).success === true;
    } catch { /* sem rede, bloqueio ou demora: segue para a alternativa por e-mail */ }
    botoes.forEach((b, i) => { b.disabled = false; b.textContent = rotulos[i]; }); enviando = false;
    if (!ok) return mostraTexto(t('Não foi possível confirmar o envio pelo site. O texto está pronto para seguir por e-mail.', 'The website could not confirm that the request was sent. The text is ready to go by email.'), false);
    el('email-resposta').textContent = valor('email');
    form.hidden = true; resultado.hidden = true; enviado.hidden = false; el('titulo-enviado').focus();
  };
  agora.addEventListener('click', envia);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const falhas = confere.nome() + confere.email() + confere.tipo() + confere.descricao();
    if (falhas) {
      const msg = falhas === 1 ? t('Falta 1 campo para concluir o pedido.', '1 field is missing to complete the request.') : t(`Faltam ${falhas} campos para concluir o pedido.`, `${falhas} fields are missing to complete the request.`);
      aviso.textContent = msg; resultado.hidden = true;
      const alvo = form.querySelector('[aria-invalid]');
      (alvo.matches('fieldset') ? alvo.querySelector('input') : alvo).focus();
      if (e.agentInvoked) e.respondWith?.(Promise.resolve(msg));
      return;
    }
    texto.value = monta(); aviso.textContent = '';
    /* Um agente de IA nunca envia: a pessoa confere o texto e decide. */
    if (chave && !e.agentInvoked) return envia();
    mostraTexto(t('O pedido ainda não foi enviado. O texto abaixo pode ser ajustado antes do envio.', 'The request has not been sent yet. The text below can be adjusted before sending.'), !!chave);
    if (e.agentInvoked) e.respondWith?.(Promise.resolve(t('Pedido montado e NÃO enviado. A pessoa precisa conferir o texto e enviar.', 'Request prepared and NOT sent. The person needs to review the text and send it.')));
  });

  el('copiar').addEventListener('click', async () => {
    const estado = el('copiado');
    try { await navigator.clipboard.writeText(texto.value); estado.textContent = t('Texto copiado.', 'Text copied.'); }
    catch { texto.select(); estado.textContent = t('Selecione e copie o texto acima.', 'Select and copy the text above.'); }
  });
})();
