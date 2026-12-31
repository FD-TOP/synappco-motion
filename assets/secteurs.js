/* Page Secteurs : haut de page, volets de l'industrie 4.0, puis la structure du site Vercel
   (automobile, partenaire stratégique, autres secteurs, vision transverse, partenaires) */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, { min, max, cos, sin, abs, PI, hypot } = Math, root = document.documentElement;
  const cl = (x) => max(0, min(1, x)), ez = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, out = (x) => 1 - (1 - cl(x)) ** 3, mix = (a, b, t) => a + (b - a) * t;
  const ot = $(".sk-ot"); if (!ot) return;
  const near = (el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 1.1 && r.bottom > -innerHeight * 0.1; };
  const at = (el) => -el.getBoundingClientRect().top / innerHeight;
  let pin = false; const pt = $(".sk-pt");
  const fit = (cv) => { const d = min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return [g, w, h]; };

  /* ---- 0. Industrie 4.0 : quatre traits inclinés s'ouvrent en volets ; le défilement (ou le survol) élargit chaque secteur ---- */
  const inn = $(".sk-in"), ink = $(".sk-cards"), inc = $$(".sk-card"), ini = inc.map((c) => $("img", c)), ins = inc.map((c) => $("span", c)), W4 = [1, 1, 1, 1], A4 = [0, 0, 0, 0];
  let over = -1, inT = 0;
  inc.forEach((c, i) => {
    c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") over = i; });
    c.addEventListener("focus", () => { if (c.matches(":focus-visible")) over = i; });
    c.addEventListener("blur", () => { over = -1; });
  });
  ink.addEventListener("pointerleave", () => { over = -1; });
  const shutters = (now) => {
    const t = at(inn), W = ink.clientWidth, H = ink.clientHeight, dt = min(0.1, (now - inT) / 1000); inT = now;
    const pad = max(24, parseFloat(getComputedStyle($(".sk-in__h")).paddingRight)), k = H * 0.24, E = W - pad - k / 2, gap = 8;
    const act = t < 0.22 ? -1 : over >= 0 ? over : min(3, ((t - 0.22) / 1.3 * 4) | 0), q = 1 - Math.exp(-dt * 6);
    for (let i = 0; i < 4; i++) { W4[i] += ((act < 0 ? 1 : i === act ? 1.9 : 0.86) - W4[i]) * q; A4[i] += ((i === act ? 1 : 0) - A4[i]) * q; }
    const sum = W4[0] + W4[1] + W4[2] + W4[3], iw = E * 0.45 + k; let m = 0;
    inc.forEach((c, i) => {
      const a = m, b = m += W4[i] / sum * E, g = ez((t + 0.72 - i * 0.05) / 0.4), o = ez((t + 0.42 - i * 0.06) / 0.52), mid = (a + b) / 2;
      const l = mix(mid - 2.5, a + (i ? gap / 2 : 0), o), r = mix(mid + 2.5, b - (i < 3 ? gap / 2 : 0), o), y0 = H * (1 - g), far = i ? 0 : k * o;
      const X = (x, y) => (x + (0.5 - y / H) * k).toFixed(1) + "px";
      c.style.clipPath = `polygon(${X(l - far, y0)} ${y0}px,${X(r, y0)} ${y0}px,${X(r, H)} ${H}px,${X(l - far, H)} ${H}px)`;
      c.style.setProperty("--ln", (1 - cl(o * 3)).toFixed(3));
      ini[i].style.width = iw + "px"; ini[i].style.transform = `translateX(${(mid - iw / 2 - (i ? (i === 3 ? iw * 0.13 * (1 - A4[3]) : 0) : k * 0.12)).toFixed(1)}px) scale(${(1.08 - 0.08 * A4[i]).toFixed(4)})`;
      ins[i].style.transform = `translateX(${(i ? l - k * 0.36 + 26 : mix(24, pad, A4[0])).toFixed(1)}px) scale(${mix(0.66, 1, A4[i]).toFixed(3)})`; ins[i].style.setProperty("--u", A4[i].toFixed(3));
    });
  };

  /* suite d'étapes : avance seule quand la partie est visible, suit la souris, s'arrête après un clic */
  const cycle = (box, items, ms, set) => {
    let i = -1, t = 0, seen = false, hold = false, stop = false;
    const go = (k) => { if (k !== i) { i = k; set(k); } clearTimeout(t); if (!RM && seen && !hold && !stop) t = setTimeout(() => go((i + 1) % items.length), ms); };
    items.forEach((e, k) => {
      e.addEventListener("pointerenter", (v) => { if (v.pointerType === "mouse") { hold = true; go(k); } });
      e.addEventListener("focusin", (v) => { if (v.target.matches(":focus-visible")) { hold = true; go(k); } });
      e.addEventListener("click", () => { stop = true; go(k); });
    });
    box.addEventListener("pointerleave", () => { if (hold) { hold = false; go(i); } });
    box.addEventListener("focusout", (v) => { if (!box.contains(v.relatedTarget) && hold) { hold = false; go(i); } });
    new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) go(max(0, i)); else clearTimeout(t); }, { threshold: 0.3 }).observe(box);
    return (k) => { stop = true; go(k); };
  };

  /* ---- 1. Automobile : la batterie se charge au fil des trois transformations ---- */
  const au = $(".sk-au"), al = $(".sk-au__l"), ali = $$("li", al), bat = $(".sk-au__m i"), bn = $(".sk-au__m b"); let ch = RM ? 1 : 0, chT = RM ? 1 : 0, chP = 0, chN = -1;
  cycle(al, ali, 2600, (k) => { ali.forEach((e, i) => e.classList.toggle("is-on", i === k)); if (!RM) chT = [0.34, 0.66, 1][k]; });
  const charge = (now) => { const dt = min(0.1, (now - chP) / 1000); chP = now; ch += (chT - ch) * (1 - Math.exp(-dt * 3.2)); bat.style.setProperty("--c", ch.toFixed(4)); const n = Math.round(ch * 100); if (n !== chN) bn.textContent = (chN = n) + " %"; };

  /* ---- 2. Valeur ajoutée : la ligne avance d'une étape à l'autre ---- */
  const pl = $(".sk-pa__l"), pli = $$("li", pl);
  if (RM) pli.forEach((e) => e.classList.add("is-on")); else cycle(pl, pli, 1900, (k) => { pli.forEach((e, i) => e.classList.toggle("is-on", i <= k)); pl.style.setProperty("--p", k / 2); });

  /* ---- 3. Autres secteurs : trois volets, un seul ouvert ---- */
  const row = $(".sk-ot__r"), pan = $$(".sk-ot__a");
  const open = cycle(row, pan, 5200, (k) => pan.forEach((e, i) => { e.classList.toggle("is-on", i === k); $("button", e).setAttribute("aria-expanded", i === k); }));
  const byHash = (h) => { const i = pan.findIndex((e) => "#" + e.dataset.s === h); if (i >= 0) open(i); return i >= 0; };
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href*='#']"); if (a) byHash(a.hash); });
  const wide = () => { const w = row.clientWidth, c = Math.round(max(84, min(150, innerWidth * 0.08))); row.style.setProperty("--cw", c + "px"); row.style.setProperty("--iw", w - 2 * c - 28 + "px"); };

  /* ---- 4. Vision transverse : l'étape choisie dans la liste pilote la scène 3D (transverse.js) ---- */
  const tr = $(".sk-tr"), tb = $(".sk-tr__b"), tbi = $$("li", tb);
  cycle(tb, tbi, 5000, (k) => { tbi.forEach((e, i) => { e.classList.toggle("is-on", i === k); $("button", e).setAttribute("aria-expanded", i === k); }); tr.dispatchEvent(new CustomEvent("sk-tr", { detail: k })); });

  /* ---- Étincelles de soudure du haut de page ---- */
  const sp = $(".sk-sparks"), him = $(".phero--sec img"), S = [], cam = $(".sk-cam"); let prev = 0, og = "";
  const sparks = (now) => {
    const dt = min(0.05, (now - prev) / 1000); prev = now; if (!him.naturalWidth) return;
    const [g, W, H] = fit(sp), s = max(W / 1600, H / 667), px = parseFloat(getComputedStyle(him).objectPosition) / 100, x = (W - 1600 * s) * px + 742 * s, y = (H - 667 * s) / 2 + 405 * s;
    const pulse = sin(now / 900) + sin(now / 370) > 0.2;
    /* la caméra avance lentement vers le point de soudure, dont la lumière varie */
    const o = `${x | 0}px ${y | 0}px`; if (o !== og) cam.style.transformOrigin = og = o;
    const k = 0.34 + 0.14 * sin(now / 900) + 0.07 * sin(now / 137) + (pulse ? 0.12 : 0), R = 330 * s, L = g.createRadialGradient(x, y, 0, x, y, R);
    L.addColorStop(0, `rgba(255,214,150,${k})`); L.addColorStop(0.16, `rgba(255,160,70,${k * 0.5})`); L.addColorStop(1, "rgba(255,140,40,0)"); g.fillStyle = L; g.fillRect(x - R, y - R, 2 * R, 2 * R); if (pulse && S.length < 22 && Math.random() < dt * 26) { const a = -PI / 2 + (Math.random() - 0.5) * 2.5, v = (150 + Math.random() * 260) * s; S.push({ x, y, u: cos(a) * v, v: sin(a) * v, l: 0, m: 0.7 + Math.random() * 0.8 }); }
    for (let i = S.length; i--;) { const e = S[i]; e.l += dt; e.v += 620 * s * dt; e.x += e.u * dt; e.y += e.v * dt; if (e.l > e.m) { S.splice(i, 1); continue; } g.globalAlpha = 1 - (e.l / e.m) ** 2; g.strokeStyle = e.l < 0.25 ? "#ffe2b8" : "#ffa13d"; g.lineWidth = 2.2; g.lineCap = "round"; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x - e.u * 0.035, e.y - e.v * 0.035); g.stroke(); }
    g.globalAlpha = 1;
  };

  /* ---- Partenaires : une onde part de France et allume en orange les points de la carte, qui avance lentement ---- */
  const pm = $(".sk-pt__m img"), pc = $(".sk-pt__m canvas"), pw = document.createElement("canvas"); let pT = 0, pL = 0;
  const world = (now) => {
    pT += min(0.1, (now - pL) / 1000); pL = now; const iw = pm.naturalWidth, ih = pm.naturalHeight; if (!iw) return;
    const [g, W, H] = fit(pc); if (pw.width !== pc.width || pw.height !== pc.height) { pw.width = pc.width; pw.height = pc.height; }
    const z = 1.09 - 0.08 * cos(pT / 11), s = max(W / iw, H / ih), fx = (W - iw * s) / 2 + 410 / 897 * iw * s, fy = (H - ih * s) / 2 + 165 / 454 * ih * s, w = iw * s * z, h = ih * s * z, x = fx - (fx - (W - iw * s) / 2) * z, y = fy - (fy - (H - ih * s) / 2) * z;
    g.globalAlpha = 0.3; g.drawImage(pm, x, y, w, h); g.globalAlpha = 1;
    const c = pw.getContext("2d"), d = pw.width / W, R = max(hypot(fx, H), hypot(W - fx, H)) * 1.05, B = min(190, W * 0.2); c.setTransform(d, 0, 0, d, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, W, H);
    for (const o of [0, 0.5]) {
      const u = pT / 11 - o; if (u < 0) continue; const r = (u % 1) * (R + B), a = r - B, L = c.createRadialGradient(fx, fy, 0, fx, fy, r + 14), k = (v) => cl(v / (r + 14)), f = cl(r / 90) * 0.95;
      L.addColorStop(0, "rgba(255,127,0,0)"); if (a > 0) L.addColorStop(k(a), "rgba(255,127,0,0)"); L.addColorStop(k(max(0, r - 8)), `rgba(255,127,0,${f})`); L.addColorStop(1, "rgba(255,127,0,0)"); c.fillStyle = L; c.fillRect(0, 0, W, H);
    }
    c.globalCompositeOperation = "destination-in"; c.drawImage(pm, x, y, w, h);
    /* plus discret derrière le texte */
    const t = pt.querySelector(".wrap h2").getBoundingClientRect(), q = pc.getBoundingClientRect(), tx = t.left - q.left + t.width / 2, ty = t.top - q.top + t.height / 2, D = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    D.addColorStop(0, "rgba(0,0,0,.72)"); D.addColorStop(0.65, "rgba(0,0,0,.72)"); D.addColorStop(1, "rgba(0,0,0,0)"); c.globalCompositeOperation = "destination-out"; c.translate(tx, ty); c.scale(t.width * 0.68, t.height * 1.15); c.fillStyle = D; c.fillRect(-1, -1, 2, 2);
    g.drawImage(pw, 0, 0, W, H);
  };

  /* ---- Mise en route ---- */
  const size = () => { pin = !RM && innerWidth >= 900 && innerHeight >= 540; root.classList.toggle("sk-pin", pin); if (!pin) inc.forEach((c, i) => { c.style.clipPath = ""; ini[i].style.width = ini[i].style.transform = ins[i].style.transform = ""; }); wide(); window.ScrollTrigger && ScrollTrigger.refresh(); };
  if (!RM) root.classList.add("sk-js");
  size(); addEventListener("resize", size); addEventListener("load", () => { size(); if (byHash(location.hash)) setTimeout(() => { const y = ot.getBoundingClientRect().top + scrollY; window.__lenis ? __lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, 500); }); document.fonts && document.fonts.ready.then(size);
  if (RM) return;
  const live = (els, th) => { const io = new IntersectionObserver((e) => e.forEach((v) => { if (v.isIntersecting) { (v.target.matches(".sk-pa__g") ? $(".sk-pa__ph") : v.target).classList.add("is-in"); io.unobserve(v.target); } }), { threshold: th }); els.forEach((e) => io.observe(e)); };
  live([$(".sk-in__h"), $(".sk-cards"), $(".sk-au__g"), $(".sk-pa__g"), $(".sk-pa .sk-r"), $(".sk-pa__b"), $(".sk-tr .sk-r"), $(".sk-tr__p"), $(".sk-pt .sk-r")], 0.15);
  const he = $(".phero--sec"), dark = [pt];
  const loop = (now) => {
    requestAnimationFrame(loop);
    if (near(he)) sparks(now); else prev = now;
    if (pin && near(inn)) shutters(now);
    if (near(au)) charge(now); else chP = now;
    if (near(pt)) world(now); else pL = now;
    const f = $(".fil"), h = innerHeight / 2; f && f.classList.toggle("on-dark", dark.some((e) => { const r = e.getBoundingClientRect(); return r.top < h && r.bottom > h; }));
  };
  requestAnimationFrame(loop);
})();
