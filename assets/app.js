/* SynAppco — site multi-pages · interactions & animations */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const body = document.body;
  const PAGE = body.dataset.page;

  const S = (window.__syn = { scroll: 0, mx: 0, my: 0, intro: 0, vel: 0, rm: RM, dive: 0 });
  const hasG = !!window.gsap;
  if (hasG && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Défilement doux ---------- */
  let lenis = null;
  if (!RM && window.Lenis && hasG) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    window.__lenis = lenis;
    lenis.on("scroll", (e) => { ScrollTrigger.update(); S.vel = e.velocity || 0; });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const hdrH = () => (innerWidth < 761 ? 76 : 96);
  function scrollToEl(el, opts = {}) {
    const y = typeof el === "number" ? el : el.getBoundingClientRect().top + scrollY - (el.id === "formulaire" ? 0 : hdrH() - 10); /* le formulaire occupe tout l'écran */
    if (lenis) lenis.scrollTo(y, { duration: 1.4, ...opts });
    else window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
  }

  /* ---------- Entrée de page (chargeur ou rideau) ---------- */
  const pt = $(".pt");
  const loader = $(".loader");
  let seen = false;
  try { seen = sessionStorage.getItem("syn-seen") === "1"; sessionStorage.setItem("syn-seen", "1"); } catch (e) {}

  function ready() {
    if (ready.done) return; ready.done = true;
    body.classList.remove("is-loading");
    body.classList.add("is-ready");
    lenis && lenis.start();
    if (PAGE === "index") heroIntro();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(() => scrollToEl(t, { immediate: true }), 60); }
    if (hasG) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }
  }
  function curtainOut() {
    if (!pt) return ready();
    if (RM) { pt.classList.add("is-done"); return ready(); }
    requestAnimationFrame(() => {
      pt.classList.add("is-out");
      setTimeout(ready, 250);
      setTimeout(() => pt.classList.add("is-done"), 950);
    });
  }
  if (loader && !seen && hasG && !RM) {
    pt && pt.classList.add("is-done");
    const pct = $(".loader__pct"), arc = $(".loader__arc"), st = { v: 0 };
    let loaded = false;
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]).then(() => (loaded = true));
    const end = () => { if (end.d) return; end.d = true; gsap.timeline().to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }).set(loader, { display: "none" }); setTimeout(ready, 350); };
    setTimeout(end, 6000);
    gsap.to(st, { v: 100, duration: 1.6, ease: "power2.inOut",
      onUpdate() { const v = loaded ? st.v : Math.min(st.v, 88); pct.textContent = String(Math.round(v)).padStart(3, "0"); arc.style.strokeDashoffset = 340 - 3.4 * v; },
      onComplete() { const w = () => (loaded ? (pct.textContent = "100", arc.style.strokeDashoffset = 0, setTimeout(end, 150)) : setTimeout(w, 100)); w(); } });
  } else {
    loader && (loader.style.display = "none");
    curtainOut();
  }
  addEventListener("pageshow", (e) => { if (e.persisted && pt) { pt.classList.remove("is-in"); pt.classList.add("is-done"); } });

  // Navigation entre pages avec rideau orange
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    if (document.documentElement.classList.contains("rv-on")) return;
    const href = a.getAttribute("href");
    if (/^(tel:|mailto:|https?:)/.test(href)) return;
    const [file, hash] = href.split("#");
    const here = location.pathname.split("/").pop() || "index.html";
    if (!file || file === here) {
      if (!hash) return;
      const t = document.getElementById(hash);
      if (!t) return;
      e.preventDefault();
      const wasOpen = body.classList.contains("menu-open");
      if (wasOpen) setMenu(false);
      setTimeout(() => scrollToEl(t), wasOpen ? 300 : 0);
      history.replaceState(null, "", "#" + hash);
      return;
    }
    if (!/\.html$/.test(file) || !pt || RM) return;
    e.preventDefault();
    pt.classList.remove("is-done", "is-out");
    void pt.offsetWidth;
    pt.classList.add("is-in");
    setTimeout(() => (location.href = href), 520);
  });

  /* ---------- En-tête ---------- */
  const hdr = $(".hdr"), prog = $(".progress i");
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hdr.classList.toggle("is-scrolled", y > 30);
    prog.style.transform = `scaleY(${max > 0 ? y / max : 0})`;
    S.scroll = Math.min(1, y / innerHeight);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu ---------- */
  const burger = $(".burger"), menu = $("#menu");
  function setMenu(open) {
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    menu.setAttribute("aria-hidden", !open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) setTimeout(() => $("a", menu).focus(), 300);
  }
  burger.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && body.classList.contains("menu-open")) { setMenu(false); burger.focus(); } });
  $(".ftr__top").addEventListener("click", () => scrollToEl(0));

  /* ---------- Curseur & boutons magnétiques ---------- */
  if (FINE && !RM) {
    body.classList.add("has-cursor");
    const cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring"), lab = $(".cursor__label");
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      S.mx = (x / innerWidth) * 2 - 1; S.my = (y / innerHeight) * 2 - 1;
      dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    }, { passive: true });
    (function loop() { rx += (x - rx) * 0.16; ry += (y - ry) * 0.16; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener("pointerover", (e) => {
      const lbl = e.target.closest("[data-cursor]");
      const hov = e.target.closest("a,button,label,input,textarea,summary,.vals__l li");
      cur.classList.toggle("is-label", !!lbl);
      lab.textContent = lbl ? lbl.dataset.cursor : "";
      cur.classList.toggle("is-hover", !!hov && !lbl);
    });
    $$(".magnetic").forEach((m) => {
      m.addEventListener("pointermove", (e) => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
      m.addEventListener("pointerleave", () => { m.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)"; m.style.transform = ""; setTimeout(() => (m.style.transition = ""), 600); });
    });
  } else {
    addEventListener("pointermove", (e) => { S.mx = (e.clientX / innerWidth) * 2 - 1; S.my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
    /* écran tactile : pas de souris, un léger balancement garde la même profondeur aux scènes */
    if (!FINE && !RM && window.gsap) gsap.ticker.add((n) => { S.mx = Math.sin(n * 0.55) * 0.55; S.my = Math.cos(n * 0.4) * 0.3; });
  }

  /* ---------- Révélations au défilement ---------- */
  const revealEls = $$(".rv, .ph, .pole, .chain");
  if (RM || !("IntersectionObserver" in window)) revealEls.forEach((el) => el.classList.add("in"));
  else {
    const rio = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    revealEls.forEach((el) => rio.observe(el));
    // décalage léger entre éléments voisins
    $$(".rv").forEach((el) => { const sib = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("rv")) : []; const i = sib.indexOf(el); if (i > 0) el.style.transitionDelay = Math.min(i * 0.08, 0.4) + "s"; });
  }
  const whenVisible = (el, on, off, th = 0.25) => new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off && off()), { threshold: th }).observe(el);

  /* ---------- Compteurs ---------- */
  $$(".js-count").forEach((c) => {
    const to = +c.dataset.to;
    if (!hasG || RM) { c.textContent = String(to).padStart(2, "0"); return; }
    whenVisible(c, () => { if (c.dataset.done) return; c.dataset.done = 1; const o = { v: 0 }; gsap.to(o, { v: to, duration: 2, ease: "expo.out", onUpdate: () => (c.textContent = String(Math.round(o.v)).padStart(2, "0")) }); }, null, 0.6);
  });

  /* ---------- Accueil : intro & plongée ---------- */
  function heroIntro() {
    if (!$(".hero__title")) return;
    if (!hasG || RM) { S.intro = 1; $$(".hero .reveal-up,.hero__title .ln>span").forEach((e) => (e.style.cssText = "opacity:1;transform:none")); return; }
    gsap.timeline()
      .to(S, { intro: 1, duration: 2.4, ease: "expo.out" }, 0)
      .to(".hero__title .ln>span", { y: 0, duration: 1.3, ease: "expo.out", stagger: 0.09 }, 0.15)
      .to(".hero .reveal-up", { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 0.5)
      .from(".hdr__in", { opacity: 0, y: -20, duration: 1, ease: "expo.out", clearProps: "all" }, 0.4);
  }
  if ($(".hero") && hasG && !RM) {
    /* zoom : la voiture avance vers le centre de l'écran et y reste entière */
    const hero = $(".hero"), car = $(".hero__car"), vh = () => Math.min(innerHeight, hero.offsetHeight);
    /* pas de voile clair final (il laissait un écran vide) ; téléphone et tablette : si le haut de page dépasse l'écran, on le lit en entier avant */
    const small = innerWidth <= 1100, low = () => small ? Math.max(0, hero.offsetHeight - innerHeight) : 0;
    const carTo = {
      scale: () => Math.max(1.05, Math.min(hero.offsetWidth * 0.94 / car.offsetWidth, vh() * 0.84 / car.offsetHeight)),
      x: () => hero.offsetWidth / 2 - car.offsetLeft - car.offsetWidth / 2,
      y: () => low() + vh() / 2 - car.offsetTop - car.offsetHeight / 2,
    };
    const heroTL = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: () => low() ? "bottom bottom" : "top top", end: () => "+=" + innerHeight * (small ? 0.75 : 0.9), pin: true, scrub: 0.7, invalidateOnRefresh: true, onUpdate: (s) => (S.dive = s.progress) } });
    heroTL.to(".hero__content", { scale: 1.35, opacity: 0, filter: "blur(6px)", transformOrigin: "20% 70%", ease: "power1.in", duration: 0.34 }, 0)
      .to(".hero__scroll", { opacity: 0, duration: 0.2 }, 0)
      .to(".hero__car", { ...carTo, ease: "power1.inOut", duration: 0.66 }, 0.14)
      .to(".hero__bg", { scale: 1.25, ease: "power1.in", duration: 1 }, 0);
  }
  /* Exigence : deux cartes à retourner
     - deux cartes emboîtées le long d'une même oblique ; recto : titre et dessin animé (moteur, levier) ; verso : le texte
     - glissent l'une vers l'autre à l'arrivée, puis une carte se retourne à tour de rôle toutes les 7 s, au survol et au clic */
  const kvC = $$(".kv"), kvS = $("#exigence");
  if (kvC.length) {
    const D = 7000; let on = -1, tm = 0, vis = false, held = false;
    const E = kvC[0], L = kvC[1]; /* les dessins sont dans moteur.js */
    /* découpe : les deux cartes partagent la même ligne oblique (pente --k) */
    const path = (pts, r) => pts.map((p, i) => {
      const u = pts[(i + pts.length - 1) % pts.length], v = pts[(i + 1) % pts.length], to = (e) => { const l = Math.hypot(e[0] - p[0], e[1] - p[1]); return [p[0] + ((e[0] - p[0]) * r) / l, p[1] + ((e[1] - p[1]) * r) / l].map((n) => n.toFixed(1)).join(" "); };
      return `${i ? "L" : "M"}${to(u)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${to(v)}`;
    }).join("") + "Z";
    const cut = () => {
      const K = parseFloat(getComputedStyle(kvS).getPropertyValue("--k")) || 0;
      kvC.forEach((c, k) => {
        const w = c.offsetWidth, h = c.offsetHeight, d = K * h; if (!w || !h) return;
        const p = k ? [[d, 0], [w, 0], [w, h], [0, h]] : [[0, 0], [w, 0], [w - d, h], [0, h]];
        $(".kv__f", c).style.clipPath = $(".kv__b", c).style.clipPath = `path("${path(p, 16)}")`;
      });
    };
    cut(); new ResizeObserver(cut).observe(E); new ResizeObserver(cut).observe(L);
    kvC.forEach((c) => { c._a = 0; });
    const turn = (c, back) => {
      if (c.classList.contains("is-back") === back) return;
      c.classList.toggle("is-back", back); c._a += 180; $(".kv__in", c).style.setProperty("--ry", c._a + "deg");
      if (!RM) { c.classList.remove("is-turn"); c.offsetWidth; c.classList.add("is-turn"); }
    };
    const go = (n) => { on = n; kvC.forEach((c, k) => turn(c, k === n)); };
    const loop = (d = D) => { clearTimeout(tm); if (vis && !held && !RM) tm = setTimeout(() => { go((on + 1) % kvC.length); loop(); }, d); };
    kvC.forEach((c, k) => {
      c.addEventListener("click", () => { go(on === k ? -1 : k); loop(); });
      if (!FINE) return;
      c.addEventListener("pointerenter", () => { held = true; clearTimeout(tm); go(k); });
      c.addEventListener("pointerleave", () => { held = false; c.style.setProperty("--tx", "0deg"); c.style.setProperty("--ty", "0deg"); loop(); });
      if (!RM) c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--ty", ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg"); c.style.setProperty("--tx", (0.5 - (e.clientY - r.top) / r.height) * 10 + "deg"); });
    });
    if (!RM) kvS.classList.add("kvs--wait");
    whenVisible($(".kvs__in"), () => { vis = true; kvS.classList.remove("kvs--wait"); kvS.classList.add("is-live"); loop(on < 0 ? 4500 : D); }, () => { vis = false; kvS.classList.remove("is-live"); clearTimeout(tm); }, 0.3);
  }

  /* vidéo de fond : lecture seulement quand elle est à l'écran, image fixe si animations réduites */
  $$(".js-bgv").forEach((v) => {
    v.muted = true;
    if (RM) { v.removeAttribute("autoplay"); v.pause(); return; }
    whenVisible(v, () => { const p = v.play(); if (p) p.catch(() => {}); }, () => v.pause(), 0.05);
  });

  /* ---------- Accueil : secteurs ---------- */
  const stage = $(".sec__stage");
  if (stage) {
    const secImgs = $$(".sec__img"), bps = $$(".bpx", stage), secPanels = $$(".sec-panel"), secTabs = $$(".sec__tabs button");
    const giant = $(".js-giant"), wipe = $(".sec__wipe");
    const NAMES = ["Automobile", "Aéronautique", "Ferroviaire", "Énergie"];
    let secK = 0, busy = false, autoT = null, vis = false, paused = false, secWant = null;
    /* plan technique : balayage de scanner qui révèle le plan, puis repères qui se posent un à un */
    const read = $(".bpx__read");
    const drawBp = (bp) => {
      if (!bp) return;
      bp.classList.remove("is-drawn"); void bp.offsetWidth; bp.classList.add("is-drawn");
      if (RM || !read) return;
      const t0 = performance.now();
      const tick = (now) => { const p = Math.min(1, (now - t0) / 1800); read.textContent = p.toFixed(3); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    };
    /* loupe : le plan apparaît en orange et agrandi sous le curseur */
    const lens = $(".bpx__lens"), bpw = $(".sec__blueprint");
    if (lens && FINE && !RM) {
      stage.addEventListener("pointermove", (e) => {
        const act = $(".bpx.is-active .bpx__frame", stage); if (!act) return;
        const r = act.getBoundingClientRect(), w = bpw.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top, inside = x > -40 && y > -40 && x < r.width + 40 && y < r.height + 40;
        lens.classList.toggle("is-on", inside);
        if (!inside) return;
        const Z = 2.2;
        lens.style.translate = `${e.clientX - w.left}px ${e.clientY - w.top}px`;
        lens.style.backgroundImage = `url("${$(".bpx__img", act).currentSrc || $(".bpx__img", act).src}")`;
        lens.style.backgroundSize = `${r.width * Z}px ${r.height * Z}px`;
        lens.style.backgroundPosition = `${-x * Z + 90}px ${-y * Z + 90}px`;
      });
      stage.addEventListener("pointerleave", () => lens.classList.remove("is-on"));
    }
    const apply = (k) => {
      secImgs.forEach((e, i) => e.classList.toggle("is-active", i === k));
      bps.forEach((e, i) => e.classList.toggle("is-active", i === k));
      secPanels.forEach((e, i) => { e.classList.toggle("is-active", i === k); e.setAttribute("aria-hidden", i !== k); e.inert = i !== k; });
      secTabs.forEach((e, i) => e.setAttribute("aria-selected", i === k));
      if (giant) giant.textContent = NAMES[k];
      const nm = $(".bpx__name"); if (nm) nm.textContent = NAMES[k];
      drawBp(bps[k]);
    };
    const restart = () => {
      if (autoT) autoT.kill();
      secTabs.forEach((t) => (t.querySelector("b").style.transform = "scaleX(0)"));
      if (!hasG || RM) return;
      autoT = gsap.fromTo(secTabs[secK].querySelector("b"), { scaleX: 0 }, { scaleX: 1, duration: 7, ease: "none", paused: !vis || paused, onComplete: () => setSec(secK + 1) });
    };
    function setSec(k) {
      k = (k + 4) % 4;
      if (k === secK) return;
      if (busy) { secWant = k; return; }
      secK = k; secWant = null;
      apply(k);
      if (!RM) { busy = true; setTimeout(() => { busy = false; if (secWant !== null) setSec(secWant); }, 650); }
      restart();
    }
    secTabs.forEach((t, i) => t.addEventListener("click", () => setSec(i)));
    if (FINE) secTabs.forEach((t, i) => t.addEventListener("pointerenter", () => setSec(i)));
    /* l'écran technique pivote légèrement avec la souris (profondeur) */
    if (FINE && !RM) {
      const scr = $(".sec__blueprint");
      stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5; scr.style.transform = `perspective(1400px) rotateY(${dx * -7}deg) rotateX(${dy * 6}deg)`; });
      stage.addEventListener("pointerleave", () => { scr.style.transform = ""; });
    }
    /* téléphone : étiquettes sorties du dessin (au-dessus et en dessous), traits allongés jusqu'à la pièce */
    $$(".bpx__lead", stage).forEach((sv) => {
      const ln = $$("line", sv), y0 = ln.map((l) => l.getAttribute("y1")), tg = $$(".bpx__tag", sv.parentElement), t0 = tg.map((e) => e.style.getPropertyValue("--y"));
      const put = () => {
        const m = innerWidth <= 760;
        ln.forEach((l, i) => l.setAttribute("y1", m ? (y0[i] < 504 ? -70 : 1078) : y0[i]));
        tg.forEach((e, i) => e.style.setProperty("--y", m ? (parseFloat(t0[i]) < 50 ? "-11%" : "111%") : t0[i]));
      };
      put(); addEventListener("resize", put);
    });
    $(".sec__prev").addEventListener("click", () => setSec(secK - 1));
    $(".sec__next").addEventListener("click", () => setSec(secK + 1));
    stage.addEventListener("pointerenter", () => { paused = true; autoT && autoT.pause(); });
    stage.addEventListener("pointerleave", () => { paused = false; vis && autoT && autoT.resume(); });
    stage.addEventListener("focusin", () => { paused = true; autoT && autoT.pause(); });
    whenVisible(stage, () => { vis = true; if (!stage.dataset.drawn) { stage.dataset.drawn = 1; drawBp(bps[secK]); restart(); } !paused && autoT && autoT.resume(); }, () => { vis = false; autoT && autoT.pause(); }, 0.5);
    addEventListener("keydown", (e) => {
      if (!vis || body.classList.contains("menu-open") || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") setSec(secK + 1);
      if (e.key === "ArrowLeft") setSec(secK - 1);
    });
    let sx = null;
    stage.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") sx = e.clientX; });
    stage.addEventListener("pointerup", (e) => { if (sx == null) return; const d = e.clientX - sx; if (Math.abs(d) > 50) setSec(secK + (d < 0 ? 1 : -1)); sx = null; });
    if (FINE && !RM) stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
    });
    apply(0);
    if (hasG && !RM) gsap.fromTo(stage, { clipPath: "inset(6% 4% 0% 4% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "top 25%", scrub: true } });
  }

  /* ---------- Accueil : métiers (liste + scène, défilement auto, survol) ---------- */
  const mx = $(".mx");
  if (mx) {
    const btns = $$(".mx__list button", mx), slides = $$(".mx__slide", mx), stg = $(".mx__stage", mx), bars = btns.map((b) => $(".mx__bar b", b));
    let cur = 0, tw = null, seen = false, hold = false;
    const DUR = 6;
    const run = () => {
      if (!window.gsap || RM) return;
      tw && tw.kill(); bars.forEach((b) => gsap.set(b, { scaleX: 0 }));
      tw = gsap.fromTo(bars[cur], { scaleX: 0 }, { scaleX: 1, duration: DUR, ease: "none", paused: !seen || hold, onComplete: () => show(cur + 1) });
    };
    const show = (k) => {
      k = (k + slides.length) % slides.length;
      if (k !== cur) {
        const prev = slides[cur];
        prev.classList.remove("is-on"); prev.classList.add("is-out"); prev.setAttribute("aria-hidden", "true");
        setTimeout(() => prev.classList.remove("is-out"), 1150);
        slides[k].classList.add("is-on"); slides[k].removeAttribute("aria-hidden");
        stg.classList.remove("is-swap"); void stg.offsetWidth; stg.classList.add("is-swap");
        cur = k;
      }
      btns.forEach((b, i) => { b.setAttribute("aria-selected", i === cur); b.tabIndex = i === cur ? 0 : -1; });
      const ls = btns[cur].closest("ol");
      if (ls.scrollWidth > ls.clientWidth + 4) ls.scrollTo({ left: btns[cur].parentElement.offsetLeft - ls.offsetLeft - 2, behavior: RM ? "auto" : "smooth" });
      run();
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => show(i));
      if (FINE) b.addEventListener("pointerenter", () => show(i));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); btns[cur].focus(); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); btns[cur].focus(); }
      });
    });
    stg.addEventListener("pointerenter", () => { hold = true; tw && tw.pause(); });
    stg.addEventListener("pointerleave", () => { hold = false; stg.style.transform = ""; seen && tw && tw.resume(); });
    if (FINE && !RM) stg.addEventListener("pointermove", (e) => {
      const r = stg.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      stg.style.transform = `perspective(1600px) rotateY(${dx * 4}deg) rotateX(${-dy * 3}deg)`;
    });
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { mx.classList.add("in"); seen = true; !hold && tw && tw.resume(); } else { seen = false; tw && tw.pause(); }
    }), { threshold: Math.min(0.35, 0.3 * innerHeight / Math.max(1, mx.offsetHeight)) }).observe(mx);
    slides.forEach((s) => $$("img", s).forEach((i) => { const im = new Image(); im.src = i.src; }));
    show(0);
  }

  /* ---------- Expertises : schémas animés ---------- */
  const dashPrep = (el) => { const L = el.getTotalLength ? el.getTotalLength() : 400; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; return L; };
  const ANIMS = {
    gantt: (s) => gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
      .fromTo($$(".bar", s), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.9, ease: "expo.out", stagger: 0.12 })
      .fromTo($(".crit", s), { opacity: 0 }, { opacity: 1, duration: 0.4 }, "-=0.3")
      .fromTo($(".ms", s), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(3)" })
      .fromTo($(".today", s), { attr: { x1: 60, x2: 60 } }, { attr: { x1: 370, x2: 370 }, duration: 3.4, ease: "none" }, 0.2),
    control: (s) => { const p = $(".ctrl", s), L = dashPrep(p), c = $(".capa path", s), L2 = dashPrep(c);
      return gsap.timeline({ repeat: -1, repeatDelay: 1 })
        .fromTo(p, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: 2, ease: "power1.inOut" })
        .fromTo($$(".pts circle", s), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, stagger: 0.16, duration: 0.4, ease: "back.out(3)" }, 0)
        .to($(".ooc", s), { scale: 1.8, repeat: 3, yoyo: true, duration: 0.25, transformOrigin: "50% 50%" })
        .fromTo(c, { strokeDashoffset: L2 }, { strokeDashoffset: 0, duration: 0.6 })
        .fromTo($(".capa text", s), { opacity: 0 }, { opacity: 1, duration: 0.3 })
        .to($(".ooc", s), { attr: { cy: 168 }, duration: 0.8, ease: "expo.inOut" })
        .fromTo($(".hit", s), { scale: 3, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: 0.5 }, "<")
        .to($(".ooc", s), { attr: { cy: 92 }, duration: 0.01 }, "+=1.4"); },
    explode: (s) => gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 0.8, defaults: { duration: 1.4, ease: "expo.inOut" } })
      .fromTo($(".iso--a", s), { y: 30 }, { y: -36 }, 0).fromTo($(".iso--c", s), { y: -30 }, { y: 36 }, 0)
      .fromTo($(".iso--b", s), { scale: 0.96, transformOrigin: "50% 50%" }, { scale: 1.04 }, 0)
      .fromTo($(".dims", s), { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.8),
    loop: (s) => gsap.timeline()
      .add(gsap.fromTo($(".loop-spin", s), { rotation: 0 }, { rotation: 360, duration: 4, ease: "none", repeat: -1, svgOrigin: "240 170" }), 0)
      .add(gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
        .fromTo($(".ticket", s), { x: -50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 })
        .to($(".ticket", s), { x: 133, duration: 1, ease: "power2.inOut" })
        .to($(".ticket", s), { opacity: 0, scale: 0.3, transformOrigin: "50% 50%", duration: 0.3 })
        .to($(".loop-core", s), { scale: 1.2, transformOrigin: "50% 50%", yoyo: true, repeat: 1, duration: 0.25 }, "<")
        .set($(".ticket", s), { scale: 1 }), 0)
      .fromTo($$(".backlog rect", s), { opacity: 0, x: -10 }, { opacity: 1, x: 0, stagger: 0.08, duration: 0.4 }, 0),
  };
  $$("[data-anim]").forEach((svg) => {
    if (!hasG || RM) return;
    let tl = null;
    whenVisible(svg, () => { if (!tl) tl = ANIMS[svg.dataset.anim](svg); else tl.play(); }, () => tl && tl.pause(), 0.2);
    const box = svg.closest(".xp__visual");
    if (box && FINE) {
      box.addEventListener("pointermove", (e) => { const r = box.getBoundingClientRect(); box.style.setProperty("--cx", ((e.clientX - r.left) / r.width) * 100 + "%"); box.style.setProperty("--cy", ((e.clientY - r.top) / r.height) * 100 + "%"); box.style.transform = `perspective(1200px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 10}deg) rotateX(${-((e.clientY - r.top) / r.height - 0.5) * 8}deg)`; });
      box.addEventListener("pointerleave", () => (box.style.transform = ""));
    }
  });

  /* ---------- Secteurs : plans techniques ---------- */
  $$(".sector").forEach((sec) => {
    const svg = $(".sector__bp", sec), img = $(".sector__media img", sec);
    if (!hasG || RM) return;
    const paths = $$(".bp-d", svg);
    paths.forEach((p) => { const L = p.getTotalLength ? p.getTotalLength() : 600; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    ScrollTrigger.create({ trigger: sec, start: "top 65%", once: true, onEnter: () => gsap.to(paths, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut", stagger: 0.12 }) });
    gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
    gsap.fromTo($(".sector__big", sec), { yPercent: 30 }, { yPercent: -30, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$(".split__img img, .strat__img img, .adapt__img img").forEach((im) => {
    if (!hasG || RM) return;
    gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- À propos : radar ---------- */
  const scope = $(".radar__scope");
  if (scope) {
    const ticks = $(".rd-ticks");
    let h = "";
    for (let i = 0; i < 72; i++) { const a = (i * 5 * Math.PI) / 180, r2 = i % 6 === 0 ? 262 : 272; h += `<line x1="${300 + Math.sin(a) * 280}" y1="${300 - Math.cos(a) * 280}" x2="${300 + Math.sin(a) * r2}" y2="${300 - Math.cos(a) * r2}"/>`; }
    ticks.innerHTML = h;
    const blips = $$(".blip"), items = $$(".radar__list li");
    const BA = blips.map((b) => parseFloat(b.style.getPropertyValue("--a")));
    let sel = 0, last = -1, held = false, until = 0, lock = 0, hx = -1, hy = -1;
    const select = (i) => {
      sel = i;
      items.forEach((li, k) => { li.classList.toggle("is-sel", k === i); $("button", li).setAttribute("aria-expanded", k === i); });
      blips.forEach((b, k) => b.classList.toggle("on", k === i));
    };
    /* clic ou toucher : l'engagement reste ouvert un moment, puis le radar reprend */
    const pick = (i) => { until = performance.now() + 9000; select(i); };
    items.forEach((li, i) => $("button", li).addEventListener("click", () => pick(i)));
    blips.forEach((b, i) => b.addEventListener("click", () => pick(i)));
    /* survol : seul un vrai mouvement de souris compte, pas le glissement de la liste sous le curseur */
    [items, blips].forEach((set) => set.forEach((el, i) => {
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse" || (e.clientX === hx && e.clientY === hy)) return;
        hx = e.clientX; hy = e.clientY; held = true;
        const n = performance.now(); if (i === sel || n < lock) return;
        lock = n + 480; select(i);
      });
      el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { held = false; until = performance.now() + 1500; } });
    }));
    select(0);
    const setSweep = (a) => {
      scope.style.setProperty("--sw", a + "deg");
      const m = a % 360;
      let cur = -1; BA.forEach((ba, i) => { if (m >= ba) cur = i; });
      if (cur >= 0 && cur !== last) { last = cur; if (!held && performance.now() > until) select(cur); }
    };
    if (hasG && !RM) {
      const t = { a: 0 };
      const tw = gsap.to(t, { a: 360, duration: 22, ease: "none", repeat: -1, onUpdate: () => setSweep(t.a), paused: true });
      whenVisible(scope, () => tw.play(), () => tw.pause(), 0.2);
    } else setSweep(20);
  }

  /* ---------- Valeurs : image qui suit le curseur ---------- */
  const flt = $(".dna__float"), fltImg = flt && $("img", flt);
  if (flt && FINE && !RM) {
    let fx = 0, fy = 0, tx = 0, ty = 0;
    $$(".vals__l li").forEach((li) => {
      li.addEventListener("pointerenter", () => { fltImg.src = li.dataset.img; flt.classList.add("on"); });
      li.addEventListener("pointerleave", () => flt.classList.remove("on"));
      const im = new Image(); im.src = li.dataset.img;
    });
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function follow() { fx += (tx - fx) * 0.12; fy += (ty - fy) * 0.12; if (flt.classList.contains("on")) { flt.style.left = fx + 120 + "px"; flt.style.top = fy + "px"; } requestAnimationFrame(follow); })();
  }

  /* ---------- Carrières : process horizontal ---------- */
  const track = $(".eng__track");
  if (track) {
    const fDraw = $(".flow__draw"), fDot = $(".flow__dot"), fSvg = $(".flow__line");
    const fL = fDraw.getTotalLength();
    fDraw.style.strokeDasharray = fL;
    const setFlow = (p) => {
      fDraw.style.strokeDashoffset = fL * (1 - p);
      const pt2 = fDraw.getPointAtLength(fL * p), sr = fSvg.getBoundingClientRect(), tr = track.getBoundingClientRect();
      fDot.style.transform = `translate(${sr.left - tr.left + (pt2.x / 1200) * sr.width}px, ${sr.top - tr.top + (pt2.y / 160) * sr.height}px)`;
    };
    if (hasG && !RM) {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 761px)", () => {
        const dist = () => track.scrollWidth - innerWidth;
        const tw = gsap.to(track, { x: () => -dist(), ease: "none", scrollTrigger: { trigger: ".eng__pin", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, onUpdate: (s) => setFlow(s.progress) } });
        $$(".step").forEach((st) => ScrollTrigger.create({ trigger: st, containerAnimation: tw, start: "left 70%", toggleClass: "on" }));
      });
      mm.add("(max-width: 760px)", () => { $$(".step").forEach((st) => ScrollTrigger.create({ trigger: st, start: "top 75%", toggleClass: "on" })); });
    } else { setFlow(1); $$(".step").forEach((s) => s.classList.add("on")); }
  }

  /* ---------- Carrières : filtre des offres ---------- */
  const jobs = $$(".jobs li");
  if (jobs.length) {
    const q = $("#job-q"), chips = $$(".chips .chip"), none = $(".jobs__none"), cnt = $(".js-jobcount");
    const MAIN = ["Guyancourt", "Vélizy-Villacoublay", "Lardy"];
    let city = "";
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const run = () => {
      const t = norm(q.value.trim());
      let n = 0;
      jobs.forEach((li) => {
        const c = li.dataset.city;
        const okCity = !city || (city === "autres" ? !MAIN.includes(c) : c === city);
        const ok = okCity && (!t || norm(li.textContent).includes(t));
        li.hidden = !ok; if (ok) n++;
      });
      none.hidden = n > 0; cnt.textContent = n;
    };
    q.addEventListener("input", run);
    chips.forEach((c) => c.addEventListener("click", () => { city = c.dataset.city; chips.forEach((k) => k.classList.toggle("is-on", k === c)); run(); }));
  }

  /* ---------- FAQ ---------- */
  const qas = $$(".qa");
  if (qas.length) {
    const q = $("#faq-q"), chips = $$(".faq__cats .chip"), heads = $$(".faq__h"), none = $(".faq__none");
    let cat = "";
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const run = () => {
      const t = norm(q.value.trim());
      let n = 0;
      qas.forEach((d) => { const ok = (!cat || d.dataset.cat === cat) && (!t || norm(d.textContent).includes(t)); d.hidden = !ok; if (ok) n++; if (t && ok) d.open = true; });
      heads.forEach((h) => (h.hidden = !qas.some((d) => d.dataset.cat === h.dataset.cat && !d.hidden)));
      none.hidden = n > 0;
    };
    q.addEventListener("input", run);
    chips.forEach((c) => c.addEventListener("click", () => { cat = c.dataset.cat; chips.forEach((k) => k.classList.toggle("is-on", k === c)); run(); }));
    qas.forEach((d) => d.addEventListener("toggle", () => { if (d.open) qas.forEach((o) => o !== d && !q.value && (o.open = false)); }));
  }

  /* ---------- Contact ---------- */
  const ct = $(".contact");
  if (ct && FINE && !RM) ct.addEventListener("pointermove", (e) => { const r = ct.getBoundingClientRect(); ct.style.setProperty("--gx", e.clientX - r.left + "px"); ct.style.setProperty("--gy", e.clientY - r.top + "px"); });
  $$("[data-topic]").forEach((a) => a.addEventListener("click", () => { const r = $(`.form__topics input[value="${a.dataset.topic}"]`); if (r) r.checked = true; }));
  const form = $(".form");
  if (form) {
    const status = $(".form__status");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      $$("[required]", form).forEach((f) => {
        const bad = f.type === "checkbox" ? !f.checked : !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
        (f.closest(".field") || f.closest(".check")).classList.toggle("err", bad);
        f.setAttribute("aria-invalid", bad);
        if (bad && ok) { f.focus(); ok = false; }
      });
      if (!ok) { status.textContent = "Merci de compléter les champs obligatoires."; return; }
      const btn = $("button[type=submit] span", form);
      btn.textContent = "Envoi…";
      btn.closest("button").disabled = true;
      const data = new FormData(form);
      const objet = data.get("objet") || "";
      const body = encodeURIComponent(
        "Objet : " + objet + "\nNom : " + (data.get("prenom") || "") + " " + (data.get("nom") || "") +
        "\nEntreprise : " + (data.get("entreprise") || "") + "\nFonction : " + (data.get("fonction") || "") +
        "\nEmail : " + (data.get("email") || "") + "\nTéléphone : " + (data.get("tel") || "") +
        "\n\n" + (data.get("message") || "")
      );
      window.location.href = "mailto:contact@synappco.com?subject=" + encodeURIComponent(objet ? "Contact SynAppco — " + objet : "Contact site SynAppco") + "&body=" + body;
      status.textContent = "Votre messagerie s’ouvre pour envoyer le message à contact@synappco.com.";
      btn.textContent = "Envoyer";
      btn.closest("button").disabled = false;
    });
  }

  /* ---------- Pied de page & boucles ---------- */
  if (hasG && !RM) {
    const loops = () => $$(".gallery__row").flatMap((e) => e.getAnimations());
    gsap.ticker.add(() => { const r = 1 + Math.min(Math.abs(S.vel || 0) * 0.1, 4); loops().forEach((a) => (a.playbackRate = r)); });
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    addEventListener("load", () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  }
})();

/* ---------- Accueil : globe animé (accompagnement international) ----------
   Continents : Natural Earth 1:110m (domaine public), masque 300 x 150 encodé en base64.
   Les liaisons sont illustratives, elles ne représentent pas d'implantations. */
(() => {
  const cv = document.querySelector(".mx__globe");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  const slide = cv.closest(".mx__slide");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const D = Math.PI / 180, W = 300, H = 150;
  const bin = atob("AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP4PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P//w5n//wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALj///P/////fwAAAAAAAAAAAAAABwAAAAAAAAAAAAAAAAAAAADA//+H/////38AAID5DwAAAAAAAPgBAAAAAAAAAAAAAAAAAAAAOPP/x///////AwAA8AMAAAAAAAAAwAEAAAAAAAAAAAAAAAAAHABA8B/4/////z8AAAAcAAAAAAAAAAA4AAAAAAAAAAAAAAAAAHDO4DBgAP//////AQAAAAAAAADgBwAA+P8AAAAAAAAAAAAAAAAAgB/M/gcAwP///x8AAAAAAAAA4AEAwP//DwAAPgAAAAAAAAAAAPwBADwAAAD4////AQAAAAAAAIADAMD///8AAAABAAAAAAAAAADA/zXe+DcAAP///wcAAAAAAAAAHAAD/v////8BPAAAABAAAAAAAJj/h43/PwDw////AAAAAAAAAOABvP//////P///AAAAAID/DwAI8P/Bwf8fAP///wcAAACAfwAAAMD3//////////8HAMD//////////////////////////wAA/L8bhgAAAAAAAAAAAIAA+P////////////////////////8DAAB3AAAIAAAAAAAAAAAAAAD4////////////////////////HwAAcAAAQAAAAAAAAAAAAAAAgf////////////////////////8AB3gAAAAAAAAAAAAAAAAAAAAA8P////////884A+A/wCAHwAA/Of//v////////////////9/AOD/////////AwD4APAHAAAAAPAf/////////////////////wcA/////////w8APgAAfgAAAADA//D///////////////////sPAPD/9/////9/AOAPAAADAAAAAPwf///////////////////gHwAA+BPA/////wcA/hgAAAAAAADA/8H///////////////8/BwMAAAA4APD/////AeD/AwAAAAAABpAP/P//////////////BwAcAAAAQAIA+P///38A/H8AAAAAAOAA9vD//////////////z8A8AMAAIADAAD/////P8D/DwAAAAAADqAD////////////////AAAfAAAAAAAA4P////8f//8DAAAAAJgBBv///////////////w8A8AAAAAAAAID8//////P/fwAAAADAPfj/////////////////FwAHAAAAAAAAgP////8///8HAAAAAMzn//////////////////8BMAAAAAAAAAD4////////XwAAAAAAfP//////////////////NwAAAAAAAAAAAP///////yMMAAAAAAD8/////////////////38DAAAAAAAAAABA////////4AMAAAAA/P//////////////////FwAAAAAAAAAAAPz//////w84AAAAAAD//////////////////z8BAAAAAAAAAACA////////CQAAAAAA4P//f8Z//P//////////AQAAAAAAAAAAAPj//////zsAAAAAAAD+z/9D/uH//////////w8BAAAAAAAAAADA//////+PAAAAAAAA4N/5P4Af//////////9/cAAAAAAAAAAAAPz/////fwAAAAAAAPwfOP4B8MP/////////f4ADAAAAAAAAAADA//////8HAAAAAACA/wDOPx9/+P////////8DCAAAAAAAAAAAAPj/////DwAAAAAAAPgDgjz//8f///////+/H4AAAAAAAAAAAACA//////8AAAAAAADAPwCI8f9/+P///////8ABCAAAAAAAAAAAAPD/////BwAAAAAAAPgBYDD//4f///////8fGMAAAAAAAAAAAAAA/////38AAAAAAAAAgn8Awf///////////4cDBwAAAAAAAAAAAOD/////BwAAAAAAAGD/BwAA//////////8/OH4AAAAAAAAAAAAA+P///x8AAAAAAAAA/38AAPD//////////wP4AAAAAAAAAAAAAAD/////AAAAAAAAAPj/DwCA//////////9/wAAAAAAAAAAAAAAA4P///wcAAAAAAADA//+HB/j//////////wcIAAAAAAAAAAAAAADy//8/AAAAAAAAAPz///3///////////9/AAAAAAAAAAAAAAAAQP9/BAIAAAAAAADA//////8//////////w8AAAAAAAAAAAAAAADo/wFgAAAAAAAAAP///////+f///////9/AAAAAAAAAAAAAAAAgP0fAAYAAAAAAAD4//////N//P///////wMAAAAAAAAAAAAAAACQ/wFAAAAAAAAAwP////9//g/8//////8/AAAAAAAAAAAAAAAAAPIfAAAAAAAAAAD+/////+f/GcD//////wkAAAAAAAAAAAAAAABA/gEAAAAAAAAA4P///////P8H+P////9HAAAAAAAAAAAAAAAAAMAfABwAAAAAAAD//////5///wD///3/DwAAAAAAAAAAAAAAAAAA/IEDBgAAAAAA8P//////+f8H4P+H/ycAAAAAAAAAAAAQAAAAAMA/HAAEAAAAAAD//////x//PwD4P/A/AgAAAAAAAAAAAAAAAAAA+OcB4AEAAAAA8P//////8f8BgP8A/yMAAAAAAAAAAAAAAAAAAAD8DwAAAAAAAAD//////z/+DwD4B+B/AAwAAAAAAAAAAAAAAAAAAP8AAAAAAAAA8P//////xz8AgD8A+g/AAAAAAAAAAAAAAAAAAAAA/gEAAAAAAAD////////8AADwAYD/AQQAAAAAAAAAAAAAAAAAAIAPAAAAAAAA8P//////3wMAAB8A8B+AAQAAAAAAAAAAAAAAAAAA4AAAAAAAAAD///////8DAADwAQD5AQAAAAAAAAAAAAAAAAAAAAAMoAEAAAAA4P//////PxgAAB4AEB8ABAAAAAAAAAAAAAAAAAAAgIH/BwAAAAD8////////AADgAABhABAAAAAAAAAAAAAAAAAAAACw/X8AAAAAgP///////w8AACQAEAAABAAAAAAAAAAAAAAAAAAAAOT/HwAAAAD4////////AAAAAwACAHAAAAAAAAAAAAAAAAAAAAAA/v8DAAAAAP7//////wcAACAAYAAIBgAAAAAAAAAAAAAAAAAAAOD//wMAAADAP/z///9/AAAAAAAMwAEAAAAAAAAAAAAAAAAAAAAA/P9/AAAAAAAA/v///wMAAAAAzAAOAAAAAAAAAAAAAAAAAAAAAOD//w8AAAAAAMD///8fAAAAAIAN+AAAAAAAAAAAAAAAAAAAAAAA////AAAAAAAA/P///wAAAAAA8OEPAAAAAAAAAAAAAAAAAAAAAPj//w8AAAAAAMD///8DAAAAAAAO/iwBAAAAAAAAAAAAAAAAAACA////AwAAAAAA/v//HwAAAAAA4OAPAAEAAAAAAAAAAAAAAAAAAPj///8BAAAAAMD///8AAAAAAAAcfA4wAQAAAAAAAAAAAAAAAACA/////wEAAAAA/P//DwAAAAAAgMPnAPsAAAAAAAAAAAAAAAAAAPz///8/AAAAAID//38AAAAAAAAwAAjAfwAAAAAAAAAAAAAAAADA/////w8AAAAA8P//AwAAAAAAAAIAAOCPAQAAAAAAAAAAAAAAAPj/////AQAAAAD//38AAAAAAADABQAA/gEAAAAAAAAAAAAAAAAA/////x8AAAAA4P//BwAAAAAAAOABAOAbAAAAAAAAAAAAAAAAAPD/////AQAAAAD+/38AAAAAAAAAAEAAEAMAAAAAAAAAAAAAAAAA/v///w8AAAAA4P//BwAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAOD///9/AAAAAAD+//8AAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAA/P///wMAAAAA4P//DwAAAAAAAAAAgA8BAAAAAAAAAAAAAAAAAMD///8/AAAAAAD////AAAAAAAAAAAB8MAAAAAAAAAAAAAAAAAAA+P///wMAAAAA8P//Dw4AAAAAAAAA/AcHAAAAAAAAAAAAAAAAAAD///8/AAAAAID////4AAAAAAAAAOD/+QAAAgAAAAAAAAAAAAAAwP///wEAAAAA8P//gwcAAAAAAAAA/78PAAAAAAAAAAAAAAAAAAD4//8fAAAAAAD//w94AAAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAP///wEAAAAA4P9/gAcAAAAAAADA//8fAAAAAAAAAAAAAAAAAADw//8PAAAAAAD+/wc8AAAAAAAAgP///wOAAAAAAAAAAAAAAAAAgP///wAAAAAAwP//wAMAAAAAAAD+//9/AAAAAAAAAAAAAAAAAAD4//8BAAAAAAD8/w88AAAAAAAA4P///w8AAAAAAAAAAAAAAAAAgP//BwAAAAAAwP9/gAEAAAAAAAD+////AQAAAAAAAAAAAAAAAAD4/z8AAAAAAAD8/wEAAAAAAAAA4P///z8AAAAAAAAAAAAAAAAAgP//AwAAAAAAgP8fAAAAAAAAAAD+////AwAAAAAAAAAAAAAAAAD4/x8AAAAAAAD4/wEAAAAAAAAA4P///z8AAAAAAAAAAAAAAAAAwP//AQAAAAAAAP8PAAAAAAAAAAD8////AwAAAAAAAAAAAAAAAAD8/w8AAAAAAADgfwAAAAAAAAAAwP///z8AAAAAAAAAAAAAAAAAwP9/AAAAAAAAAP4DAAAAAAAAAAD8H///AQAAAAAAAAAAAAAAAAD8/wMAAAAAAADgHwAAAAAAAAAAwD/A/x8AAAAAAAAAAAAAAAAAwP8fAAAAAAAAAAwAAAAAAAAAAAA8AOj/AAAAAAAAAAAAAAAAAAD8PwAAAAAAAAAAAAAAAAAAAAAAAAAA/gcAQAAAAAAAAAAAAAAA4P8HAAAAAAAAAAAAAAAAAAAAAAAAAMB/AAAIAAAAAAAAAAAAAAD+PwAAAAAAAAAAAAAAAAAAAAAAAAAA+AMAAAEAAAAAAAAAAAAA4H8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAD+AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAA8A8AAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAGAAAAAAAAAAAAAAD/AQAAAAAAAAAAAAAAAAAAAAAAAAAAgAEAcAAAAAAAAAAAAAAA4A8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAAAAAAB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgAAAAAAAAAAAAAA+AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAB/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAQAAAAAAAAAAAAAAPgAAgAA8PJD8AAAAAAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAP+fA+D///////8PAAAAAAAAAAAAAAAAAADoAQAAAAAAAAAAAAz///+A//////////8AAAAAAAAAAAAAAAAAwD8AAAAAAAAA4w/8////h////////////wAAAAAAAAAAAAAAAADfBwAAAAAg+////////3/8////////////DwAAAAAAAAAA4AAAAHwAAAAAgP////////////////////////8AAAAAAAAAAAD//z//BwAAAAD+////////////////////////AwAAAADA////zP///x8AAAAA8P///////////////////////w8AAAAA8P////////8PAAAAAPz///////////////////////8/AAAAwPf/////////DwAAAAD//////////////////////////wcAAMDw/////////x8AAOAB////////////////////////////AAAAAID/////////A4CAPwD8/////////////////////////wAAAAAA/P////////8PAAwA/v////////////////////////8PAAAAAPz////////////A/////////////////////////////wMAAADA////////////////////////////////////////////BwAcAPD//////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
  const land = (i, j) => { const q = j * W + i; return (bin.charCodeAt(q >> 3) >> (q & 7)) & 1; };

  /* Points de terre répartis régulièrement sur la sphère : [sinLat, cosLat, sinLon, cosLon] */
  const P = [];
  for (let j = 0; j < H; j++) {
    const lat = 90 - (j + 0.5) * 1.2;
    if (lat < -58) break;
    const c = Math.cos(lat * D), n = Math.max(1, Math.round(W * c));
    for (let k = 0; k < n; k++) {
      const u = (k + (j % 2 ? 0.5 : 0)) / n;
      if (land(Math.min(W - 1, Math.floor(u * W)), j)) {
        const lon = (u * 360 - 180) * D;
        P.push(Math.sin(lat * D), c, Math.sin(lon), Math.cos(lon));
      }
    }
  }

  const vec = (lat, lon) => { const c = Math.cos(lat * D); return [c * Math.sin(lon * D), Math.sin(lat * D), c * Math.cos(lon * D)]; };
  const HOME = vec(47, 2.5);
  const ENDS = [[40, -75], [34, -6], [52, 20], [-23, -47], [25, 55], [35, 137], [13, 78], [59, 17], [-29, 27], [31, 118], [19, -99]].map((p) => vec(p[0], p[1]));
  /* Arc de grand cercle surélevé, échantillonné une fois pour toutes */
  const N = 56;
  const ARCS = ENDS.map((b, i) => {
    const w = Math.acos(HOME[0] * b[0] + HOME[1] * b[1] + HOME[2] * b[2]), s = Math.sin(w), lift = 0.06 + w * 0.17, pts = [];
    for (let k = 0; k <= N; k++) {
      const t = k / N, m = Math.sin((1 - t) * w) / s, n = Math.sin(t * w) / s, r = 1 + Math.sin(Math.PI * t) * lift;
      pts.push([(HOME[0] * m + b[0] * n) * r, (HOME[1] * m + b[1] * n) * r, (HOME[2] * m + b[2] * n) * r]);
    }
    return { pts, off: i * 0.62, end: b };
  });
  const CYC = 6.8;

  let w = 0, h = 0, R = 0, cx = 0, cy = 0, lon0 = -28, tilt = 24, vel = 0, drag = null, t0 = 0, last = 0, raf = 0, seen = false, stopAt = 0;
  const size = () => {
    const r = [cv.clientWidth, cv.clientHeight], d = Math.min(devicePixelRatio || 1, 2);
    if (!r[0]) return;
    w = r[0]; h = r[1]; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    R = Math.min(w * 0.45, h * 0.46); cx = w / 2; cy = R + Math.max(20, h * 0.05);
  };
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

  const draw = (T) => {
    const intro = RM ? 1 : ease(T / 1.8), r = R * (0.82 + 0.18 * intro);
    const sl = Math.sin(lon0 * D), cl = Math.cos(lon0 * D), st = Math.sin(tilt * D), ct = Math.cos(tilt * D);
    const proj = (v) => {
      const x = v[0] * cl - v[2] * sl, z = v[2] * cl + v[0] * sl;
      return [cx + r * x, cy - r * (v[1] * ct - z * st), v[1] * st + z * ct, x * x + (v[1] * ct - z * st) ** 2];
    };
    ctx.clearRect(0, 0, w, h);

    /* Halo et sphère */
    let g = ctx.createRadialGradient(cx, cy, r * 0.92, cx, cy, r * 1.28);
    g.addColorStop(0, `rgba(255,127,0,${0.3 * intro})`); g.addColorStop(0.35, `rgba(255,127,0,${0.09 * intro})`); g.addColorStop(1, "rgba(255,127,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.28, 0, 7); ctx.fill();
    g = ctx.createRadialGradient(cx - r * 0.42, cy - r * 0.5, r * 0.05, cx, cy, r * 1.05);
    g.addColorStop(0, "#3b3b3f"); g.addColorStop(0.5, "#1d1d20"); g.addColorStop(1, "#0b0b0c");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(255,160,70,${0.45 * intro})`; ctx.stroke();

    /* Méridiens et parallèles */
    ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.beginPath();
    const line = (f) => { let on = false; for (let k = 0; k <= 72; k++) { const p = proj(f(k / 72)); if (p[2] > 0) { on ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); on = true; } else on = false; } };
    for (let a = -180; a < 180; a += 30) line((u) => vec(u * 180 - 90, a));
    for (let a = -60; a <= 60; a += 30) line((u) => vec(a, u * 360 - 180));
    ctx.stroke();

    /* Continents, éclairés depuis le haut à gauche */
    const B = [[], [], [], [], [], []], lim = intro * 1.02;
    for (let i = 0; i < P.length; i += 4) {
      const sn = P[i + 2] * cl - P[i + 3] * sl, cs = P[i + 3] * cl + P[i + 2] * sl;
      const x = P[i + 1] * sn, zz = P[i + 1] * cs, z = P[i] * st + zz * ct;
      if (z < 0.03) continue;
      const y = P[i] * ct - zz * st;
      if (!RM && 1 - z > lim) continue;
      const li = Math.max(0, x * -0.42 + y * 0.5 + z * 0.75);
      B[Math.min(5, Math.floor(li * 6.2))].push(cx + r * x, cy - r * y, z);
    }
    const dot = r * 0.0074;
    B.forEach((b, q) => {
      ctx.fillStyle = `rgba(255,${248 - (5 - q) * 7},${238 - (5 - q) * 16},${0.2 + q * 0.15})`;
      ctx.beginPath();
      for (let i = 0; i < b.length; i += 3) { const s = dot * (0.5 + 0.5 * b[i + 2]); ctx.moveTo(b[i] + s, b[i + 1]); ctx.arc(b[i], b[i + 1], s, 0, 7); }
      ctx.fill();
    });

    /* Liaisons */
    ctx.lineCap = "round";
    const at = T - 1.2;
    ARCS.forEach((a) => {
      const loc = RM ? 3 : at - a.off;
      if (loc < 0) return;
      const c = RM ? 3 : loc % CYC, head = RM ? 1 : ease(c / 2.2), tail = RM ? 0 : ease((c - 3.6) / 2.2);
      if (tail >= 1) return;
      const k0 = Math.floor(tail * N), k1 = Math.floor(head * N);
      let prev = null;
      for (let k = k0; k <= k1; k++) {
        const p = proj(a.pts[k]), vis = p[2] > 0 || p[3] > 1;
        if (prev && vis) {
          ctx.strokeStyle = `rgba(255,${127 + 50 * (k / N)},${60 * (k / N)},${0.35 + 0.6 * (k / N)})`; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        }
        prev = vis ? p : null;
      }
      if (head < 1 && prev) { ctx.fillStyle = "rgba(255,127,0,.35)"; ctx.beginPath(); ctx.arc(prev[0], prev[1], 6, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(prev[0], prev[1], 2.2, 0, 7); ctx.fill(); }
      const e = proj(a.end);
      if (head > 0.98 && e[2] > 0.05) {
        const f = RM ? 0.4 : ((c - 1.6) % 1.6) / 1.6;
        ctx.strokeStyle = `rgba(255,127,0,${0.8 * (1 - f) * (1 - tail)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(e[0], e[1], 3 + f * 13, 0, 7); ctx.stroke();
        ctx.fillStyle = `rgba(255,127,0,${1 - tail})`; ctx.beginPath(); ctx.arc(e[0], e[1], 3, 0, 7); ctx.fill();
      }
    });
    const o = proj(HOME);
    if (o[2] > 0.05) {
      const f = RM ? 0.3 : (T % 2) / 2;
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - f)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(o[0], o[1], 4 + f * 18, 0, 7); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(o[0], o[1], 3.6, 0, 7); ctx.fill();
    }
  };

  const loop = (n) => {
    raf = 0;
    const now = n / 1000, dt = Math.min(0.05, now - last || 0.016); last = now;
    if (!drag) { vel += (5.5 - vel) * Math.min(1, dt * 1.6); lon0 += vel * dt; tilt += (24 - tilt) * Math.min(1, dt * 0.8); }
    draw(now - t0);
    const on = slide.classList.contains("is-on");
    if (seen && (on || now < stopAt)) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && seen && !RM) { last = performance.now() / 1000; raf = requestAnimationFrame(loop); } };

  let was = false;
  const sync = () => {
    const on = slide.classList.contains("is-on");
    if (on && !was) { if (RM) { lon0 = 8; size(); draw(9); } else { t0 = performance.now() / 1000; lon0 = -30; vel = 34; size(); } }
    if (!on && was) stopAt = performance.now() / 1000 + 1.2;
    was = on; wake();
  };
  new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ["class"] });
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; wake(); }).observe(cv.closest(".mx__stage"));
  new ResizeObserver(() => { size(); if (RM) { lon0 = 8; draw(9); } }).observe(cv);

  /* Rotation à la souris ou au doigt */
  cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.classList.add("is-drag"); });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const k = 57 / (R || 1), dx = e.clientX - drag.x;
    lon0 -= dx * k; vel = Math.max(-90, Math.min(90, -dx * k * 40)); tilt = Math.max(-50, Math.min(65, tilt + (e.clientY - drag.y) * k));
    drag = { x: e.clientX, y: e.clientY };
    if (RM) draw(9);
  });
  const up = () => { drag = null; cv.classList.remove("is-drag"); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  size(); sync();
})();

/* ---------- Accueil : kanban animé (management agile) ---------- */
(() => {
  const ag = document.querySelector(".ag");
  if (!ag) return;
  const slide = ag.closest(".mx__slide"), cards = [...ag.querySelectorAll(".ag__card")];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cols = [[0, 1], [2, 3], [4]], tm = 0, seen = false;
  const place = () => cols.forEach((c, x) => c.forEach((n, y) => { const s = cards[n]; s.style.setProperty("--x", x); s.style.setProperty("--y", y); s.dataset.c = x; }));
  const step = () => {
    if (cols[2].length >= 3) {
      /* Fin de sprint : les cartes livrées partent, de nouvelles arrivent */
      const out = cols[2].splice(0);
      out.forEach((n) => cards[n].classList.add("is-off"));
      setTimeout(() => {
        out.forEach((n) => { cards[n].classList.add("is-jump"); cols[0].push(n); });
        place(); void ag.offsetWidth;
        out.forEach((n, i) => { cards[n].classList.remove("is-jump"); setTimeout(() => cards[n].classList.remove("is-off"), 90 * i); });
      }, 520);
      return;
    }
    const from = cols[1].length >= 2 || !cols[0].length ? 1 : 0, n = cols[from].shift();
    cols[from + 1].push(n);
    cards[n].classList.add("is-move"); place();
    setTimeout(() => cards[n].classList.remove("is-move"), 760);
  };
  const sync = () => {
    const on = !RM && seen && slide.classList.contains("is-on");
    if (on && !tm) tm = setInterval(step, 1250);
    if (!on && tm) { clearInterval(tm); tm = 0; }
  };
  place();
  new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ["class"] });
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; sync(); }).observe(slide.parentElement);
})();

/* ---------- Accueil : « Le vent a tourné » ----------
   Des particules de vent s'assemblent au fil du défilement en trois schémas 3D
   (robot, éolienne, engrenage contrôlé au laser), puis repartent avec le vent. */
(() => {
  const vz = document.querySelector(".vz");
  if (!vz || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = vz.querySelector(".vz__cv"), g = cv.getContext("2d");
  if (!g) return;
  vz.classList.add("vz--on");
  const items = [...vz.querySelectorAll(".vz__list li")];
  const box = document.createElement("div"); box.className = "vz__tags"; box.setAttribute("aria-hidden", "true"); vz.querySelector(".vz__pin").append(box);
  const { sin, cos, PI, min, max, abs, hypot, floor, random } = Math;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  /* --- petites matrices 3 x 4 --- */
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return r; };
  const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
  const RX = (a) => [1, 0, 0, 0, 0, cos(a), -sin(a), 0, 0, sin(a), cos(a), 0];
  const RY = (a) => [cos(a), 0, sin(a), 0, 0, 1, 0, 0, -sin(a), 0, cos(a), 0];
  const RZ = (a) => [cos(a), -sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, 1, 0];
  const ap = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

  /* --- volumes : faces orientées (rendu ombré) + arêtes (cibles des particules) --- */
  const MAT = { w: [240, 240, 243], o: [255, 127, 0], d: [74, 75, 81], s: [166, 169, 176], k: [40, 40, 44] };
  const mk = () => {
    const S = [], F = [], L = [];
    const seg = (a, b, p, d = 1, hot = 0) => S.push([...a, ...b, p, d, hot]);
    const wire = (a, b, p, d = 0.3) => { L.push([...a, ...b, p]); seg(a, b, p, d); };
    const face = (pts, c, p, m, o = {}) => {
      const [A, B, C] = [pts[0], pts[1], pts[2]], u = B.map((v, i) => v - A[i]), v = C.map((v, i) => v - A[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...n) || 1; n = n.map((x) => x / l);
      const g0 = [0, 1, 2].map((i) => pts.reduce((q, e) => q + e[i], 0) / pts.length);
      if (((g0[0] - c[0]) * n[0] + (g0[1] - c[1]) * n[1] + (g0[2] - c[2]) * n[2]) * (o.inv ? -1 : 1) < 0) n = n.map((x) => -x);
      F.push({ pts, n, c: g0, p, m: MAT[m], b: o.b || 0, holes: o.holes, hot: m === "o", e: o.e || pts.map((_, i) => [i, (i + 1) % pts.length]) });
    };
    const ring = (ax, c, r, h, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, u = r * cos(a), v = r * sin(a); return ax === "y" ? [c[0] + u, c[1] + h, c[2] + v] : [c[0] + u, c[1] + v, c[2] + h]; });
    const loop = (P, p, d, hot) => P.forEach((q, i) => seg(q, P[(i + 1) % P.length], p, d, hot));
    /* solide de révolution : profil [rayon, hauteur], capots compris */
    const lathe = (ax, c, prof, p, m, o = {}) => {
      const n = o.n || 28, Rg = prof.map(([r, h]) => ring(ax, c, r, h, n)), hot = m === "o" ? 1 : 0;
      for (let k = 0; k < prof.length - 1; k++) { const hm = (prof[k][1] + prof[k + 1][1]) / 2, cc = ax === "y" ? [c[0], c[1] + hm, c[2]] : [c[0], c[1], c[2] + hm]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([Rg[k][i], Rg[k][j], Rg[k + 1][j], Rg[k + 1][i]], cc, p, m, { ...o, e: i % floor(n / 7) ? [[0, 1], [2, 3]] : [[0, 1], [2, 3], [3, 0]] }); } }
      const mid = (prof[0][1] + prof[prof.length - 1][1]) / 2, cc = ax === "y" ? [c[0], c[1] + mid, c[2]] : [c[0], c[1], c[2] + mid];
      face(Rg[0], cc, p, o.cap || m, o); face(Rg[Rg.length - 1], cc, p, o.cap || m, o);
      Rg.forEach((q) => loop(q, p, o.d || 0.8, hot)); for (let i = 0; i < n; i += floor(n / 6)) for (let k = 0; k < Rg.length - 1; k++) seg(Rg[k][i], Rg[k + 1][i], p, 1, hot);
    };
    /* poutre effilée le long de y, découpée pour un tri de profondeur propre */
    const beam = (y0, y1, w0, w1, d0, d1, p, m, k = 1, o = {}) => {
      const q = (t) => { const y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t, d = d0 + (d1 - d0) * t, x = o.x || 0, z = o.z || 0; return [[x - w, y, z - d], [x + w, y, z - d], [x + w, y, z + d], [x - w, y, z + d]]; }, hot = m === "o" ? 1 : 0;
      for (let i = 0; i < k; i++) { const A = q(i / k), B = q((i + 1) / k), c = [o.x || 0, (A[0][1] + B[0][1]) / 2, o.z || 0]; for (let e = 0; e < 4; e++) face([A[e], A[(e + 1) % 4], B[(e + 1) % 4], B[e]], c, p, m, { ...o, e: [[1, 2], [3, 0], ...(i ? [] : [[0, 1]]), ...(i === k - 1 ? [[2, 3]] : [])] }); if (!i) face(A, c, p, m, o); if (i === k - 1) face(B, c, p, m, o); }
      const A = q(0), B = q(1); loop(A, p, 1, hot); loop(B, p, 1, hot); A.forEach((a, i) => seg(a, B[i], p, 1.2, hot));
    };
    return { S, F, L, seg, wire, face, ring, loop, lathe, beam };
  };
  const plate = (m, r) => { m.lathe("y", [0, -1, 0], [[r, -0.05], [r, 0]], 0, "k", { n: 56, b: -9, d: 0.5 }); [0.36, 0.62, 0.86].forEach((k) => { const q = m.ring("y", [0, -1, 0], r * k, 0.003, 56); q.forEach((e, i) => m.wire(e, q[(i + 1) % 56], 0, 0.12)); }); };

  const robot = () => {
    const m = mk(); plate(m, 0.78);
    m.lathe("y", [0, -1, 0], [[0.37, 0], [0.37, 0.07], [0.31, 0.12]], 0, "d");
    m.lathe("y", [0, -0.88, 0], [[0.27, 0], [0.27, 0.12], [0.2, 0.24]], 1, "o", { cap: "d" });
    m.beam(-0.7, -0.36, 0.16, 0.13, 0.09, 0.09, 1, "o", 2, { z: -0.05 });
    m.lathe("z", [0, -0.44, 0], [[0.19, -0.19], [0.2, -0.17], [0.2, 0.17], [0.19, 0.19]], 1, "d"); m.lathe("z", [0, -0.44, 0], [[0.11, 0.19], [0.1, 0.225]], 1, "s", { b: 0.06 });
    m.beam(0.1, 0.72, 0.125, 0.09, 0.085, 0.07, 2, "o", 5);
    m.lathe("z", [0, 0.82, 0], [[0.14, -0.16], [0.15, -0.14], [0.15, 0.14], [0.14, 0.16]], 2, "d"); m.lathe("z", [0, 0.82, 0], [[0.085, 0.16], [0.075, 0.19]], 2, "s", { b: 0.06 });
    m.lathe("y", [0, 0, 0], [[0.1, 0.1], [0.095, 0.2], [0.08, 0.34], [0.068, 0.48], [0.062, 0.6]], 3, "o", { n: 20 }); m.lathe("y", [0, 0, 0], [[0.07, -0.3], [0.09, -0.27], [0.095, -0.1]], 3, "d", { n: 20 });
    m.lathe("z", [0, 0.66, 0], [[0.075, -0.085], [0.075, 0.085]], 3, "d", { n: 20 });
    m.lathe("y", [0, 0, 0], [[0.06, 0.02], [0.06, 0.08], [0.09, 0.085], [0.09, 0.115]], 4, "s", { n: 20 });
    m.beam(0.115, 0.15, 0.13, 0.13, 0.04, 0.04, 4, "d"); [-1, 1].forEach((k) => m.beam(0.15, 0.26, 0.016, 0.014, 0.034, 0.03, 4, "d", 1, { x: k * 0.118 }));
    m.beam(0.19, 0.4, 0.1, 0.1, 0.1, 0.1, 4, "w");
    const mats = (t, q) => {
      const a = sin(t * 0.5) * 0.62 + (q - 0.5) * 1.3 - 0.1, b = 0.3 - sin(t * 0.62) * 0.2, c = -1.42 + cos(t * 0.55) * 0.34 + (q - 0.5) * 0.4;
      const m1 = RY(a), m2 = mul(m1, mul(T(0, -0.44, 0), RZ(b))), m3 = mul(m2, mul(T(0, 0.82, 0), RZ(c))), m4 = mul(m3, mul(T(0, 0.66, 0), mul(RZ(-PI - b - c), RY(t * 0.5))));
      return [I, m1, m2, m3, m4];
    };
    return { ...m, yaw: -0.42, tilt: 0.3, mats, trail: (t, q) => Array.from({ length: 44 }, (_, i) => ap(mats(t + (i - 14) * 0.16, q)[4], 0, 0.4, 0)),
      tags: [[2, [0, 0.82, 0.19], "Bras robotisé", "Répète le geste avec précision"], [4, [0, 0.27, 0.08], "Trajectoire", "Calculée avant le mouvement"], [0, [0.3, -0.92, 0.2], "Embase", "Oriente tout le bras"]] };
  };

  const turbine = () => {
    const m = mk(); plate(m, 0.78);
    m.lathe("y", [0, -1, 0], [[0.15, 0], [0.15, 0.05]], 0, "d");
    m.lathe("y", [0, 0, 0], [[0.083, -0.95], [0.074, -0.6], [0.065, -0.25], [0.056, 0.05], [0.047, 0.36]], 0, "w", { n: 24 });
    m.lathe("z", [0, 0.43, 0], [[0.05, -0.36], [0.082, -0.31], [0.098, -0.12], [0.098, 0.1], [0.082, 0.17]], 0, "s", { n: 24, b: 0.02 });
    m.lathe("z", [0, 0, 0], [[0.078, -0.03], [0.08, 0.04], [0.062, 0.1], [0.03, 0.14], [0.004, 0.15]], 1, "o", { n: 24, b: 0.05 });
    for (let b = 0; b < 3; b++) {
      const c = b / 3 * 2 * PI, ro = (p) => [p[0] * cos(c) - p[1] * sin(c), p[0] * sin(c) + p[1] * cos(c), p[2] + 0.02], N0 = 14, X = [];
      for (let i = 0; i <= N0; i++) { const u = i / N0, y = 0.05 + u * 0.93, w = u < 0.2 ? 0.024 + 0.05 * sin(u / 0.2 * PI / 2) : 0.074 * (1 - (u - 0.2) * 1.02), tw = 0.75 * (1 - u) * (1 - u) + 0.08, th = 0.022 * (1 - u * 0.8), R2 = (x, z) => ro([x * cos(tw), y, x * sin(tw) * -1 + z]); X.push([R2(-w * 0.35, 0), R2(w * 0.05, th), R2(w, 0), R2(w * 0.05, -th)]); }
      for (let i = 0; i < N0; i++) { const A = X[i], B = X[i + 1], cc = [0, 1, 2].map((k) => (A[0][k] + A[2][k] + B[0][k] + B[2][k]) / 4); for (let e = 0; e < 4; e++) m.face([A[e], A[(e + 1) % 4], B[(e + 1) % 4], B[e]], cc, 1, u0(i) ? "o" : "w", { b: 0.03, e: [e % 2 ? [1, 2] : [3, 0], ...(i % 3 ? [] : [[0, 1]])] }); m.seg(A[0], B[0], 1, 1.7, u0(i)); m.seg(A[2], B[2], 1, 1.7, u0(i)); }
    }
    function u0(i) { return i === 10 || i === 11 ? 1 : 0; }
    return { ...m, yaw: 0.55, tilt: 0.12, mats: (t, q) => [I, mul(T(0, 0.43, 0.2), RZ(-t * 0.9 - q * 9))],
      tags: [[0, [0, 0.52, -0.2], "Nacelle", "Abrite la génératrice"], [1, [0, 0, 0.14], "Rotor", "Capte l'énergie du vent"], [0, [0.06, -0.5, 0.03], "Mât", "Porte le rotor en hauteur"]] };
  };

  const gear = () => {
    const m = mk(), n = 20, prof = [], zf = 0.17;
    for (let i = 0; i < n; i++) { const st = 2 * PI / n; [[0, 0.71], [0.13, 0.8], [0.22, 0.88], [0.44, 0.88], [0.53, 0.8], [0.66, 0.71]].forEach(([k, r]) => { const a = (i + k) * st; prof.push([r * cos(a), r * sin(a)]); }); }
    const cir = (x, y, r, k) => Array.from({ length: k }, (_, i) => [x + r * cos(i / k * 2 * PI), y + r * sin(i / k * 2 * PI)]), at = (P, z) => P.map((p) => [p[0], p[1], z]);
    const wall = (P, z0, z1, c, mt, o) => P.forEach((p, i) => { const e = P[(i + 1) % P.length]; m.face([[p[0], p[1], z0], [e[0], e[1], z0], [e[0], e[1], z1], [p[0], p[1], z1]], [c[0], c[1], (z0 + z1) / 2], 1, mt, { ...o, e: P.length === prof.length && (i % 6 === 2 || i % 6 === 3) ? [[0, 1], [2, 3], [3, 0]] : [[0, 1], [2, 3]] }); });
    const holes = []; for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * 2 * PI; holes.push([0.44 * cos(a), 0.44 * sin(a)]); }
    wall(prof, -zf, zf, [0, 0], "s"); const HC = holes.map((h) => cir(h[0], h[1], 0.115, 22));
    HC.forEach((P, i) => wall(P, -zf, zf, holes[i], "d", { inv: 1, b: -0.3 }));
    const hub = cir(0, 0, 0.25, 36), bore = cir(0, 0, 0.13, 30);
    [-1, 1].forEach((k) => { m.face(at(prof, k * zf), [0, 0, 0], 1, "s", { b: 0.3, holes: [...HC, hub].map((P) => at(P, k * zf)) }); wall(hub, k > 0 ? zf : -zf - 0.09, k > 0 ? zf + 0.09 : -zf, [0, 0], "o", { b: 0.35 }); m.face(at(hub, k * (zf + 0.09)), [0, 0, 0], 1, "o", { b: 0.4, holes: [at(bore, k * (zf + 0.09))] }); });
    wall(bore, -zf - 0.09, zf + 0.09, [0, 0], "d", { inv: 1, b: 0.38 });
    [-zf, zf].forEach((z) => { m.loop(at(prof, z), 1, 1.2); HC.forEach((P) => m.loop(at(P, z), 1, 0.8)); m.loop(at(hub, z), 1, 1, 1); m.loop(at(bore, z), 1, 1, 1); });
    prof.forEach((p, i) => i % 3 || m.seg([p[0], p[1], -zf], [p[0], p[1], zf], 1));
    for (let k = 0; k < 90; k++) { const a = k / 90 * 2 * PI, r = k % 5 ? 1.06 : 1.01; m.wire([r * cos(a), r * sin(a), 0], [1.1 * cos(a), 1.1 * sin(a), 0], 0, 0.3); m.wire([1.1 * cos(a), 1.1 * sin(a), 0], [1.1 * cos(a + PI / 45), 1.1 * sin(a + PI / 45), 0], 0, 0.3); }
    const sx = (t, q) => cos(t * 0.8 + q * 5) * 0.9;
    return { ...m, yaw: -0.5, tilt: 0.16, sc: 0.86, zf, sx, mats: (t, q) => [I, RZ(t * 0.14 + q * 2.2), T(sx(t, q), 0, 0)],
      tags: [[2, [0, 1, 0], "Plan laser", "Mesure la pièce en continu"], [0, [0.8, 0.12, 0.17], "Denture", "Contrôlée dent par dent"], [0, [0.1, -0.2, 0.26], "Pièce suivie", "Avec toutes ses mesures"]] };
  };

  const SH = [robot(), turbine(), gear()];
  SH.forEach((sh) => { sh.el = sh.tags.map(([, , t, d]) => { const e = document.createElement("p"); e.className = "vz__tag"; e.innerHTML = `<b>${t}</b><span>${d}</span>`; return e; }); const g0 = document.createElement("div"); g0.className = "vz__set"; g0.append(...sh.el); box.append(g0); sh.set = g0; });
  let W = 0, H = 0, DPR = 1, s = 0, X0 = 0, Y0 = 0, mob = false, flat = false, N = 0, X, Y, VX, VY, SP, RN, HOT;
  const seat = (sh) => {
    const L = []; let tot = 0;
    sh.S.forEach((e) => { tot += hypot(e[3] - e[0], e[4] - e[1], e[5] - e[2]) * e[7]; L.push(tot); });
    sh.at = new Uint16Array(N); sh.u = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = ((i * 0.61803398875) % 1) * tot; let a = 0, b = L.length - 1; while (a < b) { const m = (a + b) >> 1; L[m] < r ? a = m + 1 : b = m; } sh.at[i] = a; const p = a ? L[a - 1] : 0; sh.u[i] = (r - p) / (L[a] - p || 1); }
    sh.P = new Float32Array(sh.S.length * 6);
  };
  const size = () => {
    W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
    DPR = min(devicePixelRatio || 1, W < 760 ? 1.5 : 1.75); cv.width = W * DPR; cv.height = H * DPR;
    mob = W < 900; flat = mob && W > H && H < 500; s = flat ? H * 0.19 : mob ? min(W * 0.31, H * 0.19) : min(H * 0.35, W * (W < 1240 ? 0.158 : 0.19));
    X0 = flat ? W * 0.66 : mob ? (W < 600 ? W * 0.36 : W * 0.4) : W * (W < 1240 ? 0.615 : 0.655); Y0 = flat ? H * 0.37 : mob ? H * 0.34 : H * 0.53;
    const n = W < 760 ? 1300 : 2600;
    if (n !== N) {
      N = n; X = new Float32Array(N); Y = new Float32Array(N); VX = new Float32Array(N); VY = new Float32Array(N); SP = new Float32Array(N); RN = new Float32Array(N); HOT = new Uint8Array(N);
      for (let i = 0; i < N; i++) { X[i] = random() * W; Y[i] = random() * H; SP[i] = 90 + random() * random() * 520; RN[i] = random(); HOT[i] = random() < 0.16 ? 1 : 0; }
      SH.forEach(seat);
    }
    SH.forEach((sh) => { sh.slot = sh.el.map((e) => [box.offsetLeft + e.offsetLeft, box.offsetTop + e.offsetTop + 11]); });
  };

  /* --- déroulé : quelle forme, à quel point assemblée --- */
  const CUT = [0.2, 0.46, 0.72, 0.98], R = 0.075;
  const stage = (p) => { const k = p < CUT[1] ? 0 : p < CUT[2] ? 1 : 2, a = CUT[k], b = CUT[k + 1]; return { k, q: cl((p - a) / (b - a)), w: sm(a, a + R, p) * (1 - sm(b - 0.035, b, p)) }; };

  let P = 0, run = false, last = 0, t = 0, act = -2, my = 0, mx = 0, pv = 0, sv = 0;
  const target = () => { const r = vz.getBoundingClientRect(); return -r.top / max(1, r.height - innerHeight); };

  const frame = (now) => {
    if (!run) return;
    const dt = max(0.001, min(0.05, (now - last) / 1000 || 0.016)); last = now; t += dt;
    const tp = target(); P += (tp - P) * (1 - Math.exp(-dt * 9));
    const v = abs(tp - pv) / dt; pv = tp; sv += (min(3, v * 5) - sv) * 0.08;
    const { k, q, w } = stage(P), sh = SH[k];

    /* textes */
    const intro = sm(0.13, 0.22, P);
    vz.style.setProperty("--q", intro.toFixed(3));
    const a = P < 0.17 ? -1 : k;
    if (a !== act) { act = a; items.forEach((li, i) => { li.classList.toggle("is-on", i === a); li.classList.toggle("is-past", i < a); }); }
    items.forEach((li, i) => li.style.setProperty("--l", cl((P - CUT[i]) / (CUT[i + 1] - CUT[i])).toFixed(3)));

    /* géométrie projetée */
    const S = (window.__syn || {}); mx += ((S.mx || 0) - mx) * 0.05; my += ((S.my || 0) - my) * 0.05;
    const cam = mul(RX(sh.tilt + my * 0.12), mul(RY(sh.yaw + (q - 0.5) * 0.9 + mx * 0.25), [sh.sc || 1, 0, 0, 0, 0, sh.sc || 1, 0, 0, 0, 0, sh.sc || 1, 0])), M = sh.mats(t, q).map((m) => mul(cam, m)), D = 4.6;
    const pr = (c) => { const f = D / (D - c[2]); return [X0 + c[0] * s * f, Y0 - c[1] * s * f, c[2]]; };
    const G = sh.P;
    if (w > 0.001) sh.S.forEach((e, i) => { const m = M[e[6]], A = pr(ap(m, e[0], e[1], e[2])), B = pr(ap(m, e[3], e[4], e[5])); G[i * 6] = A[0]; G[i * 6 + 1] = A[1]; G[i * 6 + 2] = A[2]; G[i * 6 + 3] = B[0]; G[i * 6 + 4] = B[1]; G[i * 6 + 5] = B[2]; });

    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "round";

    /* volumes : ils se matérialisent de bas en haut */
    const K = sm(0.5, 1, w), yT = Y0 + s * 1.35 - s * 2.75 * K;
    if (w > 0.01) {
      const gr = g.createRadialGradient(X0, Y0, 0, X0, Y0, s * 1.8); gr.addColorStop(0, `rgba(255,127,0,${0.2 * w})`); gr.addColorStop(1, "rgba(255,127,0,0)"); g.fillStyle = gr; g.fillRect(X0 - s * 1.8, Y0 - s * 1.8, s * 3.6, s * 3.6);
    }
    if (K > 0.002) {
      const poly = (P, m) => P.forEach((e, i) => { const v = pr(ap(m, e[0], e[1], e[2])); i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]); });
      g.save(); g.beginPath(); g.rect(0, yT, W, H); g.clip(); g.lineJoin = "round";
      const vis = [];
      sh.F.forEach((f) => {
        const m = M[f.p], c = ap(m, f.c[0], f.c[1], f.c[2]), n = f.n, nx = m[0] * n[0] + m[1] * n[1] + m[2] * n[2], ny = m[4] * n[0] + m[5] * n[1] + m[6] * n[2], nz = m[8] * n[0] + m[9] * n[1] + m[10] * n[2];
        if (-nx * c[0] - ny * c[1] + nz * (D - c[2]) <= 0) return;
        const l = max(0, -0.42 * nx + 0.66 * ny + 0.62 * nz), k = 10 + 15 * l;
        vis.push([c[2] + f.b, f, f.hot ? `rgb(${k * 1.7 | 0},${k * 1.05 | 0},${k * 0.7 | 0})` : `rgb(${k | 0},${k | 0},${k * 1.06 | 0})`]);
      });
      vis.sort((p, q) => p[0] - q[0]);
      const wires = () => { g.strokeStyle = "rgba(255,255,255,.24)"; g.lineWidth = 1; g.beginPath(); sh.L.forEach((e) => { const m = M[e[6]], A = pr(ap(m, e[0], e[1], e[2])), B = pr(ap(m, e[3], e[4], e[5])); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); }); g.stroke(); };
      let wd = false; const gap = mob ? 4 : 5.2, dw = mob ? 1.5 : 2;
      vis.forEach(([z, f, col]) => {
        if (!wd && z > -6) { wires(); wd = true; }
        const m = M[f.p], V = f.pts.map((e) => pr(ap(m, e[0], e[1], e[2]))), E = f.e.map(([a, b]) => [V[a], V[b]]);
        g.fillStyle = g.strokeStyle = col; g.lineWidth = 0.7; g.beginPath(); V.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath();
        if (f.holes) {
          const add = (P) => { const Q = P.map((e) => pr(ap(m, e[0], e[1], e[2]))); Q.forEach((v, i) => E.push([v, Q[(i + 1) % Q.length]])); };
          f.holes.forEach((h) => { poly(h, m); g.closePath(); }); g.fill("evenodd"); f.holes.forEach(add);
          if (f.m === MAT.s) add(Array.from({ length: 60 }, (_, i) => [0.645 * cos(i / 30 * PI), 0.645 * sin(i / 30 * PI), f.c[2]]));
        } else g.fill();
        g.stroke();
        if (!E.length) return;
        g.strokeStyle = f.hot ? "rgba(255,127,0,.34)" : "rgba(255,255,255,.2)"; g.lineWidth = 0.8; g.beginPath(); E.forEach(([a, b]) => { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }); g.stroke();
        g.strokeStyle = f.hot ? "#FF8A1E" : "#fff"; g.lineWidth = dw; g.beginPath();
        E.forEach(([a, b]) => { const n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; g.moveTo(x, y); g.lineTo(x + 0.01, y); } }); g.stroke();
      });
      if (sh.trail) {
        const P = sh.trail(t, q).map((p) => pr(ap(cam, p[0], p[1], p[2]))); g.lineWidth = 2.4;
        for (let i = 1; i < P.length; i++) { if (i > 14 && i % 2) continue; g.strokeStyle = `rgba(255,150,50,${i <= 14 ? 0.15 + i / 14 * 0.75 : 0.95 * (1 - (i - 14) / 30)})`; g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); }
      }
      if (sh.sx) {
        const x = sh.sx(t, q), at = (px, py, pz) => pr(ap(cam, px, py, pz)), quad = (Q) => { g.beginPath(); Q.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.fill(); }, z = sh.zf;
        const fr = sh.F.filter((f) => f.holes && f.n[2] * 1 > 0)[0];
        g.save(); g.beginPath(); poly(fr.pts, M[1]); g.closePath(); fr.holes.forEach((h) => { poly(h, M[1]); g.closePath(); }); g.clip("evenodd");
        const A = at(x, -1, z), B = at(x, 1, z), C = at(x - 0.5, 1, z), E = at(x - 0.5, -1, z), lg = g.createLinearGradient((A[0] + B[0]) / 2, 0, (C[0] + E[0]) / 2, 0);
        lg.addColorStop(0, "rgba(255,127,0,.45)"); lg.addColorStop(1, "rgba(255,127,0,0)"); g.fillStyle = lg; quad([A, B, C, E]);
        g.strokeStyle = "#fff"; g.lineWidth = 3; g.shadowColor = "#FF7F00"; g.shadowBlur = 16; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore();
        const Q = [at(x, -1, -0.38), at(x, -1, 0.38), at(x, 1, 0.38), at(x, 1, -0.38)]; g.fillStyle = "rgba(255,127,0,.13)"; quad(Q); g.strokeStyle = "rgba(255,150,50,.9)"; g.lineWidth = 1.4; g.stroke();
      }
      g.restore();
      if (K < 0.995) { const lg = g.createLinearGradient(X0 - s * 1.3, 0, X0 + s * 1.3, 0); lg.addColorStop(0, "rgba(255,127,0,0)"); lg.addColorStop(0.5, "rgba(255,170,80,1)"); lg.addColorStop(1, "rgba(255,127,0,0)"); g.fillStyle = lg; g.fillRect(X0 - s * 1.3, yT - 1, s * 2.6, 2.4); }
    }

    /* particules : le vent souffle vers la gauche, puis tourne */
    const dir = PI * (1 - sm(-0.25, 0.14, P)) * 0.92 - 0.1, gust = 1 + sv * 1.6, ca = cos(dir), sa = -sin(dir);
    const B = [[], [], [], []], fade = 0.42 + 0.58 * (1 - w), dots = 1 - K;
    const kF = 1 - Math.pow(1 - 0.24, dt * 60), kV = 1 - Math.pow(1 - 0.1, dt * 60);
    /* avant la première forme, un trait sur cinq suffit ; les autres poussent quand elle s'assemble */
    const near = 1.2 * sm(CUT[0] - 0.02, CUT[0] + R * 0.8, P);
    for (let i = 0; i < N; i++) {
      const vis = i % 5 ? cl((near - RN[i]) * 5) : 1;
      const e = i % 5 ? sm(0, 1, w * 1.7 - RN[i] * 0.7) : 0;
      const n1 = sin(X[i] * 0.0034 + t * 0.5 + RN[i] * 2) * 0.55 + cos(Y[i] * 0.005 - t * 0.4) * 0.45, sp = SP[i] * gust;
      let vx = (ca - sa * n1 * 0.7) * sp, vy = (sa + ca * n1 * 0.7) * sp;
      VX[i] += (vx - VX[i]) * kV; VY[i] += (vy - VY[i]) * kV;
      let x = X[i] + VX[i] * dt * (1 - e), y = Y[i] + VY[i] * dt * (1 - e), hot = HOT[i];
      if (e > 0.002) {
        const j = sh.at[i], o = j * 6, u = sh.u[i], tx = G[o] + (G[o + 3] - G[o]) * u, ty = G[o + 1] + (G[o + 4] - G[o + 1]) * u, f = e > 0.98 ? max(kF, 0.45) : kF * e;
        const dx = (tx - x) * f, dy = (ty - y) * f; x += dx; y += dy;
        hot = e > 0.5 ? sh.S[j][8] : 1;
        VX[i] = VX[i] * (1 - e) + (dx / dt) * e * 0.5; VY[i] = VY[i] * (1 - e) + (dy / dt) * e * 0.5;
        const sx = VX[i], sy = VY[i], L = min(0.05, 26 / (hypot(sx, sy) + 1)) * (1 - e) * vis; if (vis) B[hot * 2 + 1].push(x, y, x - sx * L - 0.01, y - sy * L);
      } else {
        if (x < -40 || x > W + 40 || y < -40 || y > H + 40) {
          const side = random() * (abs(ca) * H + abs(sa) * W) < abs(ca) * H;
          if (side) { x = ca > 0 ? -20 - random() * 20 : W + 20 + random() * 20; y = random() * H; } else { y = sa > 0 ? -20 : H + 20; x = random() * W; }
          X[i] = x; Y[i] = y; continue;
        }
        const L = (0.075 + sv * 0.04) * vis; if (vis) B[hot * 2].push(x, y, x - VX[i] * L, y - VY[i] * L);
      }
      X[i] = x; Y[i] = y;
    }
    [[`rgba(255,127,0,${0.62 * fade})`, 1.1], [`rgba(255,255,255,${0.9 * dots})`, mob ? 1.5 : 1.8], [`rgba(255,127,0,${0.95 * fade})`, 1.4], [`rgba(255,140,30,${dots})`, mob ? 1.8 : 2.2]].forEach(([c, lw], b) => {
      const A = B[b]; if (!A.length || (b % 2 && dots < 0.02)) return; g.strokeStyle = c; g.lineWidth = lw; g.beginPath();
      for (let i = 0; i < A.length; i += 4) { g.moveTo(A[i], A[i + 1]); g.lineTo(A[i + 2], A[i + 3]); } g.stroke();
    });

    /* légendes : colonne fixe à droite, traits coudés vers la pièce */
    const la = sm(0.3, 0.36, q) * (1 - sm(0.84, 0.92, q));
    SH.forEach((o) => o.set.classList.toggle("is-on", o === sh && q > 0.3 && q < 0.88));
    if (la > 0.01) sh.tags.forEach(([part, pt], i) => {
      const A = pr(ap(M[part], pt[0], pt[1], pt[2])), [lx, ly] = sh.slot[i], u = cl(la * 1.6 - i * 0.3), ex = lx - (mob ? 7 : 14), kx = max(A[0] + (mob ? 6 : 12), ex - (mob ? 14 : 34)), L1 = hypot(kx - A[0], ly - A[1]), L2 = max(0, ex - kx), len = (L1 + L2) * u;
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.2; g.setLineDash([len, 9999]); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(kx, ly); g.lineTo(ex, ly); g.stroke(); g.setLineDash([]);
      g.fillStyle = `rgba(255,127,0,${0.3 * u})`; g.beginPath(); g.arc(A[0], A[1], 9 + sin(t * 3 + i) * 2, 0, 7); g.fill(); g.fillStyle = "#FF7F00"; g.strokeStyle = "#fff"; g.lineWidth = 1.6; g.globalAlpha = u; g.beginPath(); g.arc(A[0], A[1], 4.4, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1;
    });
    requestAnimationFrame(frame);
  };
  size(); new ResizeObserver(size).observe(cv);
  new IntersectionObserver((es) => { const on = es[es.length - 1].isIntersecting; if (on && !run) { run = true; P = pv = target(); last = performance.now(); requestAnimationFrame(frame); } else if (!on) run = false; }).observe(vz);
  items.forEach((li, i) => li.addEventListener("click", () => {
    const r = vz.getBoundingClientRect(), y = scrollY + r.top + (CUT[i] + 0.12) * (r.height - innerHeight);
    window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" });
  }));
})();

/* ---------- Accueil : courbe de résilience tracée au défilement ---------- */
(() => {
  const rz = document.querySelector(".rz");
  if (!rz) return;
  const path = rz.querySelector(".rz__line"), clip = rz.querySelector(".rz__clip"), dot = rz.querySelector(".rz__dot"), labs = [...rz.querySelectorAll(".rz__lab")];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, len = path.getTotalLength(), at = [0.16, 0.5, 0.8];
  const set = (p) => {
    const q = path.getPointAtLength(len * p);
    clip.setAttribute("width", q.x); dot.style.left = q.x / 12 + "%"; dot.style.top = q.y / 3.6 + "%";
    labs.forEach((l, i) => l.classList.toggle("is-on", p >= at[i]));
    rz.classList.toggle("is-hit", p > 0.36 && p < 0.62);
  };
  if (RM) { set(1); return; }
  let cur = 0, on = false;
  const tick = () => {
    if (!on) return;
    const r = rz.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * 0.86 - r.top) / (innerHeight * 0.62)));
    if (Math.abs(p - cur) > 0.0005) { cur += (p - cur) * 0.12; set(cur); }
    requestAnimationFrame(tick);
  };
  set(0);
  new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(tick); } else if (!v) on = false; }).observe(rz);
})();

/* ---------- Accueil : réflexes de l'adaptabilité ---------- */
(() => {
  const box = document.querySelector(".adapt__txt"), rf = box && box.querySelector(".rfx");
  if (!rf) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bs = [...rf.querySelectorAll("button")], cs = [...rf.querySelectorAll(".rfx__c")], D = 4200;
  let k = 0, t = 0, last = 0, seen = false, hold = false;
  const show = (n) => {
    k = n; t = 0;
    bs.forEach((b, i) => { b.classList.toggle("is-on", i === n); b.setAttribute("aria-pressed", i === n); b.style.setProperty("--l", still ? 1 : 0); });
    cs.forEach((c, i) => c.classList.toggle("is-on", i === n));
  };
  rf.classList.add("rfx--on"); show(0);
  bs.forEach((b, i) => b.addEventListener("click", () => show(i)));
  /* survol : la zone sous chaque onglet, carte comprise, ouvre le réflexe correspondant */
  let want = -1, wid = 0;
  rf.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = rf.getBoundingClientRect(), n = Math.max(0, Math.min(bs.length - 1, Math.floor((e.clientX - r.left) / r.width * bs.length)));
    if (n === want) return; want = n; clearTimeout(wid); wid = setTimeout(() => { if (n !== k) show(n); }, 90);
  });
  rf.addEventListener("pointerleave", () => { want = -1; clearTimeout(wid); });
  if (still) return;
  box.classList.add("adapt--anim");
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -16% 0px" });
  box.querySelectorAll(".prs li, .adapt__big, .rfx, .adapt__foot").forEach((e) => io.observe(e));
  const tick = (n) => {
    if (!seen) return;
    if (!hold) { t += Math.min(60, n - last); if (t >= D) show((k + 1) % bs.length); bs[k].style.setProperty("--l", (t / D).toFixed(3)); }
    else bs[k].style.setProperty("--l", 1);
    last = n; requestAnimationFrame(tick);
  };
  new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; if (v && !seen) { seen = true; last = performance.now(); requestAnimationFrame(tick); } else if (!v) seen = false; }).observe(rf);
  rf.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hold = true; });
  rf.addEventListener("pointerleave", () => { hold = false; t = 0; });
  rf.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) hold = true; });
  rf.addEventListener("focusout", () => { hold = false; });
})();

/* ---------- Accueil : performance et rôle ---------- */
(() => {
  const pf = document.querySelector(".perf"), ro = document.querySelector(".role");
  if (!pf || !ro || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ws = [...pf.querySelectorAll("b")];
  let k = 0, id = 0;
  pf.classList.add("perf--on"); ro.classList.add("role--on");
  const next = () => { ws[k].classList.remove("is-on"); ws[k].classList.add("is-out"); k = (k + 1) % ws.length; ws[k].classList.remove("is-out"); ws[k].classList.add("is-on"); };
  ws.forEach((w) => w.addEventListener("transitionend", () => { if (!w.classList.contains("is-on")) w.classList.remove("is-out"); }));
  new IntersectionObserver((es) => { const v = es[es.length - 1].isIntersecting; clearInterval(id); id = v ? setInterval(next, 2200) : 0; }).observe(pf);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -18% 0px" });
  [pf, ...ro.querySelectorAll(".role__t, .role__c")].forEach((e) => io.observe(e));
})();

/* ---------- Pied de page : grand logo ---------- */
(() => {
  const box = document.querySelector(".ftr__word"), svg = box && box.querySelector("svg"); if (!svg || !window.Path2D || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"), c = cv.getContext("2d"), { sin, exp, min, max, PI } = Math, cl = (x) => min(1, max(0, x)), io = (x) => x * x * (3 - 2 * x);
  const ink = [...svg.querySelectorAll("path")].map((e) => ({ p: new Path2D(e.getAttribute("d")), f: e.getAttribute("fill"), d: [] }));
  box.append(cv); box.classList.add("is-cv");
  let W, H, D, k, ox, oy, st, VX = svg.viewBox.baseVal.x, out = [], x0, x1, on = false, run = false, T = 0, last = 0, mx = -999, my = 0, tx = -999, ty = 0, ms = 0, mt = 0;
  /* une grille de points, répartie entre lettres blanches, lettres orange et vague de fond */
  const size = () => {
    const b = box.getBoundingClientRect(), r = svg.getBoundingClientRect(); if (!r.width) return; D = min(2, devicePixelRatio || 1); W = document.documentElement.clientWidth; H = b.height;
    cv.style.left = `${-b.left}px`; cv.style.width = `${W}px`; cv.width = W * D; cv.height = H * D;
    k = r.width / svg.viewBox.baseVal.width; ox = r.left - VX * k; oy = r.top - b.top; st = max(10.5, 4.4 / k); x0 = -ox / k; x1 = (W - ox) / k;
    const y0 = -oy / k, y1 = (H - oy) / k, nx = Math.ceil((x1 - x0) / st) + 1, ny = Math.ceil((y1 - y0) / st) + 1, g = document.createElement("canvas"), q = 4; g.width = nx * q; g.height = ny * q;
    const gc = g.getContext("2d", { willReadFrequently: true });
    ink.forEach((n) => {
      gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, g.width, g.height); gc.setTransform(q / st, 0, 0, q / st, -x0 * q / st, -y0 * q / st); gc.fill(n.p, "evenodd");
      const a = gc.getImageData(0, 0, g.width, g.height).data; n.d = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let hit = false; for (let v = max(0, j * q - 5); v <= min(g.height - 1, j * q + 5) && !hit; v++) for (let u = max(0, i * q - 5); u <= min(g.width - 1, i * q + 5); u++) if (a[(v * g.width + u) * 4 + 3] > 8) { hit = true; break; } if (hit) n.d.push(x0 + i * st, y0 + j * st); }
    });
    out = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) out.push(x0 + i * st, y0 + j * st);
  };
  const draw = (t) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k * D, 0, 0, k * D, ox * D, oy * D);
    const front = (x) => T / 1.5 - (x - x0) / (x1 - x0) * 1.35, done = T > 4.2;
    /* la vague traverse toute la largeur, puis s'efface */
    if (!done) { c.fillStyle = "#ff7f00"; c.beginPath(); for (let i = 0; i < out.length; i += 2) { const x = out[i], u = front(x) * 0.8; if (u <= 0 || u >= 1) continue; const a = sin(PI * u), y = out[i + 1], cy = 175 + 85 * sin(x * 0.0052 - t * 1.5), z = exp(-(((y - cy) / 92) ** 2)), r = st * 0.25 * a * z; if (r < 0.35) continue; const yy = y + 20 * sin(x * 0.011 - t * 2.2 + y * 0.012) * a; c.moveTo(x + r, yy); c.arc(x, yy, r, 0, 6.2832); } c.fill(); }
    /* un souffle passe dans le logo de temps en temps : les lettres redeviennent des points */
    const cyc = done ? (T - 4.2) % 8 : 0, bx = done && cyc > 4 ? VX - 260 + (cyc - 4) / 4 * (1752 - VX) : -9999, still = done && bx < -5000 && ms < 0.01;
    ink.forEach((n) => {
      c.fillStyle = n.f; if (still) { c.fill(n.p, "evenodd"); return; }
      c.save(); c.clip(n.p, "evenodd"); c.beginPath();
      for (let i = 0; i < n.d.length; i += 2) {
        const x = n.d[i], y = n.d[i + 1], u = done ? 1 : cl((front(x) - 0.12) * 0.72); if (u <= 0) continue;
        const e = io(u), w = 1 - e, m = ms * exp(-((x - mx) ** 2 + (y - my) ** 2) / 21000), b = bx > -5000 ? exp(-(((x - bx + 45 * sin(y * 0.016 + t)) / 120) ** 2)) : 0;
        const r = st * (0.76 * (0.35 * cl(u * 5) + 0.65 * io(cl((u - 0.3) / 0.7)))) * (1 - 0.6 * max(m, b * 0.85)), yy = y + 15 * w * sin(x * 0.011 - t * 2.2 + y * 0.012);
        c.moveTo(x + r, yy); c.arc(x, yy, r, 0, 6.2832);
      }
      c.fill(); c.restore();
    });
  };
  const tick = (n) => {
    if (!on) { run = false; last = 0; return; }
    const dt = min(0.05, last ? (n - last) / 1000 : 0.016); last = n; T += dt;
    const s = 1 - exp(-dt * 7); mx += (tx - mx) * s; my += (ty - my) * s; ms += (mt - ms) * (1 - exp(-dt * 4)); draw(n / 1000); requestAnimationFrame(tick);
  };
  size(); draw(0); let rs = 0; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { size(); draw(0); }, 120); }); addEventListener("load", size);
  new IntersectionObserver(([e]) => { if (e.intersectionRatio > 0.35 && !on) { on = true; if (!run) { run = true; requestAnimationFrame(tick); } } else if (!e.isIntersecting) { on = false; T = 0; draw(0); } }, { threshold: [0, 0.37] }).observe(box);
  box.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = svg.getBoundingClientRect(); tx = (e.clientX - r.left) / k + VX; ty = (e.clientY - r.top) / k; if (ms < 0.02) { mx = tx; my = ty; } mt = 1; });
  box.addEventListener("pointerleave", () => { mt = 0; });
})();

/* ---------- Pied de page : logo tracé ---------- */
(() => {
  const box = document.querySelector(".ftr__logo"); if (!box || !window.gsap || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const im = box.querySelector("img"), E = (x, y, a, b) => `M${x - a},${y}A${a},${b} 0 1 1 ${x + a},${y}A${a},${b} 0 1 1 ${x - a},${y}`;
  /* sigle, à gauche du mot (l'origine du dessin est le début du « S ») */
  const SG = ["M-60.91,50.36c-2.6,6.1,-7.56,10.75,-13.55,13.09h0s-0.06,0.02,-0.17,0.06c-0.96,0.37,-1.94,0.67,-2.95,0.92,-8.17,2.72,-30.71,11.46,-46.2,29.07,-9.79,11.14,-14.74,18.61,-17.71,25.53,9.27,11,10.28,27.25,1.5,39.44,-7.23,10.04,-19.19,14.67,-30.65,13.02,-4.98,5.81,-9.65,13.29,-12.94,23.17,-5.42,16.29,-2.09,37.58,-0.12,47.02,4.16,10.94,1.08,23.74,-8.49,31.47,-2.54,2.05,-5.32,3.57,-8.22,4.6,12.04,3.42,24.75,5.24,37.89,5.24,76.49,0,138.5,-62.01,138.5,-138.5,0,-36.34,-14.01,-69.42,-36.92,-94.14Z", "M-203.7,32.51h0.03s4.25,9.44,0.96,28.95c-1.24,7.39,11.26,24.86,15.93,31.85,5.97,8.94,18.96,11.08,30.39,15.77,0.55,0.17,1.08,0.37,1.63,0.57,7.41,-4.51,16.07,-11.14,24.53,-20.81,15.49,-17.69,22.69,-50.22,22.69,-50.22l0.11,0.08c0.08,-0.78,0.17,-1.56,0.32,-2.35,1.13,-6.02,4.38,-11.09,8.85,-14.6C-117.48,11.7,-139.33,6,-162.5,6c-19.75,0,-38.54,4.14,-55.55,11.6,1.99,0.72,3.9,1.73,5.7,3.01,4.25,3.06,7.15,7.27,8.65,11.9Z", "M-227.09,229.96c0.89,-0.73,1.83,-1.37,2.8,-1.97h-0.03s0.26,-0.14,0.7,-0.4c0.38,-0.23,0.76,-0.47,1.15,-0.67,5.84,-3.48,23.95,-15.58,31.03,-35.03,3.41,-9.38,4.38,-19.34,4.29,-28,-8.72,-7.61,-12.47,-19.13,-10.46,-30.03,1.21,-12.28,5.38,-24.73,0.29,-34.19,-3.99,-7.42,-13.57,-26.64,-20.68,-28.98,-18.78,-6.23,-25.15,-14.42,-25.15,-14.42,0,0,0,0,0.02,0,-5.09,-5.24,-7.36,-12.42,-6.49,-19.42C-280.96,62.23,-301,101.02,-301,144.5c0,49.82,26.31,93.48,65.78,117.88,-4.72,-11.12,-1.74,-24.46,8.13,-32.43Z"];
  /* axe de chaque lettre du logo : [rang, tracé] */
  const L = [
    [0, "M97,29C86,16 74,10.5 59,10.5C36,10.5 20,25 20,45C20,66 35,73 60,84C88,95 106,104 106,128C106,151 86,167 59,167C37,167 22,158 10,141"],
    [1, "M138,79C146,104 158,122 182,152"], [1, "M245,79C228,102 208,122 182,152"], [1, "M182,152C172,178 168,208 150,238"],
    [2, "M283.5,70V168"], [2, "M284,108C286,82 302,70 324,70C350,70 363,86 363,108V168"],
    [3, "M393,168L457,14L522,168"], [3, "M405,143H509"],
    [4, "M556.5,70V209"], [4, E(602, 118, 46, 50)],
    [5, "M687,70V208"], [5, E(732.7, 118, 46, 50)],
    [6, "M888,80C878,72 868,68 855,68C827,68 808,90 808,118C808,146 827,167 855,167C868,167 879,163 889,153"],
    [7, E(963, 118, 50, 50)]
  ];
  const N = [[138, 79, 29], [245, 79, 26], [182, 152, 35], [150, 238, 29]], src = im.currentSrc || im.src;
  let px = ""; for (let x = 744; x < 808; x += 7) for (let y = 40; y < 122; y += 7) px += `<rect class="px" x="${x}" y="${y}" width="7.4" height="7.4" fill="#fff"/>`;
  /* « Excellence in Motion » : une fenêtre par lettre (bornes prises au milieu des espaces), pour ne jamais couper une lettre */
  const B = [205, 248, 290, 335, 373, 410, 447, 486, 530, 576, 626, 662, 720, 783, 829, 871, 893, 940, 1000];
  const tag = B.slice(1).map((x, i) => `<rect class="tg" x="${B[i]}" y="246" width="${x - B[i]}" height="42" fill="#fff" opacity="0"/>`).join("");
  box.insertAdjacentHTML("beforeend", `<svg viewBox="-303 0 1327 288" aria-hidden="true"><defs>
    <mask id="lgM" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="288">${L.map((l) => `<path class="mk" d="${l[1]}"/>`).join("")}${N.map((n) => `<circle class="nd" cx="${n[0]}" cy="${n[1]}" r="0" fill="#fff"/>`).join("")}${px}${tag}<rect class="fu" width="1024" height="288" fill="#fff" opacity="0"/></mask>
    <mask id="lgA" maskUnits="userSpaceOnUse" x="-303" y="0" width="1327" height="288" style="mask-type:alpha"><image href="${src}" x="-303" width="1327" height="288"/></mask>
    <clipPath id="lgC"><path d="M-303,0H1024V246H205V288H-303z"/></clipPath><linearGradient id="lgG"><stop offset="0" stop-color="#ffb566" stop-opacity="0"/><stop offset=".5" stop-color="#ffdcb4"/><stop offset="1" stop-color="#ffb566" stop-opacity="0"/></linearGradient>
    <radialGradient id="lgH"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#ffb066"/><stop offset="1" stop-color="#ff7f00" stop-opacity="0"/></radialGradient></defs>
    <g class="sg" fill="#fc871b">${SG.map((d) => `<path d="${d}"/>`).join("")}</g>
    <g class="rv0" mask="url(#lgM)"><image href="${src}" x="-303" width="1327" height="288"/></g>
    <g class="tr">${L.map((l) => `<path d="${l[1]}"/>`).join("")}</g>
    <g class="hd">${L.map(() => '<circle r="17" fill="url(#lgH)"/>').join("")}</g>
    <g mask="url(#lgA)" clip-path="url(#lgC)"><rect class="gl" x="-560" y="-60" width="230" height="420" fill="url(#lgG)" transform="skewX(-18)"/></g></svg>`);
  const q = (s) => [...box.querySelectorAll(s)], mk = q(".mk"), tr = q(".tr path"), hd = q(".hd circle"), nd = q(".nd"), pix = q(".px"), tg = q(".tg"), fu = q(".fu"), gl = q(".gl"), body = q(".rv0"), sg = q(".sg path");
  const gleam = () => gsap.fromTo(gl, { attr: { x: -560 } }, { attr: { x: 1160 }, duration: 1.5, ease: "power2.inOut", overwrite: true });
  const tl = gsap.timeline({ paused: true }); tl.set(im, { opacity: 0 }, 0).set(body, { opacity: 1 }, 0);
  L.forEach(([o], i) => {
    const p = tr[i], n = p.getTotalLength(), t = o * 0.15 + (L[i - 1] && L[i - 1][0] === o ? 0.14 : 0), h = hd[i], s = { v: 0 };
    tl.set(p, { strokeDasharray: `${n} ${n + 20}`, strokeDashoffset: n, opacity: 0 }, 0).set([h], { opacity: 0 }, 0).set(mk[i], { strokeWidth: 0, opacity: 0 }, 0);
    tl.set([p, h], { opacity: 1 }, t + 0.01).to(s, { v: 1, duration: 1.05, ease: "sine.inOut", onUpdate() { const a = p.getPointAtLength(n * s.v); p.style.strokeDashoffset = n * (1 - s.v); h.setAttribute("cx", a.x); h.setAttribute("cy", a.y); } }, t + 0.01).to(h, { opacity: 0, duration: 0.2 }, t + 0.95);
    /* le trait s'épaissit et devient la lettre */
    tl.set(mk[i], { opacity: 1 }, 1.35 + o * 0.12).to(mk[i], { strokeWidth: 28, duration: 0.8, ease: "expo.out" }, 1.35 + o * 0.12).to(p, { opacity: 0, duration: 0.35 }, 1.5 + o * 0.12);
  });
  /* les trois parties du sigle se rejoignent autour du Y */
  const from = [[46, 34], [0, -56], [-52, 18]];
  sg.forEach((e, i) => tl.fromTo(e, { x: from[i][0], y: from[i][1], opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1.1, ease: "expo.out" }, 0.15 + i * 0.16));
  nd.forEach((c, i) => tl.fromTo(c, { attr: { r: 0 } }, { attr: { r: N[i][2] }, duration: 0.7, ease: "back.out(2.2)" }, 1.3 + i * 0.09));
  tl.fromTo(pix, { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: { each: 0.006, from: "random" } }, 2)
    .fromTo(tg, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "sine.out", stagger: 0.045 }, 1.9)
    .fromTo(fu, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "none" }, 3.05).call(gleam, null, 3.3); /* le même dessin reste en place à la fin : pas d'échange d'image */
  let seen = false, timer = 0; gsap.set(im, { opacity: 0 });
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= 0.6 && !seen) { seen = true; tl.restart(); clearInterval(timer); timer = setInterval(() => { if (!tl.isActive()) gleam(); }, 6500); }
    if (!e.isIntersecting && seen) { seen = false; clearInterval(timer); tl.pause(0); gsap.set(im, { opacity: 0 }); }
  }, { threshold: [0, 0.6] }).observe(box);
  box.addEventListener("pointerenter", () => { if (!tl.isActive()) gleam(); });
})();

/* ---------- Accueil : carrières ---------- */
(() => {
  const s = document.querySelector(".cx"); if (!s || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* liste des postes : avance d'une ligne à la fois */
  const win = s.querySelector(".cx__win"), ul = win.firstElementChild, n = ul.children.length, H = 74; let i = 0, vis = false, hold = false;
  [...ul.children].slice(0, 5).forEach((e) => { const c = e.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.firstElementChild.tabIndex = -1; ul.append(c); });
  setInterval(() => {
    if (!vis || hold || document.hidden) return;
    win.scrollTop = 0; i++; ul.style.transition = "transform .8s cubic-bezier(.65,0,.2,1)"; ul.style.transform = `translateY(${-i * H}px)`;
    if (i === n) setTimeout(() => { i = 0; ul.style.transition = "none"; ul.style.transform = "none"; }, 850);
  }, 2400);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0.3 }).observe(win);
  win.addEventListener("pointerenter", () => { hold = true; }); win.addEventListener("pointerleave", () => { hold = false; });
  win.addEventListener("focusin", () => { hold = true; ul.style.transition = "none"; ul.style.transform = "none"; i = 0; }); win.addEventListener("focusout", () => { hold = false; win.scrollTop = 0; });
})();

/* ---------- Pied de page : livret ---------- */
(() => {
  const box = document.querySelector(".ftr__cta"); if (!box) return;
  const bk = box.querySelector(".ftr__bk"), b3 = box.querySelector(".ftr__bk3"), cv = box.querySelector(".ftr__wave"), g = cv.getContext("2d");
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, { sin, cos, min, max, PI } = Math, cl = (x) => min(1, max(0, x));
  const pins = [[43.2, 37.2], [55, 24], [67, 14.2], [92.05, 60.1], [67, 87.4]].map(([x, y]) => { const e = document.createElement("b"); e.style.cssText = `position:absolute;width:0;height:0;left:${x}%;top:${y}%`; b3.append(e); return e; });
  let p = 0, mx = 0, my = 0, tx = 0, ty = 0, hov = 0, hv = 0, on = false, run = false;
  const draw = (t) => {
    const W = cv.clientWidth, H = cv.clientHeight, k = 1 - p, small = innerWidth < 900;
    /* le livret reste toujours à droite du texte (au-dessus sur mobile), même pendant son arrivée */
    const s = small ? 1 - 0.08 * k : 0.9 + 0.2 * k, r = (small ? 3 : 7) * k + tx * 0.7, dx = small ? 0 : (0.03 + 0.1 * k) * W - tx * 12, dy = small ? 0 : 0.12 * k * W * 0.5625 - ty * 10;
    b3.style.transform = `translate3d(${dx}px,${dy}px,0) rotateX(${ty * -3}deg) rotateY(${tx * 4}deg) rotate(${r}deg) scale(${s})`;
    if (!W) return;
    const dp = min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(W * dp) || cv.height !== Math.round(H * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
    g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = "#FF7F00";
    /* la même nappe que sur la couverture du livret : trame en quinconce, gros points serrés sur le bord bas, de plus en plus fins vers le haut */
    const hh = min(H, 900), z = small ? 0.95 : max(1, min(1.45, W / 1000)), sx = 11.6 * z, nx = Math.ceil(W / sx) + 6, R = small ? 13 : 19, px = (mx * 0.5 + 0.5) * W, sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
    for (let i = -4; i < nx; i++) for (let row = 0; row < R; row++) {
      const v = row / (R - 1), w = 1 - v, x0 = (i + (row & 1) * 0.5) * sx, u = x0 / W, x = x0 + w * 18 * z * sin(u * 7 - t * 0.35), up = sm((u - 0.42) / 0.5);
      const low = H - hh * ((small ? 0.035 : 0.05) + (small ? 0.012 : 0.1) * up) + hh * (small ? 0.016 : 0.026) * (1 + 0.5 * up) * cos(u * 10.5 + 0.55 * sin(t * 0.45)) + hh * 0.006 * sin(u * 15 - t * 1.1);
      const th = hh * ((small ? 0.085 : 0.135) + (small ? 0.01 : 0.2) * up) * (1 + 0.16 * sin(u * 8.5 + 1.2 - t * 0.5));
      const near = hov * Math.exp(-(((x - px) / 110) ** 2)), y = low - th * w ** 1.1 - near * 12 * w + 3 * w * z * sin(u * 20 - t * 1.6);
      const o = min(1, 0.22 + 0.9 * v + 0.2 * near) * cl(p * 2.2 - 0.5 - u * 0.7); if (o < 0.02) continue;
      g.globalAlpha = o; g.beginPath(); g.arc(x, y, (0.4 + 2.2 * v ** 0.85 * (0.82 + 0.18 * sin(u * 9 - t * 0.9)) + 0.5 * near) * z, 0, 7); g.fill();
    }
    /* la vague passe derrière le livret : on découpe sa silhouette, et elle s'éteint dans son ombre */
    const o = cv.getBoundingClientRect(); g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.beginPath();
    pins.forEach((e) => { const q = e.getBoundingClientRect(); g.lineTo(q.left - o.left, q.top - o.top); });
    g.closePath(); g.shadowColor = "rgba(0,0,0,.9)"; g.shadowBlur = 34 * dp; g.shadowOffsetY = 14 * dp; g.fill(); g.shadowColor = "transparent"; g.globalCompositeOperation = "source-over";
  };
  if (RM) { p = 1; const f = () => draw(2); f(); addEventListener("resize", f); return; }
  box.classList.add("ftr--anim");
  const goal = () => { const r = box.getBoundingClientRect(), x = cl((innerHeight - r.top) / min(r.height, innerHeight)); return 1 - (1 - x) ** 1.7; };
  const tick = (n) => { if (!on) { run = false; return; } p += (goal() - p) * 0.12; tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06; hov += (hv - hov) * 0.06; draw(n / 1000); requestAnimationFrame(tick); };
  box.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const r = box.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; hv = 1; });
  box.addEventListener("pointerleave", () => { my = 0; hv = 0; });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; box.classList.toggle("ftr--live", on); if (on && !run) { run = true; requestAnimationFrame(tick); } }).observe(box);
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { box.classList.add("is-in"); io.disconnect(); } }, { rootMargin: "0px 0px -35% 0px" }).observe(box);
})();

/* ---------- Accueil : « Notre rôle », scènes 3D en pointillés ---------- */
(() => {
  const cvs = [...document.querySelectorAll(".role__c canvas")];
  if (!cvs.length) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { sin, cos, PI, min, max, hypot, floor } = Math, cl = (x) => min(1, max(0, x)), ss = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r.push(a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j] + (j === 3 ? a[i * 4 + 3] : 0)); return r; };
  const T = (x, y, z) => [1, 0, 0, x, 0, 1, 0, y, 0, 0, 1, z];
  const RX = (a) => [1, 0, 0, 0, 0, cos(a), -sin(a), 0, 0, sin(a), cos(a), 0];
  const RY = (a) => [cos(a), 0, sin(a), 0, 0, 1, 0, 0, -sin(a), 0, cos(a), 0];
  const RZ = (a) => [cos(a), -sin(a), 0, 0, sin(a), cos(a), 0, 0, 0, 0, 1, 0];
  const ap = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

  const MAT = { w: [0], o: [1], d: [2], s: [3], k: [4], g: [5] };
  const mk = () => {
    const S = [], F = [], L = [];
    const seg = (a, b, p, d = 1, hot = 0) => S.push([...a, ...b, p, d, hot]);
    const wire = (a, b, p, d = 0.3) => { L.push([...a, ...b, p]); seg(a, b, p, d); };
    const face = (pts, c, p, m, o = {}) => {
      const [A, B, C] = [pts[0], pts[1], pts[2]], u = B.map((v, i) => v - A[i]), v = C.map((v, i) => v - A[i]);
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...n) || 1; n = n.map((x) => x / l);
      const g0 = [0, 1, 2].map((i) => pts.reduce((q, e) => q + e[i], 0) / pts.length);
      if (((g0[0] - c[0]) * n[0] + (g0[1] - c[1]) * n[1] + (g0[2] - c[2]) * n[2]) * (o.inv ? -1 : 1) < 0) n = n.map((x) => -x);
      F.push({ pts, n, c: g0, p, m: MAT[m], b: o.b || 0, holes: o.holes, hot: m === "o", e: o.e || pts.map((_, i) => [i, (i + 1) % pts.length]) });
    };
    const ring = (ax, c, r, h, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI, u = r * cos(a), v = r * sin(a); return ax === "y" ? [c[0] + u, c[1] + h, c[2] + v] : [c[0] + u, c[1] + v, c[2] + h]; });
    const loop = (P, p, d, hot) => P.forEach((q, i) => seg(q, P[(i + 1) % P.length], p, d, hot));
    /* solide de révolution : profil [rayon, hauteur], capots compris */
    const lathe = (ax, c, prof, p, m, o = {}) => {
      const n = o.n || 28, Rg = prof.map(([r, h]) => ring(ax, c, r, h, n)), hot = m === "o" ? 1 : 0;
      for (let k = 0; k < prof.length - 1; k++) { const hm = (prof[k][1] + prof[k + 1][1]) / 2, cc = ax === "y" ? [c[0], c[1] + hm, c[2]] : [c[0], c[1], c[2] + hm]; for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([Rg[k][i], Rg[k][j], Rg[k + 1][j], Rg[k + 1][i]], cc, p, m, { ...o, e: i % floor(n / 7) ? [[0, 1], [2, 3]] : [[0, 1], [2, 3], [3, 0]] }); } }
      const mid = (prof[0][1] + prof[prof.length - 1][1]) / 2, cc = ax === "y" ? [c[0], c[1] + mid, c[2]] : [c[0], c[1], c[2] + mid];
      face(Rg[0], cc, p, o.cap || m, o); face(Rg[Rg.length - 1], cc, p, o.cap || m, o);
      Rg.forEach((q) => loop(q, p, o.d || 0.8, hot)); for (let i = 0; i < n; i += floor(n / 6)) for (let k = 0; k < Rg.length - 1; k++) seg(Rg[k][i], Rg[k + 1][i], p, 1, hot);
    };
    /* poutre effilée le long de y, découpée pour un tri de profondeur propre */
    const beam = (y0, y1, w0, w1, d0, d1, p, m, k = 1, o = {}) => {
      const q = (t) => { const y = y0 + (y1 - y0) * t, w = w0 + (w1 - w0) * t, d = d0 + (d1 - d0) * t, x = o.x || 0, z = o.z || 0; return [[x - w, y, z - d], [x + w, y, z - d], [x + w, y, z + d], [x - w, y, z + d]]; }, hot = m === "o" ? 1 : 0;
      for (let i = 0; i < k; i++) { const A = q(i / k), B = q((i + 1) / k), c = [o.x || 0, (A[0][1] + B[0][1]) / 2, o.z || 0]; for (let e = 0; e < 4; e++) face([A[e], A[(e + 1) % 4], B[(e + 1) % 4], B[e]], c, p, m, { ...o, e: [[1, 2], [3, 0], ...(i ? [] : [[0, 1]]), ...(i === k - 1 ? [[2, 3]] : [])] }); if (!i) face(A, c, p, m, o); if (i === k - 1) face(B, c, p, m, o); }
      const A = q(0), B = q(1); loop(A, p, 1, hot); loop(B, p, 1, hot); A.forEach((a, i) => seg(a, B[i], p, 1.2, hot));
    };
    return { S, F, L, seg, wire, face, ring, loop, lathe, beam };
  };
  const plate = (m, x, r, y = -1) => { m.lathe("y", [x, y, 0], [[r, -0.05], [r, 0]], 0, "k", { n: 48, b: -9 }); [0.55, 0.8].forEach((k) => { const q = m.ring("y", [x, y, 0], r * k, 0.003, 48); q.forEach((e, i) => m.wire(e, q[(i + 1) % 48], 0)); }); };
  /* anneau à section rectangulaire, dans le plan xy */
  const hoop = (m, r0, r1, z, p, mt, n = 52) => {
    const P = (r, i, h) => [r * cos(i / n * 2 * PI), r * sin(i / n * 2 * PI), h];
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * 2 * PI, c = [(r0 + r1) / 2 * cos(a), (r0 + r1) / 2 * sin(a), 0], rb = i % 13 ? [] : [[3, 0]];
      m.face([P(r1, i, -z), P(r1, i + 1, -z), P(r1, i + 1, z), P(r1, i, z)], c, p, mt, { e: [[0, 1], [2, 3], ...rb] });
      m.face([P(r0, i, -z), P(r0, i + 1, -z), P(r0, i + 1, z), P(r0, i, z)], c, p, mt, { e: [[0, 1], [2, 3]] });
      [-z, z].forEach((h) => m.face([P(r0, i, h), P(r0, i + 1, h), P(r1, i + 1, h), P(r1, i, h)], c, p, mt, { e: [[0, 1], [2, 3]] }));
    }
  };

  /* Lean : le désordre se range en un bloc compact */
  const lean = () => {
    const m = mk(), C = []; plate(m, 0, 1.12);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) for (let z = 0; z < 2; z++) {
      const i = C.length, h = (k) => { const q = sin(i * 12.9898 + k * 78.233) * 43758.5453; return (q - floor(q)) * 2 - 1; };
      m.beam(-0.17, 0.17, 0.2, 0.2, 0.27, 0.27, i + 1, (x + y + z) % 3 === 2 ? "o" : "w");
      C.push({ to: [(x - 1.5) * 0.42, -0.82 + y * 0.355, (z - 0.5) * 0.56], from: [h(1) * 1.2, -0.02 + h(2) * 0.62, h(3) * 0.6], r: [h(4) * 2.4, h(5) * 2.4], d: (y * 8 + x * 2 + z) / 24 });
    }
    return { ...m, still: 4, yaw: 0.5, tilt: 0.36, y: 0.5, k: 0.86, mats: (t) => {
      const u = (t % 8) / 8; return [I, ...C.map((c) => {
        const w = ss((u - 0.06 - c.d * 0.24) / 0.16) * (1 - ss((u - 0.84 - (1 - c.d) * 0.06) / 0.1)), f = 1 - w, b = sin(t * 1.1 + c.d * 20) * 0.05 * f;
        return mul(T(...c.to.map((q, i) => q * w + c.from[i] * f + (i === 1 ? b : 0))), mul(RY(c.r[0] * f), RX(c.r[1] * f)));
      })];
    } };
  };

  /* Qualité : un pied à coulisse mesure la pièce, la coche confirme la conformité */
  const gauge = () => {
    const m = mk(), P = 4.6, R = 0.48;
    const plateXY = (Q, z, p, mt, b) => { const c = [0, 1].map((k) => Q.reduce((a, e) => a + e[k], 0) / Q.length).concat(0), A = (h) => Q.map((e) => [e[0], e[1], h]), F = A(z), B = A(-z); m.face(F, c, p, mt, { b }); m.face(B, c, p, mt, { b }); Q.forEach((_, k) => { const l = (k + 1) % Q.length; m.face([F[k], F[l], B[l], B[k]], c, p, mt, { b, e: [[1, 2]] }); }); };
    m.beam(0.56, 0.74, 1.2, 1.2, 0.04, 0.04, 0, "w", 1, { b: -0.6 });
    plateXY([[-R, -0.5], [-R, 0.56], [-0.82, 0.56], [-0.82, 0.24], [-0.56, -0.5]], 0.05, 0, "w", -0.3);
    plateXY([[R, -0.5], [R, 0.5], [0.82, 0.5], [0.82, 0.24], [0.56, -0.5]], 0.05, 1, "o", -0.2);
    m.beam(0.5, 0.8, 0.2, 0.2, 0.08, 0.08, 1, "o", 1, { x: 0.66, b: 0.5 });
    m.lathe("z", [0, 0, 0], [[R, -0.12], [R, 0.1], [0.34, 0.13], [0.34, 0.2]], 2, "w", { n: 42 });
    const st = (t) => { const k = floor(t / P), u = t / P - k; return { u, open: 0.34 * (1 - ss((u - 0.18) / 0.16) * (1 - ss((u - 0.88) / 0.1))), rot: (k + ss(u / 0.17)) * PI / 3 }; };
    return { ...m, still: P * 0.65, yaw: 0.3, tilt: 0.24, y: -0.36, k: 0.98,
      mats: (t) => { const q = st(t); return [I, T(q.open, 0, 0), RZ(q.rot)]; },
      post: (g, pr, C, t) => {
        const { u, open } = st(t), q = (x, y, z) => pr(ap(C, x, y, z));
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1; g.beginPath();
        for (let i = 0; i <= 38; i++) { const x = -0.76 + i * 0.05; if (x > 0.43 + open && x < 0.89 + open) continue; const a = q(x, 0.56, 0.041), b = q(x, i % 5 ? 0.6 : 0.645, 0.041); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke();
        const k = ss((u - 0.4) / 0.13), o = 1 - ss((u - 0.84) / 0.06); if (k <= 0 || o <= 0) return;
        const A = [-0.17, 0.01], B = [-0.045, -0.12], D = [0.18, 0.14], c = min(1, k / 0.36), d = max(0, (k - 0.36) / 0.64), v = [q(A[0], A[1], 0.21), q(A[0] + (B[0] - A[0]) * c, A[1] + (B[1] - A[1]) * c, 0.21)];
        if (d) v.push(q(B[0] + (D[0] - B[0]) * d, B[1] + (D[1] - B[1]) * d, 0.21));
        g.globalAlpha = o; g.strokeStyle = "#FF7F00"; g.lineWidth = 6; g.beginPath(); v.forEach((e, i) => i ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1])); g.stroke(); g.globalAlpha = 1;
      } };
  };

  /* Industrie 4.0 : un engrenage connecté, qui émet son signal */
  const signal = () => {
    const m = mk(), N = 12, z = 0.13, G = [];
    for (let i = 0; i < N; i++) [[0, 0.53], [0.42, 0.53], [0.54, 0.68], [0.88, 0.68]].forEach(([a, r]) => { const h = (i + a) / N * 2 * PI; G.push([r * cos(h), r * sin(h)]); });
    const F = G.map((e) => [...e, z]), B = G.map((e) => [...e, -z]), O = [0, 0, 0];
    m.face(F, O, 1, "w", { b: 0.5 }); m.face(B, O, 1, "w");
    G.forEach((e, k) => { const l = (k + 1) % G.length, c = [(e[0] + G[l][0]) * 0.4, (e[1] + G[l][1]) * 0.4, 0]; m.face([F[k], F[l], B[l], B[k]], c, 1, "w", { e: [[1, 2], [2, 3]] }); });
    m.lathe("z", O, [[0.39, z], [0.37, z + 0.05]], 1, "w", { n: 42, b: 0.8 });
    m.lathe("z", O, [[0.17, z + 0.05], [0.17, z + 0.14]], 1, "o", { n: 28, b: 1.2 });
    return { ...m, still: 2.2, yaw: 0.34, tilt: 0.2, y: 0, k: 1,
      mats: (t) => [I, mul(T(0, -0.3, 0), RZ(-t * 0.35))],
      post: (g, pr, C, t) => {
        const u = (t % 2.8) / 2.8, q = (r, a) => pr(ap(C, r * cos(a), 0.5 + r * sin(a), 0)), o = 1 - ss((u - 0.8) / 0.18), d = q(0, 0);
        g.strokeStyle = "#FF7F00"; g.lineWidth = 6;
        [0.19, 0.35, 0.51].forEach((r, i) => { g.globalAlpha = 0.16 + 0.84 * ss((u - 0.12 - i * 0.15) / 0.12) * o; g.beginPath(); for (let k = 0; k <= 24; k++) { const e = q(r, PI * (0.25 + 0.5 * k / 24)); k ? g.lineTo(e[0], e[1]) : g.moveTo(e[0], e[1]); } g.stroke(); });
        g.globalAlpha = 1; g.fillStyle = "#FF7F00"; g.beginPath(); g.arc(d[0], d[1], 5.5, 0, 7); g.fill();
      } };
  };

  const sc = cvs.map((cv) => ({ cv, g: cv.getContext("2d"), on: false, ...({ lean, gauge, signal })[cv.dataset.k]() }));
  const draw = (o, t) => {
    const { cv, g } = o, W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    const dp = min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(W * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
    const s = min(W * 0.36, H * 0.42) * o.k, X0 = W / 2, Y0 = H * 0.5 + s * -o.y * 0.4, D = 4.8, cam = mul(RX(o.tilt), RY(o.yaw + sin(t * 0.25) * 0.28)), M = o.mats(t).map((m) => mul(cam, m));
    const pr = (c) => { const f = D / (D - c[2]); return [X0 + c[0] * s * f, Y0 - c[1] * s * f]; }, at = (m, p) => ap(m, p[0], p[1], p[2]);
    g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
    const gr = g.createRadialGradient(X0, Y0, 0, X0, Y0, s * 1.35); gr.addColorStop(0, "rgba(255,127,0,.17)"); gr.addColorStop(1, "rgba(255,127,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const vis = [];
    o.F.forEach((f) => {
      const m = M[f.p], c = at(m, f.c), n = f.n, nx = m[0] * n[0] + m[1] * n[1] + m[2] * n[2], ny = m[4] * n[0] + m[5] * n[1] + m[6] * n[2], nz = m[8] * n[0] + m[9] * n[1] + m[10] * n[2], gh = f.m === MAT.g;
      if (!gh && -nx * c[0] - ny * c[1] + nz * (D - c[2]) <= 0) return;
      vis.push([c[2] + f.b, f, 10 + 15 * max(0, -0.42 * nx + 0.66 * ny + 0.62 * nz), gh]);
    });
    vis.sort((a, b) => a[0] - b[0]);
    let wd = false; const gap = 4.6;
    const wires = () => { wd = true; g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 1; g.beginPath(); o.L.forEach((e) => { const m = M[e[6]], a = pr(ap(m, e[0], e[1], e[2])), b = pr(ap(m, e[3], e[4], e[5])); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }); g.stroke(); };
    vis.forEach(([z, f, k, gh]) => {
      if (!wd && z > -6) wires();
      const V = f.pts.map((p) => pr(at(M[f.p], p))), hot = f.hot || gh;
      if (!gh) { g.fillStyle = g.strokeStyle = hot ? `rgb(${k * 1.7 | 0},${k * 1.05 | 0},${k * 0.7 | 0})` : `rgb(${k | 0},${k | 0},${k * 1.06 | 0})`; g.lineWidth = 0.7; g.beginPath(); V.forEach((v, i) => i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])); g.closePath(); g.fill(); g.stroke(); }
      if (!f.e.length) return;
      g.strokeStyle = hot ? "rgba(255,127,0,.32)" : "rgba(255,255,255,.2)"; g.lineWidth = 0.8; g.beginPath(); f.e.forEach(([a, b]) => { g.moveTo(V[a][0], V[a][1]); g.lineTo(V[b][0], V[b][1]); }); g.stroke();
      if (gh && z < -8) return;
      g.strokeStyle = gh ? "rgba(255,138,30,.5)" : hot ? "#FF8A1E" : "#fff"; g.lineWidth = gh ? 1.2 : 1.7; g.beginPath();
      f.e.forEach(([i, j]) => { const a = V[i], b = V[j], n = max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / gap)); for (let q = 0; q < n; q++) { const u = (q + 0.5) / n, x = a[0] + (b[0] - a[0]) * u; g.moveTo(x, a[1] + (b[1] - a[1]) * u); g.lineTo(x + 0.01, a[1] + (b[1] - a[1]) * u); } }); g.stroke();
    });
    if (o.post) o.post(g, pr, cam, t);
    (o.links || []).forEach(([p, q, pt, pt2, al], i) => {
      g.globalAlpha = al ? al(t) : 1;
      const a = pr(at(M[p], pt)), b = pr(at(M[q], pt2 || pt)), cy = min(a[1], b[1]) - s * 0.2, cx = (a[0] + b[0]) / 2, B = (u) => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * cx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * cy + u * u * b[1]];
      g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.1; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke();
      g.fillStyle = "#FF7F00"; [a, b].forEach((e) => { g.beginPath(); g.arc(e[0], e[1], 3.4, 0, 7); g.fill(); });
      for (let k = 0; k < 2; k++) { const u = (t * 0.45 + i * 0.3 + k * 0.5) % 1, e = B(u); g.fillStyle = "rgba(255,127,0,.3)"; g.beginPath(); g.arc(e[0], e[1], 7, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(e[0], e[1], 2.6, 0, 7); g.fill(); }
    });
    g.globalAlpha = 1;
  };
  if (RM) { const all = () => sc.forEach((o) => draw(o, o.still)); all(); addEventListener("resize", all); return; }
  let run = false, t = 0, last = 0;
  const tick = (n) => { if (!sc.some((o) => o.on)) { run = false; return; } t += max(0, min(0.05, (n - last) / 1000)); last = n; sc.forEach((o) => o.on && draw(o, t)); requestAnimationFrame(tick); };
  const io = new IntersectionObserver((es) => { es.forEach((e) => { sc.find((o) => o.cv === e.target).on = e.isIntersecting; }); if (!run && sc.some((o) => o.on)) { run = true; last = performance.now(); requestAnimationFrame(tick); } });
  sc.forEach((o) => io.observe(o.cv));
})();

/* ---------- Pourquoi SynAppco : édito, sigle en 3D devant le mur ---------- */
(() => {
  const root = document.querySelector(".phero--ed"); if (!root) return;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const { min, max } = Math, cv = root.querySelector(".ed__mur"), fig = root.querySelector(".phero__fig"), man = root.querySelector(".ed__man"), items = [...root.querySelectorAll(".ed__pil li")];
  const U = `uniform highp vec4 S;uniform highp vec4 F;uniform highp float t;`;
  /* mur : gradins circulaires en graphite mat, taillés autour du sigle et éclairés par lui */
  const VS = `attribute vec3 p;` + U + `varying highp vec2 P;void main(){P=vec2(p.x*.5+.5,.5-p.y*.5)*S.xy;gl_Position=vec4(p.xy,.9995,1.);}`;
  const FS = `precision highp float;varying highp vec2 P;uniform sampler2D G;uniform vec3 ac;uniform float th,lit,kk;` + U + `
void main(){vec2 d=(P-F.xy)/F.z,sc=vec2(-.167,-.24),e=(d-sc)/.33;float er=length(e),px=.33*F.z;vec2 ed=e/max(er,.001),L=normalize(vec2(-.6,-.8));
 float pt=.40,u=(er-1.30)/pt,k=max(floor(u),-1.),a=u<0.?1e3:fract(u)*pt*px,b=u<0.?-u*pt*px:(1.-fract(u))*pt*px;
 float up=dot(ed,L),orb=exp(2.6*(dot(ed,vec2(cos(th),sin(th)))-1.));
 float pool=F.w>.5?exp(-dot((d-vec2(-.05,-.15))*vec2(.85,.85),(d-vec2(-.05,-.15))*vec2(.85,.85))*1.1):exp(-dot(d,d)*.8);
 float w=(k+1.)/6.-kk*1.35+.12,wave=exp(-w*w*46.)*smoothstep(0.,.08,kk)*(1.-smoothstep(.7,1.,kk));
 float run=u<0.?0.:fract(u);
 float v=.112+.012*k*step(0.,u)+.05*(1.-run)*step(0.,u)-.028*up*(run-.4)*step(0.,u);v*=mix(.45,1.35,pool)*(1.+.10*sin(k*1.1-t*.9)+.55*wave);
 v*=1.-.55*smoothstep(mix(6.,46.,max(up,0.)),0.,b)*(.35+.65*max(up,0.));
 vec3 c=v*vec3(1.02,1.,1.005);
 float ri=smoothstep(3.4,1.6,abs(a-1.6));
 c+=ri*vec3(.92,.94,1.)*(.03+.17*max(-up,0.))*mix(.3,1.,pool)*(1.+1.3*wave);
 vec4 T=texture2D(G,e*.25+.5);c*=1.-.5*texture2D(G,(e-vec2(.12,.2))*.25+.5).a;
 float gl=(dot(T.rgb,.22+.5*ac)+T.a*1.05)*(.5+1.75*orb)*mix(.12,1.,smoothstep(.62,1.02,er))*lit;
 c+=vec3(1.,.47,.10)*gl*.62+vec3(1.,.8,.55)*gl*gl*.16;
 float far=exp(-max(er-1.,0.)*.95)*lit;c+=vec3(1.,.5,.13)*far*(ri*(.10+.95*orb+.35*wave)+(1.-run)*step(0.,u)*.085*orb);
 float l=F.w>.5?smoothstep(F.x-F.z*1.3,F.x-F.z*.5,P.x):smoothstep(F.y-F.z*.95,F.y-F.z*.5,P.y);
 c=mix(vec3(.086,.086,.09)+(c-.09)*.16,c,l);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.009;gl_FragColor=vec4(c,1.);}`;
  /* sigle : trois morceaux, un par pilier */
  const VL = `attribute vec3 p;attribute vec3 n;uniform mat3 R;uniform vec3 off,C;uniform float sc;uniform vec2 M;` + U + `varying highp vec3 N,P,Q;
void main(){vec3 l=p+off,w=R*l*sc+C;N=R*n;P=w;Q=l;float k=1300./(1300.-w.z);vec2 o=F.xy+(w.xy-F.xy)*k+M*w.z*.6;gl_Position=vec4(o.x/S.x*2.-1.,1.-o.y/S.y*2.,-w.z/900.,1.);}`;
  const FL = `precision highp float;varying highp vec3 N,P,Q;uniform float act,sw,sc,th;uniform vec3 C;` + U + `
void main(){vec3 n=normalize(N*vec3(1.,-1.,1.));vec3 p=(P-C)/sc*vec3(1.,-1.,1.);vec2 o2=vec2(cos(th),-sin(th));
 vec3 l=normalize(vec3(o2*1.25+vec2(-.25,.35),1.25)-p),v=normalize(vec3(-p.xy*.3,3.)),r=reflect(-v,n);
 float D=max(dot(n,l),0.),sp=pow(max(dot(r,l),0.),14.),rim=smoothstep(.35,.02,abs(r.x-.75))*step(.2,abs(n.z)+.5);
 float g=dot(Q.xy,vec2(.8,-.6))-sw,band=exp(-g*g*26.);
 float edge=smoothstep(.96,.6,abs(n.z)),orb=exp(3.4*(dot(normalize(p.xy+1e-4),o2)-1.));
 float k=.52+.50*D+.30*sp+.12*rim+band*.3+act*.12+edge*(orb*1.15+act*.18-.12);vec3 b=vec3(1.,.478,.0);
 vec3 c=b*min(k,1.)+(vec3(1.,.86,.7)-b)*clamp((k-1.)*.95,0.,.62);
 vec2 d=((P.xy-F.xy)/F.z-vec2(.317,.07))/.86;float sh=max(smoothstep(1.2,.5,length((d-vec2(.06,.2))/vec2(.29,.38))),smoothstep(1.35,.45,length((d-vec2(.045,-.27))/vec2(.12,.18))));
 c*=1.-.34*sh;gl_FragColor=vec4(c,1.);}`;
  const SIG = [[[184.1,16.6],[193.5,16],[209.5,16.1],[222.3,17.3],[234.3,19.3],[248.8,22.7],[260.9,26.6],[275.8,32.8],[281.8,35.7],[282.5,36.6],[282.3,37.8],[277.1,43.6],[273.9,49.4],[269.3,66.9],[264.2,82.8],[258.2,97.8],[251,111.6],[242.8,123.3],[235.6,131.2],[227.4,138.9],[218.5,146],[210.7,151.2],[208,151.4],[188.1,144.3],[179.1,140.4],[173.6,136.9],[168.1,131.4],[153.9,109.6],[149.8,101.8],[147.5,96],[146.5,89.7],[147.9,77.5],[147.9,63.5],[146.5,54.9],[144.2,48.2],[141,42.5],[137.8,38.6],[133.5,35],[127.7,31.4],[129.3,29.9],[135.1,27.6],[153.3,21.8],[169.7,18.3]],[[83.9,57.6],[85,58.6],[85.5,64.9],[87.5,72],[89.9,76.6],[92.4,80.1],[98.4,86.1],[105.5,91],[115.3,96.2],[128.1,101.3],[132.2,104.4],[135.9,108.6],[142.1,117.4],[154.2,139.3],[156.7,147.7],[157,155.5],[156.6,161.3],[153,186.5],[153.2,197.3],[154.8,203.8],[157.8,210.8],[162.1,217.4],[166.4,222.1],[167.1,224.5],[166.6,236.3],[164.8,248.3],[161.4,259.9],[157.7,268.1],[149.4,280.8],[140.2,290.6],[130.5,299],[115.4,308.9],[111.6,312.2],[107.7,317.2],[103.9,324.3],[101.9,331.5],[101.3,338.3],[103,348.4],[103.4,351.2],[99.5,349],[85.6,338.9],[75.5,330],[65,319.5],[58.1,311.4],[44.8,292.7],[34.7,273.9],[26.7,253.8],[21.2,232.4],[19.3,221.3],[18.2,209.5],[18.1,185.5],[20.2,167.7],[24.6,148.1],[27.7,138.1],[32.8,125.1],[36.8,116.3],[42.8,105.3],[53.6,89.1],[66.8,73.4],[75.8,64.4]],[[332.1,74.8],[333,74.7],[334.9,76.6],[348.5,94],[356.7,106.9],[363.2,119.3],[369.1,133.3],[373.2,145.3],[376.1,156.4],[378.7,169.7],[380.8,193.5],[380.5,207.3],[378.8,224.4],[375.9,239.4],[372.4,251.9],[368.2,263.8],[364.1,273.6],[356.2,288.7],[348.8,300.3],[338.9,313.4],[332.8,320.4],[322.4,330.8],[310.4,340.9],[299.4,348.9],[290,354.6],[277.7,361.1],[263.7,367.1],[251.7,371.2],[238.2,374.7],[221.1,377.6],[209.5,378.6],[193.5,378.8],[185.5,378.3],[165.7,375.8],[152.7,372.8],[150.8,371.9],[151,371.2],[159.7,366.2],[164.8,361.4],[170.1,353.6],[173.1,344.5],[173.8,338.5],[173.6,333.9],[171.2,323.4],[169,310.5],[168.1,301.5],[167.8,287.5],[168.4,277.9],[170.1,268.5],[172.6,260.1],[175.8,252.3],[182.3,240.8],[188.1,233.5],[190.5,232.9],[201.1,232.5],[206.7,231.2],[211.9,229.3],[217.6,226.1],[221.6,223.1],[226.6,218.1],[230,213.5],[233.1,207.7],[235.2,201.7],[236.2,196.5],[236.5,189.5],[235.9,183.5],[234.5,178],[232.1,172.4],[227.6,165],[227.3,162.8],[229.9,157.4],[234.1,150.6],[247.1,133.6],[252.4,127.8],[261.6,119.1],[277.3,107.9],[294.3,98.8],[316,90.5],[320.5,88],[326.9,82.4]]].map((l) => l.map(([x, y]) => [(x - 199.4) / 181.4, (y - 197.4) / 181.4]));
  const tri = (P) => { /* découpe en triangles */
    const id = P.map((_, i) => i), T = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 9999;
    while (id.length > 3 && guard--) { let ok = false; for (let i = 0; i < id.length; i++) { const a = id[(i + id.length - 1) % id.length], b = id[i], c = id[(i + 1) % id.length]; if (cr(P[a], P[b], P[c]) <= 1e-9) continue; if (id.some((k) => k !== a && k !== b && k !== c && cr(P[a], P[b], P[k]) >= 0 && cr(P[b], P[c], P[k]) >= 0 && cr(P[c], P[a], P[k]) >= 0)) continue; T.push(a, b, c); id.splice(i, 1); ok = true; break; } if (!ok) id.splice(0, 1); }
    T.push(...id); return T;
  };
  const solid = (P) => {
    const n = P.length, B = 0.014, Z = 0.1, E = P.map((a, i) => { const b = P[(i + 1) % n], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; });
    const mid = P.map((_, i) => { const a = E[(i + n - 1) % n], b = E[i], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return { m: [x / l, y / l], k: min(1.8, 2 / l), hard: a[0] * b[0] + a[1] * b[1] < 0.75 }; });
    const I = P.map((p, i) => [p[0] - mid[i].m[0] * B * mid[i].k, p[1] - mid[i].m[1] * B * mid[i].k]), V = [], put = (p, z, N) => V.push(p[0], p[1], z, N[0], N[1], N[2]);
    const T = tri(P); for (const s of [1, -1]) T.forEach((i) => put(I[i], s * Z, [0, 0, s]));
    const quad = (a, b, za, zb, nz) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = 1 / Math.hypot(1, nz), f = (k) => { const m = mid[k].hard ? E[i] : mid[k].m; return [m[0] * q, m[1] * q, nz * q]; }, A = f(i), C = f(j); put(a[i], za, A); put(a[j], za, C); put(b[i], zb, A); put(b[i], zb, A); put(a[j], za, C); put(b[j], zb, C); } };
    quad(P, P, Z - B, B - Z, 0); quad(I, P, Z, Z - B, 1); quad(I, P, -Z, B - Z, -1); return V;
  };
  const g = cv.getContext("webgl", { alpha: true, antialias: true, preserveDrawingBuffer: RM }); if (!g) return;
  const prog = (vs, fs, names) => { const P = g.createProgram(); [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(([y, src]) => { const s = g.createShader(y); g.shaderSource(s, src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(s)); g.attachShader(P, s); }); g.bindAttribLocation(P, 0, "p"); g.bindAttribLocation(P, 1, "n"); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) { console.error(g.getProgramInfoLog(P)); return null; } const u = { P }; names.forEach((x) => (u[x] = g.getUniformLocation(P, x))); return u; };
  const u = prog(VS, FS, ["kk", "S", "F", "t", "G", "ac", "th", "lit"]), z = prog(VL, FL, ["R", "off", "C", "sc", "M", "S", "F", "t", "act", "sw", "th"]); if (!u || !z) return;
  const buf = (a) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.STATIC_DRAW); return b; };
  const wall = buf([-1, -1, 0, 3, -1, 0, -1, 3, 0]), logo = SIG.map((p) => { const v = solid(p); return { b: buf(v), n: v.length / 6 }; });
  g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.enable(g.DEPTH_TEST);
  /* silhouette floutée de chaque morceau : la lueur projetée sur les lames */
  const halo = () => {
    const n = 128, D = new Uint8Array(n * n * 4), all = new Float32Array(n * n), c2 = document.createElement("canvas"); c2.width = c2.height = n; const x2 = c2.getContext("2d", { willReadFrequently: true });
    const blur = (a, R) => { for (let q = 0; q < 6; q++) { const o = new Float32Array(n * n), v = q % 2; for (let y = 0; y < n; y++) { let m = 0; const at = (i) => (i < 0 || i >= n ? 0 : a[v ? i * n + y : y * n + i]); for (let i = -R; i <= R; i++) m += at(i); for (let i = 0; i < n; i++) { o[v ? i * n + y : y * n + i] = m / (2 * R + 1); m += at(i + R + 1) - at(i - R); } } a = o; } return a; };
    SIG.forEach((P, k) => { x2.clearRect(0, 0, n, n); x2.beginPath(); P.forEach(([x, y]) => x2.lineTo((x / 4 + 0.5) * n, (y / 4 + 0.5) * n)); x2.fill(); const d = x2.getImageData(0, 0, n, n).data; let a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) { a[i] = d[i * 4 + 3]; all[i] += a[i]; } a = blur(a, 4); for (let i = 0; i < n * n; i++) D[i * 4 + k] = min(255, a[i]); });
    blur(all, 9).forEach((v, i) => { D[i * 4 + 3] = min(255, v); });
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, D);
    [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b));
  };
  halo();
  const quad = () => { g.bindBuffer(g.ARRAY_BUFFER, wall); g.vertexAttribPointer(0, 3, g.FLOAT, false, 12, 0); g.vertexAttribPointer(1, 3, g.FLOAT, false, 12, 0); g.drawArrays(g.TRIANGLES, 0, 3); };
  let W, H, FF;
  const size = () => {
    const R = root.getBoundingClientRect(), f = fig.getBoundingClientRect(), d = min(2, devicePixelRatio || 1), wide = innerWidth >= 900; W = R.width; H = R.height;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.viewport(0, 0, cv.width, cv.height);
    FF = [f.left - R.left + f.width / 2, f.top - R.top + f.width * 0.5, f.width, wide ? 1 : 0];
  };
  let st = 0, cur = 0, px = 0, py = 0, mx = 0, my = 0; const DUR = 2.4, HOLD = 5.5;
  const io = (x) => (x = min(1, max(0, x)), x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), DIR = [[0, -1], [-0.95, 0.12], [0.8, 0.5]], PIECE = [0, 2, 1], A = [0, 0, 0];
  const draw = (t, k, ent) => {
    g.clearColor(0.05, 0.045, 0.04, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.useProgram(u.P); g.uniform4f(u.S, W, H, 0, 0); g.uniform4fv(u.F, FF); g.uniform1f(u.t, t); g.uniform1f(u.kk, k); g.uniform1i(u.G, 0); g.uniform3f(u.ac, A[0], A[1], A[2]); g.uniform1f(u.th, t * 0.85 - 2.2); g.uniform1f(u.lit, io((ent - 0.55) / 0.75)); quad();
    if (ent <= 0) return;
    const e = io(ent), w = FF[2], th = t * 0.85 - 2.2, ry = 0.13 * Math.cos(th) + px * 0.09, rx = 0.09 * Math.sin(th) + py * 0.05, c = Math.cos(ry), s = Math.sin(ry), C = Math.cos(rx), S = Math.sin(rx);
    g.useProgram(z.P); g.uniform4f(z.S, W, H, 0, 0); g.uniform4fv(z.F, FF); g.uniform1f(z.t, t); g.uniform1f(z.th, th); g.uniform2f(z.M, px * 0.22, py * 0.1);
    g.uniformMatrix3fv(z.R, false, [c, S * s, -C * s, 0, C, S, s, -S * c, C * c]); g.uniform3f(z.C, FF[0] - w * 0.167, FF[1] - w * 0.24, w * 0.12); g.uniform1f(z.sc, w * 0.322); g.uniform1f(z.sw, -1.6 + 3.4 * io((k * DUR - 0.5) / 1.9));
    logo.forEach((o, i) => { const a = A[i], f = (1 - e) * 1.6; g.uniform3f(z.off, DIR[i][0] * f, DIR[i][1] * f, a * 0.09); g.uniform1f(z.act, a); g.bindBuffer(g.ARRAY_BUFFER, o.b); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.vertexAttribPointer(1, 3, g.FLOAT, false, 24, 12); g.drawArrays(g.TRIANGLES, 0, o.n); });
  };
  /* les trois piliers : les lettres roulent en orange l'une après l'autre */
  items.forEach((li) => { const b = li.firstElementChild, txt = b.textContent; b.setAttribute("aria-label", txt); let n = 0; b.innerHTML = '<span aria-hidden="true">' + txt.split(" ").map((w) => '<span class="ed__w">' + [...w].map((c) => `<i data-c="${c}" style="--n:${n++}">${c}</i>`).join("") + "</span>").join(" ") + "</span>"; });
  size();
  if (RM) { items[0].classList.add("is-on"); const f = () => { size(); A[0] = 1; draw(1.6, 1, 2); }; f(); new ResizeObserver(f).observe(root); return; }
  new ResizeObserver(size).observe(root);
  let queue = null;
  const go = (i) => { if (st < DUR * 0.8 && began) { queue = i; return; } cur = i; st = 0; queue = null; items.forEach((e, k) => e.classList.toggle("is-on", k === i)); };
  items.forEach((e, i) => e.firstElementChild.addEventListener("click", () => i !== cur && go(i)));
  if (FINE) { root.addEventListener("pointermove", (e) => { const r = root.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; }); root.addEventListener("pointerleave", () => { mx = my = 0; }); }
  let on = false, run = false, t = 0, born = 0, last = 0, began = false;
  const tick = (n) => {
    if (!on) { run = false; return; }
    const dt = max(0, min(1, (n - last) / 1000)); last = n; t += dt; if (document.body.classList.contains("is-ready")) born += dt;
    if (!began && born > 0.3) { items[0].classList.add("is-on"); began = true; }
    if (began) { st += dt; items[cur].style.setProperty("--av", min(1, st / HOLD).toFixed(3)); if (queue !== null && st >= DUR * 0.8) go(queue); else if (st > HOLD) go((cur + 1) % 3); }
    px += (mx - px) * min(1, dt * 2.5); py += (my - py) * min(1, dt * 2.5); man.style.transform = `translate(${(px * -6).toFixed(2)}px,0)`;
    A.forEach((v, i) => { const on = began && PIECE[cur] === i && born > 1.9 ? 1 : 0; A[i] += (on - v) * min(1, dt * 3.2); });
    draw(t, began ? min(1, st / DUR) : 0, (born - 0.3) / 1.9); requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(tick); } }).observe(root);
})();
