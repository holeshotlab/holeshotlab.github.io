// Grava no HTML as listas de projetos que o JavaScript monta na tela.
// Sem isso, quem lê a página sem rodar JavaScript (alguns buscadores, o ChatGPT,
// as prévias de link) não vê nenhum projeto.
//
// Na tela nada muda: o JavaScript continua montando as listas a partir de projects.js.
// Sempre que mudar projects.js, rode:  node ferramentas/html-estatico.mjs
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

// Um "navegador de mentira": todo elemento pedido grava o que o script escreve nele
// (innerHTML e textContent), e todo o resto aceita qualquer chamada sem fazer nada.
function fakeBrowser() {
  const writes = {};
  const stub = () =>
    new Proxy(function () {}, {
      get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : k === Symbol.iterator ? [][Symbol.iterator].bind([]) : k === "then" ? undefined : stub()),
      apply: () => stub(),
      construct: () => stub(),
      set: () => true,
    });
  const element = (sel) =>
    new Proxy(function () {}, {
      get: (t, k) => (k === "dataset" ? {} : k === Symbol.iterator ? undefined : k === "then" ? undefined : stub()),
      set: (t, k, v) => {
        if (k === "innerHTML" || k === "textContent") writes[sel] = { [k]: v };
        return true;
      },
      apply: () => stub(),
    });
  const document = new Proxy(
    {
      querySelector: (sel) => element(sel),
      querySelectorAll: () => [],
      getElementById: (id) => element("#" + id),
      documentElement: stub(),
      body: stub(),
      fonts: { ready: new Promise(() => {}), check: () => true },
    },
    { get: (t, k) => (k in t ? t[k] : stub()) }
  );
  const win = {
    document,
    location: { search: "", href: "" },
    URLSearchParams,
    Intl,
    Date,
    Math,
    JSON,
    Promise,
    Object,
    Array,
    String,
    Number,
    Set,
    Map,
    console,
    matchMedia: () => ({ matches: true, addEventListener() {}, addListener() {} }),
    getComputedStyle: () => stub(),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    setTimeout: () => 0,
    clearTimeout() {},
    setInterval: () => 0,
    addEventListener() {},
    removeEventListener() {},
    scrollTo() {},
    innerWidth: 1440,
    innerHeight: 900,
    scrollY: 0,
    devicePixelRatio: 1,
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  };
  win.window = win;
  win.self = win;
  return { ctx: vm.createContext(win), writes };
}

function run(scripts, wanted) {
  const { ctx, writes } = fakeBrowser();
  // projects.js declara as listas com const; vira global para os outros scripts enxergarem
  const data = read("projects.js").replace(/^const (\w+)/gm, "var $1");
  vm.runInContext(data, ctx);
  for (const s of scripts) {
    try { vm.runInContext(read(s), ctx); }
    catch (e) { /* partes que dependem do navegador de verdade podem falhar; o que importa já foi gravado */ }
  }
  for (const w of wanted) if (!writes[w]) throw new Error(`${scripts.join(", ")} não escreveu em ${w}`);
  return writes;
}

// troca o conteúdo entre <!--estatico:nome--> e <!--/estatico:nome-->
function inject(file, name, html) {
  const path = new URL(file, root);
  const src = readFileSync(path, "utf8");
  const re = new RegExp(`(<!--estatico:${name}-->)[\\s\\S]*?(<!--/estatico:${name}-->)`);
  if (!re.test(src)) throw new Error(`marcador ${name} não encontrado em ${file}`);
  writeFileSync(path, src.replace(re, (_, a, b) => `${a}${html.trim()}${b}`));
}

const pj = run(["projetos.js"], ["[data-index]", "[data-total]"]);
inject("projetos/index.html", "lista", pj["[data-index]"].innerHTML);
inject("projetos/index.html", "total", pj["[data-total]"].textContent);

const home = run(["main.js"], ["[data-track]"]);
inject("index.html", "vitrine", home["[data-track]"].innerHTML);
if (home["[data-more-count]"]) inject("index.html", "contagem", home["[data-more-count]"].textContent);

console.log("Listas gravadas em projetos/index.html e index.html");
