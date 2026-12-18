/* 🎉 fetes.js v4 — Décorations automatiques du portail Outils & Méthodes Logistiques.
   ▸ TOUTES LES DATES SONT DANS LE BLOC « DATES » CI-DESSOUS. C'est le seul endroit à modifier.
   ▸ Hors événement : portail neutre (aucun décor, bouton masqué). Saisons supprimées.
   ▸ deco-config.json est OPTIONNEL (créé par la page admin) et prime sur ce fichier.
   Installation : <script src="fetes.js"></script> avant </body> dans index.html.
*/
(() => {
  'use strict';

  /* ══════════════════════════════════════════════════════════════════════════════
     📅  D A T E S   D E S   D É C O R A T I O N S   —   M O D I F I E Z   I C I
     ──────────────────────────────────────────────────────────────────────────────
     Dates fixes   : debut: 'JJ/MM', fin: 'JJ/MM'   (jour/mois, ex. '24/10')
                     • un seul jour → fin identique au debut (ou fin omise)
                     • période à cheval sur 2 ans → ex. debut '01/12', fin '06/01'
                     • la fin est incluse jusqu'à 23 h 59
     Fêtes mobiles : mobile: 'paques' | 'meres' | 'peres' | 'blackfriday'
                     debut/fin = nombre de jours AVANT (-) ou APRÈS (+) la fête
                     ex. paques debut -3 / fin 1 = du samedi avant au lundi de Pâques
                     (ces fêtes sont calculées automatiquement chaque année)
     prio          : en cas de chevauchement, le plus grand nombre gagne
     off: true     : événement désactivé (aucun décor)
     Nouvel événement : ajoutez une ligne, elle reçoit un décor par défaut ;
                     personnalisez-la avec nom, emoji, message, accent (couleur).
     ══════════════════════════════════════════════════════════════════════════════ */
  const DATES = {
    nouvelan:   { debut: '01/01', fin: '05/01', prio: 95 },
    noel:       { debut: '01/12', fin: '31/12', prio: 90 },
    epiphanie:  { debut: '06/01', fin: '06/01', prio: 92 },
    chandeleur: { debut: '02/02', fin: '02/02', prio: 60 },
    valentin:   { debut: '12/02', fin: '14/02', prio: 70 },
    carnaval:   { mobile: 'paques', debut: -50, fin: -47, prio: 70 },
    patrick:    { debut: '16/03', fin: '17/03', prio: 60 },
    poisson:    { debut: '01/04', fin: '01/04', prio: 65 },
    paques:     { mobile: 'paques', debut: -3, fin: 1, prio: 75 },
    muguet:     { debut: '30/04', fin: '01/05', prio: 65 },
    mai8:       { debut: '08/05', fin: '08/05', prio: 55 },
    meres:      { mobile: 'meres', debut: -1, fin: 0, prio: 70 },
    peres:      { mobile: 'peres', debut: -1, fin: 0, prio: 72 },
    musique:    { debut: '21/06', fin: '21/06', prio: 70 },
    juillet:    { debut: '13/07', fin: '14/07', prio: 85 },
    rentree:    { debut: '01/09', fin: '03/09', prio: 50 },
    halloween:  { debut: '24/10', fin: '31/10', prio: 80 },
    armistice:  { debut: '11/11', fin: '11/11', prio: 55 },
    peak:       { mobile: 'blackfriday', debut: 0, fin: 3, prio: 60 },
    // anniversaire: { debut: '12/03', fin: '12/03', prio: 88, nom: 'Anniversaire du service', emoji: '🎂', message: '🎂 Joyeux anniversaire au service Méthodes !', accent: '#f59e0b' },
  };
  /* ══════════════════ Fin du bloc à modifier — le reste est la mécanique ══════════════════ */

  const CONFIG = {
    maxParticules: 60, refreshMinutes: 30,
    storageKey: 'deco_mode', configFile: 'deco-config.json'
  };

  // ---------------- Calcul des fêtes mobiles ----------------
  const addDays = (dt, n) => { const t = new Date(dt); t.setDate(t.getDate() + n); return t; };
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
          f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
          h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
          l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
          mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, mois - 1, jour);
  }
  const nthDow = (y, m, dow, n) =>
    new Date(y, m, 1 + ((dow - new Date(y, m, 1).getDay() + 7) % 7) + 7 * (n - 1));
  function lastDow(y, m, dow) {
    const last = new Date(y, m + 1, 0);
    return new Date(y, m, last.getDate() - ((last.getDay() - dow + 7) % 7));
  }
  function mothersDay(y) { // dernier dimanche de mai, sauf Pentecôte → 1er dimanche de juin
    const d = lastDow(y, 4, 0);
    return d.getTime() === addDays(easter(y), 49).getTime() ? nthDow(y, 5, 0, 1) : d;
  }
  const ANCHORS = {
    paques: y => easter(y),
    meres: y => mothersDay(y),
    peres: y => nthDow(y, 5, 0, 3),
    blackfriday: y => addDays(nthDow(y, 10, 4, 4), 1)
  };

  // ---------------- Décor de chaque événement (couleurs, particules, messages) ----------------
  const VISUELS = {
    nouvelan: { nom: 'Nouvel An', emoji: '🎆',
      message: n => `🎆 Bonne année ${n.getFullYear()} !`,
      accent: '#6366f1', degrade: ['#6366f1', '#f59e0b'], fond: '#eef2ff',
      ruban: 'repeating-linear-gradient(45deg,#fbbf24 0 7px,#ffffff 7px 14px)',
      guirlande: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399'], fil: '#334155',
      fx: { kind: 'fireworks', colors: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#f87171'] } },
    noel: { nom: 'Noël', emoji: '🎄', message: '✨ Joyeuses fêtes de fin d’année ✨',
      accent: '#b91c1c', degrade: ['#b91c1c', '#15803d'], fond: '#e9f2fc',
      ruban: 'repeating-linear-gradient(45deg,#dc2626 0 7px,#ffffff 7px 14px)',
      guirlande: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'], fil: '#166534',
      fx: { kind: 'dots', colors: ['#93c5fd', '#a5b4fc', '#bae6fd'], count: 80, speed: 1 } },
    epiphanie: { nom: 'Épiphanie', emoji: '👑', message: '👑 Jour des Rois — qui aura la fève ?',
      accent: '#ca8a04', degrade: ['#ca8a04', '#b45309'], fond: '#fef9c3',
      ruban: 'repeating-linear-gradient(45deg,#facc15 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'emoji', chars: ['👑', '🥞', '✨'], count: 22, speed: .8 } },
    chandeleur: { nom: 'Chandeleur', emoji: '🥞', message: '🥞 Chandeleur — ce soir, crêpes !',
      accent: '#ea580c', fond: '#fff7ed',
      fx: { kind: 'emoji', chars: ['🥞', '✨'], count: 18, speed: .8 } },
    valentin: { nom: 'Saint-Valentin', emoji: '💖', message: '💖 Joyeuse Saint-Valentin !',
      accent: '#db2777', fond: '#fce7f3',
      ruban: 'repeating-linear-gradient(45deg,#ec4899 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'emoji', chars: ['❤️', '💖', '💘', '🌹'], count: 26, speed: .8 } },
    carnaval: { nom: 'Carnaval / Mardi Gras', emoji: '🎭', message: '🎭 C’est carnaval — sortez les masques !',
      accent: '#9333ea', degrade: ['#9333ea', '#16a34a'], fond: '#faf5ff',
      ruban: 'repeating-linear-gradient(45deg,#9333ea 0 6px,#facc15 6px 12px,#16a34a 12px 18px)',
      guirlande: ['#9333ea', '#16a34a', '#facc15'], fil: '#4c1d95',
      fx: { kind: 'confetti', colors: ['#9333ea', '#16a34a', '#facc15', '#ef4444', '#3b82f6'], count: 50, speed: 1 } },
    patrick: { nom: 'Saint-Patrick', emoji: '🍀', message: '🍀 Happy Saint Patrick !',
      accent: '#16a34a', fond: '#ecfdf5',
      fx: { kind: 'emoji', chars: ['🍀', '☘️'], count: 20, speed: .8 } },
    poisson: { nom: 'Poisson d’avril', emoji: '🐟', message: '🐟 1er avril — méfiez-vous des poissons dans le dos !',
      accent: '#0284c7', fond: '#e0f2fe',
      fx: { kind: 'emoji', chars: ['🐟', '🐠', '🐡'], count: 18, speed: .9 } },
    paques: { nom: 'Pâques', emoji: '🐰', message: '🐰 Joyeuses Pâques — chasse aux œufs !',
      accent: '#a855f7', fond: '#faf5ff',
      fx: { kind: 'emoji', chars: ['🐰', '🥚', '🍫', '🐣'], count: 24, speed: .7 } },
    muguet: { nom: '1er mai — Muguet', emoji: '🌿', message: '🌿 Bon 1er mai — un brin de muguet à toute l’équipe !',
      accent: '#059669', fond: '#ecfdf5',
      fx: { kind: 'emoji', chars: ['🌿', '🌼'], count: 18, speed: .6 } },
    mai8: { nom: 'Victoire 1945', emoji: '🇫🇷', message: '🇫🇷 8 mai — Victoire 1945',
      accent: '#1d4ed8', fond: '#eff6ff',
      ruban: 'repeating-linear-gradient(90deg,#2563eb 0 10px,#ffffff 10px 20px,#ef4444 20px 30px)',
      fx: null },
    meres: { nom: 'Fête des mères', emoji: '💐', message: '💐 Bonne fête à toutes les mamans !',
      accent: '#ec4899', fond: '#fdf2f8',
      fx: { kind: 'emoji', chars: ['💐', '🌷', '💝', '🌸'], count: 22, speed: .7 } },
    peres: { nom: 'Fête des pères', emoji: '👔', message: '👔 Bonne fête à tous les papas !',
      accent: '#2563eb', fond: '#eff6ff',
      fx: { kind: 'emoji', chars: ['👔', '🛠️', '🏅'], count: 20, speed: .7 } },
    musique: { nom: 'Fête de la musique', emoji: '🎵', message: '🎵 Fête de la musique — montez le son !',
      accent: '#7c3aed', degrade: ['#ef4444', '#3b82f6'], fond: '#f5f3ff',
      ruban: 'linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7)',
      guirlande: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'], fil: '#4c1d95',
      fx: { kind: 'emoji', chars: ['🎵', '🎶', '🎸', '🎺'], count: 26, speed: 1 } },
    juillet: { nom: 'Fête nationale', emoji: '🎆', message: '🎆 Bonne fête nationale !',
      accent: '#1e40af', degrade: ['#2563eb', '#ef4444'], fond: '#eef2ff',
      ruban: 'repeating-linear-gradient(90deg,#2563eb 0 10px,#ffffff 10px 20px,#ef4444 20px 30px)',
      guirlande: ['#3b82f6', '#ffffff', '#ef4444'], fil: '#1e3a8a',
      fx: { kind: 'fireworks', colors: ['#60a5fa', '#f8fafc', '#f87171'] } },
    rentree: { nom: 'Rentrée', emoji: '🎒', message: '🎒 Bonne rentrée à tous !',
      accent: '#ca8a04', fond: '#fefce8',
      fx: { kind: 'emoji', chars: ['🎒', '📚', '✏️'], count: 14, speed: .6 } },
    halloween: { nom: 'Halloween', emoji: '🎃', message: '🎃 Boo ! Joyeux Halloween 🦇',
      accent: '#ea580c', degrade: ['#ea580c', '#7c3aed'], fond: '#f3e8ff',
      ruban: 'repeating-linear-gradient(45deg,#f97316 0 7px,#312e81 7px 14px)',
      guirlande: ['#f97316', '#a855f7', '#84cc16'], fil: '#312e81',
      fx: { kind: 'emoji', chars: ['🎃', '👻', '🦇', '🕸️'], count: 26, speed: .9 } },
    armistice: { nom: 'Armistice 1918', emoji: '🕊️', message: '🕊️ 11 novembre — Armistice 1918',
      accent: '#475569', fond: '#f1f5f9', fx: null },
    peak: { nom: 'Peak season (Black Friday → Cyber Monday)', emoji: '📦',
      message: '📦 Peak season : Black Friday & Cyber Monday — bon courage à tous !',
      accent: '#d97706', fond: '#fffbeb',
      ruban: 'repeating-linear-gradient(45deg,#f59e0b 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'confetti', colors: ['#f59e0b', '#d97706', '#60a5fa', '#34d399'], count: 40, speed: 1 } }
  };
  const visuelDefaut = d => {
    const a = d.accent || '#3b82f6';
    return { nom: d.nom || 'Événement', emoji: d.emoji || '🎉', message: d.message || null,
      accent: a, fond: a + '14',
      ruban: `repeating-linear-gradient(45deg,${a} 0 7px,#ffffff 7px 14px)`,
      fx: { kind: 'confetti', colors: [a, '#3b82f6', '#22c55e', '#ef4444'], count: 40, speed: 1 } };
  };

  // ---------------- Construction du calendrier depuis DATES ----------------
  const dm = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
  function parseDM(s) {
    const m = /^(\d{1,2})\/(\d{1,2})$/.exec(String(s || '').trim());
    if (!m) return null;
    const j = +m[1], mo = +m[2];
    return (j >= 1 && j <= 31 && mo >= 1 && mo <= 12) ? { j, mo } : null;
  }
  const jamais = () => [new Date(0), new Date(0)];
  const periodeFixe = (a, b) => y => {
    const s = new Date(y, a.mo - 1, a.j);
    let e = new Date(y, b.mo - 1, b.j);
    if (e < s) e = new Date(y + 1, b.mo - 1, b.j); // à cheval sur deux ans
    return [s, e];
  };
  const periodeMobile = (ancre, offs) => y => {
    const base = ANCHORS[ancre](y);
    return [addDays(base, offs[0]), addDays(base, offs[1])];
  };

  const THEMES = Object.keys(DATES).map(id => {
    const d = DATES[id] || {};
    let periode = jamais, ancre = null, offs = null;
    if (d.mobile) {
      if (ANCHORS[d.mobile]) {
        ancre = d.mobile;
        const a = Number(d.debut) || 0, b = d.fin === undefined ? a : Number(d.fin);
        offs = [a, b];
        periode = periodeMobile(ancre, offs);
      } else console.warn(`[fetes] ancre inconnue « ${d.mobile} » pour ${id}`);
    } else {
      const a = parseDM(d.debut), b = parseDM(d.fin || d.debut);
      if (a && b) periode = periodeFixe(a, b);
      else console.warn(`[fetes] date invalide pour ${id} — attendu 'JJ/MM'`);
    }
    const t = Object.assign(visuelDefaut(d), VISUELS[id] || {}, {
      id, prio: Number(d.prio) || 50, periode,
      _periode: periode, _ancre: ancre, _ancreBase: ancre,
      _offsets: offs, _offBase: offs ? offs.slice() : null,
      _offDefaut: !!d.off, off: !!d.off
    });
    return t;
  });

  // ---------------- Overrides optionnels (deco-config.json / page admin) ----------------
  let OVERRIDES = {};
  function applyOverrides(cfg) {
    OVERRIDES = cfg && typeof cfg === 'object' ? cfg : {};
    const dates = OVERRIDES.dates || {}, off = OVERRIDES.off || [], on = OVERRIDES.on || [];
    for (const t of THEMES) {
      t.periode = t._periode;
      t._ancre = t._ancreBase;
      t._offsets = t._offBase ? t._offBase.slice() : null;
      t.off = off.includes(t.id) ? true : (on.includes(t.id) ? false : t._offDefaut);
      const d = dates[t.id];
      if (!d) continue;
      const a = parseDM(d.debut), b = parseDM(d.fin || d.debut);
      if (a && b) {
        t.periode = periodeFixe(a, b); t._ancre = null; t._offsets = null;
      } else if (d.decalage && t._offBase && t._ancreBase) {
        const k = Number(d.decalage) || 0, offs = [t._offBase[0] + k, t._offBase[1] + k];
        t._offsets = offs;
        t.periode = periodeMobile(t._ancreBase, offs);
      }
    }
  }

  // ---------------- Résolution du thème du jour ----------------
  function resolveTheme(now) {
    const y = now.getFullYear();
    let best = null;
    for (const t of THEMES) {
      if (t.off) continue;
      for (const yy of [y - 1, y, y + 1]) {
        const [s, e] = t.periode(yy);
        const end = new Date(e); end.setHours(23, 59, 59, 999);
        if (now >= s && now <= end) {
          if (!best || t.prio > best.t.prio || (t.prio === best.t.prio && s > best.s)) best = { t, s };
        }
      }
    }
    return best ? best.t : null;
  }

  // ---------------- Bloc DATES régénéré (prêt à coller dans ce fichier) ----------------
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  function datesBlock(y = new Date().getFullYear()) {
    const pad = Math.max.apply(null, THEMES.map(t => t.id.length)) + 2;
    const lignes = THEMES.map(t => {
      const src = DATES[t.id] || {};
      let coeur;
      if (t._ancre) coeur = `mobile: '${t._ancre}', debut: ${t._offsets[0]}, fin: ${t._offsets[1]}`;
      else { const [s, e] = t.periode(y); coeur = `debut: '${dm(s)}', fin: '${dm(e)}'`; }
      const extra = [];
      if (src.nom) extra.push(`nom: '${esc(src.nom)}'`);
      if (src.emoji) extra.push(`emoji: '${esc(src.emoji)}'`);
      if (src.message) extra.push(`message: '${esc(src.message)}'`);
      if (src.accent) extra.push(`accent: '${esc(src.accent)}'`);
      if (t.off) extra.push('off: true');
      return '  ' + (t.id + ':').padEnd(pad) + '{ ' + [coeur, 'prio: ' + t.prio].concat(extra).join(', ') + ' },';
    });
    return 'const DATES = {\n' + lignes.join('\n') + '\n};';
  }

  // ---------------- État + API publique ----------------
  let forced = null, enabled = true, currentId = null;
  globalThis.FetesDeco = {
    themes: THEMES.map(t => t.id),
    resolve: (d = new Date()) => resolveTheme(d),
    datesBlock,
    details: (y = new Date().getFullYear()) => THEMES.map(t => {
      const [s, e] = t.periode(y);
      return { id: t.id, nom: t.nom, emoji: t.emoji, prio: t.prio,
        mobile: !!t._ancre, ancre: t._ancre, offsets: t._offsets,
        off: !!t.off, debut: s, fin: e,
        modifie: !!(OVERRIDES.dates && OVERRIDES.dates[t.id]) };
    }),
    calendar: (y = new Date().getFullYear()) => {
      const rows = THEMES.map(t => {
        const [s, e] = t.periode(y);
        return { id: t.id, événement: t.nom, prio: t.prio, actif: !t.off,
          du: s.toLocaleDateString('fr-FR'), au: e.toLocaleDateString('fr-FR') };
      });
      if (typeof console.table === 'function') console.table(rows);
      return rows;
    },
    setOverrides: cfg => { applyOverrides(cfg); refresh(true); },
    getOverrides: () => JSON.parse(JSON.stringify(OVERRIDES)),
    preview: id => {
      const t = THEMES.find(x => x.id === id);
      if (!t) { console.warn('Thème inconnu. Liste : FetesDeco.themes'); return; }
      forced = t; enabled = true; refresh(true);
    },
    auto: () => { forced = null; refresh(true); },
    on: () => setEnabled(true),
    off: () => setEnabled(false)
  };
  if (typeof document === 'undefined') return;

  // ---------------- Préférences ----------------
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    const old = localStorage.getItem('xmas_mode');
    if (old !== null && localStorage.getItem(CONFIG.storageKey) === null) localStorage.setItem(CONFIG.storageKey, old);
  } catch (e) {}
  try { enabled = localStorage.getItem(CONFIG.storageKey) !== '0'; } catch (e) {}
  const qp = new URLSearchParams(location.search).get('deco'); // ?deco=halloween | off | embed
  if (qp === 'off') enabled = false;
  else if (qp && !['auto', 'on', 'embed'].includes(qp)) {
    const t = THEMES.find(x => x.id === qp);
    if (t) forced = t;
  }

  // ---------------- Moteur de particules ----------------
  const fx = (() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'deco-fx'; canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(devicePixelRatio || 1, 1.5);
    const pick = a => a[(Math.random() * a.length) | 0];
    const sprites = new Map();
    let W = 0, H = 0, raf = null, theme = null, parts = [], rockets = [], sparks = [], frame = 0;

    function sprite(char, px) {
      const key = char + px;
      if (sprites.has(key)) return sprites.get(key);
      const c = document.createElement('canvas'), s = Math.ceil(px * 1.4);
      c.width = s * DPR; c.height = s * DPR;
      const g = c.getContext('2d');
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.font = px + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(char, s / 2, s / 2 + px * .05);
      const o = { c, s }; sprites.set(key, o); return o;
    }
    function spawn(anywhere) {
      const f = theme.fx, speed = f.speed || 1,
            x = Math.random() * W, y = anywhere ? Math.random() * H : -40;
      if (f.kind === 'dots') return { x, y: anywhere ? y : -6, r: 1 + Math.random() * 2.4,
        s: (.4 + Math.random() * .9) * speed, a: Math.random() * 6.28, o: .3 + Math.random() * .45, c: pick(f.colors) };
      if (f.kind === 'confetti') return { x, y, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4,
        s: (1 + Math.random() * 1.6) * speed, a: Math.random() * 6.28, rot: Math.random() * 6.28,
        va: (Math.random() - .5) * .2, o: .5 + Math.random() * .4, c: pick(f.colors) };
      const px = 14 + Math.round(Math.random() * 12);
      return { x, y, sp: sprite(pick(f.chars), px), s: (.5 + Math.random() * .9) * speed,
        a: Math.random() * 6.28, rot: (Math.random() - .5) * .5, va: (Math.random() - .5) * .02, o: .45 + Math.random() * .4 };
    }
    function resize() {
      W = innerWidth; H = innerHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (!theme) return;
      if (theme.fx.kind === 'fireworks') { rockets = []; sparks = []; return; }
      const n = Math.min(theme.fx.count || CONFIG.maxParticules, CONFIG.maxParticules,
        Math.round(W / (theme.fx.kind === 'dots' ? 16 : 26)));
      parts = Array.from({ length: n }, () => spawn(true));
    }
    function burst(x, y, c) {
      for (let i = 0; i < 34; i++) {
        const ang = (i / 34) * 6.2832, v = 1.2 + Math.random() * 2.2, life = 50 + Math.random() * 40;
        sparks.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, life, max: life,
          c: Math.random() < .25 ? '#f8fafc' : c });
      }
    }
    function tickFireworks(f) {
      frame++;
      if (frame % 70 === 1 && rockets.length < 2)
        rockets.push({ x: W * (.15 + Math.random() * .7), y: H + 8,
          vy: -(H * .011 + Math.random() * 2), ty: H * (.18 + Math.random() * .3), c: pick(f.colors) });
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.y += r.vy;
        ctx.globalAlpha = .9; ctx.fillStyle = r.c; ctx.fillRect(r.x - 1, r.y, 2, 8);
        if (r.y <= r.ty) { rockets.splice(i, 1); burst(r.x, r.y, r.c); }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .035; s.life--;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, s.life / s.max); ctx.fillStyle = s.c;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function tick() {
      raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, W, H);
      const f = theme && theme.fx;
      if (!f) return;
      if (f.kind === 'fireworks') { tickFireworks(f); return; }
      for (const p of parts) {
        p.a += .012; p.y += p.s; p.x += Math.sin(p.a) * (f.kind === 'dots' ? .4 : .8);
        if (p.y > H + 40) Object.assign(p, spawn(false));
        if (p.x > W + 40) p.x = -40; else if (p.x < -40) p.x = W + 40;
        ctx.globalAlpha = p.o;
        if (f.kind === 'dots') {
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        } else if (f.kind === 'confetti') {
          p.rot += p.va;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.sin(p.a * 3))); ctx.restore();
        } else {
          p.rot += p.va;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.drawImage(p.sp.c, -p.sp.s / 2, -p.sp.s / 2, p.sp.s, p.sp.s); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
    return {
      canvas,
      start(t) {
        if (reduceMotion) return;
        theme = t; parts = []; rockets = []; sparks = []; frame = 0;
        if (!canvas.isConnected) document.body.appendChild(canvas);
        resize();
        if (!raf && !document.hidden) tick();
      },
      stop() { if (raf) cancelAnimationFrame(raf); raf = null; theme = null;
        parts = []; rockets = []; sparks = []; ctx.clearRect(0, 0, W, H); canvas.remove(); },
      pause() { if (raf) cancelAnimationFrame(raf); raf = null; },
      resume() { if (theme && !raf && !document.hidden) tick(); },
      resize() { if (theme) resize(); }
    };
  })();

  // ---------------- Montage / démontage ----------------
  let styleEl = null, garlandEl = null, bannerEl = null;
  function unmount() {
    fx.stop();
    for (const el of [styleEl, garlandEl, bannerEl]) if (el) el.remove();
    styleEl = garlandEl = bannerEl = null;
    document.body.classList.remove('deco-on');
  }
  function mount(t) {
    const fil = t.fil || '#475569';
    const deg = t.degrade || [t.accent, t.accent];
    let css = `
      body.deco-on { --accent: ${t.accent}; background-image: linear-gradient(180deg, ${t.fond} 0%, rgba(248,250,252,0) 320px); }
      body.deco-on header h1::after { content: ' ${t.emoji}'; }
      .deco-banner { margin-top: 10px; font-weight: 600; font-size: .95rem;
        background: linear-gradient(90deg, ${deg[0]}, ${deg[1]}, ${deg[0]});
        -webkit-background-clip: text; background-clip: text; color: transparent; }
      .deco-garland { position: fixed; top: 0; left: 0; right: 0; height: 20px; display: flex;
        justify-content: space-between; padding: 0 10px; pointer-events: none; z-index: 998; }
      .deco-garland::before { content: ''; position: absolute; top: 4px; left: 0; right: 0; height: 2px; background: ${fil}; }
      .deco-garland i { position: relative; width: 9px; height: 13px; margin-top: 6px;
        border-radius: 45% 45% 50% 50%; background: var(--c);
        box-shadow: 0 0 8px 1px var(--c); animation: decoBlink 1.6s ease-in-out infinite; }
      .deco-garland i::before { content: ''; position: absolute; top: -3px; left: 50%;
        transform: translateX(-50%); width: 3px; height: 3px; background: ${fil}; border-radius: 1px; }
      @keyframes decoBlink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
      .deco-fx { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 999; }
      @media (prefers-reduced-motion: reduce) { .deco-garland i { animation: none; } }
    `;
    if (t.ruban) css += `
      body.deco-on .card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px;
        border-radius: 10px 10px 0 0; pointer-events: none; opacity: .9; background: ${t.ruban}; }
    `;
    styleEl = document.createElement('style');
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
    document.body.classList.add('deco-on');
    const msg = typeof t.message === 'function' ? t.message(new Date()) : t.message;
    const header = document.querySelector('header');
    if (msg && header) {
      bannerEl = document.createElement('div');
      bannerEl.className = 'deco-banner';
      bannerEl.textContent = msg;
      header.appendChild(bannerEl);
    }
    if (t.guirlande) {
      garlandEl = document.createElement('div');
      garlandEl.className = 'deco-garland';
      garlandEl.setAttribute('aria-hidden', 'true');
      const nb = Math.max(14, Math.floor(innerWidth / 40));
      for (let i = 0; i < nb; i++) {
        const b = document.createElement('i');
        b.style.setProperty('--c', t.guirlande[i % t.guirlande.length]);
        b.style.animationDelay = (i % 4) * 0.4 + 's';
        garlandEl.appendChild(b);
      }
      document.body.appendChild(garlandEl);
    }
    if (t.fx) fx.start(t);
  }

  // ---------------- Bouton ON/OFF (masqué hors événement) ----------------
  const baseCss = document.createElement('style');
  baseCss.textContent = `
    .deco-toggle { position: fixed; right: 18px; bottom: 18px; z-index: 1001;
      width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--border);
      background: var(--card-bg); box-shadow: var(--shadow-hover);
      font-size: 22px; line-height: 1; cursor: pointer; transition: transform .2s; }
    .deco-toggle:hover { transform: scale(1.12); }
  `;
  document.head.appendChild(baseCss);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'deco-toggle';
  document.body.appendChild(btn);
  btn.addEventListener('click', () => setEnabled(!enabled));
  function updateBtn(t) {
    btn.style.display = t ? '' : 'none';
    btn.textContent = t ? t.emoji : '✨';
    btn.style.filter = enabled ? 'none' : 'grayscale(1) opacity(.55)';
    btn.setAttribute('aria-pressed', String(enabled));
    btn.title = (enabled ? 'Désactiver' : 'Activer') + ' les décorations — ' + (t ? t.nom : 'aucun événement en cours');
  }
  function setEnabled(v) {
    enabled = v;
    try { localStorage.setItem(CONFIG.storageKey, v ? '1' : '0'); } catch (e) {}
    refresh(true);
    const t = forced || resolveTheme(new Date());
    if (window.showToast) showToast(v ? `${t ? t.emoji : '✨'} Décorations activées${t ? ' — ' + t.nom : ''}` : 'Décorations désactivées');
  }

  // ---------------- Boucle de vie ----------------
  function refresh(force = false) {
    const t = forced || resolveTheme(new Date());
    const id = t ? t.id : null;
    if (!force && id === currentId) { updateBtn(t); return; }
    currentId = id;
    unmount();
    if (t && enabled) mount(t);
    updateBtn(t);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) fx.pause(); else { refresh(); fx.resume(); }
  });
  addEventListener('resize', () => fx.resize());
  setInterval(() => refresh(), CONFIG.refreshMinutes * 60000);

  refresh(true);
  if (qp !== 'embed') { // deco-config.json est OPTIONNEL : absent → dates du bloc DATES
    fetch(CONFIG.configFile, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(cfg => { if (cfg) { applyOverrides(cfg); refresh(true); } })
      .catch(() => {});
  }
})();
