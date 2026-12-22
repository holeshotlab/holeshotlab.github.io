/* Holeshot · preço e idioma pela região. Roda antes de a página aparecer.
   Usa só o fuso horário do aparelho: não consulta serviço nenhum, não guarda dado pessoal e não usa cookie.
   Sem este arquivo, a página em português mostra os preços do Brasil, e a em inglês, os valores em dólar. */
(() => {
  const raiz = document.documentElement;
  let fuso = '';
  try { fuso = window.FUSO_TESTE || Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* fica o preço padrão da página */ }
  const lista = t => t.split(' ');
  /* Grupos da tabela aprovada em 21/12/2026: br, a (renda alta), uk, b (Europa ocidental), c (Sul e Leste da Europa), d (demais países) */
  const BR = lista('Sao_Paulo Bahia Fortaleza Recife Maceio Araguaina Belem Santarem Manaus Porto_Velho Boa_Vista Cuiaba Campo_Grande Rio_Branco Porto_Acre Eirunepe Noronha');
  const EUA_CANADA = lista('New_York Detroit Chicago Menominee Denver Boise Phoenix Shiprock Los_Angeles Anchorage Juneau Sitka Metlakatla Yakutat Nome Adak Atka Indianapolis Fort_Wayne Louisville Toronto Vancouver Edmonton Winnipeg Halifax St_Johns Regina Montreal Moncton Glace_Bay Goose_Bay Iqaluit Whitehorse Yellowknife Dawson Dawson_Creek Fort_Nelson Creston Swift_Current Thunder_Bay Nipigon Rainy_River Rankin_Inlet Resolute Inuvik Cambridge_Bay Pangnirtung Atikokan Coral_Harbour Blanc-Sablon');
  const A = lista('Pacific/Honolulu Pacific/Auckland Pacific/Chatham Europe/Zurich Europe/Stockholm Europe/Oslo Europe/Copenhagen Europe/Helsinki Europe/Mariehamn Atlantic/Reykjavik Atlantic/Faroe Arctic/Longyearbyen Europe/Dublin Asia/Dubai Asia/Singapore');
  const UK = lista('Europe/London Europe/Belfast Europe/Jersey Europe/Guernsey Europe/Isle_of_Man GB');
  const B = lista('Europe/Berlin Europe/Paris Europe/Amsterdam Europe/Brussels Europe/Vienna Europe/Luxembourg');
  const FORA_DO_C = lista('Europe/Moscow Europe/Kaliningrad Europe/Samara Europe/Volgograd Europe/Saratov Europe/Astrakhan Europe/Ulyanovsk Europe/Kirov Europe/Simferopol Europe/Minsk Europe/Istanbul');
  const C = lista('Atlantic/Madeira Atlantic/Azores Atlantic/Canary Africa/Ceuta Asia/Nicosia');
  const PORTUGUES = lista('Europe/Lisbon Atlantic/Madeira Atlantic/Azores Africa/Luanda Africa/Maputo Africa/Bissau Africa/Sao_Tome Atlantic/Cape_Verde Asia/Dili');
  const [area, cidade = ''] = fuso.split('/');
  const conhecido = cidade && area !== 'Etc';
  const brasil = area === 'Brazil' || (area === 'America' && BR.includes(cidade));

  if (conhecido || fuso === 'GB') {
    raiz.dataset.regiao = brasil ? 'br'
      : ['US', 'Canada', 'Australia'].includes(area) || (area === 'America' && (EUA_CANADA.includes(cidade) || ['Indiana', 'Kentucky', 'North_Dakota'].includes(cidade))) || A.includes(fuso) ? 'a'
      : UK.includes(fuso) ? 'uk'
      : B.includes(fuso) ? 'b'
      : C.includes(fuso) || (area === 'Europe' && !FORA_DO_C.includes(fuso)) ? 'c'
      : 'd';
  }

  /* Idioma: português para quem está em país de língua portuguesa, inglês para os demais.
     Só na chegada ao site. Quem troca pelo link de idioma, ou já navega, fica onde está. */
  const ingles = raiz.lang === 'en';
  let chegou = true;
  try {
    chegou = !(document.referrer && new URL(document.referrer).origin === location.origin) && !sessionStorage.getItem('visita');
    sessionStorage.setItem('visita', '1');
  } catch { /* sem armazenamento, vale só a página de origem */ }
  const escolheu = new URLSearchParams(location.search).has('idioma');
  const robo = navigator.webdriver || /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse/i.test(navigator.userAgent);
  if (!conhecido || !chegou || escolheu || robo && !window.FUSO_TESTE) return;
  if ((brasil || PORTUGUES.includes(fuso)) !== ingles) return;
  const outra = document.querySelector('link[rel=alternate][data-pagina]');
  if (outra) location.replace(outra.dataset.pagina + location.hash);
})();
