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
    });
    word.addEventListener("blur", () => {
      word.setAttribute("aria-pressed", "false");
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

  const projectData = window.PORTFOLIO?.projects;
  const filters = document.getElementById("filters");
  const projectGrid = document.getElementById("projects");

  if (projectData?.length && filters && projectGrid) {
    const catNames = { fullstack: "Full stack", ai: "AI", frontend: "Frontend", apps: "Apps & games" };
    const techNames = {
      html5: "HTML", css: "CSS", scikitlearn: "scikit-learn", tailwindcss: "Tailwind CSS",
      javascript: "JavaScript", typescript: "TypeScript", postgresql: "PostgreSQL", php: "PHP",
    };
    const tech = (name) => techNames[name] ?? name[0].toUpperCase() + name.slice(1);
    const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const initials = (name) => name.replace(/[^A-Za-z ]/g, "").split(/\s+/).filter(Boolean)
      .map((word) => word[0]).join("").slice(0, 2).toUpperCase();
    const caseStudy = (name) => {
      const groups = window.PORTFOLIO.caseNotes?.[slug(name)];
      if (!groups) return "";
      const body = groups.map(([title, points]) =>
        `<div><dt>${title}</dt>${points.map((point) => `<dd>${point}</dd>`).join("")}</div>`).join("");
      return `<details class="case-study"><summary>Read case study</summary><dl>${body}</dl></details>`;
    };

    projectGrid.innerHTML = projectData.map((project) => {
      const notes = caseStudy(project.name);
      const source = project.source
        ? `<a class="text-link" href="${project.source}" aria-label="View source for ${project.name} on GitHub">View source <span aria-hidden="true">↗</span></a>`
        : "";
      return `
      <article class="project-card" data-cat="${project.cat.join(" ")}">
        <div class="project-art" style="--hue:${project.hue}">
          ${project.image
            ? `<img src="${project.image}" alt="" loading="lazy" decoding="async">`
            : `<span class="project-initials" aria-hidden="true">${initials(project.name)}</span>`}
        </div>
        <div class="project-copy">
          <p class="eyebrow project-meta"><span>${project.cat.map((cat) => catNames[cat]).join(" · ")}</span><span>${project.year}</span></p>
          <h3>${project.name}</h3>
          <p>${project.desc}</p>
          <ul class="tags" aria-label="Technologies">${project.stack.slice(0, 4).map((item) => `<li>${tech(item)}</li>`).join("")}</ul>
          ${notes || source ? `<div class="project-actions">${notes}${source}</div>` : ""}
        </div>
      </article>`;
    }).join("");

    const cards = [...projectGrid.children];
    const count = (cat) => cat === "all"
      ? cards.length
      : cards.filter((card) => card.dataset.cat.split(" ").includes(cat)).length;
    const groups = [["all", "All"], ...Object.entries(catNames).filter(([cat]) => count(cat))];

    filters.innerHTML = groups.map(([cat, label], i) =>
      `<button class="filter-button" type="button" data-filter="${cat}" aria-pressed="${i === 0}">${label}<span>${count(cat)}</span></button>`).join("");

    filters.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-button");
      if (!button) return;
      const cat = button.dataset.filter;
      filters.querySelectorAll(".filter-button").forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      cards.forEach((card) => {
        card.hidden = cat !== "all" && !card.dataset.cat.split(" ").includes(cat);
      });
    });
    projectGrid.addEventListener("toggle", scheduleNavigationUpdate, true);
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
    el("image", { href: "assets/me/header.png", x: -20, y: -72, width: 40, height: 54 }, marker);
    el("path", { d: "M-9 -18 L0 -10 L9 -18" }, marker);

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
