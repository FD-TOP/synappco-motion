/* Nos valeurs : quatre volets, un dessin au trait par valeur qui se complète à l'ouverture */
(() => {
  const box = document.querySelector(".vals__l");
  if (!box) return;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const li = [...box.children], btn = li.map((l) => l.querySelector("button"));
  const cv = box.parentNode.querySelector("canvas"), g = cv.getContext("2d");
  const { PI, cos, sin, max, min, abs, floor, sqrt } = Math, TAU = PI * 2;
  const sm = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

  /* Chaque dessin est une liste de traits [rang, épaisseur, points] : rang 0 toujours visible, les autres se tracent à l'ouverture */
  const path = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const bub = (x, y, w, h, q, side, d) => {
    const p = [], W0 = w - d, H0 = h - d, r = max(0.04, q - d), arc = (cx, cy, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * (PI / 2); p.push([cx + r * cos(a), cy + r * sin(a)]); } };
    arc(x + W0 - r, y - H0 + r, -PI / 2); arc(x + W0 - r, y + H0 - r, 0);
    if (!d) p.push(...(side < 0 ? [[x - w + 0.42, y + h], [x - w + 0.17, y + h + 0.2], [x - w + 0.2, y + h]] : [[x + w - 0.2, y + h], [x + w - 0.17, y + h + 0.2], [x + w - 0.42, y + h]]));
    arc(x - W0 + r, y + H0 - r, PI / 2); arc(x - W0 + r, y - H0 + r, PI); p.push(p[0]); return p;
  };
  // tracé SVG → points
  const NS = "http://www.w3.org/2000/svg", svg = (d, fn) => { const e = document.createElementNS(NS, "path"); e.setAttribute("d", d); const L = e.getTotalLength(), n = Math.ceil(L * 5); return path(n, (s) => { const p = e.getPointAtLength(s * L); return fn(p.x, p.y); }); };
  const hd = (x, y) => [(x - 12) / 13.6, (y - 11.6) / 13.6];
  const HAND = [
    [0, 1.1, "M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"],
    [0, 1.1, "M11 4H3M2 14l6.5 6.5a1 1 0 1 0 3-3"], [0, 1.1, "M11 17l2 2a1 1 0 1 0 3-3"], [0, 1.1, "M22 14h-2"], [0, 1.1, "M3 3L2 14"], [0, 1.1, "M21 3l1 11"],
    [0.2, 0.8, "M1.7 2.7L.6 14.4"], [0.2, 0.8, "M22.3 2.7l1.1 11.7"], [0.4, 0.8, "M.3 3.2L-.7 13.9"], [0.4, 0.8, "M23.7 3.2l1 10.7"], [0.55, 0.8, "M-1.1 3.7l-.9 9.7"], [0.55, 0.8, "M25.1 3.7l.9 9.7"]
  ].flatMap(([k, e, d]) => d.split(/(?=M)/).map((q) => [k, e, svg(q, hd)]));
  const F = [
    // Excellence : une distinction, sceau guilloché et étoile
    (t) => {
      const Y = -0.24, W = (r, a, n, h, w) => path(180, (s) => { const q = s * TAU + w, R = r + a * cos(n * s * TAU + h); return [R * cos(q), Y + R * sin(q)]; }), L = [[0, 1.1, W(0.68, 0.035, 20, 0, t * 0.08)], [0, 1, W(0.42, 0, 1, 0, -PI / 2)]];
      L.push([0, 1.1, path(10, (s) => { const i = Math.round(s * 10), q = -PI / 2 + (i * PI) / 5, r = i % 2 ? 0.125 : 0.29; return [r * cos(q), Y + r * sin(q)]; })]);
      for (const d of [-1, 1]) L.push([0, 1.1, [[d * 0.4, Y + 0.6], [d * 0.6, 0.98], [d * 0.36, 0.86], [d * 0.2, 1.04], [d * 0.05, Y + 0.74]]], [0.5, 0.7, [[d * 0.29, Y + 0.68], [d * 0.42, 0.84]]]);
      for (let i = 0; i < 4; i++) L.push([0.18 + i * 0.1, 0.6, W(0.55, 0.075, 20, (i * PI) / 2 + t * 0.5, -t * 0.05)]);
      return L;
    },
    // Humain : une empreinte digitale
    (t) => path(8, (k) => { const r = 0.12 + 0.88 * k, gap = 0.1 + 0.07 * sin(k * 17), a0 = k * 9 + t * 0.12 * (Math.round(k * 8) % 2 ? 1 : -1); return [[0.34, 0.67, 1].some((q) => abs(k - q) < 0.05) ? 0 : 0.2 + k * 0.4, 1, path(96, (s) => { const a = a0 + s * TAU * (1 - gap), w = r + 0.028 * sin(3 * a + k * 6 + t * 0.7) * (0.4 + r); return [0.76 * w * cos(a), w * sin(a) * (sin(a) > 0 ? 1 : 0.94) + 0.1 * (1 - r)]; })]; }),
    // Confiance : deux mains qui se serrent
    (t) => { const a = 0.045 * sin(t * 1.7), c = cos(a), s = sin(a), dy = 0.02 * sin(t * 3.4); return HAND.map(([k, e, P]) => [k, e, P.map(([u, v]) => [u * c - v * s, u * s + v * c + dy])]); },
    // Communication : deux bulles qui se répondent
    (t) => {
      const y = 0.5 + 0.5 * sin(t * 1.3), L = [[0, 1.1, bub(-0.26, -0.46, 0.7, 0.38, 0.2, -1, 0)], [0, 1.1, bub(0.28, 0.4, 0.7, 0.38, 0.2, 1, 0)], [0.2, 0.7, bub(-0.26, -0.46, 0.7, 0.38, 0.2, -1, 0.07)], [0.3, 0.7, bub(0.28, 0.4, 0.7, 0.38, 0.2, 1, 0.07)]];
      [[-0.26, -0.46, 1 - y], [0.28, 0.4, y]].forEach(([cx, cy, k], n) => { for (let i = 0; i < 4; i++) L.push([0.35 + i * 0.08 + n * 0.1, 0.9, path(60, (s) => [cx - 0.48 + 0.96 * s, cy + sin(PI * s) ** 2 * (0.02 + 0.2 * k) * (1 - i * 0.27) * sin(s * 15 - t * 3.4 + i * 0.35)])]); });
      return L;
    }
  ];
  const trace = (P, cx, cy, R, from, to) => { const n = P.length - 1, a = max(0, from) * n, b = min(1, to) * n; if (b <= a) return; const at = (x) => { const i = min(n - 1, floor(x)), q = x - i; return [cx + R * (P[i][0] + (P[i + 1][0] - P[i][0]) * q), cy + R * (P[i][1] + (P[i + 1][1] - P[i][1]) * q)]; }; g.beginPath(); g.moveTo(...at(a)); for (let i = floor(a) + 1; i < b; i++) g.lineTo(cx + R * P[i][0], cy + R * P[i][1]); g.lineTo(...at(b)); g.stroke(); };

  let W = 0, H = 0, cw = 0, on = 0, seen = false, vis = false, held = false, next = 0, raf = 0, amp = 0, mx = 0, my = 0, px = 0, py = 0, T0 = 0;
  const tr = [0, 0, 0, 0], sec = box.closest(".vals");
  const size = () => {
    const d = min(2, devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    cw = parseFloat(getComputedStyle(box).getPropertyValue("--cw")) || 100;
    draw(performance.now());
  };
  const draw = (now) => {
    const t = RM ? 1.2 : (now - T0) / 1000, col = box.classList.contains("is-col") || getComputedStyle(box).flexDirection === "column";
    g.clearRect(0, 0, W, H);
    px += (mx - px) * 0.08; py += (my - py) * 0.08;
    li.forEach((l, i) => {
      const x0 = l.offsetLeft, y0 = l.offsetTop, w = l.offsetWidth, h = l.offsetHeight;
      const full = col ? H - 3 * (cw + 8) : W - 3 * (cw + 10), o = max(0, min(1, ((col ? h : w) - cw) / (full - cw)));
      // fermé : le motif entier en petit, trame fine ; ouvert : le même en grand, trame large
      const R1 = col ? min(full * 0.26, w * 0.34) : min(full * 0.25, H * 0.37) * [0.88, 1, 1, 0.78][i], R0 = col ? R1 : cw * 0.38, R = R0 + (R1 - R0) * o;
      const ox = col ? w - R - 24 : (w / 2) * (1 - o) + (w - R1 - 54) * o, oy = col ? R + 20 : (R0 + 26) * (1 - o) + H * [0.365, 0.43, 0.41, 0.35][i] * o;
      const cx = x0 + ox + px * 14 * o, cy = y0 + oy + py * 10 * o, A = amp * (col ? sm(0.4, 1, o) : 1);
      if (A < 0.02) return;
      const q = RM ? o : (tr[i] += ((i === on && o > 0.35 ? 1 : 0) - tr[i]) * (i === on ? 0.026 : 0.16)), lw = 1.3 + 1.2 * o * min(1.5, R1 / 150);
      g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.globalAlpha = A; g.lineJoin = g.lineCap = "round"; g.strokeStyle = `rgb(${[[36, 255], [36, 127], [37, 0]].map(([m, n]) => Math.round(m + (n - m) * sm(0.2, 0.8, o)))})`;
      const L = F[i](t);
      L.forEach(([k, e, P]) => { const p = k ? sm(k * 0.6, k * 0.6 + 0.45, q) : 1; if (p < 0.01) return; g.lineWidth = lw * e; trace(P, cx, cy, R, 0, p); });
      // un éclat anthracite parcourt le trait principal
      if (!RM && q > 0.3) { const s = ((t * 0.16) % 1.3) - 0.15; g.strokeStyle = "#242425"; g.lineWidth = lw * 1.5; g.globalAlpha = A * sm(0.3, 0.7, q); L.filter((l) => !l[0]).slice(0, i === 0 ? 1 : 3).forEach((l) => trace(l[2], cx, cy, R, s, s + 0.14)); }
      g.restore();
    });
  };
  const show = (n) => {
    on = n; next = performance.now() + 6000;
    li.forEach((l, i) => { l.classList.toggle("is-on", i === n); btn[i].setAttribute("aria-expanded", i === n); });
    if (RM) { draw(0); }
  };
  const loop = (now) => {
    if (!vis) { raf = 0; return; }
    amp += (1 - amp) * 0.05;
    if (!held && now > next) show((on + 1) % 4);
    draw(now); raf = requestAnimationFrame(loop);
  };

  li.forEach((l, i) => {
    // le volet change de largeur sous le curseur : on attend un court instant pour ne pas rebondir
    let h = 0;
    l.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") h = setTimeout(() => on !== i && show(i), 90); });
    l.addEventListener("pointerleave", () => clearTimeout(h));
    l.addEventListener("click", () => show(i));
    btn[i].addEventListener("focus", () => { if (btn[i].matches(":focus-visible")) show(i); });
  });
  box.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") held = true; });
  box.addEventListener("pointerleave", () => { held = false; mx = my = 0; next = performance.now() + 3500; });
  box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width) * 2 - 1; my = ((e.clientY - r.top) / r.height) * 2 - 1; }, { passive: true });
  box.addEventListener("focusin", () => { held = btn.some((b) => b.matches(":focus-visible")); });
  box.addEventListener("focusout", () => { held = false; });

  box.parentNode.classList.add("is-js"); RM || sec.classList.add("is-js-v");
  if (RM) { amp = 1; box.addEventListener("transitionend", () => draw(0)); }
  new ResizeObserver(size).observe(box);
  new IntersectionObserver((es) => {
    vis = es[es.length - 1].isIntersecting;
    if (vis && !seen) { seen = true; sec.classList.add("is-seen"); T0 = performance.now(); next = T0 + 6500; }
    if (vis && !raf && !RM) { next = max(next, performance.now() + 3000); raf = requestAnimationFrame(loop); }
  }, { threshold: 0.12 }).observe(box.parentNode);
})();
