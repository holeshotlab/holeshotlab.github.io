/* Briefing da landing page.
   A página não envia nada para servidor nenhum: monta um texto que a agência manda
   pelo próprio e-mail ou WhatsApp. A regra de segurança (CSP) no <head> garante isso:
   o navegador bloqueia qualquer tentativa de a página mandar dados para fora.

   Rascunho: fica só neste navegador, some sozinho depois de 7 dias, some quando a
   agência abre o e-mail ou copia o texto, e nem é salvo se ela marcar
   "computador compartilhado". */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  $("[data-year]").textContent = new Date().getFullYear();

  // título que ocupa a largura toda, como nas outras páginas
  const fitEl = $(".fit");
  const fit = () => {
    const box = fitEl.parentElement, cs = getComputedStyle(box);
    const w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    fitEl.style.fontSize = "100px";
    fitEl.style.fontSize = (100 * w / fitEl.scrollWidth) + "px";
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
  addEventListener("resize", fit);
  fit();

  const form = $("#formulario");
  const KEY = "holeshot-briefing";
  const MAX_AGE = 7 * 24 * 60 * 60 * 1000;   // 7 dias
  const saved = $("[data-saved]");
  const shared = $("#compartilhado");

  /* ---------- rascunho ---------- */
  const read = () => Object.fromEntries(new FormData(form));
  const dropDraft = () => { try { localStorage.removeItem(KEY); } catch {} };
  const saveDraft = () => {
    if (shared.checked) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), data: read() }));
      saved.textContent = "Rascunho salvo neste navegador por até 7 dias.";
    } catch {}
  };
  const restore = () => {
    let stored = null;
    try { stored = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    if (!stored || !stored.data || !stored.savedAt) { dropDraft(); return; }
    if (Date.now() - stored.savedAt > MAX_AGE) {
      dropDraft();
      saved.textContent = "O rascunho antigo passou de 7 dias e foi apagado.";
      return;
    }
    for (const [k, v] of Object.entries(stored.data)) {
      const els = form.elements[k];
      if (!els) continue;
      if (els instanceof RadioNodeList) { for (const r of els) r.checked = r.value === v; }
      else els.value = v;
    }
    saved.textContent = "Rascunho recuperado deste navegador.";
  };

  let st = 0;
  form.addEventListener("input", (e) => {
    if (e.target === shared) return;
    clearError(e.target);
    clearTimeout(st);
    st = setTimeout(saveDraft, 400);
  });
  shared.addEventListener("change", () => {
    if (shared.checked) {
      clearTimeout(st);
      dropDraft();
      saved.textContent = "Nada fica salvo neste navegador. Se fechar a página, o que foi digitado se perde.";
    } else {
      saveDraft();
    }
  });
  restore();

  $("[data-clear]").addEventListener("click", () => {
    if (!confirm("Apagar tudo o que foi preenchido?")) return;
    const keepShared = shared.checked;
    form.reset();
    shared.checked = keepShared;
    dropDraft();
    saved.textContent = "Formulário limpo e rascunho apagado.";
    $("#pronto").hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    form.querySelectorAll(".bf-error").forEach((el) => (el.textContent = ""));
  });

  /* ---------- validação ---------- */
  const MSG = {
    agencia: "Escrevam o nome da agência.",
    contato: "Digam quem responde e por onde (WhatsApp ou e-mail).",
    pacote: "Escolham um pacote.",
    cliente: "Escrevam a marca do cliente.",
    nicho: "Digam o nicho do cliente.",
    oferta: "Descrevam o que a página vende ou oferece.",
    objetivo: "Escolham o que a pessoa faz na página.",
    destino: "Digam para onde vão os contatos.",
    prazo: "Escolham a data em que a página precisa estar no ar.",
  };
  const holderOf = (name) => (form.elements[name] instanceof RadioNodeList ? $("#" + name) : form.elements[name]);
  function clearError(el) {
    const name = el.name;
    if (!MSG[name]) return;
    holderOf(name).removeAttribute("aria-invalid");
    $("#" + name + "-erro").textContent = "";
  }
  // cada campo obrigatório anuncia a própria mensagem de erro
  for (const name of Object.keys(MSG)) {
    const h = holderOf(name);
    if (h.tagName === "FIELDSET") continue;
    h.setAttribute("aria-describedby", [h.getAttribute("aria-describedby"), name + "-erro"].filter(Boolean).join(" "));
  }
  const validate = () => {
    const data = read();
    let first = null;
    for (const name of Object.keys(MSG)) {
      const ok = (data[name] || "").trim() !== "";
      const holder = holderOf(name);
      const err = $("#" + name + "-erro");
      if (ok) { holder.removeAttribute("aria-invalid"); err.textContent = ""; continue; }
      holder.setAttribute("aria-invalid", "true");
      err.textContent = MSG[name];
      if (!first) first = holder.tagName === "FIELDSET" ? holder.querySelector("input") : holder;
    }
    if (first) first.focus();
    return !first;
  };

  /* ---------- o texto que vai para a Holeshot ---------- */
  const fmtDate = (v) => (v ? v.split("-").reverse().join("/") : "");
  const build = (d) => {
    const line = (label, v) => (v && v.trim() ? `${label}: ${v.trim()}` : null);
    const block = (label, v) => (v && v.trim() ? `${label}:\n${v.trim()}` : null);
    const parts = [
      "BRIEFING DE LANDING PAGE",
      "",
      "— Agência",
      line("Agência", d.agencia), line("Contato", d.contato), line("Pacote", d.pacote),
      "",
      "— Cliente e oferta",
      line("Marca", d.cliente), line("Nicho", d.nicho), block("Oferta", d.oferta), block("Público", d.publico),
      "",
      "— A página",
      line("Ação na página", d.objetivo), line("Contatos vão para", d.destino),
      line("Texto", d.texto), line("Link do texto ou material", d.textoLink),
      "",
      "— Marca e visual",
      line("Pasta com logo e fotos", d.arquivos), line("Cores", d.cores), line("Fontes", d.fontes),
      block("Referências", d.referencias), block("Evitar", d.evitar),
      "",
      "— Rastreamento e publicação",
      block("Pixel e tags", d.pixel), line("Publicação", d.publicacao),
      line("Onde vai ficar", d.hospedagem), line("Domínio", d.dominio),
      "",
      "— Prazo",
      line("No ar até", fmtDate(d.prazo)), line("Campanha começa em", fmtDate(d.campanha)),
      block("Observações", d.obs),
    ];
    // tira linhas vazias repetidas e títulos de bloco que ficaram sem nada
    const out = [];
    parts.filter((p) => p !== null).forEach((p) => {
      if (p === "" && out[out.length - 1] === "") return;
      out.push(p);
    });
    return out
      .filter((p, i, a) => !(p.startsWith("— ") && (a[i + 1] === "" || a[i + 1] === undefined)))
      .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  };

  const out = $("#pronto"), saida = $("#saida"), mail = $("[data-mail]"), status = $("[data-status]");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;
    const d = read();
    const text = build(d);
    saida.value = text;
    const subject = `Briefing: ${d.cliente.trim()} (${d.agencia.trim()})`;
    mail.href = `mailto:holeshot.lab@proton.me?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    status.textContent = "";
    out.hidden = false;
    out.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    out.focus({ preventScroll: true });
  });

  // depois de mandar, o rascunho sai do navegador (o texto continua na tela, caso o e-mail falhe)
  const sent = (msg) => {
    clearTimeout(st);
    dropDraft();
    status.textContent = msg;
    saved.textContent = "";
  };
  mail.addEventListener("click", () => sent("E-mail aberto. O rascunho foi apagado deste navegador."));
  $("[data-copy]").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(saida.value); }
    catch { saida.select(); document.execCommand("copy"); }
    sent("Texto copiado. O rascunho foi apagado deste navegador.");
  });
})();
