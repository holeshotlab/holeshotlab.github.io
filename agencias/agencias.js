/* Página para agências.
   - Títulos na largura toda, como no portfólio.
   - Pedido do teste grátis: um formulário curto que monta o e-mail. Nada é enviado
     a servidor nenhum e nada fica salvo (a regra CSP no <head> garante isso).
   - Barra fixa com o botão: aparece depois do topo e some quando o teste grátis
     ou o contato do fim estão na tela. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  $("[data-year]").textContent = new Date().getFullYear();

  /* ---------- títulos ---------- */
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

  /* ---------- teste grátis ---------- */
  const form = $("#teste-form");
  if (form) {
    const MSG = {
      pagina: "Colem o link da página do cliente (começando com https://).",
      agencia: "Escrevam o nome da agência.",
      contato: "Digam por onde eu respondo (WhatsApp ou e-mail).",
    };
    for (const name of Object.keys(MSG)) {
      const el = form.elements[name];
      el.setAttribute("aria-describedby", [el.getAttribute("aria-describedby"), `t-${name}-erro`].filter(Boolean).join(" "));
      el.addEventListener("input", () => { el.removeAttribute("aria-invalid"); $(`#t-${name}-erro`).textContent = ""; });
    }
    const status = $("[data-teste-status]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let first = null;
      for (const name of Object.keys(MSG)) {
        const el = form.elements[name];
        const v = el.value.trim();
        const ok = name === "pagina" ? /^https?:\/\/\S+\.\S+/.test(v) : v !== "";
        $(`#t-${name}-erro`).textContent = ok ? "" : MSG[name];
        if (ok) el.removeAttribute("aria-invalid");
        else { el.setAttribute("aria-invalid", "true"); first = first || el; }
      }
      if (first) { first.focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      const body = [
        `Página do cliente: ${d.pagina.trim()}`,
        `Agência: ${d.agencia.trim()}`,
        `Contato: ${d.contato.trim()}`,
        d.nicho.trim() ? `Nicho do cliente: ${d.nicho.trim()}` : null,
      ].filter(Boolean).join("\n");
      const subject = `Topo grátis: ${d.agencia.trim()}`;
      location.href = `mailto:holeshot.lab@proton.me?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = "Abrimos o seu e-mail com o pedido pronto. É só enviar.";
    });
  }

  /* ---------- barra fixa ---------- */
  const bar = $(".ag-bar");
  if (bar && "IntersectionObserver" in window) {
    const seen = new Map();
    const hero = $(".ag-hero"), test = $("#teste"), contact = $("#contato");
    const update = () => {
      const show = !seen.get(hero) && !seen.get(test) && !seen.get(contact);
      bar.classList.toggle("is-on", show);
      bar.inert = !show;
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      update();
    }, { threshold: 0 });
    [hero, test, contact].forEach((el) => { seen.set(el, el === hero); io.observe(el); });
    update();
  }
})();
