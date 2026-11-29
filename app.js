import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ChefHat,
  Star,
  Plus,
  Minus,
  Trash2,
  Check,
  ShoppingCart,
  Package,
  Clock,
  Users,
  Search,
  X,
  Pencil,
  ChevronLeft,
  AlertTriangle,
  Loader2,
  Flame,
  CheckCircle2,
  Sparkles,
  Link2,
  ClipboardPaste,
  Camera,
  ScanLine,
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarDays,
  Share2,
  Download,
  Sandwich,
  ClipboardList,
  ImagePlus,
  Wand2,
  Settings,
  Copy,
  LogOut,
  Printer,
  UserPlus,
  Shuffle,
  WifiOff,
  CalendarClock,
  StickyNote,
  Sun,
  Moon,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Tag,
  Mic,
  Timer as TimerIcon,
  SlidersHorizontal,
  BarChart3
} from "lucide-react";
const UNITS = ["stuks", "g", "kg", "ml", "l", "eetlepel", "theelepel", "snufje"];
const WEEK_DAYS = [
  { key: "ma", label: "Maandag" },
  { key: "di", label: "Dinsdag" },
  { key: "wo", label: "Woensdag" },
  { key: "do", label: "Donderdag" },
  { key: "vr", label: "Vrijdag" },
  { key: "za", label: "Zaterdag" },
  { key: "zo", label: "Zondag" }
];
const DAG_KORT = ["zo", "ma", "di", "wo", "do", "vr", "za"];
const DAG_LANG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
const MAAND_KORT = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const MAAND_LANG = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
function dateKey(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseDateKey(sleutel) {
  const [j, m, d] = String(sleutel).split("-").map(Number);
  return new Date(j, m - 1, d);
}
function addDays(d, n) {
  const uit = new Date(d);
  uit.setDate(uit.getDate() + n);
  uit.setHours(0, 0, 0, 0);
  return uit;
}
function startOfDay(d) {
  const uit = new Date(d);
  uit.setHours(0, 0, 0, 0);
  return uit;
}
function winkelDagen(shoppingDay, extra) {
  const hoofd = Number(shoppingDay == null ? 6 : shoppingDay);
  const set = /* @__PURE__ */ new Set([hoofd]);
  (extra || []).forEach((d) => {
    const n = typeof d === "number" ? d : typeof d === "string" && d.trim() !== "" ? Number(d) : NaN;
    if (Number.isInteger(n) && n >= 0 && n <= 6) set.add(n);
  });
  return [...set].sort((a, b) => a - b);
}
function winkelRondes(shoppingDay, extra, vandaag = /* @__PURE__ */ new Date()) {
  const dagen = winkelDagen(shoppingDay, extra);
  const basis = new Date(vandaag);
  basis.setHours(0, 0, 0, 0);
  const vandaagNr = basis.getDay();
  const overDagen = dagen.map((d) => (d - vandaagNr + 7) % 7).sort((a, b) => a - b);
  const datumOver = (n) => {
    const d = new Date(basis);
    d.setDate(basis.getDate() + n);
    return d;
  };
  const volgende = datumOver(overDagen[0]);
  if (dagen.length < 2) return { volgende, daarna: null, gat: 7, dagen };
  return {
    volgende,
    daarna: datumOver(overDagen[1]),
    gat: overDagen[1] - overDagen[0],
    dagen
  };
}
function periodStart(datum, shoppingDay) {
  const d = startOfDay(datum);
  const verschil = (d.getDay() - Number(shoppingDay) + 7) % 7;
  return addDays(d, -verschil);
}
function planningPeriods(shoppingDay, aantal = 4, vandaag = /* @__PURE__ */ new Date()) {
  const eerste = periodStart(vandaag, shoppingDay);
  return Array.from({ length: aantal }, (_, i) => {
    const start = addDays(eerste, i * 7);
    const eind = addDays(start, 6);
    return {
      index: i,
      start,
      eind,
      startKey: dateKey(start),
      dagen: Array.from({ length: 7 }, (_2, n) => addDays(start, n))
    };
  });
}
function kortDatum(d) {
  return `${d.getDate()} ${MAAND_KORT[d.getMonth()]}`;
}
function periodeLabel(start, eind) {
  const zelfdeMaand = start.getMonth() === eind.getMonth();
  const eersteDeel = `${DAG_LANG[start.getDay()]} ${start.getDate()}${zelfdeMaand ? "" : " " + MAAND_LANG[start.getMonth()]}`;
  return `${eersteDeel} t/m ${DAG_LANG[eind.getDay()]} ${eind.getDate()} ${MAAND_LANG[eind.getMonth()]}`;
}
const SOORTEN = [
  { id: "alles", label: "Maakt niet uit", icon: "\u{1F37D}\uFE0F", opdracht: "" },
  { id: "vlees", label: "Vlees", icon: "\u{1F969}", opdracht: "Het hoofdingredi\xEBnt is vlees (kip, rund, varken of gehakt)." },
  { id: "vis", label: "Vis", icon: "\u{1F41F}", opdracht: "Het hoofdingredi\xEBnt is vis of schaaldieren." },
  { id: "vega", label: "Vegetarisch", icon: "\u{1F966}", opdracht: "Het gerecht is vegetarisch: geen vlees en geen vis." },
  { id: "geenvis", label: "Geen vis", icon: "\u{1F6AB}", opdracht: "Gebruik geen vis of schaaldieren." }
];
const GEVARIEERDE_VERDELING = [
  "uitgebreid",
  // zondag
  "snel",
  // maandag
  "snel",
  // dinsdag
  "gezond",
  // woensdag
  "miseplace",
  // donderdag
  "gezond",
  // vrijdag
  "uitgebreid"
  // zaterdag
];
const MEAL_STYLES = [
  { id: "snel", label: "Eenvoudig en snel", icon: "\u26A1", description: "klaar binnen circa 20-25 minuten, weinig ingredi\xEBnten en minimale voorbereiding" },
  { id: "gezond", label: "Gezond", icon: "\u{1F966}", description: "veel groenten en volwaardige eiwitten, weinig bewerkte producten, in balans" },
  { id: "miseplace", label: "Mise en place", icon: "\u{1F52A}", description: "onderdelen zijn vooraf te snijden, marineren of portioneren \u2014 geschikt om een deel al eerder voor te bereiden" },
  { id: "uitgebreid", label: "Uitgebreid", icon: "\u{1F377}", description: "meer tijd en stappen, een verfijnder gerecht, gerust wat meer ingredi\xEBnten en een langere bereiding" }
];
const SEASONAL_PRODUCE = [
  ["boerenkool", "spruitjes", "prei", "witlof", "andijvie", "pastinaak", "knolselderij", "rode kool"],
  ["boerenkool", "spruitjes", "prei", "witlof", "andijvie", "pastinaak", "knolselderij", "veldsla"],
  ["prei", "witlof", "spinazie", "raapstelen", "rabarber", "veldsla"],
  ["spinazie", "radijs", "raapstelen", "rabarber", "asperges", "bospeen"],
  ["asperges", "spinazie", "radijs", "bospeen", "doperwten", "aardbeien"],
  ["asperges", "doperwten", "sla", "aardbeien", "kers", "bospeen"],
  ["sla", "komkommer", "courgette", "tomaat", "bloemkool", "aardbeien", "kers", "bosbes"],
  ["tomaat", "courgette", "komkommer", "paprika", "bloemkool", "bosbes", "framboos", "pruim"],
  ["pompoen", "prei", "bloemkool", "spruitjes", "peer", "appel", "druif", "framboos"],
  ["pompoen", "prei", "spruitjes", "boerenkool", "knolselderij", "appel", "peer", "pastinaak"],
  ["boerenkool", "spruitjes", "prei", "witlof", "knolselderij", "pastinaak", "rode kool", "appel"],
  ["boerenkool", "spruitjes", "witlof", "rode kool", "andijvie", "pastinaak"]
];
function seasonalProduceNow() {
  return SEASONAL_PRODUCE[(/* @__PURE__ */ new Date()).getMonth()];
}
const CATEGORIES = [
  "Groente & fruit",
  "Brood & bakkerij",
  "Zuivel & eieren",
  "Kaas",
  "Vlees & vis",
  "Vega & vleesvervangers",
  "Maaltijden & salades",
  "Pasta, rijst & wereldkeuken",
  "Soepen, sauzen & conserven",
  "Ontbijt & broodbeleg",
  "Koek & snoep",
  "Chips, noten & borrel",
  "Dranken",
  "Olie, azijn & basis",
  "Bakken & zoetwaren",
  "Kruiden & specerijen",
  "Diepvries",
  "Huishouden",
  "Overig"
];
const COMMON_GROCERY_ITEMS = [
  "Halfvolle melk",
  "Volle melk",
  "Karnemelk",
  "Boter",
  "Margarine",
  "Eieren",
  "Jong belegen kaas",
  "Oude kaas",
  "Roomkaas",
  "Mozzarella",
  "Bruin brood",
  "Wit brood",
  "Aardappelen",
  "Uien",
  "Knoflook",
  "Tomaten",
  "Komkommer",
  "Sla",
  "Wortels",
  "Paprika",
  "Appels",
  "Bananen",
  "Sinaasappels",
  "Citroenen",
  "Avocado",
  "Champignons",
  "Kipfilet",
  "Gehakt",
  "Spekjes",
  "Bacon",
  "Zalmfilet",
  "Tonijn in blik",
  "Spaghetti",
  "Macaroni",
  "Rijst",
  "Bloem",
  "Suiker",
  "Zout",
  "Peper",
  "Olijfolie",
  "Zonnebloemolie",
  "Azijn",
  "Mosterd",
  "Mayonaise",
  "Ketchup",
  "Sojasaus",
  "Couscous",
  "Rode linzen",
  "Kikkererwten (blik)",
  "Bruine bonen (blik)",
  "Yoghurt",
  "Kwark",
  "Slagroom",
  "Kookroom",
  "Pindakaas",
  "Jam",
  "Honing",
  "Koffie",
  "Thee",
  "Cornflakes",
  "Havermout",
  "Bouillonblokjes",
  "Tomatenblokjes (blik)",
  "Tomatenpuree",
  "Pastasaus",
  "Pesto"
];
const LIGHT_PALETTE = {
  blue: "#1F3F66",
  blueDeep: "#152C48",
  blueSoft: "#4A6C8F",
  // ceramic is de rand van het scherm en de balken; paper is waar je op leest.
  ceramic: "#EFE6D5",
  ceramicDark: "#E4DAC8",
  paper: "#F7F1E6",
  mustard: "#D9A441",
  // mustardDeep is tekstkleur op het notitievlak, geen vlakkleur: daar moet
  // hij donker genoeg voor zijn (was 2,9:1). Daarna nog iets donkerder: op het
  // keramiekvlak bleef #8A6018 op precies 4,50:1 staan en dat is geen marge.
  mustardDeep: "#855B16",
  // Doorgerekend tegen de vlakken waar ze op staan. Steenrood op #F4E2CE haalde
  // met de oude waarde maar 3,9:1 en salie precies 4,5 — te krap om op te
  // bouwen.
  brick: "#A84833",
  sage: "#56674D",
  // Warm bijna-zwart in plaats van neutraal grijszwart: op warm papier leest
  // neutrale inkt koud en een beetje gedrukt.
  ink: "#2B2419",
  // Eerst op #8A7F6C gezet omdat dat in de ontwerpschetsen mooi stond. Daar
  // staat het ook op 20 pixels; in de app draagt inkSoft alle bijzinnen van
  // 11 en 12 pixels, en dan is 3,5:1 simpelweg te licht om te lezen.
  // Daarna van #746A59 naar deze waarde: die haalde het wel op papier (4,73)
  // maar niet op de getinte vlakken waar inkSoft ook staat — op het
  // waarschuwvlak bleef het op 4,21:1 steken. Nu is het slechtste geval 4,81.
  inkSoft: "#6B6151",
  // Geen karton meer. Nog net lichter dan het papier, zodat een kaart zich
  // aftekent zonder eruit te springen.
  cardBg: "#FDFAF3",
  // De haarlijn was blauw getint, wat op warm papier paars aandoet.
  borderTint: "rgba(43,36,25,0.13)",
  warnBg: "#F4E2CE",
  successBg: "#E8EDE2",
  noteBg: "#F6EBD6",
  // Vlak van een uitgeschakelde knop. Was een vast grijs met witte letters
  // (2,03:1) dat in beide thema's hetzelfde bleef.
  offBtn: "#C6BDA9",
  // Een gevulde blauwe knop is iets anders dan blauwe tekst. In het donkere
  // thema moet blauwe tékst licht zijn om leesbaar te blijven, maar een knop
  // met die lichte blauwe vulling en witte letters haalt het contrast niet.
  // Daarom twee aparte tokens: de vulling en de inkt erop.
  blueBtn: "#1F3F66",
  blueBtnInk: "#FFFFFF"
};
const DARK_PALETTE = {
  // Was #5E8DBE. Als tekstkleur haalde dat op een kaart 4,32:1 — net onder de
  // grens, en C.blue draagt tien stukjes tekst door de app heen.
  blue: "#6A96C4",
  blueDeep: "#13202E",
  blueSoft: "#9DB4C9",
  ceramic: "#1A1713",
  ceramicDark: "#332E26",
  paper: "#211F1B",
  mustard: "#E3B155",
  mustardDeep: "#F0C878",
  // Nipt opgehoogd: op het donkere waarschuwvlak haalde #D97862 4,49:1 en dat
  // is een haar onder de grens.
  brick: "#DD8370",
  sage: "#8FAE8A",
  ink: "#F2EBDD",
  inkSoft: "#A79B86",
  cardBg: "#2A2620",
  borderTint: "rgba(242,235,221,0.14)",
  warnBg: "#3A291E",
  successBg: "#23291F",
  noteBg: "#332A18",
  offBtn: "#554F43",
  blueBtn: "#2E4F74",
  blueBtnInk: "#F2EBDD"
};
let C = { ...LIGHT_PALETTE };
function applyTheme(dark) {
  Object.assign(C, dark ? DARK_PALETTE : LIGHT_PALETTE);
  if (typeof document !== "undefined") {
    const bg = dark ? DARK_PALETTE.ceramic : LIGHT_PALETTE.ceramic;
    const tekst = dark ? DARK_PALETTE.ink : LIGHT_PALETTE.ink;
    document.documentElement.style.background = bg;
    document.body.style.background = bg;
    document.documentElement.style.color = tekst;
    document.body.style.color = tekst;
  }
}
const APP_VERSIE = "v115 \xB7 29 november 2026";
const SESSIE = Math.random().toString(36).slice(2, 6);
const kookverslag = (tekst) => {
  try {
    console.info(`[${SESSIE} ${APP_VERSIE.split(" ")[0]}] ${tekst}`);
  } catch (e) {
  }
};
const TOESTEMMING_VERSIE = 1;
const TYPE = {
  scherm: { fontFamily: "'Fraunces', serif", fontSize: 31, lineHeight: 1.06, letterSpacing: "-0.02em", fontWeight: 600 },
  stuk: { fontFamily: "'Fraunces', serif", fontSize: 20, lineHeight: 1.18, letterSpacing: "-0.015em", fontWeight: 600 },
  kop: { fontFamily: "'Fraunces', serif", fontSize: 16, lineHeight: 1.25, fontWeight: 600 },
  label: { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, letterSpacing: "0.13em", textTransform: "uppercase" },
  tekst: { fontSize: 13.5, lineHeight: 1.5 },
  klein: { fontSize: 11.5, lineHeight: 1.45 }
};
const FONT_DISPLAY = "'Fraunces', serif";
const FONT_BODY = "'Work Sans', sans-serif";
const FONT_MONO = "'IBM Plex Mono', monospace";
const TEGEL_TONEN = ["#DCE4E8", "#EADFCB", "#E8D7CE", "#EFE3C9", "#DEE4D8", "#E6DCE4"];
const TEGEL_TONEN_DONKER = ["#2A323A", "#363026", "#382C27", "#3A3225", "#2C342C", "#332C34"];
function tegelToon(naam) {
  const reeks = C.paper === DARK_PALETTE.paper ? TEGEL_TONEN_DONKER : TEGEL_TONEN;
  const i = Math.abs([...String(naam || "")].reduce((a, c) => a + c.charCodeAt(0), 0)) % reeks.length;
  return reeks[i];
}
const uid = () => Math.random().toString(36).slice(2, 10);
const round2 = (n) => Math.round(n * 100) / 100;
const norm = (s) => (s || "").trim().toLowerCase();
const IRREGULAR_SINGULARS = {
  eieren: "ei",
  kinderen: "kind",
  bladeren: "blad",
  eiwitten: "eiwit",
  tenen: "teen",
  teentjes: "teentje",
  // Geen meervoud, maar zonder dit is "verse gember" iets anders dan "Gember vers".
  verse: "vers"
};
const _variantCache = /* @__PURE__ */ new Map();
function wordVariants(w) {
  if (!w) return [];
  const uitCache = _variantCache.get(w);
  if (uitCache) return uitCache;
  const out = /* @__PURE__ */ new Set([w]);
  if (IRREGULAR_SINGULARS[w]) out.add(IRREGULAR_SINGULARS[w]);
  if (w.length > 3) {
    if (/tjes$/.test(w)) out.add(w.slice(0, -4));
    if (/jes$/.test(w)) out.add(w.slice(0, -3));
    if (/s$/.test(w) && !/ss$/.test(w)) out.add(w.slice(0, -1));
    if (/en$/.test(w)) {
      const stem = w.slice(0, -2);
      out.add(stem);
      if (/([bdfgklmnprst])\1$/.test(stem)) out.add(stem.slice(0, -1));
      if (/[aeiou][bcdfghjklmnpqrstvwxz]$/.test(stem) && stem.length >= 4) {
        out.add(stem.slice(0, -1) + stem.slice(-2, -1) + stem.slice(-1));
      }
    }
  }
  const lijst = [...out];
  if (_variantCache.size < 5e3) _variantCache.set(w, lijst);
  return lijst;
}
const INGREDIENT_SYNONYMS = [
  ["knoflook", "knoflookteen", "knoflooktenen", "knoflookteentje", "knoflookteentjes", "teentje knoflook"],
  ["kip", "kipfilet", "kipdij", "kipdijfilet", "kippenpoot", "kipreepjes", "kippendij"],
  // Geen tomatenblokjes: dat zijn blikken, en "4 tomaten" werd zo 4 blikken.
  ["tomaat", "tomaten", "trostomaat", "kerstomaat", "cherrytomaat", "cherrytomaatjes", "snoeptomaat"],
  ["ui", "uien", "sjalot", "sjalotje"],
  ["room", "kookroom", "slagroom"],
  ["melk", "halfvolle melk", "volle melk", "magere melk"],
  ["gehakt", "rundergehakt", "varkensgehakt"],
  ["spek", "spekjes", "katenspek", "ontbijtspek"],
  ["wortel", "wortels", "winterpeen", "bospeen", "worteltjes"],
  ["aardappel", "aardappelen"],
  ["boter", "roomboter"],
  ["olie", "olijfolie", "zonnebloemolie", "bakolie"],
  ["bouillon", "bouillonblokje", "bouillonblokjes"],
  ["pasta", "spaghetti", "macaroni", "penne", "tagliatelle", "fusilli"],
  ["kaas", "geraspte kaas"]
];
function nameWords(s) {
  return norm(s).replace(/\(.*?\)/g, " ").replace(/[^a-zà-ÿ\s-]/g, " ").replace(/-+/g, " ").split(/\s+/).filter(Boolean);
}
function wordsEqual(a, b) {
  if (a === b) return true;
  const va = wordVariants(a), vb = wordVariants(b);
  return va.some((x) => vb.includes(x));
}
const SYNONYM_INDEX = (() => {
  const index = /* @__PURE__ */ new Map();
  INGREDIENT_SYNONYMS.forEach((group) => {
    group.forEach((term) => {
      if (!index.has(term)) index.set(term, group);
      if (!term.includes(" ")) {
        wordVariants(term).forEach((v) => {
          if (!index.has(v)) index.set(v, group);
        });
      }
    });
  });
  return index;
})();
function synonymGroup(words) {
  const joined = words.join(" ");
  const viaHeel = SYNONYM_INDEX.get(joined);
  if (viaHeel) return viaHeel;
  for (const w of words) {
    const direct = SYNONYM_INDEX.get(w);
    if (direct) return direct;
    for (const v of wordVariants(w)) {
      const via = SYNONYM_INDEX.get(v);
      if (via) return via;
    }
  }
  return null;
}
const _matchCache = /* @__PURE__ */ new Map();
function namesMatch(a, b) {
  const na = norm(a), nb = norm(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const sleutel = na < nb ? na + "\0" + nb : nb + "\0" + na;
  const bekend = _matchCache.get(sleutel);
  if (bekend !== void 0) return bekend;
  const uitkomst = namesMatchBerekenen(na, nb);
  if (_matchCache.size < 2e4) _matchCache.set(sleutel, uitkomst);
  return uitkomst;
}
function namesMatchBerekenen(na, nb) {
  const wa = nameWords(na), wb = nameWords(nb);
  if (!wa.length || !wb.length) return false;
  const ga = synonymGroup(wa), gb = synonymGroup(wb);
  if (ga && gb && ga === gb) return true;
  const shorter = wa.length <= wb.length ? wa : wb;
  const longer = shorter === wa ? wb : wa;
  if (shorter.every((s) => longer.some((l) => wordsEqual(s, l))) && shorter.length * 2 >= longer.length) return true;
  if (aaneenMatch(wa, wb)) return true;
  return false;
}
function aaneenMatch(wa, wb) {
  const kort = wa.length <= wb.length ? wa : wb;
  const lang = kort === wa ? wb : wa;
  const doel = kort.join("");
  if (doel.length < 6) return false;
  for (let start = 0; start < lang.length; start++) {
    let stuk = "";
    for (let eind = start; eind < lang.length; eind++) {
      stuk += lang[eind];
      if (stuk.length > doel.length + 3) break;
      if (eind === start) continue;
      if (stuk === doel) return true;
      if (wordVariants(stuk).includes(doel) || wordVariants(doel).includes(stuk)) return true;
    }
  }
  return false;
}
function letterAfstand(a, b, grens) {
  if (Math.abs(a.length - b.length) > grens) return grens + 1;
  let vorige = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const huidige = [i];
    let besteOpRij = i;
    for (let j = 1; j <= b.length; j++) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      huidige[j] = Math.min(huidige[j - 1] + 1, vorige[j] + 1, vorige[j - 1] + kosten);
      if (huidige[j] < besteOpRij) besteOpRij = huidige[j];
    }
    if (besteOpRij > grens) return grens + 1;
    vorige = huidige;
  }
  return vorige[b.length];
}
function naamKern(s) {
  return nameWords(s).join("");
}
function woordLijktOp(a, b) {
  if (wordsEqual(a, b)) return true;
  if (a.length >= 5 && b.includes(a)) return true;
  if (b.length >= 5 && a.includes(b)) return true;
  return false;
}
function vindVoorraadKandidaten(naam, inventory, eenheid = null) {
  const kern = naamKern(naam);
  const gevraagd = norm(naam);
  const eenheidBonus = (item) => {
    if (!eenheid) return 0;
    const a = (eenheid || "").toLowerCase(), b = (item.unit || "").toLowerCase();
    if (a === b) return 6;
    return convertAmount(1, a, b) !== null ? 3 : 0;
  };
  const sterk = [];
  const zwak = [];
  inventory.forEach((item) => {
    if (/^vriezer\s*:/i.test(item.name || "")) return;
    const bijnamen = Array.isArray(item.aliases) ? item.aliases : [];
    const itemNaam = norm(item.name);
    if (bijnamen.some((a) => norm(a) === gevraagd)) {
      sterk.push({ item, reden: "eerder zo genoemd", score: 280 + eenheidBonus(item) });
      return;
    }
    if (itemNaam === gevraagd) {
      sterk.push({ item, reden: "precies dezelfde naam", score: 300 + eenheidBonus(item) });
      return;
    }
    if (namesMatch(item.name, naam) && !pastBijRecept(item.name, { name: naam, unit: eenheid })) {
      zwak.push({ item, reden: "lijkt erop, maar ander product", score: 30 });
      return;
    }
    if (namesMatch(item.name, naam)) {
      sterk.push({ item, reden: "zelfde naam", score: 100 - Math.abs(itemNaam.length - gevraagd.length) * 0.5 + eenheidBonus(item) });
      return;
    }
    const itemKern = naamKern(item.name);
    if (!kern || !itemKern) return;
    if (kern.length >= 5 && itemKern.includes(kern)) {
      zwak.push({ item, reden: `"${naam}" zit in "${item.name}"`, score: 60 - (itemKern.length - kern.length) * 0.5 });
      return;
    }
    if (itemKern.length >= 5 && kern.includes(itemKern)) {
      zwak.push({ item, reden: `"${item.name}" zit in "${naam}"`, score: 55 - (kern.length - itemKern.length) * 0.5 });
      return;
    }
    const wa = nameWords(naam), wb = nameWords(item.name);
    const kort = wa.length <= wb.length ? wa : wb;
    const lang = kort === wa ? wb : wa;
    if (kort.length && kort.every((k) => lang.some((l) => woordLijktOp(k, l)))) {
      zwak.push({ item, reden: "zelfde woorden, andere schrijfwijze", score: 40 });
      return;
    }
    if (kern.length >= 5 && letterAfstand(kern, itemKern, 1) <= 1) {
      zwak.push({ item, reden: "bijna dezelfde naam \u2014 typefout?", score: 70 });
    }
  });
  sterk.sort((a, b) => b.score - a.score);
  zwak.sort((a, b) => b.score - a.score);
  const beste = sterk[0];
  const overduidelijk = beste && beste.score >= 280;
  const gelijkspel = sterk.length > 1 && Math.abs(sterk[0].score - sterk[1].score) < 0.5;
  const enige = sterk.length === 1 && zwak.length === 0;
  const beslist = overduidelijk && !gelijkspel || enige;
  return {
    zeker: beslist ? beste.item : null,
    kandidaten: beslist ? [] : [...sterk, ...zwak].slice(0, 4)
  };
}
function voorraadSuggesties(tekst, inventory, max = 6) {
  const q = norm(tekst || "").trim();
  const pool = (inventory || []).filter((i) => i && i.name && !/^vriezer\s*:/i.test(i.name));
  if (!q) return pool.slice(0, max);
  const score = (item) => {
    const n = norm(item.name);
    const bijnamen = Array.isArray(item.aliases) ? item.aliases : [];
    if (n === q) return 100;
    if (n.startsWith(q)) return 80 - n.length * 0.1;
    if (bijnamen.some((a) => norm(a).startsWith(q))) return 70;
    if (n.includes(q)) return 60 - n.length * 0.1;
    if (q.length >= 3 && namesMatch(item.name, tekst)) return 40;
    return -1;
  };
  return pool.map((item) => ({ item, s: score(item) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, max).map((x) => x.item);
}
function naarVoorraadEenheid(hoeveelheid, vanEenheid, item) {
  const van = (vanEenheid || "").toLowerCase();
  const naar = (item.unit || "").toLowerCase();
  if (van === naar) return Number(hoeveelheid || 0);
  const recht = convertAmount(hoeveelheid, van, naar);
  if (recht !== null) return round2(recht);
  const gram = stukGewicht(item.name) || stukGewicht(van === "stuks" ? item.name : "");
  if (!gram) return null;
  if (van === "stuks" && UNIT_KIND[naar]) {
    const om = convertAmount(Number(hoeveelheid || 0) * gram, "g", naar);
    return om === null ? null : round2(om);
  }
  if (naar === "stuks" && UNIT_KIND[van]) {
    const inGram = convertAmount(hoeveelheid, van, "g");
    return inGram === null ? null : round2(inGram / gram);
  }
  return null;
}
const STUK_GEWICHTEN = [
  ["teentje knoflook", 5],
  ["teen knoflook", 5],
  ["knoflookteen", 5],
  ["knoflookteentje", 5],
  ["laurierblad", 0.2],
  ["kruidnagel", 0.1],
  ["bosje peterselie", 30],
  ["bosje bieslook", 15],
  ["bosje koriander", 30],
  ["chilipeper", 15],
  ["rode peper", 15],
  ["spaanse peper", 15],
  ["sjalotje", 25],
  ["sjalot", 25],
  ["lente-ui", 15],
  ["bosui", 15],
  ["rode ui", 100],
  ["ui", 100],
  ["uien", 100],
  ["eidooier", 18],
  ["eiwit", 33],
  ["eieren", 55],
  ["ei", 55],
  ["trostomaat", 100],
  ["cherrytomaatje", 15],
  ["cherrytomaat", 15],
  ["tomaat", 120],
  ["tomaten", 120],
  ["aardappel", 150],
  ["aardappelen", 150],
  ["wortel", 80],
  ["wortels", 80],
  ["winterpeen", 200],
  ["paprika", 150],
  ["courgette", 250],
  ["prei", 150],
  ["komkommer", 300],
  ["bleekselderij", 60],
  ["stengel bleekselderij", 60],
  ["venkelknol", 300],
  ["aubergine", 250],
  ["citroen", 100],
  ["limoen", 70],
  ["sinaasappel", 200],
  ["appel", 150],
  ["peer", 170],
  ["banaan", 120],
  ["avocado", 200],
  ["kipfilet", 150],
  ["kipfilets", 150],
  ["knoflook", 5],
  ["knoflookbol", 50],
  ["zalmfilet", 125],
  ["visfilet", 125],
  ["kabeljauwfilet", 125],
  ["witvis", 125],
  ["kipdijfilet", 100],
  ["kippenpoot", 200],
  ["drumstick", 100],
  ["speklap", 40],
  ["schnitzel", 120],
  ["hamburger", 100],
  ["gehaktbal", 90],
  ["braadworst", 90],
  ["rookworst", 275],
  ["knakworst", 25],
  ["cordon bleu", 150],
  ["saucijs", 90],
  ["plak ham", 20],
  ["ham", 20],
  ["witlof", 100],
  ["witlofstronk", 100],
  ["stronk witlof", 100],
  ["broccoli", 400],
  ["bloemkool", 800],
  ["spitskool", 700],
  ["venkel", 300],
  ["mais", 200],
  ["maiskolf", 200],
  ["radijs", 8],
  ["biet", 150],
  ["rode biet", 150],
  ["pastinaak", 150],
  ["knolselderij", 700],
  ["koolrabi", 300],
  ["artisjok", 300],
  ["mozzarella", 125],
  ["bol mozzarella", 125],
  ["burrata", 125],
  ["wrap", 40],
  ["tortilla", 40],
  ["pitabroodje", 60],
  ["pita", 60],
  ["boterham", 35],
  ["snee brood", 35],
  ["broodje", 60],
  ["bagel", 85],
  ["beschuit", 10],
  ["cracker", 8],
  ["rijstwafel", 8],
  ["bouillonblokje", 4],
  ["bouillonblokjes", 4],
  ["stockcube", 4],
  ["blik", 400],
  ["blikje", 400],
  ["pot", 350],
  ["potje", 350],
  ["pak", 500],
  ["tomatenblokjes", 400],
  ["kokosmelk", 400]
];
function stukGewicht(naam) {
  const woorden = nameWords(naam);
  if (!woorden.length) return null;
  let beste = null;
  for (const [sleutel, gram] of STUK_GEWICHTEN) {
    const sleutelWoorden = sleutel.split(" ");
    const raak = sleutelWoorden.every(
      (sw) => woorden.some((w) => wordsEqual(w, sw))
    );
    if (raak && (!beste || sleutel.length > beste.sleutel.length)) beste = { sleutel, gram };
  }
  return beste ? beste.gram : null;
}
const UNIT_BASE = {
  g: 1,
  kg: 1e3,
  ml: 1,
  l: 1e3,
  eetlepel: 15,
  theelepel: 5,
  snufje: 0.5
};
const UNIT_KIND = {
  g: "massa",
  kg: "massa",
  ml: "volume",
  l: "volume",
  // Een eetlepel meten we in milliliters, maar voor droge kruiden komt dat
  // dicht genoeg bij grammen om bruikbaar te zijn.
  eetlepel: "maat",
  theelepel: "maat",
  snufje: "maat"
};
function vergelijkbaar(a, b) {
  const ka = UNIT_KIND[a], kb = UNIT_KIND[b];
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  return ka === "maat" || kb === "maat";
}
function convertAmount(amount, fromUnit, toUnit) {
  const f = (fromUnit || "").toLowerCase(), t = (toUnit || "").toLowerCase();
  if (f === t) return Number(amount || 0);
  if (vergelijkbaar(f, t)) {
    return Number(amount || 0) * UNIT_BASE[f] / UNIT_BASE[t];
  }
  return null;
}
const NEUTRALE_WOORDEN = /* @__PURE__ */ new Set([
  "vers",
  "verse",
  "groot",
  "grote",
  "klein",
  "kleine",
  "middelgrote",
  "fijn",
  "fijne",
  "bio",
  "biologisch",
  "biologische",
  "rode",
  "rood",
  "witte",
  "wit",
  "gele",
  "geel",
  "groene",
  "groen",
  "half",
  "om",
  "halfvolle",
  "volle",
  "magere",
  "nieuwe",
  "kruimige",
  "vastkokende",
  "festijn",
  "geraspte",
  "geraspt",
  "gesneden",
  "fijngesneden",
  "gehakte",
  "uitgelekt",
  "uitgelekte",
  "of",
  "en",
  "met",
  "van",
  "stuk",
  "stuks",
  "teen",
  "tenen",
  "teentje",
  "teentjes",
  "takje",
  "takjes",
  "extra",
  "vierge",
  "mild",
  "milde",
  "licht",
  "lichte",
  "zwart",
  "zwarte",
  "volkoren",
  "julienne",
  "houdbaar",
  "houdbare",
  "mix",
  "kruidenmix",
  "kruidenmengsel",
  "specerijenmix",
  // De vorm is hierboven al vergeleken; die woorden tellen hier niet nog eens.
  "poeder",
  "gemalen",
  "blik",
  "blikje",
  "blikken",
  "gedroogd",
  "gedroogde",
  "gebakken",
  "gekookt",
  "gekookte"
]);
const PASTA_ALS_SMEERSEL = /\b(curry|kerrie|tikka|masala|sambal|miso|gember|knoflook|harissa|pinda|sesam|tandoori|korma|rendang|laksa|chipotle|vanille|amandel|pistache|truffel|olijven|tomaten)\b[^()]*\bpasta\b|\bpaste\b/;
const VERS_BASIS = [
  "paprika",
  "ui",
  "uien",
  "sjalot",
  "sjalotje",
  "knoflook",
  "gember",
  "tomaat",
  "tomaten",
  "wortel",
  "citroen",
  "limoen",
  "peterselie",
  "koriander",
  "basilicum"
];
function productVormen(naam) {
  const tekst = norm(naam);
  const woorden = tekst.replace(/[^a-zà-ÿ\s-]/g, " ").replace(/-+/g, " ").split(/\s+/).filter(Boolean);
  const v = /* @__PURE__ */ new Set();
  woorden.forEach((w) => {
    if (w === "poeder" || w === "gemalen" || w.length > 6 && w.endsWith("poeder")) v.add("poeder");
    if (w === "blik" || w === "blikje" || w === "blikken" || /blokjes?$/.test(w)) v.add("blik");
    if (w === "gedroogd" || w === "gedroogde") v.add("gedroogd");
    if (w === "gebakken") v.add("gebakken");
    if (w === "gekookt" || w === "gekookte") v.add("gekookt");
    if (w === "mix" || w === "kruidenmix" || w === "kruidenmengsel" || w === "specerijenmix" || w === "marinade") v.add("mix");
  });
  if (PASTA_ALS_SMEERSEL.test(tekst)) v.add("smeersel");
  return v;
}
const LEPELMATEN = /* @__PURE__ */ new Set(["eetlepel", "theelepel", "snufje"]);
function lijktVers(naam, eenheid) {
  const w = nameWords(naam);
  if (/\bverse?\b/.test(norm(naam))) return true;
  if ((eenheid || "").toLowerCase() === "stuks") return true;
  if (LEPELMATEN.has((eenheid || "").toLowerCase())) return false;
  return w.some((x) => VERS_BASIS.some((b) => wordsEqual(x, b)));
}
function synoniemTerm(woorden) {
  const groep = synonymGroup(woorden);
  if (!groep) return null;
  const algemeen = groep[0];
  let term = null;
  const kandidaat = (t) => {
    if (!groep.includes(t)) return;
    const isAlgemeen = wordVariants(t).some((x) => wordVariants(algemeen).includes(x));
    if (!term || term.algemeen && !isAlgemeen) term = { t, algemeen: isAlgemeen };
  };
  kandidaat(woorden.join(" "));
  woorden.forEach((w) => {
    kandidaat(w);
    wordVariants(w).forEach(kandidaat);
  });
  return term ? { groep, ...term } : null;
}
const ZELFDE_PRODUCT = [
  ["knoflook", "knoflookteen", "knoflooktenen", "knoflookteentje", "knoflookteentjes", "teentje knoflook"],
  ["kipdij", "kipdijfilet", "kippendij"],
  ["kipfilet", "kipreepjes"],
  ["kerstomaat", "cherrytomaat", "cherrytomaatjes", "snoeptomaat"],
  ["sjalot", "sjalotje"],
  ["halfvolle melk", "volle melk", "magere melk"],
  ["spek", "spekjes", "katenspek", "ontbijtspek"],
  ["wortel", "wortels", "winterpeen", "bospeen", "worteltjes"],
  ["aardappel", "aardappelen"],
  ["boter", "roomboter"],
  ["bouillon", "bouillonblokje", "bouillonblokjes"]
];
const STRIKTE_GROEPEN = /* @__PURE__ */ new Set(["tomaat"]);
const zelfdeProduct = (a, b) => ZELFDE_PRODUCT.some((set) => set.some((x) => wordVariants(a).includes(x) || x === a) && set.some((x) => wordVariants(b).includes(x) || x === b));
function pastBijRecept(itemNaam, ing) {
  const na = norm(itemNaam), nb = norm(ing && ing.name);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const vi = productVormen(itemNaam), vr = productVormen(ing.name);
  for (const vorm of /* @__PURE__ */ new Set([...vi, ...vr])) {
    if (vi.has(vorm) === vr.has(vorm)) continue;
    if (vorm === "poeder") {
      const zonder = vi.has(vorm) ? { naam: ing.name, eenheid: ing.unit } : { naam: itemNaam, eenheid: null };
      if (!lijktVers(zonder.naam, zonder.eenheid)) continue;
    }
    if (vorm === "blik" || vorm === "gedroogd") {
      const zonder = vi.has(vorm) ? ing.name : itemNaam;
      if (!lijktVers(zonder, null)) continue;
    }
    if (vorm === "mix" && vr.has(vorm) && LEPELMATEN.has((ing.unit || "").toLowerCase())) continue;
    return false;
  }
  const wi = nameWords(itemNaam), wr = nameWords(ing.name);
  if (aaneenMatch(wi, wr)) return true;
  const ti = synoniemTerm(wi), tr = synoniemTerm(wr);
  const inTerm = (w, t) => t && (t.t.split(" ").some((x) => wordsEqual(x, w)) || wordVariants(w).some((x) => t.groep.includes(x)));
  const extra = wr.filter((w) => !NEUTRALE_WOORDEN.has(w) && !wi.some((x) => wordsEqual(x, w)) && !inTerm(w, tr));
  if (extra.length) return false;
  if (ti && tr && ti.groep === tr.groep && !wordsEqual(ti.t, tr.t) && !zelfdeProduct(ti.t, tr.t)) {
    if (!ti.algemeen && !tr.algemeen) return false;
    if (STRIKTE_GROEPEN.has(ti.groep[0])) return false;
    if (!tr.algemeen && ti.algemeen) {
      const eigen = wi.filter((w) => !NEUTRALE_WOORDEN.has(w) && !wr.some((x) => wordsEqual(x, w)) && !inTerm(w, ti));
      if (eigen.length) return false;
    }
  }
  return true;
}
function isKliekjeProduct(item) {
  return !!(item && (item.sourceRecipeId || /^(vriezer|restje)\b/i.test(norm(item.name))));
}
function findInventoryMatch(inventory, ing) {
  if (!ing) return null;
  if (ing.inventoryItemId) {
    const linked = inventory.find((i) => i.id === ing.inventoryItemId);
    if (linked) return linked;
  }
  const kandidaten = inventory.filter((i) => !isKliekjeProduct(i) && namesMatch(i.name, ing.name) && pastBijRecept(i.name, ing));
  if (!kandidaten.length) return null;
  if (kandidaten.length === 1) return kandidaten[0];
  const gevraagd = norm(ing.name);
  const score = (item) => {
    let s = 0;
    const naam = norm(item.name);
    if (naam === gevraagd) s += 100;
    else if (nameWords(naam).length === nameWords(gevraagd).length) s += 20;
    if (convertAmount(1, ing.unit, item.unit) !== null) s += 30;
    if (Number(item.current || 0) > 0) s += 15;
    s -= Math.abs(naam.length - gevraagd.length) * 0.2;
    return s;
  };
  return [...kandidaten].sort((a, b) => score(b) - score(a))[0];
}
const PAKKET_NAAM = /verspakket|maaltijdpakket|kookpakket/i;
function isHeelPakket(ing) {
  return !!ing && PAKKET_NAAM.test(ing.name || "") && (ing.unit || "stuks").toLowerCase() === "stuks";
}
function pakketSchaal(recipe, scale = 1) {
  const s = Number(scale) || 1;
  if (!recipe || !(recipe.ingredients || []).some(isHeelPakket)) return s;
  return Math.max(1, Math.ceil(s - 1e-9));
}
function stockVsNeed(item, ing, scale = 1) {
  if (!item) return null;
  const gevraagd = Number(ing.amount || 0) * scale;
  const need = convertAmount(gevraagd, ing.unit, item.unit);
  if (need !== null) return { have: Number(item.current || 0), need, unit: item.unit };
  const ingUnit = (ing.unit || "").toLowerCase();
  const itemUnit = (item.unit || "").toLowerCase();
  const gram = stukGewicht(ing.name) || stukGewicht(item.name);
  if (!gram) return null;
  if (ingUnit === "stuks" && UNIT_KIND[itemUnit]) {
    const inGram = gevraagd * gram;
    const need2 = convertAmount(inGram, "g", itemUnit);
    if (need2 === null) return null;
    return { have: Number(item.current || 0), need: need2, unit: itemUnit, geschat: true };
  }
  if (itemUnit === "stuks" && UNIT_KIND[ingUnit]) {
    const inGram = convertAmount(gevraagd, ingUnit, "g");
    if (inGram === null) return null;
    return { have: Number(item.current || 0), need: inGram / gram, unit: "stuks", geschat: true };
  }
  return null;
}
const GANGBARE_MATEN = {
  g: [100, 250, 500, 750, 1e3, 1500],
  ml: [250, 500, 750, 1e3],
  kg: [0.5, 1, 1.5, 2, 2.5],
  l: [0.5, 1, 1.5, 2],
  stuks: [1, 2, 3, 4, 6, 10, 12]
};
function maatSuggesties(huidig, eenheid, eerderGekozen = [], max = 5) {
  const e = (eenheid || "").toLowerCase();
  const nu = Number(huidig) || 0;
  const uit = [];
  const voegToe = (waarde) => {
    const w = round2(Number(waarde));
    if (!isFinite(w) || w <= 0 || w === nu) return;
    if (uit.some((x) => x === w)) return;
    uit.push(w);
  };
  (eerderGekozen || []).forEach(voegToe);
  const kleineMaat = (e === "g" || e === "ml") && nu < 100;
  if (!kleineMaat) voegToe(nu * 2);
  const standaard = GANGBARE_MATEN[e] || [];
  const groter = standaard.filter((m) => m > nu).sort((a, b) => a - b);
  const kleiner = standaard.filter((m) => m < nu).sort((a, b) => b - a);
  [...groter, ...kleiner].forEach(voegToe);
  return uit.slice(0, max);
}
function netteHoeveelheid(hoeveelheid, eenheid) {
  const e = (eenheid || "").toLowerCase();
  const n = Number(hoeveelheid || 0);
  if (!isFinite(n) || n <= 0) return 0;
  if (e === "g" || e === "ml") return Math.max(1, Math.round(n));
  if (e === "stuks") return Math.max(1, Math.ceil(n - 1e-3));
  return Math.max(0.01, round2(n));
}
function boodschapRegel(need, inventory) {
  const item = findInventoryMatch(inventory, need);
  if (!item && isPantryBasic(need.name)) return null;
  const cmp = item ? stockVsNeed(item, need, 1) : null;
  let eenheid, hoeveelheid;
  if (cmp && !cmp.geschat) {
    const tekort = cmp.need - cmp.have;
    if (tekort <= 0) return null;
    eenheid = cmp.unit;
    hoeveelheid = tekort;
  } else if (cmp) {
    if (cmp.have >= cmp.need) return null;
    eenheid = need.unit;
    hoeveelheid = Number(need.amount || 0);
  } else {
    eenheid = need.unit;
    hoeveelheid = Number(need.amount || 0);
  }
  const bedrag = netteHoeveelheid(hoeveelheid, eenheid);
  if (!bedrag) return null;
  const naam = item ? item.name : need.name;
  let categorie = normalizeCategory(item ? item.category : "");
  if (!categorie || categorie === "Overig") categorie = guessCategory(naam);
  return { name: naam, unit: eenheid, amount: bedrag, category: categorie };
}
const EMOJI_KEYWORDS = [
  [["spaghetti", "pasta", "macaroni", "lasagne", "penne", "tagliatelle"], "\u{1F35D}"],
  [["soep", "bouillon"], "\u{1F372}"],
  [["salade", "sla"], "\u{1F957}"],
  [["kip", "kipfilet"], "\u{1F357}"],
  [["vis", "zalm", "tonijn", "garnaal", "garnalen"], "\u{1F41F}"],
  [["taart", "cake", "gebak", "koek"], "\u{1F370}"],
  [["brood", "bolletje", "toast"], "\u{1F35E}"],
  [["pizza"], "\u{1F355}"],
  [["curry"], "\u{1F35B}"],
  [["rijst", "risotto", "nasi"], "\u{1F35A}"],
  [["stamppot", "hutspot", "aardappel", "puree"], "\u{1F954}"],
  [["ei", "omelet", "eieren"], "\u{1F373}"],
  [["burger"], "\u{1F354}"],
  [["wrap", "burrito", "taco", "quesadilla"], "\u{1F32F}"],
  [["pannenkoek"], "\u{1F95E}"],
  [["biefstuk", "rund", "gehakt", "worst", "vlees"], "\u{1F969}"],
  [["taco"], "\u{1F32E}"],
  [["noedel", "mie", "ramen"], "\u{1F35C}"],
  [["dessert", "toetje", "pudding", "ijs"], "\u{1F368}"]
];
function suggestEmoji(name) {
  const n = norm(name);
  if (!n) return "\u{1F37D}\uFE0F";
  for (const [keywords, emoji] of EMOJI_KEYWORDS) {
    if (keywords.some((k) => n.includes(k))) return emoji;
  }
  return "\u{1F37D}\uFE0F";
}
const CATEGORY_KEYWORDS = [
  [["vriezer", "diepvries", "ijsje", "ijstaart"], "Diepvries"],
  // Een paar groentenamen bevatten toevallig een ander trefwoord: "rucola"
  // bevat "cola", "waterkers" bevat "water", "boursin" bevat "ui". Ze staan
  // daarom bovenaan, vóór de regels waar ze anders in zouden vallen.
  [[
    "rucola",
    "waterkers",
    "tuinkers",
    "postelein",
    "radicchio",
    "paksoi",
    "salieblad",
    "bleekselderij",
    "knolselderij"
  ], "Groente & fruit"],
  // Let op de volgorde: dit blok staat met opzet vóór "Groente & fruit".
  // "Paprika poeder" bevat het woord "paprika" en belandde daardoor eerder bij
  // de groenten. Een specerij herken je aan het achtervoegsel, niet aan de
  // grondstof — daarom staan de poedervormen hier expliciet.
  [[
    "kruidenmix",
    "kipkruiden",
    "aardappelkruiden",
    "gerookte paprika",
    "paprika pikant",
    "paprikapoeder",
    "paprika poeder",
    "chilipoeder",
    "currypoeder",
    "kerriepoeder",
    "knoflookpoeder",
    "uienpoeder",
    "gemberpoeder",
    "korianderpoeder",
    "mosterdpoeder",
    "kaneelpoeder",
    "gemalen komijn",
    "gemalen koriander",
    "gemalen peper",
    "currypasta",
    "curry pasta",
    "gele curry",
    "groene curry",
    "rode curry",
    "kruidenpasta",
    "tikka masala",
    "specerij",
    "kruiden"
  ], "Kruiden & specerijen"],
  [[
    "chocopasta",
    "hagelslag",
    "hagel",
    "pindakaas",
    "jam",
    "honing",
    "stroop",
    "siroop",
    "notenpasta",
    "appelstroop",
    "muisjes"
  ], "Ontbijt & broodbeleg"],
  [[
    "spaghetti",
    "macaroni",
    "penne",
    "tagliatelle",
    "fusilli",
    "tortelloni",
    "lasagne",
    "pasta",
    "rijst",
    "risotto",
    "couscous",
    "bulgur",
    "quinoa",
    "noedel",
    "mihoen",
    "wrap",
    "tortilla",
    "gnocchi",
    "orzo",
    "rigatoni",
    "spaghetti",
    "farfalle",
    "polenta",
    "boekweit",
    "linzen",
    "spliterwt",
    "kapucijner",
    "gierst",
    "havermout",
    "mie",
    "udon",
    "soba",
    "basmati",
    "jasmijnrijst",
    "zilvervlies",
    "paellarijst",
    "risottorijst"
  ], "Pasta, rijst & wereldkeuken"],
  [[
    "kaas",
    "parmezaan",
    "boursin",
    "mozzarella",
    "feta",
    "brie",
    "camembert",
    "roomkaas",
    "geitenkaas",
    "cheddar",
    "halloumi",
    "pecorino",
    "grana padano",
    "gorgonzola",
    "gouda",
    "emmentaler",
    "manchego",
    "ricotta",
    "mascarpone",
    "burrata",
    "roquefort",
    "comt\xE9",
    "gruy\xE8re",
    "gruyere"
  ], "Kaas"],
  [[
    "tofu",
    "tempeh",
    "seitan",
    "vegaburger",
    "vegetarische",
    "falafel",
    "vleesvervanger"
  ], "Vega & vleesvervangers"],
  [[
    "kip",
    "gehakt",
    "spek",
    "worst",
    "ham",
    "zalm",
    "tonijn",
    "vis",
    "garnaal",
    "garnalen",
    "kabeljauw",
    "biefstuk",
    "rund",
    "varkens",
    "kalkoen",
    "spareribs",
    "gehaktbal",
    "vlees",
    "bacon",
    "filet",
    "schnitzel",
    "hamburger",
    "makreel",
    "haring",
    "mosselen",
    "fuet",
    "salami",
    "rookvlees",
    "riblap",
    "sukadelap",
    "speklap",
    "runderlap",
    "kalfs",
    "ossenhaas",
    "schenkel",
    "lamsvlees",
    "lamsbout",
    "entrecote",
    "chorizo",
    "shoarma",
    "gyros",
    "mosselen",
    "zeebaars",
    "schol",
    "forel",
    "witvis",
    "kippenbout",
    "kippendij",
    "kippenpoot"
  ], "Vlees & vis"],
  [[
    "melk",
    "boter",
    "yoghurt",
    "kwark",
    "kookroom",
    "slagroom",
    "room",
    "cr\xE8mefra\xEEche",
    "margarine",
    "ei",
    "eieren",
    "zuivel",
    "vla",
    "pudding",
    "chocomel",
    "skyr",
    "fra\xEEche",
    "fraiche",
    "karnemelk",
    "h\xFCttenk\xE4se",
    "koffiemelk"
  ], "Zuivel & eieren"],
  [[
    "brood",
    "pita",
    "kn\xE4ckebr\xF6d",
    "beschuit",
    "cracker",
    "toast",
    "croissant",
    "bagel",
    "stokbrood",
    "bolletjes",
    "naan",
    "paratha",
    "tortillawrap",
    "focaccia",
    "ciabatta"
  ], "Brood & bakkerij"],
  [[
    "bouillon",
    "passata",
    "tomatenpuree",
    "blik",
    "olijven",
    "sojasaus",
    "ketjap",
    "saus",
    "soep",
    "augurk",
    "zilverui",
    "mais",
    "bonen in blik",
    "kokosmelk",
    "kappertje",
    "mayonaise",
    "mosterd",
    "hummus",
    "pesto",
    "tapenade",
    "sambal",
    "oestersaus",
    "tamari",
    "kidneybonen",
    "witte bonen",
    "zwarte bonen",
    "tomatenpassata",
    "passata",
    "gezeefde tomaten",
    "kikkererwt"
  ], "Soepen, sauzen & conserven"],
  [[
    "chips",
    "nootjes",
    "noten",
    "walnoot",
    "walnut",
    "amandel",
    "pinda",
    "cashew",
    "borrelnoot",
    "zoutje",
    "pijnboompit",
    "zonnebloempit",
    "pompoenpit",
    "hazelnoot",
    "pistache",
    "paranoot",
    "macadamia"
  ], "Chips, noten & borrel"],
  [["koekje", "koek", "speculaas", "biscuit", "chocolade", "snoep", "drop", "reep"], "Koek & snoep"],
  [[
    "cola",
    "sap",
    "bier",
    "wijn",
    "koffie",
    "thee",
    "frisdrank",
    "limonade",
    "ranja",
    "sinas",
    "energiedrank",
    "smoothie",
    "drank",
    "water"
  ], "Dranken"],
  [["olijfolie", "zonnebloemolie", "sesamolie", "bakolie", "olie", "azijn", "balsamico"], "Olie, azijn & basis"],
  [[
    "suiker",
    "bloem",
    "tarwemeel",
    "bakpoeder",
    "gist",
    "vanillesuiker",
    "cacao",
    "amandelmeel",
    "paneermeel",
    "broodkruim",
    "maizena",
    "custard"
  ], "Bakken & zoetwaren"],
  [[
    "afwasmiddel",
    "wasmiddel",
    "vuilniszak",
    "keukenrol",
    "wc-papier",
    "schoonmaak",
    "aluminiumfolie",
    "vaatwastablet"
  ], "Huishouden"],
  [["maaltijdsalade", "kant-en-klaar", "restje", "maaltijd"], "Maaltijden & salades"],
  [[
    "ui",
    "knoflook",
    "tomaat",
    "tomaten",
    "paprika",
    "komkommer",
    "wortel",
    "peen",
    "prei",
    "broccoli",
    "bloemkool",
    "appel",
    "banaan",
    "citroen",
    "limoen",
    "avocado",
    "champignon",
    "spinazie",
    "sla",
    "andijvie",
    "boerenkool",
    "witlof",
    "pompoen",
    "aardappel",
    "krieltjes",
    "courgette",
    "aubergine",
    "framboos",
    "druif",
    "druiven",
    "peer",
    "peren",
    "sinaasappel",
    "mandarijn",
    "gember",
    "koriander",
    "basilicum",
    "peterselie",
    "bieslook",
    "venkel",
    "rabarber",
    "spruit",
    "aardbei",
    "kers",
    "kersen",
    "meloen",
    "kiwi",
    "mango",
    "ananas",
    "perzik",
    "abrikoos",
    "bosbes",
    "bramen",
    "granaatappel",
    "groente",
    "fruit",
    "kool",
    // Stonden er niet in en belandden daardoor in "Overig".
    "selderij",
    "sperzieboon",
    "sperziebonen",
    "haricot",
    "snijboon",
    "snijbonen",
    "doperwt",
    "doperwten",
    "tuinboon",
    "tuinbonen",
    "peultjes",
    "taug\xE9",
    "tauge",
    "rucola",
    "veldsla",
    "radijs",
    "radicchio",
    "pastinaak",
    "knolraap",
    "koolraap",
    "rammenas",
    "postelein",
    "paksoi",
    "bimi",
    "asperge",
    "asperges",
    "artisjok",
    "biet",
    "bieten",
    "bieslook",
    "dille",
    "munt",
    "salie",
    "waterkers",
    "sjalot",
    "lente-ui",
    "bosui",
    "pompoen",
    "butternut",
    "zoete aardappel",
    "maiskolf",
    "nectarine",
    "pruim",
    "pruimen",
    "dadel",
    "dadels",
    "vijg",
    "vijgen",
    "rozijn",
    "rozijnen",
    "cranberry",
    "passievrucht",
    "lychee",
    "papaya",
    "pomelo",
    "grapefruit",
    "braam",
    "veenbes",
    "kruisbes",
    "aalbes",
    "rode bes",
    "abrikoz",
    "zucchini",
    "parelui",
    "salademix",
    "groentemix",
    "roerbakgroente",
    "andijvie",
    "witlof",
    "venkelknol",
    "limoen"
  ], "Groente & fruit"],
  [[
    "zout",
    "peper",
    "paprikapoeder",
    "kerrie",
    "komijn",
    "kaneel",
    "oregano",
    "tijm",
    "laurier",
    "nootmuskaat",
    "kurkuma",
    "kardemom",
    "sumak",
    "steranijs",
    "foelie",
    "jeneverbes",
    "sesamzaad",
    "chilivlokken",
    "garam",
    "masala",
    "aromat",
    "baharat",
    "chili",
    "fenegriek",
    "kruidnagel",
    "cajun",
    "picadillo",
    "ras el hanout",
    "rozemarijn",
    "saffraan",
    "thijm",
    "yazzra",
    "piment",
    "karwij",
    "dragon",
    "marjolein",
    "bonenkruid",
    "venkelzaad",
    "korianderzaad",
    "komijnzaad",
    "peperkorrel",
    "kaffirlimoen",
    "citroengras",
    "fajita",
    "shoarmakruiden",
    "mexicaanse kruiden"
  ], "Kruiden & specerijen"]
];
const OFF_CATEGORY_RULES = [
  [["fruit", "vegetable", "potato", "tomato", "onion", "fresh-produce", "salad", "herb-fresh"], "Groente & Fruit"],
  [["dairies", "dairy", "milk", "cheese", "yogurt", "yoghurt", "cream", "butter", "egg"], "Zuivel"],
  [["meat", "poultry", "fish", "seafood", "sausage", "ham", "beef", "pork", "chicken", "cold-cuts"], "Vlees & Vis"],
  [["bread", "pasta", "cereal", "rice", "flour", "noodle", "bakery"], "Bakkerij & Granen"],
  [["spice", "condiment", "sauce", "herb", "oil", "vinegar", "seasoning", "dressing"], "Kruiden & Specerijen"],
  [["frozen"], "Diepvries"],
  [["beverage", "drink", "juice", "soda", "water", "beer", "wine", "coffee", "tea"], "Drank"]
];
const CATEGORIE_ALIASSEN = {
  "groente & fruit": "Groente & fruit",
  "zuivel": "Zuivel & eieren",
  "zuivel & eieren": "Zuivel & eieren",
  "vlees & vis": "Vlees & vis",
  "bakkerij & granen": "Brood & bakkerij",
  "brood & bakkerij": "Brood & bakkerij",
  "kruiden & specerijen": "Kruiden & specerijen",
  "drank": "Dranken",
  "dranken": "Dranken",
  "diepvries": "Diepvries",
  "houdbaar": "Soepen, sauzen & conserven",
  "conserven": "Soepen, sauzen & conserven",
  "overig": "Overig"
};
function normalizeCategory(category) {
  if (!category) return "Overig";
  const sleutel = String(category).trim().toLowerCase();
  if (CATEGORIE_ALIASSEN[sleutel]) return CATEGORIE_ALIASSEN[sleutel];
  const bekend = CATEGORIES.find((c) => c.toLowerCase() === sleutel);
  return bekend || category;
}
function guessCategory(name) {
  const n = norm(name);
  if (!n) return "Overig";
  const tokens = n.split(/[^a-zà-öø-ÿ]+/).filter(Boolean);
  for (const [keywords, category] of CATEGORY_KEYWORDS) {
    const matched = keywords.some(
      (k) => k.length <= 3 ? tokens.some((t) => t.startsWith(k)) : n.includes(k)
    );
    if (matched) return category;
  }
  return "Overig";
}
function categoryFromOffTags(tags) {
  if (!tags || !tags.length) return null;
  const joined = tags.join(" ").toLowerCase();
  for (const [words, category] of OFF_CATEGORY_RULES) {
    if (words.some((w) => joined.includes(w))) return category;
  }
  return null;
}
const PANTRY_BASICS = [
  "zout",
  "peper",
  "zwarte peper",
  "witte peper",
  "water",
  "suiker",
  "azijn",
  "olie",
  "olijfolie",
  "zonnebloemolie",
  "bakolie",
  "boter",
  "margarine",
  "bloem",
  "maizena",
  "kruiden",
  "specerijen",
  "paprikapoeder",
  "komijn",
  "kerrie",
  "kerriepoeder",
  "oregano",
  "tijm",
  "rozemarijn",
  "laurier",
  "laurierblad",
  "nootmuskaat",
  "kaneel",
  "chilipoeder",
  "mosterd",
  "honing",
  "sojasaus",
  "ketjap",
  "bouillon",
  "bouillonblokje",
  "bouillonblokjes"
];
function isPantryBasic(name) {
  const n = norm(name);
  if (!n) return false;
  return PANTRY_BASICS.some((b) => n === b || namesMatch(n, b));
}
const KRUIDEN_VERS = "basilicum|peterselie|bladpeterselie|platte peterselie|koriander|tijm|oregano|rozemarijn|dille|bieslook|munt|salie";
const VERVANGERS = [
  { bron: /^sjalot(ten|jes|je)?$/, doel: /^(gele |witte |rode )?(ui|uien)$/, factor: 0.5, uitleg: "1 ui voor 2 sjalotten" },
  { bron: /^(rode|witte|gele) (ui|uien)$/, doel: /^(ui|uien)$/ },
  { bron: /^(kippen|kip)bouillon$/, doel: /bouillonblok.*kip|kippenbouillonblok/, blokje: true },
  { bron: /^runderbouillon$/, doel: /bouillonblok.*rund|runderbouillonblok/, blokje: true },
  { bron: /^(groente|vegetarische |vegeta\w*)bouillon$/, doel: /bouillonblok.*groente|groentebouillonblok/, blokje: true },
  { bron: /^(\w+ ?)?bouillon$/, doel: /bouillonblok/, blokje: true },
  { bron: /^bouillonblok(je|jes)?( \w+)?$/, doel: /bouillonblok/ },
  { bron: new RegExp(`^(verse? (${KRUIDEN_VERS})|(${KRUIDEN_VERS}) \\(vers\\))$`), doel: "gedroogdKruid", factor: 1 / 3, uitleg: "gedroogd: een derde van de verse hoeveelheid" },
  { bron: /^kookroom$/, doel: /^(slag)?room$/ },
  { bron: /^(slag)?room$|^ongeklopte slagroom$/, doel: /^kookroom$/ },
  { bron: /^cr[eè]me fra[iî]che$/, doel: /^zure room$/ },
  { bron: /^zure room$/, doel: /^cr[eè]me fra[iî]che$/ },
  { bron: /^griekse yoghurt/, doel: /^(volle |magere )?yoghurt$/ },
  { bron: /^limoen(en)?$/, doel: /^citroen(en)?$/ },
  { bron: /^(parmezaan|parmezaanse kaas|parmigiano|grana padano|pecorino)/, doel: /parmezaan|parmigiano|grana padano|pecorino/ },
  { bron: /^(zonnebloemolie|neutrale olie|plantaardige olie|arachideolie|raapzaadolie)$/, doel: /^(olijfolie|zonnebloemolie)$/ },
  { bron: /^(witte wijnazijn|appelazijn|appelciderazijn)$/, doel: /wijnazijn|appelazijn/ },
  { bron: /^(ahornsiroop|maple syrup|agavesiroop)/, doel: /^honing$/ },
  { bron: /^honing$/, doel: /ahornsiroop|maple syrup/ },
  { bron: /^(palmsuiker|basterdsuiker|bruine suiker|rietsuiker)$/, doel: /^(suiker|basterdsuiker|rietsuiker|kristalsuiker)$/ },
  { bron: /^(penne|macaroni|fusilli|rigatoni|farfalle|pipe rigate|elleboogjes)( pasta)?$/, doel: /^(penne|macaroni|fusilli|rigatoni|farfalle|pipe rigate|elleboogjes)( pasta)?$/ },
  { bron: /^(spaghetti|tagliatelle|linguine|fettuccine|spaghettini)$/, doel: /^(spaghetti|tagliatelle|linguine|fettuccine|spaghettini)$/ },
  { bron: /^((basmati|jasmijn|pandan|langgraan|witte) ?)?rijst$/, doel: /^((basmati|jasmijn|pandan|langgraan|witte) ?)?rijst$/ },
  { bron: /^kip(filet|dijfilet)$|^kippendij(en|filet)?$/, doel: /^kipfilet$|^kippendij/ },
  { bron: /^(spekjes|spekblokjes|spekreepjes|pancetta)$/, doel: /^(spekjes|spekblokjes|spekreepjes|hamblokjes|hamreepjes|pancetta)$/ },
  { bron: /^((rode|gele|groene|oranje) )?paprika('?s)?$/, doel: /^puntpaprika|^paprika$/ },
  { bron: /^puntpaprika('?s)?$/, doel: /^paprika$/ },
  { bron: /^(tomatenblokjes|gehakte tomaten|gepelde tomaten)/, doel: /^(tomatenblokjes|gehakte tomaten|gepelde tomaten|passata|tomatenpassata|tomato passata|gezeefde tomaten)/ }
];
function zoekVervanger(ing, inventory = [], scale = 1) {
  const naam = norm(ing && ing.name).replace(/\s+/g, " ");
  if (!naam) return null;
  const kandidaten = (inventory || []).filter((i) => !isKliekjeProduct(i) && Number(i.current) > 0);
  for (const regel of VERVANGERS) {
    const m = naam.match(regel.bron);
    if (!m) continue;
    const past = (item) => {
      const n = norm(item.name).replace(/\s+/g, " ");
      if (n === naam) return false;
      if (regel.doel === "gedroogdKruid") {
        const kruid = (m[2] || m[3] || "").replace(/^(blad|platte) /, "");
        return !!kruid && n.includes(kruid) && !/vers/.test(n) && (normalizeCategory(item.category) === "Kruiden & specerijen" || /gedroogd/.test(n));
      }
      return regel.doel.test(n);
    };
    for (const item of kandidaten.filter(past)) {
      let nieuw;
      const eenheid = (ing.unit || "").toLowerCase();
      if (regel.blokje && (eenheid === "ml" || eenheid === "l")) {
        const ml = convertAmount(Number(ing.amount) || 0, eenheid, "ml");
        nieuw = { name: item.name, amount: Math.max(1, Math.ceil(ml / 500)), unit: "stuks", inventoryItemId: item.id };
      } else {
        nieuw = { name: item.name, amount: round2((Number(ing.amount) || 0) * (regel.factor || 1)), unit: ing.unit, inventoryItemId: item.id };
      }
      const cmp = stockVsNeed(item, nieuw, scale);
      if (!cmp || cmp.have < cmp.need) continue;
      return {
        item,
        ing: { ...nieuw, vervangtVoor: ing.name },
        uitleg: regel.blokje && (eenheid === "ml" || eenheid === "l") ? "1 blokje per halve liter" : regel.uitleg || null
      };
    }
  }
  return null;
}
function recipeReadiness(recipe, inventory, scale = 1) {
  const missing = [];
  const unknown = [];
  const estimated = [];
  let have = 0;
  let relevant = 0;
  (recipe.ingredients || []).forEach((ing) => {
    if (isPantryBasic(ing.name)) return;
    relevant += 1;
    const item = findInventoryMatch(inventory, ing);
    if (!item) {
      missing.push(ing.name);
      return;
    }
    const cmp = stockVsNeed(item, ing, scale);
    if (!cmp) {
      unknown.push(ing.name);
      return;
    }
    if (cmp.geschat) estimated.push(ing.name);
    if (cmp.have >= cmp.need) have += 1;
    else missing.push(ing.name);
  });
  return {
    have,
    relevant,
    missing,
    unknown,
    estimated,
    total: (recipe.ingredients || []).length,
    complete: relevant > 0 && missing.length === 0 && unknown.length === 0,
    canMake: relevant > 0 && missing.length === 0 && unknown.length === 0,
    tracked: relevant
  };
}
function parseSpokenDurationMinutes(text) {
  if (!text) return null;
  const n = text.toLowerCase();
  let totalMinutes = 0;
  let found = false;
  const hourMatch = n.match(/(\d+)\s*(uur|uren)/);
  if (hourMatch) {
    totalMinutes += Number(hourMatch[1]) * 60;
    found = true;
  }
  const minMatch = n.match(/(\d+)\s*(minuten|minuut|min)\b/);
  if (minMatch) {
    totalMinutes += Number(minMatch[1]);
    found = true;
  }
  return found ? totalMinutes : null;
}
function VoiceInputButton({ onResult, title, size = 15 }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = React.useRef(null);
  const supported = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!supported) return null;
  const start = () => {
    const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "nl-NL";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (e) => {
      const text = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : "";
      if (text) onResult(text);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };
  const stop = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false);
  };
  return /* @__PURE__ */ jsx(
    "button",
    {
      "aria-label": "Invoeren met spraak",
      onClick: listening ? stop : start,
      title: title || "Spreek in",
      style: {
        width: 44,
        height: 44,
        borderRadius: 10,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: `1.5px solid ${listening ? C.brick : C.borderTint}`,
        background: listening ? C.brick : C.cardBg,
        flexShrink: 0
      },
      children: /* @__PURE__ */ jsx(Mic, { size, color: listening ? "#fff" : C.inkSoft })
    }
  );
}
const AI_VERZOEK_BUDGET = 900 * 1024;
const FOTO_TRAPPEN = [
  [1600, 0.82],
  [1400, 0.78],
  [1200, 0.72],
  [1024, 0.68],
  [900, 0.58],
  [768, 0.48]
];
function canvasIsLeeg(ctx, width, height) {
  try {
    const stappen = 8;
    let eerste = null;
    for (let gx = 0; gx < stappen; gx++) {
      for (let gy = 0; gy < stappen; gy++) {
        const x = Math.min(width - 1, Math.floor((gx + 0.5) * width / stappen));
        const y = Math.min(height - 1, Math.floor((gy + 0.5) * height / stappen));
        const d = ctx.getImageData(x, y, 1, 1).data;
        if (eerste === null) {
          eerste = d;
          continue;
        }
        if (Math.abs(d[0] - eerste[0]) > 6 || Math.abs(d[1] - eerste[1]) > 6 || Math.abs(d[2] - eerste[2]) > 6) {
          return false;
        }
      }
    }
    if (!eerste) return true;
    return eerste[0] > 247 && eerste[1] > 247 && eerste[2] > 247;
  } catch (e) {
    return false;
  }
}
const FOTO_OPSLAG_TRAPPEN = [
  [1400, 0.82],
  [1200, 0.78],
  [1e3, 0.72],
  [800, 0.64]
];
const FOTO_OPSLAG_BUDGET = 400 * 1024;
function leesAlsAfbeelding(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("lezen mislukt"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("afbeelding ongeldig"));
      img.onload = () => {
        if (!img.width || !img.height) {
          reject(new Error("afbeelding ongeldig"));
          return;
        }
        resolve(img);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function tekenGeschaald(img, maxDim, controleerLeeg) {
  let width = img.width, height = img.height;
  if (width > maxDim || height > maxDim) {
    const scale = maxDim / Math.max(width, height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas niet beschikbaar");
  canvas.width = width;
  canvas.height = height;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  if (controleerLeeg && canvasIsLeeg(ctx, width, height)) throw new Error("leeg canvas");
  return canvas;
}
function fotoVoorOpslag(file, budget = FOTO_OPSLAG_BUDGET) {
  return leesAlsAfbeelding(file).then((img) => new Promise((resolve, reject) => {
    let laatste = null;
    let eersteTrap = true;
    const volgende = (i) => {
      if (i >= FOTO_OPSLAG_TRAPPEN.length) {
        if (laatste) resolve(laatste);
        else reject(new Error("afbeelding ongeldig"));
        return;
      }
      const [maxDim, quality] = FOTO_OPSLAG_TRAPPEN[i];
      let canvas;
      try {
        canvas = tekenGeschaald(img, maxDim, eersteTrap);
      } catch (e) {
        reject(e);
        return;
      }
      eersteTrap = false;
      canvas.toBlob((blob) => {
        if (!blob) {
          volgende(i + 1);
          return;
        }
        laatste = blob;
        if (blob.size <= budget) {
          resolve(blob);
          return;
        }
        volgende(i + 1);
      }, "image/jpeg", quality);
    };
    volgende(0);
  }));
}
function resizeImageFile(file, budget = AI_VERZOEK_BUDGET) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("lezen mislukt"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("afbeelding ongeldig"));
      img.onload = () => {
        if (!img.width || !img.height) {
          reject(new Error("afbeelding ongeldig"));
          return;
        }
        let laatste = null;
        let eersteTrap = true;
        for (const [maxDim, quality] of FOTO_TRAPPEN) {
          let canvas;
          try {
            canvas = tekenGeschaald(img, maxDim, eersteTrap);
          } catch (e) {
            reject(e);
            return;
          }
          eersteTrap = false;
          const base64 = canvas.toDataURL("image/jpeg", quality).split(",")[1] || "";
          if (!base64) continue;
          laatste = { base64, mediaType: "image/jpeg", bytes: base64.length, maxDim, quality };
          if (base64.length <= budget) {
            resolve(laatste);
            return;
          }
        }
        if (laatste) {
          resolve(laatste);
          return;
        }
        reject(new Error("afbeelding ongeldig"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
function gekooktOmschrijving(isoTijd) {
  if (!isoTijd) return "";
  const d = new Date(isoTijd);
  if (isNaN(d)) return "";
  const klok = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const vandaag = dateKey(/* @__PURE__ */ new Date());
  const toen = dateKey(d);
  if (toen === vandaag) return `vandaag om ${klok}`;
  const gisteren = /* @__PURE__ */ new Date();
  gisteren.setDate(gisteren.getDate() - 1);
  if (toen === dateKey(gisteren)) return `gisteren om ${klok}`;
  const dagen = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"];
  return `${dagen[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1} om ${klok}`;
}
function leesDag(weekmenu, day) {
  const raw = weekmenu ? weekmenu[day] : null;
  if (!raw) return null;
  if (typeof raw === "string") return { recipeId: raw, cook: "" };
  return raw;
}
function dagHeeftInhoud(entry) {
  const d = entry && typeof entry === "string" ? { recipeId: entry } : entry;
  if (!d) return false;
  return !!(d.recipeId || d.offNight || d.leftoverItemId || d.cook && String(d.cook).trim() || Array.isArray(d.attendees) && d.attendees.length || d.doublePortion || d.cookedAt || d.producedLeftoverId || d.cookSkipped || d.eatenAt);
}
function dagVraagtIngredienten(entry) {
  const d = entry && typeof entry === "string" ? { recipeId: entry } : entry;
  return !!(d && d.recipeId && !d.leftoverItemId && !d.cookedAt && !d.eatenAt);
}
function dagIsKliekjesavond(entry) {
  const d = entry && typeof entry === "string" ? null : entry;
  return !!(d && (d.leftoverItemId || d.eatenAt));
}
function extraVraagtIngredienten(extra) {
  return !!(extra && extra.recipeId && !extra.kliekje);
}
function kliekjeVerwijzingen(itemId, weekmenu, extras) {
  if (!itemId) return [];
  const uit = [];
  Object.entries(weekmenu || {}).forEach(([sleutel, e]) => {
    if (e && typeof e === "object" && e.leftoverItemId === itemId && !e.eatenAt) {
      uit.push({ soort: "dag", sleutel });
    }
  });
  (extras || []).forEach((x) => {
    if (x && x.kliekje && x.leftoverItemId === itemId && !x.eatenAt) {
      uit.push({ soort: "extra", id: x.id, sleutel: x.date });
    }
  });
  return uit.sort((a, b) => a.sleutel < b.sleutel ? -1 : a.sleutel > b.sleutel ? 1 : 0);
}
function kliekjeAfhandelen({ itemId, hoe, weekmenu, extras, vandaag = dateKey(/* @__PURE__ */ new Date()), nu = (/* @__PURE__ */ new Date()).toISOString() }) {
  const refs = kliekjeVerwijzingen(itemId, weekmenu, extras);
  const wm = { ...weekmenu };
  const uit = { weekmenu: wm, extrasStempel: [], extrasWeg: [], gestempeld: [], vrij: [], producent: [] };
  Object.keys(wm).forEach((sleutel) => {
    const dag = wm[sleutel];
    if (dag && dag.producedLeftoverId === itemId) {
      wm[sleutel] = { ...dag, producedLeftoverId: "geen" };
      uit.producent.push(sleutel);
    }
  });
  refs.forEach((r) => {
    const stempel = hoe === "opgegeten" && r.sleutel <= vandaag;
    if (r.soort === "dag") {
      const dag = wm[r.sleutel];
      if (stempel) {
        wm[r.sleutel] = { ...dag, eatenAt: nu };
      } else {
        wm[r.sleutel] = {
          ...dag,
          recipeId: null,
          leftoverItemId: null,
          eatenAt: null,
          cookedAt: null,
          producedLeftoverId: null,
          cookSkipped: false
        };
      }
    } else if (stempel) {
      uit.extrasStempel.push(r.id);
    } else {
      uit.extrasWeg.push(r.id);
    }
    (stempel ? uit.gestempeld : uit.vrij).push(r.sleutel);
  });
  return uit;
}
function kliekjesOpeten({ keuzes = [], dagSleutel = null, weekmenu = {}, extras = [], inventory = [], nu = (/* @__PURE__ */ new Date()).toISOString(), vandaag = dateKey(/* @__PURE__ */ new Date()) }) {
  let inv = inventory.map((i) => ({ ...i }));
  let wm = weekmenu;
  let wmGewijzigd = false;
  const extrasStempel = [];
  const extrasWeg = [];
  const vrij = [];
  const vrijgegeven = [];
  const resultaten = [];
  const extrasNu = () => extras.filter((e) => !extrasWeg.includes(e.id)).map((e) => extrasStempel.includes(e.id) ? { ...e, eatenAt: nu } : e);
  keuzes.forEach(({ itemId, porties, bakjes }) => {
    const item = inv.find((i) => i.id === itemId);
    if (!item) return;
    const gebruikt = Math.min(Math.max(0, Number(porties) || 0), Number(item.current) || 0);
    if (gebruikt <= 0) return;
    const rest = round2(Math.max(0, Number(item.current || 0) - gebruikt));
    if (dagSleutel) {
      const dag = leesDag(wm, dagSleutel);
      if (dag && dag.leftoverItemId === itemId && !dag.eatenAt) {
        wm = { ...wm, [dagSleutel]: { ...dag, eatenAt: nu } };
        wmGewijzigd = true;
      }
      extras.forEach((e) => {
        if (e.date === dagSleutel && e.kliekje && e.leftoverItemId === itemId && !e.eatenAt && !extrasStempel.includes(e.id)) {
          extrasStempel.push(e.id);
        }
      });
    }
    if (rest <= 0) {
      const r = kliekjeAfhandelen({ itemId, hoe: "opgegeten", weekmenu: wm, extras: extrasNu(), nu, vandaag });
      if (r.gestempeld.length || r.vrij.length || r.producent.length) {
        wm = r.weekmenu;
        wmGewijzigd = true;
      }
      extrasStempel.push(...r.extrasStempel);
      extrasWeg.push(...r.extrasWeg);
      vrij.push(...r.vrij);
    }
    const had = item.containers || [];
    const vrijNu = bakjes && bakjes.length ? bakjes.map(Number) : had.slice(0, gebruikt);
    vrijgegeven.push(...vrijNu);
    inv = rest > 0 ? inv.map((i) => i.id === itemId ? { ...i, current: rest, containers: had.filter((n) => !vrijNu.includes(Number(n))) } : i) : inv.filter((i) => i.id !== itemId);
    resultaten.push({ itemId, recipeId: item.sourceRecipeId || null, gebruikt, rest });
  });
  return { inventory: inv, weekmenu: wm, wmGewijzigd, extrasStempel, extrasWeg, vrij, vrijgegeven, resultaten };
}
function kliekjesVanAvond({ dagSleutel, weekmenu = {}, extras = [], inventory = [], recipes = [] }) {
  const dag = leesDag(weekmenu, dagSleutel) || {};
  const ids = [];
  if (dag.leftoverItemId && !dag.eatenAt) ids.push(dag.leftoverItemId);
  (extras || []).forEach((e) => {
    if (e && e.date === dagSleutel && e.kliekje && !e.eatenAt && e.leftoverItemId && !ids.includes(e.leftoverItemId)) {
      ids.push(e.leftoverItemId);
    }
  });
  return ids.map((id) => {
    const item = inventory.find((i) => i.id === id);
    const recipe = item && recipes.find((r) => r.id === item.sourceRecipeId);
    return item && recipe ? { item, recipe } : null;
  }).filter(Boolean);
}
function kliekjePlek(item) {
  return /^vriezer\s*:/i.test(item && item.name || "") ? "vriezer" : "koelkast";
}
function ontdooiHerinneringen({ weekmenu = {}, extras = [], inventory = [], recipes = [], nu = /* @__PURE__ */ new Date() }) {
  const vandaag = dateKey(nu);
  const morgenD = new Date(nu);
  morgenD.setDate(morgenD.getDate() + 1);
  const morgen = dateKey(morgenD);
  const uit = [];
  const voeg = (dag, wanneer) => kliekjesVanAvond({ dagSleutel: dag, weekmenu, extras, inventory, recipes }).filter((k) => kliekjePlek(k.item) === "vriezer").forEach((k) => uit.push({ dag, wanneer, ...k, sleutel: `${dag}:${k.item.id}` }));
  if (nu.getHours() < 17) voeg(vandaag, "vanavond");
  voeg(morgen, "morgen");
  return uit;
}
const ONTDOOID_SLEUTEL = "pollepel.ontdooid";
function leesOntdooid() {
  try {
    return JSON.parse(window.localStorage.getItem(ONTDOOID_SLEUTEL) || "{}") || {};
  } catch (e) {
    return {};
  }
}
function schrijfOntdooid(map) {
  const grens = dateKey(new Date(Date.now() - 7 * 864e5));
  const schoon = Object.fromEntries(Object.entries(map).filter(([k]) => k.slice(0, 10) >= grens));
  try {
    window.localStorage.setItem(ONTDOOID_SLEUTEL, JSON.stringify(schoon));
  } catch (e) {
  }
}
function AgvModal({ inventory = [], standaardPersonen = 2, standaardKinderen = 0, onMaak, onSpannender = null, onClose }) {
  const lijst = (soort) => inventory.filter((i) => agvSoort(i) === soort).sort((a, b) => (Number(b.current) > 0) - (Number(a.current) > 0) || (a.name || "").localeCompare(b.name || "", "nl"));
  const opties = { aardappel: lijst("aardappel"), groente: lijst("groente"), vlees: lijst("vlees") };
  const eerste = (d) => opties[d].find((i) => Number(i.current) > 0) || opties[d][0] || null;
  const [keuze, setKeuze] = useState(() => ({
    aardappel: eerste("aardappel") ? { id: eerste("aardappel").id, bereiding: "gekookt" } : null,
    groente: eerste("groente") ? { id: eerste("groente").id, bereiding: "gekookt" } : null,
    vlees: eerste("vlees") ? { id: eerste("vlees").id, bereiding: "pan" } : null
  }));
  const [volwassenen, setVolwassenen] = useState(Math.max(0, standaardPersonen - standaardKinderen));
  const [kinderen, setKinderen] = useState(Math.max(0, Math.min(standaardKinderen, standaardPersonen)));
  const personen = Math.max(1, volwassenen + kinderen);
  const [saus, setSaus] = useState("geen");
  const zet = (d, v) => setKeuze((k) => ({ ...k, [d]: v }));
  const volledig = Object.fromEntries(Object.entries(keuze).filter(([, v]) => v && v.id).map(([d, v]) => [d, { item: inventory.find((i) => i.id === v.id), bereiding: v.bereiding }]).filter(([, v]) => v.item));
  const kan = Object.keys(volledig).length >= 2;
  return /* @__PURE__ */ jsxs(Modal, { title: "AGV'tje samenstellen", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0, lineHeight: 1.5 }, children: "Kies uit je voorraad. Pollepel maakt er een recept van met hoeveelheden en stappen; dat kijk je na voor je het bewaart." }),
    ["vlees", "groente", "aardappel"].map((d) => {
      const deel = AGV_DELEN[d];
      const k = keuze[d];
      return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ jsx("label", { htmlFor: `agv-${d}`, style: { display: "block", fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 6 }, children: deel.label }),
        /* @__PURE__ */ jsxs(
          "select",
          {
            id: `agv-${d}`,
            style: { ...inputStyle, width: "100%" },
            value: k ? k.id : "",
            onChange: (e) => zet(d, e.target.value ? { id: e.target.value, bereiding: k && k.bereiding || Object.keys(deel.bereidingen)[0] } : null),
            children: [
              /* @__PURE__ */ jsxs("option", { value: "", children: [
                "Geen ",
                deel.label.toLowerCase()
              ] }),
              opties[d].map((i) => /* @__PURE__ */ jsxs("option", { value: i.id, children: [
                i.name,
                Number(i.current) > 0 ? ` (${i.current} ${i.unit})` : " (op)"
              ] }, i.id))
            ]
          }
        ),
        k && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }, children: Object.entries(deel.bereidingen).map(([id]) => {
          const aan = k.bereiding === id;
          const tekst = { gekookt: "Koken", gebakken: "Bakken", puree: "Puree", oven: "Oven", pan: "Pan", airfryer: "Airfryer" }[id];
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-pressed": aan,
              onClick: () => zet(d, { ...k, bereiding: id }),
              style: {
                minHeight: 40,
                padding: "0 14px",
                borderRadius: 20,
                cursor: "pointer",
                fontFamily: FONT_BODY,
                fontSize: 13,
                background: aan ? C.successBg : "transparent",
                color: aan ? C.sage : C.ink,
                border: `1px solid ${aan ? C.sage : C.ceramicDark}`,
                fontWeight: aan ? 600 : 400
              },
              children: [
                aan ? "\u2713 " : "",
                tekst
              ]
            },
            id
          );
        }) })
      ] }, d);
    }),
    /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 6 }, children: "Sausje erbij?" }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: Object.entries(AGV_SAUZEN).map(([id, d]) => {
        const aan = saus === id;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            "aria-pressed": aan,
            onClick: () => setSaus(id),
            style: {
              minHeight: 40,
              padding: "0 14px",
              borderRadius: 20,
              cursor: "pointer",
              fontFamily: FONT_BODY,
              fontSize: 13,
              background: aan ? C.successBg : "transparent",
              color: aan ? C.sage : C.ink,
              border: `1px solid ${aan ? C.sage : C.ceramicDark}`,
              fontWeight: aan ? 600 : 400
            },
            children: [
              aan ? "\u2713 " : "",
              d.label
            ]
          },
          id
        );
      }) })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 2 }, children: "Wie eten er mee?" }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C.inkSoft, marginBottom: 6 }, children: portiesVoor(personen, kinderen) === personen ? `${personen} ${personen === 1 ? "portie" : "porties"}` : `Samen ${String(portiesVoor(personen, kinderen)).replace(".", ",")} porties: een kind eet een halve` }),
    [
      { label: "Volwassenen", waarde: volwassenen, zet: setVolwassenen, min: kinderen > 0 ? 0 : 1 },
      { label: "Kinderen", waarde: kinderen, zet: setKinderen, min: volwassenen > 0 ? 0 : 1 }
    ].map((t, i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: i === 1 ? 16 : 6 }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, flex: 1 }, children: t.label }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `Minder ${t.label.toLowerCase()}`, disabled: t.waarde <= t.min, onClick: () => t.zet((p) => Math.max(t.min, p - 1)), style: { minWidth: 44, minHeight: 44, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: "transparent", color: t.waarde <= t.min ? C.inkSoft : C.ink, cursor: t.waarde <= t.min ? "default" : "pointer" }, children: /* @__PURE__ */ jsx(Minus, { size: 16 }) }),
      /* @__PURE__ */ jsx("span", { "aria-live": "polite", style: { minWidth: 24, textAlign: "center", fontFamily: FONT_MONO, fontSize: 15, color: C.ink }, children: t.waarde }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-label": `Meer ${t.label.toLowerCase()}`, onClick: () => t.zet((p) => Math.min(12, p + 1)), style: { minWidth: 44, minHeight: 44, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: "transparent", color: C.ink, cursor: "pointer" }, children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
    ] }, t.label)),
    /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", full: true, disabled: !kan, onClick: () => onMaak(maakAgvRecept({ keuzes: volledig, personen, kinderen, saus, inventory })), children: "Maak recept" }),
    onSpannender && /* @__PURE__ */ jsx("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ jsx(GhostButton, { full: true, disabled: !kan, onClick: () => onSpannender({
      items: Object.values(volledig).map((v) => v.item),
      personen,
      kinderen,
      wens: `Een AGV-gerecht (aardappel, groente, vlees)${saus !== "geen" ? ` met ${AGV_SAUZEN[saus].label.toLowerCase()}` : " met een passend sausje"}, maar verrassender dan gewoon koken.`
    }), children: "\u2728 Maak het spannender (souschef)" }) }),
    !kan && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "8px 0 0" }, children: "Kies minstens twee van de drie." })
  ] });
}
function bouwIdeeenPrompt({ gekozen, voorraad, personen, kinderen = 0, wens, preferences }) {
  const lijst = (xs) => xs.map((i) => `- ${i.name} (${i.current} ${i.unit})`).join("\n");
  const apparaten = Array.isArray(preferences && preferences.apparaten) ? preferences.apparaten.join(", ") : "onbekend";
  const afkeur = (preferences && preferences.dislikes || []).join(", ") || "geen";
  const dieet = (preferences && preferences.diets || []).join(", ") || "geen";
  return `Je bent de souschef van een Nederlands huishouden. Bedenk DRIE verschillende avondmaaltijden voor ${personen} personen${kinderen ? `, waarvan ${kinderen} ${kinderen === 1 ? "kind" : "kinderen"} met een kleinere portie (reken een kind als een halve portie)` : ""}.

Gebruik in elk idee deze producten uit hun voorraad (zo veel mogelijk allemaal):
${lijst(gekozen)}

Ook in huis, mag je gebruiken:
${voorraad.map((i) => i.name).join(", ") || "onbekend"}

Je mag een paar producten toevoegen die ze NIET in huis hebben; die gaan op de boodschappenlijst. Houd dat beperkt.
${wens ? `Wens: ${wens}
` : ""}Keukenapparaten: ${apparaten}. Dieet: ${dieet}. Lusten ze niet: ${afkeur}.
Huiselijk, haalbaar op een doordeweekse avond (max. 45 minuten actief), Nederlandse benamingen. Elk idee duidelijk anders (bijv. Hollands, oven, wereldkeuken). Een saus of dressing hoort erbij waar het past.

Antwoord ALLEEN met JSON, geen uitleg ervoor of erna:
{"ideeen":[{"name":"...","kort":"\xE9\xE9n zin waarom dit lekker is","cookTime":30,"servings":${personen},"ingredients":[{"name":"...","amount":250,"unit":"g"}],"steps":["..."]}]}
Eenheden alleen: g, kg, ml, l, stuks, eetlepel, theelepel, snufje. Gebruik voor producten uit de voorraad exact hun naam.`;
}
function leesIdeeen(tekst) {
  const a = tekst.indexOf("{"), b = tekst.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("geen JSON");
  const d = JSON.parse(tekst.slice(a, b + 1));
  const ideeen = (d.ideeen || d.ideas || []).filter((x) => x && x.name && Array.isArray(x.ingredients) && Array.isArray(x.steps) && x.steps.length);
  if (!ideeen.length) throw new Error("geen idee\xEBn");
  return ideeen.slice(0, 3).map((x) => ({
    name: String(x.name).slice(0, 120),
    kort: String(x.kort || "").slice(0, 200),
    cookTime: Math.max(5, Math.min(240, Number(x.cookTime) || 30)),
    servings: Math.max(1, Math.min(12, Number(x.servings) || 2)),
    ingredients: x.ingredients.slice(0, 25).map((i) => ({ name: String(i && i.name || "").slice(0, 80), amount: Number(i && i.amount) || 0, unit: String(i && i.unit || "stuks").toLowerCase() })).filter((i) => i.name),
    steps: x.steps.slice(0, 12).map((t) => String(t).slice(0, 600))
  }));
}
function SouschefIdeeenModal({ inventory = [], preferences = {}, start = null, standaardPersonen = 2, standaardKinderen = 0, askClaude, onKies, onClose }) {
  const kanKiezen = inventory.filter((i) => Number(i.current) > 0 && !isKliekjeProduct(i) && !/^vriezer\s*:/i.test(i.name || "")).sort((a, b) => (a.name || "").localeCompare(b.name || "", "nl"));
  const metStart = !!(start && start.items && start.items.length);
  const [gekozen, setGekozen] = useState(() => metStart ? start.items.map((i) => i.id) : []);
  const [zoek, setZoek] = useState("");
  const personen = start && start.personen || Math.max(1, standaardPersonen);
  const kinderen = start && start.personen ? Number(start.kinderen) || 0 : Math.min(standaardKinderen, personen);
  const [stap, setStap] = useState(metStart ? "bezig" : "kies");
  const [ideeen, setIdeeen] = useState([]);
  const [fout, setFout] = useState("");
  const vraag = async (ids) => {
    setStap("bezig");
    setFout("");
    const sel = inventory.filter((i) => ids.includes(i.id));
    const prompt = bouwIdeeenPrompt({
      gekozen: sel,
      voorraad: kanKiezen.filter((i) => !ids.includes(i.id)).slice(0, 60),
      personen,
      kinderen,
      wens: start && start.wens,
      preferences
    });
    try {
      let lijst;
      try {
        lijst = leesIdeeen(await askClaude(prompt, 3500, true));
      } catch (e) {
        if (e && e.status) throw e;
        lijst = leesIdeeen(await askClaude(prompt, 3500, true));
      }
      setIdeeen(lijst);
      setStap("ideeen");
    } catch (e) {
      console.warn("Souschef-idee\xEBn mislukt:", e && e.message);
      setFout(e && e.status === 429 ? "Je hebt de souschef vandaag al vaak gevraagd. Probeer het morgen weer, of gebruik de AGV-bouwer." : "De souschef is nu niet bereikbaar. Probeer het later opnieuw, of gebruik de AGV-bouwer.");
      setStap("fout");
    }
  };
  useEffect(() => {
    if (metStart) vraag(gekozen);
  }, []);
  const zichtbaar = kanKiezen.filter((i) => !zoek.trim() || norm(i.name).includes(norm(zoek)));
  return /* @__PURE__ */ jsxs(Modal, { title: "Maak hier iets van", onClose, children: [
    stap === "kies" && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0, lineHeight: 1.5 }, children: "Vink aan wat op moet (hoogstens 6). De souschef bedenkt drie idee\xEBn met wat je in huis hebt." }),
      /* @__PURE__ */ jsx(
        "input",
        {
          style: { ...inputStyle, marginBottom: 10 },
          placeholder: "Zoeken in je voorraad\u2026",
          "aria-label": "Zoeken in je voorraad",
          value: zoek,
          onChange: (e) => setZoek(e.target.value)
        }
      ),
      /* @__PURE__ */ jsx("div", { style: { maxHeight: "42vh", overflowY: "auto", marginBottom: 12 }, children: zichtbaar.map((i) => {
        const aan = gekozen.includes(i.id);
        const vol = !aan && gekozen.length >= 6;
        return /* @__PURE__ */ jsxs("label", { style: { display: "flex", alignItems: "center", gap: 10, minHeight: 44, padding: "4px 2px", fontSize: 14, color: vol ? C.inkSoft : C.ink, cursor: vol ? "default" : "pointer" }, children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              type: "checkbox",
              checked: aan,
              disabled: vol,
              onChange: () => setGekozen((g) => aan ? g.filter((x) => x !== i.id) : [...g, i.id]),
              style: { width: 20, height: 20 }
            }
          ),
          /* @__PURE__ */ jsx("span", { style: { flex: 1 }, children: i.name }),
          /* @__PURE__ */ jsxs("span", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
            i.current,
            " ",
            i.unit
          ] })
        ] }, i.id);
      }) }),
      /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", full: true, disabled: !gekozen.length, onClick: () => vraag(gekozen), children: "\u2728 Bedenk 3 idee\xEBn" })
    ] }),
    stap === "bezig" && /* @__PURE__ */ jsx("p", { style: { fontSize: 14, color: C.ink, textAlign: "center", padding: "30px 0" }, children: "De souschef denkt na\u2026 dit duurt zo'n 20 seconden." }),
    stap === "fout" && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 14, color: C.ink, lineHeight: 1.5 }, children: fout }),
      /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", full: true, onClick: () => vraag(gekozen), children: "Opnieuw proberen" })
    ] }),
    stap === "ideeen" && /* @__PURE__ */ jsxs(Fragment, { children: [
      ideeen.map((idee, n) => {
        const missend = idee.ingredients.filter((ing) => !isPantryBasic(ing.name) && !findInventoryMatch(inventory, ing));
        return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 14, padding: "12px 14px", marginBottom: 10 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 15, fontWeight: 600, color: C.ink }, children: idee.name }),
          idee.kort && /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, marginTop: 3, lineHeight: 1.45 }, children: idee.kort }),
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 12, color: C.inkSoft, marginTop: 6 }, children: [
            idee.cookTime,
            " min \xB7 ",
            missend.length ? `nog kopen: ${missend.map((m) => m.name.toLowerCase()).join(", ")}` : "alles in huis"
          ] }),
          /* @__PURE__ */ jsx("div", { style: { marginTop: 10 }, children: /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", full: true, onClick: () => onKies(idee), children: "Dit wordt het" }) })
        ] }, n);
      }),
      /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => vraag(gekozen), children: "Drie andere idee\xEBn" })
    ] })
  ] });
}
function MaandStrook({ overzicht }) {
  const { nu, vorige, maand } = overzicht || {};
  if (!nu || nu.gekookt + nu.kliekjes === 0) return null;
  const meer = vorige && vorige.kliekjes > 0 && nu.kliekjes > vorige.kliekjes;
  return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, background: C.successBg, borderRadius: 12, padding: "10px 12px", marginBottom: 14 }, children: [
    /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: { fontSize: 20, flexShrink: 0 }, children: "\u{1F944}" }),
    /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0, fontSize: 13, color: C.ink, lineHeight: 1.45 }, children: [
      /* @__PURE__ */ jsxs("strong", { children: [
        maand.charAt(0).toUpperCase() + maand.slice(1),
        ":"
      ] }),
      " ",
      nu.gekookt,
      " keer gekookt",
      nu.kliekjes > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
        " en ",
        nu.kliekjes,
        " keer een kliekje opgegeten. Dat ",
        nu.kliekjes === 1 ? "is een avond" : `zijn ${nu.kliekjes} avonden`,
        " niet koken en niets weggooien."
      ] }) : /* @__PURE__ */ jsx(Fragment, { children: ". Nog geen kliekje opgegeten deze maand." }),
      meer && /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: [
        "Meer kliekjes dan vorige maand (",
        vorige.kliekjes,
        ")."
      ] })
    ] })
  ] });
}
function OntdooiStrook({ herinneringen = [], onGedaan }) {
  if (!herinneringen.length) return null;
  return /* @__PURE__ */ jsx("div", { style: { marginBottom: 14 }, children: herinneringen.map((h) => {
    const b = h.item.containers || [];
    const welk = b.length ? `bakje ${b[0]}` : "het bakje";
    return /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: C.noteBg,
      borderRadius: 12,
      padding: "10px 12px",
      marginBottom: 6
    }, children: [
      /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: { fontSize: 20, flexShrink: 0 }, children: "\u{1F9CA}" }),
      /* @__PURE__ */ jsx("span", { style: { flex: 1, minWidth: 0, fontSize: 13, color: C.ink, lineHeight: 1.4 }, children: h.wanneer === "morgen" ? /* @__PURE__ */ jsxs(Fragment, { children: [
        "Morgen eet je ",
        /* @__PURE__ */ jsx("strong", { children: h.recipe.name }),
        ". Haal ",
        welk,
        " vanavond uit de vriezer."
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        "Vanavond eet je ",
        /* @__PURE__ */ jsx("strong", { children: h.recipe.name }),
        ". Ligt ",
        welk,
        " nog in de vriezer? Haal het er nu uit."
      ] }) }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          type: "button",
          onClick: () => onGedaan(h.sleutel),
          style: {
            flexShrink: 0,
            minHeight: 40,
            padding: "0 12px",
            borderRadius: 10,
            cursor: "pointer",
            background: C.cardBg,
            border: `1px solid ${C.ceramicDark}`,
            fontFamily: FONT_BODY,
            fontSize: 12.5,
            fontWeight: 600,
            color: C.sage
          },
          children: [
            /* @__PURE__ */ jsx(Check, { size: 13, style: { verticalAlign: -2, marginRight: 3 } }),
            "Ligt eruit"
          ]
        }
      )
    ] }, h.sleutel);
  }) });
}
function kliekjeLeeftijdDagen(item, nu = Date.now()) {
  const t = item && item.createdAt ? new Date(item.createdAt).getTime() : NaN;
  if (!Number.isFinite(t)) return 0;
  return Math.max(0, Math.floor((nu - t) / 864e5));
}
function leeftijdTekst(dagen) {
  if (dagen < 1) return "vandaag";
  if (dagen < 14) return `${dagen} d`;
  if (dagen < 70) return `${Math.floor(dagen / 7)} wk`;
  return `${Math.round(dagen / 30.4)} mnd`;
}
const KLIEKJE_LANG_VRIEZER_DAGEN = 70;
const KLIEKJE_LANG_KOELKAST_DAGEN = 2;
function kliekjeTeLang(item, nu = Date.now()) {
  if (!item || !item.sourceRecipeId) return false;
  const dagen = kliekjeLeeftijdDagen(item, nu);
  if (kliekjePlek(item) === "koelkast") return dagen >= KLIEKJE_LANG_KOELKAST_DAGEN;
  const nog = item.expiryDate ? Math.round(((/* @__PURE__ */ new Date(item.expiryDate + "T00:00:00")).getTime() - nu) / 864e5) : null;
  return dagen >= KLIEKJE_LANG_VRIEZER_DAGEN || nog !== null && nog <= 14;
}
function kliekjeStatus(restje, dagSleutel, vandaag = startOfDay(/* @__PURE__ */ new Date())) {
  if (!restje) return { tekst: "Kliekje staat niet meer in je voorraad", kleur: "brick" };
  const porties = Number(restje.current) || 0;
  const houdbaarTot = restje.expiryDate ? parseDateKey(restje.expiryDate) : null;
  const bederftEerder = !!(houdbaarTot && dateKey(houdbaarTot) < dagSleutel);
  const dagenOver = houdbaarTot ? Math.round((houdbaarTot - vandaag) / 864e5) : null;
  const bakjes = restje.containers || [];
  return {
    tekst: `Kliekje \xB7 ${porties} ${porties === 1 ? "portie" : "porties"}` + (bakjes.length ? ` \xB7 bakje ${bakjesTekst(bakjes)}` : "") + (bederftEerder ? ` \xB7 let op: houdbaar tot ${houdbaarTot.getDate()}/${houdbaarTot.getMonth() + 1}` : dagenOver !== null ? ` \xB7 nog ${dagenOver} ${dagenOver === 1 ? "dag" : "dagen"} houdbaar` : ""),
    kleur: bederftEerder ? "brick" : "mustardDeep"
  };
}
function kliekjesTekort({ entry, extras = [], inventory = [], dagSleutel, eters, personenPerPortie = 1 }) {
  if (!entry || entry.eatenAt || !entry.leftoverItemId || !eters) return null;
  const ids = [entry.leftoverItemId, ...extras.filter((x) => x && x.date === dagSleutel && x.kliekje && !x.eatenAt && x.leftoverItemId).map((x) => x.leftoverItemId)];
  const porties = ids.reduce((som, id) => {
    const i = inventory.find((v) => v.id === id);
    return som + (i ? Number(i.current) || 0 : 0);
  }, 0);
  const genoegVoor = porties * (Number(personenPerPortie) || 1);
  return genoegVoor < eters ? { porties, eters } : null;
}
function metZnAllen(n) {
  const woorden = { 2: "z'n twee\xEBn", 3: "z'n drie\xEBn", 4: "z'n vieren", 5: "z'n vijven", 6: "z'n zessen" };
  return woorden[n] || `${n} personen`;
}
function avondenTekst(sleutels) {
  const namen = [...new Set(sleutels || [])].sort().map((k) => {
    const d = parseDateKey(k);
    return `${DAG_LANG[d.getDay()]} ${d.getDate()}`;
  });
  if (namen.length <= 1) return namen[0] || "";
  return namen.slice(0, -1).join(", ") + " en " + namen[namen.length - 1];
}
function addToStock(item, erbij) {
  return round2(Number(item.current || 0) + Number(erbij || 0));
}
function pushLowStockToShopping(shoppingArr, item, newCurrent) {
  if (newCurrent >= item.min) return { list: shoppingArr, added: false };
  const needed = round2(Math.max(item.max - newCurrent, item.min - newCurrent));
  const idx = shoppingArr.findIndex((s) => namesMatch(s.name, item.name) && s.unit === item.unit);
  const entry = {
    id: idx > -1 ? shoppingArr[idx].id : uid(),
    name: item.name,
    unit: item.unit,
    category: normalizeCategory(item.category) === "Overig" ? guessCategory(item.name) : normalizeCategory(item.category),
    amount: netteHoeveelheid(needed, item.unit),
    auto: true,
    checked: false
  };
  const next = [...shoppingArr];
  if (idx > -1) next[idx] = entry;
  else next.push(entry);
  return { list: next, added: true };
}
function reconcileShoppingForItem(shoppingArr, item) {
  if (item.current < item.min) {
    const { list, added } = pushLowStockToShopping(shoppingArr, item, item.current);
    return { list, changed: added };
  }
  const idx = shoppingArr.findIndex((s) => s.auto && namesMatch(s.name, item.name) && s.unit === item.unit);
  if (idx === -1) return { list: shoppingArr, changed: false };
  return { list: shoppingArr.filter((_, i) => i !== idx), changed: true };
}
const UNIT_ALIASES = {
  g: "g",
  gram: "g",
  gr: "g",
  kg: "kg",
  kilo: "kg",
  ml: "ml",
  l: "l",
  liter: "l",
  el: "eetlepel",
  eetlepel: "eetlepel",
  eetlepels: "eetlepel",
  eetl: "eetlepel",
  tl: "theelepel",
  theelepel: "theelepel",
  theelepels: "theelepel",
  snufje: "snufje",
  snuf: "snufje",
  stuk: "stuks",
  stuks: "stuks"
};
const NO_QUANTITY_MARKERS = ["snufje", "snuf", "scheutje", "scheut", "beetje", "handje", "klontje"];
const STEP_HEADING_RE = /^(zo maak je|zo bereid je|bereiding(swijze)?|werkwijze|instructies|stappen|bereidingsstappen)\b/i;
const JUNK_LINE_RE = /^(direct in je mandje|albert[\s-]?heijn|jumbo|dirk|picnic|winkelwagen|voeg toe aan)/i;
function parseRecipeLocally(sourceText) {
  const lines = sourceText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const bulletRe = /^[▢□☐☑✓✔•●○*\-]\s*(.+)$/;
  let name = "";
  const madeMatch = sourceText.match(/zo (maak|bereid) je\s+([^\n.]{3,60})/i);
  const titleMatch = sourceText.match(/recept\s+voor\s+([^\n.]{3,60})/i);
  if (madeMatch) name = madeMatch[2].trim();
  else if (titleMatch) name = titleMatch[1].trim();
  if (!name) {
    const candidate = lines.find(
      (l) => l.length >= 4 && l.length <= 60 && !/^(stap|ingredi|bereiding|kookstappen)/i.test(l) && !JUNK_LINE_RE.test(l) && !bulletRe.test(l) && !STEP_HEADING_RE.test(l)
    );
    name = candidate || "Ge\xEFmporteerd recept";
  }
  name = name.charAt(0).toUpperCase() + name.slice(1);
  const unitAlt = Object.keys(UNIT_ALIASES).sort((a, b) => b.length - a.length).join("|");
  const ingRegexWithUnit = new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s+(${unitAlt})\\b\\.?\\s+(.+)$`, "i");
  const ingRegexNoUnit = /^(\d+(?:[.,]\d+)?)\s+(.+)$/;
  const ingRegex = ingRegexNoUnit;
  const seen = /* @__PURE__ */ new Set();
  const ingredients = [];
  const addIngredient = (ingName, amount, unit) => {
    ingName = ingName.replace(/^,\s*/, "").replace(/[,.]$/, "").trim();
    if (!ingName || ingName.length > 60) return;
    const key = ingName.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    ingredients.push({ name: ingName, amount, unit });
  };
  const parseQuantityLine = (content) => {
    const withUnit = content.match(ingRegexWithUnit);
    if (withUnit) {
      const amount = parseFloat(withUnit[1].replace(",", ".")) || 1;
      const unit = UNIT_ALIASES[withUnit[2].toLowerCase()] || "stuks";
      return { name: withUnit[3], amount, unit };
    }
    const noUnit = content.match(ingRegexNoUnit);
    if (noUnit) {
      const amount = parseFloat(noUnit[1].replace(",", ".")) || 1;
      return { name: noUnit[2], amount, unit: "stuks" };
    }
    return null;
  };
  lines.forEach((line) => {
    if (/^stap\s*\d+/i.test(line) || JUNK_LINE_RE.test(line)) return;
    const bulletMatch = line.match(bulletRe);
    if (bulletMatch) {
      const content = bulletMatch[1];
      const parsed2 = parseQuantityLine(content);
      if (parsed2) {
        addIngredient(parsed2.name, parsed2.amount, parsed2.unit);
        return;
      }
      const markerRe = new RegExp(`^(${NO_QUANTITY_MARKERS.join("|")})\\s+(.+)$`, "i");
      const markerMatch = content.match(markerRe);
      if (markerMatch) {
        addIngredient(markerMatch[2], 1, "snufje");
        return;
      }
      addIngredient(content, 1, "stuks");
      return;
    }
    const parsed = parseQuantityLine(line);
    if (parsed) addIngredient(parsed.name, parsed.amount, parsed.unit);
  });
  const steps = [];
  const stepChunks = sourceText.split(/stap\s*\d+\s*[:.]?/i).slice(1);
  stepChunks.forEach((chunk) => {
    const chunkLines = chunk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const contentLines = chunkLines.filter((l) => !ingRegex.test(l) && !bulletRe.test(l));
    const clean = contentLines.join(" ").replace(/\s+/g, " ").trim();
    if (clean) steps.push(clean.slice(0, 300));
  });
  if (!steps.length) {
    const headingIdx = lines.findIndex((l) => STEP_HEADING_RE.test(l));
    if (headingIdx > -1) {
      lines.slice(headingIdx + 1).forEach((l) => {
        if (bulletRe.test(l) || ingRegex.test(l) || JUNK_LINE_RE.test(l)) return;
        if (l.length >= 12) steps.push(l.slice(0, 300));
      });
    }
  }
  if (!steps.length) {
    const numbered = sourceText.match(/(?:^|\n)\s*\d+[.)]\s*([^\n]{5,200})/g);
    if (numbered) numbered.forEach((n) => steps.push(n.replace(/^\s*\d+[.)]\s*/, "").trim()));
  }
  if (!steps.length) {
    lines.forEach((l) => {
      if (bulletRe.test(l) || ingRegex.test(l) || JUNK_LINE_RE.test(l) || STEP_HEADING_RE.test(l)) return;
      if (l.length >= 25 && /[.!]$/.test(l)) steps.push(l.slice(0, 300));
    });
  }
  let cookTime = 30;
  const timeMatch = sourceText.match(/(\d+)(?:\s*-\s*\d+)?\s*(uur|u\b|minuten|min\b)/i);
  if (timeMatch) {
    const n = parseInt(timeMatch[1], 10);
    cookTime = /^u/i.test(timeMatch[2]) ? n * 60 : n;
  }
  let servings = 4;
  const servMatch = sourceText.match(/(\d+)\s*(personen|porties)/i);
  if (servMatch) servings = parseInt(servMatch[1], 10);
  return {
    name,
    emoji: suggestEmoji(name),
    cookTime,
    servings,
    ingredients: ingredients.slice(0, 20),
    steps: steps.slice(0, 10)
  };
}
const seedInventory = () => [
  { id: uid(), name: "Gehakt (half-om-half)", category: "Vlees & Vis", unit: "g", current: 300, min: 200, max: 1e3 },
  { id: uid(), name: "Ui", category: "Groente & Fruit", unit: "stuks", current: 4, min: 2, max: 6 },
  { id: uid(), name: "Knoflook", category: "Groente & Fruit", unit: "stuks", current: 3, min: 2, max: 8 },
  { id: uid(), name: "Tomatenblokjes (blik)", category: "Overig", unit: "stuks", current: 2, min: 2, max: 6 },
  { id: uid(), name: "Spaghetti", category: "Bakkerij & Granen", unit: "g", current: 500, min: 250, max: 1500 },
  { id: uid(), name: "Aardappelen", category: "Groente & Fruit", unit: "kg", current: 1.5, min: 1, max: 3 },
  { id: uid(), name: "Wortels", category: "Groente & Fruit", unit: "g", current: 400, min: 250, max: 1e3 },
  { id: uid(), name: "Rookworst", category: "Vlees & Vis", unit: "stuks", current: 2, min: 1, max: 4 },
  { id: uid(), name: "Rode linzen", category: "Bakkerij & Granen", unit: "g", current: 300, min: 200, max: 1e3 },
  { id: uid(), name: "Bouillonblokjes", category: "Kruiden & Specerijen", unit: "stuks", current: 4, min: 2, max: 10 },
  { id: uid(), name: "Kookroom", category: "Zuivel", unit: "ml", current: 200, min: 200, max: 600 }
];
const seedRecipes = () => [
  {
    id: uid(),
    name: "Spaghetti Bolognese",
    emoji: "\u{1F35D}",
    photoUrl: "",
    cookTime: 45,
    servings: 4,
    favorite: true,
    ingredients: [
      { name: "Gehakt (half-om-half)", amount: 400, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Knoflook", amount: 2, unit: "stuks" },
      { name: "Tomatenblokjes (blik)", amount: 2, unit: "stuks" },
      { name: "Spaghetti", amount: 400, unit: "g" }
    ],
    steps: [
      "Snipper de ui en hak de knoflook fijn.",
      "Bak het gehakt rul in een hete pan met een scheut olie.",
      "Voeg ui en knoflook toe en fruit 2 minuten mee.",
      "Voeg de tomatenblokjes toe en laat 25 minuten zachtjes sudderen.",
      "Kook ondertussen de spaghetti volgens de verpakking.",
      "Breng de saus op smaak met zout en peper en serveer over de spaghetti."
    ]
  },
  {
    id: uid(),
    name: "Hutspot met rookworst",
    emoji: "\u{1F955}",
    photoUrl: "",
    cookTime: 60,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Aardappelen", amount: 1, unit: "kg" },
      { name: "Wortels", amount: 400, unit: "g" },
      { name: "Ui", amount: 2, unit: "stuks" },
      { name: "Rookworst", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Schil de aardappelen en wortels en snijd in grove stukken.",
      "Snipper de uien.",
      "Kook alles samen ongeveer 20-25 minuten gaar in ruim water met zout.",
      "Verwarm de rookworst zoals aangegeven op de verpakking.",
      "Giet het groentemengsel af en stamp tot een grove puree.",
      "Breng op smaak met boter, peper en zout en serveer met de rookworst."
    ]
  },
  {
    id: uid(),
    name: "Romige rode-linzensoep",
    emoji: "\u{1F372}",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Rode linzen", amount: 250, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Knoflook", amount: 2, unit: "stuks" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" },
      { name: "Kookroom", amount: 200, unit: "ml" }
    ],
    steps: [
      "Snipper ui en knoflook en fruit glazig in een soeppan.",
      "Spoel de linzen af en voeg toe aan de pan.",
      "Voeg bouillon toe (blokjes + water) en breng aan de kook.",
      "Laat 20 minuten zachtjes koken tot de linzen zacht zijn.",
      "Pureer de soep glad met een staafmixer.",
      "Roer de kookroom erdoor en breng op smaak met peper en zout."
    ]
  },
  {
    id: uid(),
    name: "Macaroni met kaas en spek",
    emoji: "\u{1F9C0}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Macaroni", amount: 350, unit: "g" },
      { name: "Spekjes", amount: 150, unit: "g" },
      { name: "Jong belegen kaas", amount: 150, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Kookroom", amount: 200, unit: "ml" }
    ],
    steps: [
      "Kook de macaroni volgens de verpakking beetgaar.",
      "Bak de spekjes en gesnipperde ui knapperig in een pan.",
      "Rasp de kaas en roer samen met de kookroom door de spekjes.",
      "Schep de afgegoten macaroni erdoorheen tot een romige massa.",
      "Breng op smaak met peper en serveer direct."
    ]
  },
  {
    id: uid(),
    name: "Zalm met broccoli en aardappelpuree",
    emoji: "\u{1F41F}",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Zalmfilet", amount: 4, unit: "stuks" },
      { name: "Broccoli", amount: 500, unit: "g" },
      { name: "Aardappelen", amount: 800, unit: "g" },
      { name: "Boter", amount: 30, unit: "g" },
      { name: "Citroen", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Schil en kook de aardappelen 20 minuten gaar.",
      "Stoom of kook de broccoliroosjes 8 minuten beetgaar.",
      "Bak de zalmfilets 4 minuten per kant in een beetje boter.",
      "Stamp de aardappelen met boter tot een gladde puree.",
      "Besprenkel de zalm met citroensap en serveer met puree en broccoli."
    ]
  },
  {
    id: uid(),
    name: "Kip-kerriesoep",
    emoji: "\u{1F35B}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kipfilet", amount: 300, unit: "g" },
      { name: "Kerriepoeder", amount: 1, unit: "eetlepel" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Kokosmelk", amount: 400, unit: "ml" },
      { name: "Bouillonblokjes", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Snijd de kipfilet in blokjes en snipper de ui.",
      "Fruit de ui met de kerriepoeder glazig in een soeppan.",
      "Voeg de kip toe en bak kort mee.",
      "Voeg kokosmelk en bouillon toe en laat 15 minuten sudderen.",
      "Breng op smaak met zout en peper en serveer warm."
    ]
  },
  {
    id: uid(),
    name: "Griekse salade met feta",
    emoji: "\u{1F957}",
    photoUrl: "",
    cookTime: 15,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Komkommer", amount: 1, unit: "stuks" },
      { name: "Tomaten", amount: 4, unit: "stuks" },
      { name: "Feta", amount: 200, unit: "g" },
      { name: "Rode ui", amount: 1, unit: "stuks" },
      { name: "Olijfolie", amount: 3, unit: "eetlepel" }
    ],
    steps: [
      "Snijd komkommer en tomaten in grove stukken.",
      "Snijd de rode ui in dunne ringen.",
      "Meng de groenten in een schaal en verkruimel de feta erover.",
      "Besprenkel met olijfolie en breng op smaak met zout en peper.",
      "Serveer direct, eventueel met wat olijven."
    ]
  },
  {
    id: uid(),
    name: "Shoarma van kipfilet met knoflooksaus",
    emoji: "\u{1F32F}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kipfilet", amount: 500, unit: "g" },
      { name: "Shoarmakruiden", amount: 1, unit: "eetlepel" },
      { name: "Wraps", amount: 8, unit: "stuks" },
      { name: "Komkommer", amount: 1, unit: "stuks" },
      { name: "Knoflooksaus", amount: 150, unit: "ml" }
    ],
    steps: [
      "Snijd de kipfilet in reepjes en meng met de shoarmakruiden.",
      "Bak de kip op hoog vuur 8-10 minuten gaar en goudbruin.",
      "Snijd de komkommer in dunne plakjes.",
      "Verwarm de wraps kort in een droge pan.",
      "Vul de wraps met kip, komkummer en knoflooksaus."
    ]
  },
  {
    id: uid(),
    name: "Vegetarische chili sin carne",
    emoji: "\u{1F336}\uFE0F",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kidneybonen (blik)", amount: 2, unit: "stuks" },
      { name: "Tomatenblokjes (blik)", amount: 2, unit: "stuks" },
      { name: "Paprika", amount: 2, unit: "stuks" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Chilipoeder", amount: 1, unit: "theelepel" }
    ],
    steps: [
      "Snipper de ui en snijd de paprika in blokjes.",
      "Fruit ui en paprika glazig in een pan met een scheut olie.",
      "Voeg de tomatenblokjes en chilipoeder toe.",
      "Spoel de bonen af en voeg toe aan de pan.",
      "Laat 20 minuten sudderen en breng op smaak met zout en peper."
    ]
  },
  {
    id: uid(),
    name: "Ovenschotel met witlof en ham",
    emoji: "\u{1F37D}\uFE0F",
    photoUrl: "",
    cookTime: 45,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Witlof", amount: 8, unit: "stuks" },
      { name: "Ham", amount: 8, unit: "stuks" },
      { name: "Jong belegen kaas", amount: 150, unit: "g" },
      { name: "Bloem", amount: 30, unit: "g" },
      { name: "Halfvolle melk", amount: 500, unit: "ml" }
    ],
    steps: [
      "Kook de witlof 10 minuten voor in gezouten water en giet af.",
      "Wikkel elke stronk witlof in een plak ham.",
      "Maak een bechamelsaus van boter, bloem en melk.",
      "Leg de rolletjes in een ovenschaal en giet de saus erover.",
      "Bestrooi met geraspte kaas en bak 20 minuten op 200\xB0C tot goudbruin."
    ]
  },
  {
    id: uid(),
    name: "Aardappel-preisoep",
    emoji: "\u{1F372}",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Prei", amount: 2, unit: "stuks" },
      { name: "Aardappelen", amount: 400, unit: "g" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" },
      { name: "Kookroom", amount: 100, unit: "ml" },
      { name: "Boter", amount: 20, unit: "g" }
    ],
    steps: [
      "Snijd de prei in ringen en de aardappelen in blokjes.",
      "Fruit de prei kort aan in de boter.",
      "Voeg aardappelen en bouillon toe en breng aan de kook.",
      "Laat 20 minuten sudderen tot de aardappelen zacht zijn.",
      "Pureer de soep en roer de kookroom erdoor."
    ]
  },
  {
    id: uid(),
    name: "Caprese salade met tomaat en mozzarella",
    emoji: "\u{1F345}",
    photoUrl: "",
    cookTime: 10,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Tomaten", amount: 4, unit: "stuks" },
      { name: "Mozzarella", amount: 2, unit: "stuks" },
      { name: "Basilicum", amount: 1, unit: "snufje" },
      { name: "Olijfolie", amount: 2, unit: "eetlepel" },
      { name: "Balsamicoazijn", amount: 1, unit: "eetlepel" }
    ],
    steps: [
      "Snijd de tomaten en mozzarella in plakken.",
      "Leg ze afwisselend op een bord.",
      "Verdeel de basilicumblaadjes erover.",
      "Besprenkel met olijfolie en balsamicoazijn.",
      "Breng op smaak met peper en zout."
    ]
  },
  {
    id: uid(),
    name: "Kip tikka masala",
    emoji: "\u{1F35B}",
    photoUrl: "",
    cookTime: 40,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kipfilet", amount: 500, unit: "g" },
      { name: "Tikka masala pasta", amount: 3, unit: "eetlepel" },
      { name: "Tomatenblokjes (blik)", amount: 1, unit: "stuks" },
      { name: "Kookroom", amount: 200, unit: "ml" },
      { name: "Ui", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Snijd de kipfilet in blokjes en de ui fijn.",
      "Bak de kip rondom bruin en haal uit de pan.",
      "Fruit de ui glazig en voeg de tikka masala pasta toe.",
      "Voeg tomatenblokjes en kip weer toe, laat 15 minuten sudderen.",
      "Roer de kookroom erdoor en breng op smaak met zout."
    ]
  },
  {
    id: uid(),
    name: "Boerenkoolstamppot met worst",
    emoji: "\u{1F954}",
    photoUrl: "",
    cookTime: 45,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Aardappelen", amount: 1, unit: "kg" },
      { name: "Boerenkool (gesneden)", amount: 400, unit: "g" },
      { name: "Rookworst", amount: 1, unit: "stuks" },
      { name: "Melk", amount: 100, unit: "ml" },
      { name: "Boter", amount: 30, unit: "g" }
    ],
    steps: [
      "Schil de aardappelen en kook 20 minuten met de boerenkool.",
      "Verwarm de rookworst zoals aangegeven op de verpakking.",
      "Giet het aardappel-boerenkoolmengsel af.",
      "Stamp met melk en boter tot een grove puree.",
      "Breng op smaak met peper en zout en serveer met de rookworst."
    ]
  },
  {
    id: uid(),
    name: "Pasta pesto met kerstomaatjes",
    emoji: "\u{1F35D}",
    photoUrl: "",
    cookTime: 20,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Penne", amount: 350, unit: "g" },
      { name: "Groene pesto", amount: 150, unit: "g" },
      { name: "Kerstomaatjes", amount: 250, unit: "g" },
      { name: "Pijnboompitten", amount: 30, unit: "g" },
      { name: "Parmezaanse kaas", amount: 40, unit: "g" }
    ],
    steps: [
      "Kook de penne beetgaar volgens de verpakking.",
      "Halveer de kerstomaatjes.",
      "Rooster de pijnboompitten kort in een droge pan.",
      "Meng de afgegoten pasta met pesto en kerstomaatjes.",
      "Bestrooi met pijnboompitten en Parmezaanse kaas."
    ]
  },
  {
    id: uid(),
    name: "Viscurry met kokosmelk",
    emoji: "\u{1F372}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Witvis (bijv. kabeljauw)", amount: 500, unit: "g" },
      { name: "Kokosmelk", amount: 400, unit: "ml" },
      { name: "Currypasta", amount: 2, unit: "eetlepel" },
      { name: "Paprika", amount: 1, unit: "stuks" },
      { name: "Rijst", amount: 300, unit: "g" }
    ],
    steps: [
      "Kook de rijst volgens de verpakking.",
      "Snijd de vis in grote stukken en de paprika in reepjes.",
      "Fruit de currypasta kort aan in een pan.",
      "Voeg kokosmelk en paprika toe en laat 10 minuten sudderen.",
      "Voeg de vis toe en gaar 5-7 minuten mee. Serveer met rijst."
    ]
  },
  {
    id: uid(),
    name: "Gehaktballen in tomatensaus met puree",
    emoji: "\u{1F37D}\uFE0F",
    photoUrl: "",
    cookTime: 45,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Gehakt (half-om-half)", amount: 500, unit: "g" },
      { name: "Tomatenblokjes (blik)", amount: 2, unit: "stuks" },
      { name: "Aardappelen", amount: 800, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Ei", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Meng gehakt met een gesnipperd kwart van de ui, ei, zout en peper. Rol er balletjes van.",
      "Bak de gehaktballen rondom bruin en haal uit de pan.",
      "Fruit de rest van de ui en voeg de tomatenblokjes toe.",
      "Leg de balletjes terug in de saus en laat 20 minuten sudderen.",
      "Kook ondertussen de aardappelen en stamp tot puree."
    ]
  },
  {
    id: uid(),
    name: "Nasi goreng met kipsat\xE9",
    emoji: "\u{1F35A}",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Rijst", amount: 300, unit: "g" },
      { name: "Kipfilet", amount: 300, unit: "g" },
      { name: "Ketjap manis", amount: 3, unit: "eetlepel" },
      { name: "Ei", amount: 2, unit: "stuks" },
      { name: "Satesaus", amount: 150, unit: "ml" }
    ],
    steps: [
      "Kook de rijst gaar en laat afkoelen (het liefst van de dag ervoor).",
      "Snijd de kip in blokjes en bak gaar in een wok.",
      "Bak de eieren tot roerei en meng door de rijst en kip.",
      "Voeg ketjap manis toe en roerbak alles goed door elkaar.",
      "Verwarm de satesaus en serveer erbij."
    ]
  },
  {
    id: uid(),
    name: "Broccoli-roomsoep",
    emoji: "\u{1F966}",
    photoUrl: "",
    cookTime: 25,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Broccoli", amount: 500, unit: "g" },
      { name: "Aardappelen", amount: 200, unit: "g" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" },
      { name: "Kookroom", amount: 100, unit: "ml" },
      { name: "Ui", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Snijd broccoli, aardappel en ui in stukken.",
      "Fruit de ui glazig in een soeppan.",
      "Voeg broccoli, aardappel en bouillon toe en breng aan de kook.",
      "Laat 15 minuten sudderen tot alles zacht is.",
      "Pureer glad en roer de kookroom erdoor."
    ]
  },
  {
    id: uid(),
    name: "Wraps met gekruide kip en groenten",
    emoji: "\u{1F32F}",
    photoUrl: "",
    cookTime: 25,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kipfilet", amount: 400, unit: "g" },
      { name: "Wraps", amount: 8, unit: "stuks" },
      { name: "Paprika", amount: 2, unit: "stuks" },
      { name: "Fajitakruiden", amount: 1, unit: "eetlepel" },
      { name: "Cr\xE8me fra\xEEche", amount: 100, unit: "ml" }
    ],
    steps: [
      "Snijd kip en paprika in reepjes.",
      "Meng de kip met de fajitakruiden.",
      "Bak kip en paprika 8-10 minuten op hoog vuur gaar.",
      "Verwarm de wraps kort in een droge pan.",
      "Vul de wraps met het kip-paprikamengsel en een schep cr\xE8me fra\xEEche."
    ]
  },
  {
    id: uid(),
    name: "Risotto met champignons",
    emoji: "\u{1F35A}",
    photoUrl: "",
    cookTime: 40,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Risottorijst", amount: 300, unit: "g" },
      { name: "Champignons", amount: 250, unit: "g" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" },
      { name: "Parmezaanse kaas", amount: 50, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Snipper de ui en snijd de champignons in plakjes.",
      "Fruit de ui glazig en voeg de risottorijst toe, roerbak 1 minuut.",
      "Voeg al roerend beetje bij beetje warme bouillon toe.",
      "Bak de champignons apart en meng erdoor als de rijst bijna gaar is.",
      "Roer de Parmezaanse kaas erdoor en breng op smaak."
    ]
  },
  {
    id: uid(),
    name: "Zalmfilet met citroen-dillesaus",
    emoji: "\u{1F41F}",
    photoUrl: "",
    cookTime: 25,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Zalmfilet", amount: 4, unit: "stuks" },
      { name: "Citroen", amount: 1, unit: "stuks" },
      { name: "Verse dille", amount: 1, unit: "snufje" },
      { name: "Cr\xE8me fra\xEEche", amount: 150, unit: "ml" },
      { name: "Aardappelen", amount: 700, unit: "g" }
    ],
    steps: [
      "Kook de aardappelen 20 minuten gaar.",
      "Bak de zalmfilets 4 minuten per kant in een pan.",
      "Meng cr\xE8me fra\xEEche met citroensap en gehakte dille.",
      "Breng de saus op smaak met zout en peper.",
      "Serveer de zalm met de saus en de aardappelen."
    ]
  },
  {
    id: uid(),
    name: "Andijviestamppot met gehaktballetjes",
    emoji: "\u{1F954}",
    photoUrl: "",
    cookTime: 40,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Aardappelen", amount: 1, unit: "kg" },
      { name: "Andijvie (gesneden)", amount: 300, unit: "g" },
      { name: "Gehakt (half-om-half)", amount: 400, unit: "g" },
      { name: "Melk", amount: 100, unit: "ml" },
      { name: "Boter", amount: 30, unit: "g" }
    ],
    steps: [
      "Rol het gehakt tot kleine balletjes en bak rondom bruin.",
      "Kook ondertussen de aardappelen 20 minuten gaar.",
      "Giet de aardappelen af en stamp met melk en boter.",
      "Meng de rauwe andijvie erdoor tot die net slinkt.",
      "Breng op smaak en serveer met de gehaktballetjes."
    ]
  },
  {
    id: uid(),
    name: "Pompoensoep met kokos",
    emoji: "\u{1F383}",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Pompoen", amount: 800, unit: "g" },
      { name: "Kokosmelk", amount: 300, unit: "ml" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" },
      { name: "Ui", amount: 1, unit: "stuks" },
      { name: "Gemberpasta", amount: 1, unit: "eetlepel" }
    ],
    steps: [
      "Schil de pompoen en snijd in blokjes.",
      "Fruit ui en gember kort aan in een soeppan.",
      "Voeg pompoen en bouillon toe en breng aan de kook.",
      "Laat 20 minuten sudderen tot de pompoen zacht is.",
      "Pureer glad en roer de kokosmelk erdoor."
    ]
  },
  {
    id: uid(),
    name: "Pasta carbonara",
    emoji: "\u{1F35D}",
    photoUrl: "",
    cookTime: 25,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Spaghetti", amount: 350, unit: "g" },
      { name: "Spekjes", amount: 150, unit: "g" },
      { name: "Ei", amount: 3, unit: "stuks" },
      { name: "Parmezaanse kaas", amount: 60, unit: "g" },
      { name: "Knoflook", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Kook de spaghetti beetgaar volgens de verpakking.",
      "Bak de spekjes met de fijngehakte knoflook krokant.",
      "Klop de eieren los met de geraspte Parmezaanse kaas.",
      "Meng de afgegoten hete pasta door de spekjes, van het vuur af.",
      "Roer snel het eimengsel erdoor tot een romige saus ontstaat."
    ]
  },
  {
    id: uid(),
    name: "Groentecurry met tofu",
    emoji: "\u{1F35B}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Tofu", amount: 400, unit: "g" },
      { name: "Kokosmelk", amount: 400, unit: "ml" },
      { name: "Currypasta", amount: 2, unit: "eetlepel" },
      { name: "Broccoli", amount: 300, unit: "g" },
      { name: "Rijst", amount: 300, unit: "g" }
    ],
    steps: [
      "Kook de rijst volgens de verpakking.",
      "Snijd de tofu in blokjes en bak goudbruin.",
      "Fruit de currypasta kort aan in een pan.",
      "Voeg kokosmelk en broccoli toe, laat 10 minuten sudderen.",
      "Voeg de tofu toe en verwarm mee. Serveer met rijst."
    ]
  },
  {
    id: uid(),
    name: "Ovenschotel met gehakt en aardappel",
    emoji: "\u{1F37D}\uFE0F",
    photoUrl: "",
    cookTime: 50,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Gehakt (half-om-half)", amount: 500, unit: "g" },
      { name: "Aardappelen", amount: 800, unit: "g" },
      { name: "Wortels", amount: 200, unit: "g" },
      { name: "Jong belegen kaas", amount: 100, unit: "g" },
      { name: "Ui", amount: 1, unit: "stuks" }
    ],
    steps: [
      "Kook de aardappelen 20 minuten gaar en stamp grof.",
      "Bak het gehakt met ui en wortelblokjes rul.",
      "Verdeel het gehaktmengsel in een ovenschaal.",
      "Bedek met de gestampte aardappel en bestrooi met kaas.",
      "Bak 20 minuten op 200\xB0C tot de kaas goudbruin is."
    ]
  },
  {
    id: uid(),
    name: "Kip-groenteroerbak met noedels",
    emoji: "\u{1F35C}",
    photoUrl: "",
    cookTime: 25,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kipfilet", amount: 400, unit: "g" },
      { name: "Mie noedels", amount: 300, unit: "g" },
      { name: "Paprika", amount: 2, unit: "stuks" },
      { name: "Sojasaus", amount: 3, unit: "eetlepel" },
      { name: "Knoflook", amount: 2, unit: "stuks" }
    ],
    steps: [
      "Kook de noedels volgens de verpakking en giet af.",
      "Snijd kip en paprika in reepjes, hak de knoflook fijn.",
      "Roerbak de kip op hoog vuur 5 minuten gaar.",
      "Voeg paprika en knoflook toe en bak 3 minuten mee.",
      "Voeg de noedels en sojasaus toe en meng goed door elkaar."
    ]
  },
  {
    id: uid(),
    name: "Erwtensoep (snert)",
    emoji: "\u{1F372}",
    photoUrl: "",
    cookTime: 60,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Spliterwten", amount: 300, unit: "g" },
      { name: "Rookworst", amount: 1, unit: "stuks" },
      { name: "Prei", amount: 1, unit: "stuks" },
      { name: "Wortels", amount: 200, unit: "g" },
      { name: "Bouillonblokjes", amount: 2, unit: "stuks" }
    ],
    steps: [
      "Spoel de spliterwten af en breng met bouillon aan de kook.",
      "Laat 30 minuten zachtjes koken tot de erwten uiteenvallen.",
      "Snijd prei en wortels in stukjes en voeg toe.",
      "Voeg de rookworst toe en laat 20 minuten meegaren.",
      "Haal de worst eruit, snijd in plakjes en serveer erbij."
    ]
  },
  {
    id: uid(),
    name: "Falafel met hummus en pitabroodjes",
    emoji: "\u{1F9C6}",
    photoUrl: "",
    cookTime: 30,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Falafel (kant-en-klaar)", amount: 12, unit: "stuks" },
      { name: "Pitabroodjes", amount: 4, unit: "stuks" },
      { name: "Hummus", amount: 200, unit: "g" },
      { name: "Komkommer", amount: 1, unit: "stuks" },
      { name: "Tomaten", amount: 2, unit: "stuks" }
    ],
    steps: [
      "Bak de falafel volgens de verpakking goudbruin.",
      "Snijd komkommer en tomaten in blokjes.",
      "Verwarm de pitabroodjes kort in de oven of pan.",
      "Besmeer de pitabroodjes met hummus.",
      "Vul met falafel, komkommer en tomaat."
    ]
  },
  {
    id: uid(),
    name: "Kip cordon bleu met sperziebonen",
    emoji: "\u{1F37D}\uFE0F",
    photoUrl: "",
    cookTime: 35,
    servings: 4,
    favorite: false,
    ingredients: [
      { name: "Kip cordon bleu", amount: 4, unit: "stuks" },
      { name: "Sperziebonen", amount: 400, unit: "g" },
      { name: "Aardappelen", amount: 800, unit: "g" },
      { name: "Boter", amount: 20, unit: "g" },
      { name: "Zout", amount: 1, unit: "snufje" }
    ],
    steps: [
      "Kook de aardappelen 20 minuten gaar.",
      "Bak de kip cordon bleu volgens de verpakking goudbruin en gaar.",
      "Kook de sperziebonen 10 minuten beetgaar.",
      "Stamp de aardappelen met boter tot puree of serveer heel.",
      "Serveer de kip met de sperziebonen en aardappelen."
    ]
  }
];
async function loadKey(key, seedFn) {
  try {
    const res = await window.storage.get(key, true);
    if (res && res.value) return JSON.parse(res.value);
  } catch (e) {
  }
  const seeded = seedFn ? seedFn() : [];
  try {
    await window.storage.set(key, JSON.stringify(seeded), true);
  } catch (e) {
    console.error(`Startgegevens voor "${key}" konden niet worden opgeslagen:`, e);
  }
  return seeded;
}
async function saveKey(key, value) {
  try {
    await window.storage.set(key, JSON.stringify(value), true);
    return true;
  } catch (e) {
    return false;
  }
}
function TileThumb({ recipe, size = "normal", onFoto = null }) {
  const h = size === "large" ? 150 : size === "kop" ? 56 : size === "rij" ? 44 : 96;
  const rondeSchijf = size === "rij" || size === "kop";
  const rond = rondeSchijf ? "50%" : 12;
  const [mislukt, setMislukt] = useState(false);
  useEffect(() => {
    setMislukt(false);
  }, [recipe.photoUrl]);
  const toonFoto = recipe.photoUrl && !mislukt;
  const binnenkant = toonFoto ? /* @__PURE__ */ jsx(
    "img",
    {
      src: recipe.photoUrl,
      alt: recipe.name,
      onError: () => setMislukt(true),
      style: { width: "100%", height: "100%", objectFit: "cover", display: "block" }
    }
  ) : /* @__PURE__ */ jsx("span", { style: { fontSize: size === "large" ? 56 : size === "kop" ? 26 : size === "rij" ? 21 : 34, lineHeight: 1 }, children: recipe.emoji || "\u{1F37D}\uFE0F" });
  const vlak = {
    height: h,
    width: rondeSchijf ? h : "auto",
    flexShrink: 0,
    borderRadius: rond,
    overflow: "hidden",
    position: "relative",
    background: toonFoto ? "transparent" : tegelToon(recipe.name),
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  };
  if (!onFoto) return /* @__PURE__ */ jsx("div", { style: vlak, children: binnenkant });
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: onFoto,
      "aria-label": toonFoto ? `Foto van ${recipe.name} vervangen` : `Foto toevoegen bij ${recipe.name}`,
      title: toonFoto ? "Foto vervangen" : "Foto toevoegen",
      style: { ...vlak, border: "none", padding: 0, cursor: "pointer", overflow: "visible", fontFamily: FONT_BODY },
      children: [
        /* @__PURE__ */ jsx("span", { style: { position: "absolute", inset: 0, borderRadius: rond, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }, children: binnenkant }),
        !toonFoto && /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              position: "absolute",
              right: -3,
              bottom: -3,
              width: 23,
              height: 23,
              borderRadius: "50%",
              // C.blue en niet C.blueBtn: de knopvulling is in het donkere thema
              // expres donker, en dan staat dit vlaggetje op 1,95:1 tegen het
              // papier eromheen — precies de fout die in v86 bij de keuzecirkel
              // zat. C.blue draait wél met het thema mee.
              background: C.blue,
              border: `2.5px solid ${C.paper}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            },
            children: /* @__PURE__ */ jsx(Camera, { size: 11, color: leesbareInkt(C.blue), strokeWidth: 2.4 })
          }
        )
      ]
    }
  );
}
function FotoBronBlad({ recipe, heeftFoto, bezig, onBestand, onAdres, onWeg, onClose }) {
  const cameraRef = React.useRef(null);
  const galerijRef = React.useRef(null);
  const [adresOpen, setAdresOpen] = useState(false);
  const [adres, setAdres] = useState("");
  const kies = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (file) onBestand(file);
  };
  const regel = (icoon, kop, onder, actie) => /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick: actie,
      disabled: bezig,
      style: {
        display: "flex",
        alignItems: "center",
        gap: 11,
        width: "100%",
        textAlign: "left",
        padding: "12px 12px",
        minHeight: 50,
        borderRadius: 12,
        marginBottom: 8,
        background: C.cardBg,
        border: `1px solid ${C.ceramicDark}`,
        cursor: bezig ? "default" : "pointer",
        opacity: bezig ? 0.55 : 1,
        fontFamily: FONT_BODY
      },
      children: [
        icoon,
        /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, fontWeight: 600, color: C.ink }, children: kop }),
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft, marginTop: 1 }, children: onder })
        ] })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(Modal, { title: heeftFoto ? "Foto vervangen" : "Foto toevoegen", onClose: bezig ? () => {
  } : onClose, children: [
    /* @__PURE__ */ jsx("input", { ref: cameraRef, type: "file", accept: "image/*", capture: "environment", onChange: kies, style: { display: "none" } }),
    /* @__PURE__ */ jsx("input", { ref: galerijRef, type: "file", accept: "image/*", onChange: kies, style: { display: "none" } }),
    /* @__PURE__ */ jsxs("p", { style: { fontSize: 12.5, color: C.inkSoft, margin: "0 0 13px", lineHeight: 1.5 }, children: [
      "Komt op je receptpagina en overal waar ",
      recipe.name,
      " in je kookboek staat."
    ] }),
    bezig ? /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "16px 2px", color: C.ink, fontSize: 13.5 }, children: [
      /* @__PURE__ */ jsx(PollepelLoader, { size: 20, inline: true, delay: 0 }),
      "Foto verkleinen en opsturen\u2026"
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      regel(
        /* @__PURE__ */ jsx(Camera, { size: 19, color: C.blue, strokeWidth: 1.9 }),
        "Foto maken",
        "Opent de camera",
        () => cameraRef.current && cameraRef.current.click()
      ),
      regel(
        /* @__PURE__ */ jsx(ImagePlus, { size: 19, color: C.blue, strokeWidth: 1.9 }),
        "Kiezen uit je foto's",
        "Uit je bibliotheek",
        () => galerijRef.current && galerijRef.current.click()
      ),
      !adresOpen ? regel(
        /* @__PURE__ */ jsx(Link2, { size: 19, color: C.blue, strokeWidth: 1.9 }),
        "Webadres plakken",
        "Van een receptensite",
        () => setAdresOpen(true)
      ) : /* @__PURE__ */ jsxs("div", { style: { padding: "11px 12px", borderRadius: 12, marginBottom: 8, background: C.cardBg, border: `1px solid ${C.ceramicDark}` }, children: [
        /* @__PURE__ */ jsx("label", { style: { display: "block", fontSize: 11.5, color: C.inkSoft, marginBottom: 5 }, children: "Webadres van de foto" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            autoFocus: true,
            value: adres,
            onChange: (e) => setAdres(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" && adres.trim()) onAdres(adres.trim());
            },
            placeholder: "https://\u2026",
            style: { ...inputStyle, fontSize: 13 }
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 9 }, children: [
          /* @__PURE__ */ jsxs(PrimaryButton, { compact: true, disabled: !adres.trim(), onClick: () => onAdres(adres.trim()), children: [
            /* @__PURE__ */ jsx(Check, { size: 15 }),
            " Gebruiken"
          ] }),
          /* @__PURE__ */ jsx(GhostButton, { onClick: () => {
            setAdresOpen(false);
            setAdres("");
          }, children: "Terug" })
        ] }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "9px 0 0", lineHeight: 1.45 }, children: "Een foto van een andere site blijft daar staan. Haalt die site hem weg, dan is hij hier ook weg." })
      ] }),
      heeftFoto && onWeg && /* @__PURE__ */ jsx("div", { style: { marginTop: 6, paddingTop: 12, borderTop: `1px solid ${C.ceramicDark}` }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, danger: true, onClick: onWeg, children: [
        /* @__PURE__ */ jsx(Trash2, { size: 14 }),
        " Foto weghalen"
      ] }) })
    ] })
  ] });
}
function DelenBlad({ recipe, onMetFoto, onZonderFoto, onClose }) {
  const regel = { fontSize: 13, color: C.ink, lineHeight: 1.55, margin: "0 0 9px" };
  return /* @__PURE__ */ jsxs(Modal, { title: "Delen met de community", onClose, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 13, alignItems: "flex-start", marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx(TileThumb, { recipe, size: "kop" }),
      /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ jsx("div", { style: { ...TYPE.kop, color: C.ink }, children: recipe.name }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginTop: 2 }, children: "Andere huishoudens kunnen dit recept dan bekijken en overnemen." })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, borderRadius: 12, padding: "13px 14px", marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx("p", { style: { ...regel, fontWeight: 600 }, children: "Over je foto" }),
      /* @__PURE__ */ jsx("p", { style: regel, children: "De foto blijft van jou. Je geeft alleen toestemming om hem binnen Pollepel te laten zien bij dit recept \u2014 niet meer dan dat." }),
      /* @__PURE__ */ jsx("p", { style: regel, children: "Stop je met delen, dan kan niemand buiten je huishouden hem nog zien. Dat is geen belofte maar een instelling: zonder gedeeld recept geeft de server het plaatje niet meer vrij." }),
      /* @__PURE__ */ jsx("p", { style: { ...regel, margin: 0 }, children: "Deel alleen een foto die je zelf gemaakt hebt. Een foto van een receptensite of van iemand anders hoort hier niet." })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: onMetFoto, children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Deze foto is van mij \u2014 delen"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: onZonderFoto, children: "Delen zonder de foto" })
    ] })
  ] });
}
function RondeKeuzeBlad({ naam, keuze, onKies, onClose }) {
  const regel = (waarde, kop, onder) => {
    const aan = keuze === waarde;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        onClick: () => onKies(waarde),
        "aria-pressed": aan,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 11,
          width: "100%",
          textAlign: "left",
          padding: "12px",
          minHeight: 50,
          borderRadius: 12,
          marginBottom: 8,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          background: aan ? C.ceramic : C.cardBg,
          border: `1px solid ${aan ? C.blue : C.ceramicDark}`
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: {
            width: 19,
            height: 19,
            borderRadius: "50%",
            flexShrink: 0,
            border: `1.5px solid ${aan ? C.blue : C.inkSoft}`,
            background: aan ? C.blueBtn : "transparent",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }, children: aan && /* @__PURE__ */ jsx(Check, { size: 11, color: C.blueBtnInk, strokeWidth: 3.5 }) }),
          /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, fontWeight: 600, color: C.ink }, children: kop }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft, marginTop: 1 }, children: onder })
          ] })
        ]
      }
    );
  };
  return /* @__PURE__ */ jsxs(Modal, { title: naam, onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.inkSoft, margin: "0 0 13px", lineHeight: 1.5 }, children: "In welke ronde hoort dit product? Je keuze geldt ook de volgende keer dat het op je lijst komt." }),
    regel(true, "Altijd meteen mee", "Brood, melk \u2014 dingen die niet kunnen wachten"),
    regel(null, "Laat de app beslissen", "Op wat je nog hebt, wat je gebruikt en wat er gepland staat"),
    regel(false, "Kan altijd wachten", "Iets dat lang goed blijft, wat de categorie ook zegt"),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "4px 0 0", lineHeight: 1.45 }, children: "Een gepland gerecht gaat altijd voor: staat dit vanavond op het menu, dan komt het toch bovenaan." })
  ] });
}
function Pill({ children, tone = "default" }) {
  const tones = {
    default: { bg: C.ceramic, fg: C.inkSoft },
    warn: { bg: C.warnBg, fg: C.brick },
    ok: { bg: C.successBg, fg: C.sage },
    auto: { bg: C.noteBg, fg: C.mustardDeep }
  };
  const t = tones[tone];
  return /* @__PURE__ */ jsx(
    "span",
    {
      style: {
        background: t.bg,
        color: t.fg,
        fontFamily: FONT_MONO,
        fontSize: 11,
        letterSpacing: 0.3,
        padding: "3px 8px",
        borderRadius: 20,
        display: "inline-flex",
        alignItems: "center",
        gap: 4
      },
      children
    }
  );
}
function leesbareInkt(achtergrond) {
  const h = String(achtergrond || "").replace("#", "");
  if (h.length !== 6) return "#fff";
  const kanaal = (i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const helderheid = 0.2126 * kanaal(0) + 0.7152 * kanaal(2) + 0.0722 * kanaal(4);
  const tegen = (l) => {
    const hoog = Math.max(helderheid, l), laag = Math.min(helderheid, l);
    return (hoog + 0.05) / (laag + 0.05);
  };
  const DONKER = 0.0133;
  const LICHT = 1;
  return tegen(DONKER) >= tegen(LICHT) ? "#241C0B" : "#FFFFFF";
}
function PrimaryButton({ children, onClick, tone = "blue", disabled, full, compact }) {
  const bg = tone === "blue" ? C.blueBtn : tone === "mustard" ? C.mustard : tone === "brick" ? C.brick : C.sage;
  const tekstkleur = leesbareInkt(bg);
  return /* @__PURE__ */ jsx(
    "button",
    {
      onClick,
      disabled,
      style: {
        background: disabled ? C.offBtn : bg,
        color: disabled ? leesbareInkt(C.offBtn) : tekstkleur,
        border: "none",
        borderRadius: 12,
        padding: compact ? "9px 14px" : "10px 16px",
        // Aanraakvlak van minimaal 44 px: dit is de belangrijkste actie op elk
        // scherm en was met 37 px kleiner dan een stapper die je zelden gebruikt.
        minHeight: compact ? 40 : 44,
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: compact ? 13 : 14,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        cursor: disabled ? "not-allowed" : "pointer",
        width: full ? "100%" : "auto"
      },
      children
    }
  );
}
function GhostButton({ children, onClick, danger, full, disabled }) {
  return /* @__PURE__ */ jsx(
    "button",
    {
      onClick,
      disabled,
      style: {
        // Een omlijnde knop in de volle accentkleur trekt evenveel aandacht
        // als de hoofdknop ernaast. Een dunne warme rand met gekleurde tekst
        // leest als "ook mogelijk" in plaats van "doe dit".
        background: "transparent",
        color: danger ? C.brick : C.blue,
        border: `1px solid ${danger ? C.brick : C.ceramicDark}`,
        borderRadius: 12,
        padding: "9px 14px",
        minHeight: 44,
        fontFamily: FONT_BODY,
        fontWeight: 600,
        fontSize: 14,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.6 : 1,
        width: full ? "100%" : void 0
      },
      children
    }
  );
}
function VoorraadSuggesties({ tekst, inventory, onKies, titel = "Uit je voorraad \u2014 tikken neemt de naam en eenheid over" }) {
  const lijst = voorraadSuggesties(tekst, inventory);
  if (!lijst.length) return null;
  return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, marginBottom: 8, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, padding: "6px 10px 2px" }, children: titel }),
    lijst.map((item) => /* @__PURE__ */ jsxs(
      "button",
      {
        onMouseDown: (e) => e.preventDefault(),
        onClick: () => onKies(item),
        style: {
          display: "flex",
          width: "100%",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          background: "none",
          border: "none",
          borderTop: `1px solid ${C.ceramic}`,
          padding: "8px 10px",
          cursor: "pointer",
          textAlign: "left",
          fontFamily: FONT_BODY,
          fontSize: 13
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { color: C.ink }, children: item.name }),
          /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 11, color: C.inkSoft }, children: [
            item.current,
            " ",
            item.unit
          ] })
        ]
      },
      item.id
    ))
  ] });
}
function Field({ label, children }) {
  return /* @__PURE__ */ jsxs("label", { style: { display: "block", marginBottom: 12 }, children: [
    /* @__PURE__ */ jsx("span", { style: { ...TYPE.label, display: "block", color: C.inkSoft, marginBottom: 6 }, children: label }),
    children
  ] });
}
const linkKnop = {
  background: "none",
  border: "none",
  padding: 0,
  cursor: "pointer",
  fontFamily: FONT_BODY,
  fontSize: 12,
  fontWeight: 600,
  get color() {
    return C.blue;
  }
};
const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: 10,
  // Ruimer: een invoerveld dat je met een duim raakt mag niet krapper zijn
  // dan de knop eronder.
  padding: "11px 12px",
  fontFamily: FONT_BODY,
  // 16 blijft staan: onder de 16 zoomt Safari op iOS het hele scherm in zodra
  // je in een veld tikt.
  fontSize: 16,
  get border() {
    return `1px solid ${C.ceramicDark}`;
  },
  get background() {
    return C.cardBg;
  },
  get color() {
    return C.ink;
  }
};
function WeekvoorstelModal({ voorstel = [], recipes = [], inventory = [], onAnder, onAndereWeek, onOvernemen, onClose }) {
  const aantal = voorstel.filter((x) => x.recipeId).length;
  return /* @__PURE__ */ jsxs(Modal, { title: "Zoals wij normaal eten", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, margin: "0 0 12px", lineHeight: 1.45 }, children: "Uit wat jullie de afgelopen 10 weken aten. Wat vaker op tafel stond, komt vaker terug." }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: voorstel.map((x) => {
      const d = parseDateKey(x.dag);
      const recept = recipes.find((r) => r.id === x.recipeId);
      const kliekje = x.leftoverItemId ? inventory.find((i) => i.id === x.leftoverItemId) : null;
      return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "9px 10px" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { width: 38, textAlign: "center", flexShrink: 0 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, textTransform: "uppercase", letterSpacing: 0.4 }, children: DAG_KORT[d.getDay()] }),
          /* @__PURE__ */ jsx("div", { style: { fontSize: 17, fontWeight: 600, color: C.ink }, children: d.getDate() })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 600, lineHeight: 1.3 }, children: recept ? /* @__PURE__ */ jsxs(Fragment, { children: [
            kliekje ? "\u{1F371} " : `${recept.emoji || "\u{1F37D}\uFE0F"} `,
            recept.name
          ] }) : /* @__PURE__ */ jsx("span", { style: { color: C.inkSoft, fontWeight: 400 }, children: "Niets gevonden" }) }),
          /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginTop: 2 }, children: x.reden })
        ] }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => onAnder(x.dag),
            "aria-label": `Ander gerecht voor ${DAG_LANG[d.getDay()]}`,
            style: { display: "flex", alignItems: "center", gap: 5, background: "none", border: `1px solid ${C.ceramicDark}`, borderRadius: 18, padding: "6px 10px", cursor: "pointer", color: C.blue, fontSize: 12, fontWeight: 600, fontFamily: FONT_BODY, flexShrink: 0, minHeight: 34 },
            children: [
              /* @__PURE__ */ jsx(Shuffle, { size: 13 }),
              " Ander"
            ]
          }
        )
      ] }, x.dag);
    }) }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 14 }, children: [
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onAndereWeek, children: [
        /* @__PURE__ */ jsx(Shuffle, { size: 14 }),
        " Andere week"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: onOvernemen, disabled: !aantal, children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Overnemen"
      ] }) })
    ] })
  ] });
}
function Modal({ title, onClose, children, wide }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      style: {
        // Het waas was blauwgetint; op warm papier geeft dat een paarse zweem.
        position: "fixed",
        inset: 0,
        background: "rgba(43,36,25,0.42)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        zIndex: 50
      },
      onClick: onClose,
      children: /* @__PURE__ */ jsxs(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            background: C.paper,
            width: "100%",
            maxWidth: wide ? 640 : 480,
            maxHeight: "88vh",
            overflowY: "auto",
            borderRadius: "24px 24px 0 0",
            // De blauwe streep bovenaan is weg. Die moest het blad van de
            // achtergrond scheiden, maar dat doet de ronding en de schaduw al —
            // en een gekleurde balk op elk venster is vier keer per scherm
            // dezelfde klemtoon.
            padding: "16px 20px 20px",
            boxShadow: "0 -10px 34px rgba(43,36,25,0.22)"
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { width: 34, height: 4, borderRadius: 2, background: C.ceramicDark, margin: "0 auto 14px" } }),
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 15 }, children: [
              /* @__PURE__ */ jsx("h2", { style: { ...TYPE.stuk, color: C.ink, margin: 0 }, children: title }),
              /* @__PURE__ */ jsx("button", { "aria-label": "Sluiten", onClick: onClose, style: {
                background: C.ceramic,
                border: "none",
                borderRadius: "50%",
                width: 32,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0
              }, children: /* @__PURE__ */ jsx(X, { size: 17, color: C.inkSoft }) })
            ] }),
            children
          ]
        }
      )
    }
  );
}
function LogoMark({ size = 26 }) {
  return /* @__PURE__ */ jsxs("svg", { width: size, height: size, viewBox: "0 0 100 100", fill: "none", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: "lm-wood", x1: "0.1", y1: "0", x2: "0.9", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#E3B278" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#8B5A2B" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: "lm-handle", x1: "0", y1: "0", x2: "1", y2: "0.3", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#C98A47" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#9C6530" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("rect", { x: "1", y: "1", width: "98", height: "98", rx: "22", fill: C.blueDeep, stroke: "rgba(255,255,255,0.12)", strokeWidth: "1" }),
    /* @__PURE__ */ jsx("rect", { x: "10", y: "10", width: "8", height: "8", rx: "2", fill: "rgba(255,255,255,0.10)", transform: "rotate(45 14 14)" }),
    /* @__PURE__ */ jsx("rect", { x: "82", y: "82", width: "8", height: "8", rx: "2", fill: "rgba(255,255,255,0.08)", transform: "rotate(45 86 86)" }),
    /* @__PURE__ */ jsxs("g", { transform: "rotate(-28 50 50)", children: [
      /* @__PURE__ */ jsx(
        "path",
        {
          d: "M46 42 C 58 40, 71 40, 81 43 L 84 47 C 85 48.5, 85 51, 84 52.5 L 81 56 C 71 59, 58 59, 46 55 Z",
          fill: "url(#lm-handle)",
          stroke: "#6B4423",
          strokeWidth: "1.4",
          strokeLinejoin: "round"
        }
      ),
      /* @__PURE__ */ jsx("circle", { cx: "78", cy: "49.5", r: "1.9", fill: "#152C48" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "34", cy: "49", rx: "19", ry: "14", fill: "url(#lm-wood)", stroke: "#6B4423", strokeWidth: "1.6" }),
      /* @__PURE__ */ jsx("path", { d: "M22 46 C 28 43, 40 43, 47 47", stroke: "#6B4423", strokeWidth: "0.9", fill: "none", opacity: "0.35" }),
      /* @__PURE__ */ jsx("path", { d: "M21 52 C 28 55, 41 56, 48 51", stroke: "#6B4423", strokeWidth: "0.9", fill: "none", opacity: "0.3" }),
      /* @__PURE__ */ jsx("ellipse", { cx: "29", cy: "43.5", rx: "8", ry: "4.5", fill: "#F6DFB6", opacity: "0.4" })
    ] })
  ] });
}
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error("Onverwachte fout in de app:", error, info && info.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    return /* @__PURE__ */ jsx("div", { style: {
      minHeight: "100dvh",
      background: C.paper,
      color: C.ink,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
      fontFamily: FONT_BODY
    }, children: /* @__PURE__ */ jsxs("div", { style: { maxWidth: 420, textAlign: "center" }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 34, marginBottom: 10 }, children: "\u{1F944}" }),
      /* @__PURE__ */ jsx("h1", { style: { fontFamily: FONT_DISPLAY, fontSize: 22, margin: "0 0 8px" }, children: "Er ging iets mis" }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 14, color: C.inkSoft, lineHeight: 1.55, margin: "0 0 18px" }, children: "Je gegevens staan veilig opgeslagen \u2014 er is niets kwijt. Probeer het opnieuw, of herlaad de app." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => this.setState({ error: null }),
            style: {
              background: C.blueBtn,
              color: C.blueBtnInk,
              border: "none",
              borderRadius: 12,
              padding: "10px 16px",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_BODY
            },
            children: "Terug naar de app"
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => window.location.reload(),
            style: {
              background: "transparent",
              color: C.blue,
              border: `1.5px solid ${C.blue}`,
              borderRadius: 12,
              padding: "10px 16px",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: FONT_BODY
            },
            children: "App herladen"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("details", { style: { marginTop: 18, textAlign: "left" }, children: [
        /* @__PURE__ */ jsx("summary", { style: { fontSize: 12, color: C.inkSoft, cursor: "pointer" }, children: "Technische details" }),
        /* @__PURE__ */ jsx("pre", { style: {
          fontFamily: FONT_MONO,
          fontSize: 11,
          color: C.inkSoft,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          marginTop: 6
        }, children: String(this.state.error && (this.state.error.stack || this.state.error.message)) })
      ] })
    ] }) });
  }
}
function woordAfstand(a, b) {
  a = norm(a);
  b = norm(b);
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 4) return 99;
  const rij = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let vorige = rij[0];
    rij[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tijdelijk = rij[j];
      rij[j] = Math.min(
        rij[j] + 1,
        rij[j - 1] + 1,
        vorige + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
      vorige = tijdelijk;
    }
  }
  return rij[b.length];
}
function koppelSuggesties(ingredientNaam, inventory, zoek) {
  const q = norm(zoek || "");
  const basis = q ? inventory.filter((i) => norm(i.name).includes(q)) : inventory;
  const woorden = nameWords(ingredientNaam);
  return [...basis].map((item) => {
    const itemWoorden = nameWords(item.name);
    let score = 0;
    if (namesMatch(item.name, ingredientNaam)) score += 100;
    woorden.forEach((w) => {
      if (itemWoorden.some((iw) => wordsEqual(iw, w))) score += 20;
    });
    woorden.forEach((w) => {
      itemWoorden.forEach((iw) => {
        const d = woordAfstand(w, iw);
        if (d === 1) score += 14;
        else if (d === 2) score += 7;
      });
    });
    if (norm(item.name).startsWith(norm(ingredientNaam).slice(0, 4))) score += 5;
    return { item, score };
  }).sort((a, b) => b.score - a.score).slice(0, 40);
}
function KoppelModal({ ingredientNaam, inventory, onKies, onClose }) {
  const [zoek, setZoek] = useState("");
  const suggesties = koppelSuggesties(ingredientNaam, inventory, zoek);
  return /* @__PURE__ */ jsxs(Modal, { title: "Koppel aan je voorraad", onClose, children: [
    /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.ink, marginTop: 0, lineHeight: 1.5 }, children: [
      "Welk product uit je voorraad bedoelt het recept met",
      " ",
      /* @__PURE__ */ jsx("strong", { children: ingredientNaam }),
      "?"
    ] }),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 12px", lineHeight: 1.45 }, children: "Deze koppeling wordt onthouden, ook als de namen blijven verschillen." }),
    /* @__PURE__ */ jsx(
      "input",
      {
        autoComplete: "off",
        style: { ...inputStyle, marginBottom: 10 },
        placeholder: "Zoeken in je voorraad\u2026",
        value: zoek,
        onChange: (e) => setZoek(e.target.value)
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { maxHeight: "45vh", overflowY: "auto" }, children: [
      suggesties.length === 0 && /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft }, children: "Niets gevonden in je voorraad." }),
      suggesties.map(({ item, score }) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onKies(item),
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            textAlign: "left",
            background: C.cardBg,
            border: `1.5px solid ${score >= 10 ? C.sage : C.borderTint}`,
            borderRadius: 12,
            padding: "9px 11px",
            marginBottom: 6,
            cursor: "pointer",
            fontFamily: FONT_BODY
          },
          children: [
            /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
              /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink }, children: item.name }),
              /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
                item.current,
                " ",
                item.unit
              ] })
            ] }),
            score >= 10 && /* @__PURE__ */ jsx(Pill, { tone: "ok", children: "waarschijnlijk" })
          ]
        },
        item.id
      ))
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: onClose, children: "Annuleren" }) })
  ] });
}
function NakijkModal({ regel, inventory, onKlopt, onVerplaats, onBoekIn, onHerzie, onClose }) {
  const item = regel.bookedItemId ? inventory.find((i) => i.id === regel.bookedItemId) : null;
  const nietOmgerekend = !!item && regel.bookedAmount == null;
  const nieuw = !!item && !nietOmgerekend && norm(item.name) === norm(regel.name) && Number(item.min || 0) === 0 && Number(item.max || 0) === 0;
  const [zoek, setZoek] = useState("");
  const [stap, setStap] = useState(nietOmgerekend ? "omrekenen" : "kies");
  const [doel, setDoel] = useState(nietOmgerekend ? item : null);
  const [getal, setGetal] = useState(nietOmgerekend ? "" : String(regel.amount ?? ""));
  const winkel = inventory.filter((i) => (!item || i.id !== item.id) && !isKliekjeProduct(i) && !/^vriezer\s*:/i.test(i.name || ""));
  const { kandidaten = [] } = vindVoorraadKandidaten(regel.name, winkel, regel.unit) || {};
  const waarschijnlijk = kandidaten.map((k) => k.item).slice(0, 4);
  const lijst = zoek.trim() ? koppelSuggesties(regel.name, winkel, zoek).map((s) => s.item).slice(0, 12) : waarschijnlijk;
  const productKnop = (p, opvallend) => /* @__PURE__ */ jsxs(
    "button",
    {
      onClick: () => {
        const gelukt = onVerplaats(regel, p);
        if (gelukt === false) {
          setDoel(p);
          setGetal("");
          setStap("omrekenen");
          return;
        }
        onClose();
      },
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        width: "100%",
        textAlign: "left",
        background: C.cardBg,
        border: `1.5px solid ${opvallend ? C.sage : C.borderTint}`,
        borderRadius: 12,
        padding: "9px 11px",
        marginBottom: 6,
        cursor: "pointer",
        fontFamily: FONT_BODY,
        minHeight: 44
      },
      children: [
        /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink }, children: p.name }),
          /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
            "nu ",
            p.current,
            " ",
            p.unit
          ] })
        ] }),
        opvallend && /* @__PURE__ */ jsx(Pill, { tone: "ok", children: "lijkt erop" })
      ]
    },
    p.id
  );
  let uitleg;
  if (!item) uitleg = /* @__PURE__ */ jsxs(Fragment, { children: [
    "Er staat nog niets van ",
    /* @__PURE__ */ jsx("strong", { children: regel.name }),
    " in je voorraad. Bij welk product hoort het?"
  ] });
  else if (nietOmgerekend) uitleg = /* @__PURE__ */ jsxs(Fragment, { children: [
    "Je kocht ",
    /* @__PURE__ */ jsxs("strong", { children: [
      regel.amount,
      " ",
      regel.unit,
      " ",
      regel.name
    ] }),
    ", maar ",
    /* @__PURE__ */ jsx("strong", { children: item.name }),
    " houdt je bij in ",
    item.unit,
    ". Dat kan de app niet omrekenen, dus er is nog niets bijgeboekt."
  ] });
  else if (nieuw) uitleg = /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("strong", { children: regel.name }),
    " stond nog niet in je voorraad. De app heeft het als nieuw product toegevoegd, met ",
    regel.bookedAmount,
    " ",
    regel.bookedUnit,
    ". Klopt dat, of heb je het al onder een andere naam?"
  ] });
  else uitleg = /* @__PURE__ */ jsxs(Fragment, { children: [
    "De app twijfelde en heeft ",
    /* @__PURE__ */ jsxs("strong", { children: [
      regel.bookedAmount,
      " ",
      regel.bookedUnit
    ] }),
    " bij ",
    /* @__PURE__ */ jsx("strong", { children: item.name }),
    " gezet. Klopt dat?"
  ] });
  return /* @__PURE__ */ jsxs(Modal, { title: `Nakijken: ${regel.name}`, onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.ink, marginTop: 0, lineHeight: 1.5 }, children: uitleg }),
    stap === "omrekenen" && doel && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs("label", { style: { display: "block", fontSize: 13, color: C.ink, marginBottom: 6 }, children: [
        "Hoeveel ",
        doel.unit,
        " ",
        doel.name,
        " is het?"
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "number",
            inputMode: "decimal",
            autoFocus: true,
            style: { ...inputStyle, flex: 1 },
            value: getal,
            onChange: (e) => setGetal(e.target.value),
            placeholder: `aantal ${doel.unit}`
          }
        ),
        /* @__PURE__ */ jsx(
          PrimaryButton,
          {
            tone: "sage",
            disabled: !(Number(getal) > 0),
            onClick: () => {
              onBoekIn(regel, doel, Number(getal));
              onClose();
            },
            children: "Bijboeken"
          }
        )
      ] }),
      nietOmgerekend && /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => {
            setStap("ander");
            setDoel(null);
          },
          style: { marginTop: 8, background: "none", border: "none", color: C.blue, fontSize: 13, cursor: "pointer", padding: 0, fontFamily: FONT_BODY },
          children: "Hoort bij een ander product"
        }
      )
    ] }),
    stap === "kies" && item && /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: () => {
        onKlopt(regel);
        onClose();
      }, children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Klopt"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => setStap("ander"), children: "Hoort bij een ander product" }),
      /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => setStap("hoeveel"), children: "Andere hoeveelheid" })
    ] }),
    stap === "hoeveel" && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs("label", { style: { display: "block", fontSize: 13, color: C.ink, marginBottom: 6 }, children: [
        "Hoeveel ",
        regel.unit,
        " heb je gekocht?"
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "number",
            inputMode: "decimal",
            autoFocus: true,
            style: { ...inputStyle, flex: 1 },
            value: getal,
            onChange: (e) => setGetal(e.target.value)
          }
        ),
        /* @__PURE__ */ jsx(
          PrimaryButton,
          {
            tone: "sage",
            disabled: !(Number(getal) > 0),
            onClick: () => {
              onHerzie(regel, Number(getal), regel.unit);
              onClose();
            },
            children: "Opslaan"
          }
        )
      ] })
    ] }),
    (stap === "ander" || !item) && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 8px", lineHeight: 1.45 }, children: [
        "De hoeveelheid gaat naar het product dat je kiest",
        nieuw ? `, en het lege "${item.name}" verdwijnt` : "",
        ". De app onthoudt het voor de volgende keer."
      ] }),
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: { ...inputStyle, marginBottom: 10 },
          placeholder: "Zoeken in je voorraad\u2026",
          value: zoek,
          onChange: (e) => setZoek(e.target.value)
        }
      ),
      /* @__PURE__ */ jsxs("div", { style: { maxHeight: "40vh", overflowY: "auto" }, children: [
        lijst.length === 0 && /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft }, children: zoek.trim() ? "Niets gevonden in je voorraad." : "Niets dat erop lijkt. Zoek hierboven op naam." }),
        lijst.map((p) => productKnop(p, !zoek.trim() || waarschijnlijk.includes(p)))
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 8 }, children: /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: onClose, children: stap === "kies" ? "Later" : "Annuleren" }) })
  ] });
}
function AgendaModal({ token, onClose, onDownload }) {
  const [gekopieerd, setGekopieerd] = useState(false);
  if (!token) {
    return /* @__PURE__ */ jsx(Modal, { title: "Agenda", onClose, children: /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft }, children: "Het agenda-adres is nog niet beschikbaar. Probeer de app te herladen." }) });
  }
  const https = `${window.location.origin}/agenda/weekmenu.ics?t=${token}`;
  const webcal = https.replace(/^https?:/, "webcal:");
  const knop = (kleur, icoon, titel, uitleg, actie) => /* @__PURE__ */ jsxs(
    "button",
    {
      onClick: actie,
      style: {
        display: "flex",
        alignItems: "flex-start",
        gap: 11,
        width: "100%",
        textAlign: "left",
        background: C.cardBg,
        border: `1px solid ${C.ceramicDark}`,
        borderRadius: 12,
        padding: "12px 13px",
        marginBottom: 8,
        cursor: "pointer",
        fontFamily: FONT_BODY
      },
      children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 20, flexShrink: 0, lineHeight: 1.2 }, children: icoon }),
        /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, fontWeight: 600, color: kleur }, children: titel }),
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 12, color: C.inkSoft, lineHeight: 1.45, marginTop: 1 }, children: uitleg })
        ] })
      ]
    }
  );
  return /* @__PURE__ */ jsxs(Modal, { title: "Weekmenu in je agenda", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.ink, marginTop: 0, lineHeight: 1.5 }, children: "Je abonneert je \xE9\xE9n keer. Daarna verschijnt elke wijziging in het weekmenu vanzelf in je agenda \u2014 je hoeft niets meer te downloaden." }),
    knop(
      C.ink,
      "",
      "Apple Agenda",
      "Voor iPhone, iPad en Mac. E\xE9n tik en je bent geabonneerd.",
      () => {
        window.location.href = webcal;
      }
    ),
    knop(
      C.blue,
      "\u{1F4C5}",
      "Google Agenda",
      "Werkt alleen via de website van Google Agenda, niet in de app. Google ververst ongeveer eens per etmaal.",
      () => {
        window.open(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(https)}`, "_blank");
      }
    ),
    knop(
      C.blueDeep,
      "\u{1F4E7}",
      "Outlook",
      "Voegt het menu toe als geabonneerde agenda.",
      () => {
        window.open(`https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(https)}&name=${encodeURIComponent("Weekmenu Pollepel")}`, "_blank");
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { borderTop: `1px solid ${C.ceramic}`, marginTop: 6, paddingTop: 12 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }, children: "Andere agenda?" }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 8px", lineHeight: 1.45 }, children: 'Kopieer dit adres en plak het bij "agenda toevoegen via internetadres".' }),
      /* @__PURE__ */ jsx("div", { style: {
        fontFamily: FONT_MONO,
        fontSize: 11,
        color: C.ink,
        background: C.paper,
        borderRadius: 10,
        padding: "8px 10px",
        wordBreak: "break-all",
        marginBottom: 8
      }, children: https }),
      /* @__PURE__ */ jsxs(
        GhostButton,
        {
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(https);
              setGekopieerd(true);
              setTimeout(() => setGekopieerd(false), 2500);
            } catch (e) {
              setGekopieerd(false);
            }
          },
          children: [
            /* @__PURE__ */ jsx(Copy, { size: 14 }),
            " ",
            gekopieerd ? "Gekopieerd" : "Adres kopi\xEBren"
          ]
        }
      )
    ] }),
    onDownload && /* @__PURE__ */ jsxs("div", { style: { borderTop: `1px solid ${C.ceramic}`, marginTop: 12, paddingTop: 12 }, children: [
      /* @__PURE__ */ jsxs(GhostButton, { onClick: onDownload, children: [
        /* @__PURE__ */ jsx(Download, { size: 14 }),
        " Eenmalig bestand downloaden"
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "6px 0 0", lineHeight: 1.45 }, children: "Alleen de huidige periode, zonder latere wijzigingen. Op de iPhone werkt abonneren beter." })
    ] }),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: 14, lineHeight: 1.45 }, children: "Iedereen met dit adres kan jullie weekmenu zien. Deel het alleen met je huisgenoten." })
  ] });
}
function PollepelLoader({ tekst, size = 44, delay = 350, inline = false }) {
  const [zichtbaar, setZichtbaar] = useState(delay === 0);
  useEffect(() => {
    if (delay === 0) return;
    const t = setTimeout(() => setZichtbaar(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  if (!zichtbaar) return null;
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "status",
      "aria-live": "polite",
      style: {
        display: "flex",
        flexDirection: inline ? "row" : "column",
        alignItems: "center",
        justifyContent: "center",
        gap: inline ? 8 : 10,
        padding: inline ? 0 : "24px 12px"
      },
      children: [
        /* @__PURE__ */ jsx(
          "span",
          {
            style: {
              display: "inline-flex",
              // Draait om het uiteinde van de steel, zodat de bak van de lepel
              // roert in plaats van dat het geheel om zijn as tolt.
              animation: "pollepelRoeren 1.4s linear infinite",
              transformOrigin: "72% 50%"
            },
            children: /* @__PURE__ */ jsx(LogoMark, { size })
          }
        ),
        tekst && /* @__PURE__ */ jsx("span", { style: { fontSize: 12.5, color: C.inkSoft, fontFamily: FONT_BODY }, children: tekst })
      ]
    }
  );
}
const SPELLING_CORRECTIES = [
  [/\bjasrijst\b/gi, "jasmijnrijst"],
  [/\bjasmijn rijst\b/gi, "jasmijnrijst"],
  [/\bzilvervlies rijst\b/gi, "zilvervliesrijst"],
  [/\bcreme fraiche\b/gi, "cr\xE8me fra\xEEche"],
  [/\bcrème fraiche\b/gi, "cr\xE8me fra\xEEche"],
  [/\bkook room\b/gi, "kookroom"],
  [/\bslag room\b/gi, "slagroom"],
  [/\bknoflook teen(tje)?s?\b/gi, "knoflookteentjes"],
  // "ui en" is bewust weggelaten: dat komt in gewoon Nederlands voor
  // ("de ui en de knoflook") en werd dan verminkt tot "de uien knoflook".
  [/\bpaprika poeder\b/gi, "paprikapoeder"],
  [/\bolijf olie\b/gi, "olijfolie"],
  [/\bsoja saus\b/gi, "sojasaus"],
  [/\bwortel en\b/gi, "wortelen"],
  [/\btagliatele\b/gi, "tagliatelle"],
  [/\bcourgete\b/gi, "courgette"],
  [/\bauberginne\b/gi, "aubergine"],
  [/\bmozarella\b/gi, "mozzarella"],
  [/\bspaghettie\b/gi, "spaghetti"],
  [/\bbouillon blokje\b/gi, "bouillonblokje"],
  [/\bkip filet\b/gi, "kipfilet"],
  [/\brook worst\b/gi, "rookworst"],
  // Engelse termen die door de Nederlandse tekst heen sijpelen.
  [/\bbell pepper[s]?\b/gi, "paprika"],
  [/\bspring onion[s]?\b/gi, "lente-ui"],
  [/\bscallion[s]?\b/gi, "lente-ui"],
  [/\bcilantro\b/gi, "koriander"],
  [/\bzucchini\b/gi, "courgette"],
  [/\beggplant\b/gi, "aubergine"],
  [/\bsweet potato(es)?\b/gi, "zoete aardappel"],
  [/\bchickpeas?\b/gi, "kikkererwten"],
  [/\bpine nuts?\b/gi, "pijnboompitten"],
  [/\bheavy cream\b/gi, "slagroom"],
  [/\bsour cream\b/gi, "zure room"],
  [/\bcream cheese\b/gi, "roomkaas"],
  [/\bground beef\b/gi, "rundergehakt"],
  [/\bminced meat\b/gi, "gehakt"],
  [/\bchicken breast\b/gi, "kipfilet"],
  [/\bchicken thighs?\b/gi, "kipdijfilet"],
  [/\bolive oil\b/gi, "olijfolie"],
  [/\bsoy sauce\b/gi, "sojasaus"],
  [/\bstock cube[s]?\b/gi, "bouillonblokje"],
  // Werkwoorden in de gebiedende wijs, zoals een Nederlands recept ze schrijft.
  // "Roerbakken de groenten" is geen verbetering ten opzichte van het Engels.
  [/\bstir[- ]?fry\b/gi, "roerbak"],
  [/\bstir[- ]?frying\b/gi, "roerbakken"],
  // Het accent telt niet als woordteken, dus een grens erachter werkt niet.
  [/\bsaut[eé](er|ed|ing)?(?![a-zà-ÿ])/gi, "fruit"],
  [/\bsimmer for\b/gi, "laat sudderen"],
  [/\bsimmer\b/gi, "laat sudderen"],
  [/\blet simmer\b/gi, "laat sudderen"],
  [/\bseason to taste\b/gi, "breng op smaak"],
  [/\bpreheat the oven\b/gi, "verwarm de oven voor"],
  [/\bpreheat de oven\b/gi, "verwarm de oven voor"],
  [/\btopping(s)?\b/gi, "garnering"],
  [/\bside dish\b/gi, "bijgerecht"],
  [/\bserve(s)? with\b/gi, "serveer met"],
  [/\bset aside\b/gi, "apart zetten"],
  [/\bpreheat\b/gi, "verwarm voor"],
  // "drain" bewust niet vertaald: "giet af de pasta" is krom, en een scheidbaar
  // werkwoord laat zich niet met zoek-en-vervang goed omzetten. De opdracht
  // vraagt al om Nederlands; dit vangnet mag niets erger maken dan het was.
  [/\bchop(ped)?\b/gi, "gesneden"],
  [/\bsliced\b/gi, "in plakjes"],
  [/\bdiced\b/gi, "in blokjes"],
  [/\bgrated\b/gi, "geraspt"],
  [/\bfresh\b/gi, "verse"],
  [/\bto taste\b/gi, "naar smaak"],
  [/\bbaking (tray|sheet)\b/gi, "bakplaat"],
  [/\bfrying pan\b/gi, "koekenpan"],
  [/\bmedium heat\b/gi, "middelhoog vuur"],
  [/\bcherry tomatoes?\b/gi, "cherrytomaatjes"],
  [/\bbay leaf\b/gi, "laurierblad"],
  [/\bgarlic cloves?\b/gi, "knoflookteentjes"]
];
function corrigeerSpelling(tekst) {
  if (!tekst) return tekst;
  let uit = String(tekst);
  SPELLING_CORRECTIES.forEach(([patroon, juist]) => {
    uit = uit.replace(patroon, juist);
  });
  if (/^[A-ZÀ-Þ]/.test(String(tekst)) && /^[a-zà-ÿ]/.test(uit)) {
    uit = uit.charAt(0).toUpperCase() + uit.slice(1);
  }
  return uit;
}
const BEKENDE_PRODUCTWOORDEN = [
  "aardappel",
  "broccoli",
  "spinazie",
  "wortel",
  "paprika",
  "courgette",
  "aubergine",
  "bloemkool",
  "spruitjes",
  "prei",
  "champignon",
  "tomaat",
  "komkommer",
  "boerenkool",
  "kip",
  "eend",
  "rund",
  "varken",
  "gehakt",
  "spek",
  "worst",
  "zalm",
  "kabeljauw",
  "rijst",
  "pasta",
  "bulgur",
  "quinoa",
  "couscous",
  "noedel",
  "room",
  "kaas",
  "boter",
  "yoghurt",
  "melk"
];
const ECHTE_SAMENSTELLINGEN = [
  "rundergehakt",
  "varkensgehakt",
  "kalfsgehakt",
  "kippengehakt",
  "kipgehakt",
  "roomboter",
  "roomkaas",
  "roomijs",
  "kookroom",
  "slagroom",
  "zilvervliesrijst",
  "jasmijnrijst",
  "risottorijst",
  "paellarijst",
  "kabeljauwfilet",
  "zalmfilet",
  "kipfilet",
  "kipdijfilet",
  "varkenshaas",
  "kippenbouillon",
  "runderbouillon",
  "groentebouillon",
  "visbouillon",
  "aardappelpuree",
  "tomatenpuree",
  "tomatenblokjes",
  "tomatenpassata",
  "boerenkool",
  "bloemkool",
  "zuurkool",
  "rodekool",
  "spitskool",
  "witlof",
  "champignonroomsaus",
  "kaassaus",
  "kaasblokjes",
  "geitenkaas",
  "roomkwark"
];
function lijktVerzonnen(naam) {
  const n = norm(naam).replace(/[^a-zà-ÿ]/g, "");
  if (n.length < 10) return false;
  if (ECHTE_SAMENSTELLINGEN.some((echt) => n.includes(echt))) return false;
  const gevonden = BEKENDE_PRODUCTWOORDEN.filter((w) => n.includes(w));
  if (gevonden.length < 2) return false;
  const gedekt = gevonden.reduce((s, w) => s + w.length, 0);
  return gedekt >= n.length - 3;
}
const AFKEUR_FAMILIES = {
  vis: [
    "zalm",
    "kabeljauw",
    "tonijn",
    "haring",
    "makreel",
    "forel",
    "schol",
    "pangasius",
    "koolvis",
    "tilapia",
    "ansjovis",
    "sardine",
    "zeebaars",
    "victoriabaars",
    "heilbot",
    "garnaal",
    "garnalen",
    "mosselen",
    "scampi",
    "inktvis",
    "surimi",
    "vissticks",
    "visfilet",
    "zeevruchten",
    "schaaldieren",
    "lekkerbek",
    "kibbeling"
  ],
  vlees: [
    "kip",
    "rund",
    "varken",
    "gehakt",
    "spek",
    "worst",
    "ham",
    "kalkoen",
    "lam",
    "biefstuk",
    "schnitzel",
    "bacon",
    "salami",
    "shoarma",
    "kipfilet"
  ],
  varkensvlees: ["spek", "ham", "bacon", "worst", "schnitzel", "procureur", "speklapjes"],
  noten: [
    "walnoot",
    "amandel",
    "cashew",
    "hazelnoot",
    "pecan",
    "pistache",
    "pinda",
    "pijnboompitten",
    "notenmix"
  ],
  paddenstoelen: ["champignon", "shiitake", "oesterzwam", "cantharel", "portobello"]
};
function valtOnderAfkeur(ingredientNaam, afkeur) {
  if (namesMatch(ingredientNaam, afkeur)) return true;
  const familie = AFKEUR_FAMILIES[norm(afkeur)];
  if (!familie) return false;
  const naam = norm(ingredientNaam);
  return familie.some((lid) => {
    if (namesMatch(ingredientNaam, lid)) return true;
    return lid.length >= 4 && naam.includes(lid);
  });
}
function bezetteBakjes(inventory) {
  const bezet = /* @__PURE__ */ new Set();
  (inventory || []).forEach((i) => {
    (i.containers || []).forEach((n) => bezet.add(Number(n)));
  });
  return bezet;
}
function kiesVrijeBakjes(inventory, aantal, maxNummers = 40) {
  const bezet = bezetteBakjes(inventory);
  const vrij = [];
  for (let n = 1; n <= maxNummers && vrij.length < aantal; n++) {
    if (!bezet.has(n)) vrij.push(n);
  }
  return vrij;
}
function bakjesTekst(nummers) {
  const lijst = (nummers || []).map(Number).sort((a, b) => a - b);
  if (!lijst.length) return "";
  if (lijst.length === 1) return String(lijst[0]);
  return lijst.slice(0, -1).join(", ") + " en " + lijst[lijst.length - 1];
}
function stelMinimumVoor(item, consumptionLog) {
  if (!item || !consumptionLog || !consumptionLog.length) return null;
  const nu = Date.now();
  const regels = consumptionLog.filter(
    (c) => namesMatch(c.name, item.name) && c.unit === item.unit
  );
  if (regels.length < 2) return null;
  const oudste = Math.min(...regels.map((c) => new Date(c.date).getTime()));
  const dagen = Math.max(7, (nu - oudste) / 864e5);
  const totaal = regels.reduce((s, c) => s + (Number(c.amount) || 0), 0);
  if (totaal <= 0) return null;
  const perWeek = totaal / dagen * 7;
  const eenheid = (item.unit || "").toLowerCase();
  const stap = eenheid === "g" || eenheid === "ml" ? 50 : eenheid === "kg" || eenheid === "l" ? 0.5 : 1;
  const afronden = (n) => Math.max(stap, Math.round(n / stap) * stap);
  const minimum = afronden(perWeek);
  return {
    perWeek: round2(perWeek),
    minimum,
    maximum: afronden(minimum * 3),
    gebaseerdOp: regels.length,
    periodeDagen: Math.round(dagen)
  };
}
function controleerGegevens({ inventory = [], weekmenu = {}, extras = [], recipes = [], shoppingList = [], categories = CATEGORIES, nummertBakjes = false, aantalBakjes = 40 }) {
  const bevindingen = [];
  const vandaag = dateKey(/* @__PURE__ */ new Date());
  inventory.forEach((i) => {
    const min = Number(i.min || 0), max = Number(i.max || 0);
    if (max > 0 && max < min) {
      bevindingen.push({
        soort: "minmax",
        ernst: "laag",
        itemId: i.id,
        tekst: `${i.name}: maximum (${max}) ligt onder het minimum (${min}).`,
        gevolg: "Je voorraad klopt gewoon, maar het aanvulgetal is verwarrend: de boodschappenlijst gaat uit van je minimum.",
        herstel: { min, max: Math.max(min, Number(i.current || 0)) }
      });
    }
  });
  inventory.forEach((i) => {
    if (Number(i.current || 0) < 0) {
      bevindingen.push({
        soort: "negatief",
        ernst: "hoog",
        itemId: i.id,
        tekst: `${i.name} staat op ${i.current} ${i.unit}.`,
        gevolg: "Een voorraad onder nul klopt nooit.",
        herstel: { current: 0 }
      });
    }
  });
  inventory.forEach((i) => {
    if (i.expiryDate && i.expiryDate < vandaag && Number(i.current || 0) > 0) {
      bevindingen.push({
        soort: "verlopen",
        ernst: "laag",
        itemId: i.id,
        tekst: `${i.name} was houdbaar tot ${i.expiryDate}.`,
        gevolg: "Nog wel als voorraad meegeteld."
      });
    }
  });
  const onbekend = /* @__PURE__ */ new Map();
  [...inventory, ...shoppingList].forEach((i) => {
    if (i.category && !categories.includes(i.category)) {
      onbekend.set(i.category, (onbekend.get(i.category) || 0) + 1);
    }
  });
  onbekend.forEach((aantal, cat) => {
    bevindingen.push({
      soort: "categorie",
      ernst: "midden",
      tekst: `${aantal} product${aantal > 1 ? "en" : ""} staat in de categorie "${cat}".`,
      gevolg: "Die categorie bestaat niet meer in de lijst."
    });
  });
  const MINIMAAL_ZINVOL = { g: 5, ml: 5 };
  inventory.forEach((i) => {
    const eenheid = String(i.unit || "").toLowerCase();
    const grens = MINIMAAL_ZINVOL[eenheid];
    const max = Number(i.max || 0);
    if (!grens || max <= 0 || max >= grens) return;
    const voorstel = Math.max(10, Math.round(Number(i.current || 0)) || 10);
    bevindingen.push({
      soort: "maateenheid",
      ernst: "midden",
      itemId: i.id,
      tekst: `${i.name}: het maximum staat op ${max} ${eenheid}.`,
      gevolg: `Zodra dit op raakt vraagt de boodschappenlijst om ${max} ${eenheid}. Waarschijnlijk is de eenheid ooit gewijzigd zonder het maximum.`,
      herstel: { max: voorstel }
    });
  });
  const opNaam = /* @__PURE__ */ new Map();
  inventory.forEach((i) => {
    if (i.sourceRecipeId) return;
    const sleutel = String(i.name || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!sleutel) return;
    if (!opNaam.has(sleutel)) opNaam.set(sleutel, []);
    opNaam.get(sleutel).push(i);
  });
  opNaam.forEach((groep) => {
    if (groep.length < 2) return;
    bevindingen.push({
      soort: "dubbel",
      ernst: "midden",
      itemId: groep[0].id,
      tekst: `${groep[0].name} staat ${groep.length} keer in je voorraad: ${groep.map((g) => `${g.current} ${g.unit}`).join(" en ")}.`,
      gevolg: "Recepten kijken maar naar \xE9\xE9n van de twee, dus je lijkt minder in huis te hebben dan werkelijk zo is. Voeg ze samen of geef er een duidelijker naam aan."
    });
  });
  inventory.forEach((i) => {
    const eenheid = String(i.unit || "").toLowerCase();
    const huidig = Number(i.current || 0);
    if (!MINIMAAL_ZINVOL[eenheid]) return;
    if (huidig <= 0 || huidig >= 5) return;
    bevindingen.push({
      soort: "hoeveelheid",
      ernst: "midden",
      itemId: i.id,
      tekst: `${i.name}: er staat ${huidig} ${eenheid} in je voorraad.`,
      gevolg: "Dat is zo weinig dat het waarschijnlijk een vergissing is \u2014 een getal dat bij stuks hoorde, bijvoorbeeld. Recepten die dit nodig hebben vallen er allemaal op om."
    });
  });
  const nummerGebruik = /* @__PURE__ */ new Map();
  inventory.forEach((i) => {
    (i.containers || []).forEach((n) => {
      if (!nummerGebruik.has(n)) nummerGebruik.set(n, []);
      nummerGebruik.get(n).push(i.name);
    });
  });
  nummerGebruik.forEach((namen, nummer) => {
    if (namen.length > 1) {
      bevindingen.push({
        soort: "bakje",
        ernst: "midden",
        tekst: `Bakje ${nummer} is aan meerdere gerechten toegekend: ${namen.join(" en ")}.`,
        gevolg: "Pas een van beide nummers aan."
      });
    }
  });
  Object.entries(weekmenu).forEach(([dag, entry]) => {
    if (!entry) return;
    if (entry.recipeId && !recipes.some((r) => r.id === entry.recipeId)) {
      bevindingen.push({
        soort: "weekmenu",
        ernst: "midden",
        tekst: `${dag}: het geplande recept bestaat niet meer.`,
        gevolg: "Die avond is in feite leeg."
      });
    }
    if (entry.leftoverItemId && !entry.eatenAt && !inventory.some((i) => i.id === entry.leftoverItemId)) {
      bevindingen.push({
        soort: "kliekje",
        ernst: "midden",
        tekst: `${dag}: het geplande kliekje staat niet meer in je voorraad.`,
        gevolg: "Opgegeten, of verwijderd."
      });
    }
  });
  (extras || []).forEach((x) => {
    if (!x || !x.kliekje || x.eatenAt) return;
    if (!x.leftoverItemId || !inventory.some((i) => i.id === x.leftoverItemId)) {
      bevindingen.push({
        soort: "kliekje",
        ernst: "midden",
        tekst: `${x.date}: een kliekje dat erbij gepland stond, staat niet meer in je voorraad.`,
        gevolg: "Opgegeten, of verwijderd. Het telt niet mee voor de boodschappen."
      });
    }
  });
  if (nummertBakjes) {
    const bezet = bezetteBakjes(inventory);
    inventory.forEach((i) => {
      if (!i || !i.sourceRecipeId || kliekjePlek(i) !== "vriezer") return;
      const porties = Math.ceil(Number(i.current) || 0);
      const bakjes = i.containers || [];
      if (porties <= 0) return;
      if (!bakjes.length) {
        const vrij = [];
        for (let n = 1; n <= aantalBakjes && vrij.length < porties; n++) if (!bezet.has(n)) {
          vrij.push(n);
          bezet.add(n);
        }
        bevindingen.push({
          soort: "bakje",
          ernst: "midden",
          itemId: i.id,
          tekst: `${i.name}: ${porties} ${porties === 1 ? "portie" : "porties"} zonder bakjenummer.`,
          gevolg: vrij.length ? `Rechtzetten geeft ${vrij.length === 1 ? "bakje" : "bakjes"} ${bakjesTekst(vrij)}. Schrijf ${vrij.length === 1 ? "dat nummer" : "die nummers"} op de stickers.` : "Er zijn geen vrije nummers meer; geef het zelf een nummer via de voorraad.",
          ...vrij.length ? { herstel: { containers: vrij } } : {}
        });
      } else if (bakjes.length < porties) {
        bevindingen.push({
          soort: "bakje",
          ernst: "laag",
          itemId: i.id,
          tekst: `${i.name}: ${porties} porties, maar ${bakjes.length === 1 ? "\xE9\xE9n bakje" : `${bakjes.length} bakjes`} (${bakjesTekst(bakjes)}).`,
          gevolg: "Zitten ze samen in \xE9\xE9n bakje, dan is het goed. Anders geef je het andere bakje een nummer via de voorraad."
        });
      }
    });
  }
  const volgorde = { hoog: 0, midden: 1, laag: 2 };
  return bevindingen.sort((a, b) => volgorde[a.ernst] - volgorde[b.ernst]);
}
const EXTRA_LABELS = ["Ontbijt", "Lunch", "Middag", "Toetje", "Taart", "Borrel"];
const EXTRA_ICONEN = { Ontbijt: "\u{1F950}", Lunch: "\u{1F96A}", Middag: "\u2615", Toetje: "\u{1F36E}", Taart: "\u{1F382}", Borrel: "\u{1F942}" };
function ExtraToevoegenModal({ datum, recipes, inventory = [], beginTab = "recept", geplandOp = null, alOpDezeDag = [], onKies, onClose }) {
  const [tab, setTab] = useState(beginTab);
  const [label, setLabel] = useState("Taart");
  const [eigenLabel, setEigenLabel] = useState("");
  const [zoek, setZoek] = useState("");
  const [gekozenRecept, setGekozenRecept] = useState(null);
  const [personen, setPersonen] = useState("");
  const gevonden = recipes.filter((r) => !zoek || r.name.toLowerCase().includes(zoek.toLowerCase())).slice(0, 25);
  const echteLabel = label === "Anders" ? eigenLabel.trim() || "Extra" : label;
  const kliekjes = kliekjesInVoorraad(inventory, recipes).filter((l) => !alOpDezeDag.includes(l.item.id));
  const datumObj = parseDateKey(datum);
  return /* @__PURE__ */ jsxs(Modal, { title: tab === "vriezer" ? "Iets erbij uit de vriezer" : "Iets extra's toevoegen", onClose, children: [
    /* @__PURE__ */ jsxs("div", { style: { ...TYPE.label, color: C.inkSoft, margin: "-4px 0 10px" }, children: [
      DAG_LANG[datumObj.getDay()],
      " ",
      datumObj.getDate(),
      " ",
      MAAND_LANG[datumObj.getMonth()]
    ] }),
    /* @__PURE__ */ jsx("div", { role: "tablist", style: { display: "flex", background: C.ceramic, borderRadius: 10, padding: 3, marginBottom: 14 }, children: [["recept", "Een recept"], ["vriezer", "\u{1F371} Uit de vriezer"]].map(([sleutel, tekst]) => /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": tab === sleutel,
        onClick: () => setTab(sleutel),
        style: {
          flex: 1,
          minHeight: 40,
          borderRadius: 8,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          fontSize: 13,
          border: tab === sleutel ? `1px solid ${C.ceramicDark}` : "1px solid transparent",
          background: tab === sleutel ? C.cardBg : "transparent",
          color: tab === sleutel ? C.ink : C.inkSoft,
          fontWeight: tab === sleutel ? 600 : 400
        },
        children: tekst
      },
      sleutel
    )) }),
    tab === "vriezer" ? /* @__PURE__ */ jsx(Fragment, { children: kliekjes.length === 0 ? /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.inkSoft, lineHeight: 1.5 }, children: [
      "Er ligt geen kliekje in je voorraad",
      alOpDezeDag.length ? " dat nog niet op deze dag staat" : "",
      "."
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C.inkSoft, margin: "0 0 9px" }, children: "Wat het eerst over datum gaat, staat bovenaan." }),
      /* @__PURE__ */ jsx("div", { style: { maxHeight: "48vh", overflowY: "auto" }, children: kliekjes.map(({ item, recipe, daysLeft }) => {
        const elders = geplandOp ? geplandOp(item.id).filter((r) => r.sleutel !== datum) : [];
        const bakjes = item.containers || [];
        const porties = Number(item.current) || 0;
        return /* @__PURE__ */ jsxs(
          "button",
          {
            type: "button",
            onClick: () => onKies({ date: datum, recipeId: recipe.id, label: "Kliekje", kliekje: true, leftoverItemId: item.id }),
            style: {
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              textAlign: "left",
              background: C.cardBg,
              border: `1px solid ${C.ceramicDark}`,
              borderRadius: 12,
              padding: "8px 10px",
              marginBottom: 7,
              minHeight: 52,
              cursor: "pointer",
              fontFamily: FONT_BODY
            },
            children: [
              /* @__PURE__ */ jsx("span", { style: { width: 32, height: 32, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }, children: recipe.emoji || "\u{1F37D}\uFE0F" }),
              /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, color: C.ink, fontWeight: 500 }, children: recipe.name }),
                /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11, fontFamily: FONT_MONO, color: elders.length ? C.mustardDeep : C.inkSoft }, children: [
                  porties,
                  " ",
                  porties === 1 ? "portie" : "porties",
                  bakjes.length ? ` \xB7 bakje ${bakjesTekst(bakjes)}` : "",
                  elders.length ? ` \xB7 al gepland op ${avondenTekst(elders.map((r) => r.sleutel))}` : daysLeft == null ? "" : daysLeft <= 0 ? " \xB7 vandaag over datum" : ` \xB7 nog ${daysLeft} ${daysLeft === 1 ? "dag" : "dagen"}`
                ] })
              ] })
            ]
          },
          item.id
        );
      }) })
    ] }) }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 7 }, children: "Wat is het?" }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }, children: [...EXTRA_LABELS, "Anders"].map((l) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setLabel(l),
          style: {
            padding: "8px 12px",
            minHeight: 38,
            borderRadius: 20,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            fontSize: 13,
            background: label === l ? C.blue : C.cardBg,
            color: label === l ? "#fff" : C.ink,
            border: `1.5px solid ${label === l ? C.blue : C.borderTint}`
          },
          children: [
            EXTRA_ICONEN[l] ? EXTRA_ICONEN[l] + " " : "",
            l
          ]
        },
        l
      )) }),
      label === "Anders" && /* @__PURE__ */ jsx(Field, { label: "Wat is het?", children: /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: inputStyle,
          value: eigenLabel,
          onChange: (e) => setEigenLabel(e.target.value),
          placeholder: "Bijvoorbeeld: high tea"
        }
      ) }),
      !gekozenRecept ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 7px" }, children: "Welk recept?" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            style: { ...inputStyle, marginBottom: 10 },
            placeholder: "Zoek een recept\u2026",
            value: zoek,
            onChange: (e) => setZoek(e.target.value)
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { maxHeight: "40vh", overflowY: "auto" }, children: [
          gevonden.map((r) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                setGekozenRecept(r);
                setPersonen(String(r.servings || 4));
              },
              style: {
                display: "flex",
                alignItems: "center",
                gap: 9,
                width: "100%",
                textAlign: "left",
                background: C.cardBg,
                border: `1px solid ${C.ceramicDark}`,
                borderRadius: 12,
                padding: "9px 11px",
                marginBottom: 6,
                cursor: "pointer",
                fontFamily: FONT_BODY
              },
              children: [
                /* @__PURE__ */ jsx("span", { style: { fontSize: 18 }, children: r.emoji || "\u{1F37D}\uFE0F" }),
                /* @__PURE__ */ jsx("span", { style: { flex: 1, minWidth: 0, fontSize: 13.5, color: C.ink }, children: r.name })
              ]
            },
            r.id
          )),
          gevonden.length === 0 && /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.inkSoft }, children: "Geen recept gevonden." })
        ] })
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { style: {
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: C.noteBg,
          border: `1.5px solid ${C.mustard}`,
          borderRadius: 12,
          padding: "11px 13px",
          marginBottom: 12
        }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 22 }, children: gekozenRecept.emoji || "\u{1F37D}\uFE0F" }),
          /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft }, children: echteLabel }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink, fontWeight: 600 }, children: gekozenRecept.name })
          ] }),
          /* @__PURE__ */ jsx(GhostButton, { onClick: () => setGekozenRecept(null), children: "Anders" })
        ] }),
        /* @__PURE__ */ jsx(Field, { label: "Voor hoeveel personen?", children: /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            type: "number",
            style: inputStyle,
            value: personen,
            onChange: (e) => setPersonen(e.target.value)
          }
        ) }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "-4px 0 14px", lineHeight: 1.45 }, children: "Hiermee wordt de boodschappenlijst berekend. Een taart voor twaalf vraagt andere hoeveelheden dan een toetje voor vier." }),
        /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: () => onKies({
          date: datum,
          recipeId: gekozenRecept.id,
          label: echteLabel,
          servings: Number(personen) || gekozenRecept.servings || 4
        }), children: [
          /* @__PURE__ */ jsx(Plus, { size: 16 }),
          " Toevoegen"
        ] })
      ] })
    ] })
  ] });
}
function LogboekModal({ onClose }) {
  const regels = typeof window !== "undefined" && window.pollepelLog ? [...window.pollepelLog].reverse() : [];
  const [gekopieerd, setGekopieerd] = useState(false);
  const alsTekst = () => regels.map((r) => `[${r.soort}] ${new Date(r.tijd).toLocaleString("nl-NL", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" })} ${r.tekst}`).join("\n") || "geen meldingen";
  const deel = async () => {
    const tekst = `Pollepel foutlogboek
${(/* @__PURE__ */ new Date()).toLocaleString("nl-NL")}

${alsTekst()}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Pollepel foutlogboek", text: tekst });
        return;
      } catch (e) {
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(tekst);
      setGekopieerd(true);
      setTimeout(() => setGekopieerd(false), 2500);
    } catch (e) {
    }
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Foutlogboek", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0, lineHeight: 1.5 }, children: "Hier staan de laatste meldingen van de app. Werkt er iets niet, dan kun je dit delen \u2014 dan is meteen duidelijk wat er misging." }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { onClick: deel, children: [
        /* @__PURE__ */ jsx(Share2, { size: 15 }),
        " ",
        gekopieerd ? "Gekopieerd" : "Delen"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: () => {
        if (window.pollepelLog) window.pollepelLog.length = 0;
        try {
          localStorage.removeItem("pollepel-log");
        } catch (e) {
        }
        onClose();
      }, children: "Leegmaken" })
    ] }),
    regels.length === 0 ? /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.sage }, children: "Geen meldingen \u2014 er is niets misgegaan." }) : /* @__PURE__ */ jsx("div", { style: { maxHeight: "55vh", overflowY: "auto" }, children: regels.map((r, i) => /* @__PURE__ */ jsxs("div", { style: {
      background: r.soort === "error" ? C.warnBg : C.cardBg,
      border: `1px solid ${r.soort === "error" ? C.brick : C.borderTint}`,
      borderRadius: 10,
      padding: "8px 10px",
      marginBottom: 6
    }, children: [
      /* @__PURE__ */ jsxs("div", { style: { fontSize: 10, color: C.inkSoft, fontFamily: FONT_MONO, marginBottom: 2 }, children: [
        r.tijd.slice(11, 19),
        " \xB7 ",
        r.soort === "error" ? "fout" : "waarschuwing"
      ] }),
      /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C.ink, fontFamily: FONT_MONO, wordBreak: "break-word", lineHeight: 1.45 }, children: r.tekst })
    ] }, i)) })
  ] });
}
function ControleModal({ bevindingen, onHerstel, onClose }) {
  const kleur = { hoog: C.brick, midden: C.mustardDeep, laag: C.inkSoft };
  const label = { hoog: "Moet je bekijken", midden: "Let op", laag: "Ter info" };
  return /* @__PURE__ */ jsxs(Modal, { title: "Controle van je gegevens", onClose, children: [
    bevindingen.length === 0 ? /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: "20px 10px" }, children: [
      /* @__PURE__ */ jsx(CheckCircle2, { size: 30, color: C.sage }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13.5, color: C.ink, marginTop: 8 }, children: "Alles ziet er goed uit." })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0, lineHeight: 1.5 }, children: "Dit soort dingen doet de app niet vanzelf opvallen. Hier staan ze bij elkaar." }),
      bevindingen.map((b, i) => /* @__PURE__ */ jsxs("div", { style: {
        background: C.cardBg,
        border: `1.5px solid ${b.ernst === "hoog" ? C.brick : C.borderTint}`,
        borderRadius: 12,
        padding: "11px 13px",
        marginBottom: 8
      }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 10.5, color: kleur[b.ernst], fontWeight: 600, letterSpacing: "0.03em", marginBottom: 3 }, children: label[b.ernst] }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 13.5, color: C.ink, lineHeight: 1.4 }, children: b.tekst }),
        b.gevolg && /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C.inkSoft, marginTop: 3 }, children: b.gevolg }),
        b.herstel && /* @__PURE__ */ jsx("div", { style: { marginTop: 9 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: () => onHerstel(b), children: [
          /* @__PURE__ */ jsx(Check, { size: 14 }),
          " Rechtzetten"
        ] }) })
      ] }, i))
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ jsx(PrimaryButton, { full: true, onClick: onClose, children: "Sluiten" }) })
  ] });
}
const OORDELEN = [
  { w: 1, emoji: "\u{1F44D}", tekst: "Lekker" },
  { w: 0, emoji: "\u{1F44C}", tekst: "Prima" },
  { w: -1, emoji: "\u{1F44E}", tekst: "Niet meer" }
];
function OordeelKnoppen({ waarde = null, onKies }) {
  return /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6 }, children: OORDELEN.map((o) => {
    const aan = waarde === o.w;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        type: "button",
        "aria-pressed": aan,
        onClick: () => onKies(aan ? null : o.w),
        style: {
          flex: 1,
          minHeight: 44,
          borderRadius: 12,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          fontSize: 13,
          fontWeight: aan ? 600 : 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          background: aan ? o.w === -1 ? C.warnBg : C.successBg : "transparent",
          border: `1px solid ${aan ? o.w === -1 ? C.brick : C.sage : C.ceramicDark}`,
          color: aan ? o.w === -1 ? C.brick : C.sage : C.ink
        },
        children: [
          /* @__PURE__ */ jsx("span", { "aria-hidden": "true", children: o.emoji }),
          o.tekst
        ]
      },
      o.w
    );
  }) });
}
function VanavondStrook({ entry, recipe, readiness, cookNaam, alGekookt, inventory = [], extraKliekjes = [], onOpenKliekjes = null, onOpen, onVerrasMe, onNaarWeekmenu, onKliekjeVraag, onFoto = null, onOordeel = null }) {
  const basis = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    textAlign: "left",
    borderRadius: 12,
    padding: "12px 14px",
    marginBottom: 12,
    cursor: "pointer",
    fontFamily: FONT_BODY,
    border: `1px solid ${C.ceramicDark}`,
    background: C.cardBg
  };
  if (entry && entry.offNight) {
    return /* @__PURE__ */ jsxs("div", { style: { ...basis, cursor: "default" }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 24, flexShrink: 0 }, children: "\u{1F355}" }),
      /* @__PURE__ */ jsxs("span", { children: [
        /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, textTransform: "uppercase", letterSpacing: "0.04em" }, children: "Vanavond" }),
        /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink, fontWeight: 600 }, children: "Niemand kookt" })
      ] })
    ] });
  }
  if (!recipe) {
    return /* @__PURE__ */ jsxs("div", { style: { ...basis, cursor: "default", flexWrap: "wrap" }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 24, flexShrink: 0 }, children: "\u{1F914}" }),
      /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 120 }, children: [
        /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, textTransform: "uppercase", letterSpacing: "0.04em" }, children: "Vanavond" }),
        /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink, fontWeight: 600 }, children: "Nog niets gepland" })
      ] }),
      /* @__PURE__ */ jsxs("span", { style: { display: "flex", gap: 6 }, children: [
        /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", compact: true, onClick: onVerrasMe, children: [
          /* @__PURE__ */ jsx(Shuffle, { size: 14 }),
          " Verras me"
        ] }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: onNaarWeekmenu, children: "Plannen" })
      ] })
    ] });
  }
  const mist = readiness ? readiness.missing.length : 0;
  const restje = entry && entry.leftoverItemId ? (inventory || []).find((i) => i.id === entry.leftoverItemId) || "weg" : null;
  const alleKliekjes = restje && restje !== "weg" ? [restje, ...extraKliekjes.map((k) => k.item)] : [];
  const plekken = [...new Set(alleKliekjes.map(kliekjePlek))];
  const plekTekst = plekken.length === 1 ? plekken[0] : "vriezer en koelkast";
  const eersteBakjes = alleKliekjes.map((i) => (i.containers || [])[0]).filter((n) => n != null);
  const kliekjeRegel = !restje ? null : restje === "weg" ? { tekst: "kliekje staat niet meer in je voorraad", kleur: C.brick } : alleKliekjes.length > 1 ? {
    tekst: `uit de ${plekTekst} \xB7 ` + (eersteBakjes.length === alleKliekjes.length ? `bakje ${bakjesTekst(eersteBakjes)}` : `${alleKliekjes.length} kliekjes`),
    kleur: C.sage
  } : {
    tekst: `uit de ${kliekjePlek(restje)} \xB7 ${netteHoeveelheid(Number(restje.current || 0), restje.unit)} ${Number(restje.current) === 1 ? "portie" : "porties"}`,
    kleur: C.sage
  };
  const losseKliekjes = extraKliekjes.length && (!kliekjeRegel || alGekookt) && onOpenKliekjes ? /* @__PURE__ */ jsxs("button", { type: "button", onClick: onOpenKliekjes, style: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    textAlign: "left",
    background: C.noteBg,
    border: "none",
    borderRadius: 12,
    padding: "10px 12px",
    minHeight: 44,
    margin: "-4px 0 12px",
    cursor: "pointer",
    fontFamily: FONT_BODY
  }, children: [
    /* @__PURE__ */ jsx("span", { style: { fontSize: 18, flexShrink: 0 }, children: "\u{1F371}" }),
    /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0, fontSize: 13, color: C.ink, lineHeight: 1.35 }, children: [
      "Erbij: ",
      extraKliekjes.map((k) => k.recipe.name).join(" en "),
      /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: [
        "uit de ",
        [...new Set(extraKliekjes.map((k) => kliekjePlek(k.item)))].join(" en "),
        extraKliekjes.every((k) => (k.item.containers || []).length) ? ` \xB7 bakje ${bakjesTekst(extraKliekjes.map((k) => k.item.containers[0]))}` : ""
      ] })
    ] }),
    /* @__PURE__ */ jsx("span", { style: { fontSize: 13, fontWeight: 600, color: C.blue, flexShrink: 0 }, children: "Opeten" }),
    /* @__PURE__ */ jsx(ChevronRight, { size: 16, color: C.blue, style: { flexShrink: 0 } })
  ] }) : null;
  if (alGekookt) {
    const kliekjeNogVragen = onKliekjeVraag && entry && entry.cookedAt && !entry.producedLeftoverId;
    const bewaard = entry && entry.producedLeftoverId && entry.producedLeftoverId !== "geen" ? (inventory || []).find((i) => i.id === entry.producedLeftoverId) : null;
    return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 20, paddingBottom: 18, borderBottom: `1px solid ${C.ceramicDark}` }, children: [
      /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, marginBottom: 7 }, children: "Vanavond" }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onOpen(recipe.id),
          style: { background: "none", border: "none", padding: 0, width: "100%", textAlign: "left", cursor: "pointer", fontFamily: FONT_BODY },
          children: /* @__PURE__ */ jsx("span", { style: { ...TYPE.scherm, display: "block", color: C.ink }, children: recipe.name })
        }
      ),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 11 }, children: [
        /* @__PURE__ */ jsxs("span", { style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          fontSize: 11.5,
          color: C.sage,
          background: C.successBg,
          borderRadius: 20,
          padding: "4px 11px"
        }, children: [
          /* @__PURE__ */ jsx(Check, { size: 12 }),
          entry && entry.eatenAt ? "Opgegeten \u2014 eet smakelijk" : bewaard ? `Gekookt \xB7 ${bewaard.current} ${Number(bewaard.current) === 1 ? "portie" : "porties"} bewaard` : "Gekookt \u2014 eet smakelijk"
        ] }),
        cookNaam && !(entry && entry.eatenAt) && /* @__PURE__ */ jsxs("span", { style: { fontSize: 11.5, color: C.inkSoft }, children: [
          cookNaam,
          " kookte"
        ] })
      ] }),
      !kliekjeNogVragen && onOordeel && (recipe.oordeel === null || recipe.oordeel === void 0) && /* @__PURE__ */ jsxs("div", { style: { marginTop: 13, paddingTop: 12, borderTop: `1px solid ${C.ceramicDark}` }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.ink, marginBottom: 8 }, children: "Hoe was het?" }),
        /* @__PURE__ */ jsx(OordeelKnoppen, { waarde: null, onKies: (w) => onOordeel(recipe.id, w) })
      ] }),
      !kliekjeNogVragen && !(onOordeel && (recipe.oordeel === null || recipe.oordeel === void 0)) && onFoto && !recipe.photoUrl && !recipe.photoPath && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 13, paddingTop: 12, borderTop: `1px solid ${C.ceramicDark}` }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink }, children: "Een foto van hoe het werd?" }),
        /* @__PURE__ */ jsx("button", { onClick: onFoto, style: { background: "none", border: "none", padding: "6px 0", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: C.blue }, children: "Foto maken \u2192" })
      ] }),
      losseKliekjes && /* @__PURE__ */ jsx("div", { style: { marginTop: 16 }, children: losseKliekjes }),
      kliekjeNogVragen && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 13, paddingTop: 12, borderTop: `1px solid ${C.ceramicDark}` }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink }, children: "Is er iets over?" }),
        /* @__PURE__ */ jsx("button", { onClick: onKliekjeVraag, style: { background: "none", border: "none", padding: "6px 0", cursor: "pointer", fontFamily: FONT_BODY, fontSize: 13, fontWeight: 600, color: C.blue }, children: "Bewaren \u2192" })
      ] })
    ] });
  }
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("button", { onClick: () => onOpen(recipe.id), style: { ...basis, borderColor: C.mustard }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 26, flexShrink: 0 }, children: recipe.emoji || "\u{1F37D}\uFE0F" }),
      /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, textTransform: "uppercase", letterSpacing: "0.04em" }, children: "Vanavond" }),
        /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 15, color: C.ink, fontWeight: 600, lineHeight: 1.25 }, children: [
          kliekjeRegel ? "\u{1F371} " : "",
          recipe.name
        ] }),
        kliekjeRegel && alleKliekjes.length > 1 && extraKliekjes.map((k) => /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 13, color: C.ink, lineHeight: 1.3, marginTop: 1 }, children: [
          "+ ",
          k.recipe.name
        ] }, k.item.id)),
        /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 12, color: kliekjeRegel ? kliekjeRegel.kleur : mist ? C.brick : C.sage, marginTop: 2 }, children: [
          kliekjeRegel ? "" : cookNaam ? `${cookNaam} kookt \xB7 ` : "",
          kliekjeRegel ? kliekjeRegel.tekst : mist === 0 ? "alles in huis" : `nog ${mist} ${mist === 1 ? "ingredi\xEBnt" : "ingredi\xEBnten"} nodig`
        ] })
      ] }),
      /* @__PURE__ */ jsx(ChevronRight, { size: 18, color: C.inkSoft, style: { flexShrink: 0 } })
    ] }),
    losseKliekjes
  ] });
}
function KookMelding({ sessies, currentUserName, onOpen }) {
  const vanAnderen = (sessies || []).filter((s) => (s.cookName || "") !== currentUserName);
  if (!vanAnderen.length) return null;
  return /* @__PURE__ */ jsx("div", { style: { marginBottom: 12 }, children: vanAnderen.map((s) => {
    const klaar = s.readyAt ? new Date(s.readyAt) : null;
    const nog = klaar ? Math.round((klaar - Date.now()) / 6e4) : null;
    return /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => s.recipeId && onOpen && onOpen(s.recipeId),
        style: {
          display: "flex",
          alignItems: "center",
          gap: 10,
          width: "100%",
          textAlign: "left",
          background: C.noteBg,
          border: "none",
          borderRadius: 12,
          padding: "11px 13px",
          cursor: s.recipeId ? "pointer" : "default",
          marginBottom: 8,
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 22, flexShrink: 0 }, children: s.emoji || "\u{1F373}" }),
          /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
            /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 14, color: C.ink, fontWeight: 600 }, children: [
              s.cookName || "Iemand",
              " is begonnen aan ",
              s.recipeName
            ] }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 12, color: C.inkSoft, marginTop: 1 }, children: klaar ? nog > 0 ? `Klaar rond ${klaar.toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" })} \u2014 nog ${nog} min` : "Zou nu klaar moeten zijn" : "Aan het koken" })
          ] })
        ]
      },
      s.id
    );
  }) });
}
function WelcomeTour({ onFinish }) {
  const [step, setStep] = useState(0);
  const LOOP = [
    // color is de vulling van de cirkel, ink de labeltekst eronder. Voor salie,
    // blauw en steenrood is dat dezelfde kleur; mosterd is als tekst te licht
    // (2,16:1 op een kaart) en gebruikt daarom de diepe variant.
    { emoji: "\u{1F4E6}", label: "Voorraad", color: C.sage, ink: C.sage, text: "Je legt vast wat er in huis hoort te zijn." },
    { emoji: "\u{1F5D3}\uFE0F", label: "Weekmenu", color: C.blue, ink: C.blue, text: "Je plant welke avonden je wat eet." },
    { emoji: "\u{1F6D2}", label: "Boodschappen", color: C.mustard, ink: C.mustardDeep, text: "De lijst vult zichzelf met wat je mist. Afvinken in de winkel zet het meteen in je voorraad." },
    { emoji: "\u{1F525}", label: "Koken", color: C.brick, ink: C.brick, text: "Na het koken gaat het van je voorraad af." },
    // Sinds v103 in de kringloop: voor veel huishoudens is dit de helft van
    // hoe ze de app gebruiken, en zonder deze stap snap je de bakjesnummers
    // en de kliekjes in het weekmenu niet.
    { emoji: "\u{1F371}", label: "Kliekjes", color: C.blueSoft, ink: C.blueSoft, text: "Wat over is gaat in een genummerd bakje de vriezer in. Op een drukke avond stelt het weekmenu dat bakje voor." }
  ];
  const steps = [
    {
      title: "Welkom bij Pollepel",
      body: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("p", { style: { fontSize: 15, color: C.ink, lineHeight: 1.6, margin: "0 0 14px" }, children: "Pollepel is geen verzameling lijstjes, maar \xE9\xE9n kringloop. Elke stap voedt de volgende." }),
        /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: LOOP.map((s, i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "flex-start", gap: 10 }, children: [
          /* @__PURE__ */ jsx("div", { style: {
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: s.color,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            flexShrink: 0
          }, children: s.emoji }),
          /* @__PURE__ */ jsxs("div", { style: { paddingTop: 2 }, children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 14, fontWeight: 600, color: s.ink }, children: s.label }),
            /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, lineHeight: 1.45 }, children: s.text })
          ] }),
          i < LOOP.length - 1 && null
        ] }, s.label)) }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, margin: "14px 0 0", lineHeight: 1.5 }, children: "En dan begint hij opnieuw: wat opraakt staat vanzelf weer op je boodschappenlijst." })
      ] })
    },
    {
      title: "Je eerste avond",
      body: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("p", { style: { fontSize: 15, color: C.ink, lineHeight: 1.6, margin: "0 0 14px" }, children: "Drie dingen, en de kringloop draait. Reken op een half uur." }),
        [
          ["Vijf recepten die je \xE9cht vaak maakt", "Niet je mooiste, je meest gemaakte. Typen mag, of laat Pollepel ze overnemen van een foto of een link."],
          ["Je voorraadkast, nog niet je koelkast", "Begin met wat er altijd hoort te staan: pasta, rijst, olie, blik tomaat."],
          ["Plan drie avonden, geen zeven", "Een half menu dat je volhoudt werkt beter dan een vol menu dat je woensdag loslaat."]
        ].map(([kop, uitleg], i) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 11, marginBottom: 12 }, children: [
          /* @__PURE__ */ jsx("div", { style: {
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: C.blueBtn,
            color: C.blueBtnInk,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: FONT_MONO,
            fontSize: 12
          }, children: i + 1 }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 14, fontWeight: 600, color: C.ink }, children: kop }),
            /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, lineHeight: 1.45 }, children: uitleg })
          ] })
        ] }, i))
      ] })
    },
    {
      title: "Twee dingen die het verschil maken",
      body: /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("div", { style: { background: C.paper, borderRadius: 12, padding: "12px 14px", marginBottom: 10 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 14, fontWeight: 600, color: C.ink, marginBottom: 4 }, children: "Zet een minimum per product" }),
          /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, lineHeight: 1.5 }, children: "Dit is de belangrijkste instelling in de app. Zak je eronder, dan komt het vanzelf op je boodschappenlijst. Zonder minimum blijft de lijst leeg." })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { background: C.paper, borderRadius: 12, padding: "12px 14px", marginBottom: 14 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 14, fontWeight: 600, color: C.ink, marginBottom: 4 }, children: "Tik na het eten op \u201CIk heb dit gekookt\u201D" }),
          /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, lineHeight: 1.5 }, children: "Dit sluit de kringloop. Sla je het over, dan loopt je voorraad achter en klopt je lijst niet meer." })
        ] }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.ink, margin: "0 0 10px", lineHeight: 1.5 }, children: "De rest vraagt Pollepel je op het moment zelf: of er iets over is, hoe het smaakte, wanneer je een bakje uit de vriezer haalt. Daar hoef je nu niets voor te onthouden." }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, margin: 0, lineHeight: 1.5 }, children: "Pollepel werkt pas echt als je hem samen gebruikt. Stuur je huisgenoot een uitnodiging via Instellingen \u2014 \xE9\xE9n tik, en jullie delen hetzelfde kookboek, dezelfde voorraad en dezelfde boodschappenlijst." })
      ] })
    }
  ];
  const isLast = step === steps.length - 1;
  return /* @__PURE__ */ jsx("div", { style: {
    position: "fixed",
    inset: 0,
    zIndex: 200,
    background: "rgba(28,29,27,0.55)",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center"
  }, children: /* @__PURE__ */ jsxs("div", { style: {
    background: C.cardBg,
    width: "100%",
    maxWidth: 460,
    borderRadius: "22px 22px 0 0",
    padding: "22px 20px 18px",
    maxHeight: "88vh",
    overflowY: "auto"
  }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 22 }, children: "\u{1F944}" }),
      /* @__PURE__ */ jsx("h2", { style: { fontFamily: FONT_DISPLAY, fontSize: 20, margin: 0, color: C.ink }, children: steps[step].title })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: steps[step].body }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 5, justifyContent: "center", margin: "18px 0 14px" }, children: steps.map((_, i) => /* @__PURE__ */ jsx("div", { style: {
      width: i === step ? 20 : 7,
      height: 7,
      borderRadius: 4,
      background: i === step ? C.mustard : C.ceramic,
      transition: "width .2s"
    } }, i)) }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      step > 0 && /* @__PURE__ */ jsx(GhostButton, { onClick: () => setStep(step - 1), children: "Terug" }),
      /* @__PURE__ */ jsx(PrimaryButton, { full: true, onClick: () => isLast ? onFinish() : setStep(step + 1), children: isLast ? "Aan de slag" : "Verder" })
    ] }),
    !isLast && /* @__PURE__ */ jsx(
      "button",
      {
        onClick: onFinish,
        style: {
          display: "block",
          margin: "10px auto 0",
          background: "none",
          border: "none",
          color: C.inkSoft,
          fontSize: 13,
          cursor: "pointer",
          fontFamily: FONT_BODY
        },
        children: "Overslaan"
      }
    )
  ] }) });
}
function AppInner({ household = null, members = [], onLogout = null, onRenameHousehold = null } = {}) {
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState(null);
  const [cookingSessions, setCookingSessions] = useState([]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [koppelVoor, setKoppelVoor] = useState(null);
  const [leftoverContext, setLeftoverContext] = useState(null);
  const [cookDayContext, setCookDayContext] = useState(null);
  const [autoStartKoken, setAutoStartKoken] = useState(false);
  const [kliekjeVraagDag, setKliekjeVraagDag] = useState(null);
  const [controleOpen, setControleOpen] = useState(false);
  const [logboekOpen, setLogboekOpen] = useState(false);
  const [extras, setExtras] = useState([]);
  const [extraVoorDag, setExtraVoorDag] = useState(null);
  const [avondKliekjesDag, setAvondKliekjesDag] = useState(null);
  const [periodIndex, setPeriodIndex] = useState(0);
  const [bookView, setBookView] = useState("alles");
  const [currentUserName, setCurrentUserName] = useState("");
  const savingRef = React.useRef(false);
  const [isOffline, setIsOffline] = useState(typeof navigator !== "undefined" ? !navigator.onLine : false);
  useEffect(() => {
    const goOffline = () => setIsOffline(true);
    const goOnline = () => setIsOffline(false);
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);
  const [saving, setSaving] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [shoppingList, setShoppingList] = useState([]);
  const [weekmenu, setWeekmenu] = useState({});
  const [cooks, setCooks] = useState([]);
  const [preferences, setPreferences] = useState({ darkMode: false, categoryOrder: null, diets: [], dislikes: [], premium: { photoInventory: true, photoListImport: true, predictiveDepletion: true, householdRSVP: true, sousChef: true } });
  const [cookLog, setCookLog] = useState([]);
  const [consumptionLog, setConsumptionLog] = useState([]);
  const [rsvp, setRsvp] = useState({});
  const [tab, setTab] = useState(() => {
    if (typeof window !== "undefined" && window.location.hash === "#boodschappen") return "boodschappen";
    return "kookboek";
  });
  const [query, setQuery] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const [bookMode, setBookMode] = useState("mine");
  const [communityRecipes, setCommunityRecipes] = useState([]);
  const hasCommunityBackend = typeof window !== "undefined" && !!window.communityStore;
  const hasDataAPI = typeof window !== "undefined" && !!window.dataAPI;
  const [maxCookTime, setMaxCookTime] = useState(null);
  const [openRecipeId, setOpenRecipeId] = useState(null);
  const [doublePortionDefault, setDoublePortionDefault] = useState(false);
  const openRecipeVanuit = (id, { dag = null, leftoverId = null, dubbel = false, naarKookboek = false, startKoken = false } = {}) => {
    setOpenRecipeId(id);
    setCookDayContext(id ? dag : null);
    setLeftoverContext(id ? leftoverId : null);
    setDoublePortionDefault(!!dubbel);
    setAutoStartKoken(id ? !!startKoken : false);
    if (naarKookboek) setTab("kookboek");
  };
  const [editingRecipe, setEditingRecipe] = useState(null);
  const [agvOpen, setAgvOpen] = useState(false);
  const [ideeenStart, setIdeeenStart] = useState(null);
  const [planDag, setPlanDag] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [scanOpen, setScanOpen] = useState(false);
  const [pickerDay, setPickerDay] = useState(null);
  const [cookDay, setCookDay] = useState(null);
  const [attendeesDay, setAttendeesDay] = useState(null);
  const [aiWeekOpen, setAiWeekOpen] = useState(false);
  const [aiWeekGenerating, setAiWeekGenerating] = useState(false);
  const [aiWeekProgress, setAiWeekProgress] = useState("");
  const [aiWeekError, setAiWeekError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [printCardOpen, setPrintCardOpen] = useState(false);
  const [tabletModeOpen, setTabletModeOpen] = useState(false);
  const [shelfPhotoOpen, setShelfPhotoOpen] = useState(false);
  const [shelfScanning, setShelfScanning] = useState(false);
  const [shelfScanError, setShelfScanError] = useState("");
  const [shelfScanResults, setShelfScanResults] = useState([]);
  const [listPhotoOpen, setListPhotoOpen] = useState(false);
  const [listScanning, setListScanning] = useState(false);
  const [listScanError, setListScanError] = useState("");
  const [listScanResults, setListScanResults] = useState([]);
  const [listScanSource, setListScanSource] = useState("");
  const [listAfvinkVraag, setListAfvinkVraag] = useState(null);
  useEffect(() => {
    (async () => {
      let r, i, s, w, c, p, log, cLog;
      if (hasDataAPI) {
        [r, i, s, w, c, p, log, cLog] = await Promise.all([
          window.dataAPI.recipes.list(),
          window.dataAPI.inventory.list(),
          window.dataAPI.shopping.list(),
          window.dataAPI.weekmenu.list(),
          window.dataAPI.cooks.list(),
          window.dataAPI.preferences.get(),
          window.dataAPI.cookLog.list(),
          window.dataAPI.consumptionLog.list()
        ]);
        if (!r.length) r = seedRecipes();
      } else {
        [r, i, s, w, c, p, log, cLog] = await Promise.all([
          loadKey("recipes", seedRecipes),
          loadKey("inventory", seedInventory),
          loadKey("shoppingList", () => []),
          loadKey("weekmenu", () => ({})),
          loadKey("cooks", () => []),
          loadKey("preferences", () => ({ darkMode: false, categoryOrder: null, diets: [], dislikes: [], premium: { photoInventory: true, photoListImport: true, predictiveDepletion: true, householdRSVP: true, sousChef: true } })),
          loadKey("cookLog", () => []),
          loadKey("consumptionLog", () => [])
        ]);
      }
      applyTheme(!!p.darkMode);
      setPreferences(p);
      setCookLog(log);
      setConsumptionLog(cLog);
      setRecipes(r);
      setInventory(i);
      setShoppingList(s);
      setWeekmenu(w);
      setCooks(c);
      setLoading(false);
      kookverslag(`App gestart (${navigator.standalone ? "beginscherm" : "browser"})`);
      if (hasDataAPI && window.dataAPI.cooking) {
        try {
          setCookingSessions(await window.dataAPI.cooking.active());
        } catch (e) {
        }
      }
      if (hasDataAPI && window.dataAPI.extras) {
        try {
          setExtras(await window.dataAPI.extras.list());
        } catch (e) {
        }
      }
      try {
        const params = new URLSearchParams(window.location.search);
        const receptId = params.get("recept");
        if (receptId) {
          openRecipeVanuit(receptId, { naarKookboek: true });
          window.history.replaceState({}, "", window.location.pathname);
        }
      } catch (e) {
      }
      if (hasDataAPI && window.dataAPI.weekmenu.opruimen) {
        const grens = /* @__PURE__ */ new Date();
        grens.setMonth(grens.getMonth() - 6);
        window.dataAPI.weekmenu.opruimen(dateKey(grens)).catch(() => {
        });
      }
      if (window.householdAPI && window.householdAPI.getCurrentUserEmail) {
        try {
          const email = await window.householdAPI.getCurrentUserEmail();
          const lid = (members || []).find((m) => m.email === email);
          setCurrentUserName(lid && (lid.displayName || lid.email) || (email || "").split("@")[0] || "Iemand");
        } catch (e) {
          setCurrentUserName("Iemand");
        }
      }
    })();
  }, []);
  const laatsteRefresh = React.useRef(0);
  const refreshShared = useCallback(async (sleutels) => {
    if (!hasDataAPI) return;
    if (savingRef.current) {
      setTimeout(() => refreshShared(sleutels), 600);
      return;
    }
    const nu = Date.now();
    if (!sleutels && nu - laatsteRefresh.current < 3e3) return;
    laatsteRefresh.current = nu;
    const wil = (k) => !sleutels || sleutels.includes(k);
    try {
      const [i, s, w, r, k, x] = await Promise.all([
        wil("inventory") ? window.dataAPI.inventory.list() : null,
        wil("shoppingList") ? window.dataAPI.shopping.list() : null,
        wil("weekmenu") ? window.dataAPI.weekmenu.list() : null,
        wil("recipes") ? window.dataAPI.recipes.list() : null,
        wil("cooking") && window.dataAPI.cooking ? window.dataAPI.cooking.active() : null,
        wil("extras") && window.dataAPI.extras ? window.dataAPI.extras.list() : null
      ]);
      if (i) setInventory(i);
      if (s) setShoppingList(s);
      if (w) setWeekmenu(w);
      if (r && r.length) setRecipes(r);
      if (k) setCookingSessions(k);
      if (x) setExtras(x);
    } catch (e) {
      console.error("Verversen van gedeelde gegevens mislukt:", e);
    }
  }, [hasDataAPI]);
  useEffect(() => {
    if (!hasDataAPI || !window.dataAPI.realtime) return;
    let timer = null;
    const wachtrij = /* @__PURE__ */ new Set();
    const opWijziging = (sleutel) => {
      wachtrij.add(sleutel);
      clearTimeout(timer);
      timer = setTimeout(() => {
        const sleutels = [...wachtrij];
        wachtrij.clear();
        refreshShared(sleutels);
      }, 400);
    };
    const stop = window.dataAPI.realtime.subscribe(opWijziging);
    return () => {
      clearTimeout(timer);
      if (typeof stop === "function") stop();
    };
  }, [hasDataAPI, refreshShared]);
  useEffect(() => {
    const opTerug = () => {
      if (document.visibilityState === "visible") refreshShared();
    };
    document.addEventListener("visibilitychange", opTerug);
    window.addEventListener("focus", opTerug);
    return () => {
      document.removeEventListener("visibilitychange", opTerug);
      window.removeEventListener("focus", opTerug);
    };
  }, [refreshShared]);
  const persist = useCallback(async (key, value, setter, vorigeWaarde) => {
    let terugrolWaarde = vorigeWaarde;
    setter((huidig) => {
      if (terugrolWaarde === void 0) terugrolWaarde = huidig;
      return value;
    });
    setSaving(true);
    savingRef.current = true;
    try {
      if (hasDataAPI) {
        await syncToDataAPI(key, value);
      } else {
        await saveKey(key, value);
      }
      setSaveError((vorige) => vorige && vorige.key === key ? null : vorige);
    } catch (e) {
      console.error(`Opslaan van "${key}" mislukt:`, e);
      if (terugrolWaarde !== void 0) setter(terugrolWaarde);
      setSaveError({
        key,
        // Opnieuw proberen doet precies dezelfde handeling nog een keer.
        opnieuw: () => persist(key, value, setter, terugrolWaarde)
      });
    }
    setSaving(false);
    savingRef.current = false;
  }, [hasDataAPI, inventory, shoppingList, cooks, cookLog, consumptionLog, preferences, recipes, weekmenu]);
  const syncToDataAPI = async (key, value) => {
    if (key === "inventory") {
      const prev = inventory;
      const prevIds = new Set(prev.map((i) => i.id));
      const nextIds = new Set(value.map((i) => i.id));
      await Promise.all(prev.filter((i) => !nextIds.has(i.id)).map((i) => window.dataAPI.inventory.remove(i.id)));
      const verstuurd = [];
      for (const item of value) {
        const before = prev.find((i) => i.id === item.id);
        if (!before) {
          const newId = await window.dataAPI.inventory.create(item);
          item.id = newId;
          verstuurd.push(`+${item.name}`);
        } else if (JSON.stringify(before) !== JSON.stringify(item)) {
          await window.dataAPI.inventory.update(item.id, item);
          verstuurd.push(`${item.name} ${before.current}\u2192${item.current}`);
        }
      }
      if (verstuurd.length) kookverslag(`Voorraad opgeslagen: ${verstuurd.join("; ")}`.slice(0, 400));
      return;
    }
    if (key === "shoppingList") {
      const prev = shoppingList;
      const prevIds = new Set(prev.map((s) => s.id));
      const nextIds = new Set(value.map((s) => s.id));
      await Promise.all(prev.filter((s) => !nextIds.has(s.id)).map((s) => window.dataAPI.shopping.remove(s.id)));
      for (const item of value) {
        const before = prev.find((s) => s.id === item.id);
        if (!before) {
          const newId = await window.dataAPI.shopping.create(item);
          item.id = newId;
        } else if (JSON.stringify(before) !== JSON.stringify(item)) {
          await window.dataAPI.shopping.patch(item.id, {
            name: item.name,
            amount: item.amount,
            unit: item.unit,
            category: item.category,
            checked: !!item.checked,
            auto: !!item.auto,
            booked_amount: item.bookedAmount == null ? null : item.bookedAmount,
            booked_unit: item.bookedUnit || null,
            booked_item_id: item.bookedItemId || null,
            booked_by: item.bookedBy || null,
            booked_review: !!item.bookedReview
          });
        }
      }
      return;
    }
    if (key === "cooks") {
      const toAdd = value.filter((c) => !cooks.includes(c));
      const toRemove = cooks.filter((c) => !value.includes(c));
      await Promise.all([...toAdd.map((c) => window.dataAPI.cooks.add(c)), ...toRemove.map((c) => window.dataAPI.cooks.remove(c))]);
      return;
    }
    if (key === "cookLog") {
      if (value.length < cookLog.length && window.dataAPI.cookLog.remove) {
        const nieuweIds = new Set(value.map((e) => e.id));
        const weg = cookLog.filter((e) => !nieuweIds.has(e.id));
        for (const e of weg) await window.dataAPI.cookLog.remove(e);
      }
      if (value.length && !cookLog.some((e) => e.id === value[0].id)) {
        await window.dataAPI.cookLog.add(value[0]);
      }
      return;
    }
    if (key === "consumptionLog") {
      const oud = new Set(consumptionLog);
      const nieuw = value.filter((e) => !oud.has(e));
      kookverslag(`Verbruik opslaan: ${nieuw.length} nieuw (lijst ${consumptionLog.length} \u2192 ${value.length})`);
      if (nieuw.length) await window.dataAPI.consumptionLog.addMany(nieuw);
      if (nieuw.length) kookverslag(`Verbruik opgeslagen: ${nieuw.length}`);
      return;
    }
    if (key === "preferences") {
      await window.dataAPI.preferences.update(value);
      return;
    }
    if (key === "weekmenu" || key === "weekmenuTemplate") {
      const table = key === "weekmenu" ? "weekmenu_days" : "weekmenu_template_days";
      if (key === "weekmenuTemplate") {
        await window.dataAPI.weekmenu.replaceAll(value, table);
        return;
      }
      const vorige = weekmenu || {};
      const nieuw = value || {};
      const alleDagen = /* @__PURE__ */ new Set([...Object.keys(vorige), ...Object.keys(nieuw)]);
      for (const dag of alleDagen) {
        const was = leesDag(vorige, dag);
        const wordt = leesDag(nieuw, dag);
        const hadInhoud = dagHeeftInhoud(was);
        const heeftInhoud = dagHeeftInhoud(wordt);
        if (!heeftInhoud) {
          if (hadInhoud) await window.dataAPI.weekmenu.clearDay(dag, table);
          continue;
        }
        if (!hadInhoud || JSON.stringify(was) !== JSON.stringify(wordt)) {
          await window.dataAPI.weekmenu.setDay(dag, wordt, table);
        }
      }
      return;
    }
  };
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4200);
  };
  const AI_PADEN = [
    "https://ucevkzircawpapsrywfv.supabase.co/functions/v1/ask-claude",
    "/api/ask-claude",
    "/.netlify/functions/ask-claude"
  ];
  const aiPadRef = React.useRef(0);
  const aiFetch = async (opties) => {
    let laatste;
    for (let poging = 0; poging < AI_PADEN.length; poging++) {
      const index = (aiPadRef.current + poging) % AI_PADEN.length;
      const antwoord = await fetch(AI_PADEN[index], opties);
      const kapot = antwoord.status === 404 || antwoord.status >= 500;
      if (!kapot) {
        aiPadRef.current = index;
        return antwoord;
      }
      if (poging === AI_PADEN.length - 1) return antwoord;
      laatste = antwoord;
      console.warn(`AI-adres ${AI_PADEN[index]} gaf ${antwoord.status}, volgende proberen\u2026`);
    }
    return laatste;
  };
  const buildAuthHeaders = async () => {
    const headers = {
      "Content-Type": "application/json",
      apikey: "sb_publishable_t0F12XeC1bPLzmZgvLWUeQ_CPat-lMn"
    };
    if (typeof window !== "undefined" && window.householdAPI && window.householdAPI.getAccessToken) {
      try {
        const token = await window.householdAPI.getAccessToken();
        if (token) headers["Authorization"] = `Bearer ${token}`;
      } catch (e) {
      }
    }
    return headers;
  };
  const [aanbiedingen, setAanbiedingen] = useState(null);
  const aanbiedSleutelRef = React.useRef("");
  useEffect(() => {
    const winkels = preferences && Array.isArray(preferences.winkels) ? preferences.winkels : [];
    if (tab !== "boodschappen" || !winkels.length) {
      if (!winkels.length) setAanbiedingen(null);
      return;
    }
    const termen = [...new Set(shoppingList.filter((s) => !s.checked).map((s) => s.name).filter(Boolean))].sort();
    const sleutel = winkels.join(",") + "|" + termen.join(",");
    if (!termen.length || sleutel === aanbiedSleutelRef.current) return;
    aanbiedSleutelRef.current = sleutel;
    let weg = false;
    (async () => {
      try {
        const r = await fetch("https://ucevkzircawpapsrywfv.supabase.co/functions/v1/aanbiedingen", {
          method: "POST",
          headers: await buildAuthHeaders(),
          body: JSON.stringify({ winkels, termen })
        });
        if (!r.ok) throw new Error(`status ${r.status}`);
        const d = await r.json();
        if (!weg) setAanbiedingen(d.resultaten || {});
      } catch (e) {
        console.warn("Aanbiedingen ophalen mislukt:", e && e.message);
        aanbiedSleutelRef.current = "";
      }
    })();
    return () => {
      weg = true;
    };
  }, [tab, shoppingList, preferences && preferences.winkels]);
  const askClaude = async (prompt, maxTokens = 1e3, snel = false) => {
    const afbreken = new AbortController();
    const klok = setTimeout(() => afbreken.abort(), 6e4);
    let response;
    try {
      response = await aiFetch({
        method: "POST",
        headers: await buildAuthHeaders(),
        body: JSON.stringify({
          max_tokens: maxTokens,
          snel,
          messages: [{ role: "user", content: prompt }]
        }),
        signal: afbreken.signal
      });
    } catch (e) {
      clearTimeout(klok);
      const err = new Error(e.name === "AbortError" ? "duurde te lang" : e.message || "verbinding mislukt");
      err.status = 0;
      throw err;
    }
    clearTimeout(klok);
    if (!response.ok) {
      let bodyText = "";
      try {
        bodyText = (await response.text()).slice(0, 300);
      } catch (e) {
      }
      const err = new Error(
        response.status === 429 ? "limiet bereikt" : response.status === 404 ? "AI-functie niet gevonden op de server" : `API-fout ${response.status}`
      );
      err.status = response.status;
      err.body = bodyText;
      throw err;
    }
    const data = await response.json();
    const tekst = (data.content || []).map((b) => b.text || "").join("\n");
    if (data.stop_reason === "max_tokens") {
      console.warn(
        `Antwoord afgekapt: ${data.usage ? data.usage.output_tokens : "?"} van ${maxTokens} tokens verbruikt, ${tekst.length} tekens tekst. Verhoog de ruimte.`
      );
    }
    return tekst;
  };
  const askClaudeVision = async (base64, mediaType, prompt, maxTokens = 1e3) => {
    const afbreken = new AbortController();
    const klok = setTimeout(() => afbreken.abort(), 3e4);
    let response;
    try {
      response = await aiFetch({
        method: "POST",
        signal: afbreken.signal,
        headers: await buildAuthHeaders(),
        body: JSON.stringify({
          max_tokens: maxTokens,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
              { type: "text", text: prompt }
            ]
          }]
        })
      });
    } catch (e) {
      clearTimeout(klok);
      const err = new Error(e.name === "AbortError" ? "duurde te lang" : e.message || "verbinding mislukt");
      err.status = 0;
      throw err;
    }
    clearTimeout(klok);
    if (!response.ok) {
      let bodyText = "";
      try {
        bodyText = (await response.text()).slice(0, 300);
      } catch (e) {
      }
      const err = new Error(
        response.status === 429 ? "limiet bereikt" : response.status === 404 ? "AI-functie niet gevonden op de server" : `API-fout ${response.status}`
      );
      err.status = response.status;
      err.body = bodyText;
      throw err;
    }
    const data = await response.json();
    if (data.stop_reason === "max_tokens") {
      console.warn(
        `Antwoord op de foto afgekapt: ${data.usage ? data.usage.output_tokens : "?"} van ${maxTokens} tokens verbruikt. Verhoog de ruimte.`
      );
    }
    return (data.content || []).map((b) => b.text || "").join("\n");
  };
  const sanitizeDraft = (raw) => {
    const allowedUnits = new Set(UNITS);
    return {
      name: (raw.name || "Nieuw ge\xEFmporteerd recept").toString().slice(0, 80),
      emoji: raw.emoji && String(raw.emoji).trim() ? String(raw.emoji).trim().slice(0, 4) : suggestEmoji(raw.name),
      photoUrl: "",
      cookTime: Math.max(1, Math.round(Number(raw.cookTime) || 30)),
      servings: Math.max(1, Math.round(Number(raw.servings) || 4)),
      ingredients: Array.isArray(raw.ingredients) ? raw.ingredients.filter((i) => i && i.name).map((i) => ({
        name: corrigeerSpelling(String(i.name).slice(0, 60)),
        amount: Number(i.amount) > 0 ? Number(i.amount) : 1,
        unit: allowedUnits.has(i.unit) ? i.unit : "stuks"
      })) : [],
      steps: Array.isArray(raw.steps) ? raw.steps.filter(Boolean).map((s) => corrigeerSpelling(String(s).slice(0, 300))) : [],
      diets: Array.isArray(raw.diets) ? raw.diets.filter((d) => DIET_TAGS.includes(d)) : [],
      // Sinds v113: bij een verspakket staat hier wat er in de doos zit.
      notes: raw.notes ? corrigeerSpelling(String(raw.notes).slice(0, 600)) : "",
      community: false
    };
  };
  const VERSPAKKET_REGELS = `
VERSPAKKET \u2014 lees dit als het om \xE9\xE9n product uit de supermarkt gaat met de inhoud en "Zelf toevoegen" op het etiket (vaak met het woord verspakket, maaltijdpakket of kookpakket, bijv. "AH Lasagne verspakket"):
- Zet het pakket zelf als \xC9\xC9N ingredi\xEBnt: de productnaam zoals op de verpakking, met "verspakket" erin (bijv. "AH Lasagne verspakket"), amount 1, unit "stuks". Zet de losse inhoud van de doos (groenten, kruidenmix, saus, pasta) NIET als ingredi\xEBnten.
- Zet ALLES van "Zelf toevoegen" als losse ingredi\xEBnten, met hoeveelheid en eenheid. Begin met het vlees, de vis of de vleesvervanger. Gebruik de gewone productnaam en laat keuzes tussen haakjes weg: "300 g kip(dij)filetreepjes" wordt "Kipfiletreepjes", "2 el (olijf)olie" wordt "Olijfolie", "400 g (volkoren) spaghetti" wordt "Spaghetti". Water hoort er niet bij.
- servings is het aantal personen op het pakket; bij "2-3 pers" neem je 3.
- name is het gerecht zonder merk en zonder het woord verspakket (bijv. "Lasagne").
- Voeg "notes" toe: "Verspakket. In de doos: <korte opsomming>." Noemt het etiket een VEGATIP of vervanging, zet daarachter: "Vega: <de tip>."
- Een kaart uit een maaltijdbox (HelloFresh, Marley Spoon) is GEEN verspakket: daar staat alles los in de box, dus neem je beide lijsten samen als ingredi\xEBnten.`;
  const buildExtractionPrompt = (sourceText) => `Je bent een recept-extractor voor de kookboek-app "Pollepel". Zet de onderstaande brontekst om naar STRIKT GELDIGE, COMPACTE JSON (\xE9\xE9n regel, geen witruimte/inspringing, geen markdown-codeblok, geen uitleg ervoor of erna) volgens dit format:

{"name":string,"emoji":"\xE9\xE9n relevante food-emoji","cookTime":integer(minuten),"servings":integer,"ingredients":[{"name":string,"amount":number,"unit":\xE9\xE9n van "stuks"|"g"|"kg"|"ml"|"l"|"eetlepel"|"theelepel"|"snufje"}],"steps":[string,...],"notes":string (optioneel)}

Regels:
- Herschrijf elke bereidingsstap kort (max ~15 woorden) en in je eigen woorden, niet letterlijk overnemen uit de bron.
- BELANGRIJK \u2014 volgorde van de stappen: houd de chronologische kookvolgorde uit de bron exact aan. Verzin geen andere volgorde en herschik niets. Als de bron parallelle acties beschrijft (bijv. "verwarm de oven terwijl je de groenten snijdt"), zet ze in de volgorde waarin je ze zou uitvoeren, en noem dat expliciet in de stap zelf (bijv. "Verwarm ondertussen de oven voor") in plaats van een aparte, losstaande stap te maken die de volgorde verwart.
- Controleer voor je antwoordt zelf of de stappenvolgorde logisch en compleet is (bijv. niet iets gebruiken v\xF3\xF3r het is voorbereid) \u2014 corrigeer dit zo nodig, maar blijf zo dicht mogelijk bij de bron.
- Als een ingredi\xEBnt meerdere keren voorkomt (bijv. zowel in een stappenlijst als in een aparte ingredi\xEBntenoverzicht), voeg het maar \xE9\xE9n keer toe met de duidelijkste hoeveelheid.
- Negeer voedingswaardetabellen, allergenenlijsten, "weetjes"/tips, contactgegevens, benodigdheden (pannen e.d.) en voetnootverwijzingen zoals cijfers tussen haakjes \u2014 dit hoort niet bij het recept zelf.
- Maximaal 8 stappen en maximaal 16 ingredi\xEBnten \u2014 vat samen of combineer kleine kruiden waar nodig, dit moet compact blijven, belangrijker dan volledigheid.
- Kies per ingredi\xEBnt de dichtstbijzijnde toegestane eenheid; gebruik "stuks" als er geen duidelijke maateenheid is (bijv. "1 kopje" \u2248 240 ml).
- Negeer reclame, menu's, reacties of andere tekst die niet bij het recept hoort.
- Schat een redelijke kooktijd als die niet genoemd wordt.
${VERSPAKKET_REGELS}
- Antwoord ALLEEN met de JSON, niets anders.

Brontekst:
"""
${sourceText.slice(0, 6e3)}
"""`;
  const extractJson = (raw) => {
    const start = raw.indexOf("{");
    if (start === -1) throw new Error("geen-json-gevonden");
    const end = raw.lastIndexOf("}");
    if (end > start) {
      try {
        return JSON.parse(raw.slice(start, end + 1));
      } catch (e) {
      }
    }
    let tekst = raw.slice(start);
    const laatsteKomma = Math.max(tekst.lastIndexOf("},"), tekst.lastIndexOf('",'), tekst.lastIndexOf("],"));
    if (laatsteKomma > 0) tekst = tekst.slice(0, laatsteKomma + 1);
    let inTekst = false, ontsnapt = false;
    const stapel = [];
    for (const teken of tekst) {
      if (ontsnapt) {
        ontsnapt = false;
        continue;
      }
      if (teken === "\\") {
        ontsnapt = true;
        continue;
      }
      if (teken === '"') {
        inTekst = !inTekst;
        continue;
      }
      if (inTekst) continue;
      if (teken === "{" || teken === "[") stapel.push(teken);
      else if (teken === "}" || teken === "]") stapel.pop();
    }
    if (inTekst) tekst += '"';
    while (stapel.length) tekst += stapel.pop() === "{" ? "}" : "]";
    try {
      const hersteld = JSON.parse(tekst);
      console.warn("Antwoord was afgekapt; het bruikbare deel is gered.");
      return hersteld;
    } catch (e) {
      throw new Error("geen-json-gevonden");
    }
  };
  const parseRecipeFromText = async (sourceText) => {
    let aiDraft = null;
    try {
      const raw = await askClaude(buildExtractionPrompt(sourceText));
      aiDraft = sanitizeDraft(extractJson(raw));
    } catch (e) {
      aiDraft = null;
    }
    if (aiDraft && aiDraft.ingredients.length && aiDraft.steps.length) {
      return { draft: aiDraft, method: "ai" };
    }
    const localDraft = sanitizeDraft(parseRecipeLocally(sourceText));
    if (localDraft.ingredients.length && localDraft.steps.length) {
      return { draft: localDraft, method: "local" };
    }
    throw new Error("leeg");
  };
  const importFromText = async (text) => {
    setImporting(true);
    setImportError("");
    try {
      const { draft, method } = await parseRecipeFromText(text);
      setImportOpen(false);
      setEditingRecipe(draft);
      if (method === "local") {
        showToast("De AI-herkenning was niet bereikbaar, dus het recept is met een eenvoudigere, lokale methode herkend. Controleer de ingredi\xEBnten en stappen goed voordat je opslaat.");
      }
    } catch (e) {
      setImportError("Kon geen (volledig) recept herkennen in deze tekst. Zorg dat er zowel hoeveelheden bij de ingredi\xEBnten staan als duidelijke bereidingsstappen, of vul het recept handmatig in.");
    } finally {
      setImporting(false);
    }
  };
  const importFromUrl = async (url) => {
    setImporting(true);
    setImportError("");
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("fetch-fout");
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const text = doc.body && (doc.body.innerText || doc.body.textContent) || "";
      if (!text.trim()) throw new Error("leeg");
      const { draft, method } = await parseRecipeFromText(text);
      setImportOpen(false);
      setEditingRecipe(draft);
      if (method === "local") {
        showToast("De AI-herkenning was niet bereikbaar, dus het recept is met een eenvoudigere, lokale methode herkend. Controleer de ingredi\xEBnten en stappen goed voordat je opslaat.");
      }
    } catch (e) {
      setImportError("Deze pagina kon niet automatisch opgehaald of herkend worden (sommige sites blokkeren dit, of de pagina bevat geen duidelijke ingredi\xEBnten/stappen). Kopieer de recepttekst van de site en plak die in het tekstveld hierboven.");
    } finally {
      setImporting(false);
    }
  };
  const buildPhotoExtractionPrompt = () => `Je bent een recept-extractor voor de kookboek-app "Pollepel". Op de afbeelding staat een recept (bijv. een kookboekpagina, maaltijdbox-kaart zoals HelloFresh, uitprint, verpakking of handgeschreven kaart). Lees de tekst op de foto en zet die om naar STRIKT GELDIGE, COMPACTE JSON (\xE9\xE9n regel, geen witruimte/inspringing, geen markdown-codeblok, geen uitleg ervoor of erna) volgens dit format:

{"name":string,"emoji":"\xE9\xE9n relevante food-emoji","cookTime":integer(minuten),"servings":integer,"ingredients":[{"name":string,"amount":number,"unit":\xE9\xE9n van "stuks"|"g"|"kg"|"ml"|"l"|"eetlepel"|"theelepel"|"snufje"}],"steps":[string,...],"notes":string (optioneel)}

Regels:
- Herschrijf elke bereidingsstap kort (max ~12 woorden) en in je eigen woorden.
- BELANGRIJK \u2014 volgorde van de stappen: houd de chronologische kookvolgorde op de foto exact aan, meestal herkenbaar aan genummerde stappen. Verzin geen andere volgorde. Bij parallelle acties (bijv. "verwarm ondertussen de oven"), noem dat expliciet in de stap zelf in plaats van een verwarrende losse stap te maken.
- Controleer voor je antwoordt zelf of de stappenvolgorde logisch is (niet iets gebruiken v\xF3\xF3r het is voorbereid) \u2014 corrigeer dit zo nodig, maar blijf zo dicht mogelijk bij de foto.
- Negeer alles wat niet de kern van het recept is: voedingswaardetabel, allergenenlijst, "weetjes"/tips, contactgegevens, benodigdheden (pannen e.d.), en voetnootverwijzingen zoals cijfers tussen haakjes.
- Maximaal 8 stappen en maximaal 16 ingredi\xEBnten \u2014 combineer of laat de minder essenti\xEBle weg als er meer op de foto staan. Dit moet compact blijven, belangrijker dan volledigheid.
- Kies per ingredi\xEBnt de dichtstbijzijnde toegestane eenheid; gebruik "stuks" als er geen duidelijke maateenheid is.
${VERSPAKKET_REGELS}
- Als de foto onduidelijk, onvolledig of geen recept is, antwoord dan met {"error":"onleesbaar"}.
- Antwoord ALLEEN met de JSON, niets anders.`;
  const describePhotoError = (code, detail) => {
    const detailSuffix = detail ? ` [Detail: ${detail.slice(0, 200)}]` : "";
    if (code && code.startsWith("serverfout-")) {
      const status = Number(code.split("-")[1]);
      if (status === 413) return "Deze foto bleef te groot, ook na verkleinen. Maak een foto van een kleiner deel van de pagina." + detailSuffix;
      if (status === 429) return "De AI heeft het op dit moment te druk. Wacht een minuutje en probeer het opnieuw." + detailSuffix;
      if (status === 401) return "Je bent niet (meer) ingelogd. Log opnieuw in en probeer het nogmaals." + detailSuffix;
      if (status === 403) return "Geen toegang tot de AI-dienst op dit moment. Probeer het later opnieuw." + detailSuffix;
      if (status >= 500) return "De AI-dienst heeft zelf een probleem (tijdelijke storing). Probeer het over een paar minuten opnieuw." + detailSuffix;
      return `De AI wees dit verzoek af (foutcode ${status}).${detailSuffix}`;
    }
    const messages = {
      resize: "Kon deze foto niet verwerken op je toestel. Dat gebeurt soms bij hele grote foto's \u2014 maak er een schermafbeelding van, of kies een andere foto.",
      "leeg canvas": "Je toestel kon deze foto niet verwerken; hij is vermoedelijk te groot. Maak er een schermafbeelding van en kies die, dan werkt het wel.",
      "afbeelding ongeldig": "Dit bestand kon niet als afbeelding gelezen worden. Kies een gewone foto (JPEG of PNG).",
      netwerk: "Kon geen verbinding maken met de AI. Controleer je internetverbinding en probeer het opnieuw." + detailSuffix,
      json: "De AI-respons was te lang en brak af. Probeer het nog eens, of maak een foto van een kleiner deel.",
      vorm: "De AI gaf een onverwacht antwoord terug. Probeer het nog eens, of typ het over in het tekstveld." + detailSuffix,
      onleesbaar: "De foto is niet goed leesbaar. Zorg dat de tekst scherp en volledig in beeld is.",
      leeg: "Kon niets bruikbaars herkennen op deze foto."
    };
    return (messages[code] || "Er ging iets mis bij het verwerken van deze foto.") + (messages[code] ? "" : detailSuffix);
  };
  const importFromPhoto = async (file) => {
    setImporting(true);
    setImportError("");
    try {
      let base64, mediaType;
      try {
        ({ base64, mediaType } = await resizeImageFile(file));
      } catch (e) {
        console.error("Foto verwerken mislukt:", e);
        throw new Error(e && e.message ? e.message : "resize");
      }
      let raw;
      try {
        raw = await askClaudeVision(base64, mediaType, buildPhotoExtractionPrompt());
      } catch (e) {
        console.error("AI-aanroep (foto naar recept) mislukt:", e.status, e.body || e.message);
        const err = new Error(e.status ? `serverfout-${e.status}` : "netwerk");
        err.detail = e.body || e.message;
        throw err;
      }
      let parsed;
      try {
        parsed = extractJson(raw);
      } catch (e) {
        console.error("Kon AI-antwoord niet als JSON lezen:", raw);
        const err = new Error("json");
        err.detail = raw;
        throw err;
      }
      if (parsed.error) throw new Error("onleesbaar");
      let draft;
      try {
        draft = sanitizeDraft(parsed);
      } catch (e) {
        console.error("Kon AI-antwoord niet omzetten naar recept (onverwachte vorm):", parsed, e);
        const err = new Error("vorm");
        err.detail = e.message;
        throw err;
      }
      if (!draft.ingredients.length || !draft.steps.length) throw new Error("leeg");
      setImportOpen(false);
      setEditingRecipe(draft);
    } catch (e) {
      setImportError(describePhotoError(e.message, e.detail));
    } finally {
      setImporting(false);
    }
  };
  const buildShelfPhotoPrompt = () => `Je bent een voorraad-herkenner voor de kookboek-app "Pollepel". Op de afbeelding staat een foto van een kast, koelkast of voorraadplank. Herken zoveel mogelijk zichtbare voedingsproducten en schat de hoeveelheid.

Antwoord ALLEEN met STRIKT GELDIGE, COMPACTE JSON (\xE9\xE9n regel, geen markdown-codeblok, geen uitleg) in dit format:
{"items":[{"name":string,"amount":number,"unit":\xE9\xE9n van "stuks"|"g"|"kg"|"ml"|"l","category":\xE9\xE9n van ${JSON.stringify(CATEGORIES)}}]}

Regels:
- Alleen duidelijk herkenbare producten, geen gokwerk bij onduidelijke/onleesbare verpakkingen.
- Voor onduidelijke hoeveelheden: gebruik "stuks" met een redelijke schatting (bijv. 3 appels, 1 pak melk).
- Maximaal 20 producten. Dit moet compact blijven \u2014 belangrijker dan volledigheid.
- Als er niets herkenbaars op de foto staat, antwoord dan met {"items":[]}.`;
  const scanShelfPhoto = async (file) => {
    setShelfScanning(true);
    setShelfScanError("");
    setShelfScanResults([]);
    try {
      let base64, mediaType;
      try {
        ({ base64, mediaType } = await resizeImageFile(file));
      } catch (e) {
        console.error("Kastfoto verwerken mislukt:", e);
        throw new Error(e && e.message ? e.message : "resize");
      }
      let raw;
      try {
        raw = await askClaudeVision(base64, mediaType, buildShelfPhotoPrompt());
      } catch (e) {
        console.error("AI-aanroep (kastfoto) mislukt:", e.status, e.body || e.message);
        const err = new Error(e.status ? `serverfout-${e.status}` : "netwerk");
        err.detail = e.body || e.message;
        throw err;
      }
      let parsed;
      try {
        parsed = extractJson(raw);
      } catch (e) {
        console.error("Kon AI-antwoord niet als JSON lezen:", raw);
        const err = new Error("json");
        err.detail = raw;
        throw err;
      }
      const items = Array.isArray(parsed.items) ? parsed.items : [];
      if (!items.length) throw new Error("leeg");
      let results;
      try {
        results = items.slice(0, 20).map((it) => {
          const { zeker } = vindVoorraadKandidaten(it.name, inventory, it.unit);
          const existing = zeker;
          return {
            tempId: uid(),
            name: String(it.name || "").slice(0, 60),
            amount: Number(it.amount) > 0 ? Number(it.amount) : 1,
            unit: UNITS.includes(it.unit) ? it.unit : "stuks",
            category: CATEGORIES.includes(it.category) ? it.category : guessCategory(it.name),
            matchedId: existing ? existing.id : null,
            include: true
          };
        }).filter((r) => r.name);
      } catch (e) {
        console.error("Kon AI-antwoord niet omzetten naar producten (onverwachte vorm):", parsed, e);
        const err = new Error("vorm");
        err.detail = e.message;
        throw err;
      }
      if (!results.length) throw new Error("leeg");
      setShelfScanResults(results);
    } catch (e) {
      setShelfScanError(describePhotoError(e.message, e.detail));
    } finally {
      setShelfScanning(false);
    }
  };
  const toggleShelfResultInclude = (tempId) => {
    setShelfScanResults((prev) => prev.map((r) => r.tempId === tempId ? { ...r, include: !r.include } : r));
  };
  const applyShelfScanResults = (results) => {
    const nextInventory = inventory.map((i) => ({ ...i }));
    let updated = 0;
    let created = 0;
    results.filter((r) => r.include).forEach((r) => {
      const idx = nextInventory.findIndex((i) => i.id === r.matchedId);
      if (idx > -1) {
        const erbij = naarVoorraadEenheid(r.amount, r.unit, nextInventory[idx]);
        if (erbij !== null) {
          nextInventory[idx] = { ...nextInventory[idx], current: addToStock(nextInventory[idx], erbij) };
          updated += 1;
        }
      } else {
        nextInventory.push({
          id: uid(),
          name: r.name,
          category: r.category,
          unit: r.unit,
          current: r.amount,
          min: round2(Math.max(r.amount * 0.4, 0.5)),
          max: r.amount
        });
        created += 1;
      }
    });
    persist("inventory", nextInventory, setInventory);
    setShelfPhotoOpen(false);
    setShelfScanResults([]);
    showToast(`Voorraad bijgewerkt: ${updated} product${updated !== 1 ? "en" : ""} aangevuld, ${created} nieuw toegevoegd.`);
  };
  const buildListPhotoPrompt = () => `Je leest voor de kookboek-app "Pollepel" een foto van een BOODSCHAPPENLIJSTJE of een KASSABON. Haal daar de producten uit die je in een voorraadkast of koelkast zou leggen.

Antwoord ALLEEN met STRIKT GELDIGE, COMPACTE JSON (\xE9\xE9n regel, geen markdown-codeblok, geen uitleg) in dit format:
{"bron":"lijstje"|"bon","items":[{"naam":string,"hoeveelheid":number of null,"eenheid":\xE9\xE9n van ${JSON.stringify(UNITS)},"categorie":\xE9\xE9n van ${JSON.stringify(CATEGORIES)},"opfoto":true of false}]}

Regels voor de naam:
- Schrijf een gewone Nederlandse productnaam, zoals je het thuis zou noemen. Schrijf afkortingen van de bon voluit: "AH H.VOLLE MELK" wordt "Halfvolle melk", "JH KIPFILET" wordt "Kipfilet".
- Laat het merk weg als het er niet toe doet, maar houd het als het de soort bepaalt: "Ketjap manis" blijft "Ketjap manis".
- E\xE9n product per regel. Geen hoofdletters midden in de naam.

Regels voor de hoeveelheid:
- Staat er een hoeveelheid op de foto ("2x melk", "500 gr gehakt", "1 kg aardappelen")? Neem die exact over en zet "opfoto" op true.
- Staat er niets? Stel dan de gangbare Nederlandse supermarktverpakking voor (melk 1 l, gehakt 500 g, een krop sla 1 stuks) en zet "opfoto" op false. Verzin geen nauwkeurigheid die er niet is.

Laat weg (dit zijn geen voorraadproducten):
- Alles wat op een bon onder het boodschappenlijstje valt maar geen product is: totaal, subtotaal, btw, statiegeld, emballage, korting, bonus, airmiles, pinnen, wisselgeld, winkelnaam, datum, kassanummer.
- Niet-eetbare artikelen zoals tijdschriften, bloemen, batterijen en cadeaubonnen.

Maximaal 30 producten. Staat er niets bruikbaars op de foto, antwoord dan met {"bron":"lijstje","items":[]}.`;
  const scanListPhoto = async (file) => {
    setListScanning(true);
    setListScanError("");
    setListScanResults([]);
    setListScanSource("");
    try {
      let base64, mediaType;
      try {
        ({ base64, mediaType } = await resizeImageFile(file));
      } catch (e) {
        console.error("Foto van lijstje verwerken mislukt:", e);
        throw new Error(e && e.message ? e.message : "resize");
      }
      let raw;
      try {
        raw = await askClaudeVision(base64, mediaType, buildListPhotoPrompt(), 2e3);
      } catch (e) {
        console.error("AI-aanroep (boodschappenlijstje) mislukt:", e.status, e.body || e.message);
        const err = new Error(e.status ? `serverfout-${e.status}` : "netwerk");
        err.detail = e.body || e.message;
        throw err;
      }
      let parsed;
      try {
        parsed = extractJson(raw);
      } catch (e) {
        console.error("Kon AI-antwoord niet als JSON lezen:", raw);
        const err = new Error("json");
        err.detail = raw;
        throw err;
      }
      const items = Array.isArray(parsed.items) ? parsed.items : [];
      if (!items.length) throw new Error("leeg");
      let results;
      try {
        results = items.slice(0, 30).map((it) => {
          const naam = String(it.naam || it.name || "").slice(0, 60).trim();
          if (!naam) return null;
          const eenheid = UNITS.includes(it.eenheid) ? it.eenheid : "stuks";
          const opFoto = it.opfoto === true && Number(it.hoeveelheid) > 0;
          const { zeker, kandidaten } = vindVoorraadKandidaten(naam, inventory, eenheid);
          return {
            tempId: uid(),
            name: naam,
            amount: Number(it.hoeveelheid) > 0 ? round2(Number(it.hoeveelheid)) : 1,
            unit: eenheid,
            category: CATEGORIES.includes(it.categorie) ? it.categorie : guessCategory(naam),
            opFoto,
            // Zeker gevonden? Dan hoeft er niets gevraagd te worden.
            matchedId: zeker ? zeker.id : null,
            // Twijfelgevallen bewaren we mét de reden, zodat de vraag
            // uitlegt wáárom hij gesteld wordt.
            kandidaten: kandidaten.map((t) => ({
              id: t.item.id,
              name: t.item.name,
              unit: t.item.unit,
              current: t.item.current,
              reden: t.reden
            })),
            beslist: !!zeker,
            // bij "zeker" is er niets te beslissen
            include: true
          };
        }).filter(Boolean);
      } catch (e) {
        console.error("Kon AI-antwoord niet omzetten naar producten (onverwachte vorm):", parsed, e);
        const err = new Error("vorm");
        err.detail = e.message;
        throw err;
      }
      if (!results.length) throw new Error("leeg");
      const samengevoegd = [];
      results.forEach((r) => {
        const bestaand = samengevoegd.find(
          (s) => namesMatch(s.name, r.name) && convertAmount(1, s.unit, r.unit) !== null
        );
        if (bestaand) {
          const erbij = convertAmount(r.amount, r.unit, bestaand.unit);
          bestaand.amount = round2(bestaand.amount + (erbij === null ? 0 : erbij));
          return;
        }
        samengevoegd.push(r);
      });
      setListScanSource(parsed.bron === "bon" ? "bon" : "lijstje");
      setListScanResults(samengevoegd);
    } catch (e) {
      setListScanError(describePhotoError(e.message, e.detail));
    } finally {
      setListScanning(false);
    }
  };
  const beslisListItem = (tempId, keuze) => {
    setListScanResults((prev) => prev.map((r) => {
      if (r.tempId !== tempId) return r;
      if (keuze === "nieuw") return { ...r, matchedId: null, beslist: true, onthouden: false };
      return { ...r, matchedId: keuze, beslist: true, onthouden: true };
    }));
  };
  const wijzigListItem = (tempId, velden) => {
    setListScanResults((prev) => prev.map((r) => r.tempId === tempId ? { ...r, ...velden } : r));
  };
  const applyListScanResults = (results) => {
    const nextInventory = inventory.map((i) => ({ ...i }));
    let aangevuld = 0;
    let nieuw = 0;
    const nietOmgerekend = [];
    results.filter((r) => r.include).forEach((r) => {
      const idx = r.matchedId ? nextInventory.findIndex((i) => i.id === r.matchedId) : -1;
      if (idx > -1) {
        const item = nextInventory[idx];
        const erbij = naarVoorraadEenheid(r.amount, r.unit, item);
        if (erbij === null) {
          nietOmgerekend.push(r.name);
          return;
        }
        const bijnamen = Array.isArray(item.aliases) ? item.aliases : [];
        const nieuweBijnaam = r.onthouden && !namesMatch(item.name, r.name) && !bijnamen.some((a) => norm(a) === norm(r.name));
        nextInventory[idx] = {
          ...item,
          current: addToStock(item, erbij),
          aliases: nieuweBijnaam ? [...bijnamen, r.name].slice(-10) : bijnamen
        };
        aangevuld += 1;
      } else {
        nextInventory.push({
          id: uid(),
          name: r.name,
          category: r.category,
          unit: r.unit,
          current: r.amount,
          min: round2(Math.max(r.amount * 0.4, 0.5)),
          max: r.amount,
          aliases: []
        });
        nieuw += 1;
      }
    });
    persist("inventory", nextInventory, setInventory);
    const opLijst = shoppingList.filter(
      (s) => results.some((r) => r.include && (namesMatch(s.name, r.name) || r.matchedId && namesMatch(s.name, (inventory.find((i) => i.id === r.matchedId) || {}).name || "")))
    );
    const delen = [];
    if (aangevuld) delen.push(`${aangevuld} aangevuld`);
    if (nieuw) delen.push(`${nieuw} nieuw toegevoegd`);
    if (nietOmgerekend.length) delen.push(`${nietOmgerekend.length} overgeslagen (eenheid niet te vertalen)`);
    if (opLijst.length) {
      setListAfvinkVraag({ items: opLijst, samenvatting: delen.join(", ") });
    } else {
      setListPhotoOpen(false);
      setListScanResults([]);
      showToast(`Voorraad bijgewerkt: ${delen.join(", ")}.`);
    }
  };
  const bevestigAfvinken = (doen) => {
    const vraag = listAfvinkVraag;
    setListAfvinkVraag(null);
    setListPhotoOpen(false);
    setListScanResults([]);
    if (doen && vraag) {
      const ids = new Set(vraag.items.map((i) => i.id));
      persist("shoppingList", shoppingList.filter((s) => !ids.has(s.id)), setShoppingList);
      showToast(`Voorraad bijgewerkt: ${vraag.samenvatting}. ${vraag.items.length} van je boodschappenlijst gehaald.`);
      return;
    }
    if (vraag) showToast(`Voorraad bijgewerkt: ${vraag.samenvatting}.`);
  };
  const askSousChef = async (recipe, question) => {
    const invList = inventory.map((i) => `${i.name} (${i.current} ${i.unit})`).join(", ") || "onbekend";
    const prompt = `Je bent een ervaren, geruststellende souschef die meekijkt terwijl iemand thuis kookt. Ze zijn bezig met "${recipe.name}".

Ingredi\xEBnten van het recept: ${recipe.ingredients.map((i) => `${i.amount} ${i.unit} ${i.name}`).join(", ")}.
Bereidingsstappen: ${recipe.steps.join(" | ")}.
Wat er nu in hun voorraad staat (gebruik dit om vervangingen te suggereren die ze al in huis hebben): ${invList}.

Vraag van de kok: "${question}"

Geef een kort, praktisch, gerust antwoord in het Nederlands (max ~80 woorden). Geen opsomming van meerdere opties tenzij echt nodig \u2014 geef gewoon het beste advies.`;
    return await askClaude(prompt);
  };
  const openRecipe = openRecipeId ? recipes.find((r) => r.id === openRecipeId) || communityRecipes.find((r) => r.id === openRecipeId) : null;
  const openRecipeIsMine = openRecipe ? recipes.some((r) => r.id === openRecipe.id) : true;
  const loadCommunityRecipes = useCallback(async () => {
    if (hasDataAPI) {
      try {
        const items = await window.dataAPI.recipes.listCommunity();
        setCommunityRecipes(items || []);
      } catch (e) {
      }
      return;
    }
    if (!hasCommunityBackend) return;
    try {
      const items = await window.communityStore.list();
      setCommunityRecipes(items || []);
    } catch (e) {
    }
  }, [hasCommunityBackend, hasDataAPI]);
  useEffect(() => {
    if (hasCommunityBackend || hasDataAPI) loadCommunityRecipes();
  }, [hasCommunityBackend, hasDataAPI, loadCommunityRecipes]);
  const communitySourceRecipes = hasCommunityBackend || hasDataAPI ? communityRecipes : recipes;
  const [dietOnly, setDietOnly] = useState(false);
  const [rondeKeuze, setRondeKeuze] = useState(null);
  const [fotoVoorRecept, setFotoVoorRecept] = useState(null);
  const [fotoBezig, setFotoBezig] = useState(false);
  const [delenRecept, setDelenRecept] = useState(null);
  const activeDietTags = useMemo(() => {
    const all = /* @__PURE__ */ new Set();
    (preferences.diets || []).forEach((d) => d.tags.forEach((t) => all.add(t)));
    return Array.from(all);
  }, [preferences.diets]);
  const filteredRecipes = useMemo(() => {
    const source = bookMode === "community" ? communitySourceRecipes : recipes;
    const seizoensIds = new Set(getSeasonalRecipeSuggestions(recipes).map((r) => r.id));
    const zichtbaar = source.filter((r) => {
      if (bookMode === "community" && !hasCommunityBackend && !hasDataAPI && !r.community) return false;
      if (bookMode === "mine" && bookView === "favoriet" && !r.favorite) return false;
      if (bookMode === "mine" && bookView === "seizoen" && !seizoensIds.has(r.id)) return false;
      if (maxCookTime && Number(r.cookTime || 999) > maxCookTime) return false;
      if (dietOnly && activeDietTags.length && !activeDietTags.every((tag) => (r.diets || []).includes(tag))) return false;
      if (query && !r.name.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
    if (bookView !== "kan" || bookMode !== "mine") return zichtbaar;
    return zichtbaar.map((r) => ({ r, mist: recipeReadiness(r, inventory).missing.length })).sort((a, b) => a.mist - b.mist).map((x) => x.r);
  }, [recipes, communitySourceRecipes, bookMode, bookView, hasCommunityBackend, hasDataAPI, favOnly, maxCookTime, dietOnly, activeDietTags, query, inventory]);
  const shoppingDay = preferences.shoppingDay == null ? 6 : Number(preferences.shoppingDay);
  const periods = useMemo(() => planningPeriods(shoppingDay, 4), [shoppingDay]);
  const activePeriod = periods[Math.min(periodIndex, periods.length - 1)];
  const periodDays = useMemo(() => {
    const vandaagKey = dateKey(/* @__PURE__ */ new Date());
    return activePeriod.dagen.map((d) => ({
      key: dateKey(d),
      date: d,
      label: DAG_LANG[d.getDay()].charAt(0).toUpperCase() + DAG_LANG[d.getDay()].slice(1),
      kort: DAG_KORT[d.getDay()],
      dagnummer: d.getDate(),
      isVandaag: dateKey(d) === vandaagKey,
      isVerleden: dateKey(d) < vandaagKey,
      isBoodschappendag: d.getDay() === shoppingDay
    }));
  }, [activePeriod, shoppingDay]);
  const vanavondEntry = weekmenu[dateKey(/* @__PURE__ */ new Date())];
  const vanavondRecept = vanavondEntry && vanavondEntry.recipeId ? recipes.find((r) => r.id === vanavondEntry.recipeId) : null;
  const vanavondAlGekookt = !!(vanavondRecept && (vanavondEntry && vanavondEntry.cookedAt || cookLog.some((e) => e.recipeId === vanavondRecept.id && dateKey(new Date(e.date)) === dateKey(/* @__PURE__ */ new Date()))));
  const vanavondMaakbaarheid = vanavondRecept && dagVraagtIngredienten(vanavondEntry) ? recipeReadiness(vanavondRecept, inventory) : null;
  const verrasMeVanavond = () => {
    const kunnen = recipes.filter((r) => r.oordeel !== -1 && kanMetApparaten(r, preferences && preferences.apparaten));
    if (!kunnen.length) return;
    const gescoord = kunnen.map((r) => ({ r, mist: recipeReadiness(r, inventory).missing.length })).sort((a, b) => a.mist - b.mist);
    const minste = gescoord[0].mist;
    const pool = gescoord.filter((x) => x.mist === minste);
    const keuze = pool[Math.floor(Math.random() * pool.length)];
    if (minste > 0) {
      showToast(`${keuze.r.name}: hiervoor mis je nog ${recipeReadiness(keuze.r, inventory).missing.join(", ")}.`);
    }
    openRecipeVanuit(keuze.r.id);
  };
  const lowStockCount = inventory.filter((i) => i.current < i.min).length;
  const shoppingCount = shoppingList.length;
  const toggleFavorite = (id) => {
    const next = recipes.map((r) => r.id === id ? { ...r, favorite: !r.favorite, favoritedAt: !r.favorite ? (/* @__PURE__ */ new Date()).toISOString() : null } : r);
    setRecipes(next);
    if (hasDataAPI) window.dataAPI.recipes.patch(id, { favorite: !recipes.find((r) => r.id === id)?.favorite }).catch((e) => {
      console.error("Favoriet opslaan mislukt:", e);
      setRecipes(recipes);
      setSaveError({ key: "favoriet", tekst: "De ster is niet opgeslagen.", opnieuw: () => toggleFavorite(id) });
    });
    else persist("recipes", next, setRecipes);
  };
  const zetOordeel = (id, waarde) => {
    const vorige = recipes;
    const op = waarde === null ? null : (/* @__PURE__ */ new Date()).toISOString();
    setRecipes(recipes.map((r) => r.id === id ? { ...r, oordeel: waarde, oordeelOp: op } : r));
    const naam = (recipes.find((r) => r.id === id) || {}).name || "Dit gerecht";
    if (waarde === -1) showToast(`${naam} wordt niet meer voorgesteld. Terugdraaien kan in het recept.`);
    else if (waarde === 1) showToast(`${naam}: lekker! Komt vaker terug in het weekvoorstel.`);
    if (hasDataAPI) window.dataAPI.recipes.patch(id, { oordeel: waarde, oordeelOp: op }).catch((e) => {
      console.error("Oordeel opslaan mislukt:", e);
      setRecipes(vorige);
      setSaveError({ key: "oordeel", tekst: "Je oordeel over het gerecht is niet opgeslagen.", opnieuw: () => zetOordeel(id, waarde) });
    });
    else persist("recipes", recipes.map((r) => r.id === id ? { ...r, oordeel: waarde, oordeelOp: op } : r), setRecipes);
  };
  const toggleCommunity = async (id) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    if (recipe.community) {
      await deelRecept(id, false, false);
      return;
    }
    const eigenFoto = recipe.photoPath && !/^https?:\/\//i.test(recipe.photoPath);
    if (eigenFoto && !recipe.photoOwnConfirmed) {
      setDelenRecept(id);
      return;
    }
    await deelRecept(id, true, false);
  };
  const deelRecept = async (id, nowShared, metFoto) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    const bevestiging = nowShared && metFoto ? (/* @__PURE__ */ new Date()).toISOString() : null;
    const next = recipes.map((r) => r.id === id ? { ...r, community: nowShared, ...bevestiging ? { photoOwnConfirmed: bevestiging } : {} } : r);
    setRecipes(next);
    setDelenRecept(null);
    if (hasDataAPI) {
      try {
        await window.dataAPI.recipes.patch(id, {
          community: nowShared,
          ...bevestiging ? { photoOwnConfirmed: bevestiging } : {}
        });
        loadCommunityRecipes();
      } catch (e) {
        showToast("Delen is lokaal gelukt, maar kon niet worden opgeslagen.");
      }
    } else {
      persist("recipes", next, setRecipes);
      if (hasCommunityBackend) {
        try {
          if (nowShared) await window.communityStore.publish({ ...recipe, community: true });
          else await window.communityStore.unpublish(id);
          loadCommunityRecipes();
        } catch (e) {
          showToast("Delen is lokaal gelukt, maar kon niet worden gesynchroniseerd met de community-backend.");
        }
      }
    }
    const externeFoto = recipe.photoPath && /^https?:\/\//i.test(recipe.photoPath);
    showToast(!nowShared ? `${recipe.name} is niet langer gedeeld.` : externeFoto ? `${recipe.name} is gedeeld. De foto blijft achter: die staat op een andere site.` : metFoto ? `${recipe.name} is gedeeld, met je foto erbij.` : recipe.photoPath ? `${recipe.name} is gedeeld, zonder de foto.` : `${recipe.name} is gedeeld met de community.`);
  };
  const zetFotoOpRecept = (id, pad, adres) => {
    const next = recipes.map((r) => r.id === id ? { ...r, photoPath: pad || "", photoUrl: adres || "" } : r);
    if (hasDataAPI) setRecipes(next);
    else persist("recipes", next, setRecipes);
  };
  const fotoBestandOpslaan = async (id, file) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    if (!hasDataAPI) {
      showToast("Een foto uit je telefoon kan alleen als de app verbonden is. Een webadres plakken kan wel.");
      return;
    }
    setFotoBezig(true);
    try {
      const blob = await fotoVoorOpslag(file);
      const pad = await window.dataAPI.photos.upload(id, blob);
      const adres = await window.dataAPI.photos.sign(pad);
      await window.dataAPI.recipes.patch(id, { photoPath: pad });
      zetFotoOpRecept(id, pad, adres);
      setFotoVoorRecept(null);
      showToast(`Foto toegevoegd bij ${recipe.name}.`);
    } catch (e) {
      console.error("Foto opslaan mislukte:", e);
      const m = String(e && e.message || "");
      showToast(
        m.includes("leeg canvas") ? "Deze foto kon niet worden gelezen. Probeer er een opnieuw te maken." : m.includes("ongeldig") || m.includes("lezen mislukt") ? "Dit bestand is geen afbeelding die de app kan openen." : "De foto kon niet worden opgeslagen. Probeer het zo nog eens."
      );
    } finally {
      setFotoBezig(false);
    }
  };
  const fotoAdresOpslaan = async (id, adres) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    if (!/^https?:\/\//i.test(adres)) {
      showToast("Een webadres begint met http:// of https://.");
      return;
    }
    setFotoBezig(true);
    try {
      if (hasDataAPI) await window.dataAPI.recipes.patch(id, { photoPath: adres });
      zetFotoOpRecept(id, adres, adres);
      setFotoVoorRecept(null);
      showToast(`Foto toegevoegd bij ${recipe.name}.`);
    } catch (e) {
      console.error("Fotoadres opslaan mislukte:", e);
      showToast("Het adres kon niet worden opgeslagen. Probeer het zo nog eens.");
    } finally {
      setFotoBezig(false);
    }
  };
  const fotoWeghalen = async (id) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    const eigenBestand = recipe.photoPath && !/^https?:\/\//i.test(recipe.photoPath);
    setFotoBezig(true);
    try {
      if (hasDataAPI) {
        if (eigenBestand) await window.dataAPI.photos.remove(id);
        await window.dataAPI.recipes.patch(id, { photoPath: null });
      }
      zetFotoOpRecept(id, "", "");
      setFotoVoorRecept(null);
      showToast(`Foto weggehaald bij ${recipe.name}.`);
    } catch (e) {
      console.error("Foto weghalen mislukte:", e);
      showToast("De foto kon niet worden weggehaald. Probeer het zo nog eens.");
    } finally {
      setFotoBezig(false);
    }
  };
  const duplicateToMyBook = async (id) => {
    const recipe = recipes.find((r) => r.id === id) || communityRecipes.find((r) => r.id === id);
    if (!recipe) return;
    const eigenFoto = recipes.some((r) => r.id === id);
    const kopie = eigenFoto ? recipe : { ...recipe, photoPath: "", photoUrl: "" };
    if (hasDataAPI) {
      const newId = await window.dataAPI.recipes.create({ ...kopie, community: false, favorite: false });
      setRecipes([...recipes, { ...kopie, id: newId, community: false, favorite: false }]);
    } else {
      const copy = { ...kopie, id: uid(), community: false, favorite: false };
      persist("recipes", [...recipes, copy], setRecipes);
    }
    showToast(`${recipe.name} toegevoegd aan jouw kookboek.`);
  };
  const saveRecipe = async (recipe) => {
    if (hasDataAPI) {
      try {
        if (recipe.id) {
          await window.dataAPI.recipes.update(recipe.id, recipe);
          setRecipes(recipes.map((r) => r.id === recipe.id ? recipe : r));
        } else {
          const newId = await window.dataAPI.recipes.create({ ...recipe, favorite: false, community: false });
          setRecipes([...recipes, { ...recipe, id: newId, favorite: false, community: false }]);
          if (planDag) {
            setDayRecipe(planDag, newId);
            setPlanDag(null);
            showToast(`${recipe.name} staat in je weekmenu.`);
          }
        }
        setSaveError((v) => v && v.key === "receptOpslaan" ? null : v);
      } catch (e) {
        console.error("Recept opslaan mislukt:", e);
        setSaveError({ key: "receptOpslaan", tekst: `"${recipe.name || "Recept"}" is niet opgeslagen. Je invoer staat nog in het formulier.`, opnieuw: () => saveRecipe(recipe) });
        return;
      }
    } else {
      let next;
      if (recipe.id) next = recipes.map((r) => r.id === recipe.id ? recipe : r);
      else {
        const nieuwId = uid();
        next = [...recipes, { ...recipe, id: nieuwId, favorite: false, community: false }];
        if (planDag) {
          setDayRecipe(planDag, nieuwId);
          setPlanDag(null);
        }
      }
      persist("recipes", next, setRecipes);
    }
    setEditingRecipe(null);
  };
  const [nutritionBusy, setNutritionBusy] = useState(false);
  const startCookingSession = async (recipe, personen) => {
    if (!hasDataAPI || !window.dataAPI.cooking) return;
    try {
      await window.dataAPI.cooking.start({
        recipeId: recipe.id,
        recipeName: recipe.name,
        emoji: recipe.emoji || "",
        servings: personen || recipe.servings,
        cookTimeMinutes: Number(recipe.cookTime) || null,
        cookName: currentUserName
      });
      const sessies = await window.dataAPI.cooking.active();
      setCookingSessions(sessies);
    } catch (e) {
      console.error("Kookstart kon niet worden vastgelegd:", e);
    }
  };
  const recalculateNutrition = async (recipeId) => {
    if (!hasDataAPI || !window.dataAPI.nutrition) return;
    const recipe = recipes.find((r) => r.id === recipeId) || communityRecipes.find((r) => r.id === recipeId);
    if (!recipe) return;
    setNutritionBusy(true);
    try {
      const { perPortion, unmatched, matched, coverage } = await window.dataAPI.nutrition.calculateForRecipe(recipe);
      const fingerprint = window.dataAPI.nutrition.fingerprint(recipe);
      await window.dataAPI.nutrition.save(recipeId, perPortion, unmatched, matched, fingerprint, coverage);
      const nutrition = {
        kcal: perPortion.kcal,
        proteinG: perPortion.protein_g,
        carbsG: perPortion.carbs_g,
        sugarsG: perPortion.sugars_g,
        fiberG: perPortion.fiber_g,
        fatG: perPortion.fat_g,
        saturatedFatG: perPortion.saturated_fat_g,
        saltG: perPortion.salt_g,
        unmatched,
        matched,
        fingerprint,
        coverage,
        calculatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      setRecipes((prev) => prev.map((r) => r.id === recipeId ? { ...r, nutrition } : r));
      showToast(unmatched.length ? `Voedingswaarden berekend (${unmatched.length} ingredi\xEBnt${unmatched.length > 1 ? "en" : ""} niet meegerekend).` : "Voedingswaarden berekend.");
    } catch (e) {
      console.error("Voedingswaarden berekenen mislukt:", e);
      showToast("Kon voedingswaarden niet berekenen. Probeer het later opnieuw.");
    } finally {
      setNutritionBusy(false);
    }
  };
  const voegExtraToe = async ({ date, recipeId, label, servings, kliekje = false, leftoverItemId = null }) => {
    const bestaande = extras.filter((e) => e.date === date).length;
    const nieuw = {
      date,
      recipeId,
      label: label || "Extra",
      servings: servings || null,
      sortOrder: bestaande,
      kliekje: !!kliekje,
      leftoverItemId: kliekje ? leftoverItemId : null,
      eatenAt: null
    };
    if (hasDataAPI && window.dataAPI.extras) {
      try {
        const id = await window.dataAPI.extras.add(nieuw);
        setExtras((prev) => [...prev, { ...nieuw, id }]);
      } catch (e) {
        console.error("Extra toevoegen mislukt:", e);
        showToast("Het extra gerecht kon niet worden opgeslagen.");
        return;
      }
    } else {
      setExtras((prev) => [...prev, { ...nieuw, id: uid() }]);
    }
    setExtraVoorDag(null);
    const naam = (recipes.find((r) => r.id === recipeId) || {}).name;
    showToast(kliekje && naam ? `${naam} staat erbij.` : `${label} toegevoegd aan het weekmenu.`);
  };
  const verwijderExtra = async (id) => {
    setExtras((prev) => prev.filter((e) => e.id !== id));
    if (hasDataAPI && window.dataAPI.extras) {
      try {
        await window.dataAPI.extras.remove(id);
      } catch (e) {
        console.error("Extra verwijderen mislukt:", e);
      }
    }
  };
  const koppelIngredient = async (recipeId, ingredientNaam, item) => {
    setKoppelVoor(null);
    setRecipes((prev) => prev.map((r) => r.id !== recipeId ? r : {
      ...r,
      ingredients: (r.ingredients || []).map((ing) => ing.name === ingredientNaam ? { ...ing, inventoryItemId: item.id } : ing)
    }));
    if (hasDataAPI && window.dataAPI.linkIngredient) {
      try {
        await window.dataAPI.linkIngredient(recipeId, ingredientNaam, item.id);
        showToast(`${ingredientNaam} gekoppeld aan ${item.name}.`);
      } catch (e) {
        console.error("Koppelen mislukt:", e);
        showToast("De koppeling kon niet worden opgeslagen. Probeer het opnieuw.");
      }
    }
  };
  const deleteRecipe = (id) => {
    const weg = recipes.find((r) => r.id === id);
    const plek = recipes.findIndex((r) => r.id === id);
    setRecipes(recipes.filter((r) => r.id !== id));
    if (hasDataAPI) window.dataAPI.recipes.remove(id).catch((e) => {
      console.error("Recept verwijderen mislukt:", e);
      if (weg) setRecipes((huidig) => huidig.some((r) => r.id === id) ? huidig : [...huidig.slice(0, plek), weg, ...huidig.slice(plek)]);
      setSaveError({ key: "recept", tekst: `"${weg ? weg.name : "Recept"}" is niet verwijderd.`, opnieuw: () => deleteRecipe(id) });
    });
    else persist("recipes", recipes.filter((r) => r.id !== id), setRecipes);
    openRecipeVanuit(null);
  };
  const cookRecipe = (recipe, scale = 1, overrides = {}, dagSleutel = null) => {
    if (hasDataAPI && window.dataAPI.cooking) {
      window.dataAPI.cooking.finish(recipe.id).then(() => window.dataAPI.cooking.active()).then(setCookingSessions).catch((e) => console.error("Kooksessie afsluiten mislukt:", e));
    }
    const nextInventory = inventory.map((i) => ({ ...i }));
    let nextShopping = shoppingList.map((s) => ({ ...s }));
    const used = [];
    const added = [];
    const newConsumptionEntries = [];
    const afgeboekt = [];
    const nu = (/* @__PURE__ */ new Date()).toISOString();
    recipe.ingredients.forEach((ing) => {
      const matchItem = findInventoryMatch(nextInventory, ing);
      const idx = matchItem ? nextInventory.findIndex((i) => i.id === matchItem.id) : -1;
      if (idx === -1) return;
      const item = nextInventory[idx];
      const cmp = stockVsNeed(item, ing, scale);
      if (!cmp) return;
      const override = overrides[item.id];
      const amountUsed = round2(
        override != null ? Math.max(0, Number(override)) : Math.min(cmp.need, cmp.have)
      );
      if (amountUsed <= 0) return;
      const newCurrent = Math.max(0, round2(item.current - amountUsed));
      nextInventory[idx] = { ...item, current: newCurrent };
      used.push(item.name);
      afgeboekt.push({ itemId: item.id, name: item.name, unit: item.unit, amount: amountUsed });
      newConsumptionEntries.push({ name: item.name, unit: item.unit, amount: amountUsed, date: nu });
      const result = pushLowStockToShopping(nextShopping, item, newCurrent);
      nextShopping = result.list;
      if (result.added) added.push(item.name);
    });
    persist("inventory", nextInventory, setInventory);
    persist("shoppingList", nextShopping, setShoppingList);
    if (newConsumptionEntries.length) {
      persist("consumptionLog", [...newConsumptionEntries, ...consumptionLog].slice(0, 500), setConsumptionLog);
    }
    if (!used.length) {
      showToast("Lekker gegeten! Deze ingredi\xEBnten worden niet in je voorraad bijgehouden.");
    } else {
      showToast(`Lekker gegeten! Voorraad bijgewerkt (${used.length} product${used.length > 1 ? "en" : ""}).`);
      if (added.length) {
        setTimeout(() => {
          showToast(`${added.join(", ")} ${added.length > 1 ? "zijn" : "is"} onder je minimum gezakt en op de boodschappenlijst gezet.`);
        }, 2600);
      }
    }
    kookverslag(`Gekookt: ${recipe.name}${dagSleutel ? ` (avond ${dagSleutel})` : ""} \u2014 afgeboekt ${afgeboekt.length}: ` + afgeboekt.map((d) => `${d.name} ${d.amount} ${d.unit}`).join(", ") + ` \xB7 verbruiksregels ${newConsumptionEntries.length} \xB7 lijst nu ${consumptionLog.length}`);
    const logEntry = {
      id: uid(),
      recipeId: recipe.id,
      recipeName: recipe.name,
      emoji: recipe.emoji,
      date: nu,
      servings: Math.round(recipe.servings * scale),
      dayKey: dagSleutel || null,
      deducted: afgeboekt
    };
    persist("cookLog", [logEntry, ...cookLog].slice(0, 200), setCookLog);
    if (dagSleutel && weekmenu[dagSleutel]) {
      persist("weekmenu", { ...weekmenu, [dagSleutel]: { ...leesDag(weekmenu, dagSleutel), cookedAt: nu } }, setWeekmenu);
    }
    logAnalytics([
      {
        event: "gekookt",
        product: recipe.community ? recipe.name : null,
        eters: Math.round((recipe.servings || 0) * scale) || null,
        meta: {
          dagdeel: nu.slice(11, 13),
          weekdag: new Date(nu).getDay(),
          gepland: !!dagSleutel,
          ingredienten: (recipe.ingredients || []).length,
          afgeboekt: afgeboekt.length
        }
      },
      ...afgeboekt.map((d) => ({
        event: "verbruikt",
        product: d.name,
        amount: d.amount,
        unit: d.unit,
        eters: Math.round((recipe.servings || 0) * scale) || null
      }))
    ]);
  };
  const undoCook = (dagSleutel) => {
    const entry = weekmenu[dagSleutel];
    if (!entry || !entry.cookedAt) return;
    const regel = (cookLog || []).find((e) => e.dayKey === dagSleutel) || (cookLog || []).find((e) => e.recipeId === entry.recipeId && String(e.date).slice(0, 10) === String(entry.cookedAt).slice(0, 10));
    const terug = regel && Array.isArray(regel.deducted) ? regel.deducted : [];
    const verbruikWeg = [];
    if (regel && terug.length) {
      const t0 = new Date(regel.date).getTime();
      const gevonden = /* @__PURE__ */ new Set();
      terug.forEach((d) => {
        const hit = (consumptionLog || []).find((e) => !gevonden.has(e) && e.name === d.name && e.unit === d.unit && Math.abs(Number(e.amount) - Number(d.amount)) < 1e-4 && Math.abs(new Date(e.date).getTime() - t0) <= 12e4);
        if (hit) {
          gevonden.add(hit);
          verbruikWeg.push(hit);
        }
      });
    }
    kookverslag(`Terugdraaien: ${regel ? regel.recipeName : "geen kookregel gevonden"} \u2014 terug ${terug.length}, verbruiksregels gevonden ${verbruikWeg.length} van ${(consumptionLog || []).length}`);
    let hersteld = 0;
    let nextInventory = inventory.map((i) => ({ ...i }));
    let voorraadGewijzigd = false;
    if (terug.length) {
      terug.forEach((d) => {
        const idx = nextInventory.findIndex((i) => i.id === d.itemId);
        if (idx === -1) return;
        nextInventory[idx] = { ...nextInventory[idx], current: addToStock(nextInventory[idx], d.amount) };
        hersteld += 1;
      });
      voorraadGewijzigd = hersteld > 0;
    }
    let kliekjeWeg = false;
    let kliekjeBleef = null;
    if (entry.producedLeftoverId && entry.producedLeftoverId !== "geen") {
      const kl = nextInventory.find((i) => i.id === entry.producedLeftoverId);
      if (kl) {
        if (Number(kl.current) >= Number(kl.max || 0) && Number(kl.max || 0) > 0) {
          nextInventory = nextInventory.filter((i) => i.id !== kl.id);
          voorraadGewijzigd = true;
          kliekjeWeg = true;
        } else {
          kliekjeBleef = kl;
        }
      }
    }
    let nextWeekmenu = {
      ...weekmenu,
      [dagSleutel]: { ...leesDag(weekmenu, dagSleutel), cookedAt: null, producedLeftoverId: null }
    };
    let ookVrij = [];
    if (kliekjeWeg) {
      const planning = kliekjeAfhandelen({ itemId: entry.producedLeftoverId, hoe: "weg", weekmenu: nextWeekmenu, extras });
      nextWeekmenu = planning.weekmenu;
      ookVrij = planning.vrij;
      pasExtrasAan(planning);
    }
    persist("weekmenu", nextWeekmenu, setWeekmenu);
    if (voorraadGewijzigd) persist("inventory", nextInventory, setInventory);
    if (regel) persist("cookLog", cookLog.filter((e) => e.id !== regel.id), setCookLog);
    if (verbruikWeg.length) {
      const weg = new Set(verbruikWeg);
      if (hasDataAPI) {
        setConsumptionLog((huidig) => huidig.filter((e) => !weg.has(e)));
        const verbruikWegHalen = () => window.dataAPI.consumptionLog.removeEntries(verbruikWeg).then(() => setSaveError((v) => v && v.key === "verbruikTerug" ? null : v)).catch((e) => {
          console.error("Verbruik terugdraaien mislukt:", e);
          setSaveError({ key: "verbruikTerug", tekst: "Het verbruik van deze kookbeurt is nog niet uit de database gehaald.", opnieuw: verbruikWegHalen });
        });
        verbruikWegHalen();
      } else {
        persist("consumptionLog", consumptionLog.filter((e) => !weg.has(e)), setConsumptionLog);
      }
    }
    if (!terug.length) {
      showToast("Teruggezet op \u201Cnog niet gekookt\u201D. Van deze kookbeurt is niet vastgelegd wat er is afgeboekt, dus de voorraad blijft zoals hij nu staat.");
    } else if (hersteld < terug.length) {
      showToast(`Teruggezet. ${hersteld} van de ${terug.length} producten zijn aangevuld; de rest staat niet meer in je voorraad.`);
    } else {
      const toon = terug.slice(0, 4).map((d) => `${d.amount} ${d.unit} ${d.name}`).join(", ");
      const rest = terug.length - 4;
      showToast(`Teruggezet op \u201Cnog niet gekookt\u201D. Aangevuld: ${toon}${rest > 0 ? ` en nog ${rest} ${rest === 1 ? "product" : "producten"}` : ""}.`);
    }
    if (kliekjeWeg) {
      setTimeout(() => showToast("Het bewaarde kliekje van deze avond is ook weggehaald." + (ookVrij.length ? ` Het stond gepland op ${avondenTekst(ookVrij)}; die avond is nu vrij.` : "")), 2600);
    } else if (kliekjeBleef) {
      setTimeout(() => showToast(`Let op: "${kliekjeBleef.name}" staat nog in je voorraad. Daar is al van gegeten, dus die heb ik laten staan.`), 2600);
    }
  };
  const bewaarKliekjeVoorDag = async (dagSleutel, porties, bewaarplek) => {
    const dag = leesDag(weekmenu, dagSleutel);
    const recept = dag && recipes.find((r) => r.id === dag.recipeId);
    if (!dag || !recept) {
      setKliekjeVraagDag(null);
      return;
    }
    const item = await addLeftover(recept, porties, bewaarplek, dag.cookedAt || (/* @__PURE__ */ new Date()).toISOString());
    persist("weekmenu", {
      ...weekmenu,
      [dagSleutel]: { ...dag, producedLeftoverId: item ? item.id : "geen" }
    }, setWeekmenu);
    setKliekjeVraagDag(null);
  };
  const kliekjeVanuitRecept = async (recept, porties, bewaarplek, gekooktOp) => {
    const item = await addLeftover(recept, porties, bewaarplek, gekooktOp);
    if (cookDayContext) {
      const dag = leesDag(weekmenu, cookDayContext);
      if (dag && dag.recipeId === recept.id) {
        persist("weekmenu", {
          ...weekmenu,
          [cookDayContext]: { ...dag, producedLeftoverId: item ? item.id : "geen" }
        }, setWeekmenu);
      }
    }
    return item;
  };
  const geenKliekjeVanuitRecept = () => {
    if (!cookDayContext) return;
    const dag = leesDag(weekmenu, cookDayContext);
    if (!dag || !dag.cookedAt || dag.producedLeftoverId) return;
    persist("weekmenu", { ...weekmenu, [cookDayContext]: { ...dag, producedLeftoverId: "geen" } }, setWeekmenu);
  };
  const geenKliekjeVoorDag = (dagSleutel) => {
    const dag = leesDag(weekmenu, dagSleutel);
    if (dag) {
      persist("weekmenu", { ...weekmenu, [dagSleutel]: { ...dag, producedLeftoverId: "geen" } }, setWeekmenu);
    }
    setKliekjeVraagDag(null);
  };
  const markeerNietGekookt = (dagSleutel) => {
    const dag = leesDag(weekmenu, dagSleutel);
    if (!dag) return;
    persist("weekmenu", { ...weekmenu, [dagSleutel]: { ...dag, cookSkipped: true } }, setWeekmenu);
    showToast("Genoteerd dat er die dag niet gekookt is. Je voorraad blijft zoals hij was.");
    logAnalytics([{ event: "niet_gekookt", product: null, meta: { weekdag: (/* @__PURE__ */ new Date()).getDay() } }]);
  };
  const updatePreferences = (patch) => {
    const next = { ...preferences, ...patch };
    persist("preferences", next, setPreferences);
    if ("darkMode" in patch) applyTheme(!!patch.darkMode);
  };
  const toggleDarkMode = () => updatePreferences({ darkMode: !preferences.darkMode });
  const togglePremiumFeature = (key) => {
    const current = preferences.premium || {};
    updatePreferences({ premium: { ...current, [key]: !current[key] } });
  };
  const bevindingen = useMemo(
    () => loading ? [] : controleerGegevens({
      inventory,
      weekmenu,
      extras,
      recipes,
      shoppingList,
      categories: CATEGORIES,
      nummertBakjes: !!preferences?.containerNumbering,
      aantalBakjes: Number(preferences?.containerCount) || 40
    }),
    [loading, inventory, weekmenu, extras, recipes, shoppingList, preferences?.containerNumbering, preferences?.containerCount]
  );
  const winkelrondes = useMemo(
    () => winkelRondes(shoppingDay, preferences.shoppingDaysExtra),
    [shoppingDay, preferences.shoppingDaysExtra]
  );
  const boodschapStreep = useMemo(
    () => loading ? [] : boodschapIndeling({
      list: shoppingList,
      inventory,
      consumptionLog,
      weekmenu,
      extras,
      recipes,
      rondes: winkelrondes
    }),
    [loading, shoppingList, inventory, consumptionLog, weekmenu, extras, recipes, winkelrondes]
  );
  const zetRondeKeuze = async (itemId, waarde) => {
    const next = inventory.map((i) => i.id === itemId ? { ...i, alwaysNow: waarde } : i);
    if (hasDataAPI) {
      setInventory(next);
      try {
        await window.dataAPI.inventory.setRonde(itemId, waarde);
      } catch (e) {
        console.error("Rondekeuze opslaan mislukte:", e);
        showToast("De keuze is lokaal gelukt, maar kon niet worden opgeslagen.");
      }
    } else {
      persist("inventory", next, setInventory);
    }
    setRondeKeuze(null);
  };
  const herstelBevinding = (b) => {
    if (!b.herstel || !b.itemId) return;
    persist("inventory", inventory.map((i) => i.id === b.itemId ? { ...i, ...b.herstel } : i), setInventory);
    showToast("Rechtgezet.");
  };
  const heeftPremium = !!(household && household.premium_until && new Date(household.premium_until) > /* @__PURE__ */ new Date());
  const [dataConsent, setDataConsent] = useState(
    () => !!(household && household.data_consent_at && !household.data_consent_withdrawn_at)
  );
  const schoonProduct = (naam) => {
    const n = String(naam || "").trim();
    if (!n) return null;
    if (/^(vriezer\s*:|restje\s)/i.test(n)) return "kliekje";
    return n.slice(0, 60);
  };
  const logAnalytics = (rows) => {
    if (!dataConsent) return;
    if (!hasDataAPI || !window.householdAPI || !window.householdAPI.logEvents) return;
    const schoon = (rows || []).filter(Boolean).map((r) => ({
      ...r,
      product: r.product === void 0 ? null : schoonProduct(r.product)
    }));
    if (!schoon.length) return;
    window.householdAPI.logEvents(schoon).catch((e) => console.warn("logboek overgeslagen:", e && e.message));
  };
  const [huishoudFeiten, setHuishoudFeiten] = useState(() => ({
    regionPc2: household && household.region_pc2 || "",
    adults: household && household.adults != null ? household.adults : null,
    children: household && household.children != null ? household.children : null
  }));
  const consentUit = household && household.data_consent_at;
  const consentAf = household && household.data_consent_withdrawn_at;
  useEffect(() => {
    setDataConsent(!!(consentUit && !consentAf));
  }, [consentUit, consentAf]);
  const feitPc = household && household.region_pc2;
  const feitAdults = household && household.adults;
  const feitChildren = household && household.children;
  useEffect(() => {
    setHuishoudFeiten({
      regionPc2: feitPc || "",
      adults: feitAdults == null ? null : feitAdults,
      children: feitChildren == null ? null : feitChildren
    });
  }, [feitPc, feitAdults, feitChildren]);
  const zetHuishoudFeiten = async (feiten) => {
    if (!window.householdAPI || !window.householdAPI.setHouseholdFacts) return;
    try {
      await window.householdAPI.setHouseholdFacts(feiten);
      setHuishoudFeiten({
        regionPc2: feiten.regionPc2 || "",
        adults: feiten.adults,
        children: feiten.children
      });
    } catch (e) {
      showToast("Dat lukte niet. Probeer het zo nog eens.");
      throw e;
    }
  };
  const zetDataConsent = async (aan) => {
    if (!window.householdAPI || !window.householdAPI.setDataConsent) return;
    try {
      await window.householdAPI.setDataConsent(aan, TOESTEMMING_VERSIE);
      setDataConsent(aan);
      showToast(aan ? "Dank je. Vanaf nu telt je gebruik geanonimiseerd mee. Je kunt dit altijd weer uitzetten." : "Uitgezet. Er wordt niets meer vastgelegd, en wat er stond telt nergens meer in mee.");
    } catch (e) {
      showToast("Dat lukte niet. Probeer het zo nog eens.");
    }
  };
  const isPremiumOn = (key) => {
    if (GRATIS_FEATURES.some((f) => f.key === key)) return true;
    if (!heeftPremium) return false;
    return preferences.premium ? preferences.premium[key] !== false : true;
  };
  const moveCategoryOrder = (category, direction) => {
    const order = preferences.categoryOrder && preferences.categoryOrder.length === CATEGORIES.length ? [...preferences.categoryOrder] : [...CATEGORIES];
    const idx = order.indexOf(category);
    const swapWith = idx + direction;
    if (idx === -1 || swapWith < 0 || swapWith >= order.length) return;
    [order[idx], order[swapWith]] = [order[swapWith], order[idx]];
    updatePreferences({ categoryOrder: order });
  };
  const orderedCategories = preferences.categoryOrder && preferences.categoryOrder.length === CATEGORIES.length ? preferences.categoryOrder : CATEGORIES;
  const updateCookDiets = (cookName, tags) => {
    const rest = (preferences.diets || []).filter((d) => d.name !== cookName);
    const next = tags.length ? [...rest, { name: cookName, tags }] : rest;
    updatePreferences({ diets: next });
  };
  const updateCookDislikes = (cookName, items) => {
    const rest = (preferences.dislikes || []).filter((d) => d.name !== cookName);
    const next = items.length ? [...rest, { name: cookName, items }] : rest;
    updatePreferences({ dislikes: next });
  };
  const allDislikes = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    (preferences.dislikes || []).forEach((d) => {
      (d.items || []).forEach((item) => {
        const key = norm(item);
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(d.name);
      });
    });
    return map;
  }, [preferences.dislikes]);
  const getRecipeDislikeWarnings = (recipe) => {
    if (!recipe || !recipe.ingredients) return [];
    const warnings = [];
    recipe.ingredients.forEach((ing) => {
      for (const [dislikeKey, people] of allDislikes.entries()) {
        if (namesMatch(dislikeKey, ing.name)) {
          warnings.push({ ingredient: ing.name, people });
          break;
        }
      }
    });
    return warnings;
  };
  const bakjesVoor = useCallback((aantal) => {
    if (!preferences.containerNumbering) return [];
    return kiesVrijeBakjes(inventory, aantal, Number(preferences.containerCount) || 40);
  }, [inventory, preferences.containerNumbering, preferences.containerCount]);
  const addLeftover = async (recipe, portions, bewaarplek = "koelkast", gekooktOp = null) => {
    if (!portions || portions <= 0) return null;
    const naarVriezer = bewaarplek === "vriezer";
    const dagen = naarVriezer ? 90 : 3;
    const nummertOp = naarVriezer && preferences.containerNumbering;
    const bakjes = nummertOp ? kiesVrijeBakjes(inventory, portions, Number(preferences.containerCount) || 40) : [];
    const basis = gekooktOp ? new Date(gekooktOp) : /* @__PURE__ */ new Date();
    const expiry = isNaN(basis) ? /* @__PURE__ */ new Date() : basis;
    expiry.setDate(expiry.getDate() + dagen);
    const newItem = {
      id: uid(),
      name: naarVriezer ? `Vriezer: ${recipe.name}` : `Restje ${recipe.name}`,
      category: naarVriezer ? "Diepvries" : "Maaltijden & salades",
      unit: "stuks",
      current: portions,
      min: 0,
      max: portions,
      expiryDate: expiry.toISOString().slice(0, 10),
      sourceRecipeId: recipe.id,
      containers: bakjes
    };
    await persist("inventory", [...inventory, newItem], setInventory);
    const verlopen = startOfDay(expiry) < startOfDay(/* @__PURE__ */ new Date());
    const stukken = [];
    if (nummertOp && bakjes.length) {
      stukken.push(bakjes.length < portions ? `Pak bakje ${bakjesTekst(bakjes)} \u2014 niet genoeg vrije nummers voor alle ${portions} porties.` : `Pak bakje ${bakjesTekst(bakjes)} \u2014 ${recipe.name}.`);
    } else if (nummertOp) {
      stukken.push("Alle genummerde bakjes zijn in gebruik, dus dit is niet genummerd.");
    }
    if (verlopen) {
      stukken.push("Let op: gerekend vanaf het koken is dit al over de houdbaarheidsdatum.");
    } else if (naarVriezer) {
      stukken.push(`${portions} portie${portions > 1 ? "s" : ""} in de vriezer (houdbaar tot over 3 maanden).`);
    } else {
      const restDagen = Math.max(0, Math.round((startOfDay(expiry) - startOfDay(/* @__PURE__ */ new Date())) / 864e5));
      stukken.push(`${portions} portie${portions > 1 ? "s" : ""} in de koelkast (nog ${restDagen} ${restDagen === 1 ? "dag" : "dagen"} houdbaar).`);
    }
    showToast(stukken.join(" "));
    return newItem;
  };
  const eatLeftover = (inventoryItemId, porties, recipe, gekozenBakjes = null, dagSleutel = null) => {
    if (!inventory.some((i) => i.id === inventoryItemId)) {
      showToast("Dit kliekje staat niet meer in je voorraad.");
      return;
    }
    eetKliekjes([{ itemId: inventoryItemId, porties, bakjes: gekozenBakjes, recipeId: recipe ? recipe.id : null }], dagSleutel);
  };
  const eetKliekjes = (keuzes, dagSleutel = null) => {
    const nu = (/* @__PURE__ */ new Date()).toISOString();
    const r = kliekjesOpeten({ keuzes, dagSleutel, weekmenu, extras, inventory, nu });
    if (!r.resultaten.length) {
      showToast("Er is niets afgeboekt.");
      return;
    }
    if (r.wmGewijzigd) persist("weekmenu", r.weekmenu, setWeekmenu);
    pasExtrasAan(r, nu);
    persist("inventory", r.inventory, setInventory);
    const regels = r.resultaten.map((x) => {
      const recept = recipes.find((q) => q.id === (x.recipeId || (keuzes.find((k) => k.itemId === x.itemId) || {}).recipeId));
      return recept ? { id: uid(), recipeId: recept.id, recipeName: recept.name, emoji: recept.emoji || "", servings: recept.servings, date: nu, leftover: true } : null;
    }).filter(Boolean);
    if (regels.length) persist("cookLog", [...regels, ...cookLog], setCookLog);
    const bakjeMelding = r.vrijgegeven.length ? ` Bakje ${bakjesTekst(r.vrijgegeven)} ${r.vrijgegeven.length === 1 ? "is" : "zijn"} weer vrij.` : "";
    const vrijMelding = r.vrij.length ? ` Het stond ook op ${avondenTekst(r.vrij)}; die avond is nu vrij.` : "";
    let kop;
    if (r.resultaten.length === 1) {
      const rest = r.resultaten[0].rest;
      kop = rest > 0 ? `Opgegeten. Er ${rest === 1 ? "is nog 1 portie" : `zijn nog ${rest} porties`} over.` : "Opgegeten \u2014 het kliekje is op.";
    } else {
      const over = r.resultaten.filter((x) => x.rest > 0).length;
      kop = `Opgegeten.${over ? ` Van ${over === 1 ? "\xE9\xE9n kliekje is" : `${over} kliekjes zijn`} nog wat over.` : ""}`;
    }
    showToast(kop + bakjeMelding + vrijMelding);
  };
  const kliekjesOp = (dagSleutel) => kliekjesVanAvond({ dagSleutel, weekmenu, extras, inventory, recipes });
  const [ontdooid, setOntdooid] = useState(() => leesOntdooid());
  const ontdooiLijst = ontdooiHerinneringen({ weekmenu, extras, inventory, recipes }).filter((h) => !ontdooid[h.sleutel]);
  const markeerOntdooid = (sleutel) => {
    const next = { ...ontdooid, [sleutel]: true };
    setOntdooid(next);
    schrijfOntdooid(next);
  };
  const openAvondKliekjes = (dagSleutel) => {
    if (!kliekjesOp(dagSleutel).length) {
      showToast("Van deze avond ligt niets meer in je voorraad.");
      return;
    }
    setAvondKliekjesDag(dagSleutel);
  };
  const openVanuitWeekmenu = (id, dbl, leftoverId, dagSleutel, metenKoken) => {
    if (leftoverId && dagSleutel && kliekjesOp(dagSleutel).length > 1) {
      openAvondKliekjes(dagSleutel);
      return;
    }
    openRecipeVanuit(id, { dag: dagSleutel, leftoverId, dubbel: dbl, naarKookboek: true, startKoken: metenKoken });
  };
  const pasExtrasAan = ({ extrasStempel = [], extrasWeg = [] }, nu = (/* @__PURE__ */ new Date()).toISOString()) => {
    if (!extrasStempel.length && !extrasWeg.length) return;
    setExtras((prev) => prev.filter((e) => !extrasWeg.includes(e.id)).map((e) => extrasStempel.includes(e.id) ? { ...e, eatenAt: nu } : e));
    if (hasDataAPI && window.dataAPI.extras) {
      extrasStempel.forEach((id) => window.dataAPI.extras.update(id, { eatenAt: nu }).catch((e) => console.error("Extra afstempelen mislukt:", e)));
      extrasWeg.forEach((id) => window.dataAPI.extras.remove(id).catch((e) => console.error("Extra weghalen mislukt:", e)));
    }
  };
  const addFreezerPortion = (recipe) => {
    const portions = recipe.servings || 1;
    const expiry = /* @__PURE__ */ new Date();
    expiry.setDate(expiry.getDate() + 90);
    const bakjes = preferences.containerNumbering ? kiesVrijeBakjes(inventory, portions, Number(preferences.containerCount) || 40) : [];
    const newItem = {
      id: uid(),
      name: `Vriezer: ${recipe.name}`,
      category: "Diepvries",
      unit: "stuks",
      current: portions,
      min: 0,
      max: portions,
      expiryDate: expiry.toISOString().slice(0, 10),
      sourceRecipeId: recipe.id,
      containers: bakjes
    };
    persist("inventory", [...inventory, newItem], setInventory);
    showToast(bakjes.length ? `Pak bakje ${bakjesTekst(bakjes)} \u2014 extra portie ${recipe.name}, houdbaar tot over 3 maanden.` : `Extra portie ${recipe.name} in de vriezer gezet (${portions} pers., THT over 3 maanden).`);
  };
  const consumeInventoryItem = (itemId, amount) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;
    const newCurrent = Math.max(0, round2(item.current - Number(amount || 0)));
    const nextInventory = inventory.map((i) => i.id === itemId ? { ...i, current: newCurrent } : i);
    const { list: nextShopping, added } = pushLowStockToShopping(shoppingList, item, newCurrent);
    persist("inventory", nextInventory, setInventory);
    persist("consumptionLog", [{ name: item.name, unit: item.unit, amount: Number(amount || 0), date: (/* @__PURE__ */ new Date()).toISOString() }, ...consumptionLog].slice(0, 500), setConsumptionLog);
    if (added) persist("shoppingList", nextShopping, setShoppingList);
    showToast(added ? `${item.name} afgeboekt \u2014 voorraad onder minimum, toegevoegd aan boodschappenlijst.` : `${item.name} afgeboekt van de voorraad.`);
  };
  const restockInventoryItem = (itemId, amount) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;
    const newCurrent = addToStock(item, amount);
    const updatedItem = { ...item, current: newCurrent };
    const nextInventory = inventory.map((i) => i.id === itemId ? updatedItem : i);
    const { list: nextShopping, changed } = reconcileShoppingForItem(shoppingList, updatedItem);
    persist("inventory", nextInventory, setInventory);
    if (changed) persist("shoppingList", nextShopping, setShoppingList);
    showToast(`${item.name} bijgevuld in de voorraad.`);
  };
  const saveInventoryItem = (item) => {
    const savedItem = item.id ? item : { ...item, id: uid() };
    const next = item.id ? inventory.map((i) => i.id === item.id ? savedItem : i) : [...inventory, savedItem];
    const { list: nextShopping, changed } = reconcileShoppingForItem(shoppingList, savedItem);
    persist("inventory", next, setInventory);
    if (changed) {
      persist("shoppingList", nextShopping, setShoppingList);
      if (savedItem.current < savedItem.min) {
        showToast(`${savedItem.name} staat onder het minimum en is toegevoegd aan de boodschappenlijst.`);
      }
    }
    setEditingItem(null);
  };
  const deleteInventoryItem = (id, hoe = "weg") => {
    const weg = inventory.find((i) => i.id === id);
    const planning = kliekjeAfhandelen({ itemId: id, hoe, weekmenu, extras });
    if (planning.producent.length && !(planning.gestempeld.length || planning.vrij.length)) {
      persist("weekmenu", planning.weekmenu, setWeekmenu);
    }
    if (planning.gestempeld.length || planning.vrij.length) {
      persist("weekmenu", planning.weekmenu, setWeekmenu);
      pasExtrasAan(planning);
      if (hoe === "opgegeten" && weg && weg.sourceRecipeId) {
        const recept = recipes.find((r) => r.id === weg.sourceRecipeId);
        if (recept) {
          const regel = { id: uid(), recipeId: recept.id, recipeName: recept.name, emoji: recept.emoji || "", servings: recept.servings, date: (/* @__PURE__ */ new Date()).toISOString(), leftover: true };
          persist("cookLog", [regel, ...cookLog], setCookLog);
        }
      }
      const delen = [];
      if (planning.gestempeld.length) delen.push(`${avondenTekst(planning.gestempeld)} staat als gegeten`);
      if (planning.vrij.length) delen.push(`${avondenTekst(planning.vrij)} is weer vrij`);
      const zin = delen.join(", ");
      showToast(zin.charAt(0).toUpperCase() + zin.slice(1) + ".");
    }
    persist("inventory", inventory.filter((i) => i.id !== id), setInventory);
    if (hoe !== "opgegeten" && weg && weg.expiry && Number(weg.current || 0) > 0) {
      const over = startOfDay(new Date(weg.expiry)) < startOfDay(/* @__PURE__ */ new Date());
      if (over) {
        logAnalytics([{
          event: "verlopen",
          product: weg.name,
          amount: Number(weg.current) || null,
          unit: weg.unit || null,
          meta: { kliekje: !!weg.sourceRecipeId, dagenOver: Math.round((startOfDay(/* @__PURE__ */ new Date()) - startOfDay(new Date(weg.expiry))) / 864e5) }
        }]);
      }
    }
  };
  const toggleChecked = (id) => {
    const regel = shoppingList.find((s) => s.id === id);
    if (!regel) return;
    if (regel.checked) {
      maakAfvinkenOngedaan(regel);
      return;
    }
    boekBoodschapIn(regel, regel.amount, regel.unit);
  };
  const voorraadDoelVoor = (regel) => {
    const { zeker, kandidaten } = vindVoorraadKandidaten(regel.name, inventory, regel.unit);
    const item = zeker || null;
    return { item, onzeker: !zeker && kandidaten.length > 0, kandidaten };
  };
  const boekBoodschapIn = async (regel, hoeveelheid, eenheid) => {
    const { item, onzeker } = voorraadDoelVoor(regel);
    const nextInventory = inventory.map((i) => ({ ...i }));
    let geboekt = null;
    if (item) {
      const idx = nextInventory.findIndex((i) => i.id === item.id);
      const erbij = naarVoorraadEenheid(hoeveelheid, eenheid, item);
      if (erbij === null) {
        geboekt = { amount: null, unit: null, itemId: item.id };
      } else {
        nextInventory[idx] = { ...nextInventory[idx], current: addToStock(nextInventory[idx], erbij) };
        geboekt = { amount: erbij, unit: item.unit, itemId: item.id };
        persist("inventory", nextInventory, setInventory);
      }
    } else {
      const nieuwId = uid();
      nextInventory.push({
        id: nieuwId,
        name: regel.name,
        category: normalizeCategory(regel.category) === "Overig" ? guessCategory(regel.name) : normalizeCategory(regel.category),
        unit: eenheid,
        current: Number(hoeveelheid) || 1,
        min: 0,
        max: 0,
        aliases: [],
        packSizes: []
      });
      const nieuwItem = nextInventory[nextInventory.length - 1];
      await persist("inventory", nextInventory, setInventory);
      geboekt = { amount: Number(hoeveelheid) || 1, unit: eenheid, itemId: nieuwItem.id || nieuwId, nieuw: true };
    }
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? {
      ...s,
      checked: true,
      amount: hoeveelheid,
      unit: eenheid,
      bookedAmount: geboekt.amount,
      bookedUnit: geboekt.unit,
      bookedItemId: geboekt.itemId,
      bookedBy: currentUserName || null,
      bookedReview: onzeker || geboekt.amount === null || !!geboekt.nieuw
    } : s), setShoppingList);
    logAnalytics([{
      event: "gekocht",
      product: regel.name,
      amount: geboekt.amount != null ? geboekt.amount : Number(hoeveelheid) || null,
      unit: geboekt.unit || eenheid || null,
      meta: { nieuwProduct: !!geboekt.nieuw, vanRecept: !!regel.auto, weekdag: (/* @__PURE__ */ new Date()).getDay() }
    }]);
  };
  const maakAfvinkenOngedaan = (regel) => {
    if (regel.bookedAmount != null && regel.bookedItemId) {
      const idx = inventory.findIndex((i) => i.id === regel.bookedItemId);
      if (idx > -1) {
        const nextInventory = inventory.map((i) => ({ ...i }));
        nextInventory[idx] = {
          ...nextInventory[idx],
          current: round2(Math.max(0, Number(nextInventory[idx].current || 0) - Number(regel.bookedAmount)))
        };
        persist("inventory", nextInventory, setInventory);
      }
    }
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? {
      ...s,
      checked: false,
      bookedAmount: null,
      bookedUnit: null,
      bookedItemId: null,
      bookedBy: null,
      bookedReview: false
    } : s), setShoppingList);
  };
  const herzieGeboekt = (regel, nieuweHoeveelheid, nieuweEenheid) => {
    const item = regel.bookedItemId ? inventory.find((i) => i.id === regel.bookedItemId) : null;
    if (!item) {
      boekBoodschapIn(regel, nieuweHoeveelheid, nieuweEenheid);
      return;
    }
    const erbij = naarVoorraadEenheid(nieuweHoeveelheid, nieuweEenheid, item);
    if (erbij === null) {
      showToast(`${nieuweEenheid} is niet om te rekenen naar ${item.unit}.`);
      return;
    }
    const nextInventory = inventory.map((i) => ({ ...i }));
    const idx = nextInventory.findIndex((i) => i.id === item.id);
    const zonderOud = round2(Math.max(0, Number(item.current || 0) - Number(regel.bookedAmount || 0)));
    nextInventory[idx] = { ...item, current: round2(zonderOud + erbij) };
    const bestaand = Array.isArray(item.packSizes) ? item.packSizes : [];
    nextInventory[idx].packSizes = [erbij, ...bestaand.filter((m) => Number(m) !== erbij)].slice(0, 5);
    persist("inventory", nextInventory, setInventory);
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? {
      ...s,
      amount: nieuweHoeveelheid,
      unit: nieuweEenheid,
      bookedAmount: erbij,
      bookedUnit: item.unit,
      bookedReview: false
    } : s), setShoppingList);
    logAnalytics([{
      event: "afgeweken",
      product: regel.name,
      amount: erbij,
      unit: item.unit,
      meta: { eerder: Number(regel.bookedAmount) || null, eerderEenheid: regel.bookedUnit || null }
    }]);
  };
  const keurBoekingGoed = (regel) => {
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? { ...s, bookedReview: false } : s), setShoppingList);
    showToast(`${regel.name} klopt. Hij gaat bij "Klaar met winkelen" van de lijst.`);
  };
  const zonderOudeBoeking = (regel, doel) => {
    let next = inventory.map((i) => ({ ...i }));
    const oud = regel.bookedItemId ? inventory.find((i) => i.id === regel.bookedItemId) : null;
    if (!oud || oud.id === doel.id) return { next, weg: null };
    const rest = round2(Math.max(0, Number(oud.current || 0) - Number(regel.bookedAmount || 0)));
    const netAangemaakt = norm(oud.name) === norm(regel.name) && rest <= 0 && Number(oud.min || 0) === 0 && Number(oud.max || 0) === 0 && !oud.sourceRecipeId;
    if (netAangemaakt) return { next: next.filter((i) => i.id !== oud.id), weg: oud.name };
    if (regel.bookedAmount != null) next = next.map((i) => i.id === oud.id ? { ...i, current: rest } : i);
    return { next, weg: null };
  };
  const verplaatsBoeking = (regel, doel, hoeveelheid = regel.amount, eenheid = regel.unit) => {
    const oud = regel.bookedItemId ? inventory.find((i) => i.id === regel.bookedItemId) : null;
    if (oud && oud.id === doel.id) {
      keurBoekingGoed(regel);
      return;
    }
    const erbij = naarVoorraadEenheid(hoeveelheid, eenheid, doel);
    if (erbij === null) {
      showToast(`${hoeveelheid} ${eenheid} is niet om te rekenen naar ${doel.unit}. Vul hieronder in hoeveel ${doel.unit} het is.`);
      return false;
    }
    let { next, weg } = zonderOudeBoeking(regel, doel);
    const bijnamen = Array.isArray(doel.aliases) ? doel.aliases : [];
    const metBijnaam = norm(regel.name) === norm(doel.name) || bijnamen.some((a) => norm(a) === norm(regel.name)) ? bijnamen : [...bijnamen, regel.name];
    next = next.map((i) => i.id === doel.id ? { ...i, current: addToStock(i, erbij), aliases: metBijnaam } : i);
    persist("inventory", next, setInventory);
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? {
      ...s,
      amount: hoeveelheid,
      unit: eenheid,
      bookedAmount: erbij,
      bookedUnit: doel.unit,
      bookedItemId: doel.id,
      bookedReview: false
    } : s), setShoppingList);
    showToast(`${erbij} ${doel.unit} bij ${doel.name} gezet${weg ? `, en het lege "${weg}" weggehaald` : ""}. Volgende keer boekt ${regel.name} hier meteen.`);
    return true;
  };
  const boekInVoorraadEenheid = (regel, item, hoeveelheid) => {
    const erbij = round2(Number(hoeveelheid) || 0);
    if (!(erbij > 0)) return;
    const vorige = regel.bookedAmount != null && regel.bookedItemId === item.id ? Number(regel.bookedAmount) : 0;
    const { next, weg } = zonderOudeBoeking(regel, item);
    const bijnamen = Array.isArray(item.aliases) ? item.aliases : [];
    const metBijnaam = norm(regel.name) === norm(item.name) || bijnamen.some((a) => norm(a) === norm(regel.name)) ? bijnamen : [...bijnamen, regel.name];
    persist("inventory", next.map((i) => i.id === item.id ? { ...i, current: round2(Math.max(0, Number(i.current || 0) - vorige) + erbij), aliases: metBijnaam } : i), setInventory);
    persist("shoppingList", shoppingList.map((s) => s.id === regel.id ? {
      ...s,
      bookedAmount: erbij,
      bookedUnit: item.unit,
      bookedItemId: item.id,
      bookedReview: false
    } : s), setShoppingList);
    showToast(`${erbij} ${item.unit} bij ${item.name} gezet${weg ? `, en het lege "${weg}" weggehaald` : ""}.`);
  };
  const addManualItem = (item) => {
    persist("shoppingList", [...shoppingList, { ...item, id: uid(), auto: false, checked: false }], setShoppingList);
  };
  const addMissingToShopping = (recipe, scale = 1) => {
    const { missing } = recipeReadiness(recipe, inventory, scale);
    if (!missing.length) {
      showToast("Je hebt alles voor dit gerecht al in huis.");
      return;
    }
    const toAdd = [];
    const skipped = [];
    missing.forEach((name) => {
      if (shoppingList.some((s) => namesMatch(s.name, name))) {
        skipped.push(name);
        return;
      }
      const ing = (recipe.ingredients || []).find((i) => namesMatch(i.name, name));
      const need = ing ? { name: ing.name, unit: ing.unit, amount: Number(ing.amount || 0) * scale, inventoryItemId: ing.inventoryItemId } : { name, unit: "stuks", amount: 1 };
      const regel = boodschapRegel(need, inventory);
      if (!regel) {
        skipped.push(name);
        return;
      }
      toAdd.push(regel);
    });
    if (toAdd.length) {
      persist(
        "shoppingList",
        [...shoppingList, ...toAdd.map((i) => ({ ...i, id: uid(), auto: false, checked: false }))],
        setShoppingList
      );
    }
    const parts = [];
    if (toAdd.length) parts.push(`${toAdd.length} ingredi\xEBnt${toAdd.length === 1 ? "" : "en"} toegevoegd aan de boodschappenlijst`);
    if (skipped.length) parts.push(`${skipped.length} stond${skipped.length === 1 ? "" : "en"} er al op`);
    showToast(parts.join(" \u2014 ") + ".");
  };
  const changeShoppingAmount = (id, richting) => {
    const item = shoppingList.find((s) => s.id === id);
    if (!item) return;
    const eenheid = (item.unit || "").toLowerCase();
    const stap = eenheid === "g" || eenheid === "ml" ? 50 : eenheid === "kg" || eenheid === "l" ? 0.5 : 1;
    const nieuw = round2(Math.max(0, Number(item.amount || 0) + richting * stap));
    if (nieuw === 0) {
      removeShoppingItem(id);
      return;
    }
    persist("shoppingList", shoppingList.map((s) => s.id === id ? { ...s, amount: nieuw } : s), setShoppingList);
  };
  const setShoppingAmount = (id, waarde) => {
    const nieuw = round2(Math.max(0, Number(String(waarde).replace(",", ".")) || 0));
    if (nieuw === 0) {
      removeShoppingItem(id);
      return;
    }
    persist("shoppingList", shoppingList.map((s) => s.id === id ? { ...s, amount: nieuw } : s), setShoppingList);
  };
  const removeShoppingItem = (id, hoe = "nietGekocht") => {
    const regel = shoppingList.find((s) => s.id === id);
    if (regel && regel.checked && hoe === "nietGekocht" && regel.bookedItemId) {
      const { next, weg } = zonderOudeBoeking(regel, { id: null });
      if (regel.bookedAmount != null || weg) {
        persist("inventory", next, setInventory);
        showToast(weg ? `${regel.name} van de lijst gehaald en het lege product weer uit je voorraad.` : `${regel.name} van de lijst gehaald en de ${regel.bookedAmount} ${regel.bookedUnit} weer van je voorraad af.`);
      }
    } else if (regel && regel.checked && hoe === "lijst") {
      showToast(`${regel.name} van de lijst gehaald. Je voorraad blijft zoals hij is.`);
    }
    persist("shoppingList", shoppingList.filter((s) => s.id !== id), setShoppingList);
  };
  const processChecked = () => {
    const afgevinkt = shoppingList.filter((s) => s.checked);
    if (!afgevinkt.length) return;
    const naTeKijken = afgevinkt.filter((s) => s.bookedReview);
    const klaar = afgevinkt.filter((s) => !s.bookedReview);
    persist("shoppingList", shoppingList.filter((s) => !s.checked || s.bookedReview), setShoppingList);
    if (naTeKijken.length) {
      showToast(`${klaar.length} van de lijst gehaald. ${naTeKijken.length} regel${naTeKijken.length > 1 ? "s vragen" : " vraagt"} nog even aandacht. Tik op "nakijken" om te zeggen wat klopt.`);
    } else {
      showToast(`${klaar.length} artikel${klaar.length > 1 ? "en" : ""} van de lijst gehaald. Je voorraad was al bijgewerkt tijdens het afvinken.`);
    }
  };
  const dayEntry = (day) => leesDag(weekmenu, day);
  const isDayEmpty = (day) => {
    const e = dayEntry(day);
    return !e || !e.recipeId && !e.offNight;
  };
  const [planRecept, setPlanRecept] = useState(null);
  const planGerechtOpDag = (recipeId, dagSleutel) => {
    const vorige = leesDag(weekmenu, dagSleutel) || {};
    const anderGerecht = vorige.recipeId !== recipeId;
    const next = {
      ...weekmenu,
      [dagSleutel]: {
        ...vorige,
        recipeId,
        offNight: false,
        // Een ander gerecht op dezelfde avond betekent dat de kooksporen van
        // het vorige gerecht er niet meer bij horen.
        leftoverItemId: anderGerecht ? null : vorige.leftoverItemId || null,
        cookedAt: anderGerecht ? null : vorige.cookedAt || null,
        eatenAt: anderGerecht ? null : vorige.eatenAt || null,
        producedLeftoverId: anderGerecht ? null : vorige.producedLeftoverId || null,
        cookSkipped: anderGerecht ? false : !!vorige.cookSkipped
      }
    };
    persist("weekmenu", next, setWeekmenu);
    setPlanRecept(null);
    const d = /* @__PURE__ */ new Date(dagSleutel + "T12:00:00");
    const wanneer = isNaN(d) ? dagSleutel : `${DAG_LANG[d.getDay()]} ${d.getDate()} ${MAAND_LANG[d.getMonth()]}`;
    const naam = (recipes.find((r) => r.id === recipeId) || {}).name || "Het gerecht";
    showToast(`${naam} staat op ${wanneer}.`);
  };
  const setDayRecipe = (day, recipeId, leftoverItemId = null) => {
    const vorige = dayEntry(day) || {};
    const anderGerecht = vorige.recipeId !== recipeId;
    const next = {
      ...weekmenu,
      [day]: {
        ...vorige,
        recipeId,
        offNight: false,
        leftoverItemId: leftoverItemId || null,
        cookedAt: anderGerecht ? null : vorige.cookedAt || null,
        // Een ander kliekje is een andere maaltijd, ook bij hetzelfde recept.
        eatenAt: anderGerecht || (leftoverItemId || null) !== (vorige.leftoverItemId || null) ? null : vorige.eatenAt || null,
        producedLeftoverId: anderGerecht ? null : vorige.producedLeftoverId || null,
        cookSkipped: anderGerecht ? false : !!vorige.cookSkipped
      }
    };
    persist("weekmenu", next, setWeekmenu);
    setPickerDay(null);
  };
  const setDayOffNight = (day) => {
    const next = { ...weekmenu, [day]: { offNight: true, cook: "", attendees: [], doublePortion: false } };
    persist("weekmenu", next, setWeekmenu);
    setPickerDay(null);
  };
  const setDayDoublePortion = (day, value) => {
    const next = { ...weekmenu, [day]: { ...dayEntry(day), doublePortion: value } };
    persist("weekmenu", next, setWeekmenu);
  };
  const setDayCook = (day, cook) => {
    const next = { ...weekmenu, [day]: { ...dayEntry(day), cook: cook.trim() } };
    persist("weekmenu", next, setWeekmenu);
    setCookDay(null);
  };
  const setDayAttendees = (day, attendeeNames) => {
    const next = { ...weekmenu, [day]: { ...dayEntry(day), attendees: attendeeNames } };
    persist("weekmenu", next, setWeekmenu);
    setAttendeesDay(null);
  };
  const quickPlanExpiring = (recipeId, recipeName) => {
    const emptyDay = periodDays.find((d) => isDayEmpty(d.key));
    if (!emptyDay) {
      showToast("Alle dagen zijn al ingepland \u2014 maak eerst een dag leeg om dit te plannen.");
      return;
    }
    const next = { ...weekmenu, [emptyDay.key]: { ...dayEntry(emptyDay.key), recipeId, cookedAt: null, eatenAt: null, producedLeftoverId: null, cookSkipped: false } };
    persist("weekmenu", next, setWeekmenu);
    showToast(`${recipeName} ingepland op ${emptyDay.label}.`);
  };
  const addCook = (name) => {
    const trimmed = name.trim();
    if (!trimmed || cooks.includes(trimmed)) return;
    persist("cooks", [...cooks, trimmed], setCooks);
  };
  const removeCook = (name) => {
    persist("cooks", cooks.filter((c) => c !== name), setCooks);
  };
  const zonderKookstempels = (menu) => {
    const schoon = {};
    Object.entries(menu || {}).forEach(([dag, waarde]) => {
      const regel = leesDag(menu, dag);
      if (!regel) return;
      schoon[dag] = { ...regel, cookedAt: null, eatenAt: null, producedLeftoverId: null, cookSkipped: false };
    });
    return schoon;
  };
  const duplicateWeekmenu = () => {
    persist("weekmenuTemplate", zonderKookstempels(weekmenu), () => {
    });
    showToast("Dit weekmenu is opgeslagen als sjabloon. Gebruik 'Vorig weekmenu' om het later opnieuw toe te passen.");
  };
  const applyWeekmenuTemplate = async () => {
    const template = hasDataAPI ? await window.dataAPI.weekmenu.list("weekmenu_template_days") : await loadKey("weekmenuTemplate", () => null);
    if (!template || !Object.keys(template).length) {
      showToast("Er is nog geen opgeslagen weekmenu-sjabloon.");
      return;
    }
    persist("weekmenu", zonderKookstempels(template), setWeekmenu);
    showToast("Vorig weekmenu opnieuw toegepast.");
  };
  const shuffleWeekmenu = () => {
    const filledDays = periodDays.filter((d) => {
      const e = dayEntry(d.key);
      return e && e.recipeId && !e.cookedAt && !e.eatenAt;
    });
    const gekookteDagen = periodDays.filter((d) => {
      const e = dayEntry(d.key);
      return e && (e.cookedAt || e.eatenAt);
    }).length;
    if (filledDays.length < 2) {
      showToast(gekookteDagen ? "Er blijven te weinig dagen over om te verwisselen \u2014 al gekookte avonden blijven staan." : "Vul minstens twee dagen in om ze te kunnen verwisselen.");
      return;
    }
    const origineel = filledDays.map((d) => dayEntry(d.key));
    let entries;
    for (let poging = 0; poging < 12; poging++) {
      entries = [...origineel];
      for (let i = entries.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [entries[i], entries[j]] = [entries[j], entries[i]];
      }
      if (entries.some((e, i) => e !== origineel[i])) break;
    }
    const next = { ...weekmenu };
    filledDays.forEach((d, idx) => {
      next[d.key] = entries[idx];
    });
    persist("weekmenu", next, setWeekmenu);
    showToast(`${filledDays.length} gerechten over andere dagen verdeeld.` + (gekookteDagen ? ` ${gekookteDagen} al gekookte ${gekookteDagen === 1 ? "avond is" : "avonden zijn"} blijven staan.` : ""));
  };
  const exportWeekmenuToCalendar = () => {
    const planned = periodDays.map((d, idx) => ({ day: d, idx, entry: dayEntry(d.key) })).filter(({ entry }) => entry?.recipeId);
    if (!planned.length) {
      showToast("Er staat nog niets in het weekmenu.");
      return;
    }
    const pad = (n) => String(n).padStart(2, "0");
    const fmt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const events = planned.map(({ day, entry }) => {
      const recipe = recipes.find((r) => r.id === entry.recipeId);
      const date = new Date(day.date);
      const start = new Date(date);
      start.setHours(18, 0, 0, 0);
      const end = new Date(date);
      end.setHours(19, 0, 0, 0);
      const title = `Koken: ${recipe ? recipe.name : "Gerecht"}${entry.cook ? ` (${entry.cook})` : ""}`;
      return [
        "BEGIN:VEVENT",
        `UID:${uid()}@pollepel`,
        `DTSTART:${fmt(start)}`,
        `DTEND:${fmt(end)}`,
        `SUMMARY:${title.replace(/[\r\n]/g, " ")}`,
        recipe ? `DESCRIPTION:Ingredi\xEBnten: ${recipe.ingredients.map((i) => i.name).join(", ")}` : "",
        "END:VEVENT"
      ].filter(Boolean).join("\r\n");
    });
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pollepel//NL", ...events, "END:VCALENDAR"].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pollepel-weekmenu.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Agendabestand gedownload \u2014 open het om de kookafspraken in je agenda te zetten.");
  };
  const clearDay = (day) => {
    const next = { ...weekmenu };
    delete next[day];
    persist("weekmenu", next, setWeekmenu);
  };
  const [shoppingPeriodChoice, setShoppingPeriodChoice] = useState(null);
  const vraagPeriodeVoorLijst = () => {
    const gevuld = periods.map((p, i) => ({
      index: i,
      periode: p,
      // Tellen wat boodschappen vraagt, niet wat er gepland staat. Een week
      // met alleen kliekjes leverde anders de keuze op om een lijst te maken
      // die daarna leeg bleef.
      aantal: p.dagen.filter((d) => dagVraagtIngredienten(weekmenu[dateKey(d)])).length
    })).filter((x) => x.aantal > 0);
    if (!gevuld.length) {
      showToast("Er staat nog niets in je weekmenu.");
      return;
    }
    if (gevuld.length === 1) {
      generateWeekShoppingList(gevuld[0].index);
      return;
    }
    setShoppingPeriodChoice(gevuld);
  };
  const generateWeekShoppingList = (welkeIndex) => {
    const periode = periods[welkeIndex == null ? periodIndex : welkeIndex];
    const dagen = periode.dagen.map((d) => ({ key: dateKey(d) }));
    const dagSleutels = new Set(dagen.map((d) => d.key));
    const extraEntries = (extras || []).filter((e) => dagSleutels.has(e.date) && extraVraagtIngredienten(e)).map((e) => ({ recipeId: e.recipeId, extraServings: e.servings }));
    const plannedEntries = dagen.map((d) => dayEntry(d.key)).filter(dagVraagtIngredienten).concat(extraEntries).map((e) => {
      const recipe = recipes.find((r) => r.id === e.recipeId);
      if (!recipe) return null;
      if (e.extraServings) {
        return { recipe, scale: pakketSchaal(recipe, Number(e.extraServings) / (recipe.servings || 1)) };
      }
      const attendeeScale = isPremiumOn("householdRSVP") && e.attendees && e.attendees.length ? e.attendees.length / (recipe.servings || 1) : 1;
      const scale = pakketSchaal(recipe, attendeeScale * (e.doublePortion ? 2 : 1));
      return { recipe, scale };
    }).filter(Boolean);
    if (!plannedEntries.length) {
      showToast("Er staan nog geen gerechten in het weekmenu.");
      return;
    }
    const totals = /* @__PURE__ */ new Map();
    const telOp = (naam, eenheid, hoeveelheid) => {
      const basis = norm(naam);
      for (const [sleutel, regel] of totals) {
        if (regel.basis !== basis) continue;
        const omgerekend = convertAmount(hoeveelheid, eenheid, regel.unit);
        if (omgerekend === null) continue;
        totals.set(sleutel, { ...regel, amount: round2(regel.amount + omgerekend) });
        return;
      }
      totals.set(`${basis}|${eenheid}`, {
        basis,
        name: naam,
        unit: eenheid,
        amount: round2(hoeveelheid)
      });
    };
    plannedEntries.forEach(({ recipe, scale }) => {
      recipe.ingredients.forEach((ing) => {
        telOp(ing.name, ing.unit, Number(ing.amount || 0) * scale);
      });
    });
    let nextShopping = shoppingList.map((s) => ({ ...s }));
    let addedCount = 0;
    totals.forEach((need) => {
      const regel = boodschapRegel(need, inventory);
      if (!regel) return;
      let idx = nextShopping.findIndex(
        (s) => namesMatch(s.name, regel.name) && (s.unit || "") === regel.unit
      );
      if (idx === -1) {
        idx = nextShopping.findIndex(
          (s) => namesMatch(s.name, regel.name) && convertAmount(1, s.unit, regel.unit) !== null
        );
      }
      if (idx > -1 && !nextShopping[idx].auto) return;
      const entry = {
        id: idx > -1 ? nextShopping[idx].id : uid(),
        ...regel,
        auto: true,
        checked: false
      };
      if (idx > -1) nextShopping[idx] = entry;
      else nextShopping.push(entry);
      addedCount += 1;
    });
    persist("shoppingList", nextShopping, setShoppingList);
    showToast(addedCount ? `Boodschappenlijst aangevuld met ${addedCount} product${addedCount > 1 ? "en" : ""} voor het weekmenu.` : "Je hebt al alles in huis voor het weekmenu \u2014 niets toegevoegd.");
  };
  const buildWeekRecipePrompt = (style, priorNames, recentNames, diets, saleNames, alGebruikt = [], afkeuren = [], soortOpdracht = "") => `${afkeuren.length || soortOpdracht ? `HARDE EIS \u2014 lees dit eerst en controleer je antwoord hieraan:
${soortOpdracht ? `\u2022 ${soortOpdracht}` : ""}
${afkeuren.length ? `\u2022 Deze producten worden in dit huishouden niet gegeten: ${afkeuren.join(", ")}. Ze mogen nergens in voorkomen \u2014 niet als hoofdingredi\xEBnt, niet in een saus, niet als garnering, en ook geen familieleden ervan (geen kabeljauw, geen tonijn, geen garnalen als er "vis" staat).` : ""}
Voldoet je gerecht hier niet aan, bedenk dan iets anders voordat je antwoordt.

` : ""}Je bent een menuplanner voor de kookboek-app "Pollepel". Bedenk \xE9\xE9n Nederlands AVONDETEN (hoofdgerecht voor het diner) in de stijl "${style.label}": ${style.description}.

Je hoeft je niet te beperken tot wat er in huis is \u2014 boodschappen doen hoort erbij. Kies gerust iets waarvoor nog ingredi\xEBnten gehaald moeten worden.

Belangrijk: dit is uitsluitend voor het avondeten. Bedenk GEEN ontbijt, lunch, tussendoortje, salade-als-bijgerecht of dessert \u2014 altijd een volwaardig hoofdgerecht dat je 's avonds warm opdient.
${priorNames.length ? `Deze gerechten staan al gepland deze week: ${priorNames.join(", ")}.
BELANGRIJK: zorg voor duidelijke afwisseling. Kies een \xE1nder hoofdingredi\xEBnt (niet weer kip als er al kip staat), een \xE1ndere bereidingswijze (niet weer gegrild, gebakken of geroosterd) en een \xE1ndere keukenstijl dan wat er al staat. Een week met drie keer "gegrilde kipfilet met groenten en een graansoort" is precies wat we niet willen.` : ""}
${alGebruikt.length ? `Deze ingredi\xEBnten komen deze week al voor: ${alGebruikt.join(", ")}. Gebruik andere groenten en een andere koolhydraatbron dan deze.` : ""}
Denk breed: stamppot, pasta, curry, soep met brood, ovenschotel, wok, rijstgerecht, Mexicaans, Indonesisch, Italiaans, Marokkaans. Niet altijd "eiwit met groenten en een graansoort" op een bord.
${recentNames.length ? `Dit is recent al gegeten (laatste 2 weken), bedenk liever iets anders voor afwisseling: ${recentNames.join(", ")}.` : ""}
${diets.length ? `Houd rekening met deze dieetwensen/allergie\xEBn in het huishouden: ${diets.join(", ")}. Het gerecht moet hier geschikt voor zijn.` : ""}
${afkeuren.length ? `Denk eraan: geen ${afkeuren.join(", ")}.` : ""}
${saleNames.length ? `Deze producten zijn nu in de aanbieding bij de supermarkt: ${saleNames.join(", ")}. Gebruik er waar mogelijk en passend \xE9\xE9n of meer van, voor een voordeliger boodschappenlijst.` : ""}

Antwoord ALLEEN met STRIKT GELDIGE, COMPACTE JSON (\xE9\xE9n regel, geen markdown-codeblok, geen uitleg) in dit format:
{"name":string,"emoji":"\xE9\xE9n relevante food-emoji","cookTime":integer(minuten),"servings":4,"ingredients":[{"name":string,"amount":number,"unit":\xE9\xE9n van "stuks"|"g"|"kg"|"ml"|"l"|"eetlepel"|"theelepel"|"snufje"}],"steps":[string,...],"diets":[zero of meer van ${JSON.stringify(DIET_TAGS)}]}

SCHRIJF ALLES IN HET NEDERLANDS. Geen Engelse woorden in de ingredi\xEBnten of de bereiding. Gebruik de namen die in een Nederlandse supermarkt en een Nederlands kookboek staan:
- paprika (niet bell pepper), lente-ui (niet spring onion), koriander (niet cilantro), courgette (niet zucchini), aubergine (niet eggplant)
- roerbakken (niet stir-fry), bakken, sudderen, smoren, blancheren
- garnering of afwerking (niet topping), dressing mag, maar liever "sausje"
- kikkererwten (niet chickpeas), pijnboompitten (niet pine nuts), zoete aardappel (niet sweet potato)
Schrijf ingredi\xEBntnamen voluit en correct gespeld: jasmijnrijst (niet jasrijst), zilvervliesrijst, cr\xE8me fra\xEEche, tagliatelle. Een verkeerd gespeld ingredi\xEBnt wordt niet herkend in de voorraad.

Houd het compact: maximaal 6 bereidingsstappen (kort, ~12 woorden per stap) en maximaal 9 ingredi\xEBnten. Basis zoals zout, peper en olie hoef je niet op te sommen.

CONTROLEER JEZELF VOORDAT JE ANTWOORDT. Loop je ingredi\xEBntenlijst na en vraag je bij elk product af: bestaat dit echt, en kan ik dit zo in een Nederlandse supermarkt vragen? Plak nooit twee producten aan elkaar tot een woord dat niet bestaat \u2014 "eendenaardappel", "kipbroccoli" en "roomspinazie" zijn geen producten. Zijn het er twee, schrijf ze dan als twee losse ingredi\xEBnten. Twijfel je over een naam, kies dan het gewonere woord.`;
  const [weekvoorstel, setWeekvoorstel] = useState(null);
  const voorstelContext = () => ({
    cookLog,
    weekmenu,
    inventory,
    preferences,
    consumptionLog,
    // Recepten voor een apparaat dat jullie niet hebben, doen niet mee (v104).
    recipes: recipes.filter((r) => kanMetApparaten(r, preferences && preferences.apparaten)),
    personen: (cooks || []).length || 1,
    vandaag: dateKey(/* @__PURE__ */ new Date())
  });
  const etersNu = etersVoorAvond({
    cooks,
    kinderen: preferences && preferences.kinderen || [],
    attendees: planDag ? ((weekmenu || {})[planDag] || {}).attendees : null
  });
  const voorstelVast = (dagen) => {
    const sleutels = new Set(dagen);
    return Object.keys(weekmenu || {}).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && !sleutels.has(k) && Math.abs((parseDateKey(k) - parseDateKey(dagen[0])) / 864e5) <= 10).map((k) => ({ dag: k, recipeId: (weekmenu[k] || {}).recipeId || null, leftoverItemId: (weekmenu[k] || {}).leftoverItemId || null })).filter((x) => x.recipeId);
  };
  const generatePatternWeekmenu = ({ scope }) => {
    const days = (scope === "empty" ? periodDays.filter((d) => isDayEmpty(d.key)) : periodDays).filter((d) => !d.isVerleden);
    if (!days.length) {
      showToast("Alle dagen zijn al ingevuld. Maak eerst een paar dagen leeg.");
      return;
    }
    const dagen = days.map((d) => d.key);
    const ctx = voorstelContext();
    if (!voorstelBasis(ctx).length) {
      showToast("Nog te weinig kookgeschiedenis. Kook eerst een paar keer, of geef recepten die jullie vaak eten een ster.");
      return;
    }
    const vast = voorstelVast(dagen);
    const voorstel = stelWeekVoor({ ...ctx, dagen, vast });
    setWeekvoorstel({ dagen, vast, voorstel, uitgesloten: {} });
  };
  const anderGerechtVoorDag = (dag) => {
    if (!weekvoorstel) return;
    const huidig = weekvoorstel.voorstel.find((x) => x.dag === dag);
    const uit = new Set(weekvoorstel.uitgesloten[dag] || []);
    if (huidig && huidig.leftoverItemId) uit.add("k:" + huidig.leftoverItemId);
    else if (huidig && huidig.recipeId) uit.add(huidig.recipeId);
    const nieuw = stelDagOpnieuwVoor({ ...voorstelContext(), dag, voorstel: weekvoorstel.voorstel, vast: weekvoorstel.vast, uitgesloten: uit });
    setWeekvoorstel({
      ...weekvoorstel,
      voorstel: weekvoorstel.voorstel.map((x) => x.dag === dag ? nieuw : x),
      uitgesloten: { ...weekvoorstel.uitgesloten, [dag]: uit }
    });
  };
  const andereWeekVoorstellen = () => {
    if (!weekvoorstel) return;
    const voorstel = stelWeekVoor({ ...voorstelContext(), dagen: weekvoorstel.dagen, vast: weekvoorstel.vast });
    setWeekvoorstel({ ...weekvoorstel, voorstel, uitgesloten: {} });
  };
  const weekvoorstelOvernemen = () => {
    if (!weekvoorstel) return;
    const next = { ...weekmenu };
    let n = 0, k = 0;
    weekvoorstel.voorstel.forEach((x) => {
      if (!x.recipeId) return;
      next[x.dag] = {
        ...dayEntry(x.dag),
        recipeId: x.recipeId,
        offNight: false,
        leftoverItemId: x.leftoverItemId || null,
        cookedAt: null,
        eatenAt: null,
        producedLeftoverId: null,
        cookSkipped: false
      };
      n++;
      if (x.leftoverItemId) k++;
    });
    setWeekvoorstel(null);
    if (!n) return;
    persist("weekmenu", next, setWeekmenu);
    showToast(`${n} ${n === 1 ? "dag" : "dagen"} ingevuld${k ? `, waarvan ${k} met een kliekje` : ""}.`);
  };
  const generateAIWeekmenu = async ({ styleId, scope }) => {
    const gevarieerd = styleId === "gevarieerd";
    const vasteStijl = MEAL_STYLES.find((s) => s.id === styleId) || MEAL_STYLES[0];
    const days = scope === "empty" ? periodDays.filter((d) => isDayEmpty(d.key)) : periodDays;
    const stijlVoorDag = (dag) => {
      if (!gevarieerd) return vasteStijl;
      const weekdag = dag.date ? dag.date.getDay() : 1;
      const verdeling = preferences.weekdayStyles && preferences.weekdayStyles.length === 7 ? preferences.weekdayStyles : GEVARIEERDE_VERDELING;
      const id = verdeling[weekdag];
      return MEAL_STYLES.find((s) => s.id === id) || vasteStijl;
    };
    if (!days.length) {
      setAiWeekError("Alle dagen zijn al ingevuld. Kies 'hele week' om ze te vervangen, of maak eerst dagen leeg.");
      return;
    }
    const twoWeeksAgo = Date.now() - 14 * 864e5;
    const recentNames = Array.from(new Set(
      cookLog.filter((e) => new Date(e.date).getTime() > twoWeeksAgo).map((e) => e.recipeName)
    )).slice(0, 15);
    const saleNames = inventory.filter((i) => i.onSale).map((i) => i.name);
    const alleAfkeuren = [...new Set(
      (preferences.dislikes || []).flatMap((d) => d.items || []).filter(Boolean)
    )];
    setAiWeekGenerating(true);
    setAiWeekError("");
    const newRecipes = [];
    const mislukt = [];
    let limietBereikt = false;
    let opeenvolgendeFouten = 0;
    let gestopt = false;
    const nextWeekmenu = { ...weekmenu };
    for (let i = 0; i < days.length; i++) {
      const dagStijl = stijlVoorDag(days[i]);
      setAiWeekProgress(`Gerecht ${i + 1} van ${days.length} bedenken (${dagStijl.label.toLowerCase()})\u2026`);
      try {
        const alGepland = periodDays.map((d) => dayEntry(d.key)).filter((e) => e && e.recipeId).map((e) => (recipes.find((r) => r.id === e.recipeId) || {}).name).filter(Boolean);
        const priorNames = [.../* @__PURE__ */ new Set([...alGepland, ...newRecipes.map((r) => r.name)])];
        const alGebruikt = [...new Set(
          periodDays.map((d) => dayEntry(d.key)).filter((e) => e && e.recipeId).flatMap((e) => {
            const r = recipes.find((x) => x.id === e.recipeId);
            return r ? (r.ingredients || []).map((ing) => ing.name) : [];
          }).concat(newRecipes.flatMap((r) => (r.ingredients || []).map((ing) => ing.name))).filter((naam) => !isPantryBasic(naam))
        )].slice(0, 25);
        const soorten = preferences.weekdaySoorten && preferences.weekdaySoorten.length === 7 ? preferences.weekdaySoorten : ["alles", "alles", "alles", "alles", "alles", "alles", "alles"];
        const weekdagVanDeze = days[i].date ? days[i].date.getDay() : 1;
        const soort = SOORTEN.find((s) => s.id === soorten[weekdagVanDeze]) || SOORTEN[0];
        const opdracht = buildWeekRecipePrompt(dagStijl, priorNames, recentNames, activeDietTags, saleNames, alGebruikt, alleAfkeuren, soort.opdracht);
        let raw;
        try {
          raw = await askClaude(opdracht, 4e3);
        } catch (eerste) {
          if (eerste.status === 429) throw eerste;
          console.warn(`Dag ${days[i].key}: eerste poging mislukt (${eerste.status || eerste.message}), opnieuw\u2026`);
          raw = await askClaude(opdracht, 4e3);
        }
        const parsed = sanitizeDraft(extractJson(raw));
        if (alleAfkeuren.length && parsed.ingredients.length) {
          const verboden = alleAfkeuren.filter(
            (afkeur) => parsed.ingredients.some((ing) => valtOnderAfkeur(ing.name, afkeur)) || valtOnderAfkeur(parsed.name || "", afkeur)
          );
          if (verboden.length) {
            console.warn(`Dag ${days[i].key}: bevat ${verboden.join(", ")} terwijl dat niet gegeten wordt. Geweigerd.`);
            mislukt.push({ dag: days[i].key, reden: `bevatte ${verboden.join(", ")}` });
            continue;
          }
        }
        const verzonnen = parsed.ingredients.map((ing) => ing.name).filter(lijktVerzonnen);
        if (verzonnen.length) {
          console.warn(`Dag ${days[i].key}: verdachte ingredi\xEBntnaam: ${verzonnen.join(", ")}`);
        }
        if (!parsed.ingredients.length || !parsed.steps.length) {
          const ruw = String(raw || "");
          console.error(
            `Dag ${days[i].key}: antwoord niet te gebruiken (${ruw.length} tekens, eindigt op "${ruw.slice(-40)}").`,
            ruw.slice(0, 300)
          );
          mislukt.push({ dag: days[i].key, reden: "onbruikbaar antwoord" });
          continue;
        }
        let recipeWithId;
        if (hasDataAPI) {
          const nieuwId = await window.dataAPI.recipes.create({ ...parsed, favorite: false, community: false });
          recipeWithId = { ...parsed, id: nieuwId, favorite: false, community: false };
        } else {
          recipeWithId = { ...parsed, id: uid(), favorite: false };
        }
        newRecipes.push(recipeWithId);
        opeenvolgendeFouten = 0;
        nextWeekmenu[days[i].key] = { ...dayEntry(days[i].key), recipeId: recipeWithId.id, cookedAt: null, eatenAt: null, producedLeftoverId: null, cookSkipped: false };
      } catch (e) {
        console.error(`Dag ${days[i].key} mislukt:`, e.status || "", e.message, e.body || "");
        if (e.status === 429) {
          mislukt.push({ dag: days[i].key, reden: "limiet" });
          limietBereikt = true;
          break;
        }
        mislukt.push({ dag: days[i].key, reden: e.message || "onbekende fout" });
        opeenvolgendeFouten += 1;
        if (opeenvolgendeFouten >= 3) {
          console.error("Drie mislukkingen op rij \u2014 gestopt.", e.status || "", e.message, e.body || "");
          gestopt = true;
          break;
        }
      }
    }
    setAiWeekGenerating(false);
    setAiWeekProgress("");
    if (!newRecipes.length && mislukt.length) {
      const alles404 = mislukt.length > 0 && mislukt.every((m) => String(m.reden).includes("niet gevonden"));
      setAiWeekError(limietBereikt ? "Je AI-tegoed voor deze maand is op. Met Pollepel Premium kun je hele weekmenu's laten bedenken." : alles404 ? "De AI-functie staat niet op de server. Controleer of netlify/functions/ask-claude.js is ge\xFCpload." : gestopt ? "De AI-hulp reageert niet. Probeer het later opnieuw \u2014 er is niets van je tegoed afgegaan." : "Er kwam geen bruikbaar recept terug. Probeer het zo nog eens.");
    }
    if (newRecipes.length) {
      if (hasDataAPI) setRecipes((prev) => [...prev, ...newRecipes]);
      else persist("recipes", [...recipes, ...newRecipes], setRecipes);
      persist("weekmenu", nextWeekmenu, setWeekmenu);
      setAiWeekOpen(false);
      const gelukt = newRecipes.length;
      if (mislukt.length === 0) {
        showToast(`${gelukt} AI-gerecht${gelukt > 1 ? "en" : ""} toegevoegd aan het weekmenu en het kookboek.`);
      } else if (limietBereikt) {
        showToast(`${gelukt} van de ${days.length} dagen gelukt. Daarna was je AI-tegoed voor deze maand op.`);
      } else {
        showToast(`${gelukt} van de ${days.length} dagen gelukt; ${mislukt.length} gaven geen bruikbaar recept.`);
      }
    } else {
      setAiWeekError("Kon geen AI-gerechten genereren \u2014 de AI-verbinding lijkt niet bereikbaar. Probeer het later opnieuw, of stel het weekmenu handmatig samen.");
    }
  };
  const exportBackup = () => {
    const data = { recipes, inventory, shoppingList, weekmenu, exportedAt: (/* @__PURE__ */ new Date()).toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pollepel-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Backup gedownload.");
  };
  const showWelcome = !loading && preferences && preferences.welcomeSeen !== true;
  if (loading) {
    return /* @__PURE__ */ jsx("div", { style: { minHeight: 500, display: "flex", alignItems: "center", justifyContent: "center", background: C.ceramic, fontFamily: FONT_BODY }, children: /* @__PURE__ */ jsx(PollepelLoader, { tekst: "Kookboek wordt geladen\u2026", size: 52, delay: 0 }) });
  }
  return /* @__PURE__ */ jsxs("div", { style: { fontFamily: FONT_BODY, background: C.ceramic, minHeight: "100dvh", maxWidth: 480, margin: "0 auto", position: "relative", paddingBottom: "calc(72px + env(safe-area-inset-bottom, 0px))" }, children: [
    /* @__PURE__ */ jsx("style", { children: `
        * { box-sizing: border-box; }
        input, select, textarea { font-size: 16px !important; }
        input:focus, textarea:focus, select:focus { outline: 2px solid ${C.mustard}; outline-offset: 1px; }
        button:focus-visible { outline: 2px solid ${C.mustard}; outline-offset: 2px; }
        @keyframes pollepelRoeren {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          /* Wie beweging heeft uitgezet krijgt een rustige pulsering. */
          @keyframes pollepelRoeren {
            0%, 100% { transform: rotate(0deg); opacity: 1; }
            50%      { transform: rotate(0deg); opacity: 0.45; }
          }
        }
        .no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; width: 0; height: 0; }
      ` }),
    showWelcome && /* @__PURE__ */ jsx(WelcomeTour, { onFinish: () => updatePreferences({ welcomeSeen: true }) }),
    avondKliekjesDag && /* @__PURE__ */ jsx(
      AvondKliekjesBlad,
      {
        dagSleutel: avondKliekjesDag,
        kliekjes: kliekjesOp(avondKliekjesDag),
        onEet: (keuzes) => {
          eetKliekjes(keuzes, avondKliekjesDag);
          setAvondKliekjesDag(null);
        },
        onClose: () => setAvondKliekjesDag(null)
      }
    ),
    extraVoorDag && (() => {
      const datum = typeof extraVoorDag === "string" ? extraVoorDag : extraVoorDag.datum;
      const dag = leesDag(weekmenu, datum) || {};
      const alOpDezeDag = [
        dag.leftoverItemId,
        ...extras.filter((e) => e.date === datum && e.kliekje).map((e) => e.leftoverItemId)
      ].filter(Boolean);
      return /* @__PURE__ */ jsx(
        ExtraToevoegenModal,
        {
          datum,
          beginTab: typeof extraVoorDag === "string" ? "recept" : extraVoorDag.tab || "recept",
          recipes,
          inventory,
          geplandOp: (id) => kliekjeVerwijzingen(id, weekmenu, extras),
          alOpDezeDag,
          onKies: voegExtraToe,
          onClose: () => setExtraVoorDag(null)
        }
      );
    })(),
    logboekOpen && /* @__PURE__ */ jsx(LogboekModal, { onClose: () => setLogboekOpen(false) }),
    controleOpen && /* @__PURE__ */ jsx(
      ControleModal,
      {
        bevindingen,
        onHerstel: herstelBevinding,
        onClose: () => setControleOpen(false)
      }
    ),
    koppelVoor && /* @__PURE__ */ jsx(
      KoppelModal,
      {
        ingredientNaam: koppelVoor.ingredientNaam,
        inventory,
        onKies: (item) => koppelIngredient(koppelVoor.recipeId, koppelVoor.ingredientNaam, item),
        onClose: () => setKoppelVoor(null)
      }
    ),
    calendarOpen && /* @__PURE__ */ jsx(AgendaModal, { token: household && household.calendar_token, onDownload: () => {
      exportWeekmenuToCalendar();
      setCalendarOpen(false);
    }, onClose: () => setCalendarOpen(false) }),
    shoppingPeriodChoice && /* @__PURE__ */ jsxs(Modal, { title: "Voor welke periode?", onClose: () => setShoppingPeriodChoice(null), children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Je hebt in meerdere periodes maaltijden gepland. Voor welke wil je boodschappen doen?" }),
      shoppingPeriodChoice.map((x) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => {
            const i = x.index;
            setShoppingPeriodChoice(null);
            generateWeekShoppingList(i);
          },
          style: {
            display: "block",
            width: "100%",
            textAlign: "left",
            cursor: "pointer",
            background: C.cardBg,
            border: `1px solid ${C.ceramicDark}`,
            borderRadius: 12,
            padding: "11px 13px",
            marginBottom: 8,
            fontFamily: FONT_BODY
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 600 }, children: periodeLabel(x.periode.start, x.periode.eind) }),
            /* @__PURE__ */ jsxs("div", { style: { fontSize: 12, color: C.inkSoft }, children: [
              x.aantal,
              " ",
              x.aantal === 1 ? "maaltijd" : "maaltijden",
              " gepland"
            ] })
          ]
        },
        x.periode.startKey
      ))
    ] }),
    saveError && /* @__PURE__ */ jsxs(
      "div",
      {
        role: "alert",
        style: {
          position: "fixed",
          left: 12,
          right: 12,
          bottom: 12,
          zIndex: 180,
          maxWidth: 460,
          margin: "0 auto",
          background: C.brick,
          color: leesbareInkt(C.brick),
          borderRadius: 12,
          padding: "11px 13px",
          display: "flex",
          alignItems: "center",
          gap: 10,
          boxShadow: "0 6px 20px rgba(0,0,0,0.18)"
        },
        children: [
          /* @__PURE__ */ jsx(AlertTriangle, { size: 17, style: { flexShrink: 0 } }),
          /* @__PURE__ */ jsx("span", { style: { flex: 1, fontSize: 14, lineHeight: 1.4 }, children: saveError.tekst || "Niet opgeslagen \u2014 je laatste wijziging is teruggedraaid." }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => {
                const fn = saveError.opnieuw;
                setSaveError(null);
                fn();
              },
              style: {
                background: C.cardBg,
                color: C.brick,
                border: "none",
                borderRadius: 10,
                padding: "7px 12px",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: FONT_BODY,
                flexShrink: 0
              },
              children: "Opnieuw"
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setSaveError(null),
              "aria-label": "Melding sluiten",
              style: { background: "none", border: "none", color: "inherit", opacity: 0.8, cursor: "pointer", padding: 0, flexShrink: 0 },
              children: /* @__PURE__ */ jsx(X, { size: 16 })
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: {
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "14px 16px 10px",
      background: C.paper
    }, children: [
      /* @__PURE__ */ jsx(LogoMark, { size: 21 }),
      /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 14.5, color: C.ink, letterSpacing: "-0.01em", flexShrink: 0 }, children: "Pollepel" }),
      saving && /* @__PURE__ */ jsx("span", { style: { marginLeft: 2, flexShrink: 0 }, children: /* @__PURE__ */ jsx(PollepelLoader, { size: 14, inline: true, delay: 0 }) }),
      /* @__PURE__ */ jsx("span", { style: { flex: 1 } }),
      household?.name && /* @__PURE__ */ jsx("span", { style: {
        fontSize: 11.5,
        color: C.inkSoft,
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        maxWidth: 150
      }, children: household.name }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setSettingsOpen(true),
          title: "Instellingen",
          "aria-label": "Instellingen",
          style: {
            background: C.ceramic,
            border: "none",
            borderRadius: "50%",
            width: 32,
            height: 32,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0
          },
          children: /* @__PURE__ */ jsx(Settings, { size: 15, color: C.inkSoft })
        }
      )
    ] }),
    isOffline && /* @__PURE__ */ jsxs("div", { style: { background: C.brick, color: leesbareInkt(C.brick), textAlign: "center", padding: "6px 10px", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }, children: [
      /* @__PURE__ */ jsx(WifiOff, { size: 13 }),
      " Geen internetverbinding \u2014 wijzigingen worden pas opgeslagen zodra je weer online bent."
    ] }),
    toast && /* @__PURE__ */ jsxs("div", { style: {
      margin: "8px 14px 0",
      background: C.cardBg,
      border: `1.5px solid ${C.sage}`,
      borderRadius: 12,
      padding: "10px 12px",
      display: "flex",
      gap: 8,
      alignItems: "flex-start",
      fontSize: 13,
      color: C.ink
    }, children: [
      /* @__PURE__ */ jsx(CheckCircle2, { size: 18, color: C.sage, style: { flexShrink: 0, marginTop: 1 } }),
      /* @__PURE__ */ jsx("span", { children: toast })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { padding: 14 }, children: [
      (tab === "weekmenu" || tab === "kookboek" && !openRecipe) && /* @__PURE__ */ jsx(OntdooiStrook, { herinneringen: ontdooiLijst, onGedaan: markeerOntdooid }),
      tab === "weekmenu" && /* @__PURE__ */ jsx(MaandStrook, { overzicht: maandOverzicht(cookLog) }),
      tab === "kookboek" && !openRecipe && !cookingSessions.length && /* @__PURE__ */ jsx(
        VanavondStrook,
        {
          entry: vanavondEntry,
          recipe: vanavondRecept,
          readiness: vanavondMaakbaarheid,
          cookNaam: (vanavondEntry || {}).cook,
          alGekookt: vanavondAlGekookt || !!(vanavondEntry && vanavondEntry.eatenAt),
          inventory,
          extraKliekjes: kliekjesOp(dateKey(/* @__PURE__ */ new Date())).filter((k) => k.item.id !== (vanavondEntry || {}).leftoverItemId),
          onOpenKliekjes: () => openAvondKliekjes(dateKey(/* @__PURE__ */ new Date())),
          onKliekjeVraag: () => setKliekjeVraagDag(dateKey(/* @__PURE__ */ new Date())),
          onFoto: vanavondRecept && recipes.some((r) => r.id === vanavondRecept.id) ? () => setFotoVoorRecept(vanavondRecept.id) : null,
          onOordeel: vanavondRecept && recipes.some((r) => r.id === vanavondRecept.id) ? zetOordeel : null,
          onOpen: (id) => {
            const lid = (vanavondEntry || {}).leftoverItemId || null;
            if (lid && kliekjesOp(dateKey(/* @__PURE__ */ new Date())).length > 1) {
              openAvondKliekjes(dateKey(/* @__PURE__ */ new Date()));
              return;
            }
            openRecipeVanuit(id, { dag: dateKey(/* @__PURE__ */ new Date()), leftoverId: lid, dubbel: (vanavondEntry || {}).doublePortion });
          },
          onVerrasMe: verrasMeVanavond,
          onNaarWeekmenu: () => setTab("weekmenu")
        }
      ),
      agvOpen && /* @__PURE__ */ jsx(
        AgvModal,
        {
          inventory,
          standaardPersonen: etersNu.personen,
          standaardKinderen: etersNu.kinderen,
          onClose: () => {
            setAgvOpen(false);
            setPlanDag(null);
          },
          onMaak: (draft) => {
            setAgvOpen(false);
            setEditingRecipe(draft);
            showToast("Kijk het recept na en tik op Opslaan.");
          },
          onSpannender: (start) => {
            setAgvOpen(false);
            setIdeeenStart(start);
          }
        }
      ),
      ideeenStart && /* @__PURE__ */ jsx(
        SouschefIdeeenModal,
        {
          inventory,
          preferences,
          start: ideeenStart.items ? ideeenStart : null,
          standaardPersonen: etersNu.personen,
          standaardKinderen: etersNu.kinderen,
          askClaude,
          onClose: () => {
            setIdeeenStart(null);
            setPlanDag(null);
          },
          onKies: (idee) => {
            setIdeeenStart(null);
            setEditingRecipe({
              name: idee.name,
              emoji: suggestEmoji(idee.name),
              cookTime: idee.cookTime,
              servings: idee.servings,
              ingredients: idee.ingredients.map((ing) => {
                const m = findInventoryMatch(inventory, ing);
                return m ? { ...ing, inventoryItemId: m.id } : ing;
              }),
              steps: idee.steps,
              notes: idee.kort ? `Bedacht door de souschef: ${idee.kort}` : "Bedacht door de souschef."
            });
            showToast("Kijk het recept na en tik op Opslaan. Wat je mist zet je daarna vanuit het recept op je lijst.");
          }
        }
      ),
      !openRecipe && /* @__PURE__ */ jsx(
        KookMelding,
        {
          sessies: cookingSessions,
          currentUserName,
          onOpen: (id) => openRecipeVanuit(id, { naarKookboek: true })
        }
      ),
      tab === "kookboek" && !openRecipe && /* @__PURE__ */ jsx(
        KookboekView,
        {
          recipes: filteredRecipes,
          allRecipes: recipes,
          view: bookView,
          setView: setBookView,
          cookLog,
          query,
          setQuery,
          favOnly,
          setFavOnly,
          maxCookTime,
          setMaxCookTime,
          dietOnly,
          setDietOnly,
          activeDietTags,
          bookMode,
          setBookMode,
          inventory,
          onOpen: (id) => openRecipeVanuit(id),
          onToggleFav: toggleFavorite,
          onNew: () => setEditingRecipe({}),
          onIdeeen: () => setIdeeenStart({}),
          onAgv: () => setAgvOpen(true),
          onImport: () => {
            setImportError("");
            setImportOpen(true);
          },
          onDuplicate: duplicateToMyBook,
          showToast
        }
      ),
      tab === "kookboek" && openRecipe && /* @__PURE__ */ jsx(
        RecipeDetail,
        {
          recipe: openRecipe,
          isMine: openRecipeIsMine,
          onBack: () => openRecipeVanuit(null),
          onToggleFav: () => toggleFavorite(openRecipe.id),
          onToggleCommunity: () => toggleCommunity(openRecipe.id),
          onEdit: () => setEditingRecipe(openRecipe),
          onDelete: () => deleteRecipe(openRecipe.id),
          onFoto: () => setFotoVoorRecept(openRecipe.id),
          onCook: (scale, overrides, metVervangers) => cookRecipe(metVervangers || openRecipe, scale, overrides, cookDayContext),
          onOordeel: zetOordeel,
          dagAlGekooktOp: cookDayContext ? (leesDag(weekmenu, cookDayContext) || {}).cookedAt || null : null,
          onUndoCook: cookDayContext ? () => undoCook(cookDayContext) : null,
          autoStartKoken,
          onAutoStartGedaan: () => setAutoStartKoken(false),
          onKliekjeVraag: cookDayContext && (leesDag(weekmenu, cookDayContext) || {}).cookedAt && !(leesDag(weekmenu, cookDayContext) || {}).producedLeftoverId ? () => setKliekjeVraagDag(cookDayContext) : null,
          onDuplicate: () => duplicateToMyBook(openRecipe.id),
          onAddLeftover: kliekjeVanuitRecept,
          onGeenKliekje: geenKliekjeVanuitRecept,
          onAddFreezerPortion: addFreezerPortion,
          onAskSousChef: askSousChef,
          isPremiumOn,
          inventory,
          showToast,
          dislikeWarnings: getRecipeDislikeWarnings(openRecipe),
          doublePortionDefault,
          onAddMissingToShopping: (scale, metVervangers) => addMissingToShopping(metVervangers || openRecipe, scale),
          onStartCooking: (personen) => startCookingSession(openRecipe, personen),
          onKoppel: (naam) => setKoppelVoor({ recipeId: openRecipe.id, ingredientNaam: naam }),
          cookLog,
          toonBakjesTip: !preferences.containerNumbering && !preferences.containerHintSeen,
          onBakjesTipGezien: () => updatePreferences({ containerHintSeen: true }),
          nummertBakjes: !!preferences.containerNumbering,
          bakjesVoor,
          onNummerenAan: () => updatePreferences({ containerNumbering: true, containerHintSeen: true }),
          onPlanOpDag: (r) => setPlanRecept(r),
          leftoverItem: leftoverContext ? inventory.find((i) => i.id === leftoverContext) : null,
          onEatLeftover: (porties, bakjes) => {
            eatLeftover(leftoverContext, porties, openRecipe, bakjes, cookDayContext);
            openRecipeVanuit(null);
          },
          onRecalculateNutrition: () => recalculateNutrition(openRecipe.id),
          nutritionBusy
        }
      ),
      tab === "voorraad" && /* @__PURE__ */ jsx(
        VoorraadView,
        {
          inventory,
          recipes,
          categories: orderedCategories,
          consumptionLog,
          isPremiumOn,
          onEdit: setEditingItem,
          onNew: () => setEditingItem({}),
          onDelete: deleteInventoryItem,
          kliekjePlanning: (id) => kliekjeVerwijzingen(id, weekmenu, extras),
          nummertBakjes: !!preferences.containerNumbering,
          onScan: () => setScanOpen(true),
          onOpenRecipe: openVanuitWeekmenu,
          ernstigeBevindingen: bevindingen.filter((b) => b.ernst === "hoog").length,
          onOpenControle: () => setControleOpen(true),
          onOpenShelfPhoto: () => {
            setShelfScanError("");
            setShelfScanResults([]);
            setShelfPhotoOpen(true);
          },
          onOpenListPhoto: () => {
            setListScanError("");
            setListScanResults([]);
            setListScanSource("");
            setListPhotoOpen(true);
          }
        }
      ),
      tab === "boodschappen" && /* @__PURE__ */ jsx(
        BoodschappenView,
        {
          aanbiedingen,
          list: shoppingList,
          categories: orderedCategories,
          inventory,
          indeling: boodschapStreep,
          rondes: winkelrondes,
          onKiesRonde: (invId, naam, keuze) => setRondeKeuze({ invId, naam, keuze }),
          onToggle: toggleChecked,
          onRemove: removeShoppingItem,
          onAddManual: addManualItem,
          onChangeAmount: changeShoppingAmount,
          onHerzie: herzieGeboekt,
          onKeurGoed: keurBoekingGoed,
          onVerplaats: verplaatsBoeking,
          onBoekIn: boekInVoorraadEenheid,
          onSetAmount: setShoppingAmount,
          onProcess: processChecked
        }
      ),
      tab === "weekmenu" && /* @__PURE__ */ jsx(
        WeekmenuView,
        {
          consumptionLog,
          extras,
          personsPerPortion: preferences.personsPerPortion || 1,
          onSetPersonsPerPortion: (v) => updatePreferences({ personsPerPortion: v }),
          onOpenAvondKliekjes: (dag) => openAvondKliekjes(dag),
          onAddExtra: (dag, tab2) => setExtraVoorDag(tab2 ? { datum: dag, tab: tab2 } : dag),
          onRemoveExtra: verwijderExtra,
          periodDays,
          periods,
          periodIndex,
          onPeriodChange: setPeriodIndex,
          weekmenu,
          recipes,
          cooks,
          inventory,
          isPremiumOn,
          onPickDay: setPickerDay,
          onPickCook: setCookDay,
          onPickAttendees: setAttendeesDay,
          onSetDoublePortion: setDayDoublePortion,
          onClearDay: clearDay,
          onGenerate: vraagPeriodeVoorLijst,
          onAIGenerate: () => {
            setAiWeekError("");
            setAiWeekOpen(true);
          },
          onPatternGenerate: () => generatePatternWeekmenu({ scope: "empty" }),
          onDuplicate: duplicateWeekmenu,
          onApplyTemplate: applyWeekmenuTemplate,
          onShuffle: shuffleWeekmenu,
          onOpenRecipe: openVanuitWeekmenu,
          onExportCalendar: () => setCalendarOpen(true),
          onQuickPlan: quickPlanExpiring,
          onKliekjeVraag: (dagSleutel) => setKliekjeVraagDag(dagSleutel),
          onNietGekookt: markeerNietGekookt
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { style: {
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      margin: "0 auto",
      width: "100%",
      maxWidth: 480,
      background: C.paper,
      borderTop: `1px solid ${C.ceramicDark}`,
      display: "flex",
      // Onderaan ruimte voor de streep van het thuisscherm op nieuwere iPhones,
      // anders valt die over de tabbladen heen.
      padding: "8px 4px calc(8px + env(safe-area-inset-bottom, 0px))",
      // Vlak en recht. De ronding plus schaduw maakte er een zwevende kaart
      // van; in Keukenlicht is de balk gewoon de onderkant van het papier.
      borderRadius: 0,
      zIndex: 40
    }, children: [
      /* @__PURE__ */ jsx(TabButton, { icon: /* @__PURE__ */ jsx(ChefHat, { size: 18 }), label: "Kookboek", active: tab === "kookboek", onClick: () => {
        setTab("kookboek");
        openRecipeVanuit(null);
      } }),
      /* @__PURE__ */ jsx(TabButton, { icon: /* @__PURE__ */ jsx(CalendarDays, { size: 18 }), label: "Weekmenu", active: tab === "weekmenu", onClick: () => setTab("weekmenu") }),
      /* @__PURE__ */ jsx(TabButton, { icon: /* @__PURE__ */ jsx(Package, { size: 18 }), label: "Voorraad", active: tab === "voorraad", onClick: () => setTab("voorraad"), badge: lowStockCount || null, badgeTone: "warn" }),
      /* @__PURE__ */ jsx(TabButton, { icon: /* @__PURE__ */ jsx(ShoppingCart, { size: 18 }), label: "Boodschappen", active: tab === "boodschappen", onClick: () => setTab("boodschappen"), badge: shoppingCount || null, badgeTone: "mustard" })
    ] }),
    pickerDay && /* @__PURE__ */ jsx(
      RecipePickerModal,
      {
        recipes,
        inventory,
        onPick: (recipeId, leftoverItemId) => setDayRecipe(pickerDay, recipeId, leftoverItemId),
        onPickOffNight: () => setDayOffNight(pickerDay),
        onIdeeen: () => {
          setPlanDag(pickerDay);
          setPickerDay(null);
          setIdeeenStart({});
        },
        onAgv: () => {
          setPlanDag(pickerDay);
          setPickerDay(null);
          setAgvOpen(true);
        },
        onClose: () => setPickerDay(null)
      }
    ),
    cookDay && /* @__PURE__ */ jsx(
      CookPickerModal,
      {
        cooks,
        current: dayEntry(cookDay)?.cook || "",
        onPick: (name) => setDayCook(cookDay, name),
        onAddCook: addCook,
        onRemoveCook: removeCook,
        onClose: () => setCookDay(null)
      }
    ),
    attendeesDay && /* @__PURE__ */ jsx(
      AttendeesPickerModal,
      {
        cooks,
        current: dayEntry(attendeesDay)?.attendees || [],
        onSave: (names) => setDayAttendees(attendeesDay, names),
        onAddCook: addCook,
        onClose: () => setAttendeesDay(null)
      }
    ),
    settingsOpen && /* @__PURE__ */ jsx(
      SettingsModal,
      {
        household,
        members,
        preferences,
        cooks,
        onRename: onRenameHousehold,
        onLogout,
        onOpenMagnet: () => {
          setSettingsOpen(false);
          setPrintCardOpen(true);
        },
        onOpenTabletMode: () => {
          setSettingsOpen(false);
          setTabletModeOpen(true);
        },
        onShowWelcome: () => {
          setSettingsOpen(false);
          updatePreferences({ welcomeSeen: false });
        },
        onExportBackup: exportBackup,
        onToggleDarkMode: toggleDarkMode,
        onSetWinkeldagen: (hoofd, extra) => {
          updatePreferences({ shoppingDay: hoofd, shoppingDaysExtra: extra });
          setPeriodIndex(0);
        },
        onSetContainerNumbering: (v) => updatePreferences({ containerNumbering: v }),
        onSetContainerCount: (v) => updatePreferences({ containerCount: v }),
        onSetPersonsPerPortion: (v) => updatePreferences({ personsPerPortion: v }),
        onSetApparaten: (v) => updatePreferences({ apparaten: v }),
        onSetWinkels: (v) => updatePreferences({ winkels: v }),
        onSetKinderen: (v) => updatePreferences({ kinderen: v }),
        onOpenControle: () => {
          setSettingsOpen(false);
          setControleOpen(true);
        },
        onOpenLogboek: () => {
          setSettingsOpen(false);
          setLogboekOpen(true);
        },
        aantalBevindingen: bevindingen.length,
        heeftPremium,
        dataConsent,
        onSetDataConsent: zetDataConsent,
        onSetHouseholdFacts: zetHuishoudFeiten,
        huishoudFeiten,
        onMoveCategoryOrder: moveCategoryOrder,
        onUpdateCookDiets: updateCookDiets,
        onUpdateCookDislikes: updateCookDislikes,
        onTogglePremium: togglePremiumFeature,
        onClose: () => setSettingsOpen(false)
      }
    ),
    rondeKeuze && /* @__PURE__ */ jsx(
      RondeKeuzeBlad,
      {
        naam: rondeKeuze.naam,
        keuze: rondeKeuze.keuze,
        onKies: (waarde) => zetRondeKeuze(rondeKeuze.invId, waarde),
        onClose: () => setRondeKeuze(null)
      }
    ),
    delenRecept && (() => {
      const dr = recipes.find((r) => r.id === delenRecept);
      if (!dr) return null;
      return /* @__PURE__ */ jsx(
        DelenBlad,
        {
          recipe: dr,
          onMetFoto: () => deelRecept(dr.id, true, true),
          onZonderFoto: () => deelRecept(dr.id, true, false),
          onClose: () => setDelenRecept(null)
        }
      );
    })(),
    fotoVoorRecept && (() => {
      const fr = recipes.find((r) => r.id === fotoVoorRecept);
      if (!fr) return null;
      return /* @__PURE__ */ jsx(
        FotoBronBlad,
        {
          recipe: fr,
          heeftFoto: !!fr.photoUrl || !!fr.photoPath,
          bezig: fotoBezig,
          onBestand: (file) => fotoBestandOpslaan(fr.id, file),
          onAdres: (adres) => fotoAdresOpslaan(fr.id, adres),
          onWeg: () => fotoWeghalen(fr.id),
          onClose: () => setFotoVoorRecept(null)
        }
      );
    })(),
    planRecept && /* @__PURE__ */ jsx(
      DagKiezerModal,
      {
        recept: planRecept,
        weekmenu,
        recipes,
        periods,
        startPeriode: periodIndex,
        onKies: (dagSleutel) => planGerechtOpDag(planRecept.id, dagSleutel),
        onClose: () => setPlanRecept(null)
      }
    ),
    printCardOpen && /* @__PURE__ */ jsx(FridgeMagnetView, { household, onClose: () => setPrintCardOpen(false) }),
    tabletModeOpen && /* @__PURE__ */ jsx(
      TabletModeView,
      {
        inventory,
        onConsume: consumeInventoryItem,
        onRestock: restockInventoryItem,
        onCreate: saveInventoryItem,
        onClose: () => setTabletModeOpen(false)
      }
    ),
    shelfPhotoOpen && /* @__PURE__ */ jsx(
      ShelfPhotoModal,
      {
        scanning: shelfScanning,
        error: shelfScanError,
        results: shelfScanResults,
        onScan: scanShelfPhoto,
        onToggleInclude: toggleShelfResultInclude,
        onApply: applyShelfScanResults,
        onClose: () => setShelfPhotoOpen(false)
      }
    ),
    listPhotoOpen && /* @__PURE__ */ jsx(
      ListPhotoModal,
      {
        scanning: listScanning,
        error: listScanError,
        results: listScanResults,
        bron: listScanSource,
        onScan: scanListPhoto,
        onBeslis: beslisListItem,
        onWijzig: wijzigListItem,
        onApply: applyListScanResults,
        onClose: () => {
          setListPhotoOpen(false);
          setListScanResults([]);
        }
      }
    ),
    kliekjeVraagDag && (() => {
      const dag = leesDag(weekmenu, kliekjeVraagDag) || {};
      const recept = recipes.find((r) => r.id === dag.recipeId);
      if (!recept) return null;
      return /* @__PURE__ */ jsxs(Modal, { title: recept.name, onClose: () => setKliekjeVraagDag(null), children: [
        /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: 0 }, children: [
          "Gekookt ",
          gekooktOmschrijving(dag.cookedAt),
          ". Wat je nu bewaart blijft houdbaar gerekend vanaf dat moment."
        ] }),
        /* @__PURE__ */ jsx(
          KliekjeVraag,
          {
            gekooktOp: dag.cookedAt,
            toonBakjesTip: !preferences.containerNumbering && !preferences.containerHintSeen,
            nummertBakjes: !!preferences.containerNumbering,
            bakjesVoor,
            onNummerenAan: () => updatePreferences({ containerNumbering: true, containerHintSeen: true }),
            compact: true,
            onBewaar: (porties, plek) => {
              bewaarKliekjeVoorDag(kliekjeVraagDag, porties, plek);
              if (!preferences.containerNumbering && !preferences.containerHintSeen) {
                updatePreferences({ containerHintSeen: true });
              }
            },
            onNiets: () => geenKliekjeVoorDag(kliekjeVraagDag)
          }
        )
      ] });
    })(),
    listAfvinkVraag && /* @__PURE__ */ jsxs(Modal, { title: "Van je boodschappenlijst halen?", onClose: () => bevestigAfvinken(false), children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: [
        "Deze ",
        listAfvinkVraag.items.length,
        " ",
        listAfvinkVraag.items.length === 1 ? "staat" : "staan",
        " ook nog op je boodschappenlijst. Je hebt ze net in je voorraad gezet \u2014 mogen ze van de lijst af?"
      ] }),
      /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, padding: "6px 0", marginBottom: 14, maxHeight: 200, overflowY: "auto" }, children: listAfvinkVraag.items.map((s) => /* @__PURE__ */ jsxs("div", { style: { padding: "5px 12px", fontSize: 13, color: C.ink }, children: [
        s.name,
        " ",
        /* @__PURE__ */ jsxs("span", { style: { color: C.inkSoft, fontFamily: FONT_MONO, fontSize: 11 }, children: [
          s.amount,
          " ",
          s.unit
        ] })
      ] }, s.id)) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: () => bevestigAfvinken(true), children: [
          /* @__PURE__ */ jsx(Check, { size: 16 }),
          " Ja, van de lijst af"
        ] }) }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => bevestigAfvinken(false), children: "Laat staan" })
      ] })
    ] }),
    editingRecipe !== null && /* @__PURE__ */ jsx(
      RecipeForm,
      {
        initial: editingRecipe,
        onFoto: editingRecipe.id ? () => {
          setEditingRecipe(null);
          setFotoVoorRecept(editingRecipe.id);
        } : null,
        inventoryNames: [.../* @__PURE__ */ new Set([...inventory.map((i) => i.name), ...COMMON_GROCERY_ITEMS])],
        inventoryItems: inventory,
        onImport: () => {
          setEditingRecipe(null);
          setImportError("");
          setImportOpen(true);
        },
        onCancel: () => {
          setEditingRecipe(null);
          setPlanDag(null);
        },
        onSave: saveRecipe
      }
    ),
    editingItem !== null && /* @__PURE__ */ jsx(
      InventoryForm,
      {
        consumptionLog,
        inventory,
        nummertBakjes: !!preferences.containerNumbering,
        bakjesAantal: Number(preferences.containerCount) || 40,
        initial: editingItem,
        onCancel: () => setEditingItem(null),
        onSave: saveInventoryItem
      }
    ),
    importOpen && /* @__PURE__ */ jsx(
      ImportModal,
      {
        importing,
        error: importError,
        onCancel: () => setImportOpen(false),
        onImportText: importFromText,
        onImportUrl: importFromUrl,
        onImportPhoto: importFromPhoto
      }
    ),
    scanOpen && /* @__PURE__ */ jsx(
      ScanModal,
      {
        inventory,
        onClose: () => setScanOpen(false),
        onConsume: consumeInventoryItem,
        onRestock: restockInventoryItem,
        onCreate: saveInventoryItem
      }
    ),
    weekvoorstel && /* @__PURE__ */ jsx(
      WeekvoorstelModal,
      {
        voorstel: weekvoorstel.voorstel,
        recipes,
        inventory,
        onAnder: anderGerechtVoorDag,
        onAndereWeek: andereWeekVoorstellen,
        onOvernemen: weekvoorstelOvernemen,
        onClose: () => setWeekvoorstel(null)
      }
    ),
    aiWeekOpen && /* @__PURE__ */ jsx(
      AIWeekmenuModal,
      {
        generating: aiWeekGenerating,
        progress: aiWeekProgress,
        error: aiWeekError,
        onCancel: () => setAiWeekOpen(false),
        onGenerate: generateAIWeekmenu,
        weekdayStyles: preferences.weekdayStyles,
        onSetWeekdayStyles: (v) => updatePreferences({ weekdayStyles: v }),
        weekdaySoorten: preferences.weekdaySoorten,
        onSetWeekdaySoorten: (v) => updatePreferences({ weekdaySoorten: v })
      }
    )
  ] });
}
function TabButton({ icon, label, active, onClick, badge, badgeTone = "warn" }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      onClick,
      style: {
        flex: 1,
        background: "transparent",
        border: "none",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "4px 2px",
        position: "relative",
        color: active ? C.blue : C.inkSoft
      },
      children: [
        /* @__PURE__ */ jsxs("div", { style: { position: "relative" }, children: [
          icon,
          badge && /* @__PURE__ */ jsx("span", { style: {
            position: "absolute",
            top: -6,
            right: -10,
            background: badgeTone === "warn" ? C.brick : C.mustard,
            color: leesbareInkt(badgeTone === "warn" ? C.brick : C.mustard),
            fontSize: 11,
            fontFamily: FONT_MONO,
            borderRadius: 20,
            padding: "1px 5px",
            lineHeight: "13px"
          }, children: badge })
        ] }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 11, fontWeight: active ? 700 : 500 }, children: label })
      ]
    }
  );
}
function SeasonalAndSurpriseBar({ recipes, inventory, onOpen, showToast }) {
  const seasonal = useMemo(() => getSeasonalRecipeSuggestions(recipes).slice(0, 4), [recipes]);
  const monthName = (/* @__PURE__ */ new Date()).toLocaleDateString("nl-NL", { month: "long" });
  const [lastPickId, setLastPickId] = useState(null);
  const surpriseMe = () => {
    const makeable = recipes.filter((r) => recipeReadiness(r, inventory).complete);
    let incomplete = false;
    let pool = makeable;
    if (!pool.length && recipes.length) {
      const scored = recipes.map((r) => ({ r, missing: recipeReadiness(r, inventory).missing.length })).sort((a, b) => a.missing - b.missing);
      const fewest = scored[0].missing;
      pool = scored.filter((s) => s.missing === fewest).map((s) => s.r);
      incomplete = true;
    }
    if (!pool.length) return;
    let pick;
    if (pool.length === 1) {
      pick = pool[0];
    } else {
      const choices = pool.filter((r) => r.id !== lastPickId);
      const finalPool = choices.length ? choices : pool;
      pick = finalPool[Math.floor(Math.random() * finalPool.length)];
    }
    if (showToast) {
      const { missing } = recipeReadiness(pick, inventory);
      if (missing.length) {
        showToast(`${pick.name}: hiervoor mis je nog ${missing.join(", ")}.`);
      } else if (pool.length === 1 && !incomplete) {
        showToast("Dit is nu het enige gerecht dat volledig met je voorraad te maken is \u2014 voeg meer voorraad toe voor meer variatie.");
      }
    }
    setLastPickId(pick.id);
    onOpen(pick.id);
  };
  return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: surpriseMe,
        style: {
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          background: C.mustard,
          color: leesbareInkt(C.mustard),
          border: "none",
          borderRadius: 12,
          padding: "11px",
          fontWeight: 700,
          fontSize: 14,
          cursor: "pointer",
          marginBottom: 10
        },
        children: [
          /* @__PURE__ */ jsx(Shuffle, { size: 16 }),
          " Verras me! (kijkt naar je voorraad)"
        ]
      }
    ),
    seasonal.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.successBg, border: "none", borderRadius: 12, padding: 12 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 14 }, children: "\u{1F331}" }),
        /* @__PURE__ */ jsxs("span", { style: { fontSize: 13, fontWeight: 700, color: C.sage }, children: [
          "Nu in seizoen (",
          monthName,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "no-scrollbar", style: { display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }, children: seasonal.map(({ recipe, matches }) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onOpen(recipe.id),
          style: { flexShrink: 0, background: C.cardBg, border: `1px solid ${C.sage}`, borderRadius: 12, padding: "8px 10px", cursor: "pointer", textAlign: "left", minWidth: 130 },
          children: [
            /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, fontWeight: 600, color: C.ink }, children: [
              recipe.emoji || "\u{1F37D}\uFE0F",
              " ",
              recipe.name
            ] }),
            /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 2 }, children: [
              "met ",
              matches.slice(0, 2).join(", ")
            ] })
          ]
        },
        recipe.id
      )) })
    ] })
  ] });
}
function KookboekView({ recipes, allRecipes, cookLog, query, setQuery, favOnly, setFavOnly, maxCookTime, setMaxCookTime, dietOnly, setDietOnly, activeDietTags, bookMode, setBookMode, view, setView, inventory, onOpen, onToggleFav, onNew, onIdeeen = null, onAgv = null, onImport, onDuplicate, showToast }) {
  const [plusOpen, setPlusOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const zoekt = query.trim().length > 0;
  const tellingen = useMemo(() => {
    const eigen = allRecipes || [];
    return {
      alles: eigen.length,
      kan: eigen.filter((r) => recipeReadiness(r, inventory).complete).length,
      favoriet: eigen.filter((r) => r.favorite).length,
      seizoen: getSeasonalRecipeSuggestions(eigen).length
    };
  }, [allRecipes, inventory]);
  const INGANGEN = [
    { key: "alles", label: "Alles", telling: tellingen.alles },
    { key: "kan", label: "\u{1F373} Kan ik maken", telling: tellingen.kan },
    { key: "favoriet", label: "\u2605 Favoriet", telling: tellingen.favoriet },
    { key: "seizoen", label: "\u{1F331} Seizoen", telling: tellingen.seizoen }
  ];
  const chip = (actief, inhoud, onClick, gedimd) => /* @__PURE__ */ jsx(
    "button",
    {
      onClick,
      style: {
        flexShrink: 0,
        borderRadius: 20,
        padding: "9px 14px",
        minHeight: 38,
        fontSize: 13,
        fontWeight: actief ? 700 : 500,
        cursor: "pointer",
        fontFamily: FONT_BODY,
        whiteSpace: "nowrap",
        background: actief ? C.blueBtn : "transparent",
        color: actief ? C.blueBtnInk : gedimd ? C.inkSoft : C.ink,
        border: `1px solid ${actief ? C.blueBtn : C.ceramicDark}`,
        opacity: gedimd && !actief ? 0.6 : 1
      },
      children: inhoud
    },
    inhoud
  );
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 11 }, children: [
      /* @__PURE__ */ jsx("span", { style: { ...TYPE.kop, color: C.ink }, children: "Kookboek" }),
      /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 10.5, color: C.inkSoft }, children: [
        tellingen.alles,
        " ",
        tellingen.alles === 1 ? "gerecht" : "gerechten"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, marginBottom: 10 }, children: /* @__PURE__ */ jsxs("div", { style: { flex: 1, position: "relative" }, children: [
      /* @__PURE__ */ jsx(Search, { size: 15, color: C.inkSoft, style: { position: "absolute", left: 10, top: 13 } }),
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: { ...inputStyle, paddingLeft: 30 },
          placeholder: "Zoek een gerecht\u2026",
          value: query,
          onChange: (e) => setQuery(e.target.value)
        }
      )
    ] }) }),
    /* @__PURE__ */ jsx("div", { style: {
      position: "sticky",
      top: 0,
      zIndex: 20,
      background: C.paper,
      paddingTop: 4,
      paddingBottom: 8,
      marginBottom: 4,
      borderBottom: `1px solid ${C.ceramic}`
    }, children: /* @__PURE__ */ jsxs("div", { className: "no-scrollbar", style: { display: "flex", gap: 7, overflowX: "auto" }, children: [
      INGANGEN.map(
        (i) => chip(
          view === i.key && bookMode === "mine",
          zoekt ? i.label : `${i.label} ${i.telling}`,
          () => {
            setBookMode("mine");
            setView(i.key);
          },
          i.telling === 0
        )
      ),
      /* @__PURE__ */ jsx("span", { style: { flexShrink: 0, width: 1, background: C.ceramicDark, margin: "4px 2px" } }),
      chip(bookMode === "community", "Community", () => setBookMode("community")),
      chip(bookMode === "history", "Historie", () => setBookMode("history")),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setFilterOpen(true),
          "aria-label": "Meer filters",
          style: {
            flexShrink: 0,
            borderRadius: 20,
            padding: "9px 12px",
            minHeight: 38,
            cursor: "pointer",
            background: dietOnly || maxCookTime ? C.sage : "transparent",
            border: `1px solid ${dietOnly || maxCookTime ? C.sage : C.ceramicDark}`,
            display: "flex",
            alignItems: "center"
          },
          children: /* @__PURE__ */ jsx(SlidersHorizontal, { size: 15, color: dietOnly || maxCookTime ? leesbareInkt(C.sage) : C.inkSoft })
        }
      )
    ] }) }),
    filterOpen && /* @__PURE__ */ jsxs(Modal, { title: "Filteren", onClose: () => setFilterOpen(false), children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 8 }, children: "Kooktijd" }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 }, children: [["Alles", null], ["Tot 20 min", 20], ["Tot 45 min", 45]].map(([label, val]) => /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setMaxCookTime(val),
          style: {
            padding: "8px 12px",
            minHeight: 34,
            borderRadius: 20,
            fontSize: 12.5,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            background: maxCookTime === val ? C.blue : C.cardBg,
            color: maxCookTime === val ? "#fff" : C.ink,
            border: `1.5px solid ${maxCookTime === val ? C.blue : C.borderTint}`
          },
          children: label
        },
        label
      )) }),
      activeDietTags && activeDietTags.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 8 }, children: "Dieetwensen" }),
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setDietOnly((v) => !v),
            style: {
              width: "100%",
              textAlign: "left",
              padding: "11px 13px",
              borderRadius: 12,
              cursor: "pointer",
              fontFamily: FONT_BODY,
              fontSize: 13,
              marginBottom: 16,
              background: dietOnly ? C.sage : C.cardBg,
              color: dietOnly ? "#fff" : C.ink,
              border: `1.5px solid ${dietOnly ? C.sage : C.borderTint}`
            },
            children: [
              "Alleen wat past bij ",
              activeDietTags.join(", ")
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx(PrimaryButton, { full: true, onClick: () => setFilterOpen(false), children: "Klaar" })
    ] }),
    bookMode === "history" ? /* @__PURE__ */ jsx(CookHistoryList, { cookLog, onOpen }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      view === "kan" && bookMode === "mine" && (() => {
        const compleet = recipes.filter((r) => recipeReadiness(r, inventory).complete);
        return compleet.length === 0 && recipes.length > 0 ? /* @__PURE__ */ jsx("div", { style: { background: C.noteBg, border: `1px solid ${C.mustard}`, borderRadius: 12, padding: "10px 12px", marginBottom: 12, fontSize: 12.5, color: C.ink, lineHeight: 1.5 }, children: "Op dit moment is niets helemaal compleet. Deze komen het dichtst in de buurt." }) : null;
      })(),
      /* @__PURE__ */ jsx("div", { style: { borderTop: `1px solid ${C.ceramicDark}` }, children: recipes.map((r, idx) => {
        const readiness = recipeReadiness(r, inventory);
        const vorige = idx > 0 ? recipes[idx - 1] : null;
        const toonScheiding = view === "kan" && bookMode === "mine" && idx > 0 && !readiness.complete && vorige && recipeReadiness(vorige, inventory).complete;
        const staat = readiness.relevant === 0 ? null : readiness.complete ? { tekst: "alles in huis", kleur: C.sage } : readiness.missing.length === 0 ? { tekst: "voorraad onzeker", kleur: C.inkSoft } : readiness.missing.length === 1 ? { tekst: `nog ${readiness.missing[0].toLowerCase()}`, kleur: C.brick } : { tekst: `nog ${readiness.missing.length} nodig`, kleur: C.brick };
        return /* @__PURE__ */ jsxs(React.Fragment, { children: [
          toonScheiding && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 9, padding: "12px 2px 8px" }, children: [
            /* @__PURE__ */ jsx("span", { style: { height: 1, background: C.ceramicDark, flex: 1 } }),
            /* @__PURE__ */ jsx("span", { style: { ...TYPE.label, color: C.inkSoft }, children: "Bijna compleet" }),
            /* @__PURE__ */ jsx("span", { style: { height: 1, background: C.ceramicDark, flex: 1 } })
          ] }),
          /* @__PURE__ */ jsxs(
            "div",
            {
              onClick: () => onOpen(r.id),
              style: {
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "11px 2px",
                borderBottom: `1px solid ${C.ceramicDark}`,
                cursor: "pointer",
                minHeight: 62
              },
              children: [
                /* @__PURE__ */ jsx(TileThumb, { recipe: r, size: "rij" }),
                /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
                  /* @__PURE__ */ jsx("div", { style: { ...TYPE.kop, fontSize: 15.5, color: C.ink, lineHeight: 1.22, wordBreak: "break-word" }, children: r.name }),
                  /* @__PURE__ */ jsxs("div", { style: { fontSize: 11.5, color: C.inkSoft, marginTop: 2 }, children: [
                    r.cookTime,
                    " min",
                    staat && /* @__PURE__ */ jsxs(Fragment, { children: [
                      " \xB7 ",
                      /* @__PURE__ */ jsx("span", { style: { color: staat.kleur }, children: staat.tekst })
                    ] }),
                    r.community && bookMode === "mine" && /* @__PURE__ */ jsx(Fragment, { children: " \xB7 gedeeld" })
                  ] })
                ] }),
                bookMode === "mine" ? /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: (e) => {
                      e.stopPropagation();
                      onToggleFav(r.id);
                    },
                    "aria-label": r.favorite ? "Haal uit favorieten" : "Zet bij favorieten",
                    style: { background: "none", border: "none", cursor: "pointer", flexShrink: 0, padding: 6, margin: -6 },
                    children: /* @__PURE__ */ jsx(Star, { size: 17, fill: r.favorite ? C.mustard : "none", color: r.favorite ? C.mustard : C.inkSoft })
                  }
                ) : /* @__PURE__ */ jsxs(
                  "button",
                  {
                    onClick: (e) => {
                      e.stopPropagation();
                      onDuplicate(r.id);
                    },
                    style: { flexShrink: 0, padding: "7px 11px", borderRadius: 20, border: "none", background: C.mustard, color: leesbareInkt(C.mustard), fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 },
                    children: [
                      /* @__PURE__ */ jsx(Plus, { size: 12 }),
                      " Voeg toe"
                    ]
                  }
                )
              ]
            }
          )
        ] }, r.id);
      }) }),
      recipes.length === 0 && bookMode === "community" && /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: "40px 10px", color: C.inkSoft, fontSize: 13 }, children: [
        /* @__PURE__ */ jsx(Users, { size: 26, color: C.inkSoft, style: { marginBottom: 8 } }),
        /* @__PURE__ */ jsx("p", { children: "Nog geen gedeelde recepten. Open een recept in je eigen kookboek en tik op het community-icoon om als eerste iets te delen." })
      ] }),
      recipes.length === 0 && bookMode === "mine" && /* @__PURE__ */ jsx("div", { style: { textAlign: "center", padding: "36px 14px", color: C.inkSoft, fontSize: 13, lineHeight: 1.55 }, children: zoekt ? /* @__PURE__ */ jsxs(Fragment, { children: [
        "Geen gerecht gevonden voor \u201C",
        query,
        "\u201D."
      ] }) : view === "favoriet" ? /* @__PURE__ */ jsx(Fragment, { children: "Nog geen favorieten. Tik op de ster bij een recept om het hier te bewaren." }) : view === "seizoen" ? /* @__PURE__ */ jsx(Fragment, { children: "Geen van je recepten gebruikt typische producten van deze maand." }) : view === "kan" ? /* @__PURE__ */ jsx(Fragment, { children: "Je kunt op dit moment niets volledig maken. Vul je voorraad aan, of kijk bij \u201CAlles\u201D wat er dichtbij komt." }) : /* @__PURE__ */ jsx(Fragment, { children: "Je kookboek is nog leeg. Tik op de plusknop om je eerste recept toe te voegen." }) }),
      bookMode === "mine" && plusOpen && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { onClick: () => setPlusOpen(false), "aria-hidden": "true", style: { position: "fixed", inset: 0, background: "rgba(43,36,25,0.45)", zIndex: 59 } }),
        /* @__PURE__ */ jsx("div", { role: "menu", style: {
          position: "fixed",
          right: 16,
          zIndex: 61,
          bottom: "calc(152px + env(safe-area-inset-bottom, 0px))",
          width: 270,
          maxWidth: "calc(100vw - 32px)",
          background: C.cardBg,
          borderRadius: 18,
          padding: 8,
          boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
          display: "flex",
          flexDirection: "column"
        }, children: [
          onIdeeen && { soort: "ideeen", titel: "Iets van je voorraad", uitleg: "3 idee\xEBn van de souschef", doe: onIdeeen },
          onAgv && { soort: "agv", titel: "AGV'tje", uitleg: "aardappel, groente, vlees", doe: onAgv },
          { soort: "nieuw", titel: "Nieuw recept", uitleg: "zelf invullen, link of foto", doe: onNew, lijn: true }
        ].filter(Boolean).map((o) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
          o.lijn && (onIdeeen || onAgv) && /* @__PURE__ */ jsx("div", { style: { height: 1, background: C.ceramicDark, margin: "4px 10px" } }),
          /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "menuitem",
              onClick: () => {
                setPlusOpen(false);
                o.doe();
              },
              style: { display: "flex", alignItems: "center", gap: 12, minHeight: 56, padding: "8px 10px", border: "none", background: "transparent", borderRadius: 12, textAlign: "left", fontFamily: FONT_BODY, color: C.ink, cursor: "pointer" },
              children: [
                /* @__PURE__ */ jsx("span", { style: { color: C.blue, display: "flex" }, children: /* @__PURE__ */ jsx(MaakIcoon, { soort: o.soort }) }),
                /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column" }, children: [
                  /* @__PURE__ */ jsx("span", { style: { fontSize: 15, fontWeight: 600 }, children: o.titel }),
                  /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.inkSoft }, children: o.uitleg })
                ] })
              ]
            }
          )
        ] }, o.soort)) })
      ] }),
      bookMode === "mine" && /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onIdeeen || onAgv ? setPlusOpen((v) => !v) : onNew(),
          "aria-label": plusOpen ? "Menu sluiten" : "Nieuw recept toevoegen",
          "aria-expanded": plusOpen,
          style: {
            // Dicht: 45, boven de onderbalk (40) maar onder elk venster (50),
            // anders dekt hij af wat rechtsonder in een venster staat (v112).
            // Open: 62, boven zijn eigen waas (59) en menu (61).
            position: "fixed",
            right: 16,
            zIndex: plusOpen ? 62 : 45,
            bottom: "calc(84px + env(safe-area-inset-bottom, 0px))",
            width: 56,
            height: 56,
            borderRadius: 24,
            border: "none",
            background: C.blueBtn,
            color: C.blueBtnInk,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 14px rgba(21,44,72,0.28)"
          },
          children: plusOpen ? /* @__PURE__ */ jsx(X, { size: 24 }) : /* @__PURE__ */ jsx(Plus, { size: 26 })
        }
      )
    ] })
  ] });
}
function CookHistoryList({ cookLog, onOpen }) {
  const counts = useMemo(() => {
    const map = {};
    cookLog.forEach((e) => {
      map[e.recipeId] = (map[e.recipeId] || 0) + 1;
    });
    return map;
  }, [cookLog]);
  if (!cookLog.length) {
    return /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: "40px 10px", color: C.inkSoft, fontSize: 13 }, children: [
      /* @__PURE__ */ jsx(Clock, { size: 26, color: C.inkSoft, style: { marginBottom: 8 } }),
      /* @__PURE__ */ jsx("p", { children: 'Nog geen kookgeschiedenis. Zodra je "Ik heb dit gekookt" gebruikt, verschijnt het hier.' })
    ] });
  }
  return /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}` }, children: cookLog.map((entry, idx) => /* @__PURE__ */ jsxs(
    "div",
    {
      onClick: () => onOpen(entry.recipeId),
      style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderBottom: idx < cookLog.length - 1 ? `1px solid ${C.ceramic}` : "none", cursor: "pointer" },
      children: [
        /* @__PURE__ */ jsx("div", { style: { width: 32, height: 32, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }, children: entry.emoji || "\u{1F37D}\uFE0F" }),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1 }, children: [
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 14, color: C.ink }, children: [
            entry.leftover ? "\u{1F371} " : "",
            entry.recipeName
          ] }),
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
            new Date(entry.date).toLocaleDateString("nl-NL", { day: "numeric", month: "short" }),
            entry.leftover ? " \xB7 als kliekje" : ` \xB7 ${entry.servings} pers.`,
            !entry.leftover && counts[entry.recipeId] > 1 && ` \xB7 ${counts[entry.recipeId]}x gemaakt`
          ] })
        ] })
      ]
    },
    entry.id
  )) });
}
function SousChefModal({ recipe, onAsk, onClose }) {
  const [question, setQuestion] = useState("");
  const [thread, setThread] = useState([]);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const submit = async () => {
    const q = question.trim();
    if (!q || asking) return;
    setThread((t) => [...t, { role: "user", text: q }]);
    setQuestion("");
    setAsking(true);
    setError("");
    try {
      const answer = await onAsk(recipe, q);
      setThread((t) => [...t, { role: "chef", text: answer.trim() || "Hmm, daar heb ik geen goed antwoord op \u2014 probeer het anders te vragen." }]);
    } catch (e) {
      setError("Kon de souschef niet bereiken. Controleer je verbinding en probeer het opnieuw.");
    } finally {
      setAsking(false);
    }
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "AI-souschef", onClose, wide: true, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Stel een vraag over dit recept \u2014 bijv. een vervanging voor een ingredi\xEBnt dat je niet hebt." }),
    thread.length > 0 && /* @__PURE__ */ jsx("div", { style: { maxHeight: 280, overflowY: "auto", marginBottom: 12 }, children: thread.map((msg, idx) => /* @__PURE__ */ jsx("div", { style: { display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", marginBottom: 8 }, children: /* @__PURE__ */ jsxs("div", { style: {
      maxWidth: "85%",
      padding: "9px 12px",
      borderRadius: 12,
      background: msg.role === "user" ? C.blue : C.cardBg,
      color: msg.role === "user" ? "#fff" : C.ink,
      border: msg.role === "user" ? "none" : `1px solid ${C.ceramicDark}`,
      fontSize: 13,
      lineHeight: 1.4
    }, children: [
      msg.role === "chef" && /* @__PURE__ */ jsx("span", { style: { marginRight: 5 }, children: "\u{1F468}\u200D\u{1F373}" }),
      msg.text
    ] }) }, idx)) }),
    asking && /* @__PURE__ */ jsx("div", { style: { marginBottom: 10 }, children: /* @__PURE__ */ jsx(PollepelLoader, { tekst: "Souschef denkt na\u2026", size: 22, inline: true }) }),
    error && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.brick, marginTop: -4, marginBottom: 10 }, children: error }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: inputStyle,
          placeholder: "Bijv. Kan ik room vervangen door melk?",
          value: question,
          onChange: (e) => setQuestion(e.target.value),
          onKeyDown: (e) => e.key === "Enter" && submit()
        }
      ),
      /* @__PURE__ */ jsx(PrimaryButton, { onClick: submit, disabled: !question.trim() || asking, children: /* @__PURE__ */ jsx(Sparkles, { size: 16 }) })
    ] })
  ] });
}
function nutritionFingerprint(recipe) {
  return (recipe.ingredients || []).map((i) => `${(i.name || "").toLowerCase()}|${i.amount}|${i.unit}`).join("~") + `#${recipe.servings || 1}`;
}
function NutritionLabel({ recipe, isMine, onRecalculate, busy }) {
  const [showDetails, setShowDetails] = useState(false);
  const n = recipe.nutrition;
  if (!n) {
    return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 14, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, marginBottom: isMine ? 8 : 0 }, children: "Voedingswaarden nog niet berekend." }),
      isMine && /* @__PURE__ */ jsxs(GhostButton, { onClick: onRecalculate, disabled: busy, full: true, children: [
        busy && /* @__PURE__ */ jsx(PollepelLoader, { size: 16, inline: true, delay: 0 }),
        busy ? "Bezig met berekenen\u2026" : "Bereken voedingswaarden"
      ] })
    ] });
  }
  const stale = n.fingerprint && n.fingerprint !== nutritionFingerprint(recipe);
  const r1 = (v) => Math.round((v || 0) * 10) / 10;
  const rows = [
    ["Energie", `${Math.round(n.kcal || 0)} kcal`],
    ["Eiwitten", `${r1(n.proteinG)} g`],
    ["Koolhydraten", `${r1(n.carbsG)} g`, `waarvan suikers ${r1(n.sugarsG)} g`],
    ["Vezels", `${r1(n.fiberG)} g`],
    ["Vet", `${r1(n.fatG)} g`, `waarvan verzadigd ${r1(n.saturatedFatG)} g`],
    ["Zout", `${r1(n.saltG)} g`]
  ];
  return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${stale ? C.brick : C.borderTint}`, borderRadius: 12, padding: 14, marginBottom: 16 }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8, gap: 8 }, children: [
      /* @__PURE__ */ jsx("h3", { style: { fontFamily: FONT_DISPLAY, fontSize: 14, margin: 0 }, children: "Voedingswaarden per portie" }),
      isMine && /* @__PURE__ */ jsx("button", { onClick: onRecalculate, disabled: busy, style: { background: "none", border: "none", cursor: busy ? "default" : "pointer", color: C.blue, fontSize: 12, fontWeight: 600, padding: 0, flexShrink: 0 }, children: busy ? "Bezig\u2026" : "Opnieuw berekenen" })
    ] }),
    stale && /* @__PURE__ */ jsx("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 10, padding: "7px 9px", marginBottom: 8, fontSize: 12, color: C.brick }, children: "\u26A0\uFE0F Het recept is gewijzigd na deze berekening \u2014 de waarden kloppen mogelijk niet meer." }),
    rows.map(([label, value, sub], idx) => /* @__PURE__ */ jsxs("div", { style: { padding: "5px 0", borderBottom: idx < rows.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13 }, children: [
        /* @__PURE__ */ jsx("span", { children: label }),
        /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, color: C.ink, fontWeight: 600 }, children: value })
      ] }),
      sub && /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 1 }, children: sub })
    ] }, idx)),
    n.unmatched && n.unmatched.length > 0 && /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 8 }, children: typeof n.coverage === "number" && n.coverage < 70 ? `\u26A0\uFE0F Ruwe schatting \u2014 een groot deel van het recept kon niet worden herkend (${n.coverage}% van het gewicht meegerekend). Niet meegeteld: ${n.unmatched.join(", ")}` : `Gedeeltelijke schatting \u2014 niet meegerekend: ${n.unmatched.join(", ")}` }),
    n.matched && n.matched.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setShowDetails((v) => !v),
          style: { background: "none", border: "none", padding: 0, marginTop: 8, cursor: "pointer", color: C.blue, fontSize: 12, fontWeight: 600 },
          children: [
            showDetails ? "Verberg" : "Toon",
            " welke producten zijn gebruikt"
          ]
        }
      ),
      showDetails && /* @__PURE__ */ jsx("div", { style: { marginTop: 6, borderTop: `1px solid ${C.ceramic}`, paddingTop: 6 }, children: n.matched.map((m, idx) => /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, padding: "2px 0" }, children: [
        /* @__PURE__ */ jsx("strong", { style: { color: C.ink }, children: m.ingredient }),
        " (",
        m.grams,
        " g) \u2192 ",
        m.nevo
      ] }, idx)) })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 8, lineHeight: 1.4 }, children: "Gebaseerd op gegevens van NEVO-online versie 2025/9.0, RIVM, Bilthoven." })
  ] });
}
function DagKiezerModal({ recept, weekmenu, recipes, periods, startPeriode = 0, onKies, onClose }) {
  const [periodeIndex, setPeriodeIndex] = useState(Math.min(startPeriode, Math.max(0, periods.length - 1)));
  const [gekozen, setGekozen] = useState(null);
  const vandaagKey = dateKey(/* @__PURE__ */ new Date());
  const periode = periods[periodeIndex] || periods[0];
  const dagen = (periode ? periode.dagen : []).map((d) => {
    const key = dateKey(d);
    const entry = leesDag(weekmenu, key);
    const bezetRecept = entry && entry.recipeId ? recipes.find((r) => r.id === entry.recipeId) : null;
    return {
      key,
      date: d,
      kort: DAG_KORT[d.getDay()],
      dagnummer: d.getDate(),
      isVandaag: key === vandaagKey,
      isVerleden: key < vandaagKey,
      vrijeAvond: !!(entry && entry.offNight),
      gekooktAl: !!(entry && (entry.cookedAt || entry.eatenAt)),
      bezetNaam: bezetRecept ? bezetRecept.name : entry && entry.recipeId ? "Een gerecht" : null
    };
  });
  const gekozenDag = dagen.find((d) => d.key === gekozen) || null;
  const vervangt = gekozenDag && gekozenDag.bezetNaam;
  const volleDatum = (d) => `${DAG_LANG[d.date.getDay()]} ${d.dagnummer} ${MAAND_LANG[d.date.getMonth()]}`;
  return /* @__PURE__ */ jsxs(Modal, { title: "Wanneer eten we dit?", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, margin: "0 0 14px" }, children: recept ? recept.name : "" }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6, marginBottom: 13 }, children: periods.map((p, i) => {
      const aan = i === periodeIndex;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => {
            setPeriodeIndex(i);
            setGekozen(null);
          },
          style: {
            flex: 1,
            padding: "7px 2px",
            borderRadius: 10,
            cursor: "pointer",
            minHeight: 44,
            border: `1.5px solid ${aan ? C.blue : C.borderTint}`,
            background: aan ? C.blueBtn : C.cardBg,
            color: aan ? C.blueBtnInk : C.inkSoft,
            fontFamily: FONT_BODY,
            fontSize: 10.5,
            lineHeight: 1.3
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontWeight: aan ? 700 : 500 }, children: i === 0 ? "Deze week" : i === 1 ? "Volgende" : `Week ${i + 1}` }),
            /* @__PURE__ */ jsx("div", { style: { fontFamily: FONT_MONO, fontSize: 9, opacity: 0.85 }, children: kortDatum(p.start) })
          ]
        },
        p.startKey
      );
    }) }),
    /* @__PURE__ */ jsx("div", { style: { border: `1px solid ${C.ceramicDark}`, borderRadius: 12, overflow: "hidden", background: C.cardBg }, children: dagen.map((d, idx) => {
      const aan = d.key === gekozen;
      const uit = d.isVerleden && !d.isVandaag;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          disabled: uit,
          onClick: () => setGekozen(aan ? null : d.key),
          style: {
            display: "flex",
            alignItems: "center",
            gap: 11,
            width: "100%",
            minHeight: 52,
            padding: "10px 12px",
            cursor: uit ? "default" : "pointer",
            textAlign: "left",
            background: aan ? C.successBg : "none",
            border: "none",
            borderBottom: idx < dagen.length - 1 ? `1px solid ${C.ceramic}` : "none",
            opacity: uit ? 0.45 : 1,
            fontFamily: FONT_BODY
          },
          children: [
            /* @__PURE__ */ jsxs("span", { style: { width: 34, flexShrink: 0 }, children: [
              /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13, fontWeight: 600, color: C.ink }, children: d.kort }),
              /* @__PURE__ */ jsx("span", { style: { display: "block", fontFamily: FONT_MONO, fontSize: 9.5, color: C.inkSoft }, children: d.dagnummer })
            ] }),
            /* @__PURE__ */ jsx("span", { style: { flex: 1, fontSize: 12.5, color: d.bezetNaam ? C.ink : C.sage }, children: d.vrijeAvond ? /* @__PURE__ */ jsx("span", { style: { color: C.inkSoft }, children: "Vrije avond" }) : d.bezetNaam ? /* @__PURE__ */ jsxs(Fragment, { children: [
              d.bezetNaam,
              d.gekooktAl && /* @__PURE__ */ jsx("span", { style: { color: C.inkSoft }, children: " \xB7 gekookt" })
            ] }) : "Nog vrij" }),
            /* @__PURE__ */ jsx("span", { style: {
              width: 19,
              height: 19,
              borderRadius: "50%",
              flexShrink: 0,
              border: `1.5px solid ${aan ? C.blue : C.inkSoft}`,
              background: aan ? C.blueBtn : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }, children: aan && /* @__PURE__ */ jsx(Check, { size: 11, color: C.blueBtnInk, strokeWidth: 3.5 }) })
          ]
        },
        d.key
      );
    }) }),
    vervangt && /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.mustardDeep, margin: "10px 0 0", lineHeight: 1.45 }, children: [
      "Op die dag staat nu ",
      /* @__PURE__ */ jsx("strong", { children: gekozenDag.bezetNaam }),
      ". Die wordt vervangen.",
      gekozenDag.gekooktAl && " Let op: die avond is al afgeboekt \u2014 je voorraad blijft zoals hij is."
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 14 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, disabled: !gekozenDag, onClick: () => onKies(gekozenDag.key), children: [
      /* @__PURE__ */ jsx(CalendarDays, { size: 15 }),
      gekozenDag ? `Inplannen op ${volleDatum(gekozenDag)}` : "Kies eerst een dag"
    ] }) })
  ] });
}
function KliekjeVraag({ gekooktOp, toonBakjesTip, nummertBakjes = false, bakjesVoor = null, onNummerenAan = null, onBewaar, onNiets, compact = false }) {
  const [porties, setPorties] = useState(0);
  const [bewaarplek, setBewaarplek] = useState("koelkast");
  const dagenOver = (() => {
    if (bewaarplek !== "koelkast" || !gekooktOp) return null;
    const verstreken = Math.floor((Date.now() - new Date(gekooktOp).getTime()) / 864e5);
    return 3 - Math.max(0, verstreken);
  })();
  return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${C.mustard}`, borderRadius: 12, padding: 12 }, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, margin: "0 0 10px", color: C.ink }, children: "Is er iets van dit gerecht overgebleven?" }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 10 }, children: [
      /* @__PURE__ */ jsx("button", { "aria-label": "Minder porties", onClick: () => setPorties((p) => Math.max(0, p - 1)), style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" }, children: /* @__PURE__ */ jsx(Minus, { size: 14 }) }),
      /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: 15, minWidth: 90, textAlign: "center" }, children: porties === 0 ? "Niets over" : `${porties} portie${porties > 1 ? "s" : ""}` }),
      /* @__PURE__ */ jsx("button", { "aria-label": "Meer porties", onClick: () => setPorties((p) => p + 1), style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" }, children: /* @__PURE__ */ jsx(Plus, { size: 14 }) })
    ] }),
    porties > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginBottom: 6 }, children: "Waar bewaar je het?" }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, marginBottom: 12 }, children: [
        ["koelkast", "\u2744\uFE0F Koelkast", dagenOver == null ? "eet binnen 3 dagen op" : dagenOver > 0 ? `nog ${dagenOver} ${dagenOver === 1 ? "dag" : "dagen"} houdbaar` : "let op: dit is al te oud"],
        ["vriezer", "\u{1F9CA} Vriezer", "houdbaar tot 3 maanden"]
      ].map(([waarde, label, uitleg]) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setBewaarplek(waarde),
          style: {
            flex: 1,
            padding: "10px 8px",
            borderRadius: 12,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            textAlign: "center",
            minHeight: 44,
            background: bewaarplek === waarde ? C.blue : C.cardBg,
            color: bewaarplek === waarde ? "#fff" : C.ink,
            border: `1.5px solid ${bewaarplek === waarde ? C.blue : C.borderTint}`
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600 }, children: label }),
            /* @__PURE__ */ jsx("div", { style: { fontSize: 11, opacity: 0.85, marginTop: 1 }, children: uitleg })
          ]
        },
        waarde
      )) })
    ] }),
    porties > 0 && bewaarplek === "vriezer" && nummertBakjes && (() => {
      const nummers = bakjesVoor ? bakjesVoor(porties) : [];
      if (!nummers.length) {
        return /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.brick, margin: "0 0 10px", lineHeight: 1.45, background: C.warnBg, borderRadius: 10, padding: "8px 10px" }, children: "Alle genummerde bakjes zijn in gebruik. Dit wordt bewaard zonder nummer." });
      }
      return /* @__PURE__ */ jsxs("div", { style: { margin: "0 0 10px", background: C.noteBg, border: "none", borderRadius: 12, padding: "9px 11px" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, color: C.ink, fontWeight: 600 }, children: [
          "Pak bakje ",
          bakjesTekst(nummers)
        ] }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C.inkSoft, marginTop: 2 }, children: nummers.length < porties ? `Er zijn maar ${nummers.length} vrije nummers voor ${porties} porties.` : "Schrijf dit nummer op het bakje, dan weet je later wat erin zit." })
      ] });
    })(),
    porties > 0 && bewaarplek === "vriezer" && !nummertBakjes && toonBakjesTip && /* @__PURE__ */ jsxs("div", { style: { margin: "0 0 10px", background: C.paper, borderRadius: 10, padding: "9px 11px" }, children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11.5, color: C.inkSoft, margin: 0, lineHeight: 1.45 }, children: "Werk je met genummerde bakjes? Dan zegt Pollepel welk nummer je moet pakken, en onthoudt hij wat erin zit." }),
      onNummerenAan && /* @__PURE__ */ jsx("div", { style: { marginTop: 7 }, children: /* @__PURE__ */ jsx(GhostButton, { onClick: onNummerenAan, children: "Nummeren aanzetten" }) })
    ] }),
    porties > 0 && bewaarplek === "koelkast" && nummertBakjes && /* @__PURE__ */ jsx("p", { style: { fontSize: 11.5, color: C.inkSoft, margin: "0 0 10px", lineHeight: 1.45 }, children: "Geen bakjenummer nodig: dit eet je binnen een paar dagen op." }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx(PrimaryButton, { tone: "mustard", onClick: () => porties > 0 ? onBewaar(porties, bewaarplek) : onNiets(), children: porties > 0 ? "Bewaren" : compact ? "Niets over" : "Klaar" }),
      porties > 0 && /* @__PURE__ */ jsx(GhostButton, { onClick: onNiets, children: "Overslaan" })
    ] })
  ] });
}
function RecipeDetail({ recipe, isMine = true, onOordeel = null, onBack, onToggleFav, onToggleCommunity, onEdit, onDelete, onCook, onDuplicate, onAddLeftover, onAddFreezerPortion, onAskSousChef, isPremiumOn, inventory, showToast, dislikeWarnings, doublePortionDefault, onAddMissingToShopping, onStartCooking, onKoppel, leftoverItem, onEatLeftover, cookLog = [], toonBakjesTip, onBakjesTipGezien, nummertBakjes = false, bakjesVoor = null, onNummerenAan = null, onPlanOpDag = null, onGeenKliekje = null, onRecalculateNutrition, nutritionBusy, dagAlGekooktOp = null, onUndoCook, onKliekjeVraag, autoStartKoken = false, onAutoStartGedaan, onFoto = null }) {
  const [confirmCook, setConfirmCook] = useState(false);
  const [usedAmounts, setUsedAmounts] = useState({});
  const [eatPortions, setEatPortions] = useState(1);
  const [gekozenBakjes, setGekozenBakjes] = useState([]);
  const vandaagGekookt = !!(cookLog || []).some(
    (e) => e.recipeId === recipe.id && String(e.date).slice(0, 10) === (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
  );
  const [wantDoublePortion, setWantDoublePortion] = useState(!!doublePortionDefault);
  useEffect(() => {
    setWantDoublePortion(!!doublePortionDefault);
  }, [doublePortionDefault, recipe?.id]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [servings, setServings] = useState(recipe.servings);
  const [keepAwake, setKeepAwake] = useState(false);
  const [sousChefOpen, setSousChefOpen] = useState(false);
  const [timers, setTimers] = useState([]);
  const [timerTick, setTimerTick] = useState(0);
  const audioCtxRef = React.useRef(null);
  const ensureAudioContext = () => {
    if (!audioCtxRef.current) {
      const Ctx = typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext);
      if (Ctx) {
        try {
          audioCtxRef.current = new Ctx();
        } catch (e) {
        }
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {
      });
    }
  };
  const playTimerSound = () => {
    try {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      [0, 0.32, 0.64].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(1e-3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, ctx.currentTime + delay + 0.28);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.3);
      });
    } catch (e) {
      console.error("Timer-geluid afspelen mislukt:", e);
    }
  };
  const startTimer = (minutes, label) => {
    if (!minutes || minutes <= 0) return;
    ensureAudioContext();
    setTimers((prev) => [...prev, { id: uid(), label: label || `${minutes} min`, endTime: Date.now() + minutes * 6e4, notified: false }]);
  };
  const cancelTimer = (id) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  };
  useEffect(() => {
    if (!timers.length) return;
    const iv = setInterval(() => setTimerTick((t) => t + 1), 1e3);
    return () => clearInterval(iv);
  }, [timers.length]);
  useEffect(() => {
    timers.forEach((t) => {
      const remaining = Math.max(0, Math.round((t.endTime - Date.now()) / 1e3));
      if (remaining <= 0 && !t.notified) {
        playTimerSound();
        if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([200, 100, 200]);
        setTimers((prev) => prev.map((x) => x.id === t.id ? { ...x, notified: true } : x));
      }
    });
  }, [timerTick]);
  const handleVoiceTimer = (text) => {
    const minutes = parseSpokenDurationMinutes(text);
    if (minutes) startTimer(minutes, text);
  };
  const formatTimer = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const wakeLockRef = React.useRef(null);
  const keepAwakeRef = React.useRef(false);
  const wakeLockSupported = typeof navigator !== "undefined" && "wakeLock" in navigator;
  const acquireWakeLock = async () => {
    if (!wakeLockSupported) return false;
    try {
      const lock = await navigator.wakeLock.request("screen");
      wakeLockRef.current = lock;
      lock.addEventListener("release", () => {
        wakeLockRef.current = null;
      });
      return true;
    } catch (e) {
      console.error("Wake Lock-aanvraag mislukt:", e.name, e.message);
      return false;
    }
  };
  const releaseWakeLock = async () => {
    const lock = wakeLockRef.current;
    wakeLockRef.current = null;
    if (lock) {
      try {
        await lock.release();
      } catch (e) {
      }
    }
  };
  const toggleScreenAwake = async () => {
    if (keepAwakeRef.current) {
      keepAwakeRef.current = false;
      setKeepAwake(false);
      await releaseWakeLock();
      return;
    }
    const ok = await acquireWakeLock();
    if (ok) {
      keepAwakeRef.current = true;
      setKeepAwake(true);
    } else if (showToast) {
      showToast("Het scherm kon niet aan worden gehouden. Dit kan gebeuren bij een lage batterij of in de energiebesparingsmodus.");
    }
  };
  useEffect(() => {
    const handleVisibility = () => {
      if (keepAwakeRef.current && document.visibilityState === "visible" && !wakeLockRef.current) {
        acquireWakeLock();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      keepAwakeRef.current = false;
      releaseWakeLock();
    };
  }, []);
  const scale = pakketSchaal(recipe, servings / (recipe.servings || 1));
  const dozen = (recipe.ingredients || []).some(isHeelPakket) ? scale : 0;
  const [vervangen, setVervangen] = useState([]);
  useEffect(() => {
    setVervangen([]);
  }, [recipe.id]);
  const vervangKeuzes = (recipe.ingredients || []).map((ing) => {
    if (isPantryBasic(ing.name)) return null;
    const eigen = findInventoryMatch(inventory || [], ing);
    const cmp = eigen ? stockVsNeed(eigen, ing, scale) : null;
    if (eigen && (!cmp || cmp.have >= cmp.need)) return null;
    const v = zoekVervanger(ing, inventory || [], scale);
    return v ? { ...v, origineel: ing } : null;
  }).filter(Boolean);
  const gekozenVervangers = vervangKeuzes.filter((k) => vervangen.includes(k.origineel.name));
  const receptKoken = gekozenVervangers.length ? { ...recipe, ingredients: (recipe.ingredients || []).map((ing) => {
    const k = gekozenVervangers.find((x) => x.origineel === ing);
    return k ? k.ing : ing;
  }) } : recipe;
  const shortfallItems = (receptKoken.ingredients || []).map((ing) => {
    const item = findInventoryMatch(inventory || [], ing);
    if (!item) return null;
    const cmp = stockVsNeed(item, ing, scale);
    if (!cmp || cmp.have >= cmp.need) return null;
    return { item, ing, have: cmp.have, need: cmp.need, unit: cmp.unit };
  }).filter(Boolean);
  const startCook = () => {
    if (dagAlGekooktOp && confirmCook !== "nogmaals") {
      setConfirmCook("nogmaals");
      return;
    }
    if (shortfallItems.length) {
      const defaults = {};
      shortfallItems.forEach((s) => {
        defaults[s.item.id] = s.have;
      });
      setUsedAmounts(defaults);
      setConfirmCook("shortfall");
    } else {
      setConfirmCook(true);
    }
  };
  const kookAnkerRef = React.useRef(null);
  useEffect(() => {
    if (!autoStartKoken) return;
    startCook();
    const t = setTimeout(() => {
      if (kookAnkerRef.current && kookAnkerRef.current.scrollIntoView) {
        kookAnkerRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (onAutoStartGedaan) onAutoStartGedaan();
    }, 80);
    return () => clearTimeout(t);
  }, [autoStartKoken]);
  const finishCook = (overrides) => {
    onCook(wantDoublePortion ? scale * 2 : scale, overrides || {}, gekozenVervangers.length ? receptKoken : null);
    setVervangen([]);
    if (wantDoublePortion) {
      onAddFreezerPortion(recipe);
      setConfirmCook(false);
    } else setConfirmCook("leftover");
  };
  const scaledIngredients = recipe.ingredients.map((ing) => ({ ...ing, scaledAmount: round2(ing.amount * scale) }));
  const readiness = recipeReadiness(receptKoken, inventory, scale);
  const toonMaakbaarheid = !leftoverItem;
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }, children: [
      /* @__PURE__ */ jsxs("button", { onClick: onBack, style: { background: "none", border: "none", display: "flex", alignItems: "center", gap: 4, color: C.blue, cursor: "pointer", padding: 0, fontWeight: 600, fontSize: 13 }, children: [
        /* @__PURE__ */ jsx(ChevronLeft, { size: 16 }),
        " Terug"
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        isMine && isPremiumOn && isPremiumOn("sousChef") && /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setSousChefOpen(true),
            title: "Vraag de AI-souschef",
            style: { display: "flex", alignItems: "center", gap: 5, padding: "8px 12px", minHeight: 34, borderRadius: 20, cursor: "pointer", border: `1px solid ${C.ceramicDark}`, background: C.cardBg, color: C.inkSoft },
            children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 13 }, children: "\u{1F468}\u200D\u{1F373}" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600 }, children: "Souschef" })
            ]
          }
        ),
        wakeLockSupported && /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: toggleScreenAwake,
            title: keepAwake ? "Het scherm blijft aan tijdens het koken" : "Voorkom dat het scherm uitvalt tijdens het koken",
            style: {
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "8px 12px",
              minHeight: 34,
              borderRadius: 20,
              cursor: "pointer",
              border: `1.5px solid ${keepAwake ? C.mustard : C.borderTint}`,
              background: keepAwake ? C.mustard : C.cardBg,
              color: keepAwake ? "#fff" : C.inkSoft
            },
            children: [
              /* @__PURE__ */ jsx(Sun, { size: 13 }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600 }, children: keepAwake ? "Scherm blijft aan" : "Scherm aan houden" })
            ]
          }
        )
      ] })
    ] }),
    !isMine && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "8px 10px", marginBottom: 10, fontSize: 12, color: C.inkSoft, display: "flex", alignItems: "center", gap: 6 }, children: [
      /* @__PURE__ */ jsx(Users, { size: 13, color: C.blue }),
      " Gedeeld door een ander huishouden \u2014 bekijk, of dupliceer naar je eigen kookboek om aan te passen."
    ] }),
    recipe.photoUrl ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { style: { position: "relative" }, children: [
        /* @__PURE__ */ jsx(TileThumb, { recipe, size: "large" }),
        isMine && onFoto && /* @__PURE__ */ jsx("div", { style: { position: "absolute", right: 9, bottom: 9, display: "flex", gap: 7 }, children: /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: onFoto,
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              border: "none",
              // Vast lichtbeige met donkere inkt zou in het donkere thema
              // een licht plaatje met lichte letters worden. Het token
              // draait mee; dekkend in plaats van doorschijnend, want op
              // een foto weet je niet wat eronder ligt.
              background: C.cardBg,
              borderRadius: 20,
              padding: "7px 12px",
              minHeight: 32,
              cursor: "pointer",
              fontFamily: FONT_BODY,
              fontSize: 11.5,
              fontWeight: 600,
              color: C.ink
            },
            children: [
              /* @__PURE__ */ jsx(Camera, { size: 12, color: C.ink }),
              " Vervangen"
            ]
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx("h1", { style: { ...TYPE.stuk, fontSize: 25, color: C.ink, margin: "13px 0 0" }, children: recipe.name })
    ] }) : /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 14, alignItems: "flex-start" }, children: [
      /* @__PURE__ */ jsx(TileThumb, { recipe, size: "kop", onFoto: isMine && onFoto ? onFoto : null }),
      /* @__PURE__ */ jsx("h1", { style: { ...TYPE.stuk, fontSize: 25, color: C.ink, margin: 0, flex: 1, minWidth: 0 }, children: recipe.name })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 9, flexWrap: "wrap" }, children: [
      /* @__PURE__ */ jsxs(Pill, { children: [
        /* @__PURE__ */ jsx(Clock, { size: 11 }),
        " ",
        recipe.cookTime,
        " min"
      ] }),
      toonMaakbaarheid && readiness.relevant > 0 && (readiness.complete ? /* @__PURE__ */ jsxs(Pill, { tone: "ok", children: [
        /* @__PURE__ */ jsx(Check, { size: 10 }),
        " Alles in huis"
      ] }) : /* @__PURE__ */ jsxs(Pill, { tone: "warn", children: [
        "Nog ",
        readiness.missing.length,
        " nodig"
      ] }))
    ] }),
    isMine && /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 15, marginBottom: 16, paddingTop: 14, borderTop: `1px solid ${C.ceramicDark}` }, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onToggleFav,
          "aria-pressed": !!recipe.favorite,
          style: {
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            minHeight: 44,
            borderRadius: 12,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            fontSize: 13.5,
            fontWeight: 600,
            background: recipe.favorite ? C.noteBg : "transparent",
            border: `1px solid ${recipe.favorite ? C.mustard : C.ceramicDark}`,
            color: recipe.favorite ? C.mustardDeep : C.inkSoft
          },
          children: [
            /* @__PURE__ */ jsx(Star, { size: 16, fill: recipe.favorite ? C.mustard : "none", color: recipe.favorite ? C.mustard : C.inkSoft }),
            "Favoriet"
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onToggleCommunity,
          "aria-pressed": !!recipe.community,
          title: recipe.community ? "Niet meer delen met andere huishoudens" : "Delen met andere huishoudens",
          style: {
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 7,
            minHeight: 44,
            borderRadius: 12,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            fontSize: 13.5,
            fontWeight: 600,
            background: recipe.community ? C.ceramic : "transparent",
            border: `1px solid ${recipe.community ? C.blue : C.ceramicDark}`,
            color: recipe.community ? C.blue : C.inkSoft
          },
          children: [
            /* @__PURE__ */ jsx(Users, { size: 16, color: recipe.community ? C.blue : C.inkSoft, strokeWidth: recipe.community ? 2.2 : 1.8 }),
            recipe.community ? "Gedeeld" : "Delen"
          ]
        }
      )
    ] }),
    isMine && onOordeel && (recipe.oordeel != null || (cookLog || []).some((e) => e.recipeId === recipe.id)) && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, marginBottom: 6 }, children: recipe.oordeel === -1 ? "Wordt niet meer voorgesteld" : "Hoe vonden jullie het?" }),
      /* @__PURE__ */ jsx(OordeelKnoppen, { waarde: recipe.oordeel == null ? null : recipe.oordeel, onKies: (w) => onOordeel(recipe.id, w) })
    ] }),
    isMine && toonMaakbaarheid && vervangKeuzes.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.successBg, borderRadius: 12, padding: "10px 12px", marginBottom: 10 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 6 }, children: "Wel in huis, in plaats van:" }),
      vervangKeuzes.map((k) => {
        const aan = vervangen.includes(k.origineel.name);
        return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 0" }, children: [
          /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0, fontSize: 13, color: C.ink, lineHeight: 1.35 }, children: [
            aan ? /* @__PURE__ */ jsx(Check, { size: 13, color: C.sage, style: { verticalAlign: -2, marginRight: 4 } }) : null,
            /* @__PURE__ */ jsx("strong", { children: k.item.name }),
            " voor ",
            k.origineel.name.toLowerCase(),
            /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: [
              netteHoeveelheid(round2(k.ing.amount * scale), k.ing.unit),
              " ",
              k.ing.unit,
              k.uitleg ? ` \xB7 ${k.uitleg}` : ""
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              "aria-pressed": aan,
              onClick: () => setVervangen((v) => aan ? v.filter((n) => n !== k.origineel.name) : [...v, k.origineel.name]),
              style: {
                flexShrink: 0,
                minHeight: 40,
                padding: "0 12px",
                borderRadius: 10,
                cursor: "pointer",
                fontFamily: FONT_BODY,
                fontSize: 12.5,
                fontWeight: 600,
                background: aan ? "transparent" : C.cardBg,
                border: `1px solid ${aan ? C.ceramicDark : C.sage}`,
                color: aan ? C.inkSoft : C.sage
              },
              children: aan ? "Toch niet" : "Gebruiken"
            }
          )
        ] }, k.origineel.name);
      }),
      /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 4 }, children: 'Geldt alleen voor deze keer koken. Bij "Ik heb dit gekookt" gaat het vervangende product van je voorraad af.' })
    ] }),
    toonMaakbaarheid && readiness.missing.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.warnBg, border: `1px solid ${C.mustardDeep}`, borderRadius: 12, padding: "10px 12px", marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600, color: C.ink, marginBottom: 4 }, children: "Hiervoor heb je nog nodig:" }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: readiness.missing.map((naam) => /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onKoppel && onKoppel(naam),
          title: "Staat dit w\xE9l in je voorraad? Koppel het.",
          style: {
            background: C.cardBg,
            border: `1px dashed ${C.mustardDeep}`,
            borderRadius: 10,
            padding: "8px 11px",
            minHeight: 34,
            fontSize: 13,
            color: C.ink,
            cursor: onKoppel ? "pointer" : "default",
            fontFamily: FONT_BODY
          },
          children: naam
        },
        naam
      )) }),
      onKoppel && /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 6 }, children: "Heb je het toch in huis onder een andere naam? Tik erop om het te koppelen." }),
      /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 6, marginBottom: 8 }, children: [
        "Voor ",
        servings,
        " ",
        servings === 1 ? "persoon" : "personen",
        ". Basis zoals zout, peper en olie is niet meegerekend.",
        readiness.estimated && readiness.estimated.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
          " Bij ",
          readiness.estimated.join(", "),
          " is gerekend met een gemiddeld gewicht per stuk."
        ] })
      ] }),
      onAddMissingToShopping && /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onAddMissingToShopping(scale, gekozenVervangers.length ? receptKoken : null),
          style: {
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            background: C.mustard,
            color: leesbareInkt(C.mustard),
            border: "none",
            borderRadius: 12,
            padding: "9px 12px",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: FONT_BODY
          },
          children: [
            /* @__PURE__ */ jsx(ShoppingCart, { size: 15 }),
            " Zet op de boodschappenlijst"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "8px 12px", marginBottom: 14 }, children: [
      /* @__PURE__ */ jsxs("span", { style: { fontSize: 13, color: C.ink, display: "flex", alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ jsx(Users, { size: 15, color: C.inkSoft }),
        " Aantal personen"
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ jsx("button", { onClick: () => setServings((s) => Math.max(1, s - 1)), style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, color: C.ink, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, "aria-label": "Minder personen", children: /* @__PURE__ */ jsx(Minus, { size: 16 }) }),
        /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: 15, minWidth: 18, textAlign: "center" }, children: servings }),
        /* @__PURE__ */ jsx("button", { onClick: () => setServings((s) => s + 1), style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, color: C.ink, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, "aria-label": "Meer personen", children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
      ] })
    ] }),
    dozen > 0 && /* @__PURE__ */ jsxs("div", { style: { fontSize: 11.5, color: C.inkSoft, margin: "-8px 2px 14px", lineHeight: 1.45 }, children: [
      "Een verspakket kook je heel: de hoeveelheden zijn voor ",
      dozen === 1 ? "\xE9\xE9n doos" : `${dozen} dozen`,
      " ",
      "(",
      dozen * (recipe.servings || 1),
      " personen), ook wat je zelf toevoegt."
    ] }),
    dislikeWarnings && dislikeWarnings.length > 0 && /* @__PURE__ */ jsx("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: 12, marginBottom: 14 }, children: dislikeWarnings.map((w, idx) => /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, color: C.brick, marginBottom: idx < dislikeWarnings.length - 1 ? 4 : 0 }, children: [
      "\u26A0\uFE0F Bevat ",
      /* @__PURE__ */ jsx("strong", { children: w.ingredient }),
      " \u2014 ",
      w.people.join(" en "),
      " ",
      w.people.length > 1 ? "lusten" : "lust",
      " dit niet"
    ] }, idx)) }),
    /* @__PURE__ */ jsx("h3", { style: { fontFamily: FONT_DISPLAY, fontSize: 15, margin: "0 0 8px" }, children: "Ingredi\xEBnten" }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16 }, children: scaledIngredients.map((ing, idx) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", padding: "9px 12px", borderBottom: idx < scaledIngredients.length - 1 ? `1px solid ${C.ceramic}` : "none", fontSize: 14 }, children: [
      /* @__PURE__ */ jsx("span", { children: ing.name }),
      /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, color: C.inkSoft }, children: [
        ing.scaledAmount,
        " ",
        ing.unit
      ] })
    ] }, idx)) }),
    /* @__PURE__ */ jsx(NutritionLabel, { recipe, isMine, onRecalculate: onRecalculateNutrition, busy: nutritionBusy }),
    /* @__PURE__ */ jsxs("h3", { style: { fontFamily: FONT_DISPLAY, fontSize: 15, margin: "0 0 8px", display: "flex", alignItems: "center", gap: 8 }, children: [
      "Bereiding",
      /* @__PURE__ */ jsx(VoiceInputButton, { onResult: handleVoiceTimer, title: "Zeg bijv. 'zet een timer van 10 minuten'", size: 13 })
    ] }),
    timers.length > 0 && /* @__PURE__ */ jsx("div", { style: { position: "sticky", top: 8, zIndex: 5, marginBottom: 12, display: "flex", flexDirection: "column", gap: 6 }, children: timers.map((t) => {
      const remaining = Math.max(0, Math.round((t.endTime - Date.now()) / 1e3));
      const done = remaining <= 0;
      return /* @__PURE__ */ jsxs("div", { style: {
        background: done ? C.brick : C.blueDeep,
        color: leesbareInkt(done ? C.brick : C.blueDeep),
        borderRadius: 12,
        padding: "10px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }, children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx(TimerIcon, { size: 16, style: { flexShrink: 0 } }),
          /* @__PURE__ */ jsx("span", { style: { fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: t.label })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700 }, children: done ? "Klaar!" : formatTimer(remaining) }),
          /* @__PURE__ */ jsx("button", { onClick: () => cancelTimer(t.id), style: { background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 10, padding: 4, cursor: "pointer", display: "flex" }, children: /* @__PURE__ */ jsx(X, { size: 14 }) })
        ] })
      ] }, t.id);
    }) }),
    /* @__PURE__ */ jsx("ol", { style: { padding: 0, margin: "0 0 18px", listStyle: "none" }, children: recipe.steps.map((s, idx) => {
      const minutes = parseSpokenDurationMinutes(s);
      return /* @__PURE__ */ jsxs("li", { style: { display: "flex", gap: 10, marginBottom: 10, fontSize: 14, color: C.ink, lineHeight: 1.4 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, color: C.mustardDeep, fontWeight: 600, flexShrink: 0 }, children: String(idx + 1).padStart(2, "0") }),
        /* @__PURE__ */ jsx("span", { style: { flex: 1 }, children: s }),
        minutes && /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => startTimer(minutes, `Stap ${idx + 1}: ${minutes} min`),
            title: `Start timer van ${minutes} minuten`,
            style: { flexShrink: 0, background: C.ceramic, border: "none", borderRadius: 10, padding: "3px 8px", cursor: "pointer", display: "flex", alignItems: "center", gap: 3, height: 22 },
            children: [
              /* @__PURE__ */ jsx(TimerIcon, { size: 12, color: C.blue }),
              /* @__PURE__ */ jsxs("span", { style: { fontSize: 11, color: C.blue, fontFamily: FONT_MONO }, children: [
                minutes,
                "m"
              ] })
            ]
          }
        )
      ] }, idx);
    }) }),
    recipe.notes && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, border: `1px solid ${C.mustard}`, borderRadius: 12, padding: 12, marginBottom: 16, display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx(StickyNote, { size: 16, color: C.mustardDeep, style: { flexShrink: 0, marginTop: 1 } }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, fontWeight: 600, color: C.mustardDeep, marginBottom: 2 }, children: "Jouw notitie" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.ink, whiteSpace: "pre-wrap" }, children: recipe.notes })
      ] })
    ] }),
    isMine && leftoverItem && confirmCook === false && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, border: "none", borderRadius: 12, padding: 13 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 22 }, children: "\u{1F371}" }),
        /* @__PURE__ */ jsxs("span", { children: [
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, fontWeight: 600, color: C.ink }, children: "Dit staat als kliekje gepland" }),
          /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 12, color: C.inkSoft }, children: [
            leftoverItem.name,
            " \xB7 ",
            leftoverItem.current,
            " ",
            leftoverItem.current === 1 ? "portie" : "porties",
            " over"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11.5, color: C.inkSoft, margin: "0 0 10px", lineHeight: 1.45 }, children: "Je hoeft niets af te boeken van je voorraad \u2014 dat is al gebeurd toen je dit kookte." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 11 }, children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            "aria-label": "Minder porties",
            onClick: () => setEatPortions((p) => Math.max(1, p - 1)),
            style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" },
            children: /* @__PURE__ */ jsx(Minus, { size: 14 })
          }
        ),
        /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 15, minWidth: 92, textAlign: "center" }, children: [
          eatPortions,
          " ",
          eatPortions === 1 ? "portie" : "porties"
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            "aria-label": "Meer porties",
            onClick: () => setEatPortions((p) => Math.min(Number(leftoverItem.current) || 1, p + 1)),
            style: { width: 44, height: 44, borderRadius: 10, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" },
            children: /* @__PURE__ */ jsx(Plus, { size: 14 })
          }
        )
      ] }),
      (leftoverItem.containers || []).length > 0 && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 11 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginBottom: 6 }, children: leftoverItem.containers.length === 1 ? `Pak bakje ${leftoverItem.containers[0]}.` : "Welk bakje heb je gepakt?" }),
        leftoverItem.containers.length > 1 && /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 7, flexWrap: "wrap" }, children: [...leftoverItem.containers].sort((a, b) => a - b).map((n) => {
          const aan = gekozenBakjes.includes(n);
          return /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setGekozenBakjes(aan ? gekozenBakjes.filter((x) => x !== n) : [...gekozenBakjes, n]),
              style: {
                minWidth: 48,
                minHeight: 44,
                borderRadius: 12,
                cursor: "pointer",
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 600,
                background: aan ? C.blueBtn : C.cardBg,
                color: aan ? C.blueBtnInk : C.ink,
                border: `1.5px solid ${aan ? C.blueBtn : C.borderTint}`
              },
              children: n
            },
            n
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxs(
        PrimaryButton,
        {
          tone: "sage",
          full: true,
          onClick: () => onEatLeftover(
            (leftoverItem.containers || []).length > 1 && gekozenBakjes.length ? gekozenBakjes.length : eatPortions,
            gekozenBakjes.length ? gekozenBakjes : null
          ),
          children: [
            /* @__PURE__ */ jsx(Check, { size: 16 }),
            " Opgegeten"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { ref: kookAnkerRef }),
    isMine && !leftoverItem && confirmCook === false && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: dagAlGekooktOp ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("div", { style: {
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: C.successBg,
        border: `1.5px solid ${C.sage}`,
        borderRadius: 12,
        padding: "11px 12px"
      }, children: [
        /* @__PURE__ */ jsx(Check, { size: 18, color: C.sage, style: { flexShrink: 0 } }),
        /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 13, color: C.ink, fontWeight: 600 }, children: [
            "Afgeboekt op ",
            gekooktOmschrijving(dagAlGekooktOp)
          ] }),
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: "De ingredi\xEBnten zijn al van je voorraad af." })
        ] })
      ] }),
      onKliekjeVraag && /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: onKliekjeVraag, children: "\u{1F371} Is er iets over? Bewaren voor later" }),
      onUndoCook && /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onUndoCook, children: [
        /* @__PURE__ */ jsx(X, { size: 15 }),
        " Toch niet gekookt \u2014 voorraad terugzetten"
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: startCook,
          style: { background: "none", border: "none", color: C.inkSoft, fontSize: 12, textDecoration: "underline", cursor: "pointer", padding: "4px 0", fontFamily: FONT_BODY },
          children: "Toch nog een keer afboeken"
        }
      )
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      vandaagGekookt && /* @__PURE__ */ jsxs("div", { style: {
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: C.cardBg,
        border: `1.5px solid ${C.sage}`,
        borderRadius: 12,
        padding: "10px 12px"
      }, children: [
        /* @__PURE__ */ jsx(Check, { size: 16, color: C.sage, style: { flexShrink: 0 } }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink }, children: "Je hebt dit vandaag al gekookt. De voorraad is bijgewerkt." })
      ] }),
      onPlanOpDag && /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: () => onPlanOpDag(recipe), children: [
        /* @__PURE__ */ jsx(CalendarDays, { size: 15 }),
        " Inplannen in het weekmenu"
      ] }),
      /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: () => setConfirmCook("prep"), children: [
        /* @__PURE__ */ jsx(ShoppingCart, { size: 15 }),
        " Ik ga dit koken \u2014 check mijn voorraad"
      ] }),
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: startCook, children: [
        /* @__PURE__ */ jsx(Flame, { size: 16 }),
        " ",
        vandaagGekookt ? "Nog een keer gekookt" : "Ik heb dit gekookt"
      ] })
    ] }) }),
    isMine && confirmCook === "nogmaals" && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${C.mustard}`, borderRadius: 12, padding: 12 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 600, marginBottom: 4 }, children: "Zeker weten?" }),
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.inkSoft, margin: "0 0 12px", lineHeight: 1.45 }, children: [
        "Deze avond is al afgeboekt op ",
        gekooktOmschrijving(dagAlGekooktOp),
        ". Nog een keer afboeken haalt de ingredi\xEBnten",
        /* @__PURE__ */ jsx("strong", { children: " opnieuw" }),
        " van je voorraad. Heb je het echt twee keer gemaakt?"
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: () => {
          if (shortfallItems.length) {
            const defaults = {};
            shortfallItems.forEach((sf) => {
              defaults[sf.item.id] = sf.have;
            });
            setUsedAmounts(defaults);
            setConfirmCook("shortfall");
          } else {
            setConfirmCook(true);
          }
        }, children: [
          /* @__PURE__ */ jsx(Flame, { size: 16 }),
          " Ja, nog een keer"
        ] }) }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => setConfirmCook(false), children: "Nee, laat maar" })
      ] })
    ] }),
    isMine && confirmCook === "prep" && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${C.mustard}`, borderRadius: 12, padding: 12 }, children: [
      recipe.cookTime > 0 && /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 8px" }, children: [
        /* @__PURE__ */ jsx(Clock, { size: 12, style: { verticalAlign: -1, marginRight: 4 } }),
        "Begin je nu, dan sta je rond",
        " ",
        /* @__PURE__ */ jsx("strong", { style: { color: C.ink }, children: new Date(Date.now() + Number(recipe.cookTime) * 6e4).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }) }),
        " ",
        "aan tafel. Je huisgenoten zien dat ook."
      ] }),
      readiness.missing.length === 0 ? /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, margin: "0 0 10px", color: C.ink }, children: [
        /* @__PURE__ */ jsx(Check, { size: 14, color: C.sage, style: { verticalAlign: -2, marginRight: 4 } }),
        "Je hebt alles in huis voor ",
        servings,
        " ",
        servings === 1 ? "persoon" : "personen",
        ". Veel kookplezier."
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, margin: "0 0 6px", color: C.ink }, children: [
          "Voor ",
          servings,
          " ",
          servings === 1 ? "persoon" : "personen",
          " mis je nog:"
        ] }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.brick, marginBottom: 10, lineHeight: 1.5 }, children: readiness.missing.join(" \xB7 ") })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        readiness.missing.length > 0 && onAddMissingToShopping && /* @__PURE__ */ jsxs(PrimaryButton, { onClick: () => {
          onAddMissingToShopping(scale, gekozenVervangers.length ? receptKoken : null);
          setConfirmCook(false);
        }, children: [
          /* @__PURE__ */ jsx(ShoppingCart, { size: 15 }),
          " Op de lijst"
        ] }),
        onStartCooking && /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", onClick: () => {
          onStartCooking(servings);
          setConfirmCook(false);
        }, children: [
          /* @__PURE__ */ jsx(Flame, { size: 15 }),
          " Ik begin"
        ] }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => setConfirmCook(false), children: "Sluiten" })
      ] })
    ] }),
    isMine && confirmCook === "shortfall" && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${C.mustard}`, borderRadius: 12, padding: 12 }, children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, margin: "0 0 4px", color: C.ink }, children: "Volgens je voorraad had je van een paar dingen te weinig." }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12, margin: "0 0 10px", color: C.inkSoft }, children: "Hoeveel heb je er werkelijk van gebruikt? Zo blijft je voorraad kloppen." }),
      shortfallItems.map((s) => /* @__PURE__ */ jsxs("div", { style: { borderTop: `1px solid ${C.ceramic}`, padding: "8px 0" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }, children: [
          /* @__PURE__ */ jsx("span", { style: { color: C.ink, fontWeight: 600 }, children: s.item.name }),
          /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 11, color: C.inkSoft }, children: [
            "recept ",
            round2(s.need),
            " \xB7 in huis ",
            round2(s.have),
            " ",
            s.unit
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
          /* @__PURE__ */ jsx(
            "input",
            {
              autoComplete: "off",
              type: "number",
              style: { ...inputStyle, width: 100 },
              value: usedAmounts[s.item.id] != null ? usedAmounts[s.item.id] : s.have,
              onChange: (e) => setUsedAmounts({ ...usedAmounts, [s.item.id]: e.target.value })
            }
          ),
          /* @__PURE__ */ jsxs("span", { style: { fontSize: 12, color: C.inkSoft }, children: [
            s.unit,
            " gebruikt"
          ] })
        ] })
      ] }, s.item.id)),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 12 }, children: [
        /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", onClick: () => {
          const overrides = {};
          Object.keys(usedAmounts).forEach((k) => {
            overrides[k] = Number(usedAmounts[k]) || 0;
          });
          finishCook(overrides);
        }, children: "Klopt, bijwerken" }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => setConfirmCook(false), children: "Annuleren" })
      ] })
    ] }),
    isMine && confirmCook === true && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1.5px solid ${C.sage}`, borderRadius: 12, padding: 12 }, children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, margin: "0 0 10px", color: C.ink }, children: [
        "Dit haalt de gebruikte ingredi\xEBnten van je voorraad af (voor ",
        servings,
        " ",
        servings === 1 ? "persoon" : "personen",
        "). Zakt iets daardoor onder je ingestelde minimum, dan zetten we dat apart op de boodschappenlijst. Doorgaan?"
      ] }),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setWantDoublePortion((v) => !v),
          style: {
            display: "flex",
            alignItems: "center",
            gap: 8,
            width: "100%",
            padding: "9px 10px",
            marginBottom: 10,
            background: wantDoublePortion ? C.successBg : C.cardBg,
            border: `1.5px solid ${wantDoublePortion ? C.sage : C.borderTint}`,
            borderRadius: 12,
            cursor: "pointer"
          },
          children: [
            /* @__PURE__ */ jsx("span", { style: { fontSize: 15 }, children: "\u2744\uFE0F" }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: wantDoublePortion ? C.sage : C.inkSoft, fontWeight: wantDoublePortion ? 600 : 400 }, children: "Dubbele portie koken (extra gaat de vriezer in)" })
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx(PrimaryButton, { tone: "sage", onClick: () => finishCook({}), children: "Ja, bijwerken" }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => setConfirmCook(false), children: "Annuleren" })
      ] })
    ] }),
    isMine && confirmCook === "leftover" && /* @__PURE__ */ jsx(
      KliekjeVraag,
      {
        gekooktOp: (/* @__PURE__ */ new Date()).toISOString(),
        toonBakjesTip,
        nummertBakjes,
        bakjesVoor,
        onNummerenAan,
        onBewaar: (porties, plek) => {
          onAddLeftover(recipe, porties, plek, (/* @__PURE__ */ new Date()).toISOString());
          setConfirmCook(false);
          if (toonBakjesTip && onBakjesTipGezien) onBakjesTipGezien();
        },
        onNiets: () => {
          if (onGeenKliekje) onGeenKliekje();
          setConfirmCook(false);
        }
      }
    ),
    !isMine && /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", full: true, onClick: onDuplicate, children: [
      /* @__PURE__ */ jsx(Plus, { size: 16 }),
      " Dupliceer naar mijn kookboek"
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }, children: [
      isMine && !confirmDelete && /* @__PURE__ */ jsx("div", { style: { flex: 1, minWidth: 0 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onEdit, children: [
        /* @__PURE__ */ jsx(Pencil, { size: 14 }),
        " Bewerken"
      ] }) }),
      isMine && !confirmDelete && /* @__PURE__ */ jsx("div", { style: { flex: 1, minWidth: 0 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onDuplicate, children: [
        /* @__PURE__ */ jsx(Plus, { size: 14 }),
        " Dupliceer"
      ] }) }),
      isMine && (!confirmDelete ? /* @__PURE__ */ jsx("div", { style: { flex: 1, minWidth: 0 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, danger: true, onClick: () => setConfirmDelete(true), children: [
        /* @__PURE__ */ jsx(Trash2, { size: 14 }),
        " Verwijderen"
      ] }) }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1, minWidth: 0 }, children: /* @__PURE__ */ jsx(GhostButton, { full: true, danger: true, onClick: onDelete, children: "Zeker weten" }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1, minWidth: 0 }, children: /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => setConfirmDelete(false), children: "Annuleren" }) })
      ] }))
    ] }),
    sousChefOpen && /* @__PURE__ */ jsx(SousChefModal, { recipe, onAsk: onAskSousChef, onClose: () => setSousChefOpen(false) })
  ] });
}
function RecipeForm({ initial, inventoryNames, inventoryItems = [], onImport, onCancel, onSave, onFoto = null }) {
  const [name, setName] = useState(initial.name || "");
  const [emoji, setEmoji] = useState(initial.emoji || "\u{1F37D}\uFE0F");
  const [emojiTouched, setEmojiTouched] = useState(Boolean(initial.id || initial.emoji));
  const [photoPath, setPhotoPath] = useState(initial.photoPath || initial.photoUrl || "");
  const [photoUrl, setPhotoUrl] = useState(initial.photoUrl || "");
  const [cookTime, setCookTime] = useState(initial.cookTime || 30);
  const [servings, setServings] = useState(initial.servings || 4);
  const [ingredients, setIngredients] = useState(initial.ingredients?.length ? initial.ingredients : [{ name: "", amount: "", unit: "stuks" }]);
  const [steps, setSteps] = useState(initial.steps?.length ? initial.steps : [""]);
  const [notes, setNotes] = useState(initial.notes || "");
  const [diets, setDiets] = useState(initial.diets || []);
  useEffect(() => {
    if (!emojiTouched) setEmoji(suggestEmoji(name));
  }, [name, emojiTouched]);
  const handleNameChange = (val) => setName(val);
  const handleEmojiChange = (val) => {
    setEmoji(val);
    setEmojiTouched(true);
  };
  const updateIng = (idx, patch) => setIngredients(ingredients.map((ing, i) => i === idx ? { ...ing, ...patch } : ing));
  const [suggestFor, setSuggestFor] = useState(null);
  const suggestionsFor = (text) => voorraadSuggesties(text, inventoryItems, 5);
  const updateStep = (idx, val) => setSteps(steps.map((s, i) => i === idx ? val : s));
  const moveStep = (idx, direction) => {
    const target = idx + direction;
    if (target < 0 || target >= steps.length) return;
    const next = [...steps];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSteps(next);
  };
  const canSave = name.trim() && ingredients.some((i) => i.name.trim() && i.amount !== "") && steps.some((s) => s.trim());
  const handleSave = () => {
    onSave({
      ...initial,
      name: name.trim(),
      emoji,
      photoPath: (photoPath || "").trim(),
      photoUrl: (photoUrl || "").trim(),
      cookTime: Number(cookTime) || 0,
      servings: Number(servings) || 1,
      ingredients: ingredients.filter((i) => i.name.trim() && i.amount !== "").map((i) => ({ ...i, amount: Number(i.amount) })),
      steps: steps.filter((s) => s.trim()),
      notes: notes.trim(),
      diets
    });
  };
  return /* @__PURE__ */ jsxs(Modal, { title: initial.id ? "Recept bewerken" : "Nieuw recept", onClose: onCancel, wide: true, children: [
    !initial.id && onImport && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: onImport,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 9,
          width: "100%",
          textAlign: "left",
          background: C.noteBg,
          border: "none",
          borderRadius: 12,
          padding: "11px 13px",
          marginBottom: 16,
          cursor: "pointer",
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx(Sparkles, { size: 17, color: C.mustardDeep }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, color: C.ink, fontWeight: 600 }, children: "Liever overnemen van een foto of link?" }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: "Pollepel leest het recept uit en vult dit formulier alvast in." })
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Field, { label: "Naam", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: name, onChange: (e) => handleNameChange(e.target.value), placeholder: "Bijv. Groentecurry" }) }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 10 }, children: [
      /* @__PURE__ */ jsx("div", { style: { width: 70 }, children: /* @__PURE__ */ jsx(Field, { label: "Emoji", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: emoji, onChange: (e) => handleEmojiChange(e.target.value) }) }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Foto", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 9, alignItems: "center" }, children: [
        /* @__PURE__ */ jsx("div", { style: {
          width: 62,
          height: 62,
          borderRadius: 12,
          flexShrink: 0,
          overflow: "hidden",
          background: C.paper,
          border: photoUrl ? `1px solid ${C.ceramicDark}` : `1.5px dashed ${C.inkSoft}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }, children: photoUrl ? /* @__PURE__ */ jsx("img", { src: photoUrl, alt: "", style: { width: "100%", height: "100%", objectFit: "cover" } }) : /* @__PURE__ */ jsx(Camera, { size: 21, color: C.inkSoft, strokeWidth: 1.8 }) }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, lineHeight: 1.45, minWidth: 0 }, children: !initial.id ? (
          // Een foto gaat in een bakje onder het recept-id, en dat
          // bestaat pas na het opslaan. Dat eerlijk zeggen is beter
          // dan een knop die niets doet (werkafspraak 9).
          /* @__PURE__ */ jsx(Fragment, { children: "Eerst opslaan, daarna kun je hier een foto toevoegen." })
        ) : photoUrl ? /* @__PURE__ */ jsxs(Fragment, { children: [
          "Er staat een foto bij dit recept.",
          /* @__PURE__ */ jsx("br", {}),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: onFoto, style: linkKnop, children: "Vervangen of weghalen" })
        ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
          "Nog geen foto.",
          /* @__PURE__ */ jsx("br", {}),
          /* @__PURE__ */ jsx("button", { type: "button", onClick: onFoto, style: linkKnop, children: "Toevoegen" })
        ] }) })
      ] }) }) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 10 }, children: [
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Kooktijd (min)", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: cookTime, onChange: (e) => setCookTime(e.target.value) }) }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Personen", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: servings, onChange: (e) => setServings(e.target.value) }) }) })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "10px 0 6px" }, children: "Ingredi\xEBnten" }),
    ingredients.map((ing, idx) => /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, marginBottom: 6 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 2, position: "relative" }, children: /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            style: { ...inputStyle, width: "100%" },
            placeholder: "Naam",
            value: ing.name,
            onFocus: () => setSuggestFor(idx),
            onBlur: () => setTimeout(() => setSuggestFor((v) => v === idx ? null : v), 150),
            onChange: (e) => updateIng(idx, { name: e.target.value, inventoryItemId: null })
          }
        ) }),
        /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: { ...inputStyle, width: 64 }, placeholder: "Aantal", value: ing.amount, onChange: (e) => updateIng(idx, { amount: e.target.value }) }),
        /* @__PURE__ */ jsx("select", { style: { ...inputStyle, width: 90 }, value: ing.unit, onChange: (e) => updateIng(idx, { unit: e.target.value }), children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u)) }),
        /* @__PURE__ */ jsx("button", { onClick: () => setIngredients(ingredients.filter((_, i) => i !== idx)), style: { background: "none", border: "none", cursor: "pointer" }, children: /* @__PURE__ */ jsx(X, { size: 16, color: C.inkSoft }) })
      ] }),
      suggestFor === idx && suggestionsFor(ing.name).length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, marginBottom: 8, overflow: "hidden" }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, padding: "6px 10px 2px" }, children: "Uit je voorraad \u2014 tikken vult ook de eenheid in" }),
        suggestionsFor(ing.name).map((item) => /* @__PURE__ */ jsxs(
          "button",
          {
            onMouseDown: (e) => e.preventDefault(),
            onClick: () => {
              updateIng(idx, { name: item.name, unit: item.unit, inventoryItemId: item.id });
              setSuggestFor(null);
            },
            style: {
              display: "flex",
              width: "100%",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              background: "none",
              border: "none",
              borderTop: `1px solid ${C.ceramic}`,
              padding: "8px 10px",
              cursor: "pointer",
              textAlign: "left",
              fontFamily: FONT_BODY,
              fontSize: 13
            },
            children: [
              /* @__PURE__ */ jsx("span", { style: { color: C.ink }, children: item.name }),
              /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 11, color: C.inkSoft }, children: [
                item.current,
                " ",
                item.unit,
                " in huis"
              ] })
            ]
          },
          item.id
        ))
      ] }),
      ing.inventoryItemId && suggestFor !== idx && /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.sage, marginBottom: 6, marginTop: -2 }, children: [
        /* @__PURE__ */ jsx(Check, { size: 10, style: { verticalAlign: -1, marginRight: 3 } }),
        "Gekoppeld aan je voorraad"
      ] })
    ] }, idx)),
    /* @__PURE__ */ jsxs(GhostButton, { onClick: () => setIngredients([...ingredients, { name: "", amount: "", unit: "stuks" }]), children: [
      /* @__PURE__ */ jsx(Plus, { size: 14 }),
      " Ingredi\xEBnt"
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "16px 0 6px" }, children: "Bereidingsstappen" }),
    steps.map((s, idx) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, marginBottom: 6, alignItems: "flex-start" }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, color: C.mustardDeep, fontSize: 12, paddingTop: 10 }, children: String(idx + 1).padStart(2, "0") }),
      /* @__PURE__ */ jsx("textarea", { style: { ...inputStyle, flex: 1, minHeight: 40, resize: "vertical" }, value: s, onChange: (e) => updateStep(idx, e.target.value) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", paddingTop: 4 }, children: [
        /* @__PURE__ */ jsx("button", { onClick: () => moveStep(idx, -1), disabled: idx === 0, style: { background: "none", border: "none", cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.3 : 1, padding: 2 }, children: /* @__PURE__ */ jsx(ChevronUp, { size: 15, color: C.inkSoft }) }),
        /* @__PURE__ */ jsx("button", { onClick: () => moveStep(idx, 1), disabled: idx === steps.length - 1, style: { background: "none", border: "none", cursor: idx === steps.length - 1 ? "default" : "pointer", opacity: idx === steps.length - 1 ? 0.3 : 1, padding: 2 }, children: /* @__PURE__ */ jsx(ChevronDown, { size: 15, color: C.inkSoft }) })
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: () => setSteps(steps.filter((_, i) => i !== idx)), style: { background: "none", border: "none", cursor: "pointer", paddingTop: 8 }, children: /* @__PURE__ */ jsx(X, { size: 16, color: C.inkSoft }) })
    ] }, idx)),
    /* @__PURE__ */ jsxs(GhostButton, { onClick: () => setSteps([...steps, ""]), children: [
      /* @__PURE__ */ jsx(Plus, { size: 14 }),
      " Stap"
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "16px 0 6px" }, children: "Past bij dieet (optioneel)" }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 4 }, children: DIET_TAGS.map((tag) => /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => setDiets((d) => d.includes(tag) ? d.filter((t) => t !== tag) : [...d, tag]),
        style: {
          padding: "6px 11px",
          borderRadius: 12,
          fontSize: 12,
          cursor: "pointer",
          border: `1.5px solid ${diets.includes(tag) ? C.sage : C.borderTint}`,
          background: diets.includes(tag) ? C.sage : C.cardBg,
          color: diets.includes(tag) ? "#fff" : C.inkSoft
        },
        children: tag
      },
      tag
    )) }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "16px 0 6px" }, children: "Eigen notities (optioneel)" }),
    /* @__PURE__ */ jsx(
      "textarea",
      {
        style: { ...inputStyle, minHeight: 60, resize: "vertical" },
        placeholder: "Bijv. 'volgende keer iets minder zout' of 'kids vonden dit top'",
        value: notes,
        onChange: (e) => setNotes(e.target.value)
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 18 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { disabled: !canSave, onClick: handleSave, children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Opslaan"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onCancel, children: "Annuleren" })
    ] })
  ] });
}
function WeekmenuView({ weekmenu, recipes, cooks, inventory, consumptionLog = [], isPremiumOn, extras = [], personsPerPortion = 1, onSetPersonsPerPortion = null, onOpenAvondKliekjes = null, onAddExtra, onRemoveExtra, periodDays, periods, periodIndex, onPeriodChange, onPickDay, onPickCook, onPickAttendees, onSetDoublePortion, onClearDay, onGenerate, onAIGenerate, onPatternGenerate, onDuplicate, onApplyTemplate, onShuffle, onOpenRecipe, onExportCalendar, onQuickPlan, onKliekjeVraag, onNietGekookt }) {
  const findRecipe = (id) => recipes.find((r) => r.id === id);
  const dayEntry = (day) => leesDag(weekmenu, day);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [portieUitleg, setPortieUitleg] = useState(null);
  const plannedCount = periodDays.filter((d) => dayEntry(d.key)?.recipeId).length;
  const hasEmptyDay = periodDays.some((d) => {
    const e = dayEntry(d.key);
    return !e || !e.recipeId && !e.offNight;
  });
  const plannedRecipeIds = periodDays.map((d) => dayEntry(d.key)?.recipeId).filter(Boolean);
  const expiringWithRecipes = useMemo(() => {
    if (!hasEmptyDay || !inventory) return [];
    return getExpirySuggestions(inventory, recipes, consumptionLog).map((s) => ({ ...s, recipes: s.recipes.filter((r) => !plannedRecipeIds.includes(r.id)) })).filter((s) => s.recipes.length > 0);
  }, [inventory, recipes, consumptionLog, hasEmptyDay, plannedRecipeIds]);
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx("div", { style: { ...TYPE.scherm, color: C.ink }, children: "Weekmenu" }),
      /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, marginTop: 6 }, children: periodeLabel(periods[periodIndex].start, periods[periodIndex].eind) })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6, marginBottom: 14 }, children: periods.map((p, i) => {
      const gepland = p.dagen.filter((d) => dayEntry(dateKey(d))?.recipeId).length;
      const actief = i === periodIndex;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onPeriodChange(i),
          style: {
            // Mosterd is nu de kleur van één hoofdactie per scherm, niet van
            // een tabblad dat je vier keer naast elkaar ziet.
            flex: 1,
            padding: "8px 2px",
            borderRadius: 10,
            cursor: "pointer",
            minHeight: 44,
            background: actief ? C.blueBtn : "transparent",
            border: `1px solid ${actief ? C.blueBtn : C.ceramicDark}`,
            fontFamily: FONT_BODY,
            textAlign: "center"
          },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 12.5, fontWeight: actief ? 700 : 500, color: actief ? C.blueBtnInk : C.ink }, children: kortDatum(p.start) }),
            /* @__PURE__ */ jsx("div", { style: { fontFamily: FONT_MONO, fontSize: 9.5, color: actief ? C.blueBtnInk : C.inkSoft, opacity: actief ? 0.85 : 1 }, children: gepland ? `${gepland} gepland` : "leeg" })
          ]
        },
        p.startKey
      );
    }) }),
    expiringWithRecipes.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, border: "none", borderRadius: 12, padding: 12, marginBottom: 14 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }, children: [
        /* @__PURE__ */ jsx(CalendarClock, { size: 15, color: C.mustardDeep }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, fontWeight: 700, color: C.mustardDeep }, children: "Ruim dit op v\xF3\xF3rdat het te laat is" })
      ] }),
      expiringWithRecipes.map((e) => {
        const { item, recipes: matches } = e;
        return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 8 }, children: [
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, color: C.ink, marginBottom: 4 }, children: [
            /* @__PURE__ */ jsx("strong", { children: item.name }),
            " ",
            eerstOpTekst(e),
            " \u2014 zullen we dat verwerken?"
          ] }),
          /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: matches.slice(0, 2).map((r) => /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => onQuickPlan(r.id, r.name),
              style: { background: C.cardBg, border: `1px solid ${C.mustard}`, borderRadius: 20, padding: "4px 10px", fontSize: 12, color: C.mustardDeep, fontWeight: 600, cursor: "pointer" },
              children: [
                r.emoji || "\u{1F37D}\uFE0F",
                " Plan ",
                r.name
              ]
            },
            r.id
          )) })
        ] }, item.id);
      })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16 }, children: periodDays.map((day, idx) => {
      const entry = dayEntry(day.key);
      const recipe = entry?.recipeId ? findRecipe(entry.recipeId) : null;
      return /* @__PURE__ */ jsxs(
        "div",
        {
          style: {
            padding: "10px 12px",
            borderBottom: idx < periodDays.length - 1 ? `1px solid ${C.ceramic}` : "none",
            background: day.isVandaag ? C.noteBg : "transparent",
            opacity: day.isVerleden ? 0.55 : 1
          },
          children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
              /* @__PURE__ */ jsxs("div", { style: { width: 46, flexShrink: 0 }, children: [
                /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, fontFamily: FONT_MONO, color: C.blueSoft }, children: [
                  day.kort,
                  day.isBoodschappendag ? " \u{1F6D2}" : ""
                ] }),
                /* @__PURE__ */ jsx("div", { style: { fontSize: 15, fontWeight: day.isVandaag ? 700 : 400, color: C.ink }, children: day.dagnummer })
              ] }),
              entry?.offNight ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx("div", { style: { width: 30, height: 30, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }, children: "\u{1F355}" }),
                /* @__PURE__ */ jsx("div", { style: { flex: 1, fontSize: 14, color: C.inkSoft, fontStyle: "italic" }, children: "Geen kookavond" }),
                /* @__PURE__ */ jsx("button", { onClick: () => onClearDay(day.key), style: { background: "none", border: "none", cursor: "pointer" }, children: /* @__PURE__ */ jsx(X, { size: 15, color: C.inkSoft }) })
              ] }) : recipe ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(
                  "div",
                  {
                    onClick: () => onOpenRecipe(recipe.id, entry?.doublePortion, entry?.leftoverItemId, day.key),
                    title: "Open dit recept",
                    style: { width: 30, height: 30, borderRadius: 10, background: entry?.cookedAt || entry?.eatenAt ? C.successBg : C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0, cursor: "pointer", opacity: entry?.cookedAt || entry?.eatenAt ? 0.7 : 1 },
                    children: recipe.emoji || "\u{1F37D}\uFE0F"
                  }
                ),
                /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0, cursor: "pointer" }, onClick: () => onOpenRecipe(recipe.id, entry?.doublePortion, entry?.leftoverItemId, day.key), children: [
                  /* @__PURE__ */ jsxs("div", { style: { fontSize: 14, color: entry?.cookedAt || entry?.eatenAt ? C.inkSoft : C.ink }, children: [
                    dagIsKliekjesavond(entry) ? "\u{1F371} " : "",
                    recipe.name
                  ] }),
                  entry?.eatenAt && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: C.sage }, children: [
                    /* @__PURE__ */ jsx(Check, { size: 12, style: { flexShrink: 0 } }),
                    "Opgegeten \xB7 ",
                    gekooktOmschrijving(entry.eatenAt)
                  ] }),
                  entry?.cookedAt && (() => {
                    const bewaard = entry.producedLeftoverId && entry.producedLeftoverId !== "geen" ? (inventory || []).find((i) => i.id === entry.producedLeftoverId) : null;
                    return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: C.sage }, children: [
                      /* @__PURE__ */ jsx(Check, { size: 12, style: { flexShrink: 0 } }),
                      "Gekookt \xB7 ",
                      gekooktOmschrijving(entry.cookedAt),
                      bewaard ? ` \xB7 ${bewaard.current} ${bewaard.current === 1 ? "portie" : "porties"} bewaard` : ""
                    ] });
                  })(),
                  entry?.leftoverItemId && !entry?.eatenAt && (() => {
                    const st = kliekjeStatus((inventory || []).find((i) => i.id === entry.leftoverItemId), day.key);
                    return /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, color: C[st.kleur] }, children: st.tekst });
                  })()
                ] }),
                /* @__PURE__ */ jsx("button", { onClick: () => onPickDay(day.key), title: "Ander recept kiezen", style: { background: "none", border: "none", cursor: "pointer" }, children: /* @__PURE__ */ jsx(Pencil, { size: 13, color: C.inkSoft }) }),
                /* @__PURE__ */ jsx("button", { onClick: () => onClearDay(day.key), style: { background: "none", border: "none", cursor: "pointer" }, children: /* @__PURE__ */ jsx(X, { size: 15, color: C.inkSoft }) })
              ] }) : /* @__PURE__ */ jsxs("button", { onClick: () => onPickDay(day.key), style: { flex: 1, display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.inkSoft, fontSize: 13, cursor: "pointer", padding: "4px 0" }, children: [
                /* @__PURE__ */ jsx(Plus, { size: 14 }),
                " Kies een recept"
              ] })
            ] }),
            !entry?.offNight && /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginLeft: 76, marginTop: 6 }, children: [
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onPickCook(day.key),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: entry?.cook ? C.ceramic : "none",
                    border: entry?.cook ? "none" : `1px dashed ${C.borderTint}`,
                    borderRadius: 20,
                    padding: "3px 10px",
                    cursor: "pointer"
                  },
                  children: [
                    /* @__PURE__ */ jsx(ChefHat, { size: 11, color: entry?.cook ? C.blueDeep : C.inkSoft }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: entry?.cook ? C.blueDeep : C.inkSoft, fontWeight: entry?.cook ? 600 : 400 }, children: entry?.cook ? entry.cook : "Wie kookt?" })
                  ]
                }
              ),
              isPremiumOn && isPremiumOn("householdRSVP") && /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onPickAttendees(day.key),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: entry?.attendees?.length ? C.successBg : "none",
                    border: entry?.attendees?.length ? "none" : `1px dashed ${C.borderTint}`,
                    borderRadius: 20,
                    padding: "3px 10px",
                    cursor: "pointer"
                  },
                  children: [
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12 }, children: "\u{1F64B}" }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: entry?.attendees?.length ? C.sage : C.inkSoft, fontWeight: entry?.attendees?.length ? 600 : 400 }, children: entry?.attendees?.length ? `${entry.attendees.length} eten mee` : "Wie eet mee?" })
                  ]
                }
              ),
              recipe && /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onSetDoublePortion(day.key, !entry?.doublePortion),
                  title: "Kook dubbele portie, extra portie gaat de vriezer in",
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: entry?.doublePortion ? C.successBg : "none",
                    border: entry?.doublePortion ? "none" : `1px dashed ${C.borderTint}`,
                    borderRadius: 20,
                    padding: "3px 10px",
                    cursor: "pointer"
                  },
                  children: [
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12 }, children: "\u2744\uFE0F" }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: entry?.doublePortion ? C.sage : C.inkSoft, fontWeight: entry?.doublePortion ? 600 : 400 }, children: "Dubbele portie" })
                  ]
                }
              ),
              recipe && entry?.cookedAt && !entry?.producedLeftoverId && onKliekjeVraag && /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onKliekjeVraag(day.key),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: "none",
                    border: `1px dashed ${C.mustard}`,
                    borderRadius: 20,
                    padding: "3px 10px",
                    cursor: "pointer"
                  },
                  children: [
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12 }, children: "\u{1F371}" }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.mustardDeep }, children: "Restje bewaren" })
                  ]
                }
              )
            ] }),
            recipe && !entry?.offNight && !entry?.cookedAt && !entry?.cookSkipped && !dagIsKliekjesavond(entry) && day.key < dateKey(/* @__PURE__ */ new Date()) && onNietGekookt && /* @__PURE__ */ jsxs("div", { style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
              marginLeft: 76,
              marginTop: 7,
              background: C.noteBg,
              border: `1px solid ${C.mustard}`,
              borderRadius: 12,
              padding: "7px 10px"
            }, children: [
              /* @__PURE__ */ jsx("span", { style: { flex: 1, minWidth: 130, fontSize: 12, color: C.ink }, children: "Heb je dit gekookt?" }),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onOpenRecipe(recipe.id, entry?.doublePortion, entry?.leftoverItemId, day.key, true),
                  style: { display: "inline-flex", alignItems: "center", gap: 4, background: C.sage, border: "none", borderRadius: 20, padding: "4px 12px", cursor: "pointer", color: leesbareInkt(C.sage), fontSize: 12, fontWeight: 600, fontFamily: FONT_BODY },
                  children: [
                    /* @__PURE__ */ jsx(Check, { size: 12 }),
                    " Ja, afboeken"
                  ]
                }
              ),
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => onNietGekookt(day.key),
                  style: { background: "none", border: `1px solid ${C.borderTint}`, borderRadius: 20, padding: "4px 12px", cursor: "pointer", color: C.inkSoft, fontSize: 12, fontFamily: FONT_BODY },
                  children: "Nee"
                }
              )
            ] }),
            (extras || []).filter((e) => e.date === day.key).map((extra) => {
              const extraRecept = extra.recipeId ? findRecipe(extra.recipeId) : null;
              if (extra.kliekje) {
                const st = extra.eatenAt ? null : kliekjeStatus((inventory || []).find((i) => i.id === extra.leftoverItemId), day.key);
                return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 7, paddingLeft: 56 }, children: [
                  /* @__PURE__ */ jsx("span", { style: { color: C.inkSoft, fontSize: 13 }, children: "\u2517" }),
                  /* @__PURE__ */ jsx("span", { style: { fontSize: 15 }, children: extraRecept?.emoji || "\u{1F371}" }),
                  /* @__PURE__ */ jsxs(
                    "span",
                    {
                      style: { flex: 1, minWidth: 0, cursor: extraRecept ? "pointer" : "default" },
                      onClick: () => extraRecept && (onOpenAvondKliekjes ? onOpenAvondKliekjes(day.key) : onOpenRecipe(extraRecept.id)),
                      children: [
                        /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 13, color: extra.eatenAt ? C.inkSoft : C.ink }, children: [
                          "\u{1F371} ",
                          extraRecept ? extraRecept.name : "Onbekend recept"
                        ] }),
                        extra.eatenAt ? /* @__PURE__ */ jsxs("span", { style: { display: "flex", alignItems: "center", gap: 4, fontSize: 11.5, color: C.sage }, children: [
                          /* @__PURE__ */ jsx(Check, { size: 12, style: { flexShrink: 0 } }),
                          " Opgegeten \xB7 ",
                          gekooktOmschrijving(extra.eatenAt)
                        ] }) : /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C[st.kleur] }, children: st.tekst })
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: () => onRemoveExtra(extra.id),
                      "aria-label": "Kliekje van deze dag halen",
                      style: { background: "none", border: "none", cursor: "pointer", padding: 8, margin: -8 },
                      children: /* @__PURE__ */ jsx(X, { size: 14, color: C.inkSoft })
                    }
                  )
                ] }, extra.id);
              }
              return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 6, paddingLeft: 56 }, children: [
                /* @__PURE__ */ jsx("span", { style: { color: C.inkSoft, fontSize: 13 }, children: "\u2517" }),
                /* @__PURE__ */ jsx("span", { style: { fontSize: 15 }, children: EXTRA_ICONEN[extra.label] || "\u2728" }),
                /* @__PURE__ */ jsxs(
                  "span",
                  {
                    style: { flex: 1, minWidth: 0, cursor: extraRecept ? "pointer" : "default" },
                    onClick: () => extraRecept && onOpenRecipe(extraRecept.id),
                    children: [
                      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink }, children: extraRecept ? extraRecept.name : "Onbekend recept" }),
                      /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11, color: C.inkSoft }, children: [
                        extra.label,
                        extra.servings ? ` \xB7 voor ${extra.servings}` : ""
                      ] })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    onClick: () => onRemoveExtra(extra.id),
                    "aria-label": "Extra verwijderen",
                    style: { background: "none", border: "none", cursor: "pointer", padding: 8, margin: -8 },
                    children: /* @__PURE__ */ jsx(X, { size: 14, color: C.inkSoft })
                  }
                )
              ] }, extra.id);
            }),
            !day.isVerleden && (() => {
              const eters = (entry?.attendees || []).length || (cooks || []).length;
              const tekort = kliekjesTekort({ entry, extras, inventory, dagSleutel: day.key, eters, personenPerPortie: personsPerPortion });
              if (!tekort) return null;
              return /* @__PURE__ */ jsxs("div", { style: { marginLeft: 56, marginTop: 8 }, children: [
                /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 11.5, color: C.ink }, children: [
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: { width: 5, height: 5, borderRadius: "50%", background: C.brick, flexShrink: 0 } }),
                  /* @__PURE__ */ jsxs("span", { children: [
                    tekort.porties,
                    " ",
                    tekort.porties === 1 ? "portie" : "porties",
                    ", en jullie eten met ",
                    metZnAllen(tekort.eters)
                  ] }),
                  onSetPersonsPerPortion && /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: () => setPortieUitleg(portieUitleg === day.key ? null : day.key),
                      style: { ...linkKnop, fontSize: 11.5, minHeight: 44, padding: "0 8px", margin: "-14px -4px", display: "inline-flex", alignItems: "center" },
                      children: "Klopt niet?"
                    }
                  )
                ] }),
                portieUitleg === day.key && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, borderRadius: 12, padding: "10px 12px", marginTop: 8 }, children: [
                  /* @__PURE__ */ jsx("div", { style: { fontSize: 12.5, color: C.ink, marginBottom: 8 }, children: "E\xE9n portie is bij jullie genoeg voor:" }),
                  /* @__PURE__ */ jsx(PortieKeuze, { waarde: personsPerPortion, onKies: (n) => {
                    onSetPersonsPerPortion(n);
                    setPortieUitleg(null);
                  } }),
                  /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 8, lineHeight: 1.45 }, children: "Geldt voor alle kliekjes. Ook te wijzigen in Instellingen." })
                ] })
              ] });
            })(),
            !day.isVerleden && /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 7, marginLeft: 56 }, children: [
              entry?.leftoverItemId && !entry?.eatenAt && /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onAddExtra(day.key, "vriezer"),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: "none",
                    border: `1px solid ${C.mustardDeep}`,
                    borderRadius: 20,
                    padding: "5px 11px",
                    minHeight: 34,
                    cursor: "pointer",
                    fontFamily: FONT_BODY
                  },
                  children: [
                    /* @__PURE__ */ jsx(Plus, { size: 12, color: C.mustardDeep }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: C.mustardDeep, fontWeight: 600 }, children: "Nog een kliekje" })
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: () => onAddExtra(day.key),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    background: "none",
                    border: `1px dashed ${C.borderTint}`,
                    borderRadius: 20,
                    padding: "5px 11px",
                    minHeight: 34,
                    cursor: "pointer",
                    fontFamily: FONT_BODY
                  },
                  children: [
                    /* @__PURE__ */ jsx(Plus, { size: 12, color: C.inkSoft }),
                    /* @__PURE__ */ jsx("span", { style: { fontSize: 11.5, color: C.inkSoft }, children: "Iets extra's" })
                  ]
                }
              )
            ] })
          ]
        },
        day.key
      );
    }) }),
    /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", full: true, disabled: plannedCount === 0 && (extras || []).length === 0, onClick: onGenerate, children: [
      /* @__PURE__ */ jsx(ClipboardList, { size: 16 }),
      " Boodschappenlijst genereren"
    ] }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setToolsOpen((v) => !v),
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          width: "100%",
          marginTop: 12,
          background: "none",
          border: "none",
          color: C.blue,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          minHeight: 44
        },
        children: [
          /* @__PURE__ */ jsx(Sparkles, { size: 14 }),
          " Deze week snel vullen",
          toolsOpen ? /* @__PURE__ */ jsx(ChevronUp, { size: 15 }) : /* @__PURE__ */ jsx(ChevronDown, { size: 15 })
        ]
      }
    ),
    toolsOpen && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 12, marginTop: 4 }, children: [
      /* @__PURE__ */ jsx("div", { style: { marginBottom: 8 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: onAIGenerate, children: [
        /* @__PURE__ */ jsx(Wand2, { size: 16 }),
        " Laat de AI een week bedenken"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { marginBottom: 8 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onPatternGenerate, children: [
        /* @__PURE__ */ jsx(Sparkles, { size: 14 }),
        " Zoals wij normaal eten"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { marginBottom: 8 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onApplyTemplate, children: [
        /* @__PURE__ */ jsx(CalendarDays, { size: 14 }),
        " Vorige week overnemen"
      ] }) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: onDuplicate, children: [
          /* @__PURE__ */ jsx(Copy, { size: 13 }),
          " Dupliceren"
        ] }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { full: true, onClick: () => {
          onShuffle();
          setToolsOpen(false);
        }, children: [
          /* @__PURE__ */ jsx(Shuffle, { size: 13 }),
          " Door elkaar"
        ] }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { textAlign: "center", marginTop: 14 }, children: /* @__PURE__ */ jsx(
      "button",
      {
        onClick: onExportCalendar,
        style: {
          background: "none",
          border: "none",
          color: C.inkSoft,
          fontSize: 12.5,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          minHeight: 44,
          textDecoration: "underline",
          textUnderlineOffset: 3
        },
        children: "Weekmenu in je agenda zetten"
      }
    ) })
  ] });
}
function AttendeesPickerModal({ cooks, current, onSave, onAddCook, onClose }) {
  const [selected, setSelected] = useState(current || []);
  const [newName, setNewName] = useState("");
  const toggle = (name) => {
    setSelected((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);
  };
  const addAndSelect = () => {
    if (!newName.trim()) return;
    onAddCook(newName.trim());
    setSelected((prev) => [...prev, newName.trim()]);
    setNewName("");
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Wie eet er mee?", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Vink aan wie mee\xEBet \u2014 de portiegrootte en de boodschappenlijst passen zich hierop aan." }),
    cooks.length > 0 && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }, children: cooks.map((name) => /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => toggle(name),
        style: {
          padding: "8px 12px",
          borderRadius: 20,
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          border: `1.5px solid ${selected.includes(name) ? C.sage : C.borderTint}`,
          background: selected.includes(name) ? C.sage : "#fff",
          color: selected.includes(name) ? "#fff" : C.ink
        },
        children: [
          selected.includes(name) && /* @__PURE__ */ jsx(Check, { size: 12, style: { verticalAlign: -1, marginRight: 3 } }),
          name
        ]
      },
      name
    )) }),
    /* @__PURE__ */ jsx(Field, { label: "Nieuwe naam toevoegen", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, placeholder: "Bijv. Pietje", value: newName, onChange: (e) => setNewName(e.target.value), onKeyDown: (e) => e.key === "Enter" && addAndSelect() }),
      /* @__PURE__ */ jsx(PrimaryButton, { onClick: addAndSelect, disabled: !newName.trim(), children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
    ] }) }),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: -4 }, children: selected.length === 0 ? "Niemand geselecteerd \u2014 de standaard receptportie wordt gebruikt." : `${selected.length} perso${selected.length === 1 ? "on" : "nen"} geselecteerd.` }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 10 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", onClick: () => onSave(selected), children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Opslaan"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Annuleren" })
    ] })
  ] });
}
function CookPickerModal({ cooks, current, onPick, onAddCook, onRemoveCook, onClose }) {
  const [newName, setNewName] = useState("");
  const submitNew = () => {
    if (!newName.trim()) return;
    onAddCook(newName.trim());
    onPick(newName.trim());
    setNewName("");
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Wie kookt er?", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Kies iemand uit het huishouden, of voeg een nieuwe naam toe." }),
    cooks.length > 0 && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }, children: cooks.map((name) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4 }, children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => onPick(name),
          style: {
            padding: "8px 12px",
            borderRadius: 20,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            border: `1.5px solid ${current === name ? C.blue : C.borderTint}`,
            background: current === name ? C.blue : C.cardBg,
            color: current === name ? "#fff" : C.ink
          },
          children: name
        }
      ),
      /* @__PURE__ */ jsx("button", { onClick: () => onRemoveCook(name), title: "Verwijder uit lijst", style: { background: "none", border: "none", cursor: "pointer", padding: 2 }, children: /* @__PURE__ */ jsx(X, { size: 13, color: C.inkSoft }) })
    ] }, name)) }),
    /* @__PURE__ */ jsx(Field, { label: "Nieuwe naam toevoegen", children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, placeholder: "Bijv. Pietje", value: newName, onChange: (e) => setNewName(e.target.value), onKeyDown: (e) => e.key === "Enter" && submitNew() }),
      /* @__PURE__ */ jsx(PrimaryButton, { onClick: submitNew, disabled: !newName.trim(), children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 10 }, children: [
      current && /* @__PURE__ */ jsxs(GhostButton, { onClick: () => onPick(""), children: [
        /* @__PURE__ */ jsx(X, { size: 14 }),
        " Niemand toewijzen"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Sluiten" })
    ] })
  ] });
}
const DIET_TAGS = ["Vegetarisch", "Veganistisch", "Glutenvrij", "Lactosevrij", "Notenallergie", "Halal", "Suikervrij"];
const PREMIUM_FEATURES = [
  { key: "photoInventory", label: "Koelkastscanner", description: "E\xE9n foto van een kast of koelkast, automatisch omgezet naar voorraaditems.", icon: "\u{1F4F8}" },
  { key: "photoListImport", label: "Lijstje of bon inlezen", description: "Een foto van je boodschappenlijstje of de kassabon, product voor product in je voorraad gezet.", icon: "\u{1F9FE}" },
  { key: "sousChef", label: "AI-souschef", description: 'Stel tijdens het koken vragen zoals "kan ik room vervangen door melk?".', icon: "\u{1F468}\u200D\u{1F373}" },
  { key: "aiImport", label: "Recepten overnemen met AI", description: "Een foto van een kookboekpagina of een link, automatisch omgezet naar een recept.", icon: "\u2728" },
  { key: "aiWeekmenu", label: "AI-weekmenu", description: "Laat de app een hele week bedenken, afgestemd op jullie voorraad en voorkeuren.", icon: "\u{1FA84}" }
];
const GRATIS_FEATURES = [
  { key: "predictiveDepletion", label: "Voorspelde uitputting", description: "Inschatting wanneer iets op is, op basis van jullie eigen verbruik.", icon: "\u{1F4C9}" },
  { key: "householdRSVP", label: '"Wie eet er mee?"', description: "Per dag aangeven wie mee\xEBet \u2014 porties en boodschappen passen zich aan.", icon: "\u{1F64B}" }
];
function schakelStijl(aan) {
  return {
    background: aan ? C.sage : C.ceramicDark,
    boxShadow: `inset 0 0 0 1.5px ${aan ? C.sage : C.inkSoft}`
  };
}
function CookDietRow({ name, preferences, onUpdate }) {
  const [open, setOpen] = useState(false);
  const active = (preferences?.diets || []).find((d) => d.name === name)?.tags || [];
  const toggleTag = (tag) => {
    const next = active.includes(tag) ? active.filter((t) => t !== tag) : [...active, tag];
    onUpdate(name, next);
  };
  return /* @__PURE__ */ jsxs("div", { style: { padding: "8px 0", borderBottom: `1px solid ${C.ceramic}` }, children: [
    /* @__PURE__ */ jsxs("button", { onClick: () => setOpen((o) => !o), style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0 }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, fontWeight: 600 }, children: name }),
      /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: active.length ? active.join(", ") : "geen wensen" })
    ] }),
    open && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }, children: DIET_TAGS.map((tag) => /* @__PURE__ */ jsx(
      "button",
      {
        onClick: () => toggleTag(tag),
        style: {
          padding: "8px 12px",
          minHeight: 34,
          borderRadius: 12,
          fontSize: 11,
          cursor: "pointer",
          border: `1.5px solid ${active.includes(tag) ? C.sage : C.borderTint}`,
          background: active.includes(tag) ? C.sage : C.cardBg,
          color: active.includes(tag) ? "#fff" : C.inkSoft
        },
        children: tag
      },
      tag
    )) })
  ] });
}
function CookDislikeRow({ name, preferences, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [newItem, setNewItem] = useState("");
  const active = (preferences?.dislikes || []).find((d) => d.name === name)?.items || [];
  const addItem = () => {
    const val = newItem.trim();
    if (!val || active.includes(val)) return;
    onUpdate(name, [...active, val]);
    setNewItem("");
  };
  const removeItem = (item) => {
    onUpdate(name, active.filter((i) => i !== item));
  };
  return /* @__PURE__ */ jsxs("div", { style: { padding: "8px 0", borderBottom: `1px solid ${C.ceramic}` }, children: [
    /* @__PURE__ */ jsxs("button", { onClick: () => setOpen((o) => !o), style: { display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0 }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, fontWeight: 600 }, children: name }),
      /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: active.length ? active.join(", ") : "geen afkeuren" })
    ] }),
    open && /* @__PURE__ */ jsxs("div", { style: { marginTop: 8 }, children: [
      active.length > 0 && /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }, children: active.map((item) => /* @__PURE__ */ jsxs("span", { style: { display: "inline-flex", alignItems: "center", gap: 4, padding: "5px 10px", borderRadius: 12, fontSize: 11, background: C.warnBg, color: C.brick }, children: [
        item,
        /* @__PURE__ */ jsx("button", { onClick: () => removeItem(item), style: { background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex" }, children: /* @__PURE__ */ jsx(X, { size: 11, color: C.brick }) })
      ] }, item)) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6 }, children: [
        /* @__PURE__ */ jsx("input", { style: { ...inputStyle, flex: 1, fontSize: 13, padding: "7px 10px" }, placeholder: "Bijv. paddenstoelen", value: newItem, onChange: (e) => setNewItem(e.target.value), onKeyDown: (e) => e.key === "Enter" && addItem() }),
        /* @__PURE__ */ jsx("button", { "aria-label": "Toevoegen", onClick: addItem, disabled: !newItem.trim(), style: { background: C.blueBtn, border: "none", borderRadius: 10, padding: "0 12px", cursor: newItem.trim() ? "pointer" : "default", opacity: newItem.trim() ? 1 : 0.5, display: "flex", alignItems: "center" }, children: /* @__PURE__ */ jsx(Plus, { size: 14, color: C.blueBtnInk }) })
      ] })
    ] })
  ] });
}
function AvondKliekjesBlad({ dagSleutel, kliekjes = [], onEet, onClose }) {
  const [porties, setPorties] = useState(() => Object.fromEntries(kliekjes.map((k) => [k.item.id, 1])));
  const vandaagK = dateKey(/* @__PURE__ */ new Date());
  const d = parseDateKey(dagSleutel);
  const plekken = [...new Set(kliekjes.map((k) => kliekjePlek(k.item)))];
  const titel = plekken.length === 1 ? `Uit de ${plekken[0]}` : "Uit de vriezer en de koelkast";
  const keuzes = kliekjes.map((k) => ({ itemId: k.item.id, porties: porties[k.item.id] || 0, recipeId: k.recipe.id }));
  const teEten = keuzes.filter((k) => k.porties > 0);
  const pakBakjes = kliekjes.flatMap((k) => (k.item.containers || []).slice(0, porties[k.item.id] || 0));
  return /* @__PURE__ */ jsxs(Modal, { title: titel, onClose, children: [
    /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, margin: "-4px 0 4px" }, children: dagSleutel === vandaagK ? "Vanavond" : `${DAG_LANG[d.getDay()]} ${d.getDate()} ${MAAND_LANG[d.getMonth()]}` }),
    /* @__PURE__ */ jsx("div", { style: { ...TYPE.klein, color: C.inkSoft, marginBottom: 4 }, children: pakBakjes.length ? "Pak deze bakjes." : "Hoeveel eten jullie ervan?" }),
    kliekjes.map(({ item, recipe }) => {
      const aantal = porties[item.id] || 0;
      const max = Number(item.current) || 0;
      const bakjes = (item.containers || []).slice(0, aantal);
      const zet = (n) => setPorties((p) => ({ ...p, [item.id]: Math.max(0, Math.min(max, n)) }));
      return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "11px 0", borderBottom: `1px solid ${C.ceramicDark}` }, children: [
        /* @__PURE__ */ jsx("div", { style: {
          width: 46,
          height: 46,
          borderRadius: 10,
          flexShrink: 0,
          border: `2px solid ${aantal ? C.ink : C.inkSoft}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center"
        }, children: bakjes.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: bakjes.length > 1 ? 13 : 19, lineHeight: 1, fontWeight: 500, color: C.ink }, children: bakjes.join(",") }),
          /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: 8, letterSpacing: "0.1em", color: C.inkSoft, marginTop: 3 }, children: bakjes.length === 1 ? "BAKJE" : "BAKJES" })
        ] }) : /* @__PURE__ */ jsx("span", { style: { fontSize: 22 }, children: recipe.emoji || "\u{1F371}" }) }),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 14, fontWeight: 500, color: aantal ? C.ink : C.inkSoft, lineHeight: 1.3 }, children: recipe.name }),
          /* @__PURE__ */ jsx("div", { style: { ...TYPE.klein, color: C.inkSoft }, children: aantal ? `${max} ${max === 1 ? "portie" : "porties"} in de ${kliekjePlek(item)}` : "vanavond niet" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", border: `1px solid ${C.ceramicDark}`, borderRadius: 10, background: C.cardBg, flexShrink: 0 }, children: [
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => zet(aantal - 1),
              disabled: aantal <= 0,
              "aria-label": `Minder ${recipe.name}`,
              style: { width: 40, height: 44, background: "none", border: "none", cursor: aantal > 0 ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center" },
              children: /* @__PURE__ */ jsx(Minus, { size: 15, color: aantal > 0 ? C.ink : C.offBtn })
            }
          ),
          /* @__PURE__ */ jsx("span", { style: { width: 22, textAlign: "center", fontWeight: 600, fontSize: 14, color: C.ink }, children: aantal }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => zet(aantal + 1),
              disabled: aantal >= max,
              "aria-label": `Meer ${recipe.name}`,
              style: { width: 40, height: 44, background: "none", border: "none", cursor: aantal < max ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center" },
              children: /* @__PURE__ */ jsx(Plus, { size: 15, color: aantal < max ? C.ink : C.offBtn })
            }
          )
        ] })
      ] }, item.id);
    }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 14 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", full: true, disabled: !teEten.length, onClick: () => onEet(teEten), children: [
      /* @__PURE__ */ jsx(Check, { size: 16 }),
      " Opgegeten"
    ] }) }),
    /* @__PURE__ */ jsxs("div", { style: { ...TYPE.klein, color: C.inkSoft, textAlign: "center", marginTop: 9 }, children: [
      pakBakjes.length ? `Bakje ${bakjesTekst(pakBakjes)} ${pakBakjes.length === 1 ? "komt" : "komen"} vrij. ` : "",
      "De avond staat daarna als gegeten."
    ] })
  ] });
}
function PortieKeuze({ waarde = 1, onKies }) {
  return /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6 }, role: "radiogroup", "aria-label": "Personen per portie", children: [1, 2, 3, 4].map((n) => {
    const aan = Number(waarde) === n;
    return /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": aan,
        onClick: () => onKies && onKies(n),
        style: {
          width: 44,
          height: 44,
          borderRadius: "50%",
          flexShrink: 0,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          fontSize: 14,
          fontWeight: 600,
          background: aan ? C.blueBtn : "transparent",
          border: `1.5px solid ${aan ? C.blue : C.inkSoft}`,
          color: aan ? C.blueBtnInk : C.inkSoft
        },
        children: n
      },
      n
    );
  }) });
}
function SettingsModal({ household, members, preferences, cooks, onRename, onLogout, onOpenMagnet, onOpenTabletMode, onShowWelcome, onExportBackup, onToggleDarkMode, onSetWinkeldagen, onSetContainerNumbering, onSetContainerCount, onSetPersonsPerPortion = null, onSetApparaten = null, onSetWinkels = null, onSetKinderen = null, onOpenControle, onOpenLogboek, aantalBevindingen = 0, heeftPremium = false, dataConsent = false, onSetDataConsent, onSetHouseholdFacts, huishoudFeiten = null, onMoveCategoryOrder, onUpdateCookDiets, onUpdateCookDislikes, onTogglePremium, onClose }) {
  const hoofdDag = preferences.shoppingDay == null ? 6 : Number(preferences.shoppingDay);
  const extraDagen = winkelDagen(hoofdDag, preferences.shoppingDaysExtra).filter((d) => d !== hoofdDag);
  const [hoofddagOpen, setHoofddagOpen] = useState(false);
  const [name, setName] = useState(household?.name || "");
  const [savingName, setSavingName] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [delenOpen, setDelenOpen] = useState(false);
  const [nameError, setNameError] = useState("");
  const saveName = async () => {
    if (!onRename || !name.trim() || name.trim() === household?.name) return;
    setSavingName(true);
    setNameError("");
    try {
      await onRename(name.trim());
    } catch (e) {
      console.error("Huishouden hernoemen mislukt:", e);
      setNameError("De nieuwe naam kon niet worden opgeslagen. Controleer je verbinding en probeer opnieuw.");
      setName(household?.name || "");
    }
    setSavingName(false);
  };
  const copyCode = async () => {
    if (!household?.invite_code) return;
    try {
      await navigator.clipboard.writeText(household.invite_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch (e) {
      console.error("Kopi\xEBren naar klembord mislukt:", e);
      setCopyError(true);
    }
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Instellingen", onClose, children: [
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Naam van je huishouden" }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: name, onChange: (e) => setName(e.target.value), placeholder: "Bijv. Familie Jansen" }),
      /* @__PURE__ */ jsx(PrimaryButton, { onClick: saveName, disabled: savingName || !name.trim() || name.trim() === household?.name, children: savingName ? /* @__PURE__ */ jsx(PollepelLoader, { size: 17, inline: true, delay: 0 }) : /* @__PURE__ */ jsx(Check, { size: 16 }) })
    ] }),
    nameError && /* @__PURE__ */ jsx("p", { role: "alert", style: { fontSize: 12, color: C.brick, margin: "-8px 0 14px", lineHeight: 1.45 }, children: nameError }),
    household?.invite_code && (() => {
      const link = `${window.location.origin}/?uitnodiging=${encodeURIComponent(household.invite_code)}`;
      const bericht = `Doe je mee in ons kookboek op Pollepel? Dan delen we onze recepten, voorraad, het weekmenu en de boodschappenlijst.

${link}`;
      const deel = async () => {
        setCopyError(false);
        if (navigator.share) {
          try {
            await navigator.share({ title: "Pollepel", text: bericht });
            return;
          } catch (e) {
            return;
          }
        }
        try {
          await navigator.clipboard.writeText(bericht);
          setCopied(true);
          setTimeout(() => setCopied(false), 2500);
        } catch (e) {
          console.error("Delen en kopi\xEBren beide mislukt:", e);
          setCopyError(true);
        }
      };
      return /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Huisgenoot uitnodigen" }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 10px", lineHeight: 1.5 }, children: "Pollepel werkt pas echt als je hem samen gebruikt. Stuur deze link en je huisgenoot zit meteen in hetzelfde kookboek." }),
        /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: deel, children: [
          /* @__PURE__ */ jsx(Share2, { size: 16 }),
          " Uitnodiging versturen"
        ] }),
        copied && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.sage, margin: "8px 0 0" }, children: "Uitnodiging gekopieerd \u2014 plak hem in een berichtje." }),
        copyError && /* @__PURE__ */ jsxs("p", { role: "alert", style: { fontSize: 12, color: C.brick, margin: "8px 0 0" }, children: [
          "Delen lukt niet in deze browser. Geef dan deze code door: ",
          /* @__PURE__ */ jsx("strong", { children: household.invite_code })
        ] }),
        /* @__PURE__ */ jsxs("details", { style: { marginTop: 10, marginBottom: 16 }, children: [
          /* @__PURE__ */ jsx("summary", { style: { fontSize: 11.5, color: C.inkSoft, cursor: "pointer" }, children: "Liever de code doorgeven?" }),
          /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "10px 12px", marginTop: 8 }, children: [
            /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 1, flex: 1 }, children: household.invite_code }),
            /* @__PURE__ */ jsx("button", { "aria-label": "Code kopi\xEBren", onClick: copyCode, style: { background: C.ceramic, border: "none", borderRadius: 10, padding: 8, cursor: "pointer", display: "flex" }, children: /* @__PURE__ */ jsx(Copy, { size: 15, color: C.blue }) })
          ] })
        ] })
      ] });
    })(),
    members && members.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Wie kan inloggen" }),
      /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16 }, children: members.map((m, idx) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "9px 12px", borderBottom: idx < members.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
        /* @__PURE__ */ jsx("div", { style: { width: 26, height: 26, borderRadius: "50%", background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: C.blue, flexShrink: 0 }, children: (m.displayName || m.email || "?").charAt(0).toUpperCase() }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, flex: 1 }, children: m.displayName || m.email }),
        m.role === "owner" && /* @__PURE__ */ jsx(Pill, { children: "eigenaar" })
      ] }, m.userId || idx)) })
    ] }),
    cooks && cooks.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      onSetKinderen && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 4px" }, children: "Kinderen" }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: 0, marginBottom: 8, lineHeight: 1.45 }, children: "Een kind telt in de AGV-bouwer en bij de souschef als een halve portie." }),
        /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16, padding: "0 12px" }, children: cooks.map((naam, i) => {
          const lijst = Array.isArray(preferences.kinderen) ? preferences.kinderen : [];
          const aan = lijst.includes(naam);
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              role: "switch",
              "aria-checked": aan,
              "aria-label": `${naam} is een kind`,
              onClick: () => onSetKinderen(aan ? lijst.filter((x) => x !== naam) : [...lijst.filter((x) => cooks.includes(x)), naam]),
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                minHeight: 44,
                background: "none",
                border: "none",
                borderTop: i ? `1px solid ${C.ceramic}` : "none",
                padding: 0,
                cursor: "pointer",
                fontFamily: FONT_BODY
              },
              children: [
                /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, fontWeight: 600 }, children: naam }),
                /* @__PURE__ */ jsxs("span", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                  /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: aan ? "kind" : "volwassene" }),
                  /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: {
                    width: 40,
                    height: 24,
                    borderRadius: 20,
                    ...schakelStijl(aan),
                    display: "flex",
                    alignItems: "center",
                    padding: 3,
                    boxSizing: "border-box",
                    justifyContent: aan ? "flex-end" : "flex-start"
                  }, children: /* @__PURE__ */ jsx("span", { style: { width: 18, height: 18, borderRadius: 9, background: "#fff" } }) })
                ] })
              ]
            },
            naam
          );
        }) })
      ] }),
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Dieetwensen & allergie\xEBn" }),
      /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16, padding: "4px 12px" }, children: cooks.map((cookName) => /* @__PURE__ */ jsx(CookDietRow, { name: cookName, preferences, onUpdate: onUpdateCookDiets }, cookName)) }),
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Afkeuren per huisgenoot" }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: -4, marginBottom: 8 }, children: 'Geen dieet, gewoon een voorkeur \u2014 bijv. "paddenstoelen". Je krijgt een seintje op een recept, geen harde blokkade.' }),
      /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16, padding: "4px 12px" }, children: cooks.map((cookName) => /* @__PURE__ */ jsx(CookDislikeRow, { name: cookName, preferences, onUpdate: onUpdateCookDislikes }, cookName)) })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, fontWeight: 700, color: C.inkSoft, letterSpacing: "0.04em", textTransform: "uppercase", margin: "22px 0 8px" }, children: "Hoe de app werkt" }),
    /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 6, overflow: "hidden" }, children: [
      /* @__PURE__ */ jsx("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
        /* @__PURE__ */ jsxs("span", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: C.ink }, children: [
          /* @__PURE__ */ jsx(Moon, { size: 15, color: C.blue }),
          " Donkere modus"
        ] }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: onToggleDarkMode,
            "aria-label": "Donkere modus aan of uit",
            style: {
              width: 46,
              height: 28,
              borderRadius: 20,
              flexShrink: 0,
              cursor: "pointer",
              border: "none",
              ...schakelStijl(!!preferences?.darkMode),
              display: "flex",
              alignItems: "center",
              padding: 3,
              justifyContent: preferences?.darkMode ? "flex-end" : "flex-start"
            },
            children: /* @__PURE__ */ jsx("span", { style: { width: 22, height: 22, borderRadius: 11, background: "#fff" } })
          }
        )
      ] }) }),
      /* @__PURE__ */ jsxs("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14, color: C.ink }, children: "Bakjes nummeren" }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, lineHeight: 1.45 }, children: "Plak genummerde stickers op je vriesbakjes. De app zegt welk nummer je moet pakken \u2014 schrijven hoeft niet meer." })
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => onSetContainerNumbering(!preferences.containerNumbering),
              "aria-label": "Bakjes nummeren aan of uit",
              style: {
                width: 46,
                height: 28,
                borderRadius: 20,
                flexShrink: 0,
                cursor: "pointer",
                border: "none",
                ...schakelStijl(!!preferences.containerNumbering),
                display: "flex",
                alignItems: "center",
                padding: 3,
                justifyContent: preferences.containerNumbering ? "flex-end" : "flex-start"
              },
              children: /* @__PURE__ */ jsx("span", { style: { width: 22, height: 22, borderRadius: 11, background: "#fff" } })
            }
          )
        ] }),
        preferences.containerNumbering && /* @__PURE__ */ jsx("div", { style: { marginTop: 10 }, children: /* @__PURE__ */ jsx(Field, { label: "Hoeveel genummerde bakjes heb je?", children: /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            type: "number",
            style: inputStyle,
            value: preferences.containerCount == null ? 40 : preferences.containerCount,
            onChange: (e) => onSetContainerCount(Math.max(1, Number(e.target.value) || 1))
          }
        ) }) })
      ] }),
      onSetPersonsPerPortion && /* @__PURE__ */ jsxs("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, marginBottom: 2 }, children: "E\xE9n portie is genoeg voor" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginBottom: 9, lineHeight: 1.45 }, children: "Zoveel mensen eten er bij jullie van \xE9\xE9n bakje. Het weekmenu meldt een kliekje als te weinig pas als het onder dat aantal blijft." }),
        /* @__PURE__ */ jsx(PortieKeuze, { waarde: preferences.personsPerPortion || 1, onKies: onSetPersonsPerPortion })
      ] }),
      onSetWinkels && /* @__PURE__ */ jsxs("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, marginBottom: 2 }, children: "Jullie supermarkt" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginBottom: 9, lineHeight: 1.45 }, children: "Op je boodschappenlijst zie je welke producten daar deze week in de aanbieding zijn. Kies er hoogstens vier." }),
        /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: Object.entries(WINKEL_NAAM).map(([id, naam]) => {
          const lijst = Array.isArray(preferences.winkels) ? preferences.winkels : [];
          const aan = lijst.includes(id);
          const vol = !aan && lijst.length >= 4;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-pressed": aan,
              disabled: vol,
              onClick: () => onSetWinkels(aan ? lijst.filter((x) => x !== id) : [...lijst, id]),
              style: {
                minHeight: 40,
                padding: "0 12px",
                borderRadius: 20,
                cursor: vol ? "default" : "pointer",
                fontFamily: FONT_BODY,
                fontSize: 13,
                background: aan ? C.successBg : "transparent",
                color: aan ? C.sage : vol ? C.inkSoft : C.ink,
                border: `1px solid ${aan ? C.sage : C.ceramicDark}`,
                fontWeight: aan ? 600 : 400,
                opacity: vol ? 0.6 : 1
              },
              children: [
                aan ? "\u2713 " : "",
                naam
              ]
            },
            id
          );
        }) })
      ] }),
      onSetApparaten && /* @__PURE__ */ jsxs("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, marginBottom: 2 }, children: "Keukenapparaten" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginBottom: 9, lineHeight: 1.45 }, children: Array.isArray(preferences.apparaten) ? "Het weekvoorstel slaat recepten over voor een apparaat dat jullie niet hebben." : "Nog niet ingesteld: het weekvoorstel stelt alles voor. Tik aan wat jullie hebben." }),
        /* @__PURE__ */ jsx("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 }, children: APPARATEN.map((a) => {
          const lijst = Array.isArray(preferences.apparaten) ? preferences.apparaten : [];
          const aan = lijst.includes(a.id);
          return /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              "aria-pressed": aan,
              onClick: () => onSetApparaten(aan ? lijst.filter((x) => x !== a.id) : [...lijst, a.id]),
              style: {
                minHeight: 40,
                padding: "0 12px",
                borderRadius: 20,
                cursor: "pointer",
                fontFamily: FONT_BODY,
                fontSize: 13,
                background: aan ? C.successBg : "transparent",
                color: aan ? C.sage : C.ink,
                border: `1px solid ${aan ? C.sage : C.ceramicDark}`,
                fontWeight: aan ? 600 : 400
              },
              children: [
                aan ? "\u2713 " : "",
                a.naam
              ]
            },
            a.id
          );
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { padding: "12px", borderBottom: `1px solid ${C.ceramic}` }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, marginBottom: 2 }, children: "Boodschappendagen" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, marginBottom: 9 }, children: extraDagen.length === 0 ? "E\xE9n ronde per week. Tik een dag aan om er een tweede ronde bij te zetten." : `${extraDagen.length + 1} rondes per week. Je boodschappenlijst krijgt een streep tussen wat nu moet en wat kan wachten.` }),
        /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" }, children: [1, 2, 3, 4, 5, 6, 0].map((d) => {
          const isHoofd = d === hoofdDag;
          const isExtra = extraDagen.includes(d);
          const aan = isHoofd || isExtra;
          return /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => {
                if (isHoofd) return;
                onSetWinkeldagen(hoofdDag, isExtra ? extraDagen.filter((x) => x !== d) : [...extraDagen, d]);
              },
              "aria-pressed": aan,
              "aria-label": `${DAG_LANG[d]}${isHoofd ? " \u2014 hoofddag" : ""}`,
              title: isHoofd ? "Hoofddag: hier begint je weekmenu" : DAG_LANG[d],
              style: {
                width: 40,
                height: 40,
                borderRadius: "50%",
                flexShrink: 0,
                cursor: isHoofd ? "default" : "pointer",
                fontFamily: FONT_BODY,
                fontSize: 13,
                fontWeight: 600,
                background: isHoofd ? C.blueBtn : isExtra ? C.ceramic : "transparent",
                border: `1.5px solid ${aan ? C.blue : C.inkSoft}`,
                color: isHoofd ? C.blueBtnInk : isExtra ? C.blue : C.inkSoft
              },
              children: DAG_KORT[d]
            },
            d
          );
        }) }),
        /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, marginTop: 9, lineHeight: 1.5 }, children: [
          "Je weekmenu begint op ",
          DAG_LANG[hoofdDag],
          ".",
          " ",
          /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setHoofddagOpen((v) => !v), style: linkKnop, children: hoofddagOpen ? "Verbergen" : "Andere dag" })
        ] }),
        hoofddagOpen && /* @__PURE__ */ jsx(
          "select",
          {
            style: { ...inputStyle, marginTop: 8 },
            value: hoofdDag,
            onChange: (e) => {
              const nieuw = Number(e.target.value);
              onSetWinkeldagen(nieuw, extraDagen.filter((x) => x !== nieuw));
            },
            children: [1, 2, 3, 4, 5, 6, 0].map((d) => /* @__PURE__ */ jsx("option", { value: d, children: DAG_LANG[d].charAt(0).toUpperCase() + DAG_LANG[d].slice(1) }, d))
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Volgorde boodschappenlijst" }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 16 }, children: (preferences?.categoryOrder && preferences.categoryOrder.length === CATEGORIES.length ? preferences.categoryOrder : CATEGORIES).map((cat, idx, arr) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", borderBottom: idx < arr.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink, flex: 1 }, children: cat }),
      /* @__PURE__ */ jsx("button", { onClick: () => onMoveCategoryOrder(cat, -1), disabled: idx === 0, style: { background: "none", border: "none", cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.3 : 1, padding: 4 }, children: /* @__PURE__ */ jsx(ChevronUp, { size: 15, color: C.inkSoft }) }),
      /* @__PURE__ */ jsx("button", { onClick: () => onMoveCategoryOrder(cat, 1), disabled: idx === arr.length - 1, style: { background: "none", border: "none", cursor: idx === arr.length - 1 ? "default" : "pointer", opacity: idx === arr.length - 1 ? 0.3 : 1, padding: 4 }, children: /* @__PURE__ */ jsx(ChevronDown, { size: 15, color: C.inkSoft }) })
    ] }, cat)) }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Altijd gratis" }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 6, overflow: "hidden" }, children: GRATIS_FEATURES.map((feat, idx) => /* @__PURE__ */ jsxs("div", { style: { padding: "11px 12px", borderBottom: idx < GRATIS_FEATURES.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: C.ink, fontWeight: 600 }, children: [
        /* @__PURE__ */ jsx("span", { children: feat.icon }),
        " ",
        feat.label,
        /* @__PURE__ */ jsx(Pill, { tone: "ok", children: "gratis" })
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "4px 0 0" }, children: feat.description })
    ] }, feat.key)) }),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "0 0 16px", lineHeight: 1.45 }, children: "Dit is rekenwerk op gegevens die je zelf hebt ingevoerd. Dat kost niets om te draaien, dus dat blijft gratis." }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, margin: "0 0 8px" }, children: [
      /* @__PURE__ */ jsx("span", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft }, children: "Met Premium" }),
      heeftPremium ? /* @__PURE__ */ jsx(Pill, { tone: "ok", children: "actief" }) : /* @__PURE__ */ jsx(Pill, { tone: "auto", children: "proefstand" })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 6, overflow: "hidden" }, children: PREMIUM_FEATURES.map((feat, idx) => {
      const on = preferences?.premium ? preferences.premium[feat.key] !== false : true;
      return /* @__PURE__ */ jsxs("div", { style: { padding: "11px 12px", borderBottom: idx < PREMIUM_FEATURES.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
          /* @__PURE__ */ jsxs("span", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: C.ink, fontWeight: 600 }, children: [
            /* @__PURE__ */ jsx("span", { children: feat.icon }),
            " ",
            feat.label
          ] }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => onTogglePremium(feat.key),
              style: { width: 38, height: 21, borderRadius: 20, background: on ? C.mustard : C.ceramicDark, position: "relative", border: "none", cursor: "pointer", transition: "background 0.15s", flexShrink: 0 },
              children: /* @__PURE__ */ jsx("div", { style: { position: "absolute", top: 2, left: on ? 19 : 2, width: 17, height: 17, borderRadius: "50%", background: "#fff", transition: "left 0.15s" } })
            }
          )
        ] }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "4px 0 0" }, children: feat.description })
      ] }, feat.key);
    }) }),
    /* @__PURE__ */ jsxs("p", { style: { fontSize: 11, color: C.inkSoft, margin: "0 0 16px", lineHeight: 1.45 }, children: [
      "Deze functies gebruiken AI, en dat kost per keer geld. Daarom zitten ze in het abonnement.",
      heeftPremium ? " Jullie abonnement loopt \u2014 bedankt daarvoor." : " Zolang er nog geen abonnement is, kun je ze in deze proefstand gewoon gebruiken."
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, fontWeight: 700, color: C.inkSoft, letterSpacing: "0.04em", textTransform: "uppercase", margin: "22px 0 8px" }, children: "Hulpmiddelen" }),
    /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 6, overflow: "hidden" }, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onOpenMagnet,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", borderBottom: `1px solid ${C.ceramic}`, cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(Printer, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Koelkastmagneet printen" })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onOpenTabletMode,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", borderBottom: `1px solid ${C.ceramic}`, cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(ScanLine, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column" }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Scanstation starten" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: "Zet een tablet in de keuken en scan barcodes om je voorraad bij te werken" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onOpenControle,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", borderBottom: `1px solid ${C.ceramic}`, cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(CheckCircle2, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column" }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 13.5, color: C.ink }, children: "Gegevens controleren" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: aantalBevindingen === 0 ? "Alles ziet er goed uit" : `${aantalBevindingen} ding${aantalBevindingen > 1 ? "en" : ""} om na te kijken` })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onShowWelcome,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", borderBottom: `1px solid ${C.ceramic}`, cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(Sparkles, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column" }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Uitleg opnieuw bekijken" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: "Hoe Pollepel werkt, in drie schermen" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onOpenLogboek,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", borderBottom: `1px solid ${C.ceramic}`, cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(AlertTriangle, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column" }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Foutlogboek" }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: "Werkt er iets niet? Deel dit, dan zie ik wat er misging" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: onExportBackup,
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", cursor: "pointer", textAlign: "left" },
          children: [
            /* @__PURE__ */ jsx(Download, { size: 16, color: C.blue }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Backup downloaden" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 11.5, fontWeight: 700, color: C.inkSoft, letterSpacing: "0.04em", textTransform: "uppercase", margin: "22px 0 8px" }, children: "Meehelpen" }),
    /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 6, overflow: "hidden" }, children: /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setDelenOpen(true),
        style: { display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "12px 12px", background: "none", border: "none", cursor: "pointer", textAlign: "left" },
        children: [
          /* @__PURE__ */ jsx(BarChart3, { size: 16, color: C.blue }),
          /* @__PURE__ */ jsxs("span", { style: { display: "flex", flexDirection: "column", flex: 1 }, children: [
            /* @__PURE__ */ jsx("span", { style: { fontSize: 14, color: C.ink }, children: "Geanonimiseerd meetellen" }),
            /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: dataConsent ? "Staat aan \u2014 bekijk wat er precies meegaat" : "Staat uit. Er gaat niets van jullie naar buiten" })
          ] }),
          dataConsent && /* @__PURE__ */ jsx(Pill, { tone: "ok", children: "aan" }),
          /* @__PURE__ */ jsx(ChevronRight, { size: 16, color: C.inkSoft })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs("div", { style: { marginTop: 18, paddingTop: 14, borderTop: `1px solid ${C.ceramic}` }, children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setPrivacyOpen(true),
          style: {
            background: "none",
            border: "none",
            padding: "8px 0",
            cursor: "pointer",
            color: C.blue,
            fontSize: 13,
            fontFamily: FONT_BODY,
            minHeight: 44,
            textDecoration: "underline",
            textUnderlineOffset: 3,
            display: "block"
          },
          children: "Wat bewaart Pollepel over ons?"
        }
      ),
      !confirmDelete ? /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setConfirmDelete(true),
          style: {
            background: "none",
            border: "none",
            padding: "8px 0",
            cursor: "pointer",
            color: C.inkSoft,
            fontSize: 12.5,
            fontFamily: FONT_BODY,
            minHeight: 44,
            display: "block"
          },
          children: "Account verwijderen"
        }
      ) : /* @__PURE__ */ jsxs("div", { style: { background: C.warnBg, border: "none", borderRadius: 12, padding: 13, marginTop: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 13.5, fontWeight: 600, color: C.brick, marginBottom: 6 }, children: "Weet je het zeker?" }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.ink, margin: "0 0 10px", lineHeight: 1.5 }, children: "Je account wordt verwijderd. Ben je de laatste in dit huishouden, dan verdwijnen ook alle recepten, je voorraad, het weekmenu en de boodschappenlijst \u2014 voorgoed. Zijn er nog huisgenoten, dan blijft hun kookboek gewoon bestaan." }),
        /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 8px" }, children: [
          "Typ ",
          /* @__PURE__ */ jsx("strong", { children: "VERWIJDER" }),
          " om te bevestigen:"
        ] }),
        /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            style: { ...inputStyle, marginBottom: 10 },
            value: deleteConfirmText,
            onChange: (e) => setDeleteConfirmText(e.target.value),
            placeholder: "VERWIJDER"
          }
        ),
        deleteError && /* @__PURE__ */ jsx("p", { role: "alert", style: { fontSize: 12, color: C.brick, margin: "0 0 8px" }, children: deleteError }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx(
            PrimaryButton,
            {
              tone: "brick",
              disabled: deleteConfirmText.trim().toUpperCase() !== "VERWIJDER" || deleting,
              onClick: async () => {
                setDeleting(true);
                setDeleteError("");
                try {
                  await window.householdAPI.deleteAccount();
                  window.location.reload();
                } catch (e) {
                  console.error("Account verwijderen mislukt:", e);
                  setDeleteError("Het verwijderen is niet gelukt. Controleer je verbinding en probeer het opnieuw.");
                  setDeleting(false);
                }
              },
              children: deleting ? "Bezig\u2026" : "Definitief verwijderen"
            }
          ),
          /* @__PURE__ */ jsx(GhostButton, { onClick: () => {
            setConfirmDelete(false);
            setDeleteConfirmText("");
            setDeleteError("");
          }, children: "Annuleren" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("p", { style: { fontSize: 10.5, color: C.inkSoft, textAlign: "center", marginTop: 20, fontFamily: FONT_MONO }, children: [
      "Pollepel ",
      APP_VERSIE
    ] }),
    privacyOpen && /* @__PURE__ */ jsx(PrivacyModal, { onClose: () => setPrivacyOpen(false) }),
    delenOpen && /* @__PURE__ */ jsx(
      DataDelenModal,
      {
        household,
        dataConsent,
        onSetDataConsent,
        onSetHouseholdFacts,
        huishoudFeiten,
        onClose: () => setDelenOpen(false)
      }
    )
  ] });
}
function DataDelenModal({ household, dataConsent, onSetDataConsent, onSetHouseholdFacts, huishoudFeiten, onClose }) {
  const [bezig, setBezig] = useState(false);
  const [rijen, setRijen] = useState(null);
  const [laadFout, setLaadFout] = useState("");
  const bron = huishoudFeiten || {
    regionPc2: household && household.region_pc2 || "",
    adults: household && household.adults != null ? household.adults : null,
    children: household && household.children != null ? household.children : null
  };
  const [pc2, setPc2] = useState(bron.regionPc2 || "");
  const [adults, setAdults] = useState(bron.adults == null ? "" : String(bron.adults));
  const [children, setChildren] = useState(bron.children == null ? "" : String(bron.children));
  const [feitenBezig, setFeitenBezig] = useState(false);
  const [feitenKlaar, setFeitenKlaar] = useState(false);
  const kop = { fontFamily: FONT_DISPLAY, fontSize: 15, margin: "18px 0 4px", color: C.ink };
  const tekst = { fontSize: 13, color: C.ink, lineHeight: 1.55, margin: "0 0 8px" };
  const lijst = { fontSize: 13, color: C.ink, lineHeight: 1.55, margin: "0 0 8px", paddingLeft: 18 };
  const laadRijen = useCallback(() => {
    if (!window.householdAPI || !window.householdAPI.myEvents) {
      setRijen([]);
      return;
    }
    setLaadFout("");
    window.householdAPI.myEvents(50).then((r) => setRijen(Array.isArray(r) ? r : [])).catch((e) => {
      setRijen([]);
      setLaadFout("De lijst kon niet geladen worden.");
      console.warn(e);
    });
  }, []);
  useEffect(() => {
    if (dataConsent) laadRijen();
  }, [dataConsent, laadRijen]);
  const schakel = async (aan) => {
    setBezig(true);
    await onSetDataConsent(aan);
    setBezig(false);
    if (aan) laadRijen();
  };
  const bewaarFeiten = async () => {
    setFeitenBezig(true);
    setFeitenKlaar(false);
    const cijfers = (v) => String(v).trim() === "" ? null : Math.max(0, Math.min(20, parseInt(v, 10) || 0));
    try {
      await onSetHouseholdFacts({
        regionPc2: String(pc2).replace(/\D/g, "").slice(0, 2) || null,
        adults: cijfers(adults),
        children: cijfers(children)
      });
      setFeitenKlaar(true);
    } catch (e) {
    }
    setFeitenBezig(false);
  };
  const WOORD = {
    gekookt: "gekookt",
    verbruikt: "uit de voorraad",
    gekocht: "gekocht",
    afgeweken: "anders gekocht dan gepland",
    niet_gekookt: "niet gekookt",
    verlopen: "over de datum weggegooid"
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Geanonimiseerd meetellen", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { ...tekst, marginTop: 0 }, children: "Pollepel kan optellen wat er in Nederlandse keukens gebeurt: wat er gekookt wordt, welke verpakkingsmaten mensen werkelijk meenemen, en wat er over de datum gaat. Die cijfers zijn waardevol voor supermarkten en fabrikanten, en daarmee kan deze app blijven bestaan zonder dat jullie ervoor betalen." }),
    /* @__PURE__ */ jsxs("p", { style: tekst, children: [
      "Het staat ",
      /* @__PURE__ */ jsx("strong", { children: "standaard uit" }),
      ". Zet je het aan, dan gaat er geen enkel gegeven mee waar jullie in te herkennen zijn."
    ] }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Wat er w\xE9l meegaat" }),
    /* @__PURE__ */ jsxs("ul", { style: lijst, children: [
      /* @__PURE__ */ jsx("li", { children: "Dat er gekookt is, op welk moment van de dag en voor hoeveel mensen" }),
      /* @__PURE__ */ jsx("li", { children: "Welke producten eraf gingen en hoeveel" }),
      /* @__PURE__ */ jsx("li", { children: "Wat er gekocht is, en of dat afweek van de boodschappenlijst" }),
      /* @__PURE__ */ jsx("li", { children: "Wat er over de datum ging" })
    ] }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Wat er nooit meegaat" }),
    /* @__PURE__ */ jsxs("ul", { style: lijst, children: [
      /* @__PURE__ */ jsx("li", { children: "Je naam, e-mailadres, huishoudnaam of die van je huisgenoten" }),
      /* @__PURE__ */ jsx("li", { children: "De namen van je eigen recepten \u2014 alleen die uit het gedeelde kookboek" }),
      /* @__PURE__ */ jsx("li", { children: `Namen van kliekjes: "Vriezer: oma's soep" wordt simpelweg "kliekje"` }),
      /* @__PURE__ */ jsx("li", { children: "Dieetwensen, allergie\xEBn, wat iemand niet lust, en elke vrije tekst" }),
      /* @__PURE__ */ jsx("li", { children: "Je adres of locatie \u2014 hooguit de eerste twee cijfers van je postcode, en dat alleen als je dat zelf invult" })
    ] }),
    /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 10px", lineHeight: 1.5 }, children: "De regels staan niet onder jullie huishouden, maar onder een los nummer zonder verband met jullie account. Wij kunnen ze zelf niet meer naar jullie terugleiden. Na twee jaar worden ze verwijderd." }),
    /* @__PURE__ */ jsxs("div", { style: { background: dataConsent ? C.successBg : C.cardBg, border: `1.5px solid ${dataConsent ? C.sage : C.borderTint}`, borderRadius: 12, padding: 13, margin: "16px 0 6px" }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 14, fontWeight: 600, color: C.ink }, children: dataConsent ? "Jullie tellen mee" : "Meetellen staat uit" }),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => schakel(!dataConsent),
            disabled: bezig,
            "aria-label": dataConsent ? "Meetellen uitzetten" : "Meetellen aanzetten",
            style: { width: 44, height: 25, borderRadius: 20, ...schakelStijl(!!dataConsent), position: "relative", border: "none", cursor: bezig ? "default" : "pointer", transition: "background 0.15s", flexShrink: 0, opacity: bezig ? 0.6 : 1 },
            children: /* @__PURE__ */ jsx("div", { style: { position: "absolute", top: 2, left: dataConsent ? 21 : 2, width: 21, height: 21, borderRadius: "50%", background: "#fff", transition: "left 0.15s" } })
          }
        )
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11.5, color: C.inkSoft, margin: "8px 0 0", lineHeight: 1.5 }, children: "Je kunt dit altijd weer uitzetten. Wat er dan al stond telt nergens meer in mee." })
    ] }),
    dataConsent && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("h3", { style: kop, children: "Twee dingen die de cijfers scherper maken" }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.inkSoft, margin: "0 0 10px", lineHeight: 1.5 }, children: "Helemaal vrijwillig, en je mag het leeg laten. Met de eerste twee cijfers van je postcode kunnen we zien of Groningen anders kookt dan Zeeland. Met het aantal mensen kunnen we hoeveelheden per persoon uitrekenen in plaats van per huishouden." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }, children: [
        /* @__PURE__ */ jsxs("label", { style: { flex: "1 1 90px", minWidth: 90 }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft, display: "block", marginBottom: 3 }, children: "Postcode (2 cijfers)" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              inputMode: "numeric",
              autoComplete: "off",
              maxLength: 2,
              placeholder: "30",
              style: inputStyle,
              value: pc2,
              onChange: (e) => {
                setPc2(e.target.value.replace(/\D/g, "").slice(0, 2));
                setFeitenKlaar(false);
              }
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("label", { style: { flex: "1 1 80px", minWidth: 80 }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft, display: "block", marginBottom: 3 }, children: "Volwassenen" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              inputMode: "numeric",
              autoComplete: "off",
              placeholder: "2",
              style: inputStyle,
              value: adults,
              onChange: (e) => {
                setAdults(e.target.value.replace(/\D/g, "").slice(0, 2));
                setFeitenKlaar(false);
              }
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("label", { style: { flex: "1 1 80px", minWidth: 80 }, children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft, display: "block", marginBottom: 3 }, children: "Kinderen" }),
          /* @__PURE__ */ jsx(
            "input",
            {
              inputMode: "numeric",
              autoComplete: "off",
              placeholder: "0",
              style: inputStyle,
              value: children,
              onChange: (e) => {
                setChildren(e.target.value.replace(/\D/g, "").slice(0, 2));
                setFeitenKlaar(false);
              }
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }, children: [
        /* @__PURE__ */ jsx(GhostButton, { onClick: bewaarFeiten, disabled: feitenBezig, children: feitenBezig ? "Bezig\u2026" : "Bewaren" }),
        feitenKlaar && /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.sage }, children: "Bewaard." })
      ] }),
      /* @__PURE__ */ jsx("h3", { style: kop, children: "Wat er van jullie is vastgelegd" }),
      rijen === null ? /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.inkSoft, margin: 0 }, children: "Bezig met ophalen\\u2026" }) : rijen.length === 0 ? /* @__PURE__ */ jsx("p", { style: { fontSize: 12.5, color: C.inkSoft, margin: 0, lineHeight: 1.5 }, children: laadFout || "Nog niets. Zodra je iets kookt of afvinkt, verschijnt het hier \u2014 dan zie je precies wat er meegaat." }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, overflow: "hidden" }, children: rijen.map((r, idx) => /* @__PURE__ */ jsxs("div", { style: { padding: "9px 12px", borderBottom: idx < rijen.length - 1 ? `1px solid ${C.ceramic}` : "none", display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }, children: [
          /* @__PURE__ */ jsxs("span", { style: { fontSize: 12.5, color: C.ink }, children: [
            WOORD[r.event] || r.event,
            r.product ? /* @__PURE__ */ jsxs("span", { style: { color: C.inkSoft }, children: [
              " \\u2014 ",
              r.product
            ] }) : null,
            r.amount != null ? /* @__PURE__ */ jsxs("span", { style: { color: C.inkSoft }, children: [
              " (",
              r.amount,
              r.unit ? " " + r.unit : "",
              ")"
            ] }) : null
          ] }),
          /* @__PURE__ */ jsxs("span", { style: { fontSize: 10.5, color: C.inkSoft, fontFamily: FONT_MONO, whiteSpace: "nowrap" }, children: [
            String(r.occurred_at || "").slice(8, 10),
            "-",
            String(r.occurred_at || "").slice(5, 7)
          ] })
        ] }, r.id || idx)) }),
        /* @__PURE__ */ jsxs("p", { style: { fontSize: 11, color: C.inkSoft, margin: "8px 0 0", lineHeight: 1.45 }, children: [
          "De laatste ",
          rijen.length,
          ". Dit is letterlijk wat er staat \\u2014 niet een voorbeeld ervan."
        ] })
      ] })
    ] })
  ] });
}
function PrivacyModal({ onClose }) {
  const kop = { fontFamily: FONT_DISPLAY, fontSize: 15, margin: "16px 0 4px", color: C.ink };
  const tekst = { fontSize: 13, color: C.ink, lineHeight: 1.55, margin: "0 0 6px" };
  const lijst = { fontSize: 13, color: C.ink, lineHeight: 1.55, margin: "0 0 6px", paddingLeft: 18 };
  return /* @__PURE__ */ jsxs(Modal, { title: "Privacy", onClose, children: [
    /* @__PURE__ */ jsx("p", { style: { ...tekst, marginTop: 0 }, children: "Pollepel is een kookapp voor je huishouden. Hieronder staat precies wat er bewaard wordt, waar het staat en hoe je ervan af komt." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Wat we bewaren" }),
    /* @__PURE__ */ jsxs("ul", { style: lijst, children: [
      /* @__PURE__ */ jsx("li", { children: "Je e-mailadres, om in te loggen" }),
      /* @__PURE__ */ jsx("li", { children: "De naam van je huishouden en wie er lid van zijn" }),
      /* @__PURE__ */ jsx("li", { children: "Je recepten, voorraad, weekmenu en boodschappenlijst" }),
      /* @__PURE__ */ jsx("li", { children: "Wat je gekookt hebt en wat er van je voorraad af ging" }),
      /* @__PURE__ */ jsx("li", { children: "Foto's die je bij een recept zet" })
    ] }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Wat we niet doen" }),
    /* @__PURE__ */ jsxs("ul", { style: lijst, children: [
      /* @__PURE__ */ jsx("li", { children: "Geen advertenties" }),
      /* @__PURE__ */ jsx("li", { children: "Geen volgtechnieken om je gedrag buiten de app te volgen" }),
      /* @__PURE__ */ jsx("li", { children: "Geen toegang tot je gegevens door andere huishoudens" }),
      /* @__PURE__ */ jsx("li", { children: "Niets over jou persoonlijk wordt verkocht of weggegeven" })
    ] }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Je foto's en wat je deelt" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Een foto die je bij een recept zet, staat afgeschermd opgeslagen. Alleen jouw huishouden kan erbij, en de app vraagt er telkens een tijdelijk adres voor op dat na een paar uur vervalt." }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Deel je een recept met de community, dan kun je kiezen of je foto meegaat. Die blijft van jou: je geeft alleen toestemming om hem binnen Pollepel bij dat recept te tonen. Stop je met delen, dan kan niemand buiten je huishouden hem nog zien \u2014 dat is afgedwongen door de server, niet door een afspraak." }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Een foto die je van een website hebt gehaald gaat nooit mee naar andere huishoudens. In je eigen kookboek blijft hij staan als verwijzing naar die site; doorgeven aan anderen is iets anders en dat doen we niet." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Geanonimiseerd meetellen" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "In Instellingen staat een schakelaar waarmee je kunt laten meetellen wat er in jullie keuken gebeurt: wat er gekookt wordt, welke verpakkingsmaten mensen werkelijk meenemen, en wat er over de datum gaat. Van die opgetelde cijfers \\u2014 van duizenden huishoudens bij elkaar \\u2014 kunnen supermarkten en fabrikanten iets leren, en daarvoor kunnen wij geld vragen. Zo kan deze app blijven bestaan." }),
    /* @__PURE__ */ jsxs("p", { style: tekst, children: [
      "Die schakelaar staat ",
      /* @__PURE__ */ jsx("strong", { children: "standaard uit" }),
      ", en er wordt nooit om gevraagd met een melding of een vinkje dat al aanstaat. Zet je hem aan, dan gaan er geen namen mee, geen e-mailadressen, geen dieetwensen of allergie\\u00ebn, geen namen van je eigen recepten en geen vrije tekst. De regels staan onder een los nummer dat geen verband heeft met jullie account, en na twee jaar worden ze verwijderd. In datzelfde scherm kun je op elk moment nakijken wat er precies van jullie is vastgelegd, en het weer uitzetten."
    ] }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Met wie het gedeeld wordt" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Alleen met je eigen huisgenoten. Deel je een recept met de community, dan is d\xE1t recept zichtbaar voor andere huishoudens \u2014 je voorraad en weekmenu nooit." }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Abonneer je op het weekmenu in je agenda, dan is dat menu leesbaar voor iedereen die het adres heeft. Deel dat adres dus alleen met je huisgenoten." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Waar het staat" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Op servers van Supabase binnen de Europese Unie. De verbinding is versleuteld." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "De AI-hulp" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Vraag je de app om een recept te bedenken of een foto te lezen, dan gaat die vraag naar Anthropic om beantwoord te worden. Alleen wat nodig is voor die ene vraag wordt meegestuurd \u2014 niet je hele kookboek of voorraad." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Je gegevens weghalen" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Onderaan Instellingen staat \u201CAccount verwijderen\u201D. Ben je de laatste in je huishouden, dan wordt alles gewist. Zijn er nog huisgenoten, dan blijft hun kookboek bestaan en verdwijnt alleen jouw account." }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Wil je eerst een kopie? Met \u201CBackup downloaden\u201D haal je al je gegevens op." }),
    /* @__PURE__ */ jsx("h3", { style: kop, children: "Vragen" }),
    /* @__PURE__ */ jsx("p", { style: tekst, children: "Neem contact op met de beheerder van je huishouden of met de maker van deze app." }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 18 }, children: /* @__PURE__ */ jsx(PrimaryButton, { full: true, onClick: onClose, children: "Sluiten" }) })
  ] });
}
function ShelfPhotoModal({ scanning, error, results, onScan, onToggleInclude, onApply, onClose }) {
  const [preview, setPreview] = useState("");
  const cameraRef = React.useRef(null);
  const galleryRef = React.useRef(null);
  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onScan(file);
  };
  const includedCount = results.filter((r) => r.include).length;
  return /* @__PURE__ */ jsxs(Modal, { title: "Koelkastscanner", onClose, wide: true, children: [
    /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: cameraRef, type: "file", accept: "image/*", capture: "environment", onChange: handleFile, style: { display: "none" } }),
    /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: galleryRef, type: "file", accept: "image/*", onChange: handleFile, style: { display: "none" } }),
    !preview && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Maak een foto van een open kast, koelkast of voorraadplank. Pollepel herkent zoveel mogelijk producten in \xE9\xE9n keer en stelt voor je voorraad bij te werken." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: () => galleryRef.current && galleryRef.current.click(), children: [
          /* @__PURE__ */ jsx(ImagePlus, { size: 15 }),
          " Foto kiezen"
        ] }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: () => cameraRef.current && cameraRef.current.click(), children: [
          /* @__PURE__ */ jsx(Camera, { size: 15 }),
          " Direct camera"
        ] }) })
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: -4 }, children: `Lukt "Direct camera" niet (sommige browsers blokkeren dit)? Maak de foto dan eerst met je gewone camera-app, en kies 'm daarna via "Foto kiezen".` })
    ] }),
    preview && /* @__PURE__ */ jsx("img", { src: preview, alt: "Kast", style: { width: "100%", maxHeight: 180, objectFit: "contain", borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: C.ceramic, marginBottom: 12 } }),
    scanning && /* @__PURE__ */ jsx(PollepelLoader, { tekst: "Producten herkennen\u2026", size: 40 }),
    error && !scanning && /* @__PURE__ */ jsx("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: "8px 10px", fontSize: 13, color: C.brick, marginBottom: 10 }, children: error }),
    !scanning && results.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft }, children: [
        results.length,
        " product",
        results.length !== 1 ? "en" : "",
        " herkend \u2014 vink uit wat niet klopt:"
      ] }),
      /* @__PURE__ */ jsx("div", { style: { maxHeight: 320, overflowY: "auto", background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 14 }, children: results.map((r, idx) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderBottom: idx < results.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => onToggleInclude(r.tempId),
            style: { width: 20, height: 20, borderRadius: 4, border: `1.5px solid ${r.include ? C.sage : C.inkSoft}`, background: r.include ? C.sage : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 },
            children: r.include && /* @__PURE__ */ jsx(Check, { size: 13, color: leesbareInkt(C.sage) })
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1, opacity: r.include ? 1 : 0.45 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.ink }, children: r.name }),
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
            r.amount,
            " ",
            r.unit,
            " \xB7 ",
            r.category,
            " ",
            r.matchedId && "\xB7 aanvullen op bestaand item"
          ] })
        ] })
      ] }, r.tempId)) }),
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, disabled: includedCount === 0, onClick: () => onApply(results), children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " ",
        includedCount,
        " product",
        includedCount !== 1 ? "en" : "",
        " bijwerken in voorraad"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Sluiten" }) })
  ] });
}
function ListPhotoModal({
  scanning,
  error,
  results,
  bron,
  onScan,
  onBeslis,
  onWijzig,
  onApply,
  onClose
}) {
  const [preview, setPreview] = useState("");
  const [fase, setFase] = useState("kiezen");
  const [vraagIndex, setVraagIndex] = useState(0);
  const cameraRef = React.useRef(null);
  const galleryRef = React.useRef(null);
  const teVragen = useMemo(
    () => results.filter((r) => !r.beslist || !r.opFoto),
    [results]
  );
  useEffect(() => {
    if (!scanning && results.length && fase === "kiezen") {
      setVraagIndex(0);
      setFase(results.some((r) => !r.beslist || !r.opFoto) ? "vragen" : "lijst");
    }
  }, [scanning, results, fase]);
  useEffect(() => {
    if (fase === "vragen" && vraagIndex >= teVragen.length) setFase("lijst");
  }, [fase, vraagIndex, teVragen.length]);
  const handleFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setFase("kiezen");
    onScan(file);
  };
  const volgende = () => {
    if (vraagIndex + 1 < teVragen.length) setVraagIndex(vraagIndex + 1);
    else setFase("lijst");
  };
  const includedCount = results.filter((r) => r.include).length;
  const huidige = teVragen[vraagIndex];
  return /* @__PURE__ */ jsxs(Modal, { title: bron === "bon" ? "Kassabon inlezen" : "Boodschappenlijstje inlezen", onClose, wide: true, children: [
    /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: cameraRef, type: "file", accept: "image/*", capture: "environment", onChange: handleFile, style: { display: "none" } }),
    /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: galleryRef, type: "file", accept: "image/*", onChange: handleFile, style: { display: "none" } }),
    !preview && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Maak een foto van je boodschappenlijstje of van de kassabon. Pollepel leest de producten uit en vraagt daarna per product hoeveel je hebt gekocht." }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: () => galleryRef.current && galleryRef.current.click(), children: [
          /* @__PURE__ */ jsx(ImagePlus, { size: 15 }),
          " Foto kiezen"
        ] }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: () => cameraRef.current && cameraRef.current.click(), children: [
          /* @__PURE__ */ jsx(Camera, { size: 15 }),
          " Direct camera"
        ] }) })
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: -4 }, children: `Lukt "Direct camera" niet? Maak de foto eerst met je gewone camera-app en kies 'm daarna via "Foto kiezen". Zorg dat alle regels scherp in beeld staan.` })
    ] }),
    preview && fase === "kiezen" && /* @__PURE__ */ jsx("img", { src: preview, alt: "Lijstje", style: { width: "100%", maxHeight: 180, objectFit: "contain", borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: C.ceramic, marginBottom: 12 } }),
    scanning && /* @__PURE__ */ jsx(PollepelLoader, { tekst: "Lijstje lezen\u2026", size: 40 }),
    error && !scanning && /* @__PURE__ */ jsx("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: "8px 10px", fontSize: 13, color: C.brick, marginBottom: 10 }, children: error }),
    !scanning && fase === "vragen" && huidige && /* @__PURE__ */ jsx(
      ListPhotoVraag,
      {
        regel: huidige,
        nummer: vraagIndex + 1,
        totaal: teVragen.length,
        onBeslis,
        onWijzig,
        onVolgende: volgende,
        onOverslaan: () => {
          onWijzig(huidige.tempId, { include: false, beslist: true });
          volgende();
        },
        onNaarLijst: () => setFase("lijst")
      }
    ),
    !scanning && fase === "lijst" && results.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 12, color: C.inkSoft }, children: [
        results.length,
        " product",
        results.length !== 1 ? "en" : "",
        " gelezen \u2014 nog even nalopen:"
      ] }),
      /* @__PURE__ */ jsx("div", { style: { maxHeight: 320, overflowY: "auto", background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, marginBottom: 14 }, children: results.map((r, idx) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderBottom: idx < results.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => onWijzig(r.tempId, { include: !r.include }),
            "aria-label": r.include ? "Niet meenemen" : "Wel meenemen",
            style: { width: 20, height: 20, borderRadius: 4, border: `1.5px solid ${r.include ? C.sage : C.inkSoft}`, background: r.include ? C.sage : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 },
            children: r.include && /* @__PURE__ */ jsx(Check, { size: 13, color: leesbareInkt(C.sage) })
          }
        ),
        /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0, opacity: r.include ? 1 : 0.45 }, children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.ink }, children: r.name }),
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
            r.category,
            r.matchedId ? " \xB7 aanvullen op bestaand" : " \xB7 nieuw product"
          ] })
        ] }),
        /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            type: "number",
            inputMode: "decimal",
            value: r.amount,
            onChange: (e) => onWijzig(r.tempId, { amount: Math.max(0, Number(e.target.value) || 0) }),
            style: { ...inputStyle, width: 64, padding: "5px 7px", fontSize: 14, textAlign: "right" }
          }
        ),
        /* @__PURE__ */ jsx(
          "select",
          {
            value: r.unit,
            onChange: (e) => onWijzig(r.tempId, { unit: e.target.value }),
            style: { ...inputStyle, width: 82, padding: "5px 7px", fontSize: 13 },
            children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u))
          }
        )
      ] }, r.tempId)) }),
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, disabled: includedCount === 0, onClick: () => onApply(results), children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " ",
        includedCount,
        " product",
        includedCount !== 1 ? "en" : "",
        " in voorraad zetten"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Sluiten" }) })
  ] });
}
function ListPhotoVraag({ regel, nummer, totaal, onBeslis, onWijzig, onVolgende, onOverslaan, onNaarLijst }) {
  const stap = regel.unit === "g" || regel.unit === "ml" ? 50 : regel.unit === "kg" || regel.unit === "l" ? 0.5 : 1;
  const moetKiezen = !regel.beslist && regel.kandidaten.length > 0;
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }, children: [
      /* @__PURE__ */ jsxs("span", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
        nummer,
        " van ",
        totaal
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: onNaarLijst, style: { background: "none", border: "none", color: C.inkSoft, fontSize: 11, cursor: "pointer", textDecoration: "underline", fontFamily: FONT_BODY }, children: "Rest overslaan" })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, padding: 14, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 18, fontWeight: 600, color: C.ink, marginBottom: 2 }, children: regel.name }),
      /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO, marginBottom: 12 }, children: regel.category }),
      moetKiezen && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }, children: "Dit lijkt op iets dat je al hebt. Is het hetzelfde?" }),
        regel.kandidaten.map((k) => /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => onBeslis(regel.tempId, k.id),
            style: { display: "block", width: "100%", textAlign: "left", background: C.ceramic, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "9px 11px", marginBottom: 6, cursor: "pointer", fontFamily: FONT_BODY },
            children: [
              /* @__PURE__ */ jsxs("div", { style: { fontSize: 14, color: C.ink }, children: [
                "Ja, dit is ",
                /* @__PURE__ */ jsx("strong", { children: k.name })
              ] }),
              /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
                "nu ",
                k.current,
                " ",
                k.unit,
                " in huis \xB7 ",
                k.reden
              ] })
            ]
          },
          k.id
        )),
        /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => onBeslis(regel.tempId, "nieuw"), children: "Nee, dit is een nieuw product" })
      ] }),
      !moetKiezen && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, marginBottom: 6 }, children: regel.opFoto ? "Hoeveelheid van de foto \u2014 klopt dit?" : "Hoeveel heb je gekocht?" }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }, children: [
          /* @__PURE__ */ jsx(GhostButton, { onClick: () => onWijzig(regel.tempId, { amount: round2(Math.max(0, regel.amount - stap)) }), children: /* @__PURE__ */ jsx(Minus, { size: 16 }) }),
          /* @__PURE__ */ jsx(
            "input",
            {
              autoComplete: "off",
              type: "number",
              inputMode: "decimal",
              value: regel.amount,
              onChange: (e) => onWijzig(regel.tempId, { amount: Math.max(0, Number(e.target.value) || 0) }),
              style: { ...inputStyle, flex: 1, textAlign: "center", fontSize: 20, fontFamily: FONT_MONO }
            }
          ),
          /* @__PURE__ */ jsx(GhostButton, { onClick: () => onWijzig(regel.tempId, { amount: round2(regel.amount + stap) }), children: /* @__PURE__ */ jsx(Plus, { size: 16 }) }),
          /* @__PURE__ */ jsx(
            "select",
            {
              value: regel.unit,
              onChange: (e) => onWijzig(regel.tempId, { unit: e.target.value }),
              style: { ...inputStyle, width: 96 },
              children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u))
            }
          )
        ] }),
        !regel.opFoto && /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "0 0 10px" }, children: "Er stond geen hoeveelheid op de foto. Dit is een voorstel op basis van een gangbare verpakking." }),
        regel.matchedId && /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.sage, margin: "0 0 10px", fontFamily: FONT_MONO }, children: "wordt bij je bestaande voorraad opgeteld" }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
          /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: onVolgende, children: [
            /* @__PURE__ */ jsx(Check, { size: 16 }),
            " Klopt"
          ] }) }),
          /* @__PURE__ */ jsx(GhostButton, { onClick: onOverslaan, children: "Hoef ik niet" })
        ] })
      ] })
    ] })
  ] });
}
function TabletModeView({ inventory, onConsume, onRestock, onCreate, onClose }) {
  const inputRef = React.useRef(null);
  const wakeLockRef = React.useRef(null);
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState("scanning");
  const [matchedItem, setMatchedItem] = useState(null);
  const [amount, setAmount] = useState(1);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [doneMsg, setDoneMsg] = useState("");
  const [doneTone, setDoneTone] = useState("sage");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [newUnit, setNewUnit] = useState("stuks");
  useEffect(() => {
    let cancelled = false;
    const requestLock = async () => {
      if (typeof navigator === "undefined" || !("wakeLock" in navigator)) return;
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) {
          lock.release().catch(() => {
          });
          return;
        }
        wakeLockRef.current = lock;
        lock.addEventListener("release", () => {
          wakeLockRef.current = null;
        });
      } catch (e) {
      }
    };
    requestLock();
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && !wakeLockRef.current) requestLock();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibility);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {
        });
        wakeLockRef.current = null;
      }
    };
  }, []);
  useEffect(() => {
    if (phase === "scanning" && inputRef.current) inputRef.current.focus();
  }, [phase]);
  const resetToScanning = () => {
    setCode("");
    setMatchedItem(null);
    setAmount(1);
    setNewName("");
    setPhase("scanning");
    setTimeout(() => inputRef.current && inputRef.current.focus(), 50);
  };
  const lookupProductName = async (c) => {
    setLookupLoading(true);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,product_name_nl,categories_tags`);
      const data = await res.json();
      const name = data && data.product && (data.product.product_name_nl || data.product.product_name) || "";
      const tags = data && data.product && data.product.categories_tags || [];
      if (name) {
        setNewName(name);
        setNewCategory(categoryFromOffTags(tags) || guessCategory(name));
      }
    } catch (e) {
    } finally {
      setLookupLoading(false);
    }
  };
  const handleScan = (value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const match = inventory.find((i) => i.barcode && i.barcode === trimmed);
    setCode(trimmed);
    setAmount(1);
    if (match) {
      setMatchedItem(match);
      setPhase("found");
    } else {
      setMatchedItem(null);
      setNewName("");
      setNewCategory(CATEGORIES[0]);
      setNewUnit("stuks");
      setPhase("creating");
      lookupProductName(trimmed);
    }
  };
  const finishWith = (msg, tone) => {
    setDoneMsg(msg);
    setDoneTone(tone);
    setPhase("done");
    setTimeout(resetToScanning, 1600);
  };
  const confirmRestock = () => {
    onRestock(matchedItem.id, amount);
    finishWith(`${amount} ${matchedItem.unit} ${matchedItem.name} bijgevuld.`, "sage");
  };
  const confirmConsume = () => {
    onConsume(matchedItem.id, amount);
    finishWith(`${amount} ${matchedItem.unit} ${matchedItem.name} afgeboekt.`, "brick");
  };
  const confirmCreate = () => {
    if (!newName.trim()) return;
    onCreate({ name: newName.trim(), category: newCategory, unit: newUnit, current: amount, min: 1, max: Math.max(amount, 1), barcode: code });
    finishWith(`${newName.trim()} toegevoegd aan de voorraad.`, "sage");
  };
  const stepperBtn = { width: 52, height: 52, borderRadius: 12, border: "none", background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 26, cursor: "pointer" };
  return /* @__PURE__ */ jsxs("div", { style: { position: "fixed", inset: 0, background: C.blueDeep, zIndex: 80, display: "flex", flexDirection: "column", color: "#fff" }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 22px" }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10 }, children: [
        /* @__PURE__ */ jsx(LogoMark, { size: 26 }),
        /* @__PURE__ */ jsx("span", { style: { fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 20 }, children: "Pollepel \u2014 Tabletmodus" })
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: onClose, style: { background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 10, padding: "8px 16px", color: "#fff", cursor: "pointer", fontSize: 13 }, children: "Sluiten" })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }, children: [
      phase === "scanning" && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(ScanLine, { size: 72, color: C.mustard, style: { marginBottom: 22 } }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 24, fontWeight: 700, marginBottom: 8 }, children: "Klaar om te scannen" }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: "rgba(255,255,255,0.7)", marginBottom: 28, textAlign: "center", maxWidth: 340 }, children: "Scan een barcode met een aangesloten scanner, of typ 'm hieronder in en druk op Enter." }),
        /* @__PURE__ */ jsx(
          "input",
          {
            autoComplete: "off",
            ref: inputRef,
            value: code,
            onChange: (e) => setCode(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") handleScan(code);
            },
            inputMode: "numeric",
            autoFocus: true,
            style: { width: "100%", maxWidth: 380, fontSize: 26, textAlign: "center", padding: "18px", borderRadius: 12, border: "none", fontFamily: FONT_MONO },
            placeholder: "000000000000"
          }
        )
      ] }),
      phase === "found" && matchedItem && /* @__PURE__ */ jsxs("div", { style: { width: "100%", maxWidth: 440, textAlign: "center" }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 26, fontWeight: 700, marginBottom: 6 }, children: matchedItem.name }),
        /* @__PURE__ */ jsxs("div", { style: { fontSize: 15, color: "rgba(255,255,255,0.75)", marginBottom: 30 }, children: [
          "Huidige voorraad: ",
          matchedItem.current,
          " ",
          matchedItem.unit
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 22, marginBottom: 32 }, children: [
          /* @__PURE__ */ jsx("button", { onClick: () => setAmount((a) => Math.max(1, a - 1)), style: stepperBtn, children: "\u2212" }),
          /* @__PURE__ */ jsxs("div", { style: { fontFamily: FONT_MONO, fontSize: 32, minWidth: 110 }, children: [
            amount,
            " ",
            matchedItem.unit
          ] }),
          /* @__PURE__ */ jsx("button", { onClick: () => setAmount((a) => a + 1), style: stepperBtn, children: "+" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 16 }, children: [
          /* @__PURE__ */ jsxs("button", { onClick: confirmRestock, style: { flex: 1, padding: "22px 10px", borderRadius: 20, border: "none", background: C.sage, color: leesbareInkt(C.sage), fontSize: 17, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }, children: [
            /* @__PURE__ */ jsx(ArrowUpCircle, { size: 30 }),
            " Bijvullen"
          ] }),
          /* @__PURE__ */ jsxs("button", { onClick: confirmConsume, style: { flex: 1, padding: "22px 10px", borderRadius: 20, border: "none", background: C.brick, color: leesbareInkt(C.brick), fontSize: 17, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }, children: [
            /* @__PURE__ */ jsx(ArrowDownCircle, { size: 30 }),
            " Afboeken"
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: resetToScanning, style: { marginTop: 22, background: "none", border: "none", color: "rgba(255,255,255,0.6)", fontSize: 13, cursor: "pointer" }, children: "Annuleren" })
      ] }),
      phase === "creating" && /* @__PURE__ */ jsxs("div", { style: { width: "100%", maxWidth: 400 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 18, fontWeight: 700, marginBottom: 16, textAlign: "center" }, children: lookupLoading ? "Product opzoeken\u2026" : "Onbekende barcode \u2014 nieuw product" }),
        /* @__PURE__ */ jsx("input", { autoComplete: "off", style: { ...inputStyle, marginBottom: 10, fontSize: 16 }, placeholder: "Productnaam", value: newName, onChange: (e) => setNewName(e.target.value) }),
        /* @__PURE__ */ jsx("select", { style: { ...inputStyle, marginBottom: 10, fontSize: 16 }, value: newCategory, onChange: (e) => setNewCategory(e.target.value), children: CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: c }, c)) }),
        /* @__PURE__ */ jsx("select", { style: { ...inputStyle, marginBottom: 16, fontSize: 16 }, value: newUnit, onChange: (e) => setNewUnit(e.target.value), children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u)) }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 22 }, children: [
          /* @__PURE__ */ jsx("button", { onClick: () => setAmount((a) => Math.max(1, a - 1)), style: { ...stepperBtn, width: 46, height: 46, fontSize: 22 }, children: "\u2212" }),
          /* @__PURE__ */ jsxs("div", { style: { fontFamily: FONT_MONO, fontSize: 22 }, children: [
            amount,
            " ",
            newUnit
          ] }),
          /* @__PURE__ */ jsx("button", { onClick: () => setAmount((a) => a + 1), style: { ...stepperBtn, width: 46, height: 46, fontSize: 22 }, children: "+" })
        ] }),
        /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 10 }, children: [
          /* @__PURE__ */ jsx("button", { onClick: confirmCreate, disabled: !newName.trim(), style: { flex: 1, padding: "16px", borderRadius: 12, border: "none", background: newName.trim() ? C.mustard : "rgba(255,255,255,0.2)", color: newName.trim() ? leesbareInkt(C.mustard) : "#fff", fontSize: 15, fontWeight: 700, cursor: newName.trim() ? "pointer" : "default" }, children: "Toevoegen" }),
          /* @__PURE__ */ jsx("button", { onClick: resetToScanning, style: { padding: "16px 22px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.4)", background: "none", color: "#fff", fontSize: 15, cursor: "pointer" }, children: "Annuleren" })
        ] })
      ] }),
      phase === "done" && /* @__PURE__ */ jsxs("div", { style: { textAlign: "center" }, children: [
        /* @__PURE__ */ jsx(CheckCircle2, { size: 68, color: doneTone === "sage" ? C.sage : C.mustard, style: { marginBottom: 16 } }),
        /* @__PURE__ */ jsx("div", { style: { fontSize: 20, fontWeight: 700, maxWidth: 380 }, children: doneMsg })
      ] })
    ] })
  ] });
}
function FridgeMagnetView({ household, onClose }) {
  const url = (typeof window !== "undefined" ? window.location.origin + window.location.pathname : "https://pollepel.netlify.app") + "#boodschappen";
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=8&color=31-63-102&data=${encodeURIComponent(url)}`;
  return /* @__PURE__ */ jsxs("div", { style: { position: "fixed", inset: 0, background: "rgba(21,44,72,0.55)", zIndex: 60, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 20 }, children: [
    /* @__PURE__ */ jsx("style", { children: `
        @media print {
          body * { visibility: hidden; }
          #pollepel-magnet, #pollepel-magnet * { visibility: visible; }
          #pollepel-magnet { position: fixed; inset: 0; margin: auto; }
        }
      ` }),
    /* @__PURE__ */ jsxs("div", { id: "pollepel-magnet", style: {
      background: C.cardBg,
      borderRadius: 24,
      padding: 32,
      width: "100%",
      maxWidth: 340,
      textAlign: "center",
      border: `6px solid ${C.blue}`,
      boxShadow: "0 20px 50px rgba(0,0,0,0.3)"
    }, children: [
      /* @__PURE__ */ jsx("div", { style: { display: "flex", justifyContent: "center", marginBottom: 10 }, children: /* @__PURE__ */ jsx(LogoMark, { size: 44 }) }),
      /* @__PURE__ */ jsx("div", { style: { fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 22, color: C.blue }, children: "Pollepel" }),
      household?.name && /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.inkSoft, marginBottom: 14 }, children: household.name }),
      /* @__PURE__ */ jsx("img", { src: qrSrc, alt: "QR-code naar Pollepel", style: { width: "100%", maxWidth: 220, margin: "10px auto", display: "block", borderRadius: 12 } }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "10px 0 0" }, children: "Scan voor het kookboek, de voorraad & de boodschappenlijst" })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 10, marginTop: 20 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { onClick: () => window.print(), children: [
        /* @__PURE__ */ jsx(Printer, { size: 16 }),
        " Printen"
      ] }),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: onClose,
          style: { background: "rgba(255,255,255,0.15)", color: "#fff", border: "1.5px solid rgba(255,255,255,0.5)", borderRadius: 12, padding: "10px 16px", fontFamily: FONT_BODY, fontWeight: 600, fontSize: 14, cursor: "pointer" },
          children: "Sluiten"
        }
      )
    ] })
  ] });
}
function MaakIcoon({ soort, size = 22 }) {
  const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
  if (soort === "ideeen") return /* @__PURE__ */ jsxs("svg", { ...p, children: [
    /* @__PURE__ */ jsx("path", { d: "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" }),
    /* @__PURE__ */ jsx("path", { d: "M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" })
  ] });
  if (soort === "agv") return /* @__PURE__ */ jsxs("svg", { ...p, children: [
    /* @__PURE__ */ jsx("circle", { cx: "12", cy: "13", r: "8" }),
    /* @__PURE__ */ jsx("path", { d: "M12 5v8l5 3" })
  ] });
  return /* @__PURE__ */ jsxs("svg", { ...p, children: [
    /* @__PURE__ */ jsx("path", { d: "M5 4h11l3 3v13H5z" }),
    /* @__PURE__ */ jsx("path", { d: "M9 12h6M12 9v6" })
  ] });
}
function MaakTegel({ icoon, titel, uitleg, onClick }) {
  return /* @__PURE__ */ jsxs(
    "button",
    {
      type: "button",
      onClick,
      style: {
        textAlign: "left",
        background: C.cardBg,
        border: `1px solid ${C.ceramicDark}`,
        borderRadius: 16,
        padding: 12,
        display: "flex",
        flexDirection: "column",
        gap: 6,
        minHeight: 92,
        cursor: "pointer",
        fontFamily: FONT_BODY,
        color: C.blue
      },
      children: [
        /* @__PURE__ */ jsx(MaakIcoon, { soort: icoon }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 14, fontWeight: 600, color: C.blue }, children: titel }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 12, color: C.inkSoft, lineHeight: 1.35 }, children: uitleg })
      ]
    }
  );
}
function RecipePickerModal({ recipes, inventory, onPick, onPickOffNight, onIdeeen = null, onAgv = null, onClose }) {
  const [query, setQuery] = useState("");
  const filtered = recipes.filter((r) => r.name.toLowerCase().includes(query.toLowerCase()));
  const [rouletteBezig, setRouletteBezig] = useState(false);
  const [gerold, setGerold] = useState(null);
  const rol = () => {
    if (!recipes.length) return;
    setRouletteBezig(true);
    setGerold(null);
    setTimeout(() => {
      const gescoord = recipes.map((r) => ({ r, mist: inventory ? recipeReadiness(r, inventory).missing.length : 0 })).sort((a, b) => a.mist - b.mist);
      const minste = gescoord[0].mist;
      const pool = gescoord.filter((x) => x.mist === minste);
      const keuze = pool[Math.floor(Math.random() * pool.length)];
      setGerold(keuze);
      setRouletteBezig(false);
    }, 900);
  };
  const leftovers = useMemo(() => kliekjesInVoorraad(inventory, recipes), [inventory, recipes]);
  return /* @__PURE__ */ jsxs(Modal, { title: "Kies een recept", onClose, children: [
    !query && !gerold && !rouletteBezig && (onIdeeen || onAgv) && /* @__PURE__ */ jsxs("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 12 }, children: [
      onIdeeen && /* @__PURE__ */ jsx(MaakTegel, { icoon: "ideeen", titel: "Iets van je voorraad", uitleg: "3 idee\xEBn van de souschef", onClick: onIdeeen }),
      onAgv && /* @__PURE__ */ jsx(MaakTegel, { icoon: "agv", titel: "AGV'tje", uitleg: "aardappel, groente, vlees", onClick: onAgv })
    ] }),
    !query && !gerold && !rouletteBezig && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: rol,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 11,
          width: "100%",
          textAlign: "left",
          background: C.noteBg,
          border: "none",
          borderRadius: 12,
          padding: "12px 13px",
          marginBottom: 12,
          cursor: "pointer",
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 24, flexShrink: 0 }, children: "\u{1F3B2}" }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 14.5, color: C.ink, fontWeight: 600 }, children: "Verrassing" }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: "Laat Pollepel kiezen \u2014 met voorrang voor wat je in huis hebt" })
          ] })
        ]
      }
    ),
    rouletteBezig && /* @__PURE__ */ jsx("div", { style: { background: C.noteBg, border: "none", borderRadius: 12, padding: "18px 13px", marginBottom: 12 }, children: /* @__PURE__ */ jsx(PollepelLoader, { tekst: "Even roeren\u2026", size: 40, delay: 0 }) }),
    gerold && !rouletteBezig && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, border: "none", borderRadius: 12, padding: "13px", marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 11, marginBottom: 11 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 28, flexShrink: 0 }, children: gerold.r.emoji || "\u{1F37D}\uFE0F" }),
        /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11, color: C.inkSoft, letterSpacing: "0.04em" }, children: "HET WORDT\u2026" }),
          /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 15.5, color: C.ink, fontWeight: 600, lineHeight: 1.25 }, children: gerold.r.name }),
          /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 12, color: gerold.mist ? C.brick : C.sage, marginTop: 2 }, children: [
            gerold.r.cookTime,
            "m \xB7 ",
            gerold.mist === 0 ? "alles in huis" : `nog ${gerold.mist} nodig`
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", onClick: () => onPick(gerold.r.id), children: [
          /* @__PURE__ */ jsx(Check, { size: 15 }),
          " Deze wordt het"
        ] }),
        /* @__PURE__ */ jsxs(GhostButton, { onClick: rol, children: [
          /* @__PURE__ */ jsx(Shuffle, { size: 14 }),
          " Nog eens"
        ] })
      ] })
    ] }),
    !query && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: onPickOffNight,
        style: { display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", background: C.cardBg, border: `1.5px dashed ${C.borderTint}`, borderRadius: 12, padding: "9px 10px", marginBottom: 12, cursor: "pointer" },
        children: [
          /* @__PURE__ */ jsx("div", { style: { width: 32, height: 32, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }, children: "\u{1F355}" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 500 }, children: "Geen kookavond" }),
            /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft }, children: "Afhaal, uit eten, of gewoon vrij \u2014 geen boodschappen nodig" })
          ] })
        ]
      }
    ),
    leftovers.length > 0 && !query && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 700, color: C.mustardDeep, marginBottom: 6, display: "flex", alignItems: "center", gap: 4 }, children: "\u{1F371} Kliekjes op \u2014 eerst opeten?" }),
      leftovers.map(({ item, recipe, daysLeft }) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onPick(recipe.id, item.id),
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", background: C.noteBg, border: "none", borderRadius: 12, padding: "8px 10px", marginBottom: 8, cursor: "pointer" },
          children: [
            /* @__PURE__ */ jsx("div", { style: { width: 32, height: 32, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }, children: recipe.emoji || "\u{1F37D}\uFE0F" }),
            /* @__PURE__ */ jsxs("div", { style: { flex: 1 }, children: [
              /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 500 }, children: recipe.name }),
              /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.mustardDeep, fontFamily: FONT_MONO }, children: [
                item.current,
                " ",
                item.unit,
                " restje",
                item.current > 1 ? "s" : "",
                (item.containers || []).length ? ` \xB7 bakje ${bakjesTekst(item.containers)}` : "",
                daysLeft !== null && daysLeft <= 0 ? " \xB7 vandaag over datum" : daysLeft !== null ? ` \xB7 nog ${daysLeft}d houdbaar` : ""
              ] })
            ] })
          ]
        },
        item.id
      )),
      /* @__PURE__ */ jsx("div", { style: { height: 1, background: C.ceramic, margin: "4px 0 10px" } })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { position: "relative", marginBottom: 10 }, children: [
      /* @__PURE__ */ jsx(Search, { size: 15, color: C.inkSoft, style: { position: "absolute", left: 10, top: 11 } }),
      /* @__PURE__ */ jsx("input", { autoComplete: "off", style: { ...inputStyle, paddingLeft: 30 }, placeholder: "Zoek een gerecht\u2026", value: query, onChange: (e) => setQuery(e.target.value) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { maxHeight: 340, overflowY: "auto" }, children: [
      filtered.map((r) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onPick(r.id),
          style: { display: "flex", alignItems: "center", gap: 10, width: "100%", textAlign: "left", background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: "8px 10px", marginBottom: 8, cursor: "pointer" },
          children: [
            /* @__PURE__ */ jsx("div", { style: { width: 32, height: 32, borderRadius: 10, background: C.ceramic, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }, children: r.emoji || "\u{1F37D}\uFE0F" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { style: { fontSize: 14, color: C.ink, fontWeight: 500 }, children: r.name }),
              /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: [
                r.cookTime,
                " min \xB7 ",
                r.servings,
                " pers."
              ] })
            ] })
          ]
        },
        r.id
      )),
      filtered.length === 0 && /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, textAlign: "center" }, children: "Geen gerechten gevonden." })
    ] })
  ] });
}
function kliekjesInVoorraad(inventory, recipes) {
  return (inventory || []).filter((i) => i && i.sourceRecipeId && Number(i.current) > 0).map((i) => ({ item: i, recipe: (recipes || []).find((r) => r.id === i.sourceRecipeId), daysLeft: daysUntil(i.expiryDate) })).filter((l) => l.recipe).sort((a, b) => (a.daysLeft == null ? 1e9 : a.daysLeft) - (b.daysLeft == null ? 1e9 : b.daysLeft));
}
const VOORSTEL_VENSTER_DAGEN = 70;
const VOORSTEL_RECENT_DAGEN = 10;
const VOORSTEL_RUST_DAGEN = 4;
const GERECHTSOORTEN = [
  { id: "soep", woorden: /soep/ },
  { id: "stamppot", woorden: /stamppot|hutspot|zuurkool|boerenkool|stoemp/ },
  { id: "pasta", woorden: /pasta|spaghetti|macaroni|penne|orzo|tortellini|tortelloni|lasagne|gnocchi|tagliatelle|fusilli|noedel|mie\b|bami|ravioli/ },
  { id: "rijst", woorden: /rijst|nasi|paella|risotto|biryani/ },
  { id: "curry", woorden: /curry|tikka|masala|tajine|korma|dahl|dal\b/ },
  { id: "ovenschotel", woorden: /ovenschotel|uit de oven|lasagne|gratin/ },
  { id: "salade", woorden: /salade/ }
];
function gerechtSoort(recept) {
  const naam = norm(recept && recept.name);
  const s = GERECHTSOORTEN.find((g) => g.woorden.test(naam));
  return s ? s.id : null;
}
function receptPastBijDagsoort(recept, soortId) {
  if (!soortId || soortId === "alles") return true;
  const namen = [recept.name, ...(recept.ingredients || []).map((i) => i.name)];
  const heeft = (familie) => namen.some((n) => valtOnderAfkeur(n, familie));
  if (soortId === "geenvis") return !heeft("vis");
  if (soortId === "vega") return !heeft("vis") && !heeft("vlees");
  if (soortId === "vis") return heeft("vis");
  if (soortId === "vlees") return heeft("vlees");
  return true;
}
const dagVerschil = (a, b) => Math.round((parseDateKey(a) - parseDateKey(b)) / 864e5);
function maaltijdHistorie({ cookLog = [], weekmenu = {}, vandaag }) {
  const ruw = [];
  (cookLog || []).forEach((e) => {
    if (!e || !e.recipeId || e.leftover || !e.date) return;
    ruw.push({ recipeId: e.recipeId, dag: dateKey(new Date(e.date)) });
  });
  Object.keys(weekmenu || {}).forEach((sleutel) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sleutel) || sleutel >= vandaag) return;
    const d = weekmenu[sleutel];
    if (!d || !d.recipeId || d.offNight || d.cookSkipped || d.leftoverItemId || d.eatenAt) return;
    ruw.push({ recipeId: d.recipeId, dag: sleutel });
  });
  const binnen = ruw.filter((m) => {
    const oud = dagVerschil(vandaag, m.dag);
    return oud >= 0 && oud <= VOORSTEL_VENSTER_DAGEN;
  }).sort((a, b) => a.dag < b.dag ? -1 : a.dag > b.dag ? 1 : 0);
  const uit = [];
  binnen.forEach((m) => {
    const vorige = uit.filter((x) => x.recipeId === m.recipeId).pop();
    if (vorige && Math.abs(dagVerschil(m.dag, vorige.dag)) <= 3) return;
    uit.push(m);
  });
  return uit;
}
const AGV_DELEN = {
  aardappel: {
    label: "Aardappel",
    vraag: "Welke aardappel?",
    bereidingen: {
      gekookt: { naam: "gekookte aardappelen", min: 20, stap: (n) => `Schil de ${n} en kook ze in ruim water met zout in 20 minuten gaar. Giet af en laat even droogstomen.` },
      gebakken: { naam: "gebakken aardappeltjes", min: 30, stap: (n) => `Schil de ${n} en snijd in blokjes. Kook ze 8 minuten voor, giet af en bak ze in 20 minuten goudbruin in een pan met olie of boter. Breng op smaak met zout en peper.` },
      puree: { naam: "aardappelpuree", min: 25, stap: (n) => `Schil de ${n} en kook ze in 20 minuten gaar. Giet af en stamp tot puree met een klontje boter en een scheut melk. Breng op smaak met zout, peper en eventueel nootmuskaat.` },
      oven: { naam: "ovenaardappeltjes", min: 40, stap: (n) => `Verwarm de oven voor op 200 \xB0C. Snijd de ${n} in partjes, meng met olie, zout en peper en rooster ze 35 minuten in de oven. Halverwege omscheppen.` }
    }
  },
  groente: {
    label: "Groente",
    vraag: "Welke groente?",
    bereidingen: {
      gekookt: { naam: "", min: 10, stap: (n) => `Maak de ${n} schoon en snijd in stukken of roosjes. Kook of stoom in 8 tot 10 minuten beetgaar en breng op smaak met zout en peper.` },
      oven: { naam: "uit de oven", min: 25, stap: (n) => `Snijd de ${n} in stukken of roosjes, meng met olie, zout en peper en rooster 25 minuten op 200 \xB0C, tot de randjes bruin zijn.` },
      gebakken: { naam: "gebakken", min: 12, stap: (n) => `Snijd de ${n} in stukken of roosjes en bak ze in 10 minuten beetgaar in een hete pan met olie. Breng op smaak met zout en peper.` }
    }
  },
  vlees: {
    label: "Vlees",
    vraag: "Welk vlees?",
    bereidingen: {
      pan: { naam: "", min: 15, stap: (n) => `Laat de ${n} op kamertemperatuur komen. Bak in een pan met boter of olie op middelhoog vuur rondom bruin en gaar, ongeveer 12 tot 15 minuten. Kijk voor de precieze tijd op de verpakking.` },
      oven: { naam: "", min: 25, stap: (n) => `Leg de ${n} in een ovenschaal en bak ze 25 minuten op 200 \xB0C, tot ze gaar zijn. Kijk voor de precieze tijd op de verpakking.` },
      airfryer: { naam: "", min: 18, stap: (n) => `Bak de ${n} in de airfryer op 190 \xB0C in 15 tot 18 minuten gaar. Halverwege omdraaien. Kijk voor de precieze tijd op de verpakking.` }
    }
  }
};
const AGV_SAUZEN = {
  geen: { label: "Geen" },
  jus: {
    label: "Jus",
    ingr: [["Jus (poeder)", 10, "g"]],
    stap: "Jus: los het juspoeder op in heet water (zie de verpakking) en laat al roerend even doorkoken tot het bindt."
  },
  kaas: {
    label: "Kaassaus",
    ingr: [["Roomboter", 10, "g"], ["Bloem", 8, "g"], ["Melk", 100, "ml"], ["Geraspte kaas", 30, "g"]],
    stap: "Kaassaus: smelt de boter, roer de bloem erdoor en laat 1 minuut garen. Voeg al roerend de melk toe tot een gladde saus en smelt de kaas erin. Breng op smaak met peper en nootmuskaat."
  },
  champignon: {
    label: "Champignonroomsaus",
    ingr: [["Champignons", 60, "g"], ["Kookroom", 60, "ml"], ["Bouillonblokje", 0.25, "stuks"]],
    stap: "Champignonroomsaus: bak de gesneden champignons bruin in een pan met wat boter. Voeg de kookroom en het verkruimelde bouillonblokje toe en laat 5 minuten inkoken. Breng op smaak met peper."
  },
  mosterd: {
    label: "Mosterd-roomsaus",
    ingr: [["Kookroom", 60, "ml"], ["Mosterd", 8, "g"]],
    stap: "Mosterd-roomsaus: verwarm de kookroom met de mosterd in een steelpannetje en laat 3 minuten zachtjes inkoken. Breng op smaak met peper en eventueel wat honing."
  },
  boter: {
    label: "Bruine boter",
    ingr: [["Roomboter", 15, "g"]],
    stap: "Bruine boter: smelt de boter in een pannetje en laat hem lichtbruin en nootachtig worden. Schep over de groente en aardappelen."
  }
};
function agvSoort(item) {
  if (!item || item.sourceRecipeId || /^vriezer\s*:/i.test(item.name || "")) return null;
  const n = norm(item.name);
  const cat = normalizeCategory(item.category);
  if (/aardappel|kriel|\bfriet|patat/.test(n) && !/kruiden|puree|chips/.test(n) && cat !== "Kruiden & specerijen") return "aardappel";
  if (cat === "Vlees & vis" || /vlees|kip|gehakt|worst|schnitzel|karbonade|filet|lapjes|boomstam|burger|slavink|balletje/.test(n) && cat !== "Kruiden & specerijen") return "vlees";
  if (cat === "Groente & fruit" && !/fruit|appel|peer|banaan|citroen|limoen|sinaasappel|aardbei|druif|knoflook|\bui\b|uien|gember|tomatenpuree|kruiden/.test(n)) return "groente";
  return null;
}
const KINDPORTIE = 0.5;
function etersVoorAvond({ cooks = [], kinderen = [], attendees = null } = {}) {
  const bekend = Array.isArray(cooks) ? cooks.filter(Boolean) : [];
  const namen = Array.isArray(attendees) && attendees.filter(Boolean).length ? attendees.filter(Boolean) : bekend;
  const kids = Array.isArray(kinderen) ? kinderen : [];
  const personen = Math.max(1, namen.length || 2);
  const aantalKinderen = Math.min(personen, namen.filter((n) => kids.includes(n)).length);
  return { personen, kinderen: aantalKinderen, porties: portiesVoor(personen, aantalKinderen), namen };
}
function portiesVoor(personen, kinderen = 0) {
  const k = Math.max(0, Math.min(Number(kinderen) || 0, Number(personen) || 0));
  return Math.max(0.5, (Number(personen) || 1) - k + k * KINDPORTIE);
}
function personenTekst(personen, kinderen = 0) {
  const p = `${personen} ${personen === 1 ? "persoon" : "personen"}`;
  if (!kinderen) return p;
  return `${p}, waarvan ${kinderen} ${kinderen === 1 ? "kind" : "kinderen"}`;
}
function agvPerPersoon(soort, item) {
  const u = (item.unit || "").toLowerCase();
  const g = { aardappel: 250, groente: 200, vlees: 125 }[soort];
  if (u === "g") return g;
  if (u === "kg") return g / 1e3;
  if (u === "stuks") {
    const n = norm(item.name);
    if (soort === "aardappel") return 3;
    if (soort === "vlees") return 1;
    return /bloemkool|broccoli|kool|pompoen|selderij/.test(n) ? 0.25 : 1;
  }
  return 1;
}
function maakAgvRecept({ keuzes, personen, kinderen = 0, saus = "geen", inventory = [] }) {
  const porties = portiesVoor(personen, kinderen);
  const delen = ["vlees", "groente", "aardappel"].filter((d) => keuzes[d] && keuzes[d].item);
  const ingredients = delen.map((d) => {
    const { item } = keuzes[d];
    const perPersoon = agvPerPersoon(d, item);
    const ruw = perPersoon * porties;
    const amount = (item.unit || "").toLowerCase() === "stuks" && perPersoon >= 1 ? Math.ceil(ruw - 1e-9) : round2(ruw);
    return { name: item.name, amount, unit: item.unit, inventoryItemId: item.id };
  });
  const naamVan = (d) => keuzes[d] ? keuzes[d].item.name : "";
  const kl = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const b = (d) => AGV_DELEN[d].bereidingen[keuzes[d].bereiding];
  const stukken = [];
  if (keuzes.vlees) stukken.push(naamVan("vlees"));
  if (keuzes.groente) stukken.push(kl(naamVan("groente")) + (b("groente").naam ? ` ${b("groente").naam}` : ""));
  if (keuzes.aardappel) stukken.push(keuzes.aardappel.bereiding === "puree" ? "aardappelpuree" : b("aardappel").naam);
  const sausVoorNaam = AGV_SAUZEN[saus] && AGV_SAUZEN[saus].ingr ? AGV_SAUZEN[saus].label.toLowerCase() : null;
  if (sausVoorNaam) stukken.push(sausVoorNaam);
  const rest = stukken.slice(1);
  const opsomming = rest.length > 1 ? `${rest.slice(0, -1).join(", ")} en ${rest[rest.length - 1]}` : rest[0];
  const name = rest.length ? `${stukken[0]} met ${opsomming}` : stukken[0] || "AGV";
  const volgorde = [...delen].sort((x, y) => b(y).min - b(x).min);
  const steps = volgorde.map((d) => b(d).stap(kl(naamVan(d))));
  const sausDef = AGV_SAUZEN[saus] && AGV_SAUZEN[saus].ingr ? AGV_SAUZEN[saus] : null;
  if (sausDef) {
    sausDef.ingr.forEach(([n, a, u]) => {
      const ing = { name: n, amount: round2(a * porties), unit: u };
      const m = findInventoryMatch(inventory, ing);
      ingredients.push(m ? { ...ing, inventoryItemId: m.id } : ing);
    });
    steps.push(sausDef.stap);
  }
  steps.push("Schep alles op een bord en eet smakelijk.");
  const metSaus = name;
  return {
    name: metSaus.charAt(0).toUpperCase() + metSaus.slice(1),
    emoji: "\u{1F37D}\uFE0F",
    cookTime: Math.max(...delen.map((d) => b(d).min)) + 5,
    // servings is het aantal mensen, niet het aantal porties: zo kook je het
    // later voor hetzelfde gezelschap met dezelfde hoeveelheden.
    servings: personen,
    ingredients,
    steps,
    notes: kinderen ? `Samengesteld met de AGV-bouwer, voor ${personenTekst(personen, kinderen)} (een kind telt als een halve portie). Pas de hoeveelheden gerust aan.` : "Samengesteld met de AGV-bouwer. Pas de hoeveelheden gerust aan."
  };
}
const WINKEL_NAAM = {
  albert_heijn: "AH",
  jumbo: "Jumbo",
  lidl: "Lidl",
  aldi: "Aldi",
  plus: "PLUS",
  dirk: "Dirk",
  vomar: "Vomar",
  hoogvliet: "Hoogvliet",
  dekamarkt: "DekaMarkt",
  coop: "Coop",
  spar: "Spar",
  poiesz: "Poiesz",
  nettorama: "Nettorama",
  ekoplaza: "Ekoplaza"
};
const APPARATEN = [
  { id: "slowcooker", naam: "Slowcooker", woorden: /slow ?cooker|slowcook/ },
  { id: "airfryer", naam: "Airfryer", woorden: /air ?fryer|heteluchtfriteuse/ },
  { id: "oven", naam: "Oven", woorden: /\boven\b|ovenschaal|in de oven|voorverwarmde oven/ },
  { id: "snelkookpan", naam: "Snelkookpan / multicooker", woorden: /snelkookpan|multicooker|instant ?pot/ },
  { id: "staafmixer", naam: "Staafmixer of blender", woorden: /staafmixer|blender|pureer .*fijn|keukenmachine/ }
];
function receptApparaten(recept) {
  const tekst = norm([recept && recept.name, ...recept && recept.steps || []].join(" "));
  return APPARATEN.filter((a) => a.woorden.test(tekst)).map((a) => a.id);
}
function kanMetApparaten(recept, apparaten) {
  if (!Array.isArray(apparaten)) return true;
  return receptApparaten(recept).every((id) => apparaten.includes(id));
}
function maandOverzicht(cookLog = [], nu = /* @__PURE__ */ new Date()) {
  const sleutel = (d) => `${d.getFullYear()}-${d.getMonth()}`;
  const dezeMaand = sleutel(nu);
  const vorig = new Date(nu.getFullYear(), nu.getMonth() - 1, 1);
  const vorigeMaand = sleutel(vorig);
  const tel = (m) => {
    const r = (cookLog || []).filter((e) => e && e.date && sleutel(new Date(e.date)) === m);
    return { gekookt: r.filter((e) => !e.leftover).length, kliekjes: r.filter((e) => e.leftover).length };
  };
  return { nu: tel(dezeMaand), vorige: tel(vorigeMaand), maand: MAAND_LANG[nu.getMonth()] };
}
function voorstelBasis({ cookLog, weekmenu, recipes, vandaag }) {
  const historie = maaltijdHistorie({ cookLog, weekmenu, vandaag });
  const per = /* @__PURE__ */ new Map();
  (recipes || []).forEach((r) => {
    if (!r || !r.id) return;
    if (r.oordeel === -1) return;
    per.set(r.id, {
      recept: r,
      punten: 0,
      keer: 0,
      dagen: [],
      laatst: null,
      favoriet: !!(r.favorite && r.favoritedAt),
      lekker: r.oordeel === 1
    });
  });
  historie.forEach((m) => {
    const p = per.get(m.recipeId);
    if (!p) return;
    const oud = dagVerschil(vandaag, m.dag);
    p.punten += oud <= VOORSTEL_RECENT_DAGEN ? 0.5 : 1;
    p.keer += 1;
    p.dagen.push(m.dag);
    if (!p.laatst || m.dag > p.laatst) p.laatst = m.dag;
  });
  per.forEach((p) => {
    if (p.favoriet) p.punten += 1;
    if (p.lekker) p.punten += 1;
  });
  return [...per.values()].filter((p) => p.punten > 0);
}
function weekdagFactor(p, weekdag) {
  const keer = p.dagen.filter((d) => parseDateKey(d).getDay() === weekdag).length;
  return { factor: 1 + 0.25 * Math.min(keer, 2), keer };
}
function trek(kandidaten, rnd) {
  const totaal = kandidaten.reduce((s, k) => s + k.gewicht, 0);
  if (!(totaal > 0)) return null;
  let r = rnd() * totaal;
  for (const k of kandidaten) {
    r -= k.gewicht;
    if (r <= 0) return k;
  }
  return kandidaten[kandidaten.length - 1];
}
function kiesVoorDag({
  dag,
  basis,
  rondom = [],
  uitgesloten = /* @__PURE__ */ new Set(),
  snel = false,
  dagsoort = "alles",
  kliekjes = [],
  personen = 1,
  personenPerPortie = 1,
  vandaag,
  rnd = Math.random,
  opmakers = /* @__PURE__ */ new Map()
}) {
  const weekdag = parseDateKey(dag).getDay();
  const dagnaam = DAG_LANG[weekdag];
  if (snel) {
    const bezet = new Set(rondom.map((x) => x.leftoverItemId).filter(Boolean));
    const kliekje = (kliekjes || []).find((k) => {
      if (bezet.has(k.item.id) || uitgesloten.has("k:" + k.item.id)) return false;
      if (rondom.some((x) => x.recipeId === k.recipe.id)) return false;
      const ks = gerechtSoort(k.recipe);
      if (ks && rondom.some((x) => x.gerechtSoort === ks && Math.abs(dagVerschil(x.dag, dag)) === 1)) return false;
      if ((Number(k.item.current) || 0) * (Number(personenPerPortie) || 1) < personen) return false;
      if (k.item.expiryDate && k.item.expiryDate < dag) return false;
      return receptPastBijDagsoort(k.recipe, dagsoort);
    });
    if (kliekje) {
      const b = kliekje.item.containers || [];
      return {
        dag,
        soort: "kliekje",
        recipeId: kliekje.recipe.id,
        leftoverItemId: kliekje.item.id,
        gerechtSoort: gerechtSoort(kliekje.recipe),
        reden: `kliekje \xB7 werkdag \xB7 ${kliekje.item.current} ${Number(kliekje.item.current) === 1 ? "portie" : "porties"}` + (b.length ? ` \xB7 bakje ${bakjesTekst(b)}` : "") + (kliekjeTeLang(kliekje.item) ? ` \xB7 ligt er al ${leeftijdTekst(kliekjeLeeftijdDagen(kliekje.item))}` : "")
      };
    }
  }
  const gekozen = rondom.filter((x) => x.recipeId);
  const alOpgemaakt = new Set(gekozen.flatMap((x) => (opmakers.get(x.recipeId) || []).map((e) => e.item.id)));
  const kandidaten = basis.filter((p2) => {
    const id = p2.recept.id;
    if (uitgesloten.has(id)) return false;
    if (gekozen.some((x) => x.recipeId === id)) return false;
    if (p2.laatst && Math.abs(dagVerschil(dag, p2.laatst)) < VOORSTEL_RUST_DAGEN) return false;
    if (!receptPastBijDagsoort(p2.recept, dagsoort)) return false;
    const soort = gerechtSoort(p2.recept);
    if (soort) {
      const zelfde = gekozen.filter((x) => x.gerechtSoort === soort);
      if (zelfde.length >= 2) return false;
      if (zelfde.some((x) => Math.abs(dagVerschil(x.dag, dag)) === 1)) return false;
    }
    return true;
  }).map((p2) => {
    const w = weekdagFactor(p2, weekdag);
    const opmaak = (opmakers.get(p2.recept.id) || []).filter((e) => dag <= e.uiterste && !alOpgemaakt.has(e.item.id));
    const opmaakFactor = opmaak.length ? 1.5 : 1;
    return { p: p2, w, opmaak, gewicht: Math.pow(p2.punten * w.factor * opmaakFactor, 2) };
  });
  const snelle = snel ? kandidaten.filter((k) => Number(k.p.recept.cookTime) > 0 && Number(k.p.recept.cookTime) <= 30) : [];
  const keuze = trek(snelle.length ? snelle : kandidaten, rnd);
  if (!keuze) return null;
  const p = keuze.p;
  const delen = [];
  if (snel && snelle.length) delen.push(`snel (${p.recept.cookTime} min) \xB7 werkdag`);
  if (p.keer) delen.push(`${p.keer}\xD7 in 10 weken`);
  if (keuze.w.keer) delen.push(`${keuze.w.keer}\xD7 op een ${dagnaam}`);
  if (p.favoriet) delen.push("favoriet");
  if (p.lekker) delen.push("lekker");
  if (keuze.opmaak && keuze.opmaak.length) delen.push(`maakt je ${keuze.opmaak.map((e) => e.item.name.toLowerCase()).join(" en ")} op`);
  return { dag, soort: "recept", recipeId: p.recept.id, leftoverItemId: null, gerechtSoort: gerechtSoort(p.recept), reden: delen.join(" \xB7 ") };
}
function opmakersPerRecept(recipes = [], inventory = [], consumptionLog = []) {
  const map = /* @__PURE__ */ new Map();
  eerstOpLijst(inventory, consumptionLog).filter((e) => !e.item.sourceRecipeId).forEach((e) => {
    receptenDieOpmaken(e.item, recipes, inventory).forEach((r) => {
      map.set(r.id, [...map.get(r.id) || [], e]);
    });
  });
  return map;
}
function stelWeekVoor({ dagen = [], vast = [], cookLog, weekmenu, recipes, inventory, consumptionLog = [], preferences = {}, personen = 1, vandaag, rnd = Math.random, uitgesloten = {} }) {
  const basis = voorstelBasis({ cookLog, weekmenu, recipes, vandaag });
  const kliekjes = kliekjesInVoorraad(inventory, recipes);
  const opmakers = opmakersPerRecept(recipes, inventory, consumptionLog);
  const stijlen = Array.isArray(preferences.weekdayStyles) && preferences.weekdayStyles.length === 7 ? preferences.weekdayStyles : null;
  const soorten = Array.isArray(preferences.weekdaySoorten) && preferences.weekdaySoorten.length === 7 ? preferences.weekdaySoorten : null;
  const metSoort = (x) => ({ ...x, gerechtSoort: x.gerechtSoort !== void 0 ? x.gerechtSoort : gerechtSoort((recipes || []).find((r) => r.id === x.recipeId)) });
  const rondom = vast.map(metSoort);
  const voorstel = [];
  dagen.forEach((dag) => {
    const wd = parseDateKey(dag).getDay();
    const keuze = kiesVoorDag({
      dag,
      basis,
      rondom,
      uitgesloten: uitgesloten[dag] || /* @__PURE__ */ new Set(),
      snel: !!(stijlen && stijlen[wd] === "snel"),
      dagsoort: soorten ? soorten[wd] : "alles",
      kliekjes,
      personen,
      personenPerPortie: preferences.personsPerPortion || 1,
      vandaag,
      rnd,
      opmakers
    });
    if (keuze) {
      voorstel.push(keuze);
      rondom.push(keuze);
    } else voorstel.push({ dag, soort: "leeg", recipeId: null, leftoverItemId: null, reden: "niets passends gevonden" });
  });
  return voorstel;
}
function stelDagOpnieuwVoor({ dag, voorstel = [], vast = [], uitgesloten = /* @__PURE__ */ new Set(), cookLog, weekmenu, recipes, inventory, consumptionLog = [], preferences = {}, personen = 1, vandaag, rnd = Math.random }) {
  const basis = voorstelBasis({ cookLog, weekmenu, recipes, vandaag });
  const kliekjes = kliekjesInVoorraad(inventory, recipes);
  const opmakers = opmakersPerRecept(recipes, inventory, consumptionLog);
  const wd = parseDateKey(dag).getDay();
  const stijlen = Array.isArray(preferences.weekdayStyles) && preferences.weekdayStyles.length === 7 ? preferences.weekdayStyles : null;
  const soorten = Array.isArray(preferences.weekdaySoorten) && preferences.weekdaySoorten.length === 7 ? preferences.weekdaySoorten : null;
  const metSoort = (x) => ({ ...x, gerechtSoort: x.gerechtSoort !== void 0 ? x.gerechtSoort : gerechtSoort((recipes || []).find((r) => r.id === x.recipeId)) });
  const rondom = [...vast, ...voorstel.filter((x) => x.dag !== dag && x.soort !== "leeg")].map(metSoort);
  return kiesVoorDag({
    dag,
    basis,
    rondom,
    uitgesloten,
    snel: !!(stijlen && stijlen[wd] === "snel"),
    dagsoort: soorten ? soorten[wd] : "alles",
    kliekjes,
    personen,
    personenPerPortie: preferences.personsPerPortion || 1,
    vandaag,
    rnd,
    opmakers
  }) || { dag, soort: "leeg", recipeId: null, leftoverItemId: null, reden: "niets anders gevonden" };
}
function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const target = /* @__PURE__ */ new Date(dateStr + "T00:00:00");
  return Math.round((target - today) / 864e5);
}
function getSeasonalRecipeSuggestions(recipes) {
  const seasonal = seasonalProduceNow();
  return recipes.map((r) => ({
    recipe: r,
    matches: r.ingredients.filter((ing) => seasonal.some((s) => namesMatch(s, ing.name))).map((ing) => ing.name)
  })).filter((r) => r.matches.length > 0).sort((a, b) => b.matches.length - a.matches.length);
}
function dagenTotOp(item, consumptionLog, nu = Date.now()) {
  if (!consumptionLog || !consumptionLog.length) return null;
  const cutoff = nu - 30 * 864e5;
  const entries = consumptionLog.filter((e) => new Date(e.date || e.loggedAt).getTime() > cutoff && namesMatch(e.name, item.name) && e.unit === item.unit);
  if (entries.length < 2) return null;
  const totaal = entries.reduce((som, e) => som + Number(e.amount || 0), 0);
  if (totaal <= 0) return null;
  const vroegste = Math.min(...entries.map((e) => new Date(e.date || e.loggedAt).getTime()));
  const dagenSpan = Math.max(1, (nu - vroegste) / 864e5);
  const perDag = totaal / dagenSpan;
  if (perDag <= 0) return null;
  return Math.round(Number(item.current || 0) / perDag);
}
function keerGebruikt(naam, eenheid, consumptionLog, nu = Date.now()) {
  if (!consumptionLog) return 0;
  const cutoff = nu - 30 * 864e5;
  return consumptionLog.filter((e) => new Date(e.date || e.loggedAt).getTime() > cutoff && namesMatch(e.name, naam) && (!eenheid || e.unit === eenheid)).length;
}
function boodschapIndeling({
  list = [],
  inventory = [],
  consumptionLog = [],
  weekmenu = {},
  extras = [],
  recipes = [],
  rondes,
  nu = Date.now()
}) {
  if (!rondes || !rondes.daarna) return list.map((i) => ({ item: i, invId: null, keuze: null, nu: true, reden: "" }));
  const tot = rondes.daarna;
  const geplandeIngredienten = [];
  const start = new Date(nu);
  start.setHours(0, 0, 0, 0);
  for (let d = new Date(start); d < tot; d.setDate(d.getDate() + 1)) {
    const dagInfo = leesDag(weekmenu, dateKey(d));
    if (!dagVraagtIngredienten(dagInfo)) continue;
    const recept = recipes.find((r) => r.id === dagInfo.recipeId);
    if (!recept) continue;
    const dagNaam = DAG_LANG[d.getDay()];
    (recept.ingredients || []).forEach((ing) => geplandeIngredienten.push({ naam: ing.name, dagNaam }));
  }
  const startSleutel = dateKey(start);
  const totSleutel = dateKey(tot);
  (extras || []).forEach((e) => {
    if (!extraVraagtIngredienten(e)) return;
    if (!(e.date >= startSleutel && e.date < totSleutel)) return;
    const recept = recipes.find((r) => r.id === e.recipeId);
    if (!recept) return;
    const dag = parseDateKey(e.date);
    const dagNaam = dag ? DAG_LANG[dag.getDay()] : e.date;
    (recept.ingredients || []).forEach((ing) => geplandeIngredienten.push({ naam: ing.name, dagNaam }));
  });
  return list.map((i) => {
    const inv = findInventoryMatch(inventory, { name: i.name, unit: i.unit });
    const eigenKeuze = inv && inv.alwaysNow !== null && inv.alwaysNow !== void 0 ? !!inv.alwaysNow : null;
    if (eigenKeuze === true) return { item: i, invId: inv.id, keuze: true, nu: true, reden: "altijd meteen mee" };
    const gepland = geplandeIngredienten.find((g) => namesMatch(g.naam, i.name));
    if (gepland) return { item: i, invId: inv ? inv.id : null, keuze: eigenKeuze, nu: true, reden: `voor ${gepland.dagNaam}` };
    if (eigenKeuze === false) return { item: i, invId: inv.id, keuze: false, nu: false, reden: "kan altijd wachten" };
    if (i.auto === false && !inv) return { item: i, invId: null, keuze: null, nu: true, reden: "zelf toegevoegd" };
    const keer = keerGebruikt(inv ? inv.name : i.name, inv ? inv.unit : i.unit, consumptionLog, nu);
    const op = inv && Number(inv.current || 0) === 0;
    if (op && keer > 0) return { item: i, invId: inv.id, keuze: null, nu: true, reden: `op \xB7 ${keer}\xD7 deze maand` };
    const dagen = inv ? dagenTotOp(inv, consumptionLog, nu) : null;
    if (dagen != null && dagen <= rondes.gat) return { item: i, invId: inv.id, keuze: null, nu: true, reden: "raakt op" };
    if (op) return { item: i, invId: inv.id, keuze: null, nu: false, reden: "niet gebruikt" };
    if (inv) return { item: i, invId: inv.id, keuze: null, nu: false, reden: `nog ${netteHoeveelheid(Number(inv.current || 0), inv.unit)} ${inv.unit}` };
    return { item: i, invId: null, keuze: null, nu: false, reden: "" };
  });
}
function getDepletionForecast(inventory, consumptionLog) {
  if (!consumptionLog || !consumptionLog.length) return [];
  const cutoff = Date.now() - 30 * 864e5;
  const recent = consumptionLog.filter((e) => new Date(e.date).getTime() > cutoff);
  const results = [];
  inventory.forEach((item) => {
    const entries = recent.filter((e) => namesMatch(e.name, item.name) && e.unit === item.unit);
    if (entries.length < 2) return;
    const totalConsumed = entries.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    if (totalConsumed <= 0) return;
    const earliest = Math.min(...entries.map((e) => new Date(e.date).getTime()));
    const daysSpan = Math.max(1, (Date.now() - earliest) / 864e5);
    const dailyRate = totalConsumed / daysSpan;
    if (dailyRate <= 0) return;
    const daysLeft = Math.round(item.current / dailyRate);
    if (daysLeft >= 0 && daysLeft <= 7) results.push({ item, daysLeft });
  });
  return results.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 5);
}
const HOUDBAAR_AANGEBROKEN = [
  { dagen: 2, woorden: /gehakt|kipfilet|kippendij|kippenpo|kippenbo|\bkip\b|\bvis\b|zalm|kabeljauw|garnal|spekjes|spekblok|spekreep|hamreep|hamblok|hamlap|riblap|sukade|biefstuk|varkens|runder|lamsvlees|\bverse worst/ },
  { dagen: 3, woorden: /spinazie|\bsla\b|rucola|taug|champignon|paddenstoel|basilicum|peterselie|koriander|bieslook|dille|\bmunt\b|kookroom|slagroom|\broom\b|zure room|cr[eè]me fra[iî]che|mascarpone|ricotta|mozzarella|burrata/ },
  { dagen: 4, woorden: /paprika|courgette|aubergine|komkommer|tomaat|tomaten|broccoli|bloemkool|\bprei\b|bosui|lente-?ui|paksoi|sperzieb|avocado|pompoen|feta|halloumi|roomkaas|kwark|yoghurt|verse melk|passata|kokosmelk|verse pesto/ }
];
const MAAT_EENHEDEN = /* @__PURE__ */ new Set(["eetlepel", "theelepel", "snufje"]);
function houdbaarAangebroken(item) {
  const n = norm(item && item.name);
  if (!n || /houdbaar|poeder|gedroogd|gemalen|blik|pot\b/.test(n)) return null;
  const regel = HOUDBAAR_AANGEBROKEN.find((r) => r.woorden.test(n));
  return regel ? regel.dagen : null;
}
function eerstOpLijst(inventory = [], consumptionLog = [], nu = /* @__PURE__ */ new Date()) {
  const vandaag = startOfDay(nu);
  const dagTot = (d) => Math.round((startOfDay(d) - vandaag) / 864e5);
  const uit = [];
  (inventory || []).forEach((item) => {
    if (!item || !(Number(item.current) > 0)) return;
    const metDatum = item.expiryDate ? daysUntil(item.expiryDate) : null;
    if (metDatum !== null && metDatum <= 5) {
      uit.push({ item, dagen: metDatum, uiterste: item.expiryDate, soort: "datum" });
      return;
    }
    if (item.sourceRecipeId || /^vriezer\s*:/i.test(item.name || "")) return;
    if (normalizeCategory(item.category) === "Diepvries") return;
    if (metDatum !== null && metDatum > 14) return;
    if (MAAT_EENHEDEN.has((item.unit || "").toLowerCase())) return;
    const houdbaar = houdbaarAangebroken(item);
    if (!houdbaar) return;
    const stuks = (item.unit || "").toLowerCase() === "stuks";
    const cur = Number(item.current);
    if (stuks && Math.abs(cur - Math.round(cur)) < 0.01) return;
    const pakken = (item.packSizes || []).map(Number).filter((m) => m > 0);
    if (!stuks && pakken.some((m) => Math.abs(cur / m - Math.round(cur / m)) < 0.01)) return;
    const laatst = (consumptionLog || []).filter((e) => e && norm(e.name) === norm(item.name)).map((e) => new Date(e.date || e.loggedAt).getTime()).filter(Number.isFinite).sort((x, y) => y - x)[0];
    if (!laatst) return;
    const uiterste = new Date(laatst + houdbaar * 864e5);
    const dagen = dagTot(uiterste);
    if (dagen < 0) return;
    uit.push({ item, dagen, uiterste: dateKey(uiterste), soort: "aangebroken", sinds: new Date(laatst) });
  });
  return uit.sort((a, b) => a.dagen - b.dagen);
}
function eerstOpTekst(e) {
  if (e.soort === "datum") {
    return e.dagen < 0 ? "is al verlopen" : e.dagen === 0 ? "is vandaag over de datum" : `is over ${e.dagen} dag${e.dagen > 1 ? "en" : ""} over de datum`;
  }
  const d = e.sinds;
  const wanneer = d ? `${DAG_KORT[d.getDay()]} ${d.getDate()} ${MAAND_KORT[d.getMonth()]}` : "onlangs";
  return `is aangebroken (${wanneer}) \xB7 nog ${e.dagen === 0 ? "vandaag" : `\xB1${e.dagen} dag${e.dagen > 1 ? "en" : ""}`} goed`;
}
function receptenDieOpmaken(item, recipes = [], inventory = []) {
  if (item.sourceRecipeId) {
    const bron = recipes.find((r) => r.id === item.sourceRecipeId);
    return bron ? [bron] : [];
  }
  return recipes.filter((r) => r.oordeel !== -1 && (r.ingredients || []).some((ing) => {
    const m = findInventoryMatch(inventory, ing);
    return m && m.id === item.id;
  }));
}
function getExpirySuggestions(inventory, recipes, consumptionLog = []) {
  return eerstOpLijst(inventory, consumptionLog).map((e) => ({
    ...e,
    daysLeft: e.dagen,
    recipes: receptenDieOpmaken(e.item, recipes, inventory)
  }));
}
function VoorraadView({ inventory, recipes, categories, consumptionLog, isPremiumOn, ernstigeBevindingen = 0, onOpenControle, onEdit, onNew, onDelete, onScan, onOpenRecipe, onOpenShelfPhoto, onOpenListPhoto, kliekjePlanning = null, nummertBakjes = false }) {
  const cats = categories && categories.length ? categories : CATEGORIES;
  const [zoek, setZoek] = useState("");
  const [teVerwijderen, setTeVerwijderen] = useState(null);
  const gefilterd = useMemo(() => {
    const q = zoek.trim();
    if (!q) return inventory;
    const kort = norm(q);
    const alsNummer = /^\d+$/.test(kort) ? Number(kort) : null;
    return inventory.filter(
      (i) => norm(i.name).includes(kort) || namesMatch(i.name, q) || alsNummer !== null && (i.containers || []).map(Number).includes(alsNummer)
    );
  }, [inventory, zoek]);
  const byCategory = useMemo(() => {
    const map = {};
    cats.forEach((c) => map[c] = []);
    gefilterd.forEach((i) => {
      const cat = normalizeCategory(i.category);
      (map[cat] || (map[cat] = [])).push(i);
    });
    Object.keys(map).forEach((c) => {
      map[c] = [...map[c]].sort((a, b) => {
        const ka = !!a.sourceRecipeId, kb = !!b.sourceRecipeId;
        if (ka !== kb) return ka ? -1 : 1;
        if (ka && kb) return kliekjeLeeftijdDagen(b) - kliekjeLeeftijdDagen(a);
        return (a.name || "").localeCompare(b.name || "", "nl", { sensitivity: "base" });
      });
    });
    return map;
  }, [gefilterd, cats]);
  const expirySuggestions = useMemo(() => getExpirySuggestions(inventory, recipes, consumptionLog), [inventory, recipes, consumptionLog]);
  const depletionForecast = useMemo(
    () => isPremiumOn("predictiveDepletion") ? getDepletionForecast(inventory, consumptionLog) : [],
    [inventory, consumptionLog, isPremiumOn]
  );
  const tekort = inventory.filter((i) => Number(i.current || 0) < Number(i.min || 0)).length;
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
      /* @__PURE__ */ jsx("div", { style: { ...TYPE.scherm, color: C.ink }, children: "Voorraad" }),
      /* @__PURE__ */ jsxs("div", { style: { ...TYPE.label, color: tekort ? C.brick : C.inkSoft, marginTop: 6 }, children: [
        inventory.length,
        " producten",
        tekort > 0 && ` \xB7 ${tekort} onder het minimum`
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { position: "relative", marginBottom: 12 }, children: [
      /* @__PURE__ */ jsx(Search, { size: 15, color: C.inkSoft, style: { position: "absolute", left: 11, top: 14 } }),
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: { ...inputStyle, paddingLeft: 32, paddingRight: zoek ? 36 : 12 },
          placeholder: "Zoek een product of bakjenummer\u2026",
          value: zoek,
          onChange: (e) => setZoek(e.target.value)
        }
      ),
      zoek && /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setZoek(""),
          "aria-label": "Zoekterm wissen",
          style: {
            position: "absolute",
            right: 4,
            top: 4,
            width: 36,
            height: 36,
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          },
          children: /* @__PURE__ */ jsx(X, { size: 15, color: C.inkSoft })
        }
      )
    ] }),
    zoek ? /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, margin: "0 0 12px" }, children: gefilterd.length === 0 ? `Niets gevonden voor \u201C${zoek}\u201D.` : `${gefilterd.length} ${gefilterd.length === 1 ? "product" : "producten"} gevonden.` }) : /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Stel per ingredi\xEBnt een minimum en maximum in. Zodra de voorraad onder het minimum komt, verschijnt het automatisch op de boodschappenlijst." }),
    teVerwijderen && /* @__PURE__ */ jsx(
      Modal,
      {
        title: kliekjePlanning && kliekjePlanning(teVerwijderen.id).length ? "Opgegeten of weggegooid?" : "Weggooien?",
        onClose: () => setTeVerwijderen(null),
        children: /* @__PURE__ */ jsx("div", { children: [(() => {
          const isKliekje = !!teVerwijderen.sourceRecipeId;
          const porties = Number(teVerwijderen.current) || 0;
          const bakjes = teVerwijderen.containers || [];
          const gepland = kliekjePlanning ? kliekjePlanning(teVerwijderen.id) : [];
          const vandaagK = dateKey(/* @__PURE__ */ new Date());
          const geweest = gepland.filter((r) => r.sleutel <= vandaagK).map((r) => r.sleutel);
          const komend = gepland.filter((r) => r.sleutel > vandaagK).map((r) => r.sleutel);
          const alle = gepland.map((r) => r.sleutel);
          return /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs("div", { style: {
              display: "flex",
              alignItems: "center",
              gap: 11,
              background: isKliekje ? C.warnBg : C.cardBg,
              border: `1.5px solid ${isKliekje ? C.brick : C.borderTint}`,
              borderRadius: 12,
              padding: "12px 13px",
              marginBottom: 12
            }, children: [
              /* @__PURE__ */ jsx("span", { style: { fontSize: 24, flexShrink: 0 }, children: isKliekje ? "\u{1F371}" : "\u{1F4E6}" }),
              /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
                /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 15, fontWeight: 600, color: C.ink }, children: teVerwijderen.name }),
                /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 12, color: C.inkSoft }, children: [
                  porties,
                  " ",
                  teVerwijderen.unit,
                  bakjes.length ? ` \xB7 bakje ${bakjesTekst(bakjes)}` : ""
                ] })
              ] })
            ] }),
            gepland.length > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("p", { style: { fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 6px" }, children: [
                "Dit kliekje staat nog gepland op ",
                /* @__PURE__ */ jsx("strong", { children: avondenTekst(alle) }),
                "."
              ] }),
              /* @__PURE__ */ jsxs("p", { style: { fontSize: 12.5, color: C.inkSoft, lineHeight: 1.5, margin: "0 0 14px" }, children: [
                geweest.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
                  "Opgegeten: ",
                  avondenTekst(geweest),
                  " staat dan als gegeten",
                  komend.length ? /* @__PURE__ */ jsxs(Fragment, { children: [
                    ", ",
                    avondenTekst(komend),
                    " wordt weer vrij"
                  ] }) : null,
                  ". Weggegooid: ",
                  alle.length > 1 ? "die avonden worden" : "die avond wordt",
                  " weer vrij."
                ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                  "In beide gevallen is ",
                  avondenTekst(komend),
                  " daarna weer vrij, zodat je er iets anders op kunt zetten."
                ] }),
                bakjes.length ? ` Bakje ${bakjesTekst(bakjes)} komt vrij.` : ""
              ] })
            ] }) : isKliekje ? /* @__PURE__ */ jsxs("p", { style: { fontSize: 13.5, color: C.ink, lineHeight: 1.55, margin: "0 0 14px" }, children: [
              "Dit is eten dat je zelf hebt gekookt. Gooi je het hier weg, dan is het uit je voorraad \u2014 ook als het nog in je vriezer of koelkast staat.",
              bakjes.length ? ` Bakje ${bakjesTekst(bakjes)} komt weer vrij.` : ""
            ] }) : /* @__PURE__ */ jsx("p", { style: { fontSize: 13.5, color: C.inkSoft, lineHeight: 1.55, margin: "0 0 14px" }, children: "Dit product verdwijnt uit je voorraad. Recepten die het gebruiken blijven gewoon bestaan." }),
            gepland.length > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
                /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: () => {
                  onDelete(teVerwijderen.id, "opgegeten");
                  setTeVerwijderen(null);
                }, children: [
                  /* @__PURE__ */ jsx(Check, { size: 15 }),
                  " Opgegeten"
                ] }) }),
                /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(PrimaryButton, { tone: "brick", full: true, onClick: () => {
                  onDelete(teVerwijderen.id, "weg");
                  setTeVerwijderen(null);
                }, children: "Weggegooid" }) })
              ] }),
              /* @__PURE__ */ jsx("div", { style: { textAlign: "center", marginTop: 6 }, children: /* @__PURE__ */ jsx("button", { type: "button", onClick: () => setTeVerwijderen(null), style: { ...linkKnop, fontSize: 13, padding: "12px 16px", minHeight: 44 }, children: "Toch niet" }) })
            ] }) : /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
              /* @__PURE__ */ jsx(PrimaryButton, { tone: "brick", onClick: () => {
                onDelete(teVerwijderen.id);
                setTeVerwijderen(null);
              }, children: "Ja, weggooien" }),
              /* @__PURE__ */ jsx(GhostButton, { onClick: () => setTeVerwijderen(null), children: "Annuleren" })
            ] })
          ] });
        })()] })
      }
    ),
    !zoek && ernstigeBevindingen > 0 && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: onOpenControle,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 10,
          width: "100%",
          textAlign: "left",
          background: C.warnBg,
          border: "none",
          borderRadius: 12,
          padding: "11px 13px",
          marginBottom: 12,
          cursor: "pointer",
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx(AlertTriangle, { size: 17, color: C.brick, style: { flexShrink: 0 } }),
          /* @__PURE__ */ jsxs("span", { style: { flex: 1, minWidth: 0 }, children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, fontWeight: 600, color: C.brick }, children: ernstigeBevindingen === 1 ? "Er is iets om na te kijken" : `Er zijn ${ernstigeBevindingen} dingen om na te kijken` }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft }, children: "Tik om te bekijken en recht te zetten" })
          ] })
        ]
      }
    ),
    !zoek && depletionForecast.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.successBg, border: "none", borderRadius: 12, padding: 12, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }, children: [
        /* @__PURE__ */ jsx("span", { style: { fontSize: 14 }, children: "\u{1F4C9}" }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, fontWeight: 700, color: C.sage }, children: "Voorspelde uitputting" }),
        /* @__PURE__ */ jsx(Pill, { tone: "auto", children: "premium" })
      ] }),
      depletionForecast.map((f) => /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, color: C.ink, marginBottom: 4 }, children: [
        /* @__PURE__ */ jsx("strong", { children: f.item.name }),
        " is op basis van jullie verbruik over ongeveer ",
        /* @__PURE__ */ jsxs("strong", { children: [
          f.daysLeft,
          " dag",
          f.daysLeft !== 1 ? "en" : ""
        ] }),
        " op."
      ] }, f.item.id))
    ] }),
    !zoek && expirySuggestions.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.noteBg, border: "none", borderRadius: 12, padding: 12, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }, children: [
        /* @__PURE__ */ jsx(CalendarClock, { size: 15, color: C.mustardDeep }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 13, fontWeight: 700, color: C.mustardDeep }, children: "Eerst op" })
      ] }),
      expirySuggestions.map((e) => {
        const { item, daysLeft, recipes: matches } = e;
        return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 8 }, children: [
          /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, color: C.ink }, children: [
            /* @__PURE__ */ jsx("strong", { children: item.name }),
            " ",
            eerstOpTekst(e)
          ] }),
          matches.length > 0 ? /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }, children: [
            /* @__PURE__ */ jsxs("span", { style: { fontSize: 12, color: C.inkSoft }, children: [
              "Maak ",
              daysLeft <= 0 ? "vandaag" : "op tijd",
              ":"
            ] }),
            matches.slice(0, 3).map((r) => /* @__PURE__ */ jsxs(
              "button",
              {
                onClick: () => onOpenRecipe && onOpenRecipe(r.id),
                style: { background: C.cardBg, border: `1px solid ${C.mustard}`, borderRadius: 20, padding: "3px 10px", fontSize: 12, color: C.mustardDeep, fontWeight: 600, cursor: "pointer" },
                children: [
                  r.emoji || "\u{1F37D}\uFE0F",
                  " ",
                  r.name
                ]
              },
              r.id
            ))
          ] }) : /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginTop: 2 }, children: "Geen recept in je kookboek met dit ingredi\xEBnt." })
        ] }, item.id);
      })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", full: true, compact: true, onClick: onScan, children: [
        /* @__PURE__ */ jsx(Camera, { size: 15 }),
        " Scannen"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, compact: true, onClick: onNew, children: [
        /* @__PURE__ */ jsx(Plus, { size: 15 }),
        " Toevoegen"
      ] }) })
    ] }),
    isPremiumOn("photoInventory") && /* @__PURE__ */ jsx("div", { style: { marginBottom: 8 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: onOpenShelfPhoto, children: [
      /* @__PURE__ */ jsx(ImagePlus, { size: 14 }),
      " Koelkastscanner: hele voorraad bijwerken ",
      /* @__PURE__ */ jsx(Pill, { tone: "auto", children: "premium" })
    ] }) }),
    isPremiumOn("photoListImport") && /* @__PURE__ */ jsx("div", { style: { marginBottom: 16 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: onOpenListPhoto, children: [
      /* @__PURE__ */ jsx(ImagePlus, { size: 14 }),
      " Lijstje of kassabon inlezen ",
      /* @__PURE__ */ jsx(Pill, { tone: "auto", children: "premium" })
    ] }) }),
    [...cats, ...Object.keys(byCategory).filter((c) => !cats.includes(c))].map((cat) => {
      const items = byCategory[cat];
      if (!items || !items.length) return null;
      return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 16 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 0.5, color: C.blueSoft, marginBottom: 6, textTransform: "uppercase" }, children: cat }),
        /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}` }, children: items.map((item, idx) => {
          const low = item.current < item.min;
          const expDays = item.expiryDate ? daysUntil(item.expiryDate) : null;
          const bakjes = item.sourceRecipeId ? item.containers || [] : [];
          const zonderNummer = nummertBakjes && item.sourceRecipeId && kliekjePlek(item) === "vriezer" && !bakjes.length && Number(item.current) > 0;
          return /* @__PURE__ */ jsxs("div", { onClick: () => onEdit(item), style: { padding: "10px 12px", borderBottom: idx < items.length - 1 ? `1px solid ${C.ceramic}` : "none", cursor: "pointer" }, children: [
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ jsxs("span", { style: { fontSize: 14, color: C.ink, fontWeight: 500, display: "block", lineHeight: 1.6 }, children: [
                bakjes.map((n) => /* @__PURE__ */ jsx("span", { "aria-label": `bakje ${n}`, style: {
                  fontFamily: FONT_MONO,
                  fontSize: 12,
                  fontWeight: 700,
                  color: C.blue,
                  border: `1.5px solid ${C.blue}`,
                  borderRadius: 7,
                  minWidth: 24,
                  height: 21,
                  padding: "0 5px",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: C.cardBg,
                  marginRight: 5,
                  verticalAlign: "1px",
                  lineHeight: 1
                }, children: n }, n)),
                item.name,
                item.onSale && /* @__PURE__ */ jsx(Tag, { size: 12, color: C.mustardDeep, style: { marginLeft: 6, verticalAlign: "-1px" } })
              ] }),
              low && /* @__PURE__ */ jsx(AlertTriangle, { size: 14, color: C.brick })
            ] }),
            /* @__PURE__ */ jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4, flexWrap: "wrap", gap: 4 }, children: [
              /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 12, color: low ? C.brick : C.inkSoft }, children: [
                item.current,
                " ",
                item.unit,
                " ",
                /* @__PURE__ */ jsxs("span", { style: { opacity: 0.6 }, children: [
                  "(min ",
                  item.min,
                  " \xB7 max ",
                  item.max,
                  ")"
                ] }),
                zonderNummer && /* @__PURE__ */ jsx("span", { style: { display: "block", fontFamily: FONT_BODY, fontSize: 12, color: C.mustardDeep, marginTop: 2 }, children: "Nog geen bakjenummer \u2014 tik om te nummeren" })
              ] }),
              /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8 }, children: [
                item.sourceRecipeId && Number(item.current) > 0 && (() => {
                  const lang = kliekjeTeLang(item);
                  return /* @__PURE__ */ jsx("span", { title: lang ? "Ligt al lang. Eet dit eerst op." : "Zo lang ligt dit kliekje er al", children: /* @__PURE__ */ jsxs(Pill, { tone: lang ? "warn" : "default", children: [
                    /* @__PURE__ */ jsx(Clock, { size: 10 }),
                    " ",
                    leeftijdTekst(kliekjeLeeftijdDagen(item)),
                    lang ? " \xB7 eerst op" : ""
                  ] }) });
                })(),
                expDays !== null && expDays <= 5 && /* @__PURE__ */ jsxs(Pill, { tone: expDays <= 0 ? "warn" : "auto", children: [
                  /* @__PURE__ */ jsx(CalendarClock, { size: 10 }),
                  " ",
                  expDays < 0 ? "verlopen" : expDays === 0 ? "vandaag" : `${expDays}d`
                ] }),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    "aria-label": `${item.name} verwijderen`,
                    onClick: (e) => {
                      e.stopPropagation();
                      setTeVerwijderen(item);
                    },
                    style: { background: "none", border: "none", cursor: "pointer", padding: 8, margin: -8 },
                    children: /* @__PURE__ */ jsx(Trash2, { size: 13, color: C.inkSoft })
                  }
                )
              ] })
            ] })
          ] }, item.id);
        }) })
      ] }, cat);
    })
  ] });
}
function InventoryForm({ initial, consumptionLog = [], inventory = [], nummertBakjes = false, bakjesAantal = 40, onCancel, onSave }) {
  const [name, setName] = useState(initial.name || "");
  const [category, setCategory] = useState(initial.category || CATEGORIES[0]);
  const [unit, setUnit] = useState(initial.unit || "stuks");
  const [current, setCurrent] = useState(initial.current ?? "");
  const [min, setMin] = useState(initial.min ?? "");
  const [max, setMax] = useState(initial.max ?? "");
  const [bakjes, setBakjes] = useState((initial.containers || []).join(", "));
  const inVriezer = category === "Diepvries" || /^vriezer:/i.test(name);
  const geefVrijeNummers = () => {
    const aantal = Math.max(1, Math.round(Number(current) || 1));
    const anderen = inventory.filter((i) => i.id !== initial.id);
    const vrij = kiesVrijeBakjes(anderen, aantal, bakjesAantal);
    setBakjes(vrij.join(", "));
  };
  const voorstel = useMemo(() => {
    if (Number(initial.min || 0) > 0) return null;
    return stelMinimumVoor({ name: initial.name || name, unit: initial.unit || unit }, consumptionLog);
  }, [initial, consumptionLog, name, unit]);
  const [barcode, setBarcode] = useState(initial.barcode || "");
  const [expiryDate, setExpiryDate] = useState(initial.expiryDate || "");
  const [onSale, setOnSale] = useState(initial.onSale || false);
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState("");
  const canSave = name.trim() && current !== "" && min !== "" && max !== "";
  const alBekend = useMemo(() => {
    if (initial.id || !name.trim()) return null;
    const { zeker, kandidaten } = vindVoorraadKandidaten(name, inventory, unit);
    return zeker || kandidaten[0] && kandidaten[0].item || null;
  }, [initial.id, name, inventory]);
  const neemVoorraadOver = (item) => {
    setName(item.name);
    setUnit(item.unit);
    setCategory(item.category || guessCategory(item.name));
    setShowSuggestions(false);
    setSuggestions([]);
  };
  useEffect(() => {
    if (initial.id) return;
    if (!name.trim() || name.trim().length < 3) {
      setSuggestions([]);
      setSearchError("");
      return;
    }
    const handle = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const res = await fetch(`https://search.openfoodfacts.org/search?q=${encodeURIComponent(name.trim())}&page_size=6&langs=nl&fields=product_name,product_name_nl,brands,code`);
        if (!res.ok) throw new Error("zoek-fout");
        const data = await res.json();
        const hits = data.hits || data.products || [];
        const items = hits.map((p) => ({ product_name: p.product_name || p.product_name_nl || p.generic_name || "", brands: p.brands || "", code: p.code || p._id || "" })).filter((p) => p.product_name).slice(0, 6);
        setSuggestions(items);
        setShowSuggestions(true);
        if (!items.length) setSearchError("Geen producten gevonden voor deze zoekterm.");
      } catch (e) {
        setSuggestions([]);
        setSearchError("Kon geen verbinding maken om productsuggesties op te halen. Je kunt gewoon zelf de gegevens invullen.");
      } finally {
        setSearching(false);
      }
    }, 450);
    return () => clearTimeout(handle);
  }, [name, initial.id]);
  const pickSuggestion = async (p) => {
    setName(p.product_name);
    setCategory(guessCategory(p.product_name));
    if (p.code) {
      setBarcode(p.code);
      try {
        const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${p.code}.json?fields=categories_tags`);
        const data = await res.json();
        const tags = data && data.product && data.product.categories_tags || [];
        const offCategory = categoryFromOffTags(tags);
        if (offCategory) setCategory(offCategory);
      } catch (e) {
      }
    }
    setShowSuggestions(false);
    setSuggestions([]);
  };
  return /* @__PURE__ */ jsxs(Modal, { title: initial.id ? "Ingredi\xEBnt bewerken" : "Nieuw ingredi\xEBnt", onClose: onCancel, children: [
    /* @__PURE__ */ jsx(Field, { label: "Naam", children: /* @__PURE__ */ jsxs("div", { style: { position: "relative" }, children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: inputStyle,
          list: "common-groceries",
          value: name,
          onChange: (e) => {
            setName(e.target.value);
            setShowSuggestions(true);
          },
          onFocus: () => setShowSuggestions(true),
          placeholder: "Bijv. Rijst \u2014 of typ 3+ letters voor productsuggesties"
        }
      ),
      /* @__PURE__ */ jsx("datalist", { id: "common-groceries", children: COMMON_GROCERY_ITEMS.map((n) => /* @__PURE__ */ jsx("option", { value: n }, n)) }),
      showSuggestions && /* @__PURE__ */ jsx(
        VoorraadSuggesties,
        {
          tekst: name,
          inventory: inventory.filter((i) => i.id !== initial.id),
          onKies: neemVoorraadOver,
          titel: "Staat al in je voorraad \u2014 tikken neemt naam, eenheid en categorie over"
        }
      ),
      searching && /* @__PURE__ */ jsx("div", { style: { position: "absolute", right: 10, top: 9 }, children: /* @__PURE__ */ jsx(PollepelLoader, { size: 16, inline: true, delay: 0 }) }),
      showSuggestions && suggestions.length > 0 && /* @__PURE__ */ jsx("div", { style: { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, zIndex: 5, maxHeight: 220, overflowY: "auto", boxShadow: "0 6px 16px rgba(0,0,0,0.12)" }, children: suggestions.map((p, idx) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => pickSuggestion(p),
          style: { display: "block", width: "100%", textAlign: "left", padding: "8px 10px", background: "none", border: "none", borderBottom: idx < suggestions.length - 1 ? `1px solid ${C.ceramic}` : "none", cursor: "pointer" },
          children: [
            /* @__PURE__ */ jsx("div", { style: { fontSize: 13, color: C.ink }, children: p.product_name }),
            p.brands && /* @__PURE__ */ jsx("div", { style: { fontSize: 11, color: C.inkSoft, fontFamily: FONT_MONO }, children: p.brands })
          ]
        },
        p.code || idx
      )) })
    ] }) }),
    alBekend && /* @__PURE__ */ jsxs("div", { style: { background: C.warnBg, border: `1px solid ${C.mustard}`, borderRadius: 12, padding: "9px 11px", marginTop: -8, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { fontSize: 12, color: C.ink, marginBottom: 6 }, children: [
        "Je hebt ",
        /* @__PURE__ */ jsx("strong", { children: alBekend.name }),
        " al in je voorraad (",
        alBekend.current,
        " ",
        alBekend.unit,
        "). Twee keer hetzelfde product maakt je lijsten rommelig."
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: () => neemVoorraadOver(alBekend), children: "Die naam overnemen" })
    ] }),
    !initial.id && searchError && !searching && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: -8, marginBottom: 12 }, children: searchError }),
    !initial.id && !searchError && /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: -8, marginBottom: 12 }, children: "Productsuggesties komen uit Open Food Facts, een open database met o.a. veel Nederlandse supermarktproducten." }),
    /* @__PURE__ */ jsx(Field, { label: "Categorie", children: /* @__PURE__ */ jsx("select", { style: inputStyle, value: category, onChange: (e) => setCategory(e.target.value), children: CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: c }, c)) }) }),
    /* @__PURE__ */ jsx(Field, { label: "Eenheid", children: /* @__PURE__ */ jsx("select", { style: inputStyle, value: unit, onChange: (e) => setUnit(e.target.value), children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u)) }) }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Huidige voorraad", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: current, onChange: (e) => setCurrent(e.target.value) }) }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Minimum", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: min, onChange: (e) => setMin(e.target.value) }) }) }),
      /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Maximum", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: max, onChange: (e) => setMax(e.target.value) }) }) })
    ] }),
    voorstel && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => {
          setMin(String(voorstel.minimum));
          setMax(String(voorstel.maximum));
        },
        style: {
          display: "flex",
          alignItems: "flex-start",
          gap: 9,
          width: "100%",
          textAlign: "left",
          background: C.noteBg,
          border: "none",
          borderRadius: 12,
          padding: "11px 13px",
          marginBottom: 12,
          cursor: "pointer",
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 17, flexShrink: 0 }, children: "\u{1F4C9}" }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 13, color: C.ink, fontWeight: 600 }, children: [
              "Voorstel: minimum ",
              voorstel.minimum,
              ", maximum ",
              voorstel.maximum,
              " ",
              unit
            ] }),
            /* @__PURE__ */ jsxs("span", { style: { display: "block", fontSize: 11.5, color: C.inkSoft, lineHeight: 1.45, marginTop: 1 }, children: [
              "Jullie gebruiken hier ongeveer ",
              voorstel.perWeek,
              " ",
              unit,
              " per week van, gemeten over ",
              voorstel.periodeDagen,
              " dagen. Tik om over te nemen."
            ] })
          ] })
        ]
      }
    ),
    nummertBakjes && inVriezer && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Field, { label: "Bakjes", children: /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: inputStyle,
          value: bakjes,
          onChange: (e) => setBakjes(e.target.value),
          placeholder: "Bijvoorbeeld: 3, 4",
          inputMode: "numeric"
        }
      ) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, alignItems: "center", margin: "-4px 0 14px", flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsxs(GhostButton, { onClick: geefVrijeNummers, children: [
          /* @__PURE__ */ jsx(Shuffle, { size: 13 }),
          " Geef me vrije nummers"
        ] }),
        /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft, flex: 1, minWidth: 120, lineHeight: 1.4 }, children: "De nummers van de stickers op je bakjes, gescheiden door komma's." })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Field, { label: "Barcode (optioneel, voor scannen)", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: barcode, onChange: (e) => setBarcode(e.target.value), placeholder: "Bijv. 8710400123456" }) }),
    /* @__PURE__ */ jsx(Field, { label: "Houdbaar tot (THT, optioneel)", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "date", style: inputStyle, value: expiryDate, onChange: (e) => setExpiryDate(e.target.value) }) }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setOnSale((v) => !v),
        style: {
          display: "flex",
          alignItems: "center",
          gap: 8,
          width: "100%",
          padding: "10px 12px",
          marginBottom: 8,
          background: onSale ? C.noteBg : C.cardBg,
          border: `1.5px solid ${onSale ? C.mustard : C.borderTint}`,
          borderRadius: 12,
          cursor: "pointer"
        },
        children: [
          /* @__PURE__ */ jsx(Tag, { size: 15, color: onSale ? C.mustardDeep : C.inkSoft }),
          /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: onSale ? C.mustardDeep : C.ink, fontWeight: onSale ? 600 : 400 }, children: "Nu in de aanbieding" })
        ]
      }
    ),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 8 }, children: [
      /* @__PURE__ */ jsxs(
        PrimaryButton,
        {
          disabled: !canSave,
          onClick: () => {
            const minWaarde = Number(min) || 0;
            let maxWaarde = Number(max) || 0;
            if (maxWaarde > 0 && maxWaarde < minWaarde) maxWaarde = minWaarde;
            const bakjesLijst = [...new Set(
              String(bakjes).split(/[^0-9]+/).map(Number).filter((x) => x > 0)
            )].sort((a, b) => a - b);
            onSave({ ...initial, name: name.trim(), category, unit, current: Number(current) || 0, min: minWaarde, max: maxWaarde, barcode: barcode.trim(), expiryDate, onSale, containers: bakjesLijst });
          },
          children: [
            /* @__PURE__ */ jsx(Check, { size: 16 }),
            " Opslaan"
          ]
        }
      ),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onCancel, children: "Annuleren" })
    ] })
  ] });
}
const stepKnop = {
  width: 40,
  height: 40,
  padding: 0,
  border: "none",
  background: "transparent",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  flexShrink: 0
};
const stepVlak = {
  width: 24,
  height: 24,
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  get border() {
    return `1.5px solid ${C.ceramicDark}`;
  },
  get background() {
    return C.cardBg;
  }
};
function BoodschappenView({ list, categories, inventory = [], indeling = null, rondes = null, onKiesRonde = null, onToggle, onRemove, onAddManual, onProcess, onChangeAmount, onSetAmount, onHerzie, onKeurGoed, onVerplaats, onBoekIn, aanbiedingen = null }) {
  const [nakijkId, setNakijkId] = useState(null);
  const [wegVraagId, setWegVraagId] = useState(null);
  const wegVraagRegel = wegVraagId ? list.find((s) => s.id === wegVraagId) : null;
  const nakijkRegel = nakijkId ? list.find((s) => s.id === nakijkId) : null;
  const [alleenNu, setAlleenNu] = useState(false);
  const streep = useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    (indeling || []).forEach((r) => m.set(r.item.id, r));
    return m;
  }, [indeling]);
  const heeftStreep = !!(rondes && rondes.daarna && indeling && indeling.length);
  const kanWachten = heeftStreep ? (indeling || []).filter((r) => !r.nu && !r.item.checked).length : 0;
  const voorNu = heeftStreep ? (indeling || []).filter((r) => r.nu && !r.item.checked).length : 0;
  const [editAmountId, setEditAmountId] = useState(null);
  const [editAmountValue, setEditAmountValue] = useState("");
  const cats = categories && categories.length ? categories : CATEGORIES;
  const [adding, setAdding] = useState(false);
  const [maatOpenId, setMaatOpenId] = useState(null);
  const [openKlaarCats, setOpenKlaarCats] = useState([]);
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newUnit, setNewUnit] = useState("stuks");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  useEffect(() => {
    if (!categoryTouched && newName.trim().length >= 3) setNewCategory(guessCategory(newName));
  }, [newName, categoryTouched]);
  const byCategory = useMemo(() => {
    const map = {};
    cats.forEach((c) => map[c] = []);
    const zichtbaar = alleenNu && heeftStreep ? list.filter((i) => i.checked || (streep.get(i.id) || { nu: true }).nu) : list;
    zichtbaar.forEach((item) => {
      const cat = normalizeCategory(item.category);
      (map[cat] || (map[cat] = [])).push(item);
    });
    Object.keys(map).forEach((c) => {
      map[c] = [...map[c]].sort((a, b) => a.checked === b.checked ? 0 : a.checked ? 1 : -1);
    });
    return map;
  }, [list, cats, alleenNu, heeftStreep, streep]);
  const orderedCatsForDisplay = useMemo(() => {
    const alle = [...cats, ...Object.keys(byCategory).filter((c) => !cats.includes(c))];
    const withItems = alle.filter((c) => byCategory[c] && byCategory[c].length > 0);
    const open = withItems.filter((c) => byCategory[c].some((i) => !i.checked));
    const done = withItems.filter((c) => byCategory[c].every((i) => i.checked));
    return [...open, ...done];
  }, [cats, byCategory]);
  const checkedCount = list.filter((i) => i.checked).length;
  const submitManual = () => {
    if (!newName.trim() || newAmount === "") return;
    onAddManual({ name: newName.trim(), amount: Number(newAmount) || 1, unit: newUnit, category: newCategory });
    setNewName("");
    setNewAmount("");
    setCategoryTouched(false);
    setNewCategory(CATEGORIES[0]);
    setAdding(false);
  };
  const buildListText = () => {
    const body = cats.map((cat) => {
      const items = byCategory[cat];
      if (!items || !items.length) return null;
      return `${cat}:
` + items.map((i) => `- ${i.name} (${i.amount} ${i.unit})`).join("\n");
    }).filter(Boolean).join("\n\n");
    return `Boodschappenlijst \u2014 Pollepel

${body}`;
  };
  const buildChecklistText = () => {
    const dateStr = (/* @__PURE__ */ new Date()).toLocaleDateString("nl-NL", { day: "numeric", month: "long" });
    const body = cats.map((cat) => {
      const items = byCategory[cat];
      if (!items || !items.length) return null;
      return `${cat.toUpperCase()}
` + items.map((i) => `\u2610 ${i.name} (${i.amount} ${i.unit})`).join("\n");
    }).filter(Boolean).join("\n\n");
    return `Boodschappenlijst \u2014 Pollepel (${dateStr})

${body}
`;
  };
  const downloadList = () => {
    const blob = new Blob([buildChecklistText()], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `boodschappenlijst-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  const shareList = async () => {
    const text = buildListText();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Boodschappenlijst", text });
        return;
      } catch (e) {
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      setShareMsg("Boodschappenlijst gekopieerd naar het klembord.");
    } catch (e) {
      setShareMsg("Kon niet automatisch kopi\xEBren. Selecteer en kopieer de lijst handmatig.");
    }
    setTimeout(() => setShareMsg(""), 3500);
  };
  if (list.length === 0) {
    return /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ jsx("div", { style: { ...TYPE.scherm, color: C.ink }, children: "Boodschappen" }),
        /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, marginTop: 6 }, children: "Niets te halen" })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: "30px 10px", color: C.inkSoft }, children: [
        /* @__PURE__ */ jsx(ShoppingCart, { size: 28, color: C.inkSoft, style: { marginBottom: 8 } }),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 13 }, children: "Boodschappenlijst is leeg. Kook een gerecht of voeg zelf iets toe \u2014 die verschijnen hier automatisch als voorraad onder het minimum komt." })
      ] }),
      adding ? /* @__PURE__ */ jsx(ManualAddForm, { ...{ newName, setNewName, newAmount, setNewAmount, newUnit, setNewUnit, newCategory, setNewCategory, onCategoryTouched: () => setCategoryTouched(true), submitManual, onCancel: () => setAdding(false), inventory } }) : /* @__PURE__ */ jsxs(PrimaryButton, { onClick: () => setAdding(true), full: true, children: [
        /* @__PURE__ */ jsx(Plus, { size: 16 }),
        " Zelf iets toevoegen"
      ] })
    ] });
  }
  const nogTeHalen = list.filter((i) => !i.checked).length;
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, marginBottom: 14 }, children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("div", { style: { ...TYPE.scherm, color: C.ink }, children: "Boodschappen" }),
        /* @__PURE__ */ jsx("div", { style: { ...TYPE.label, color: C.inkSoft, marginTop: 6 }, children: nogTeHalen === 0 ? `Alles afgevinkt \xB7 ${list.length} ${list.length === 1 ? "product" : "producten"}` : heeftStreep ? `Nog ${nogTeHalen} \xB7 ${voorNu} voor deze ronde` : `Nog ${nogTeHalen} van ${list.length}` })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 7, flexShrink: 0, paddingTop: 4 }, children: [
        /* @__PURE__ */ jsx("button", { "aria-label": "Delen", onClick: shareList, title: "Lijst delen / kopi\xEBren", style: { width: 38, height: 38, background: C.ceramic, border: "none", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx(Share2, { size: 16, color: C.inkSoft }) }),
        /* @__PURE__ */ jsx("button", { "aria-label": "Downloaden", onClick: downloadList, title: "Downloaden als afvinklijst", style: { width: 38, height: 38, background: C.ceramic, border: "none", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx(Download, { size: 16, color: C.inkSoft }) })
      ] })
    ] }),
    shareMsg && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: -8, marginBottom: 10 }, children: shareMsg }),
    heeftStreep && kanWachten > 0 && /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setAlleenNu((v) => !v),
        "aria-pressed": alleenNu,
        style: {
          display: "flex",
          alignItems: "center",
          gap: 7,
          width: "100%",
          minHeight: 40,
          marginBottom: 12,
          padding: "8px 12px",
          borderRadius: 12,
          cursor: "pointer",
          fontFamily: FONT_BODY,
          fontSize: 12.5,
          fontWeight: 600,
          textAlign: "left",
          background: alleenNu ? C.ceramic : "transparent",
          border: `1px solid ${alleenNu ? C.blue : C.ceramicDark}`,
          color: alleenNu ? C.blue : C.inkSoft
        },
        children: [
          /* @__PURE__ */ jsx(Clock, { size: 14, color: alleenNu ? C.blue : C.inkSoft }),
          alleenNu ? `Alleen deze ronde \xB7 ${kanWachten} verborgen` : `${kanWachten} ${kanWachten === 1 ? "product kan" : "producten kunnen"} wachten tot ${DAG_LANG[rondes.daarna.getDay()]}`
        ]
      }
    ),
    orderedCatsForDisplay.map((cat) => {
      const items = byCategory[cat];
      if (!items || !items.length) return null;
      const isDone = items.every((i) => i.checked);
      const moetNagekeken = items.some((i) => i.bookedReview);
      if (isDone && !moetNagekeken && !openKlaarCats.includes(cat)) {
        return /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setOpenKlaarCats((v) => [...v, cat]),
            style: {
              marginBottom: 8,
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 2px",
              opacity: 0.7,
              background: "none",
              border: "none",
              cursor: "pointer",
              width: "100%",
              textAlign: "left",
              fontFamily: FONT_BODY,
              minHeight: 40
            },
            children: [
              /* @__PURE__ */ jsx(CheckCircle2, { size: 13, color: C.sage }),
              /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 0.5, color: C.sage, textTransform: "uppercase" }, children: [
                cat,
                " \u2014 klaar (",
                items.length,
                ")"
              ] }),
              /* @__PURE__ */ jsx("span", { style: { fontSize: 11, color: C.inkSoft }, children: "\xB7 tik om bij te stellen" })
            ]
          },
          cat
        );
      }
      return /* @__PURE__ */ jsxs("div", { style: { marginBottom: 14 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 0.5, color: C.blueSoft, marginBottom: 6, textTransform: "uppercase" }, children: cat }),
        /* @__PURE__ */ jsx("div", { style: { background: C.cardBg, borderRadius: 12, border: `1px solid ${C.ceramicDark}` }, children: items.map((item, idx) => {
          const regel = streep.get(item.id);
          return /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderBottom: idx < items.length - 1 ? `1px solid ${C.ceramic}` : "none" }, children: [
            /* @__PURE__ */ jsx("button", { onClick: () => onToggle(item.id), style: {
              width: 20,
              height: 20,
              borderRadius: 4,
              border: `1.5px solid ${item.checked ? C.sage : C.inkSoft}`,
              background: item.checked ? C.sage : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0
            }, children: item.checked && /* @__PURE__ */ jsx(Check, { size: 13, color: leesbareInkt(C.sage) }) }),
            /* @__PURE__ */ jsxs("div", { style: { flex: 1, minWidth: 0, opacity: item.checked ? 0.75 : 1 }, children: [
              /* @__PURE__ */ jsxs("div", { style: { fontSize: 14, color: C.ink, textDecoration: item.checked ? "line-through" : "none" }, children: [
                item.name,
                (item.containers || []).length > 0 && /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, fontSize: 11, color: C.blueSoft, marginLeft: 6 }, children: [
                  "bakje ",
                  bakjesTekst(item.containers)
                ] })
              ] }),
              heeftStreep && regel && regel.reden && !item.checked && /* @__PURE__ */ jsx("div", { style: { marginTop: 3 }, children: /* @__PURE__ */ jsxs(
                "button",
                {
                  type: "button",
                  disabled: !regel.invId || !onKiesRonde,
                  onClick: () => onKiesRonde(regel.invId, item.name, regel.keuze),
                  title: regel.invId ? "Zelf bepalen in welke ronde dit hoort" : void 0,
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    // 32 en niet 24: dit is een knop die je met een duim
                    // raakt terwijl je met een karretje loopt. De app
                    // houdt elders 44 aan; dat kan hier niet zonder de
                    // regel op te blazen, dus dit is een afweging en geen
                    // vergissing. Het is de enige knop in de app die
                    // eronder blijft.
                    fontSize: 10.5,
                    borderRadius: 20,
                    padding: "6px 10px",
                    minHeight: 32,
                    fontFamily: FONT_BODY,
                    border: "none",
                    cursor: regel.invId && onKiesRonde ? "pointer" : "default",
                    background: regel.nu ? C.warnBg : C.ceramic,
                    color: regel.nu ? C.brick : C.inkSoft
                  },
                  children: [
                    regel.nu && /* @__PURE__ */ jsx("span", { "aria-hidden": "true", style: {
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      background: C.brick,
                      flexShrink: 0
                    } }),
                    regel.reden
                  ]
                }
              ) }),
              !item.checked && aanbiedingen && (aanbiedingen[item.name] || []).length > 0 && (() => {
                const a = [...aanbiedingen[item.name]].sort((x, y) => x.prijs - y.prijs)[0];
                const tot = a.tot ? new Date(a.tot) : null;
                return /* @__PURE__ */ jsxs(
                  "a",
                  {
                    href: a.url || "https://www.prijsprofeet.nl",
                    target: "_blank",
                    rel: "noopener noreferrer",
                    style: { display: "inline-flex", alignItems: "center", gap: 5, marginTop: 4, fontSize: 11.5, color: C.sage, textDecoration: "none", lineHeight: 1.35, minHeight: 28 },
                    children: [
                      /* @__PURE__ */ jsx(Tag, { size: 12 }),
                      /* @__PURE__ */ jsxs("span", { children: [
                        /* @__PURE__ */ jsx("strong", { children: WINKEL_NAAM[a.winkel] || a.winkel }),
                        " ",
                        "\u20AC",
                        a.prijs.toFixed(2).replace(".", ","),
                        a.van && a.van > a.prijs ? /* @__PURE__ */ jsxs("span", { style: { textDecoration: "line-through", color: C.inkSoft, marginLeft: 4 }, children: [
                          "\u20AC",
                          a.van.toFixed(2).replace(".", ",")
                        ] }) : null,
                        /* @__PURE__ */ jsxs("span", { style: { color: C.inkSoft }, children: [
                          " \xB7 ",
                          a.naam,
                          tot ? ` \xB7 t/m ${DAG_KORT[tot.getDay()]} ${tot.getDate()} ${MAAND_KORT[tot.getMonth()]}` : ""
                        ] })
                      ] })
                    ]
                  }
                );
              })(),
              item.checked ? /* @__PURE__ */ jsx(
                GeboekteRegel,
                {
                  item,
                  inventory,
                  open: maatOpenId === item.id,
                  onOpen: () => setMaatOpenId(maatOpenId === item.id ? null : item.id),
                  onKies: (hoeveelheid, eenheid) => {
                    onHerzie(item, hoeveelheid, eenheid);
                    setMaatOpenId(null);
                  }
                }
              ) : /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 4, marginTop: 2 }, children: [
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    "aria-label": `Minder ${item.name}`,
                    onClick: () => onChangeAmount(item.id, -1),
                    style: stepKnop,
                    children: /* @__PURE__ */ jsx("span", { style: stepVlak, children: /* @__PURE__ */ jsx(Minus, { size: 13, color: C.inkSoft }) })
                  }
                ),
                editAmountId === item.id ? /* @__PURE__ */ jsx(
                  "input",
                  {
                    autoComplete: "off",
                    type: "number",
                    inputMode: "decimal",
                    autoFocus: true,
                    value: editAmountValue,
                    onChange: (e) => setEditAmountValue(e.target.value),
                    onBlur: () => {
                      onSetAmount(item.id, editAmountValue);
                      setEditAmountId(null);
                    },
                    onKeyDown: (e) => {
                      if (e.key === "Enter") e.currentTarget.blur();
                    },
                    style: {
                      width: 58,
                      padding: "2px 6px",
                      borderRadius: 10,
                      border: `1.5px solid ${C.mustard}`,
                      fontFamily: FONT_MONO,
                      fontSize: 12,
                      background: C.cardBg,
                      color: C.ink
                    }
                  }
                ) : /* @__PURE__ */ jsxs(
                  "button",
                  {
                    onClick: () => {
                      setEditAmountId(item.id);
                      setEditAmountValue(String(item.amount));
                    },
                    title: "Aantal aanpassen",
                    style: {
                      background: "none",
                      border: "none",
                      padding: "2px 4px",
                      cursor: "pointer",
                      fontFamily: FONT_MONO,
                      fontSize: 12,
                      color: C.inkSoft,
                      borderBottom: `1px dashed ${C.ceramicDark}`
                    },
                    children: [
                      item.amount,
                      " ",
                      item.unit
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(
                  "button",
                  {
                    "aria-label": `Meer ${item.name}`,
                    onClick: () => onChangeAmount(item.id, 1),
                    style: stepKnop,
                    children: /* @__PURE__ */ jsx("span", { style: stepVlak, children: /* @__PURE__ */ jsx(Plus, { size: 13, color: C.inkSoft }) })
                  }
                )
              ] })
            ] }),
            item.checked && item.bookedReview && /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => setNakijkId(item.id),
                "aria-label": `${item.name} nakijken`,
                style: { background: "none", border: "none", padding: 0, cursor: "pointer", minHeight: 32 },
                children: /* @__PURE__ */ jsx(Pill, { tone: "warn", children: "nakijken \u203A" })
              }
            ),
            !item.checked && item.auto && /* @__PURE__ */ jsx(Pill, { tone: "auto", children: "via voorraad" }),
            /* @__PURE__ */ jsx(
              "button",
              {
                "aria-label": `${item.name} van de lijst halen`,
                onClick: () => item.checked && item.bookedItemId ? setWegVraagId(item.id) : onRemove(item.id),
                style: { background: "none", border: "none", cursor: "pointer", minWidth: 32, minHeight: 32 },
                children: /* @__PURE__ */ jsx(X, { size: 15, color: C.inkSoft })
              }
            )
          ] }, item.id);
        }) })
      ] }, cat);
    }),
    adding ? /* @__PURE__ */ jsx(ManualAddForm, { ...{ newName, setNewName, newAmount, setNewAmount, newUnit, setNewUnit, newCategory, setNewCategory, onCategoryTouched: () => setCategoryTouched(true), submitManual, onCancel: () => setAdding(false) } }) : /* @__PURE__ */ jsxs(GhostButton, { onClick: () => setAdding(true), children: [
      /* @__PURE__ */ jsx(Plus, { size: 14 }),
      " Zelf iets toevoegen"
    ] }),
    aanbiedingen && Object.keys(aanbiedingen).length > 0 && /* @__PURE__ */ jsxs("div", { style: { fontSize: 11, color: C.inkSoft, textAlign: "center", margin: "14px 0 4px" }, children: [
      "Aanbiedingen via ",
      /* @__PURE__ */ jsx("a", { href: "https://www.prijsprofeet.nl", target: "_blank", rel: "noopener noreferrer", style: { color: C.blue }, children: "PrijsProfeet" }),
      ". Indicatief; check de winkel."
    ] }),
    wegVraagRegel && /* @__PURE__ */ jsxs(Modal, { title: `${wegVraagRegel.name} van de lijst`, onClose: () => setWegVraagId(null), children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.ink, marginTop: 0, lineHeight: 1.5 }, children: wegVraagRegel.bookedAmount != null ? /* @__PURE__ */ jsxs(Fragment, { children: [
        "Bij het afvinken is ",
        /* @__PURE__ */ jsxs("strong", { children: [
          wegVraagRegel.bookedAmount,
          " ",
          wegVraagRegel.bookedUnit
        ] }),
        " in je voorraad gezet. Wat wil je?"
      ] }) : /* @__PURE__ */ jsx(Fragment, { children: "Deze regel is afgevinkt. Wat wil je?" }) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexDirection: "column", gap: 8 }, children: [
        /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: () => {
          onRemove(wegVraagRegel.id, "lijst");
          setWegVraagId(null);
        }, children: [
          /* @__PURE__ */ jsx(Check, { size: 16 }),
          " Gekocht \u2014 alleen van de lijst"
        ] }),
        /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => {
          onRemove(wegVraagRegel.id, "nietGekocht");
          setWegVraagId(null);
        }, children: "Toch niet gekocht \u2014 voorraad terug" }),
        /* @__PURE__ */ jsx(GhostButton, { full: true, onClick: () => setWegVraagId(null), children: "Annuleren" })
      ] })
    ] }),
    nakijkRegel && /* @__PURE__ */ jsx(
      NakijkModal,
      {
        regel: nakijkRegel,
        inventory,
        onKlopt: onKeurGoed,
        onVerplaats,
        onBoekIn,
        onHerzie,
        onClose: () => setNakijkId(null)
      }
    ),
    checkedCount > 0 && /* @__PURE__ */ jsxs("div", { style: { marginTop: 14 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", full: true, onClick: onProcess, children: [
        /* @__PURE__ */ jsx(Check, { size: 16 }),
        " Klaar met winkelen \u2014 ",
        checkedCount,
        " van de lijst halen"
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, marginTop: 6, marginBottom: 0 }, children: "Je voorraad is al bijgewerkt bij het afvinken. Dit ruimt alleen de lijst op." })
    ] })
  ] });
}
function ImportModal({ importing, error, onCancel, onImportText, onImportUrl, onImportPhoto }) {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const cameraInputRef = React.useRef(null);
  const galleryInputRef = React.useRef(null);
  const canSubmit = mode === "text" ? text.trim().length > 20 : mode === "url" ? url.trim().startsWith("http") : !!photoFile;
  const handleSubmit = () => {
    if (!canSubmit || importing) return;
    if (mode === "text") onImportText(text);
    else if (mode === "url") onImportUrl(url.trim());
    else onImportPhoto(photoFile);
  };
  const handlePhotoSelected = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };
  return /* @__PURE__ */ jsxs(Modal, { title: "Recept importeren", onClose: onCancel, wide: true, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Plak een receptlink, plak tekst, of maak/upload een foto \u2014 Pollepel zet het om naar het juiste format. Je krijgt het resultaat daarna te zien om te controleren voordat het wordt opgeslagen." }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setMode("url"),
          style: {
            flex: 1,
            padding: "8px 6px",
            borderRadius: 12,
            cursor: "pointer",
            border: `1.5px solid ${mode === "url" ? C.blue : C.ceramicDark}`,
            background: mode === "url" ? C.blueBtn : C.cardBg,
            color: mode === "url" ? leesbareInkt(C.blueBtn) : C.ink,
            fontWeight: 600,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5
          },
          children: [
            /* @__PURE__ */ jsx(Link2, { size: 13 }),
            " Link"
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setMode("text"),
          style: {
            flex: 1,
            padding: "8px 6px",
            borderRadius: 12,
            cursor: "pointer",
            border: `1.5px solid ${mode === "text" ? C.blue : C.ceramicDark}`,
            background: mode === "text" ? C.blueBtn : C.cardBg,
            color: mode === "text" ? leesbareInkt(C.blueBtn) : C.ink,
            fontWeight: 600,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5
          },
          children: [
            /* @__PURE__ */ jsx(ClipboardPaste, { size: 13 }),
            " Tekst"
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setMode("photo"),
          style: {
            flex: 1,
            padding: "8px 6px",
            borderRadius: 12,
            cursor: "pointer",
            border: `1.5px solid ${mode === "photo" ? C.blue : C.ceramicDark}`,
            background: mode === "photo" ? C.blueBtn : C.cardBg,
            color: mode === "photo" ? leesbareInkt(C.blueBtn) : C.ink,
            fontWeight: 600,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 5
          },
          children: [
            /* @__PURE__ */ jsx(ImagePlus, { size: 13 }),
            " Foto"
          ]
        }
      )
    ] }),
    mode === "url" && /* @__PURE__ */ jsx(Field, { label: "Link naar het recept", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, placeholder: "https://voorbeeld.nl/recept/spaghetti", value: url, onChange: (e) => setUrl(e.target.value) }) }),
    mode === "text" && /* @__PURE__ */ jsx(Field, { label: "Plak de recepttekst (ingredi\xEBnten + bereiding)", children: /* @__PURE__ */ jsx(
      "textarea",
      {
        style: { ...inputStyle, minHeight: 160, resize: "vertical" },
        placeholder: "Plak hier de volledige recepttekst\u2026",
        value: text,
        onChange: (e) => setText(e.target.value)
      }
    ) }),
    mode === "photo" && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: cameraInputRef, type: "file", accept: "image/*", capture: "environment", onChange: handlePhotoSelected, style: { display: "none" } }),
      /* @__PURE__ */ jsx("input", { autoComplete: "off", ref: galleryInputRef, type: "file", accept: "image/*", onChange: handlePhotoSelected, style: { display: "none" } }),
      photoPreview ? /* @__PURE__ */ jsxs("div", { style: { marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("img", { src: photoPreview, alt: "Recept", style: { width: "100%", maxHeight: 220, objectFit: "contain", borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: C.ceramic } }),
        /* @__PURE__ */ jsx("div", { style: { marginTop: 6 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: () => {
          setPhotoFile(null);
          setPhotoPreview("");
        }, children: [
          /* @__PURE__ */ jsx(X, { size: 13 }),
          " Andere foto kiezen"
        ] }) })
      ] }) : /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { full: true, onClick: () => galleryInputRef.current && galleryInputRef.current.click(), children: [
          /* @__PURE__ */ jsx(ImagePlus, { size: 15 }),
          " Foto kiezen"
        ] }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsxs(GhostButton, { onClick: () => cameraInputRef.current && cameraInputRef.current.click(), children: [
          /* @__PURE__ */ jsx(Camera, { size: 15 }),
          " Direct camera"
        ] }) })
      ] }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: -2 }, children: `Lukt "Direct camera" niet? Maak de foto eerst met je gewone camera-app en kies 'm daarna via "Foto kiezen". Zorg dat de tekst scherp en volledig in beeld is.` })
    ] }),
    mode === "url" && /* @__PURE__ */ jsx("p", { style: { fontSize: 12, color: C.inkSoft, marginTop: -6 }, children: 'Sommige sites blokkeren automatisch ophalen \u2014 lukt het niet, kopieer dan de tekst en gebruik "Tekst".' }),
    error && /* @__PURE__ */ jsxs("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: "8px 10px", fontSize: 13, color: C.brick, marginBottom: 10, display: "flex", gap: 6, alignItems: "flex-start" }, children: [
      /* @__PURE__ */ jsx(AlertTriangle, { size: 14, style: { flexShrink: 0, marginTop: 1 } }),
      /* @__PURE__ */ jsx("span", { children: error })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 6 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", disabled: !canSubmit || importing, onClick: handleSubmit, children: [
        importing ? /* @__PURE__ */ jsx(PollepelLoader, { size: 18, inline: true, delay: 0 }) : /* @__PURE__ */ jsx(Sparkles, { size: 16 }),
        importing ? "Bezig met herkennen\u2026" : "Recept herkennen"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onCancel, children: "Annuleren" })
    ] })
  ] });
}
function AIWeekmenuModal({ generating, progress, error, weekdayStyles, onSetWeekdayStyles, weekdaySoorten, onSetWeekdaySoorten, onCancel, onGenerate }) {
  const [dagenOpen, setDagenOpen] = useState(false);
  const verdeling = weekdayStyles && weekdayStyles.length === 7 ? weekdayStyles : GEVARIEERDE_VERDELING;
  const soorten = weekdaySoorten && weekdaySoorten.length === 7 ? weekdaySoorten : ["alles", "alles", "alles", "alles", "alles", "alles", "alles"];
  const [styleId, setStyleId] = useState("gevarieerd");
  const [scope, setScope] = useState("empty");
  return /* @__PURE__ */ jsxs(Modal, { title: "AI: genereer weekmenu", onClose: onCancel, wide: true, children: [
    /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Pollepel bedenkt per dag een avondgerecht. Hij zorgt voor afwisseling, houdt rekening met wat jullie niet lusten, en past de stijl aan per dag van de week." }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "4px 0 8px" }, children: "Stijl" }),
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setStyleId("gevarieerd"),
        style: {
          display: "flex",
          alignItems: "center",
          gap: 11,
          width: "100%",
          textAlign: "left",
          padding: "12px 13px",
          borderRadius: 12,
          cursor: "pointer",
          marginBottom: 8,
          border: `1.5px solid ${styleId === "gevarieerd" ? C.blue : C.borderTint}`,
          background: styleId === "gevarieerd" ? C.blue : C.cardBg,
          color: styleId === "gevarieerd" ? "#fff" : C.ink,
          fontFamily: FONT_BODY
        },
        children: [
          /* @__PURE__ */ jsx("span", { style: { fontSize: 20, flexShrink: 0 }, children: "\u{1F3B2}" }),
          /* @__PURE__ */ jsxs("span", { children: [
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 13.5, fontWeight: 600 }, children: "Gevarieerd" }),
            /* @__PURE__ */ jsx("span", { style: { display: "block", fontSize: 11.5, opacity: styleId === "gevarieerd" ? 0.9 : 0.75 }, children: "Elke dag een andere stijl: snel doordeweeks, uitgebreider in het weekend" })
          ] })
        ]
      }
    ),
    styleId === "gevarieerd" && /* @__PURE__ */ jsxs("div", { style: { marginBottom: 12 }, children: [
      /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => setDagenOpen((v) => !v),
          style: {
            display: "flex",
            alignItems: "center",
            gap: 5,
            background: "none",
            border: "none",
            color: C.blue,
            fontSize: 12.5,
            cursor: "pointer",
            fontFamily: FONT_BODY,
            padding: "6px 0",
            minHeight: 34
          },
          children: [
            dagenOpen ? /* @__PURE__ */ jsx(ChevronUp, { size: 14 }) : /* @__PURE__ */ jsx(ChevronDown, { size: 14 }),
            "Welke stijl op welke dag?"
          ]
        }
      ),
      dagenOpen && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 10, marginTop: 4 }, children: [
        [1, 2, 3, 4, 5, 6, 0].map((wd) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }, children: [
          /* @__PURE__ */ jsx("span", { style: { width: 62, fontSize: 12, color: C.ink, flexShrink: 0 }, children: DAG_LANG[wd].charAt(0).toUpperCase() + DAG_LANG[wd].slice(1) }),
          /* @__PURE__ */ jsx(
            "select",
            {
              style: { ...inputStyle, fontSize: 12.5, padding: "7px 9px", flex: 1 },
              value: verdeling[wd],
              onChange: (e) => {
                const nieuwe = [...verdeling];
                nieuwe[wd] = e.target.value;
                onSetWeekdayStyles(nieuwe);
              },
              children: MEAL_STYLES.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.icon,
                " ",
                s.label
              ] }, s.id))
            }
          ),
          /* @__PURE__ */ jsx(
            "select",
            {
              style: { ...inputStyle, fontSize: 12.5, padding: "7px 9px", flex: 1 },
              value: soorten[wd],
              onChange: (e) => {
                const nieuwe = [...soorten];
                nieuwe[wd] = e.target.value;
                onSetWeekdaySoorten(nieuwe);
              },
              children: SOORTEN.map((s) => /* @__PURE__ */ jsxs("option", { value: s.id, children: [
                s.icon,
                " ",
                s.label
              ] }, s.id))
            }
          )
        ] }, wd)),
        /* @__PURE__ */ jsx("p", { style: { fontSize: 11, color: C.inkSoft, margin: "6px 0 0", lineHeight: 1.45 }, children: "Dit wordt onthouden voor je huishouden." })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }, children: MEAL_STYLES.map((s) => /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => setStyleId(s.id),
        style: {
          textAlign: "left",
          padding: "10px 10px",
          borderRadius: 12,
          cursor: "pointer",
          border: `1.5px solid ${styleId === s.id ? C.blue : C.borderTint}`,
          background: styleId === s.id ? C.blue : C.cardBg,
          color: styleId === s.id ? "#fff" : C.ink
        },
        children: [
          /* @__PURE__ */ jsx("div", { style: { fontSize: 18, marginBottom: 4 }, children: s.icon }),
          /* @__PURE__ */ jsx("div", { style: { fontSize: 13, fontWeight: 600 }, children: s.label })
        ]
      },
      s.id
    )) }),
    /* @__PURE__ */ jsx("div", { style: { fontSize: 12, fontWeight: 600, color: C.inkSoft, margin: "0 0 8px" }, children: "Welke dagen?" }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginBottom: 16 }, children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setScope("empty"),
          style: {
            flex: 1,
            padding: "9px 8px",
            borderRadius: 12,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            border: `1.5px solid ${scope === "empty" ? C.blue : C.borderTint}`,
            background: scope === "empty" ? C.blue : C.cardBg,
            color: scope === "empty" ? "#fff" : C.ink
          },
          children: "Alleen lege dagen"
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => setScope("all"),
          style: {
            flex: 1,
            padding: "9px 8px",
            borderRadius: 12,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            border: `1.5px solid ${scope === "all" ? C.blue : C.borderTint}`,
            background: scope === "all" ? C.blue : C.cardBg,
            color: scope === "all" ? "#fff" : C.ink
          },
          children: "Hele week (overschrijven)"
        }
      )
    ] }),
    generating && /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 8, background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 12, marginBottom: 12 }, children: [
      /* @__PURE__ */ jsx(PollepelLoader, { size: 20, inline: true, delay: 0 }),
      /* @__PURE__ */ jsx("span", { style: { fontSize: 13, color: C.ink }, children: progress || "Bezig\u2026" })
    ] }),
    error && !generating && /* @__PURE__ */ jsxs("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: "8px 10px", fontSize: 13, color: C.brick, marginBottom: 10, display: "flex", gap: 6, alignItems: "flex-start" }, children: [
      /* @__PURE__ */ jsx(AlertTriangle, { size: 14, style: { flexShrink: 0, marginTop: 1 } }),
      /* @__PURE__ */ jsx("span", { children: error })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { tone: "mustard", disabled: generating, onClick: () => onGenerate({ styleId, scope }), children: [
        generating ? /* @__PURE__ */ jsx(PollepelLoader, { size: 17, inline: true, delay: 0 }) : /* @__PURE__ */ jsx(Wand2, { size: 16 }),
        generating ? "Bezig\u2026" : "Genereer weekmenu"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onCancel, children: generating ? "Sluiten" : "Annuleren" })
    ] })
  ] });
}
function ScanModal({ inventory, onClose, onConsume, onRestock, onCreate }) {
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const detectorRef = React.useRef(null);
  const lastHitRef = React.useRef({ code: "", at: 0 });
  const busyRef = React.useRef(false);
  const [phase, setPhase] = useState("intro");
  const [code, setCode] = useState("");
  const [manualCode, setManualCode] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [decoderKind, setDecoderKind] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [offName, setOffName] = useState("");
  const [amount, setAmount] = useState(1);
  const [doneMsg, setDoneMsg] = useState("");
  const [flash, setFlash] = useState("");
  const [session, setSession] = useState([]);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [newUnit, setNewUnit] = useState("stuks");
  const [newCurrent, setNewCurrent] = useState(1);
  const [newMin, setNewMin] = useState(1);
  const [newMax, setNewMax] = useState(5);
  useEffect(() => {
    if (!categoryTouched && newName.trim().length >= 3) setNewCategory(guessCategory(newName));
  }, [newName, categoryTouched]);
  const matchedItem = code ? inventory.find((i) => i.barcode && i.barcode === code) : null;
  useEffect(() => {
    if (phase !== "scanning") return;
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute("playsinline", "true");
          await videoRef.current.play();
        }
      } catch (e) {
        setCameraError(
          e && e.name === "NotAllowedError" ? "Geen toestemming voor de camera. Sta cameratoegang toe voor deze site en probeer het opnieuw \u2014 of voer de cijfers hieronder handmatig in." : "De camera kon niet worden gestart. Voer de cijfers hieronder handmatig in."
        );
        setPhase("intro");
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [phase]);
  useEffect(() => {
    if (phase !== "scanning" || !detectorRef.current) return;
    let active = true;
    const tick = async () => {
      if (!active) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState >= 2 && !busyRef.current) {
        busyRef.current = true;
        try {
          const vw = video.videoWidth, vh = video.videoHeight;
          if (vw && vh) {
            const cropH = Math.round(vh * 0.4);
            const cropY = Math.round((vh - cropH) / 2);
            const targetW = Math.min(640, vw);
            const scale = targetW / vw;
            canvas.width = targetW;
            canvas.height = Math.round(cropH * scale);
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(video, 0, cropY, vw, cropH, 0, 0, canvas.width, canvas.height);
            const value = await detectorRef.current.detect(canvas);
            if (value && window.barcodeDecoder.checksumOk(value)) handleDetected(value);
          }
        } catch (e) {
        }
        busyRef.current = false;
      }
      if (active) setTimeout(tick, 250);
    };
    tick();
    return () => {
      active = false;
    };
  }, [phase, inventory]);
  const startScanning = async () => {
    setCameraError("");
    setPreparing(true);
    try {
      const d = await window.barcodeDecoder.prepare();
      detectorRef.current = d;
      setDecoderKind(d.kind);
      setPhase("scanning");
    } catch (e) {
      setCameraError("De scanner-module kon niet worden geladen (controleer je internetverbinding). Handmatig invoeren werkt wel.");
    } finally {
      setPreparing(false);
    }
  };
  const lookupProductName = async (c) => {
    setLookupLoading(true);
    setOffName("");
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=product_name,product_name_nl,categories_tags`);
      const data = await res.json();
      const name = data && data.product && (data.product.product_name_nl || data.product.product_name) || "";
      const tags = data && data.product && data.product.categories_tags || [];
      setOffName(name);
      if (name) {
        setNewName(name);
        setNewCategory(categoryFromOffTags(tags) || guessCategory(name));
        setCategoryTouched(true);
      }
    } catch (e) {
      setOffName("");
    } finally {
      setLookupLoading(false);
    }
  };
  const handleDetected = (c) => {
    const now = Date.now();
    if (lastHitRef.current.code === c && now - lastHitRef.current.at < 3e3) return;
    lastHitRef.current = { code: c, at: now };
    const match = inventory.find((i) => i.barcode && i.barcode === c);
    if (match && phase === "scanning") {
      onRestock(match.id, 1);
      setSession((s) => [{ name: match.name, unit: match.unit, qty: 1, at: now }, ...s.filter((x) => x.name !== match.name).slice(0, 5)]);
      setFlash(`${match.name} +1 ${match.unit}`);
      if (navigator.vibrate) navigator.vibrate(40);
      setTimeout(() => setFlash(""), 1600);
      return;
    }
    setCode(c);
    setAmount(1);
    setPhase("found");
    if (!match) lookupProductName(c);
  };
  const backToScan = () => {
    setCode("");
    setOffName("");
    setNewName("");
    setDoneMsg("");
    lastHitRef.current = { code: "", at: Date.now() };
    setPhase(detectorRef.current ? "scanning" : "intro");
  };
  const stepper = (value, setValue, unitLabel) => /* @__PURE__ */ jsxs("div", { style: { display: "flex", alignItems: "center", gap: 10, justifyContent: "center", margin: "10px 0" }, children: [
    /* @__PURE__ */ jsx("button", { onClick: () => setValue(Math.max(0, round2(value - 1))), style: { width: 38, height: 38, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" }, children: /* @__PURE__ */ jsx(Minus, { size: 16 }) }),
    /* @__PURE__ */ jsxs("div", { style: { minWidth: 70, textAlign: "center", fontFamily: FONT_MONO, fontSize: 16 }, children: [
      value,
      " ",
      unitLabel
    ] }),
    /* @__PURE__ */ jsx("button", { onClick: () => setValue(round2(value + 1)), style: { width: 38, height: 38, borderRadius: 12, border: `1px solid ${C.ceramicDark}`, background: C.cardBg, cursor: "pointer" }, children: /* @__PURE__ */ jsx(Plus, { size: 16 }) })
  ] });
  return /* @__PURE__ */ jsxs(Modal, { title: "Barcode scannen", onClose, children: [
    /* @__PURE__ */ jsx("canvas", { ref: canvasRef, style: { display: "none" } }),
    phase === "scanning" && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("div", { style: { position: "relative", borderRadius: 12, overflow: "hidden", background: "#000", aspectRatio: "3/4" }, children: [
        /* @__PURE__ */ jsx("video", { ref: videoRef, muted: true, playsInline: true, style: { width: "100%", height: "100%", objectFit: "cover" } }),
        /* @__PURE__ */ jsx("div", { style: { position: "absolute", inset: "30% 8%", border: `2px solid ${C.mustard}`, borderRadius: 12, boxShadow: "0 0 0 999px rgba(0,0,0,0.28)" } }),
        flash && /* @__PURE__ */ jsxs("div", { style: { position: "absolute", left: 0, right: 0, bottom: 0, background: C.sage, color: leesbareInkt(C.sage), padding: "10px 12px", fontSize: 14, fontWeight: 600, textAlign: "center" }, children: [
          /* @__PURE__ */ jsx(CheckCircle2, { size: 16, style: { verticalAlign: -3, marginRight: 6 } }),
          flash
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.inkSoft, textAlign: "center", margin: "10px 0 6px" }, children: [
        /* @__PURE__ */ jsx(ScanLine, { size: 14, style: { verticalAlign: -2, marginRight: 4 } }),
        "Houd de streepjescode in het kader. Bekende producten worden meteen bijgeboekt \u2014 scan er gerust meerdere achter elkaar."
      ] }),
      session.length > 0 && /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 10, marginBottom: 10 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontSize: 12, color: C.inkSoft, marginBottom: 4 }, children: "Deze sessie bijgeboekt:" }),
        session.map((s, i) => /* @__PURE__ */ jsxs("div", { style: { fontSize: 13, padding: "2px 0" }, children: [
          /* @__PURE__ */ jsx(CheckCircle2, { size: 12, color: C.sage, style: { verticalAlign: -1, marginRight: 5 } }),
          s.name,
          " ",
          /* @__PURE__ */ jsxs("span", { style: { fontFamily: FONT_MONO, color: C.inkSoft }, children: [
            "+",
            s.qty,
            " ",
            s.unit
          ] })
        ] }, i))
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsx(GhostButton, { onClick: () => setPhase("intro"), children: "Handmatig invoeren" }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Klaar" })
      ] })
    ] }),
    phase === "intro" && /* @__PURE__ */ jsxs("div", { children: [
      cameraError && /* @__PURE__ */ jsx("div", { style: { background: C.warnBg, border: `1px solid ${C.brick}`, borderRadius: 12, padding: "8px 10px", fontSize: 13, color: C.brick, marginBottom: 10 }, children: cameraError }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { onClick: startScanning, disabled: preparing, children: [
        /* @__PURE__ */ jsx(Camera, { size: 16 }),
        " ",
        preparing ? "Scanner laden\u2026" : "Camera starten"
      ] }) }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.inkSoft, marginTop: 0 }, children: "Of voer de cijfers onder de streepjescode in:" }),
      /* @__PURE__ */ jsx(Field, { label: "Barcode", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: manualCode, onChange: (e) => setManualCode(e.target.value), placeholder: "Bijv. 8710400123456", inputMode: "numeric" }) }),
      /* @__PURE__ */ jsxs(PrimaryButton, { disabled: !manualCode.trim(), onClick: () => {
        setPhase("intro");
        handleDetected(manualCode.trim());
      }, children: [
        /* @__PURE__ */ jsx(Search, { size: 16 }),
        " Opzoeken"
      ] })
    ] }),
    phase === "found" && matchedItem && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("p", { style: { fontSize: 13, color: C.ink, marginTop: 0 }, children: "Herkend als bestaand voorraaditem:" }),
      /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 12, marginBottom: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { fontWeight: 600, fontSize: 15 }, children: matchedItem.name }),
        /* @__PURE__ */ jsxs("div", { style: { fontFamily: FONT_MONO, fontSize: 12, color: C.inkSoft }, children: [
          "Huidige voorraad: ",
          matchedItem.current,
          " ",
          matchedItem.unit
        ] })
      ] }),
      stepper(amount, setAmount, matchedItem.unit),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8, marginBottom: 8 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "sage", onClick: () => {
        onRestock(matchedItem.id, amount);
        setDoneMsg(`${amount} ${matchedItem.unit} ${matchedItem.name} toegevoegd aan voorraad.`);
        setPhase("done");
      }, children: [
        /* @__PURE__ */ jsx(ArrowUpCircle, { size: 16 }),
        " Voorraad aanvullen"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { display: "flex", gap: 8 }, children: /* @__PURE__ */ jsxs(PrimaryButton, { tone: "brick", onClick: () => {
        onConsume(matchedItem.id, amount);
        setDoneMsg(`${amount} ${matchedItem.unit} ${matchedItem.name} afgeboekt van voorraad.`);
        setPhase("done");
      }, children: [
        /* @__PURE__ */ jsx(ArrowDownCircle, { size: 16 }),
        " Afboeken (buiten gerecht om)"
      ] }) }),
      /* @__PURE__ */ jsx("div", { style: { marginTop: 12 }, children: /* @__PURE__ */ jsx(GhostButton, { onClick: backToScan, children: "Verder scannen" }) })
    ] }),
    phase === "found" && !matchedItem && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsxs("p", { style: { fontSize: 13, color: C.ink, marginTop: 0 }, children: [
        "Onbekende barcode (",
        code,
        "). ",
        lookupLoading ? "Productnaam opzoeken\u2026" : offName ? "Gevonden via Open Food Facts:" : "Niet gevonden \u2014 vul zelf de gegevens in:"
      ] }),
      /* @__PURE__ */ jsx(Field, { label: "Naam", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", style: inputStyle, value: newName, onChange: (e) => setNewName(e.target.value), placeholder: lookupLoading ? "Bezig met zoeken\u2026" : "Productnaam" }) }),
      /* @__PURE__ */ jsx(
        VoorraadSuggesties,
        {
          tekst: newName,
          inventory,
          onKies: (item) => {
            setNewName(item.name);
            setNewUnit(item.unit);
            setNewCategory(normalizeCategory(item.category) || guessCategory(item.name));
            setCategoryTouched(true);
          },
          titel: "Heb je dit al? Tikken neemt de naam over \u2014 de barcode komt erbij"
        }
      ),
      /* @__PURE__ */ jsx(Field, { label: "Categorie", children: /* @__PURE__ */ jsx("select", { style: inputStyle, value: newCategory, onChange: (e) => {
        setNewCategory(e.target.value);
        setCategoryTouched(true);
      }, children: CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: c }, c)) }) }),
      /* @__PURE__ */ jsx(Field, { label: "Eenheid", children: /* @__PURE__ */ jsx("select", { style: inputStyle, value: newUnit, onChange: (e) => setNewUnit(e.target.value), children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u)) }) }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Huidige voorraad", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: newCurrent, onChange: (e) => setNewCurrent(e.target.value) }) }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Minimum", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: newMin, onChange: (e) => setNewMin(e.target.value) }) }) }),
        /* @__PURE__ */ jsx("div", { style: { flex: 1 }, children: /* @__PURE__ */ jsx(Field, { label: "Maximum", children: /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: inputStyle, value: newMax, onChange: (e) => setNewMax(e.target.value) }) }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, marginTop: 8 }, children: [
        /* @__PURE__ */ jsxs(
          PrimaryButton,
          {
            disabled: !newName.trim(),
            onClick: () => {
              onCreate({ name: newName.trim(), category: newCategory, unit: newUnit, current: Number(newCurrent) || 0, min: Number(newMin) || 0, max: Number(newMax) || 1, barcode: code });
              setDoneMsg(`${newName.trim()} toegevoegd aan de voorraad en gekoppeld aan deze barcode.`);
              setPhase("done");
            },
            children: [
              /* @__PURE__ */ jsx(Plus, { size: 16 }),
              " Toevoegen aan voorraad"
            ]
          }
        ),
        /* @__PURE__ */ jsx(GhostButton, { onClick: backToScan, children: "Annuleren" })
      ] })
    ] }),
    phase === "done" && /* @__PURE__ */ jsxs("div", { style: { textAlign: "center", padding: "16px 6px" }, children: [
      /* @__PURE__ */ jsx(CheckCircle2, { size: 32, color: C.sage, style: { marginBottom: 8 } }),
      /* @__PURE__ */ jsx("p", { style: { fontSize: 14, color: C.ink }, children: doneMsg }),
      /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }, children: [
        /* @__PURE__ */ jsxs(PrimaryButton, { onClick: backToScan, children: [
          /* @__PURE__ */ jsx(ScanLine, { size: 16 }),
          " Verder scannen"
        ] }),
        /* @__PURE__ */ jsx(GhostButton, { onClick: onClose, children: "Klaar" })
      ] })
    ] })
  ] });
}
function GeboekteRegel({ item, inventory, open, onOpen, onKies }) {
  const [eigenWaarde, setEigenWaarde] = useState("");
  const [zelfInvullen, setZelfInvullen] = useState(false);
  const doel = item.bookedItemId ? (inventory || []).find((i) => i.id === item.bookedItemId) : null;
  const eenheid = item.bookedUnit || doel && doel.unit || item.unit;
  const bedrag = item.bookedAmount;
  if (bedrag == null) {
    return /* @__PURE__ */ jsxs("div", { style: { fontSize: 11.5, color: C.brick, marginTop: 2 }, children: [
      "Afgevinkt, maar niet bijgeschreven: ",
      item.unit,
      " is niet om te rekenen naar ",
      doel ? doel.unit : "de voorraad",
      "."
    ] });
  }
  const maten = maatSuggesties(bedrag, eenheid, doel ? doel.packSizes : []);
  return /* @__PURE__ */ jsxs("div", { style: { marginTop: 2 }, children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: onOpen,
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          padding: "2px 0",
          cursor: "pointer",
          fontFamily: FONT_MONO,
          fontSize: 12,
          color: C.sage,
          borderBottom: `1px dashed ${C.sage}`
        },
        children: [
          "+ ",
          bedrag,
          " ",
          eenheid,
          doel && doel.name !== item.name ? ` bij ${doel.name}` : "",
          item.bookedBy ? ` \xB7 ${item.bookedBy}` : ""
        ]
      }
    ),
    open && /* @__PURE__ */ jsxs("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 7, marginBottom: 2 }, children: [
      maten.map((m, i) => /* @__PURE__ */ jsxs(
        "button",
        {
          onClick: () => onKies(m, eenheid),
          style: {
            padding: "6px 11px",
            minHeight: 36,
            borderRadius: 20,
            cursor: "pointer",
            fontFamily: FONT_MONO,
            fontSize: 12.5,
            background: i === 0 ? C.sage : C.cardBg,
            color: i === 0 ? "#fff" : C.ink,
            border: `1.5px solid ${i === 0 ? C.sage : C.borderTint}`
          },
          children: [
            m,
            " ",
            eenheid
          ]
        },
        m
      )),
      zelfInvullen ? /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          type: "number",
          inputMode: "decimal",
          autoFocus: true,
          value: eigenWaarde,
          onChange: (e) => setEigenWaarde(e.target.value),
          onBlur: () => {
            const w = Number(String(eigenWaarde).replace(",", "."));
            if (w > 0) onKies(round2(w), eenheid);
            setZelfInvullen(false);
            setEigenWaarde("");
          },
          onKeyDown: (e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          },
          style: { width: 82, padding: "6px 9px", minHeight: 36, borderRadius: 20, border: `1.5px solid ${C.mustard}`, fontFamily: FONT_MONO, fontSize: 12.5, background: C.cardBg, color: C.ink }
        }
      ) : /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => {
            setZelfInvullen(true);
            setEigenWaarde(String(bedrag));
          },
          style: { padding: "6px 11px", minHeight: 36, borderRadius: 20, cursor: "pointer", fontFamily: FONT_BODY, fontSize: 12.5, background: C.cardBg, color: C.inkSoft, border: `1.5px dashed ${C.borderTint}` },
          children: "zelf invullen"
        }
      )
    ] })
  ] });
}
function ManualAddForm({ newName, setNewName, newAmount, setNewAmount, newUnit, setNewUnit, newCategory, setNewCategory, onCategoryTouched, submitManual, onCancel, inventory = [] }) {
  const [toonSuggesties, setToonSuggesties] = useState(false);
  const kiesUitVoorraad = (item) => {
    setNewName(item.name);
    setNewUnit(item.unit);
    setNewCategory(normalizeCategory(item.category) || guessCategory(item.name));
    if (onCategoryTouched) onCategoryTouched();
    setToonSuggesties(false);
  };
  return /* @__PURE__ */ jsxs("div", { style: { background: C.cardBg, border: `1px solid ${C.ceramicDark}`, borderRadius: 12, padding: 10, marginTop: 8 }, children: [
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, marginBottom: 6 }, children: [
      /* @__PURE__ */ jsx(
        "input",
        {
          autoComplete: "off",
          style: { ...inputStyle, flex: 1 },
          placeholder: "Naam",
          value: newName,
          onFocus: () => setToonSuggesties(true),
          onBlur: () => setTimeout(() => setToonSuggesties(false), 150),
          onChange: (e) => {
            setNewName(e.target.value);
            setToonSuggesties(true);
          }
        }
      ),
      /* @__PURE__ */ jsx(VoiceInputButton, { onResult: (text) => setNewName(text), title: "Naam inspreken" }),
      /* @__PURE__ */ jsx("input", { autoComplete: "off", type: "number", style: { ...inputStyle, width: 64 }, placeholder: "Aantal", value: newAmount, onChange: (e) => setNewAmount(e.target.value) })
    ] }),
    toonSuggesties && /* @__PURE__ */ jsx(VoorraadSuggesties, { tekst: newName, inventory, onKies: kiesUitVoorraad }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 6, marginBottom: 8 }, children: [
      /* @__PURE__ */ jsx("select", { style: { ...inputStyle, flex: 1 }, value: newUnit, onChange: (e) => setNewUnit(e.target.value), children: UNITS.map((u) => /* @__PURE__ */ jsx("option", { value: u, children: u }, u)) }),
      /* @__PURE__ */ jsx("select", { style: { ...inputStyle, flex: 1 }, value: newCategory, onChange: (e) => {
        setNewCategory(e.target.value);
        if (onCategoryTouched) onCategoryTouched();
      }, children: CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: c }, c)) })
    ] }),
    /* @__PURE__ */ jsxs("div", { style: { display: "flex", gap: 8 }, children: [
      /* @__PURE__ */ jsxs(PrimaryButton, { onClick: submitManual, children: [
        /* @__PURE__ */ jsx(Plus, { size: 14 }),
        " Toevoegen"
      ] }),
      /* @__PURE__ */ jsx(GhostButton, { onClick: onCancel, children: "Annuleren" })
    ] })
  ] });
}
function App(props) {
  return /* @__PURE__ */ jsx(ErrorBoundary, { children: /* @__PURE__ */ jsx(AppInner, { ...props }) });
}
export {
  App as default
};
