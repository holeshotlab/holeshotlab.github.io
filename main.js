(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Um só vocabulário de status, usado nas linhas, nos filtros e no topo. */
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

  /* ---------- Projetos ---------- */
  const list = $("[data-projects]");
  list.innerHTML = PROJECTS.map((p, i) => {
    const s = statusOf(p);
    const tags = p.stack.length
      ? `<ul class="tags" aria-label="Ferramentas">${p.stack.map((t) => `<li>${t}</li>`).join("")}</ul>`
      : "";
    const link = p.url
      ? `<a class="project__link" href="${p.url}" target="_blank" rel="noopener">${p.urlLabel || "Abrir projeto"}<span class="sr-only"> (abre em nova aba)</span></a>`
      : "";
    const m = p.media;
    const media = m
      ? `<figure class="project__media project__media--${m.shape || "landscape"}">
           <img src="${m.src}" alt="${m.alt || ""}" loading="lazy" decoding="async" />
         </figure>`
      : "";
    return `
      <li class="project${m ? " has-media" : ""}" data-status="${p.status}">
        <button class="project__row" aria-expanded="false" aria-controls="p-${i}" data-cursor="Abrir"${m ? ` data-preview="${m.src}" data-shape="${m.shape || "landscape"}"` : ""}>
          <span class="project__title">${p.title}</span>
          <span class="project__kind">${p.kind}</span>
          <span class="project__year">${p.year}</span>
          <span class="project__status"><span class="dot ${s.dot}" aria-hidden="true"></span>${s.label}</span>
          <span class="project__toggle" aria-hidden="true"></span>
        </button>
        <div class="project__panel" id="p-${i}">
          <div class="project__panel-inner">
            <div class="project__detail">
              ${media}
              <div class="project__text">
                <p class="project__summary">${p.summary}</p>
                <div class="project__side">${tags}${link}</div>
              </div>
            </div>
          </div>
        </div>
      </li>`;
  }).join("");

  const cursor = $(".cursor");
  const cursorLabel = $(".cursor__label");

  const setOpen = (item, open) => {
    item.classList.toggle("is-open", open);
    const btn = $(".project__row", item);
    btn.setAttribute("aria-expanded", String(open));
    btn.dataset.cursor = open ? "Fechar" : "Abrir";
    $(".project__panel-inner", item).inert = !open;
  };
  $$(".project").forEach((item) => {
    setOpen(item, false);
    $(".project__row", item).addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      $$(".project.is-open").forEach((o) => o !== item && setOpen(o, false));
      setOpen(item, willOpen);
      cursorLabel.textContent = $(".project__row", item).dataset.cursor;
    });
  });

  /* ---------- Filtros ---------- */
  const empty = document.createElement("p");
  empty.className = "work__empty";
  empty.hidden = true;
  list.after(empty);

  $$(".filter").forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      $$(".filter").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      let shown = 0;
      $$(".project").forEach((item, i) => {
        const isReady = statusOf(PROJECTS[i]).ready;
        const show = f === "todos" || (f === "prontos" ? isReady : !isReady);
        item.hidden = !show;
        if (show) shown++;
        else setOpen(item, false);
      });
      total.textContent = pad(shown);
      empty.hidden = shown > 0;
      empty.textContent =
        f === "prontos"
          ? "Nenhum projeto pronto ainda. Veja os que estão em construção."
          : "Nada em construção agora. Todos os projetos estão prontos.";
    })
  );

  /* ---------- Capacidades ---------- */
  $("[data-caps]").innerHTML = CAPABILITIES.map(
    (c) => `<div><h3>${c.title}</h3><ul>${c.items.map((i) => `<li>${i}</li>`).join("")}</ul></div>`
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

  /* ---------- Cursor ---------- */
  if (finePointer) {
    let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add("is-visible");
    });
    document.addEventListener("pointerleave", () => cursor.classList.remove("is-visible"));
    const loop = () => {
      const k = reduceMotion ? 1 : 0.35;
      cx += (tx - cx) * k; cy += (ty - cy) * k;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      cursor.classList.toggle("is-big", !!t);
      if (t) cursorLabel.textContent = t.dataset.cursor;
    });

    /* Prévia da imagem do projeto seguindo o mouse (só em projetos fechados) */
    const preview = $(".preview");
    const previewImg = preview.appendChild(document.createElement("img"));
    previewImg.alt = "";
    let px = 0, py = 0, active = null;
    const showPreview = (row) => {
      active = row;
      if (previewImg.getAttribute("src") !== row.dataset.preview) previewImg.src = row.dataset.preview;
      preview.dataset.shape = row.dataset.shape;
      preview.classList.add("is-on");
    };
    const hidePreview = () => {
      active = null;
      preview.classList.remove("is-on");
    };
    list.addEventListener("pointerover", (e) => {
      const row = e.target.closest(".project__row[data-preview]");
      if (row && !row.closest(".project").classList.contains("is-open")) showPreview(row);
      else if (!row) hidePreview();
    });
    list.addEventListener("pointerleave", hidePreview);
    list.addEventListener("click", hidePreview);
    const follow = () => {
      const k = reduceMotion ? 1 : 0.16;
      const w = preview.offsetWidth, h = preview.offsetHeight;
      // fica à direita do cursor; vira para a esquerda perto da borda
      let x = tx + 56;
      if (x + w > innerWidth - 16) x = tx - 56 - w;
      const y = Math.min(Math.max(ty - h / 2, 16), innerHeight - h - 16);
      px += (x - px) * k; py += (y - py) * k;
      preview.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      requestAnimationFrame(follow);
    };
    follow();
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
    sizeArt();
    drawArt(0);
    requestAnimationFrame(() => document.documentElement.classList.add("is-loaded"));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { fitAll(); sizeArt(); drawArt(performance.now()); }, 80);
  });
})();
