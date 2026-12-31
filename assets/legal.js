/* Pages légales : le sommaire suit la lecture (document et article en cours) */
(() => {
  "use strict";
  const nav = document.querySelector(".lg__n"); if (!nav) return;
  const L = [...nav.querySelectorAll("li a")], T = L.map((a) => document.getElementById(a.getAttribute("href").slice(1)));
  const G = [...nav.querySelectorAll(".lg__g")], D = G.map((g) => document.getElementById(g.querySelector(".lg__d").getAttribute("href").slice(1)));
  let cur = -2, doc = -2, tick = 0;
  const der = (a, y) => { let k = -1; a.forEach((e, i) => { if (e && e.getBoundingClientRect().top <= y) k = i; }); return k; };
  const maj = () => {
    tick = 0; const y = Math.min(innerHeight * 0.35, 240);
    const d = Math.max(0, der(D, y)); let c = der(T, y);
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) c = T.length - 1;
    if (G.length && c >= 0 && L[c].closest(".lg__g") !== G[d]) c = -1; /* préambule du document suivant */
    if (d !== doc) { doc = d; G.forEach((g, i) => g.classList.toggle("is-on", i === d)); }
    if (c === cur) return; cur = c;
    L.forEach((a, i) => { a.classList.toggle("is-on", i === c); i === c ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
    if (c >= 0 && nav.scrollHeight > nav.clientHeight) { const n = nav.getBoundingClientRect(), b = L[c].getBoundingClientRect(); if (b.top < n.top + 40 || b.bottom > n.bottom - 40) nav.scrollTop += b.top - n.top - n.height / 2; }
  };
  const dem = () => { tick = tick || requestAnimationFrame(maj); };
  addEventListener("scroll", dem, { passive: true }); addEventListener("resize", dem); maj();
})();
