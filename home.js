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

  /* nem enquanto o menu ainda não chegou ao ponto em que está o mouse */
  addEventListener('wheel', e => { if (menu.matches(':popover-open') && !menu.contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }, { passive: false, capture: true });

  /* Barra: preto liso enquanto está sobre o vermelho (contato). */
  const barra = document.querySelector('.barra');
  const vermelhos = new Set();
  const olha = new IntersectionObserver(es => {
    es.forEach(e => vermelhos[e.isIntersecting ? 'add' : 'delete'](e.target));
    barra.classList.toggle('no-vermelho', vermelhos.size > 0);
  }, { rootMargin: '-42px 0px -100% 0px' });
  olha.observe(document.getElementById('contato'));

  /* A barra sai ao descer e volta ao subir, para não passar por cima dos textos. */
  let ultimo = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - ultimo) < 6) return;
    barra.classList.toggle('fora', y > ultimo && y > innerHeight * .6);
    ultimo = y;
  }, { passive: true });

  /* Processo: a etapa que passa no meio da tela fica em tinta cheia, e as outras recuam. */
  const lista = document.querySelector('.passos-lista');
  if (lista) {
    const meio = new IntersectionObserver(es => {
      const li = es.find(e => e.isIntersecting)?.target;
      if (!li) return;
      lista.querySelector('.em-foco')?.classList.remove('em-foco');
      li.classList.add('em-foco'); lista.classList.add('tem-foco');
    }, { rootMargin: '-52% 0px -48% 0px' });
    [...lista.children].forEach(li => meio.observe(li));
  }

  if (calmo) return;

  /* Rolagem suave só na roda do mouse (decisão do João, 21/12/2026).
     Roda comum anda em passos de 120; touchpad manda valores quebrados e fica natural. */
  if (matchMedia('(pointer: fine)').matches) {
    let y = 0, alvo = 0, andando = false;
    const limite = () => document.documentElement.scrollHeight - innerHeight;
    /* PESO: tempo, em ms, para percorrer cerca de dois terços do caminho. Maior = mais suave. */
    const PESO = 260;
    /* PASSO: parte do giro da roda que vira caminho. RITMO: alturas de tela por segundo, no máximo. Menor = mais calmo. */
    const PASSO = .6, RITMO = 1.5;
    let antes = 0;
    const passo = agora => {
      if (!andando) return;
      const dt = Math.min(50, agora - antes || 16); antes = agora;
      const anda = (alvo - y) * (1 - Math.exp(-dt / PESO)), teto = innerHeight * RITMO * dt / 1000;
      y += Math.max(-teto, Math.min(teto, anda));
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
      alvo = Math.max(0, Math.min(limite(), alvo + e.deltaY * (linhas ? 40 : 1) * PASSO));
      /* giros seguidos não acumulam uma corrida */
      alvo = Math.max(y - innerHeight * .8, Math.min(y + innerHeight * .8, alvo));
      if (!andando) { andando = true; antes = performance.now(); requestAnimationFrame(passo); }
    }, { passive: false });
    /* teclado, clique e links assumem na hora */
    ['keydown', 'pointerdown', 'hashchange'].forEach(t => addEventListener(t, para));
  }
})();
