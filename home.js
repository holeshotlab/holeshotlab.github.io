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

  /* A barra sai ao descer e volta ao subir, para não passar por cima dos textos. */
  let ultimo = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - ultimo) < 6) return;
    barra.classList.toggle('fora', y > ultimo && y > innerHeight * .6);
    ultimo = y;
  }, { passive: true });

  if (calmo) return;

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
    frase.classList.toggle('trocou', -sobre.getBoundingClientRect().top / 380 > .45);
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(confere); } }, { passive: true });
  confere();
})();
