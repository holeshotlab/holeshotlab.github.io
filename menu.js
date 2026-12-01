/* Menu do celular: abaixo de 560 px os links somem da barra e ficam atrás do botão "Menu".
   Abre e fecha pelo botão, fecha com Esc (devolvendo o foco ao botão) e ao escolher um link. */
(() => {
  const nav = document.querySelector(".nav");
  const btn = nav && nav.querySelector(".nav__menu");
  const links = nav && nav.querySelector(".nav__links");
  if (!btn || !links) return;

  const isOpen = () => nav.classList.contains("is-open");
  const set = (open, { focusLink = false } = {}) => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.textContent = open ? "Fechar" : "Menu";
    if (open && focusLink) links.querySelector("a").focus();
  };

  btn.addEventListener("click", (e) => set(!isOpen(), { focusLink: e.detail === 0 })); // teclado: foco vai para o 1º link
  links.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) { set(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => { if (isOpen() && !nav.contains(e.target)) set(false); });
  matchMedia("(min-width: 561px)").addEventListener("change", (e) => { if (e.matches) set(false); });
})();
