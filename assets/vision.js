/* Vision : une trame de points qui suit les trois mots, deux cartes en mosaïque qui se retournent en vague depuis le curseur */
(() => {
  const sec = document.querySelector(".vi");
  if (!sec) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const cards = [...sec.querySelectorAll(".fc")], rows = [...sec.querySelectorAll(".vi__r li")];
  const NX = 6, NY = 8, { PI, sin, cos, hypot, max, min, sqrt, ceil } = Math, S = 8;
  const sm = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  /* ---- motifs du verso : tracés en points parcourus par une impulsion ---- */
  const segs = (P, L) => L.map(([a, b]) => [...P[a], ...P[b]]);
  const N = [[-0.95, 0.35], [-0.5, -0.45], [-0.12, 0.42], [0.3, -0.25], [0.62, 0.5], [0.95, -0.4]];
  const G = [
    { n: [], s: Array.from({ length: 72 }, (_, i) => { const p = (k) => { const a = (k / 72) * PI * 2, d = 1 + sin(a) ** 2; return [(0.98 * cos(a)) / d, (1.25 * sin(a) * cos(a)) / d]; }; return [...p(i), ...p(i + 1)]; }), chain: true },
    { n: N, s: segs(N, [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5]]) }
  ];

  cards.forEach((c, i) => {
    const grid = c.querySelector(".fc__g"), img = c.querySelector("img"), btn = c.querySelector(".fc__btn"), back = c.querySelector(".fc__b");
    const cv = c.querySelector("canvas"), g = cv.getContext("2d");
    const T = [];
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const t = document.createElement("span"); t.className = "fc__t"; t.innerHTML = "<i></i><b></b>";
      t.style.cssText = `--x:${x};--y:${y}`; grid.append(t); T.push(t);
    }
    grid.style.setProperty("--src", `url("${img.currentSrc || img.src}")`);
    let D = [], W = 0, H = 0;
    const size = () => {
      const w = c.clientWidth, h = c.clientHeight, r = (img.naturalWidth || 1400) / (img.naturalHeight || 1800);
      const bw = max(w, h * r), bh = bw / r, st = grid.style;
      st.setProperty("--w", w + "px"); st.setProperty("--h", h + "px"); st.setProperty("--bw", bw + "px"); st.setProperty("--bh", bh + "px");
      st.setProperty("--ox", (bw - w) * (+img.dataset.x || 0.5) + "px"); st.setProperty("--oy", (bh - h) * 0.3 + "px");
      const d = min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; D = [];
      if (W < 60 || H < 30) return;
      cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      const M = G[i], kx = min(W / 2 - 8, H * 1.1), ky = min(H / 2 - 6, kx * 0.75), th = max(9, min(15, H * 0.085));
      for (let y = S / 2; y < H; y += S) for (let x = S / 2; x < W; x += S) {
        const px = x - 8 - kx, py = y - H / 2; let bd = 1e9, bp = 0;
        M.s.forEach((s, k) => {
          const ax = s[0] * kx, ay = s[1] * ky, vx = s[2] * kx - ax, vy = s[3] * ky - ay;
          const q = max(0, min(1, ((px - ax) * vx + (py - ay) * vy) / (vx * vx + vy * vy))), e = hypot(px - ax - vx * q, py - ay - vy * q);
          if (e < bd) { bd = e; bp = M.chain ? (k + q) / M.s.length : q + k * 0.37; }
        });
        const nd = M.n.reduce((m, n) => min(m, hypot(px - n[0] * kx, py - n[1] * ky)), 1e9);
        const v = M.chain ? sm(th, th * 0.45, bd) : sm(th * 0.62, th * 0.3, bd), k = sm(th * 1.5, th * 1.15, nd);
        if (max(v, k) > 0.04) D.push([x, y, v, bp, k]);
      }
      draw(performance.now());
    };
    const draw = (now) => {
      if (!D.length) return;
      g.clearRect(0, 0, W, H); g.fillStyle = "#FF7F00"; g.beginPath();
      const t = RM ? 0.4 : now / 1000;
      for (const [x, y, v, p, k] of D) {
        const q = (((t * (G[i].chain ? 0.32 : 0.55) - p) % 1) + 1) % 1, f = max(v * (0.16 + 0.84 * sm(G[i].chain ? 0.42 : 0.34, 0, q)), k * (0.82 + 0.18 * sin(t * 2.4 + x * 0.05)));
        const r = S * 0.48 * sqrt(f); if (r < 0.4) continue;
        g.moveTo(x + r, y); g.arc(x, y, r, 0, PI * 2);
      }
      g.fill();
    };
    c._draw = draw;
    // la vague part du point d'entrée du curseur
    const wave = (e) => {
      let ox = 0, oy = NY - 1;
      if (e) { const r = c.getBoundingClientRect(); ox = ((e.clientX - r.left) / r.width) * NX - 0.5; oy = ((e.clientY - r.top) / r.height) * NY - 0.5; }
      T.forEach((t, k) => t.style.setProperty("--d", Math.round(hypot((k % NX) - ox, Math.floor(k / NX) - oy) * 58) + "ms"));
    };
    c._wave = wave;
    c._flip = (on, e) => { if (c.classList.contains("is-back") === on) return; wave(e); c.classList.toggle("is-back", on); btn.setAttribute("aria-expanded", on); back.inert = !on; };
    back.inert = true;
    let type = "";
    c.addEventListener("pointerdown", (e) => { type = e.pointerType; });
    c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { held = true; cards.forEach((o) => o !== c && o._flip(false)); c._flip(true, e); } });
    c.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { c._flip(false, e); held = false; next = performance.now() + 4000; } });
    c.addEventListener("click", (e) => {
      if (e.target.closest("a") || (type === "mouse" && e.detail)) return;
      const on = !c.classList.contains("is-back"); c._flip(on, e.detail ? e : null); next = performance.now() + 14000; auto = -1;
    });
    c.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) held = true; });
    c.addEventListener("focusout", () => { held = false; next = performance.now() + 6000; });
    new ResizeObserver(size).observe(c); img.complete || img.addEventListener("load", size);
    if (!RM) { c.classList.add("is-pre"); }
  });

  /* ---- la trame de points : un repère (proximité), une onde (écoute), une flèche (action) ---- */
  const cv = sec.querySelector(".vi__m"), g = cv.getContext("2d"); let P = 9;
  const F = [
    (x, y, t) => {
      const e = hypot(x, (y - 0.74) / 0.24), pin = y > 0.78 ? 0 : max(sm(0.5, 0.44, hypot(x, y + 0.36)), y > -0.2 ? sm(0.03, -0.03, Math.abs(x) - 0.49 * (0.76 - y) / 0.96) : 0) * sm(0.15, 0.21, hypot(x, y + 0.36));
      let r = 0; for (let k = 0; k < 3; k++) { const p = (t * 0.3 + k / 3) % 1; r = max(r, sm(0.17, 0.04, Math.abs(e - 0.25 - p * 1.6)) * (1 - p) * 0.9); }
      return max(pin, pin > 0.02 ? 0 : r);
    },
    (x, y, t, R) => {
      const u = x / R, a = (0.1 + 0.8 * Math.exp(-u * u * 3.2) * Math.abs(0.55 * sin(x * 5.2 - t * 2.6) + 0.45 * sin(x * 9.1 + t * 1.7)));
      return sm(a + 0.05, a - 0.05, Math.abs(y)) * (Math.abs(u) < 0.98 ? 1 : 0);
    },
    (x, y, t) => {
      const b = max(sm(0.17, 0.12, Math.abs(y)) * (x > -1.5 && x < 0.6 ? 1 : 0), x > 0.5 && x < 1.5 ? sm(0.03, -0.03, Math.abs(y) - (1.5 - x) * 0.72) : 0);
      const q = (((t * 0.55 - (x + 1.5) / 3) % 1) + 1) % 1;
      return b * (0.3 + 0.7 * sm(0.62, 0, q));
    }
  ];
  let W = 0, H = 0, w = 0, from = 0, t0 = -1e4;
  const fit = () => { const d = min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; P = H < 130 ? 6 : H < 180 ? 7.5 : 9; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); if (RM) motif(1000); };
  const motif = (now) => {
    const t = now / 1000, k = min(H / 2, W / 3.1), R = W / 2 / k, m = (now - t0) / 900;
    g.clearRect(0, 0, W, H); g.fillStyle = "#FF7F00"; g.beginPath();
    for (let y = (H % P) / 2 + P / 2; y < H; y += P) for (let x = (W % P) / 2 + P / 2; x < W; x += P) {
      const px = (x - W / 2) / k, py = (y - H / 2) / k, s = sm(0, 0.45, m - (x / W) * 0.55);
      const v = (s < 1 ? F[from](px, py, t, R) * (1 - s) : 0) + (s > 0 ? F[w](px, py, t, R) * s : 0), r = P * 0.46 * sqrt(v);
      if (r < 0.5) continue; g.moveTo(x + r, y); g.arc(x, y, r, 0, PI * 2);
    }
    g.fill();
  };
  const word = (k, now) => { rows.forEach((r, j) => r.classList.toggle("is-on", j === k)); if (k !== w) { from = w; w = k; t0 = now; } };
  new ResizeObserver(fit).observe(cv);

  /* ---- rythme : un mot à la fois, une carte à la fois ---- */
  let held = false, next = 0, auto = -1, vis = false, raf = 0, seen = false, wn = 0, wh = false;
  const box = sec.querySelector(".vi__cards"), show = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    show.disconnect(); seen = true; next = performance.now() + 4600;
    cards.forEach((c, k) => { c._wave(); setTimeout(() => c.classList.remove("is-pre"), 60 + k * 260); });
  }, { threshold: 0.2 });
  show.observe(box);
  if (RM) { cards.forEach((c) => c.addEventListener("transitionend", () => c._draw(0))); return; }
  rows.forEach((r, k) => {
    r.addEventListener("pointerenter", () => { wh = true; word(k, performance.now()); });
    r.addEventListener("pointerleave", () => { wh = false; wn = performance.now() + 2600; });
  });
  const loop = (now) => {
    if (!vis) { raf = 0; return; }
    if (!wh && now > wn) { word((w + 1) % 3, now); wn = now + 4200; }
    if (seen && !held && now > next) {
      if (auto >= 0 && cards[auto].classList.contains("is-back")) { cards[auto]._flip(false); next = now + 1800; }
      else { auto = (auto + 1) % 2; cards.forEach((c, k) => c._flip(k === auto)); next = now + 8000; }
    }
    motif(now);
    cards.forEach((c) => c.classList.contains("is-back") && c._draw(now));
    raf = requestAnimationFrame(loop);
  };
  word(0, 0);
  new IntersectionObserver(([e]) => {
    vis = e.isIntersecting; if (!vis || raf) return;
    wn = performance.now() + 4200; raf = requestAnimationFrame(loop);
  }, { threshold: 0.05 }).observe(sec);
})();
