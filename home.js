/* Holeshot · comportamento da home. Sem biblioteca. Sem este arquivo a página continua legível. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menu = document.getElementById('menu');

  /* Menu: o navegador já cuida do Esc e do clique fora; aqui só fecha ao escolher um item. */
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.hidePopover?.(); });

  /* Aberto, o menu cobre tudo: o que está atrás sai do teclado e dos leitores de tela. */
  const atras = document.querySelectorAll('.pular, .barra, main, #contato');
  menu.addEventListener('beforetoggle', e => atras.forEach(x => { x.inert = e.newState === 'open'; }));
  const abre = document.querySelector('.sanduiche'), fecha = menu.querySelector('.menu-fecha');
  menu.addEventListener('toggle', e => (e.newState === 'open' ? fecha : abre).focus({ preventScroll: true }));
  /* e a página não rola por trás dele */
  menu.addEventListener('wheel', e => { if (menu.scrollHeight <= menu.clientHeight) e.preventDefault(); }, { passive: false });

  /* Barra: preto liso enquanto está sobre o vermelho do contato. */
  const barra = document.querySelector('.barra');
  new IntersectionObserver(([e]) => barra.classList.toggle('no-vermelho', e.isIntersecting),
    { rootMargin: '-42px 0px -100% 0px' }).observe(document.getElementById('contato'));

  if (calmo) return;

  /* Títulos em rolo de cassino. O texto original volta ao código assim que o giro termina,
     para leitores de tela, agentes e copiar e colar nunca encontrarem letras sorteadas. */
  const LETRAS = 'ABCDEFGHIJKLMNOPRSTUVXZ0123456789';
  const sorteia = () => LETRAS[Math.floor(Math.random() * LETRAS.length)];
  const cria = (tag, texto) => { const e = document.createElement(tag); if (texto) e.textContent = texto; return e; };
  const originais = new WeakMap();

  function monta(h) {
    originais.set(h, h.innerHTML);
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    [...h.childNodes].forEach(no => {
      if (no.nodeType !== 3) return;
      const partes = document.createDocumentFragment();
      no.textContent.split(/(\s+)/).filter(Boolean).forEach(palavra => {
        if (/^\s+$/.test(palavra)) { partes.append(' '); return; }
        const p = cria('span'); p.style.whiteSpace = 'nowrap'; p.setAttribute('aria-hidden', 'true');
        for (const letra of palavra) {
          const rolo = cria('span'); rolo.className = 'reel'; rolo.style.setProperty('--i', i++);
          const fita = cria('span');
          [sorteia(), sorteia(), sorteia(), sorteia(), letra].forEach((g, k) => {
            const e = cria('span', g); if (k === 1 || k === 3) e.className = 'neg'; fita.append(e);
          });
          rolo.append(cria('i', letra), fita); p.append(rolo);
        }
        partes.append(p);
      });
      no.replaceWith(partes);
    });
    h.classList.add('reel-espera');
    return i;
  }
  function gira(h) {
    const letras = h.querySelectorAll('.reel').length;
    h.classList.add('rodar'); h.classList.remove('reel-espera');
    setTimeout(() => {
      h.innerHTML = originais.get(h); h.classList.remove('rodar'); h.removeAttribute('aria-label');
    }, 1100 + letras * 24 + 80);
  }
  const titulos = document.querySelectorAll('h1, h2.titulo');
  const perto = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { perto.unobserve(e.target); monta(e.target); chegou.observe(e.target); }
  }), { rootMargin: '0px 0px 80px 0px' });
  const chegou = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { chegou.unobserve(e.target); gira(e.target); }
  }), { rootMargin: '0px 0px -5% 0px' });
  titulos.forEach(h => perto.observe(h));

  /* Rolagem suave só na roda do mouse (decisão do João, 21/12/2026).
     Roda comum anda em passos de 120; touchpad manda valores quebrados e fica natural. */
  if (matchMedia('(pointer: fine)').matches) {
    let y = 0, alvo = 0, andando = false;
    const limite = () => document.documentElement.scrollHeight - innerHeight;
    /* PESO: tempo, em ms, para percorrer cerca de dois terços do caminho. Maior = mais suave. */
    const PESO = 190;
    let antes = 0;
    const passo = agora => {
      if (!andando) return;
      const dt = Math.min(50, agora - antes || 16); antes = agora;
      y += (alvo - y) * (1 - Math.exp(-dt / PESO));
      if (Math.abs(alvo - y) < .5) { y = alvo; andando = false; }
      scrollTo(0, y);
      if (andando) requestAnimationFrame(passo);
    };
    const para = () => { andando = false; };
    addEventListener('wheel', e => {
      const linhas = e.deltaMode === 1;
      const roda = linhas || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0);
      if (!roda || e.deltaX || e.ctrlKey || e.shiftKey || e.target.closest?.('.painel')) { para(); return; }
      e.preventDefault();
      if (!andando) y = alvo = scrollY;
      alvo = Math.max(0, Math.min(limite(), alvo + e.deltaY * (linhas ? 40 : 1)));
      if (!andando) { andando = true; antes = performance.now(); requestAnimationFrame(passo); }
    }, { passive: false });
    /* teclado, clique e links assumem na hora */
    ['keydown', 'pointerdown', 'hashchange'].forEach(t => addEventListener(t, para));
  }

  /* Frase do Sobre: as duas linhas sobem juntas, como um rolo. */
  if (!CSS.supports('animation-timeline', 'view()') || matchMedia('(min-height: 1601px)').matches) return;
  const sobre = document.getElementById('sobre'), frase = sobre.querySelector('.rolagem-frase');
  const primeira = frase.querySelector('.rolagem-estado');
  frase.classList.add('rolo');
  const mede = () => { frase.style.height = primeira.offsetHeight + 'px'; };
  mede(); addEventListener('resize', mede); document.fonts?.ready.then(mede);
  let pedido = false;
  const confere = () => {
    pedido = false;
    frase.classList.toggle('trocou', -sobre.getBoundingClientRect().top / 650 > .45);
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(confere); } }, { passive: true });
  confere();
})();
