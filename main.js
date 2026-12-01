(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Um só vocabulário de status, usado nos projetos e no topo. */
  const STATUS = {
    "no-ar": { label: "No ar", dot: "dot--live", ready: true },
    pronto: { label: "Pronto", dot: "", ready: true },
    construcao: { label: "Em construção", dot: "dot--open", ready: false },
  };
  const statusOf = (p) => STATUS[p.status] || STATUS.construcao;
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- Perfil ---------- */
  const fullName = PROFILE.brand;
  document.title = `${fullName}. Portfólio`;
  $$("[data-name]").forEach((el) => (el.textContent = fullName));
  $("[data-role]").textContent = PROFILE.role;
  $("[data-intro]").textContent = PROFILE.intro;
  $("[data-location]").textContent = PROFILE.location;
  $("[data-year]").textContent = new Date().getFullYear();

  const mail = $("[data-email]");
  mail.textContent = PROFILE.email;
  mail.href = `mailto:${PROFILE.email}`;

  $("[data-links]").innerHTML = PROFILE.links
    .map((l) => `<li><a href="${l.url}" target="_blank" rel="noopener">${l.label}</a></li>`)
    .join("");

  const total = $("[data-total]");
  total.textContent = pad(PROJECTS.length);

  /* ---------- Título do hero: letra por letra ---------- */
  const splitChars = (el, text) => {
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = [...text]
      .map((c, i) =>
        c === " "
          ? `<span class="char">&nbsp;</span>`
          : `<span class="char"><span class="char-in" style="--i:${i}">${c}</span></span>`
      )
      .join("");
  };
  $("#hero-title").setAttribute("aria-label", fullName);
  const [line1, line2 = ""] = PROFILE.brandLines || [PROFILE.brand];
  splitChars($("[data-first]"), line1);
  splitChars($("[data-last]"), line2);

  /* ---------- Projetos ----------
     1. Vitrine: projetos com featured:true, um por tela, andando para o lado com a rolagem.
     2. Índice: todos os projetos, agrupados por categoria. Passou de 8, ganha filtros. */
  const status = (p) => {
    const s = statusOf(p);
    return `<span class="dot ${s.dot}" aria-hidden="true"></span>${s.label}`;
  };
  const ARROW = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  // todo projeto abre em nova aba, inclusive os dossiês: o portfólio continua aberto atrás
  const linkAttrs = () => ` target="_blank" rel="noopener"`;
  const newTab = () => `<span class="sr-only"> (abre em nova aba)</span>`;
  const ext = (p, cls, text) =>
    `<a class="${cls}" href="${p.url}"${linkAttrs(p.url)}>${text}${newTab(p.url)}</a>`;

  const featured = PROJECTS.filter((p) => p.featured && p.media);
  const firstSentence = (t) => (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
  $("[data-track]").innerHTML = featured
    .map((p, i) => {
      const m = p.media;
      const shape = m.shape || "landscape";
      const tags = p.stack.length
        ? `<ul class="tags" aria-label="Ferramentas">${p.stack.map((t) => `<li>${t}</li>`).join("")}</ul>`
        : "";
      // --side: o cartão de um projeto passa pela esquerda, o do seguinte pela direita
      return `
        <article class="slide" style="--side:${i % 2 ? 1 : -1}">
          <div class="slide__media slide__media--${shape}"><img src="${m.src}" alt="${m.alt || ""}" /></div>
          <div class="slide__ghost slide__ghost--${shape}" aria-hidden="true"><img src="${m.src}" alt="" /></div>
          <div class="slide__text">
            <h3 class="slide__title">${p.title}<sup class="slide__n" aria-hidden="true">${pad(i + 1)}</sup></h3>
            <p class="slide__meta"><span>${p.kind}</span><span class="slide__status">${status(p)}</span></p>
            <p class="slide__summary">${p.summary}</p>
            <p class="slide__lede">${firstSentence(p.summary)}</p>
            ${tags}
            ${p.url ? ext(p, "project__link", p.urlLabel || "Abrir projeto") : ""}
          </div>
        </article>`;
    })
    .join("");

  /* O índice completo mora em /projetos. Aqui fica só o botão, com a contagem. */
  $("[data-more-count]").textContent = pad(PROJECTS.length);

  /* Vitrine presa na tela (só em telas largas e sem "reduzir movimento").
     Cada projeto ganha uma faixa de rolagem: o nome dele fica gigante no centro
     e as imagens atravessam a tela de baixo para cima, em duas profundidades.
     No celular os destaques continuam empilhados. */
  const showcase = $("[data-showcase]");
  const track = $("[data-track]");
  const slides = $$(".slide", track);
  const progress = $("[data-progress]");
  const count = $("[data-count]");
  const pinQuery = matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const SEG = 0.85;   // altura da faixa de cada projeto, em telas
  let pinned = false, scRaf = 0;

  const updateShowcase = () => {
    scRaf = 0;
    const n = slides.length;
    let p = 0, active = 0;
    if (pinned) {
      const r = showcase.getBoundingClientRect();
      p = clamp(-r.top / (showcase.offsetHeight - innerHeight), 0, 1);
      const t = p * n;                       // 0 … n
      active = Math.min(n - 1, Math.floor(t));
      slides.forEach((s, i) => {
        // k < 0: ainda vem · 0 a 1: é a vez dele · > 1: já passou
        s.style.setProperty("--k", clamp(t - i, -1, 2).toFixed(3));
        s.classList.toggle("is-active", i === active);
      });
    }
    progress.style.transform = `scaleX(${n > 1 ? p : 1})`;
    count.textContent = `${pad(active + 1)} / ${pad(n)}`;
  };
  const layoutShowcase = () => {
    pinned = pinQuery.matches && slides.length > 1;
    showcase.classList.toggle("is-pinned", pinned);
    if (pinned) {
      showcase.style.height = `${slides.length * innerHeight * SEG + innerHeight}px`;
    } else {
      showcase.style.height = "";
      slides.forEach((s) => { s.style.removeProperty("--k"); s.classList.remove("is-active"); });
    }
    updateShowcase();
  };
  addEventListener("scroll", () => { if (!scRaf) scRaf = requestAnimationFrame(updateShowcase); }, { passive: true });
  pinQuery.addEventListener("change", layoutShowcase);
  // Tab no link de um projeto que não está na vez: rola até a faixa dele
  track.addEventListener("focusin", (e) => {
    if (!pinned) return;
    const i = slides.indexOf(e.target.closest(".slide"));
    const top = showcase.offsetTop + ((i + 0.5) / slides.length) * (showcase.offsetHeight - innerHeight);
    scrollTo({ top, behavior: "instant" });
  });

  /* ---------- Capacidades ---------- */
  // etapas em sequência: o número mostra a ordem do processo
  $("[data-caps]").innerHTML = CAPABILITIES.map(
    (c, i) =>
      `<li><span class="caps__step">${pad(i + 1)}</span><h4>${c.title}</h4><ul>${c.items.map((x) => `<li>${x}</li>`).join("")}</ul></li>`
  ).join("");

  /* ---------- Relógio ---------- */
  const clock = $("[data-clock]");
  const fmt = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: PROFILE.timezone });
  const tick = () => (clock.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 10_000);

  /* ---------- Texto que preenche a largura ---------- */
  const fit = (el, max) => {
    const box = el.parentElement.clientWidth;
    el.style.fontSize = "100px";
    let size = Math.min((100 * box) / el.scrollWidth, max);
    el.style.fontSize = `${size}px`;
    // segunda passada: corrige arredondamentos e kerning que não escalam linearmente
    if (el.scrollWidth > box) {
      size *= box / el.scrollWidth;
      el.style.fontSize = `${size}px`;
    }
  };

  const contactTitle = $(".contact__title");
  const contactText = contactTitle.textContent.trim();
  contactTitle.setAttribute("aria-label", contactText);
  let contactLines = 0;

  const fitAll = () => {
    const heroLines = $$(".hero__title .fit");
    const maxHero = (innerHeight * 0.6) / heroLines.length / 0.8;
    heroLines.forEach((el) => fit(el, maxHero));

    // No celular, "Vamos conversar" quebra em duas linhas para continuar sendo o maior texto da página.
    const lines = innerWidth < 600 ? contactText.split(" ") : [contactText];
    if (lines.length !== contactLines) {
      contactLines = lines.length;
      contactTitle.innerHTML = lines.map((l) => `<span class="fit" aria-hidden="true">${l}</span>`).join("");
    }
    $$(".fit", contactTitle).forEach((el) => fit(el, Infinity));
  };

  /* ---------- Peso das letras reage ao cursor ---------- */
  const chars = $$(".hero__title .char");
  let mx = -9999, my = -9999, rafHero = 0;
  const trail = [];          // pontos novos do mouse sobre a capa, consumidos pela arte
  let wakeArt = () => {};    // a arte acorda quando chega um ponto novo
  const paintHero = () => {
    rafHero = 0;
    for (const c of chars) {
      const r = c.getBoundingClientRect();
      const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
      const t = Math.max(0, 1 - d / 420);
      c.style.fontVariationSettings = `"wdth" 62, "wght" ${Math.round(800 - t * 680)}`;
    }
  };
  if (finePointer && !reduceMotion) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      trail.push({ x: mx, y: my });
      if (trail.length > 48) trail.shift();
      wakeArt();
      if (!rafHero) rafHero = requestAnimationFrame(paintHero);
    });
    hero.addEventListener("pointerleave", () => {
      mx = my = -9999;
      if (!rafHero) rafHero = requestAnimationFrame(paintHero);
    });
  }

  /* ---------- Menu: some ao descer, volta ao subir; inverte sobre o contato ---------- */
  const nav = $(".nav");
  let lastY = scrollY;
  addEventListener(
    "scroll",
    () => {
      const y = scrollY;
      nav.classList.toggle("is-hidden", y > lastY && y > 120 && !nav.classList.contains("is-open"));
      nav.classList.toggle("is-scrolled", y > 8);
      lastY = y;
    },
    { passive: true }
  );
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  new IntersectionObserver(
    ([e]) => nav.classList.toggle("is-light", e.isIntersecting),
    { rootMargin: "0px 0px -100% 0px" }
  ).observe($(".contact"));

  /* ---------- Arte da capa: o fundo é vazio; os pixels aparecem por onde o mouse passa ----------
     A capa é dividida em células de 8 px, e cada uma guarda um "calor" de 0 a 1.
     O mouse esquenta as células em volta dele e o calor esfria sozinho em cerca de 1 segundo.
     Quente é vermelho, morno é branco, e um pontilhado (Bayer 4x4) decide quais células acendem.
     Ao abrir a página, um rastro passa sozinho uma vez, para mostrar que a capa reage
     (no celular, onde não há mouse, é o único movimento).
     Relógio escondido: um único ponto vermelho fica parado na direção da hora de Brasília,
     com o 12 no topo e girando no sentido horário. Nada na página explica isso, de propósito.
     Para testar o ponto em outra hora: ?hora=15:30 */
  const art = $(".hero__art canvas");
  const actx = art.getContext("2d");
  const CELL = 8, RADIUS = 72, COOL = 0.93;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let aw = 0, ah = 0, dpr = 1, cols = 0, rows = 0, heat = null, artRaf = 0, artVisible = true, last = null;

  // ângulo do ponteiro das horas: 0 no 12, sentido horário
  const horaFmt = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "numeric", hourCycle: "h23", timeZone: PROFILE.timezone });
  const horaPedida = (new URLSearchParams(location.search).get("hora") || "").match(/^(\d{1,2}):(\d{2})$/);
  let hand = 0;
  const updateHand = () => {
    let h, m;
    if (horaPedida) { h = +horaPedida[1]; m = +horaPedida[2]; }
    else {
      const parts = Object.fromEntries(horaFmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
      h = +parts.hour; m = +parts.minute;
    }
    hand = (((h % 12) + m / 60) / 12) * Math.PI * 2;
  };
  updateHand();

  const sizeArt = () => {
    const r = art.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    aw = r.width; ah = r.height;
    art.width = Math.max(1, Math.round(aw * dpr)); art.height = Math.max(1, Math.round(ah * dpr));
    cols = Math.ceil(aw / CELL); rows = Math.ceil(ah / CELL);
    heat = new Float32Array(cols * rows);
    last = null;
  };

  // esquenta as células num círculo em volta de (x, y), em pixels da capa
  const stamp = (x, y) => {
    const c0 = Math.max(0, Math.floor((x - RADIUS) / CELL)), c1 = Math.min(cols - 1, Math.ceil((x + RADIUS) / CELL));
    const r0 = Math.max(0, Math.floor((y - RADIUS) / CELL)), r1 = Math.min(rows - 1, Math.ceil((y + RADIUS) / CELL));
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        const d = Math.hypot((c + 0.5) * CELL - x, (r + 0.5) * CELL - y) / RADIUS;
        if (d >= 1) continue;
        const i = r * cols + c, v = 1 - d * d;
        if (v > heat[i]) heat[i] = v;
      }
    }
  };
  // os pontos novos viram carimbos, com pontos intermediários para o rastro não sair falhado
  const feed = () => {
    if (!trail.length || !heat) return;
    const r = art.getBoundingClientRect();
    for (const p of trail) {
      const x = p.x - r.left, y = p.y - r.top;
      if (last) {
        const n = Math.ceil(Math.hypot(x - last[0], y - last[1]) / (RADIUS * 0.4));
        for (let k = 1; k < n; k++) stamp(last[0] + ((x - last[0]) * k) / n, last[1] + ((y - last[1]) * k) / n);
      }
      stamp(x, y);
      last = [x, y];
    }
    trail.length = 0;
  };

  // desenha um quadro; devolve true enquanto ainda houver calor para esfriar
  const drawArt = () => {
    if (!heat) return false;
    actx.setTransform(dpr, 0, 0, dpr, 0, 0);
    actx.clearRect(0, 0, aw, ah);
    let alive = false;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c, v = heat[i];
        if (v < 0.02) { heat[i] = 0; continue; }
        alive = true;
        if (v > BAYER[(c & 3) + ((r & 3) << 2)]) {
          actx.fillStyle = v > 0.62 ? "#e61b00" : `rgba(255,255,255,${Math.min(1, 0.35 + v).toFixed(2)})`;
          actx.fillRect(c * CELL + 1, r * CELL + 1, CELL - 2, CELL - 2);
        }
        heat[i] = v * COOL;
      }
    }
    // o ponto do relógio, em volta do centro do lado direito (no celular, do centro)
    const R = Math.min(aw, ah) * 0.3;
    const cx = aw > 900 ? aw * 0.7 : aw * 0.5, cy = ah * 0.45;
    actx.fillStyle = "#e61b00";
    actx.fillRect(Math.round(cx + Math.sin(hand) * R) - 4, Math.round(cy - Math.cos(hand) * R) - 4, 8, 8);
    return alive;
  };

  const loopArt = () => {
    artRaf = 0;
    feed();
    const alive = drawArt();
    if ((alive || trail.length) && artVisible) artRaf = requestAnimationFrame(loopArt);
  };
  wakeArt = () => { if (!artRaf && artVisible) artRaf = requestAnimationFrame(loopArt); };
  new IntersectionObserver(([e]) => {
    artVisible = e.isIntersecting;
    if (artVisible) wakeArt();
  }).observe($(".hero"));
  setInterval(() => { updateHand(); if (!artRaf) drawArt(); }, 20_000);

  // o rastro que passa sozinho ao abrir: uma curva da esquerda de baixo para a direita de cima
  const introTrail = () => {
    if (reduceMotion) return;
    const r = art.getBoundingClientRect(), t0 = performance.now(), dur = 1300;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 2);
      trail.push({
        x: r.left + r.width * (0.3 + 0.62 * e),
        y: r.top + r.height * (0.72 - 0.42 * e + 0.1 * Math.sin(e * Math.PI * 3)),
      });
      wakeArt();
      if (k < 1) requestAnimationFrame(tick);
      else last = null;   // o mouse começa um rastro novo, sem ligar ao da abertura
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Entrada ---------- */
  const start = () => {
    fitAll();
    layoutShowcase();
    sizeArt();
    drawArt();
    requestAnimationFrame(() => document.documentElement.classList.add("is-loaded"));
    setTimeout(introTrail, 900);   // depois que o nome termina de subir
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { fitAll(); layoutShowcase(); sizeArt(); drawArt(); }, 80);
  });
})();
