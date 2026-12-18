/* 🎉 fetes.js v2 — Décorations automatiques + config admin (deco-config.json).
   Installation : <script src="fetes.js"></script> avant </body> dans index.html.
   Admin : admin-deco.html (aperçu, simulation de date, édition des dates, publication).
*/
(() => {
  'use strict';

  const CONFIG = {
    saisons: true, maxParticules: 60, refreshMinutes: 30,
    storageKey: 'deco_mode', configFile: 'deco-config.json'
  };

  // ---------------- Dates mobiles ----------------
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
  function mothersDay(y) {
    const d = lastDow(y, 4, 0);
    return d.getTime() === addDays(easter(y), 49).getTime() ? nthDow(y, 5, 0, 1) : d;
  }
  const F = (m1, d1, m2 = m1, d2 = d1) => y => [new Date(y, m1 - 1, d1), new Date(y, m2 - 1, d2)];
  const E = (a, b) => y => [addDays(easter(y), a), addDays(easter(y), b)];

  // ---------------- Calendrier (dates par défaut) ----------------
  const THEMES = [
    { id: 'nouvelan', nom: 'Nouvel An', emoji: '🎆', prio: 95,
      periode: y => [new Date(y, 11, 31), new Date(y + 1, 0, 1)],
      message: n => `🎆 Bonne année ${n.getMonth() === 11 ? n.getFullYear() + 1 : n.getFullYear()} !`,
      accent: '#6366f1', degrade: ['#6366f1', '#f59e0b'], fond: '#eef2ff',
      ruban: 'repeating-linear-gradient(45deg,#fbbf24 0 7px,#ffffff 7px 14px)',
      guirlande: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399'], fil: '#334155',
      fx: { kind: 'fireworks', colors: ['#fbbf24', '#f472b6', '#60a5fa', '#34d399', '#f87171'] } },
    { id: 'noel', nom: 'Noël', emoji: '🎄', prio: 90,
      periode: y => [new Date(y, 11, 1), new Date(y + 1, 0, 6)],
      message: '✨ Joyeuses fêtes de fin d’année ✨',
      accent: '#b91c1c', degrade: ['#b91c1c', '#15803d'], fond: '#e9f2fc',
      ruban: 'repeating-linear-gradient(45deg,#dc2626 0 7px,#ffffff 7px 14px)',
      guirlande: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'], fil: '#166534',
      fx: { kind: 'dots', colors: ['#93c5fd', '#a5b4fc', '#bae6fd'], count: 80, speed: 1 } },
    { id: 'epiphanie', nom: 'Épiphanie', emoji: '👑', prio: 92, periode: F(1, 6),
      message: '👑 Jour des Rois — qui aura la fève ?',
      accent: '#ca8a04', degrade: ['#ca8a04', '#b45309'], fond: '#fef9c3',
      ruban: 'repeating-linear-gradient(45deg,#facc15 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'emoji', chars: ['👑', '🥞', '✨'], count: 22, speed: .8 } },
    { id: 'chandeleur', nom: 'Chandeleur', emoji: '🥞', prio: 60, periode: F(2, 2),
      message: '🥞 Chandeleur — ce soir, crêpes !',
      accent: '#ea580c', fond: '#fff7ed',
      fx: { kind: 'emoji', chars: ['🥞', '✨'], count: 18, speed: .8 } },
    { id: 'valentin', nom: 'Saint-Valentin', emoji: '💖', prio: 70, periode: F(2, 12, 2, 14),
      message: '💖 Joyeuse Saint-Valentin !',
      accent: '#db2777', fond: '#fce7f3',
      ruban: 'repeating-linear-gradient(45deg,#ec4899 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'emoji', chars: ['❤️', '💖', '💘', '🌹'], count: 26, speed: .8 } },
    { id: 'carnaval', nom: 'Carnaval / Mardi Gras', emoji: '🎭', prio: 70, periode: E(-50, -47),
      message: '🎭 C’est carnaval — sortez les masques !',
      accent: '#9333ea', degrade: ['#9333ea', '#16a34a'], fond: '#faf5ff',
      ruban: 'repeating-linear-gradient(45deg,#9333ea 0 6px,#facc15 6px 12px,#16a34a 12px 18px)',
      guirlande: ['#9333ea', '#16a34a', '#facc15'], fil: '#4c1d95',
      fx: { kind: 'confetti', colors: ['#9333ea', '#16a34a', '#facc15', '#ef4444', '#3b82f6'], count: 50, speed: 1 } },
    { id: 'patrick', nom: 'Saint-Patrick', emoji: '🍀', prio: 60, periode: F(3, 16, 3, 17),
      message: '🍀 Happy Saint Patrick !',
      accent: '#16a34a', fond: '#ecfdf5',
      fx: { kind: 'emoji', chars: ['🍀', '☘️'], count: 20, speed: .8 } },
    { id: 'poisson', nom: 'Poisson d’avril', emoji: '🐟', prio: 65, periode: F(4, 1),
      message: '🐟 1er avril — méfiez-vous des poissons dans le dos !',
      accent: '#0284c7', fond: '#e0f2fe',
      fx: { kind: 'emoji', chars: ['🐟', '🐠', '🐡'], count: 18, speed: .9 } },
    { id: 'paques', nom: 'Pâques', emoji: '🐰', prio: 75, periode: E(-3, 1),
      message: '🐰 Joyeuses Pâques — chasse aux œufs !',
      accent: '#a855f7', fond: '#faf5ff',
      fx: { kind: 'emoji', chars: ['🐰', '🥚', '🍫', '🐣'], count: 24, speed: .7 } },
    { id: 'muguet', nom: '1er mai — Muguet', emoji: '🌿', prio: 65, periode: F(4, 30, 5, 1),
      message: '🌿 Bon 1er mai — un brin de muguet à toute l’équipe !',
      accent: '#059669', fond: '#ecfdf5',
      fx: { kind: 'emoji', chars: ['🌿', '🌼'], count: 18, speed: .6 } },
    { id: 'mai8', nom: 'Victoire 1945', emoji: '🇫🇷', prio: 55, periode: F(5, 8),
      message: '🇫🇷 8 mai — Victoire 1945',
      accent: '#1d4ed8', fond: '#eff6ff',
      ruban: 'repeating-linear-gradient(90deg,#2563eb 0 10px,#ffffff 10px 20px,#ef4444 20px 30px)',
      fx: null },
    { id: 'meres', nom: 'Fête des mères', emoji: '💐', prio: 70,
      periode: y => [addDays(mothersDay(y), -1), mothersDay(y)],
      message: '💐 Bonne fête à toutes les mamans !',
      accent: '#ec4899', fond: '#fdf2f8',
      fx: { kind: 'emoji', chars: ['💐', '🌷', '💝', '🌸'], count: 22, speed: .7 } },
    { id: 'peres', nom: 'Fête des pères', emoji: '👔', prio: 72,
      periode: y => [addDays(nthDow(y, 5, 0, 3), -1), nthDow(y, 5, 0, 3)],
      message: '👔 Bonne fête à tous les papas !',
      accent: '#2563eb', fond: '#eff6ff',
      fx: { kind: 'emoji', chars: ['👔', '🛠️', '🏅'], count: 20, speed: .7 } },
    { id: 'musique', nom: 'Fête de la musique', emoji: '🎵', prio: 70, periode: F(6, 21),
      message: '🎵 Fête de la musique — montez le son !',
      accent: '#7c3aed', degrade: ['#ef4444', '#3b82f6'], fond: '#f5f3ff',
      ruban: 'linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7)',
      guirlande: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'], fil: '#4c1d95',
      fx: { kind: 'emoji', chars: ['🎵', '🎶', '🎸', '🎺'], count: 26, speed: 1 } },
    { id: 'juillet', nom: 'Fête nationale', emoji: '🎆', prio: 85, periode: F(7, 13, 7, 14),
      message: '🎆 Bonne fête nationale !',
      accent: '#1e40af', degrade: ['#2563eb', '#ef4444'], fond: '#eef2ff',
      ruban: 'repeating-linear-gradient(90deg,#2563eb 0 10px,#ffffff 10px 20px,#ef4444 20px 30px)',
      guirlande: ['#3b82f6', '#ffffff', '#ef4444'], fil: '#1e3a8a',
      fx: { kind: 'fireworks', colors: ['#60a5fa', '#f8fafc', '#f87171'] } },
    { id: 'rentree', nom: 'Rentrée', emoji: '🎒', prio: 50, periode: F(9, 1, 9, 3),
      message: '🎒 Bonne rentrée à tous !',
      accent: '#ca8a04', fond: '#fefce8',
      fx: { kind: 'emoji', chars: ['🎒', '📚', '✏️'], count: 14, speed: .6 } },
    { id: 'halloween', nom: 'Halloween', emoji: '🎃', prio: 80, periode: F(10, 24, 10, 31),
      message: '🎃 Boo ! Joyeux Halloween 🦇',
      accent: '#ea580c', degrade: ['#ea580c', '#7c3aed'], fond: '#f3e8ff',
      ruban: 'repeating-linear-gradient(45deg,#f97316 0 7px,#312e81 7px 14px)',
      guirlande: ['#f97316', '#a855f7', '#84cc16'], fil: '#312e81',
      fx: { kind: 'emoji', chars: ['🎃', '👻', '🦇', '🕸️'], count: 26, speed: .9 } },
    { id: 'armistice', nom: 'Armistice 1918', emoji: '🕊️', prio: 55, periode: F(11, 11),
      message: '🕊️ 11 novembre — Armistice 1918',
      accent: '#475569', fond: '#f1f5f9', fx: null },
    { id: 'peak', nom: 'Peak season (Black Friday → Cyber Monday)', emoji: '📦', prio: 60,
      periode: y => [addDays(nthDow(y, 10, 4, 4), 1), addDays(nthDow(y, 10, 4, 4), 4)],
      message: '📦 Peak season : Black Friday & Cyber Monday — bon courage à tous !',
      accent: '#d97706', fond: '#fffbeb',
      ruban: 'repeating-linear-gradient(45deg,#f59e0b 0 7px,#ffffff 7px 14px)',
      fx: { kind: 'confetti', colors: ['#f59e0b', '#d97706', '#60a5fa', '#34d399'], count: 40, speed: 1 } },
    { id: 'printemps', nom: 'Printemps', emoji: '🌸', prio: 5, saison: true, periode: F(3, 20, 6, 20),
      message: null, accent: '#ec4899', fond: '#fdf2f8',
      fx: { kind: 'emoji', chars: ['🌸', '🌷', '🦋', '🌼'], count: 14, speed: .55 } },
    { id: 'ete', nom: 'Été', emoji: '☀️', prio: 5, saison: true, periode: F(6, 21, 9, 21),
      message: null, accent: '#f59e0b', fond: '#fefce8',
      fx: { kind: 'emoji', chars: ['☀️', '🌻', '🐝'], count: 10, speed: .45 } },
    { id: 'automne', nom: 'Automne', emoji: '🍂', prio: 5, saison: true, periode: F(9, 22, 11, 30),
      message: null, accent: '#ea580c', fond: '#fff7ed',
      fx: { kind: 'emoji', chars: ['🍂', '🍁'], count: 20, speed: .85 } },
    { id: 'hiver', nom: 'Hiver', emoji: '❄️', prio: 5, saison: true,
      periode: y => [new Date(y, 11, 1), new Date(y + 1, 2, 19)],
      message: null, accent: '#3b82f6', fond: '#eef4fb',
      fx: { kind: 'dots', colors: ['#bfdbfe', '#c7d2fe', '#e0f2fe'], count: 45, speed: .8 } },
    // ➕ Événement maison : copier un bloc { id, nom, emoji, prio, periode: F(mois, jour, ...), ... }
  ];

  // ---------------- Overrides (deco-config.json / page admin) ----------------
  let OVERRIDES = {};
  const MOBILES = ['carnaval', 'paques', 'meres', 'peres', 'peak'];
  function parseDM(s) {
    const m = /^(\d{1,2})\/(\d{1,2})$/.exec(String(s || '').trim());
    if (!m) return null;
    const j = +m[1], mo = +m[2];
    return (j >= 1 && j <= 31 && mo >= 1 && mo <= 12) ? { j, mo } : null;
  }
  function applyOverrides(cfg) {
    OVERRIDES = cfg && typeof cfg === 'object' ? cfg : {};
    CONFIG.saisons = OVERRIDES.saisons !== false;
    const dates = OVERRIDES.dates || {}, off = OVERRIDES.off || [];
    for (const t of THEMES) {
      if (!t._periode) t._periode = t.periode;
      t.periode = t._periode;
      t.off = off.includes(t.id);
      const d = dates[t.id];
      if (!d) continue;
      const a = parseDM(d.debut), b = parseDM(d.fin);
      if (a && b) {
        t.periode = y => {
          const s = new Date(y, a.mo - 1, a.j);
          let e = new Date(y, b.mo - 1, b.j);
          if (e < s) e = new Date(y + 1, b.mo - 1, b.j); // à cheval sur deux ans (ex. Noël)
          return [s, e];
        };
      } else if (d.decalage) {
        const orig = t._periode, k = +d.decalage;
        t.periode = y => { const [s, e] = orig(y); return [addDays(s, k), addDays(e, k)]; };
      }
    }
  }

  // ---------------- Résolution du thème du jour ----------------
  function resolveTheme(now) {
    const y = now.getFullYear();
    let best = null;
    for (const t of THEMES) {
      if (t.off) continue;
      if (t.saison && !CONFIG.saisons) continue;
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

  // ---------------- État + API publique ----------------
  let forced = null, enabled = true, currentId = null;
  globalThis.FetesDeco = {
    themes: THEMES.map(t => t.id),
    resolve: (d = new Date()) => resolveTheme(d),
    details: (y = new Date().getFullYear()) => THEMES.map(t => {
      const [s, e] = t.periode(y);
      return { id: t.id, nom: t.nom, emoji: t.emoji, prio: t.prio, saison: !!t.saison,
        mobile: MOBILES.includes(t.id), off: !!t.off, debut: s, fin: e,
        modifie: !!(OVERRIDES.dates && OVERRIDES.dates[t.id]) };
    }),
    calendar: (y = new Date().getFullYear()) => {
      const rows = THEMES.map(t => {
        const [s, e] = t.periode(y);
        return { id: t.id, événement: t.nom, prio: t.prio, du: s.toLocaleDateString('fr-FR'), au: e.toLocaleDateString('fr-FR') };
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

  // ---------------- Bouton ON/OFF ----------------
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

  refresh(true); // affichage immédiat (dates par défaut)
  if (qp !== 'embed') { // en mode aperçu admin, c'est la page admin qui fournit la config
    fetch(CONFIG.configFile, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(cfg => { if (cfg) { applyOverrides(cfg); refresh(true); } })
      .catch(() => {}); // pas de fichier → dates par défaut, silencieux
  }
})();
