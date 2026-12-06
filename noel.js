/* 🎄 noel.js — Décorations de fin d'année du portail Outils & Méthodes Logistiques.
   Actif du 1er décembre au 6 janvier inclus, puis extinction TOTALE automatiquement.
   Installation : 1 seule ligne dans index.html, juste avant </body> :
   <script src="noel.js"></script>
*/
(() => {
  // 📅 Fin des fêtes (réglable) : janvier = 1, jusqu'au 6 inclus
  const FIN_MOIS = 1, FIN_JOUR = 6;
  const now = new Date();
  const m = now.getMonth() + 1, d = now.getDate();
  const inSeason = (m === 12) || (m === FIN_MOIS && d <= FIN_JOUR);
  if (!inSeason) return; // hors période : ce fichier ne fait strictement rien

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let off = false;
  try { off = localStorage.getItem('xmas_mode') === '0'; } catch (e) {}

  const css = `
    body.xmas { background-image: linear-gradient(180deg, #e9f2fc 0%, rgba(248,250,252,0) 320px); }
    body.xmas header h1::after { content: ' 🎄'; }
    .xmas-banner { display: none; margin-top: 10px; font-weight: 600; font-size: .95rem;
      background: linear-gradient(90deg, #b91c1c, #15803d, #b91c1c);
      -webkit-background-clip: text; background-clip: text; color: transparent; }
    body.xmas .xmas-banner { display: block; }
    .xmas-garland { position: fixed; top: 0; left: 0; right: 0; height: 20px; display: none;
      justify-content: space-between; padding: 0 10px; pointer-events: none; z-index: 998; }
    body.xmas .xmas-garland { display: flex; }
    .xmas-garland::before { content: ''; position: absolute; top: 4px; left: 0; right: 0;
      height: 2px; background: #166534; }
    .xmas-garland i { position: relative; width: 9px; height: 13px; margin-top: 6px;
      border-radius: 45% 45% 50% 50%; background: var(--c);
      box-shadow: 0 0 8px 1px var(--c); animation: xmasBlink 1.6s ease-in-out infinite; }
    .xmas-garland i::before { content: ''; position: absolute; top: -3px; left: 50%;
      transform: translateX(-50%); width: 3px; height: 3px; background: #166534; border-radius: 1px; }
    @keyframes xmasBlink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
    body.xmas .card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px;
      border-radius: 10px 10px 0 0; pointer-events: none; opacity: .9;
      background: repeating-linear-gradient(45deg, #dc2626 0 7px, #ffffff 7px 14px); }
    .xmas-snow { position: fixed; inset: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 999; display: none; }
    body.xmas .xmas-snow { display: block; }
    .xmas-toggle { position: fixed; right: 18px; bottom: 18px; z-index: 1001;
      width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--border);
      background: var(--card-bg); box-shadow: var(--shadow-hover);
      font-size: 22px; line-height: 1; cursor: pointer; transition: transform .2s; }
    .xmas-toggle:hover { transform: scale(1.12); }
    @media (prefers-reduced-motion: reduce) { .xmas-garland i { animation: none; } }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Guirlande lumineuse
  const garland = document.createElement('div');
  garland.className = 'xmas-garland';
  garland.setAttribute('aria-hidden', 'true');
  const COLORS = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6'];
  const nb = Math.max(14, Math.floor(innerWidth / 40));
  for (let i = 0; i < nb; i++) {
    const b = document.createElement('i');
    b.style.setProperty('--c', COLORS[i % 4]);
    b.style.animationDelay = (i % 4) * 0.4 + 's';
    garland.appendChild(b);
  }
  document.body.appendChild(garland);

  // Bandeau de fêtes
  const banner = document.createElement('div');
  banner.className = 'xmas-banner';
  banner.textContent = '✨ Joyeuses fêtes de fin d’année ✨';
  document.querySelector('header').appendChild(banner);

  // Neige (canvas léger, en pause quand l'onglet est masqué)
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-snow';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(devicePixelRatio || 1, 1.5);
  const TINTS = ['#93c5fd', '#a5b4fc', '#bae6fd'];
  let flakes = [], raf = null, W = 0, H = 0;

  function newFlake(anywhere) {
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6,
      r: 1 + Math.random() * 2.4, s: .4 + Math.random() * .9,
      a: Math.random() * 6.28, o: .3 + Math.random() * .45,
      c: TINTS[Math.floor(Math.random() * TINTS.length)] };
  }
  function resize() {
    W = innerWidth; H = innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    flakes = Array.from({ length: Math.min(80, Math.round(W / 16)) }, () => newFlake(true));
  }
  function tick() {
    raf = requestAnimationFrame(tick);
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      f.a += .012; f.y += f.s; f.x += Math.sin(f.a) * .4;
      if (f.y > H + 6) Object.assign(f, newFlake(false));
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      ctx.globalAlpha = f.o; ctx.fillStyle = f.c;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function startSnow() { if (reduceMotion || raf || document.hidden) return; resize(); tick(); }
  function stopSnow() { if (raf) cancelAnimationFrame(raf); raf = null; ctx.clearRect(0, 0, W, H); }

  // Bouton ON/OFF (choix mémorisé par navigateur)
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'xmas-toggle';
  btn.textContent = '🎄';
  document.body.appendChild(btn);

  let enabled = !off;
  function apply() {
    document.body.classList.toggle('xmas', enabled);
    btn.setAttribute('aria-pressed', String(enabled));
    btn.title = enabled ? 'Désactiver les décorations de Noël' : 'Activer les décorations de Noël';
    btn.style.filter = enabled ? 'none' : 'grayscale(1) opacity(.55)';
    if (enabled) startSnow(); else stopSnow();
  }
  btn.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('xmas_mode', enabled ? '1' : '0'); } catch (e) {}
    apply();
    if (window.showToast) showToast(enabled ? '🎄 Décorations activées — joyeuses fêtes !' : 'Décorations désactivées');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopSnow(); else if (enabled) startSnow();
  });
  addEventListener('resize', () => { if (enabled && !reduceMotion && !document.hidden) resize(); });

  apply();
})();
