// Portfolio engine: renders data.js into the page and drives all motion.
(() => {
  const D = window.PORTFOLIO,
    P = D.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const lerp = (a, b, k) => a + (b - a) * k;
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );

  // ---------------------------------------------------------------- icons
  const BADGE = {
    c: ["C", "#283593"],
    csharp: ["C#", "#9b4f96"],
    playfab: ["PF", "#f0662b"],
    linkedin: ["in", "#0a66c2"],
  };
  const UI_ICONS = {
    football:
      "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c1.4 0 2.7.4 3.8 1.1l-1.1 2.4-2.7.4-2.7-.4-1.1-2.4A7.9 7.9 0 0 1 12 4Zm-6.2 3 2.2 1.6-.8 2.6-2.5.8A8 8 0 0 1 5.8 7Zm-.7 7.1 2.5.8.8 2.6-2.2 1.6a8 8 0 0 1-1.1-5Zm4.1 5.8 1.1-2.4 2.7-.4 2.7.4 1.1 2.4A8 8 0 0 1 9.2 19.9Zm9.9-3.8-.8-2.6 2.2-1.6a8 8 0 0 1-1.4 4.2Zm-1-5.4-.8-2.5-2.4-.8-1.6 2.1 1 2.9 2.6.8 1.2-2.5Z",
    camera:
      "M9 4 7.7 6H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-2.7L15 4H9Zm3 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
    book: "M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17ZM6.5 4a.5.5 0 0 0-.5.5v13.2c.3-.1.7-.2 1-.2H18V4H6.5ZM8 7h7v2H8V7Zm0 4h7v2H8v-2Z",
    phone:
      "M6.6 2.8 9 2.2l2 4.8-1.8 1.5a15.4 15.4 0 0 0 6.3 6.3l1.5-1.8 4.8 2-.6 2.4a3 3 0 0 1-3.3 2.2C10.5 18.3 5.7 13.5 4.4 6.1a3 3 0 0 1 2.2-3.3Z",
  };
  const NAME = {
    c: "C",
    csharp: "C#",
    playfab: "PlayFab",
    linkedin: "LinkedIn",
    qt: "PyQt5",
    dotnet: ".NET",
    nextdotjs: "Next.js",
    nodedotjs: "Node.js",
    vuedotjs: "Vue.js",
    googlegemini: "Gemini",
    githubactions: "GitHub Actions",
    tailwindcss: "Tailwind",
    html5: "HTML",
    css: "CSS",
    fastapi: "FastAPI",
    flask: "Flask",
    livewire: "Livewire",
    phpunit: "PHPUnit",
    jinja2: "Jinja2",
    rest: "REST API",
    websockets: "WebSockets",
    reverb: "Reverb",
    pandas: "Pandas",
    numpy: "NumPy",
    matplotlib: "Matplotlib",
    seaborn: "Seaborn",
    scikitlearn: "Scikit-learn",
    xgboost: "XGBoost",
    tensorflow: "TensorFlow",
    airflow: "Airflow",
    mlflow: "MLflow",
    streamlit: "Streamlit",
    jwt: "JWT",
    oauth2: "OAuth2",
    rbac: "RBAC",
    mvc: "MVC",
    patterns: "Design Patterns",
    gitlab: "GitLab",
    maplibre: "MapLibre GL",
    turf: "Turf.js",
    agile: "Agile",
    scrum: "Scrum",
  };
  const name = (k) => NAME[k] || window.ICONS[k]?.t || k;
  // near-white marks are drawn dark so they read on the light theme
  const colorOf = (hex) => {
    const n = parseInt(hex, 16),
      l = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
    return l > 215 ? "#3f3f46" : "#" + hex;
  };
  // wordmark logos: cropped viewBox so they render wide instead of tiny in a square
  const WIDE = { odoo: "0 8.2 24 7.6" };
  function icon(k, raw = false) {
    if (BADGE[k])
      return `<span class="tb" style="background:${BADGE[k][1]}">${BADGE[k][0]}</span>`;
    if (UI_ICONS[k])
      return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${UI_ICONS[k]}"/></svg>`;
    const i = window.ICONS[k];
    if (!i)
      return `<span class="tb">${esc(k.slice(0, 2).toUpperCase())}</span>`;
    return `<svg viewBox="${WIDE[k] || "0 0 24 24"}" ${WIDE[k] ? "data-wide " : ""}aria-hidden="true"><path fill="${raw ? "#" + i.h : colorOf(i.h)}" d="${i.p}"/></svg>`;
  }
  const chip = (k) => `<span class="chip">${icon(k)}${esc(name(k))}</span>`;

  // ---------------------------------------------------------------- render content
  const NAV = [
    ["About", "#about"],
    ["MAINTORA", "#dockhosting"],
    ["Experience", "#experience"],
    ["Work", "#work"],
    ["Skills", "#skills"],
  ];
  $("#nav-links").innerHTML = NAV.map(
    ([t, h]) =>
      `<a href="${h}" class="nav-link rounded-full px-3.5 py-2 text-xs text-ink/60 transition hover:text-ink" data-hover>${t}</a>`,
  ).join("");
  $("#status").textContent = P.status;
  $("#tagline").textContent = P.tagline;
  if (P.links.cv) {
    const a = $("#cv-link");
    a.href = P.links.cv;
    a.classList.remove("hidden");
  }
  $("#about-text").innerHTML = P.about
    .map((t) => `<p data-reveal>${esc(t)}</p>`)
    .join("");

  const techCount = new Set([
    ...D.skills.flatMap((g) => g.items),
    ...D.projects.flatMap((p) => p.stack),
  ]).size;
  const STATS = [
    [D.projects.length, "", "projects built"],
    [D.experience.length, "", "professional roles"],
    [techCount, "+", "technologies"],
    [P.languages.length, "", "languages spoken"],
  ];
  $("#stats").innerHTML = STATS.map(
    ([n, s, l]) =>
      `<div class="card p-5" data-reveal><p class="font-display text-4xl font-semibold tracking-tight"><span data-count="${n}">0</span><span class="text-teal-600">${s}</span></p><p class="mt-1 text-xs text-ink/45">${l}</p></div>`,
  ).join("");
  $("#langs").innerHTML = P.languages
    .map(
      (l) =>
        `<div><div class="mb-2 flex justify-between text-sm"><span>${l.name}</span><span class="font-mono text-xs text-ink/45">${l.level}</span></div><div class="bar"><i style="--w:${l.value}%"></i></div></div>`,
    )
    .join("");
  $("#soft").innerHTML = P.softSkills
    .map(
      (s) =>
        `<li class="flex items-center gap-2"><span class="text-teal-600">✦</span>${esc(s)}</li>`,
    )
    .join("");
  $("#interests").innerHTML = P.interests
    .map(
      (s) =>
        `<li class="flex items-center gap-2"><span class="text-teal-600 [&>svg]:h-4 [&>svg]:w-4">${icon(s.icon)}</span>${esc(s.name)}</li>`,
    )
    .join("");

  // Featured build
  const DH = D.dockhosting;
  $("#dh-kicker").textContent = DH.kicker;
  $("#dh-summary").textContent = DH.summary;
  $("#dh-points").innerHTML = DH.points
    .map(
      (p) =>
        `<li class="flex gap-3 text-ink/75" data-reveal><span class="mt-[9px] h-1.5 w-1.5 flex-none rounded-full bg-teal-400"></span><span>${esc(p).replace(/`([^`]+)`/g, '<code class="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[13px] text-teal-700">$1</code>')}</span></li>`,
    )
    .join("");
  $("#dh-stack").innerHTML = DH.stack.map(chip).join("");
  $("#dh-link").href = DH.url;

  // experience: one case study per role — sticky meta on the left, screenshot + brief + work on the right
  $("#exp").innerHTML = D.experience
    .map(
      (e) => `
    <article class="exp relative pl-12 md:pl-16 lg:grid lg:grid-cols-[250px_1fr] lg:gap-14">
      <span class="tl-dot"></span>
      <aside class="lg:sticky lg:top-28 lg:self-start" data-reveal>
        <p class="font-mono text-xs uppercase tracking-[0.2em] text-teal-700">${esc(e.period)}</p>
        <p class="mt-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/40">${esc(e.type)} · ${esc(e.duration)}</p>
        <div class="mt-6 inline-flex h-14 items-center rounded-xl bg-card px-4 shadow-lg shadow-black/10"><img src="${esc(e.logo)}" alt="${esc(e.company)} logo" class="h-8 w-auto" /></div>
        <h3 class="mt-6 font-display text-3xl font-semibold leading-tight tracking-tight">${esc(e.role)}</h3>
        <p class="mt-2 text-ink/50">${esc(e.company)} — ${esc(e.place)}</p>
        ${e.badge ? `<span class="mt-5 inline-flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-xs font-semibold text-[#714B67]">${icon(e.badge, true)}<span class="border-l border-black/10 pl-2">Built on ${esc(name(e.badge))}</span></span>` : ""}
      </aside>
      <div class="card mt-8 overflow-hidden lg:mt-0" data-reveal>
        <figure class="shot">
          <div class="shot-bar"><i></i><i></i><i></i><span>${esc(e.site)}</span></div>
          <div class="shot-img"><img src="${esc(e.image)}" alt="${esc(e.company)}: ${esc(e.site)}" loading="lazy" decoding="async" /></div>
        </figure>
        <div class="p-6 md:p-9">
          <p class="label">The brief</p>
          <p class="mt-3 text-lg leading-relaxed text-ink/75">${esc(e.brief)}</p>
          <div class="mt-9 grid gap-8 md:grid-cols-3">${e.sections
            .map(
              ([t, pts]) => `
            <div><p class="label !text-teal-700/80">${esc(t)}</p><ul class="mt-4 space-y-3 text-sm leading-relaxed text-ink/65">${pts.map((p) => `<li class="flex gap-2.5"><span class="mt-[7px] h-1 w-1 flex-none rounded-full bg-teal-400"></span>${esc(p)}</li>`).join("")}</ul></div>`,
            )
            .join("")}
          </div>
          <div class="mt-7 flex flex-wrap gap-2 border-t border-ink/5 pt-7">${e.stack.map(chip).join("")}</div>
        </div>
      </div>
    </article>`,
    )
    .join("");

  // projects with generative covers
  function cover(p, i) {
    if (p.image)
      return `<img src="${esc(p.image)}" alt="${esc(p.name)} project preview" loading="lazy" decoding="async" />`;
    const h = p.hue,
      a = `hsl(${h} 70% 55%)`,
      b = `hsl(${(h + 40) % 360} 80% 65%)`,
      id = `g${i}`;
    const initials = p.name
      .replace(/[^A-Za-z ]/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join("")
      .slice(0, 2);
    const kind = i % 4;
    let art = "";
    if (kind === 0)
      for (let r = 20; r < 420; r += 22)
        art += `<circle cx="330" cy="40" r="${r}" fill="none" stroke="${a}" stroke-opacity="${0.5 - r / 900}" stroke-width="1"/>`;
    if (kind === 1)
      for (let x = 10; x < 420; x += 22)
        for (let y = 10; y < 200; y += 22) {
          const s = 1 + 2.4 * Math.abs(Math.sin(x * 0.02 + y * 0.03 + h));
          art += `<circle cx="${x}" cy="${y}" r="${s.toFixed(2)}" fill="${a}" fill-opacity="${(0.15 + s / 6).toFixed(2)}"/>`;
        }
    if (kind === 2)
      for (let k = 0; k < 16; k++) {
        let d = `M0 ${20 + k * 12}`;
        for (let x = 0; x <= 400; x += 20)
          d += ` L${x} ${(20 + k * 12 + Math.sin(x * 0.02 + k * 0.5 + h) * 14).toFixed(1)}`;
        art += `<path d="${d}" fill="none" stroke="${a}" stroke-opacity="${0.12 + k * 0.025}" stroke-width="1.2"/>`;
      }
    if (kind === 3)
      for (let k = -10; k < 30; k++)
        art += `<line x1="${k * 26}" y1="0" x2="${k * 26 + 190}" y2="190" stroke="${a}" stroke-opacity=".22"/><line x1="${k * 26 + 190}" y1="0" x2="${k * 26}" y2="190" stroke="${b}" stroke-opacity=".1"/>`;
    return `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="${id}" cx="80%" cy="10%" r="90%"><stop offset="0" stop-color="${a}" stop-opacity=".45"/><stop offset="1" stop-color="#ebe8e1" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="190" fill="#ebe8e1"/><rect width="400" height="190" fill="url(#${id})"/>${art}
      <text x="24" y="168" font-family="Space Grotesk" font-weight="700" font-size="96" letter-spacing="-6" fill="#0e1513" fill-opacity=".85">${esc(initials)}</text></svg>`;
  }
  $("#projects").innerHTML = D.projects
    .map(
      (p, i) => `
    <article class="pcard group" data-cat="${p.cat.join(" ")}" data-reveal style="--rd:${(i % 3) * 90}ms">
      <div class="pcover">${cover(p, i)}
        <div class="absolute left-4 top-4"><span class="ptag text-ink/80">${esc(p.year)}</span></div>
      </div>
      <div class="p-6">
        <div class="flex items-start justify-between gap-4">
          <h3 class="font-display text-2xl font-semibold tracking-tight">${esc(p.name)}</h3>
          ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" class="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-ink/15 text-ink/70 transition group-hover:border-teal-400 group-hover:bg-teal-400 group-hover:text-night" aria-label="Open ${esc(p.name)}" data-hover>↗</a>` : ""}
        </div>
        <p class="mt-3 text-sm leading-relaxed text-ink/55">${esc(p.desc)}</p>
        <div class="mt-5 flex flex-wrap gap-1.5">${p.stack.map(chip).join("")}</div>
        ${p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener" class="mt-5 inline-block font-mono text-xs text-teal-700 hover:underline" data-hover>Source code →</a>` : ""}
      </div>
    </article>`,
    )
    .join("");

  const FILTERS = [
    ["all", "All"],
    ["fullstack", "Full Stack"],
    ["frontend", "Frontend"],
    ["ai", "AI"],
    ["apps", "Apps & Games"],
  ];
  const countOf = (c) =>
    c === "all"
      ? D.projects.length
      : D.projects.filter((p) => p.cat.includes(c)).length;
  $("#filters").innerHTML = FILTERS.map(
    ([c, t], i) =>
      `<button class="filter-btn ${i ? "" : "on"}" data-f="${c}" data-hover>${t} <span class="ml-1 font-mono text-[10px] opacity-60">${countOf(c)}</span></button>`,
  ).join("");
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    $$(".filter-btn").forEach((x) => x.classList.toggle("on", x === b));
    const f = b.dataset.f;
    $$(".pcard").forEach((c, i) => {
      const show = f === "all" || c.dataset.cat.split(" ").includes(f);
      c.classList.toggle("hide", !show);
      if (show) {
        c.animate(
          [
            { opacity: 0, transform: "translateY(24px) scale(.97)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 600,
            easing: "cubic-bezier(.16,1,.3,1)",
            delay: (i % 6) * 40,
            fill: "backwards",
          },
        );
      }
    });
  });

  // skills: groups + orbit
  $("#skill-groups").innerHTML = D.skills
    .map(
      (g) => `
    <div class="card p-5" data-reveal>
      <p class="label">${esc(g.group)}</p>
      <div class="mt-4 flex flex-wrap gap-1.5">${g.items.map(chip).join("")}</div>
      ${g.extra ? `<p class="mt-3 text-xs text-ink/40">${esc(g.extra)}</p>` : ""}
    </div>`,
    )
    .join("");
  const rings = [
    {
      size: 100,
      dur: 70,
      items: [
        "react",
        "laravel",
        "javascript",
        "typescript",
        "tailwindcss",
        "postgresql",
        "python",
        "flask",
        "fastapi",
        "php",
      ],
    },
    {
      size: 70,
      dur: 50,
      items: [
        "docker",
        "git",
        "github",
        "githubactions",
        "linux",
        "jira",
        "figma",
        "websockets",
      ],
    },
    {
      size: 42,
      dur: 32,
      items: ["scikitlearn", "xgboost", "tensorflow", "pandas", "jwt", "redis"],
    },
  ];
  $("#orbit").innerHTML = rings
    .map(
      (r, ri) =>
        `<div class="ring" style="width:${r.size}%;height:${r.size}%;animation-duration:${r.dur}s;${ri % 2 ? "animation-direction:reverse" : ""}">${r.items
          .map((k, i) => {
            const a = (i / r.items.length) * Math.PI * 2;
            return `<span class="ic" title="${esc(name(k))}" style="left:${50 + Math.cos(a) * 50}%;top:${50 + Math.sin(a) * 50}%;margin:-24px 0 0 -24px;animation-duration:${r.dur}s;${ri % 2 ? "animation-direction:normal" : ""}">${icon(k)}</span>`;
          })
          .join("")}</div>`,
    )
    .join("");

  // education: stats strip, then the path — one card per step, rising left to right on desktop
  const plate = (l, h) =>
    `<span class="edu-plate ${l.dark ? "dark" : ""}" style="--h:${h}px"><img src="${esc(l.src)}" alt="" /></span>`;
  const logosOf = (e, h) =>
    e.logos
      .map((l) => plate(l, h))
      .join(
        `<span class="font-display text-xl font-light text-ink/35">×</span>`,
      );
  const nowDot = `<span class="relative flex h-2 w-2"><span class="absolute h-full w-full animate-ping rounded-full bg-teal-400 opacity-70"></span><span class="relative h-2 w-2 rounded-full bg-teal-400"></span></span>`;
  const tag = (t) =>
    window.ICONS[t] || BADGE[t]
      ? chip(t)
      : `<span class="chip !pl-3">${esc(t)}</span>`;
  const yFrom = Math.min(...D.education.map((e) => e.from)),
    yTo = Math.max(...D.education.map((e) => e.to));
  const cities = [...new Set(D.education.map((e) => e.city))];
  const EDU_STATS = [
    [yTo - yFrom, "years of study", `${yFrom} → ${yTo}`],
    [D.education.length, "schools", "YouCode · UM6P · Safi"],
    [cities.length, "cities", cities.join(" → ")],
    [yTo, "graduation", "Full Stack Web & AI", true],
  ];
  $("#edu-stats").innerHTML = EDU_STATS.map(
    ([n, l, sub, plain]) => `
    <div class="card p-6" data-reveal>
      <p class="font-display text-5xl font-semibold tracking-[-0.04em]">${plain ? n : `<span data-count="${n}">0</span>`}</p>
      <p class="mt-2 text-sm text-ink/70">${esc(l)}</p>
      <p class="mt-1 font-mono text-[11px] text-ink/35">${esc(sub)}</p>
    </div>`,
  ).join("");
  $("#edu").innerHTML = D.education
    .map(
      (e, i) => `
    <article class="card edu-step ${e.now ? "edu-now" : ""} relative overflow-hidden p-7 md:p-8" data-reveal style="--lift:${(D.education.length - 1 - i) * 64}px;--rd:${i * 120}ms">
      ${e.now ? `<div class="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl"></div>` : ""}
      <span class="edu-num">0${i + 1}</span>
      <div class="relative">
        <p class="font-mono text-[11px] uppercase tracking-[0.22em] ${e.now ? "text-teal-700" : "text-ink/40"}">Step 0${i + 1} · ${esc(e.period)}</p>
        <div class="mt-6 flex h-[72px] items-center gap-2.5">${logosOf(e, e.logos.length > 1 ? 44 : 72)}</div>
        <h3 class="mt-7 font-display text-[1.7rem] font-semibold leading-[1.08] tracking-[-0.02em]">${esc(e.title)}</h3>
        <p class="mt-2 text-ink/55">${esc(e.school)} <span class="text-ink/30">·</span> ${esc(e.place)}</p>
        <p class="mt-6 border-l-2 ${e.now ? "border-teal-400" : "border-ink/15"} pl-4 font-display text-lg leading-snug text-ink/80">${esc(e.story)}</p>
        <p class="label mt-8">What I took from it</p>
        <ul class="mt-4 space-y-2.5 text-sm leading-relaxed text-ink/65">${e.learned.map((p) => `<li class="flex gap-2.5"><span class="mt-[7px] h-1 w-1 flex-none rounded-full bg-teal-400"></span>${esc(p)}</li>`).join("")}</ul>
        <div class="mt-7 flex flex-wrap gap-1.5">${e.tags.map(tag).join("")}</div>
        <div class="mt-8 flex items-center gap-2.5 border-t border-ink/5 pt-5 font-mono text-[11px] uppercase tracking-[0.18em] ${e.now ? "text-teal-700" : "text-ink/40"}">
          ${e.now ? `${nowDot}In progress · graduating ${e.to}` : `<span class="text-teal-600">✓</span>Completed · ${e.to - e.from} year${e.to - e.from > 1 ? "s" : ""}`}
        </div>
      </div>
    </article>`,
    )
    .join("");

  // contact
  $("#email-text").textContent = P.email;
  const SOC = [
    ["GitHub", P.links.github, icon("github")],
    ["LinkedIn", P.links.linkedin, icon("linkedin")],
    ["Email", `mailto:${P.email}`, icon("gmail")],
    [
      "WhatsApp",
      `https://wa.me/${P.phone.replace(/\D/g, "")}`,
      icon("whatsapp"),
    ],
    ["MAINTORA", P.links.dockhosting, icon("github")],
  ];
  $("#socials").innerHTML =
    SOC.map(
      ([t, h, ic]) =>
        `<a href="${esc(h)}" target="_blank" rel="noopener" class="chip !px-4 !py-2 !text-sm transition hover:border-teal-400/60 hover:text-ink" data-magnetic data-hover>${ic}${t}</a>`,
    ).join("") +
    `<a href="tel:${P.phone.replace(/\s/g, "")}" class="chip !px-4 !py-2 !text-sm transition hover:border-teal-400/60 hover:text-ink" data-magnetic data-hover>${icon("phone")}${esc(P.phone)}</a>`;
  $("#copy-email").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.email);
      toast("Email copied ✓");
    } catch {
      location.href = `mailto:${P.email}`;
    }
  });
  function toast(t) {
    const el = $("#toast");
    el.textContent = t;
    el.style.opacity = 1;
    el.style.transform = "translate(-50%,0)";
    clearTimeout(toast.t);
    toast.t = setTimeout(() => {
      el.style.opacity = 0;
      el.style.transform = "translate(-50%,5rem)";
    }, 1800);
  }
  $("#year").textContent = new Date().getFullYear();

  // split hero letters
  $$(".split").forEach((el, line) => {
    el.innerHTML = [...el.dataset.text]
      .map(
        (c, i) =>
          `<span class="ch" style="--i:${i};--o:${line * 180}ms">${c === " " ? "&nbsp;" : c}</span>`,
      )
      .join("");
  });

  // ---------------------------------------------------------------- preloader → hero
  document.body.classList.add("loading");
  const count = $("#loader-count"),
    bar = $("#loader-bar"),
    t0 = performance.now(),
    DUR = REDUCED ? 200 : 1500;
  (function load(now) {
    const k = Math.min(1, (now - t0) / DUR),
      e = 1 - Math.pow(1 - k, 3);
    count.textContent = String(Math.round(e * 100)).padStart(3, "0");
    bar.style.width = `${e * 100}%`;
    if (k < 1) return requestAnimationFrame(load);
    $("#loader").classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
    setTimeout(() => $("#loader").remove(), 1100);
    setTimeout(startTerminal, 900);
    setTimeout(startScramble, 1600);
  })(t0);

  // ---------------------------------------------------------------- scramble role
  function startScramble() {
    const el = $("#scramble"),
      words = [
        "Full Stack Web & AI Developer",
        "Building MAINTORA",
        "Laravel · React · Python",
        "Ship it. Then improve it.",
      ],
      chars = "!<>-_\\/[]{}—=+*^?#01";
    let w = 0;
    const run = () => {
      const from = el.textContent,
        to = words[(w = (w + 1) % words.length)],
        len = Math.max(from.length, to.length),
        q = [];
      for (let i = 0; i < len; i++) {
        const s = Math.floor(Math.random() * 20),
          e = s + Math.floor(Math.random() * 20);
        q.push({ f: from[i] || "", t: to[i] || "", s, e });
      }
      let frame = 0;
      const tick = () => {
        let out = "",
          done = 0;
        for (const c of q) {
          if (frame >= c.e) {
            done++;
            out += c.t;
          } else if (frame >= c.s)
            out += `<span class="text-teal-600">${esc(chars[Math.floor(Math.random() * chars.length)])}</span>`;
          else out += esc(c.f);
        }
        el.innerHTML = out;
        if (done < q.length) {
          frame++;
          requestAnimationFrame(tick);
        } else setTimeout(run, 2600);
      };
      tick();
    };
    if (!REDUCED) setTimeout(run, 1800);
  }

  // ---------------------------------------------------------------- hero terminal
  function startTerminal() {
    const el = $("#term");
    const S = [
      ["cmd", "whoami"],
      [
        "out",
        `<span class="text-ink">${esc(P.name.toLowerCase())}</span> — full stack &amp; ai developer · ${esc(P.location.toLowerCase())}`,
      ],
      ["cmd", "cat stack.txt"],
      [
        "out",
        `<span class="text-ink/55">backend </span> Laravel · FastAPI · Flask · Node.js\n<span class="text-ink/55">frontend</span> React · TypeScript · Tailwind · Livewire\n<span class="text-ink/55">data    </span> PostgreSQL · MySQL · Redis · Pandas\n<span class="text-ink/55">ai      </span> Scikit-learn · XGBoost · TensorFlow\n<span class="text-ink/55">ship    </span> Docker · GitHub Actions · Git`,
      ],
      ["cmd", "git push"],
      [
        "out",
        `<span class="text-ink/45">→ Pushing MAINTORA</span>\n<span class="text-teal-700">✓ Live at https://github.com/reda-guemry/MAINTORA</span>`,
      ],
      ["cmd", "echo $STATUS"],
      [
        "out",
        `<span class="text-teal-700">${esc(P.status.toLowerCase())} ✦</span>`,
      ],
    ];
    let html = "",
      i = 0;
    const prompt = `<span class="text-teal-600">➜</span> <span class="text-sky-600">~</span> `;
    const next = () => {
      if (i >= S.length) {
        el.innerHTML = html + prompt + `<span class="caret"></span>`;
        return;
      }
      const [kind, text] = S[i++];
      if (kind === "out") {
        html += text + "\n";
        el.innerHTML = html + `<span class="caret"></span>`;
        return setTimeout(next, REDUCED ? 0 : 450);
      }
      let c = 0;
      const type = () => {
        el.innerHTML =
          html +
          prompt +
          `<span class="text-ink">${esc(text.slice(0, c))}</span><span class="caret"></span>`;
        if (c++ < text.length)
          return setTimeout(type, REDUCED ? 0 : 45 + Math.random() * 60);
        html += prompt + `<span class="text-ink">${esc(text)}</span>\n`;
        setTimeout(next, REDUCED ? 0 : 260);
      };
      type();
    };
    next();
  }

  // ---------------------------------------------------------------- hero canvas: flow field
  (() => {
    const cv = $("#flow"),
      ctx = cv.getContext("2d");
    let w,
      h,
      dpr,
      parts = [],
      mx = -9999,
      my = -9999,
      running = true,
      t = 0;
    const paperRgb = () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--paper-rgb")
        .trim() || "244 242 237";
    const resize = () => {
      dpr = Math.min(1.5, devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(1400, Math.floor((w * h) / 1100));
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        a: Math.random() * 200,
      }));
      ctx.fillStyle = `rgb(${paperRgb()})`;
      ctx.fillRect(0, 0, w, h);
    };
    const field = (x, y) =>
      Math.sin(x * 0.0023 + t * 0.15) * 1.7 +
      Math.cos(y * 0.0031 - t * 0.12) * 1.5 +
      Math.sin((x + y) * 0.0012) * 1.2;
    addEventListener("resize", resize);
    document.addEventListener("themechange", resize);
    addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    });
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) requestAnimationFrame(step);
    }).observe(cv);
    resize();
    function step() {
      if (!running || REDUCED) return;
      t += 0.016;
      ctx.fillStyle = `rgba(${paperRgb().split(/\s+/).join(",")},0.075)`;
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const p of parts) {
        const ang = field(p.x, p.y);
        let vx = Math.cos(ang) * 1.3,
          vy = Math.sin(ang) * 1.3;
        const dx = p.x - mx,
          dy = p.y - my,
          d2 = dx * dx + dy * dy;
        if (d2 < 22000) {
          const f = ((22000 - d2) / 22000) * 3.2,
            d = Math.sqrt(d2) || 1;
          vx += (dx / d) * f;
          vy += (dy / d) * f;
        }
        const nx = p.x + vx,
          ny = p.y + vy;
        const near = d2 < 60000;
        ctx.strokeStyle = near
          ? "rgba(13,148,136,0.6)"
          : `rgba(20,184,166,${0.12 + 0.18 * Math.sin(p.a * 0.05) ** 2})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        p.x = nx;
        p.y = ny;
        p.a++;
        if (
          p.x < -5 ||
          p.x > w + 5 ||
          p.y < -5 ||
          p.y > h + 5 ||
          p.a > 400 + Math.random() * 300
        ) {
          p.x = Math.random() * w;
          p.y = Math.random() * h;
          p.a = 0;
        }
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  })();

  // ---------------------------------------------------------------- Featured build live demo (loops while visible)
  (() => {
    const PH = [
      "Queued",
      "Clone source",
      "Build image",
      "Start container",
      "Go live",
    ];
    const rail = $("#dh-rail"),
      fill = $("#dh-fill"),
      title = $("#dh-title"),
      phase = $("#dh-phase"),
      card = $("#dh-card"),
      live = $("#dh-live"),
      term = $("#dh-term");
    rail.innerHTML = PH.map(
      (l) =>
        `<li class="flex flex-col items-center gap-2"><span class="node flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink/15 bg-card text-xs text-ink/40 transition-all duration-300">•</span><span class="text-center text-[10px] font-semibold text-ink/40 transition-colors">${l}</span></li>`,
    ).join("");
    const nodes = $$(".node", rail),
      labels = $$("li > span:last-child", rail);
    const LOG = [
      ["", "$ deploy maintora"],
      ["text-ink/45", "→ Detecting stack… Laravel + React"],
      ["text-ink/45", "→ Building containers"],
      ["text-ink/45", "→ Provisioning services + SSL"],
      ["text-teal-700", "✓ Live at https://github.com/reda-guemry/MAINTORA"],
    ];
    let visible = false,
      timer;
    const setPhase = (k) => {
      nodes.forEach((n, i) => {
        const done = i < k || k >= PH.length,
          act = i === k && k < PH.length;
        n.className = `node flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs transition-all duration-300 ${done ? "border-teal-500 bg-teal-500 text-white scale-100" : act ? "border-teal-500 bg-card text-teal-600 shadow-[0_0_0_5px_rgba(20,184,166,.18)]" : "border-ink/15 bg-card text-ink/40"}`;
        n.innerHTML = done
          ? "✓"
          : act
            ? '<span class="inline-block animate-spin">◌</span>'
            : "•";
        labels[i].className =
          `text-center text-[10px] font-semibold transition-colors ${done || act ? "text-ink" : "text-ink/40"}`;
      });
      fill.style.width = `${Math.min(k, PH.length - 1) * 20}%`;
      const all = k >= PH.length;
      title.innerHTML = all
        ? '<span class="text-emerald-600">●</span><span class="text-emerald-700">Your app is live</span>'
        : `<span class="text-teal-500">●</span>${PH[k]}…`;
      phase.textContent = all ? "Done" : `Phase ${k + 1} of ${PH.length}`;
      card.style.background = all
        ? "rgb(var(--dh-live-rgb, 246 253 249))"
        : "rgb(var(--card-rgb))";
      live.style.opacity = all ? 1 : 0;
    };
    const run = () => {
      clearTimeout(timer);
      let step = 0,
        typed = 0;
      setPhase(0);
      term.innerHTML = "";
      const cmd = "deploy maintora";
      const tick = () => {
        if (!visible) return;
        if (typed <= cmd.length) {
          term.innerHTML = `<span class="text-teal-700">$</span> <span class="text-ink">${cmd.slice(0, typed++)}</span><span class="caret"></span>`;
          return (timer = setTimeout(tick, 70));
        }
        step++;
        term.innerHTML =
          `<span class="text-teal-700">$</span> <span class="text-ink">${cmd}</span>\n` +
          LOG.slice(1, step + 1)
            .map(([c, t]) => `<span class="${c}">${t}</span>`)
            .join("\n");
        setPhase(Math.min(step + (step >= 4 ? 1 : 0), PH.length));
        timer = setTimeout(step >= 4 ? run : tick, step >= 4 ? 3200 : 850);
      };
      tick();
    };
    new IntersectionObserver(
      ([e]) => {
        const was = visible;
        visible = e.isIntersecting;
        if (visible && !was) run();
      },
      { threshold: 0.3 },
    ).observe(card);
    setPhase(0);
  })();

  // ---------------------------------------------------------------- scroll: reveals, counters, timeline, nav
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        $$("[data-count]", e.target).forEach(countUp);
        io.unobserve(e.target);
      }),
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
  );
  $$("[data-reveal]").forEach((el) => {
    if (!el.style.getPropertyValue("--rd")) {
      const sib = [...el.parentElement.children].filter((c) =>
        c.hasAttribute("data-reveal"),
      );
      el.style.setProperty("--rd", `${Math.min(5, sib.indexOf(el)) * 80}ms`);
    }
    io.observe(el);
  });
  function countUp(el) {
    const end = +el.dataset.count,
      t1 = performance.now();
    (function f(now) {
      const k = Math.min(1, (now - t1) / 1400);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    })(t1);
  }

  const nav = $("#nav"),
    tl = $("#timeline"),
    tlFill = $("#tl-fill");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.style.transform = y > lastY && y > 160 ? "translateY(-140%)" : "none";
    lastY = y;
    const r = tl.getBoundingClientRect(),
      k = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    tlFill.style.height = `${k * (r.height - 16)}px`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  // highlight the nav link of the section in the middle of the screen
  const links = $$(".nav-link");
  const navIO = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => {
          const on = l.getAttribute("href") === `#${e.target.id}`;
          l.classList.toggle("text-ink", on);
          l.classList.toggle("bg-ink/10", on);
        });
      }),
    { rootMargin: "-45% 0px -50% 0px" },
  );
  NAV.forEach(([, h]) => navIO.observe($(h)));

  // clock (Morocco)
  const clock = $("#clock");
  const tickClock = () => {
    clock.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Casablanca",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date());
  };
  tickClock();
  setInterval(tickClock, 1000);

  // marquee rows (duplicated for a seamless loop)
  const row = (keys) => {
    const s = keys
      .map(
        (k) =>
          `<span class="flex items-center gap-3 text-ink/60">${icon(k).replace("<svg ", `<svg class="h-6 ${WIDE[k] ? "w-[76px]" : "w-6"}" `)}<span class="font-display text-xl tracking-tight">${esc(name(k))}</span></span>`,
      )
      .join("");
    return s + s;
  };
  $("#mq1").innerHTML = row([
    "javascript",
    "typescript",
    "php",
    "python",
    "react",
    "laravel",
    "nodedotjs",
    "tailwindcss",
    "fastapi",
    "flask",
    "postgresql",
    "mysql",
    "redis",
  ]);
  $("#mq2").innerHTML = row([
    "scikitlearn",
    "xgboost",
    "tensorflow",
    "pandas",
    "docker",
    "githubactions",
    "git",
    "linux",
    "figma",
    "jira",
    "maplibre",
    "websockets",
  ]);

  // ---------------------------------------------------------------- pointer: cursor, magnetic, tilt
  if (FINE && !REDUCED) {
    const dot = $("#cursor-dot"),
      ring = $("#cursor-ring");
    let x = innerWidth / 2,
      y = innerHeight / 2,
      rx = x,
      ry = y;
    addEventListener("pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.opacity = ring.style.opacity = 1;
    });
    document.addEventListener("pointerover", (e) =>
      ring.classList.toggle(
        "hover",
        !!e.target.closest("a,button,[data-hover]"),
      ),
    );
    (function loop() {
      rx = lerp(rx, x, 0.16);
      ry = lerp(ry, y, 0.16);
      dot.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
    $$(".pcard").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect(),
          px = (e.clientX - r.left) / r.width,
          py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", `${px * 100}%`);
        c.style.setProperty("--my", `${py * 100}%`);
        c.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 7}deg) translateY(-4px)`;
      });
      c.addEventListener("pointerleave", () => {
        c.style.transform = "";
      });
    });
  }
})();
