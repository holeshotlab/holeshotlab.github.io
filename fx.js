/* Efeitos de movimento compartilhados pelas páginas principais (início, projetos, agências):
   1. Textos que entram na tela: cada título sobe de dentro de uma "janela" quando aparece,
      e as palavras marcadas com .hl ganham um sublinhado vermelho que se desenha em blocos.
   2. Rolagem suave: a roda do mouse ganha inércia. Teclado, barra de rolagem e toque seguem nativos.
   Nada disso roda para quem pediu "reduzir movimento". A transição entre páginas é só CSS (styles.css). */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  /* ---------- 1. Textos entrando ---------- */
  const SELECTORS = [
    ".section-title", ".about__lead", ".process__title", ".contact__title", ".work__more",
    ".ag-hero h1 .fit", ".ag-head h2", ".ag-offer h2",
    ".all__title .fit", ".group__title",
  ].join(",");
  document.documentElement.classList.add("fx-on");
  const items = [...document.querySelectorAll(SELECTORS)];
  // linhas do mesmo título entram uma depois da outra
  items.forEach((el) => {
    el.classList.add("rv");
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => items.includes(c)) : [];
    el.style.setProperty("--rv-i", Math.max(0, sibs.indexOf(el)));
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -10% 0px" }
  );
  items.forEach((el) => io.observe(el));
  // o sublinhado se desenha quando o bloco dele aparece
  const hlIo = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      hlIo.unobserve(e.target);
    }),
    { rootMargin: "0px 0px -15% 0px" }
  );
  document.querySelectorAll(".hl").forEach((el) => hlIo.observe(el));

  /* ---------- 2. Rolagem suave (só mouse com roda) ---------- */
  if (!matchMedia("(pointer: fine)").matches) return;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  let target = scrollY, current = scrollY, raf = 0;
  const step = () => {
    current += (target - current) * 0.12;
    if (Math.abs(target - current) < 0.5) current = target;
    window.scrollTo({ top: current, behavior: "instant" });
    raf = current !== target ? requestAnimationFrame(step) : 0;
  };
  addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.defaultPrevented) return;                 // zoom do navegador
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;           // rolagem para o lado fica nativa
    if (document.querySelector(".nav.is-open")) return;           // menu aberto
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
    if (!raf) target = current = scrollY;
    target = Math.min(max(), Math.max(0, target + e.deltaY * unit));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: false });
  // teclado, barra, âncoras: quando a rolagem não veio daqui, a inércia se ajusta a ela
  addEventListener("scroll", () => {
    if (!raf || Math.abs(scrollY - current) > 2) { target = current = scrollY; }
  }, { passive: true });
})();
