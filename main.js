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

  const ready = PROJECTS.filter((p) => statusOf(p).ready).length;
  const building = PROJECTS.length - ready;
  $("[data-live-count]").textContent =
    `${ready} ${ready === 1 ? "pronto" : "prontos"}, ${building} em construção`;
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
  $("[data-track]").innerHTML = featured
    .map((p, i) => {
      const m = p.media;
      const img = `<img src="${m.src}" alt="${m.alt || ""}" />`;
      const tags = p.stack.length
        ? `<ul class="tags" aria-label="Ferramentas">${p.stack.map((t) => `<li>${t}</li>`).join("")}</ul>`
        : "";
      return `
        <article class="slide">
          <div class="slide__media slide__media--${m.shape || "landscape"}">${img}</div>
          <div class="slide__text">
            <h3 class="slide__title">${p.title}</h3>
            <p class="slide__meta"><span>${p.kind}</span><span class="slide__status">${status(p)}</span></p>
            <p class="slide__summary">${p.summary}</p>
            ${tags}
            ${p.url ? ext(p, "project__link", p.urlLabel || "Abrir projeto") : ""}
          </div>
        </article>`;
    })
    .join("");

  /* Índice agrupado */
  const firstSentence = (t) => (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
  const extraCats = [...new Set(PROJECTS.map((p) => p.category || "Outros"))].filter((c) => !CATEGORIES.includes(c));
  const groups = [...CATEGORIES, ...extraCats]
    .map((c) => ({ name: c, items: PROJECTS.filter((p) => (p.category || "Outros") === c) }))
    .filter((g) => g.items.length);
  const row = (p) => {
    const inner = `
      <span class="row__name">${p.title}</span>
      <span class="row__line">${firstSentence(p.summary)}</span>
      <span class="row__status">${status(p)}</span>
      <span class="row__go">${p.url ? ARROW : ""}</span>`;
    return p.url
      ? `<li><a class="row" href="${p.url}"${linkAttrs(p.url)}>${inner}${newTab(p.url)}</a></li>`
      : `<li><div class="row row--static">${inner}</div></li>`;
  };
  const index = $("[data-index]");
  index.innerHTML = groups
    .map(
      (g) => `
      <section class="group" data-group="${g.name}">
        <h4 class="group__title">${g.name} <span class="group__count">${pad(g.items.length)}</span></h4>
        <ul class="group__list">${g.items.map(row).join("")}</ul>
      </section>`
    )
    .join("");

  if (PROJECTS.length > 8) {
    const filters = $("[data-filters]");
    filters.hidden = false;
    filters.innerHTML = ["Todos", ...groups.map((g) => g.name)]
      .map((n, i) => `<button class="filter${i ? "" : " is-active"}" aria-pressed="${!i}" data-f="${n}">${n}</button>`)
      .join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest(".filter");
      if (!b) return;
      $$(".filter", filters).forEach((x) => {
        x.classList.toggle("is-active", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      });
      $$(".group", index).forEach((g) => (g.hidden = b.dataset.f !== "Todos" && g.dataset.group !== b.dataset.f));
    });
  }

  /* Vitrine presa na tela (só em telas largas e sem "reduzir movimento") */
  const showcase = $("[data-showcase]");
  const track = $("[data-track]");
  const slides = $$(".slide", track);
  const progress = $("[data-progress]");
  const count = $("[data-count]");
  const pinQuery = matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let pinned = false, dist = 0, scRaf = 0;

  const updateShowcase = () => {
    scRaf = 0;
    const n = slides.length;
    let p = 0;
    if (pinned) {
      const r = showcase.getBoundingClientRect();
      p = clamp(-r.top / (showcase.offsetHeight - innerHeight), 0, 1);
      track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
      slides.forEach((s, i) => s.style.setProperty("--d", clamp(p * (n - 1) - i, -1, 1).toFixed(3)));
    }
    progress.style.transform = `scaleX(${n > 1 ? p : 1})`;
    count.textContent = `${pad(Math.round(p * (n - 1)) + 1)} / ${pad(n)}`;
  };
  const layoutShowcase = () => {
    pinned = pinQuery.matches && slides.length > 1;
    showcase.classList.toggle("is-pinned", pinned);
    if (pinned) {
      const cw = document.documentElement.clientWidth;
      document.documentElement.style.setProperty("--cw", `${cw}px`);
      // distância = (n-1) passos de um slide para o outro
      dist = (slides[1].offsetLeft - slides[0].offsetLeft) * (slides.length - 1);
      showcase.style.height = `${dist + innerHeight}px`;
    } else {
      showcase.style.height = "";
      track.style.transform = "";
      slides.forEach((s) => s.style.setProperty("--d", "0"));
    }
    updateShowcase();
  };
  addEventListener("scroll", () => { if (!scRaf) scRaf = requestAnimationFrame(updateShowcase); }, { passive: true });
  pinQuery.addEventListener("change", layoutShowcase);
  // Tab num link de um slide fora da tela: rola a página até ele
  track.addEventListener("focusin", (e) => {
    if (!pinned) return;
    const i = slides.indexOf(e.target.closest(".slide"));
    const top = showcase.offsetTop + (i / Math.max(1, slides.length - 1)) * (showcase.offsetHeight - innerHeight);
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
      nav.classList.toggle("is-hidden", y > lastY && y > 120);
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

  /* ---------- Arte da capa: campo pontilhado em 1 bit ----------
     Três manchas suaves derivam devagar; o cursor puxa uma quarta.
     O resultado passa por um dither de Bayer 4x4: cada célula vira
     pixel branco ou vazio, e só o miolo mais denso acende em vermelho. */
  const art = $(".hero__art canvas");
  const actx = art.getContext("2d");
  const CELL = 5;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  let aw = 0, ah = 0, img = null, artVisible = true, artRaf = 0;
  const RED = [230, 27, 0];

  const sizeArt = () => {
    const r = art.getBoundingClientRect();
    aw = Math.max(1, Math.round(r.width / CELL));
    ah = Math.max(1, Math.round(r.height / CELL));
    art.width = aw; art.height = ah;
    img = actx.createImageData(aw, ah);
  };

  const drawArt = (t) => {
    if (!img) return;
    const d = img.data;
    const s = t * 0.00012;
    const blobs = [
      [0.62 + 0.16 * Math.sin(s * 1.3), 0.42 + 0.18 * Math.cos(s * 0.9), 0.30],
      [0.80 + 0.10 * Math.cos(s * 0.7), 0.70 + 0.12 * Math.sin(s * 1.1), 0.22],
      [0.40 + 0.14 * Math.cos(s * 1.7), 0.28 + 0.10 * Math.sin(s * 1.4), 0.16],
    ];
    const r = art.getBoundingClientRect();
    if (mx > -9000) blobs.push([(mx - r.left) / r.width, (my - r.top) / r.height, 0.12]);
    const aspect = aw / ah;
    for (let y = 0; y < ah; y++) {
      const v0 = y / ah;
      for (let x = 0; x < aw; x++) {
        const u = x / aw;
        let f = 0;
        for (const [bx, by, br] of blobs) {
          const dx = (u - bx) * aspect, dy = v0 - by;
          f += Math.exp(-(dx * dx + dy * dy) / (br * br));
        }
        // ondulação fina para a borda não ficar lisa demais
        f += 0.08 * Math.sin(u * 38 + s * 6) * Math.sin(v0 * 31 - s * 4);
        const i = (y * aw + x) * 4;
        const th = BAYER[(x & 3) + ((y & 3) << 2)];
        if (f > 1.15 && ((x + y) & 1) === 0) {
          d[i] = RED[0]; d[i + 1] = RED[1]; d[i + 2] = RED[2]; d[i + 3] = 255;
        } else if (Math.min(f, 1) > th) {
          d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255;
        } else {
          d[i + 3] = 0;
        }
      }
    }
    actx.putImageData(img, 0, 0);
  };

  const loopArt = (t) => {
    artRaf = 0;
    drawArt(t);
    if (!reduceMotion && artVisible) artRaf = requestAnimationFrame(loopArt);
  };
  new IntersectionObserver(([e]) => {
    artVisible = e.isIntersecting;
    if (artVisible && !artRaf) artRaf = requestAnimationFrame(loopArt);
  }).observe($(".hero"));

  /* ---------- Entrada ---------- */
  const start = () => {
    fitAll();
    layoutShowcase();
    sizeArt();
    drawArt(0);
    requestAnimationFrame(() => document.documentElement.classList.add("is-loaded"));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { fitAll(); layoutShowcase(); sizeArt(); drawArt(performance.now()); }, 80);
  });
})();
