/* SynAppco — couche « dynamisme » commune aux 7 pages
   1. Fil conducteur : sommaire latéral des chapitres de la page (on sait toujours où l'on est)
   2. Titres de section : les mots montent un à un
   3. Lecture guidée : les paragraphes clés s'allument au fil du défilement
   4. Profondeur : les photos glissent légèrement à un rythme différent du texte
   5. En-têtes de page : le visuel recule et le texte s'efface en douceur
   6. Bandeaux de mots-clés qui défilent avec le scroll
   7. Cartes et photos qui s'inclinent sous la souris */
(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const G = window.gsap && window.ScrollTrigger;
  const S = window.__syn || {};

  /* ---------- 1. Fil conducteur ---------- */
  const secs = $$("main > section[id]").filter((s) => s.id !== "top" && $("h2", s));
  if (secs.length > 2) {
    const nav = document.createElement("nav");
    nav.className = "fil"; nav.setAttribute("aria-label", "Chapitres de la page");
    const clean = (t) => t.replace(/\s+/g, " ").replace(/^\d+\s*/, "").trim();
    nav.innerHTML = '<ol>' + secs.map((s, i) => {
      const k = $(".kicker", s), h = $("h2", s);
      let lab = clean(s.dataset.chap || (k ? k.textContent : h.textContent));
      if (lab.length > 32) lab = lab.split(" ").slice(0, 3).join(" ");
      return `<li><a href="#${s.id}"><b>${String(i + 1).padStart(2, "0")}</b><span>${lab}</span></a></li>`;
    }).join("") + "</ol>";
    document.body.appendChild(nav);
    const links = $$("a", nav);
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = secs.indexOf(e.target);
      links.forEach((a, k) => a.classList.toggle("is-on", k === i));
      const a = links[i]; links.forEach((l) => l.classList.remove("flash")); void a.offsetWidth; a.classList.add("flash");
      clearTimeout(nav._t); nav._t = setTimeout(() => a.classList.remove("flash"), 1800);
      nav.classList.toggle("on-dark", !e.target.classList.contains("light"));
      nav.style.setProperty("--p", (i + 1) / secs.length);
    }), { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach((s) => io.observe(s));
    const first = secs[0];
    new IntersectionObserver(([e]) => nav.classList.toggle("is-shown", e.boundingClientRect.top < innerHeight * 0.6 || !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: [0, 0.2, 0.5] }).observe(first);
    addEventListener("scroll", () => {
      const r = first.getBoundingClientRect(), f = $(".ftr");
      const end = f ? f.getBoundingClientRect().top < innerHeight * 0.6 : false;
      nav.classList.toggle("is-shown", r.top < innerHeight * 0.6 && !end);
    }, { passive: true });
  }

  /* ---------- 2. Titres : mots qui montent ---------- */
  const splitWords = (el, cls) => {
    const walk = (n) => [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const parts = c.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p, k) => {
          if (!p) return;
          // ponctuation collée au mot précédent : laissée en texte brut pour ne jamais passer seule à la ligne
          if (k === 0 && /^[,.;:!?…»)]+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement("span"); w.className = cls;
          const i = document.createElement("span"); i.textContent = p; w.appendChild(i); frag.appendChild(w);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
    });
    walk(el);
    // la ponctuation qui suit un mot mis en valeur (em, strong…) reste collée à ce mot
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), glue = [];
    while (tw.nextNode()) { const t = tw.currentNode, m = t.textContent.match(/^[,.;:!?…»)]+/); if (m && t.previousSibling && t.previousSibling.nodeType === 1) glue.push([t, m[0]]); }
    glue.forEach(([t, p]) => {
      const prev = t.previousSibling, box = document.createElement("span");
      box.className = "nobr"; prev.replaceWith(box); box.appendChild(prev);
      box.appendChild(document.createTextNode(p)); t.textContent = t.textContent.slice(p.length);
    });
    return $$("." + cls, el);
  };
  if (!RM) {
    const tio = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-up"); tio.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    $$("h2.h-sect").forEach((h) => {
      if (h.closest(".hero")) return;
      const ws = splitWords(h, "wd");
      ws.forEach((w, i) => w.style.setProperty("--i", i));
      h.classList.add("wsplit");
      tio.observe(h);
    });
  }

  /* ---------- 3. Lecture guidée ---------- */
  if (G && !RM) {
    $$("p.lead, .chain__lead, #vision .cols2 p, #vision .adapt__lead").forEach((p) => {
      const ws = splitWords(p, "rw");
      p.classList.add("reading");
      gsap.to(ws.map((w) => w.firstChild), {
        opacity: 1, stagger: 0.04, ease: "none",
        scrollTrigger: { trigger: p, start: "top 98%", end: "bottom 80%", scrub: 0.3 },
      });
    });
  }

  /* ---------- 4. Profondeur des photos ---------- */
  if (G && !RM) {
    $$(".ph img, .pole__photo img, .sector img, .secgrid__i img, .xg__stage").forEach((img) => {
      if (img.closest(".hero, .phero, .mt__view, .dna, .vals")) return;
      const box = img.closest("figure, a, section") || img;
      img.classList.add("plx");
      gsap.fromTo(img, { "--py": "-6%" }, { "--py": "6%", ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- 5. En-têtes de page ---------- */
  const ph = $(".phero:not(.phero--ed)");
  if (ph && G && !RM) {
    gsap.timeline({ scrollTrigger: { trigger: ph, start: "top top", end: "bottom top", scrub: true } })
      .to(".phero__bg", { scale: 1.15, opacity: 0.4, ease: "none" }, 0)
      .to(".phero__in", { yPercent: -18, opacity: 0, ease: "none" }, 0);
  }

  /* ---------- 6. Bandeaux de mots-clés ---------- */
  $$("div.kband").forEach((b) => {
    const row = $(".kband__row", b);
    row.innerHTML += row.innerHTML; // boucle continue
    if (RM) return;
    let x = 0, dir = -1, w = 0;
    const measure = () => (w = row.scrollWidth / 2);
    measure(); addEventListener("resize", measure);
    let vis = false;
    new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(b);
    (function tick() {
      requestAnimationFrame(tick);
      if (!vis || !w) return;
      const v = S.vel || 0;
      if (Math.abs(v) > 0.5) dir = v > 0 ? -1 : 1;
      x += dir * (0.6 + Math.min(Math.abs(v) * 0.35, 9));
      if (x <= -w) x += w; if (x > 0) x -= w;
      row.style.transform = `translate3d(${x}px,0,0)`;
    })();
  });

  /* ---------- 7. Inclinaison sous la souris ---------- */
  if (FINE && !RM) {
    $$(".secgrid__i, .way, .xg__stage, .pole__photo, .sector__media, .adapt__img, .split__img").forEach((c) => {
      c.classList.add("tilt");
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${y * -5}deg)`;
        c.style.setProperty("--gx", (x + 0.5) * 100 + "%"); c.style.setProperty("--gy", (y + 0.5) * 100 + "%");
      });
      c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
  }

  /* ---------- 8. Signature : les blocs « atterrissent » ----------
     - cadres qui s'ouvrent jusqu'au plein écran au scroll (la photo dézoome en même temps)
     - le hero se referme en carte quand on le quitte
     - chiffres qui arrivent de très loin (zoom arrière)
     - photo des métiers qui s'ouvre en iris à chaque changement */
  if (G && !RM) {
    $$(".sec__stage, .gallery, .adapt__img, .mt__view").forEach((el) => {
      el.classList.add("opn");
      gsap.fromTo(el, { "--ins": 1 }, { "--ins": 0, ease: "none", scrollTrigger: { trigger: el, start: "top 98%", end: "top 25%", scrub: 0.6 } });
    });
    const hero = $(".hero");
    if (hero) { hero.classList.add("opn", "opn--out"); gsap.fromTo(hero, { "--ins": 0 }, { "--ins": 1, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.4 } }); }
    $$(".stat b").forEach((b, k) => gsap.fromTo(b, { scale: 2.2, opacity: 0, filter: "blur(12px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", ease: "power2.out", scrollTrigger: { trigger: b, start: "top 100%", end: "top 62%", scrub: 0.5 } }));
  }
  if (!RM) {
    const mv = $(".mt__view img");
    if (mv) new MutationObserver(() => mv.animate(
      [{ clipPath: "circle(0% at 50% 50%)", transform: "scale(1.35)" }, { clipPath: "circle(80% at 50% 50%)", transform: "scale(1)" }],
      { duration: 900, easing: "cubic-bezier(.77,0,.18,1)" })).observe(mv, { attributes: true, attributeFilter: ["src"] });
  }

  if (G) addEventListener("load", () => ScrollTrigger.refresh());
})();
