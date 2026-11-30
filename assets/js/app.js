(() => {
  const header = document.querySelector(".site-header");
  const navigation = Array.from(header.querySelectorAll(".site-nav a, .header-contact"), (link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  let currentLink = null;
  let frame = 0;

  function updateNavigation() {
    frame = 0;
    const readingLine = header.getBoundingClientRect().bottom + 24;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atBottom
      ? navigation.at(-1)
      : navigation.findLast(({ section }) => section.getBoundingClientRect().top <= readingLine);
    const nextLink = active?.link ?? null;

    if (nextLink === currentLink) return;
    currentLink?.removeAttribute("aria-current");
    nextLink?.setAttribute("aria-current", "location");
    currentLink = nextLink;
  }

  function scheduleNavigationUpdate() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
  window.addEventListener("resize", scheduleNavigationUpdate);
  window.addEventListener("pageshow", scheduleNavigationUpdate);
  document.querySelectorAll(".case-study").forEach((caseStudy) => {
    caseStudy.addEventListener("toggle", scheduleNavigationUpdate);
  });
  scheduleNavigationUpdate();

  const copyButton = document.getElementById("copy-email");
  const emailLink = document.querySelector(".contact-actions a");
  const copyStatus = document.getElementById("copy-status");
  const email = emailLink.getAttribute("href").slice("mailto:".length);

  if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        copyStatus.textContent = "Email copied.";
      } catch {
        copyStatus.textContent = email;
      }
    });
  }

  const heroWords = document.querySelectorAll(".hero .word");

  heroWords.forEach((word) => {
    const text = word.textContent;
    word.setAttribute("aria-label", text);
    word.replaceChildren(...[...text].map((char, i) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.style.setProperty("--i", i);
      span.setAttribute("aria-hidden", "true");
      return span;
    }));

    const activate = () => {
      heroWords.forEach((other) => other.setAttribute("aria-pressed", String(other === word)));
      word.classList.add("play");
    };

    word.addEventListener("pointerenter", activate);
    word.addEventListener("focus", activate);
    word.addEventListener("click", activate);
    word.addEventListener("pointerleave", () => {
      word.setAttribute("aria-pressed", "false");
      word.classList.remove("play");
    });
    word.addEventListener("animationend", (event) => {
      if (event.target === word.lastElementChild) word.classList.remove("play");
    });
  });

  const heroVisual = document.querySelector(".hero-visual");
  const heroArt = heroVisual.querySelector("img");

  if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    heroVisual.addEventListener("pointermove", (event) => {
      const box = heroVisual.getBoundingClientRect();
      const x = (event.clientX - box.left - box.width / 2) * .06;
      const y = (event.clientY - box.top - box.height / 2) * .06;
      heroArt.style.translate = `${x}px ${y}px`;
    });
    heroVisual.addEventListener("pointerleave", () => {
      heroArt.style.translate = "";
    });
  }

  const chapters = [...document.querySelectorAll(".chapter")];

  if (chapters.length) {
    document.documentElement.classList.add("js");
    const map = document.querySelector(".map");
    const index = document.querySelector(".index");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const NS = "http://www.w3.org/2000/svg";
    const el = (name, attrs, parent) => {
      const node = document.createElementNS(NS, name);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      parent.append(node);
      return node;
    };
    const pad = (n) => String(n).padStart(2, "0");
    const xs = [225, 120, 210, 105, 40];
    const step = chapters.length > 1 ? 200 / (chapters.length - 1) : 0;
    const points = chapters.map((_, i) => ({ x: xs[i % xs.length], y: 75 + i * step }));

    points.slice(1).forEach((point, i) =>
      el("line", { class: "link", x1: points[i].x, y1: points[i].y + 8, x2: point.x, y2: point.y + 8 }, map));

    const tiles = points.map((point, i) => {
      const tile = el("g", { class: "tile", transform: `translate(${point.x} ${point.y})` }, map);
      const g = el("g", {}, tile);
      el("path", { class: "edge", d: "M-30 0 L0 15 L30 0 V8 L0 23 L-30 8 Z" }, g);
      el("path", { class: "top", d: "M0 -15 L30 0 L0 15 L-30 0 Z" }, g);
      el("text", { y: 4 }, g).textContent = pad(i + 1);
      tile.addEventListener("click", () => go(i));

      const a = document.createElement("a");
      a.href = "#" + chapters[i].id;
      const number = document.createElement("span");
      number.textContent = pad(i + 1);
      a.append(number, chapters[i].dataset.title);
      a.addEventListener("click", (event) => { event.preventDefault(); go(i); });
      const li = document.createElement("li");
      li.append(a);
      index.append(li);
      return tile;
    });

    el("text", { class: "cap", x: points[0].x + 55, y: points[0].y - 28 }, map).textContent = "Now";
    el("text", { class: "cap", x: points.at(-1).x + 40, y: points.at(-1).y + 40 }, map).textContent = "Start";

    const marker = el("g", { class: "marker" }, map);
    el("circle", { cy: -44, r: 18 }, marker);
    el("text", { class: "initial", y: -39 }, marker).textContent = "R";
    el("path", { d: "M-9 -23 L0 -15 L9 -23" }, marker);

    let current = -1;
    let pos = null;
    let frame = 0;

    const place = (x, y) => {
      pos = { x, y };
      marker.setAttribute("transform", `translate(${x} ${y})`);
    };

    function hop(to) {
      cancelAnimationFrame(frame);
      if (!pos || calm.matches) return place(to.x, to.y - 4);
      const from = { ...pos };
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min((now - start) / 550, 1);
        const eased = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
        place(from.x + (to.x - from.x) * eased,
          from.y + (to.y - 4 - from.y) * eased - Math.sin(Math.PI * t) * 28);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }

    function setActive(i) {
      if (i === current) return;
      current = i;
      chapters.forEach((chapter, n) => chapter.classList.toggle("on", n === i));
      tiles.forEach((tile, n) => tile.classList.toggle("on", n === i));
      index.querySelectorAll("a").forEach((a, n) => {
        if (n === i) a.setAttribute("aria-current", "step");
        else a.removeAttribute("aria-current");
      });
      if (index.scrollWidth > index.clientWidth) {
        const link = index.children[i].firstElementChild;
        index.scrollTo({ left: link.offsetLeft - index.offsetLeft - 16, behavior: calm.matches ? "auto" : "smooth" });
      }
      hop(points[i]);
    }

    function update() {
      const limit = innerHeight * .45;
      let i = 0;
      chapters.forEach((chapter, n) => { if (chapter.getBoundingClientRect().top <= limit) i = n; });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = chapters.length - 1;
      setActive(i);
    }

    function go(i) {
      chapters[i].scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#" + chapters[i].id);
    }

    let queued = false;
    const request = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; update(); });
    };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    update();
  }
})();
