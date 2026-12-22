/* Holeshot · letras em rolo, nos títulos e nos botões. Sem biblioteca. Sem este arquivo o texto fica parado e legível. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const SORTE = { A: 'ABCDEFGHIJKLMNOPRSTUVXZ0123456789', a: 'abcdefghijkmnopqrstuvxz0123456789' };
  const sorteia = letra => { const s = SORTE[letra === letra.toLowerCase() && /\p{L}/u.test(letra) ? 'a' : 'A']; return s[Math.floor(Math.random() * s.length)]; };
  const cria = (tag, texto) => { const e = document.createElement(tag); if (texto) e.textContent = texto; return e; };
  const originais = new WeakMap(), tempos = new WeakMap();
  /* quem recebe o nome para leitores de tela: o botão inteiro ou o próprio título */
  const dono = el => el.closest('a, button') || el;

  function monta(el) {
    const d = dono(el);
    originais.set(el, { html: el.innerHTML, rotulo: d.getAttribute('aria-label') });
    if (!d.hasAttribute('aria-label')) d.setAttribute('aria-label', d.textContent.replace(/\s+/g, ' ').replace('→', '').trim());
    let i = 0;
    [...el.childNodes].forEach(no => {
      if (no.nodeType !== 3) return;
      const partes = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).filter(Boolean).forEach(palavra => {
        if (/^\s+$/.test(palavra)) { partes.append(' '); return; }
        const p = cria('span'); p.style.whiteSpace = 'nowrap'; p.setAttribute('aria-hidden', 'true');
        for (const letra of palavra) {
          const rolo = cria('span'); rolo.className = 'reel'; rolo.style.setProperty('--i', i++);
          const fita = cria('span');
          [sorteia(letra), sorteia(letra), sorteia(letra), sorteia(letra), letra].forEach((g, k) => {
            const e = cria('span', g); if (k === 1 || k === 3) e.className = 'neg'; fita.append(e);
          });
          rolo.append(cria('i', letra), fita); p.append(rolo);
        }
        partes.append(p);
      });
      no.replaceWith(partes);
    });
    el.classList.add('reel-espera');
  }
  /* O texto original volta ao código assim que o giro termina, para leitores de tela,
     agentes e copiar e colar nunca encontrarem letras sorteadas. */
  function solta(el) {
    clearTimeout(tempos.get(el)); tempos.delete(el);
    const o = originais.get(el); if (!o) return;
    originais.delete(el);
    if (el.querySelector('.reel')) el.innerHTML = o.html; /* se outro código já trocou o texto, vale o novo */
    el.classList.remove('rodar', 'reel-espera');
    if (o.rotulo === null) dono(el).removeAttribute('aria-label');
  }
  function gira(el, ms, passo) {
    const letras = el.querySelectorAll('.reel').length;
    el.classList.add('rodar'); el.classList.remove('reel-espera');
    tempos.set(el, setTimeout(solta, ms + letras * passo + 80, el));
  }

  /* Títulos: giram uma vez, quando chegam à tela. */
  const perto = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { perto.unobserve(e.target); monta(e.target); chegou.observe(e.target); }
  }), { rootMargin: '0px 0px 80px 0px' });
  const chegou = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { chegou.unobserve(e.target); gira(e.target, 1100, 24); }
  }), { rootMargin: '0px 0px -5% 0px' });
  document.querySelectorAll('.heroi-texto h1, #trabalhos .titulo, #precos .titulo').forEach(h => perto.observe(h));

  /* Botões: giram cada vez que aparecem e quando o mouse passa por cima. */
  function giraBotao(el) {
    if (originais.has(el) || dono(el).disabled) return;
    const s = getComputedStyle(el);
    if (s.lineHeight !== 'normal') el.style.setProperty('--lh', s.lineHeight);
    monta(el); gira(el, 700, 18);
  }
  const aparece = new IntersectionObserver(es => es.forEach(e => { 
    /* no menu, espera os degraus terminarem de cair */
    if (e.isIntersecting) setTimeout(giraBotao, e.target.closest('.painel') ? 650 : 0, e.target); }), { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.cta-rolo > span, .plano a, .botao, .acao').forEach(el => {
    el.classList.add('rolo-botao'); aparece.observe(el);
    dono(el).addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') giraBotao(el); });
  });
})();
