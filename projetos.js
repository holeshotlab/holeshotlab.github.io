/* Página "Todos os projetos": o índice completo, agrupado por categoria e com filtros.
   Os dados vêm de projects.js, o mesmo arquivo da página inicial. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, "0");

  const STATUS = {
    "no-ar": { label: "No ar", dot: "dot--live" },
    pronto: { label: "Pronto", dot: "" },
    construcao: { label: "Em construção", dot: "dot--open" },
  };
  const status = (p) => {
    const s = STATUS[p.status] || STATUS.construcao;
    return `<span class="dot ${s.dot}" aria-hidden="true"></span>${s.label}`;
  };
  const ARROW = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  const firstSentence = (t) => (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
  // os links dos projetos sobem um nível: esta página mora em /projetos/
  const href = (url) => (/^https?:/.test(url) ? url : `../${url}`);

  $("[data-total]").textContent = pad(PROJECTS.length);
  $("[data-year]").textContent = new Date().getFullYear();

  const extraCats = [...new Set(PROJECTS.map((p) => p.category || "Outros"))].filter((c) => !CATEGORIES.includes(c));
  const groups = [...CATEGORIES, ...extraCats]
    .map((c) => ({ name: c, items: PROJECTS.filter((p) => (p.category || "Outros") === c) }))
    .filter((g) => g.items.length);

  const row = (p) => {
    const inner = `
      <span class="row__name">${p.title}</span>
      <span class="row__line"><span class="row__kind">${p.kind}, ${p.year}</span>${firstSentence(p.summary)}</span>
      <span class="row__status">${status(p)}</span>
      <span class="row__go">${p.url ? ARROW : ""}</span>`;
    return p.url
      ? `<li><a class="row" href="${href(p.url)}" target="_blank" rel="noopener">${inner}<span class="sr-only"> (abre em nova aba)</span></a></li>`
      : `<li><div class="row row--static">${inner}</div></li>`;
  };

  const index = $("[data-index]");
  index.innerHTML = groups
    .map(
      (g) => `
      <section class="group" data-group="${g.name}" aria-label="${g.name}">
        <h2 class="group__title">${g.name} <span class="group__count">${pad(g.items.length)}</span></h2>
        <ul class="group__list">${g.items.map(row).join("")}</ul>
      </section>`
    )
    .join("");

  // filtros por categoria: aqui aparecem sempre, porque esta página existe para organizar
  const filters = $("[data-filters]");
  filters.innerHTML = ["Todos", ...groups.map((g) => g.name)]
    .map((n, i) => `<button type="button" class="filter${i ? "" : " is-active"}" aria-pressed="${!i}" data-f="${n}">${n}</button>`)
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

  // título na largura toda, como na página inicial
  const fits = $$(".fit");
  const fit = () => fits.forEach((el) => {
    const box = el.parentElement, cs = getComputedStyle(box);
    const w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = "100px";
    el.style.fontSize = (100 * w / el.scrollWidth) + "px";
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  addEventListener("resize", fit);
  fit();
})();
