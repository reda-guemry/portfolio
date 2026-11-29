const WORLD_WIDTH = 600;
const WORLD_HEIGHT = 400;
const REDUCED_MOTION = matchMedia("(prefers-reduced-motion: reduce)");

const kindNames = {
  profile: "Profile",
  project: "Project",
  technology: "Technology",
  experience: "Experience",
};

export function getNeighborhood(adjacency, root, depth) {
  const seen = new Set([root]);
  let frontier = [root];

  for (let level = 0; level < depth && frontier.length; level += 1) {
    const next = [];
    for (const id of frontier) {
      for (const neighbor of adjacency.get(id) ?? []) {
        if (seen.has(neighbor)) continue;
        seen.add(neighbor);
        next.push(neighbor);
      }
    }
    frontier = next;
  }

  return seen;
}

export function mountGraph(graph, { nodes, links, openProject }) {
  const stage = graph.querySelector(".graph-stage");
  const canvas = stage.querySelector("canvas");
  const context = canvas.getContext("2d");
  const nodeLayer = stage.querySelector(".graph-nodes");
  const zoomControls = stage.querySelector(".graph-zoom");
  const legend = graph.querySelector(".graph-legend");
  const toggle = graph.querySelector("#graph-search-toggle");
  const finder = graph.querySelector("#graph-finder");
  const search = graph.querySelector("#graph-search");
  const results = graph.querySelector("#graph-results");
  const noResults = graph.querySelector("#graph-empty");
  const detail = graph.querySelector("#graph-detail");
  const focusButton = graph.querySelector("#node-focus");
  const depthLabel = graph.querySelector("#node-depth-label");
  const depth = graph.querySelector("#node-depth");
  const project = graph.querySelector("#node-project");
  const section = graph.querySelector("#node-section");
  const detailHeading = graph.querySelector("#node-name");

  const byID = new Map(nodes.map(node => [node.id, node]));
  const adjacency = new Map(nodes.map(node => [node.id, new Set()]));
  const edges = links.map(([from, to]) => {
    adjacency.get(from).add(to);
    adjacency.get(to).add(from);
    const a = byID.get(from);
    const b = byID.get(to);
    return { a, b };
  });

  const camera = { scale: 1, x: 0, y: 0 };
  let width = 1;
  let height = 1;
  let scaleX = 1;
  let scaleY = 1;
  let selected = null;
  let hovered = null;
  let local = false;
  let drag = null;
  let animationFrame = 0;
  let visibleNodes = nodes;
  const hiddenKinds = new Set();

  for (const node of nodes) {
    node.x = node.anchorX = node.position[0] * WORLD_WIDTH;
    node.y = node.anchorY = node.position[1] * WORLD_HEIGHT;
    node.vx = 0;
    node.vy = 0;

    const button = document.createElement("button");
    const label = document.createElement("span");
    button.type = "button";
    button.className = "graph-node";
    button.dataset.kind = node.kind;
    button.dataset.node = node.id;
    button.setAttribute("aria-label", node.name);
    button.setAttribute("aria-pressed", "false");
    label.textContent = node.label ?? node.name;
    button.append(label);
    if (node.compactLabel) {
      label.className = "wide-label";
      const compactLabel = document.createElement("span");
      compactLabel.className = "compact-label";
      compactLabel.textContent = node.compactLabel;
      button.append(compactLabel);
    }
    nodeLayer.append(button);
    node.button = button;

    button.addEventListener("click", event => {
      select(node, event.detail === 0);
    });
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch" || drag?.moved) return;
      hovered = node;
      draw();
    });
    button.addEventListener("pointerleave", () => {
      if (hovered !== node) return;
      hovered = null;
      draw();
    });
    button.addEventListener("focus", () => {
      hovered = node;
      draw();
    });
    button.addEventListener("blur", () => {
      if (hovered !== node) return;
      hovered = null;
      draw();
    });
  }

  for (const edge of edges) {
    edge.length = Math.hypot(edge.a.x - edge.b.x, edge.a.y - edge.b.y) * .94;
  }

  function screenPoint(node) {
    return [node.x * scaleX * camera.scale + camera.x, node.y * scaleY * camera.scale + camera.y];
  }

  function draw() {
    const active = selected ?? hovered;
    const connected = active ? adjacency.get(active.id) : null;
    context?.clearRect(0, 0, width, height);

    for (const node of visibleNodes) {
      const [x, y] = screenPoint(node);
      node.button.style.left = `${x}px`;
      node.button.style.top = `${y}px`;
      node.button.classList.toggle("is-dim", Boolean(active && node !== active && !connected.has(node.id)));
    }

    if (!context) return;
    if (!local && visibleNodes.includes(nodes[0])) {
      const [x, y] = screenPoint(nodes[0]);
      const radius = Math.min(width, height) * camera.scale;
      context.strokeStyle = "#d7ddae23";
      context.lineWidth = 1;
      context.setLineDash([2, 6]);
      for (const distance of [.17, .30, .43]) {
        context.beginPath();
        context.arc(x, y, radius * distance, 0, Math.PI * 2);
        context.stroke();
      }
      context.setLineDash([]);
    }

    for (const { a, b } of edges) {
      if (a.button.hidden || b.button.hidden) continue;
      const isActive = a === active || b === active;
      context.lineWidth = isActive ? 1.45 : 1;
      context.strokeStyle = isActive ? "#ffe7a9d1" : active ? "#aabcab25" : "#aabcab65";
      const [x1, y1] = screenPoint(a);
      const [x2, y2] = screenPoint(b);
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    }
  }

  function simulate(frames = 36) {
    cancelAnimationFrame(animationFrame);
    if (REDUCED_MOTION.matches) {
      draw();
      return;
    }

    if (!frames) return;
    const step = () => {
      const cooling = frames / (frames + 14);
      for (const { a, b, length } of edges) {
        const x = b.x - a.x;
        const y = b.y - a.y;
        const distance = Math.hypot(x, y) || 1;
        const force = .012 * (distance - length) / distance;
        a.vx += x * force;
        a.vy += y * force;
        b.vx -= x * force;
        b.vy -= y * force;
      }

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const x = b.x - a.x;
          const y = b.y - a.y;
          const distance = Math.hypot(x, y) || 1;
          const force = Math.max(0, 74 - distance) * .045 / distance;
          a.vx -= x * force;
          a.vy -= y * force;
          b.vx += x * force;
          b.vy += y * force;
        }
        a.vx += (a.anchorX - a.x) * .07;
        a.vy += (a.anchorY - a.y) * .07;
      }

      for (const node of nodes) {
        node.vx *= .64;
        node.vy *= .64;
        if (drag?.moved && drag.node === node) continue;
        node.x += node.vx * cooling;
        node.y += node.vy * cooling;
      }

      draw();
      frames -= 1;
      if (frames > 0) animationFrame = requestAnimationFrame(step);
    };

    animationFrame = requestAnimationFrame(step);
  }

  function fit() {
    Object.assign(camera, { scale: 1, x: 0, y: 0 });
    if (local && visibleNodes.length) {
      const xs = visibleNodes.map(node => node.x * scaleX);
      const ys = visibleNodes.map(node => node.y * scaleY);
      const left = Math.min(...xs);
      const right = Math.max(...xs);
      const top = Math.min(...ys);
      const bottom = Math.max(...ys);
      camera.scale = Math.min(1.3, width * .69 / (right - left || 1), height * .61 / (bottom - top || 1));
      camera.x = width / 2 - (left + right) * camera.scale / 2;
      camera.y = height * .43 - (top + bottom) * camera.scale / 2;
    }
    draw();
  }

  function resize() {
    width = stage.clientWidth || 1;
    height = stage.clientHeight || 1;
    scaleX = width / WORLD_WIDTH;
    scaleY = height / WORLD_HEIGHT;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * density;
    canvas.height = height * density;
    context?.setTransform(density, 0, 0, density, 0, 0);
    fit();
  }

  function refresh() {
    const neighborhood = local && selected
      ? getNeighborhood(adjacency, selected.id, Number(depth.value))
      : null;

    visibleNodes = nodes.filter(node => {
      const shown = (!neighborhood || neighborhood.has(node.id)) && !hiddenKinds.has(node.kind);
      node.button.hidden = !shown;
      node.button.setAttribute("aria-pressed", String(node === selected));
      return shown;
    });
    draw();
  }

  function showDetail() {
    detail.hidden = !selected;
    if (!selected) return;

    graph.querySelector("#node-type").textContent = kindNames[selected.kind];
    detailHeading.textContent = selected.name;
    graph.querySelector("#node-summary").textContent = selected.summary;
    focusButton.setAttribute("aria-pressed", String(local));
    focusButton.textContent = local ? "Show full graph" : "Focus connections";
    depthLabel.hidden = !local;
    project.hidden = selected.kind !== "project";
    section.hidden = !selected.section;

    if (selected.section) {
      section.href = selected.section;
      section.textContent = selected.sectionLabel;
    }
  }

  function select(node, moveFocus = false) {
    selected = node;
    refresh();
    showDetail();
    if (local) fit();
    if (moveFocus) detailHeading.focus({ preventScroll: true });
  }

  function clearSelection(restoreFocus = false) {
    const previous = selected;
    const wasLocal = local;
    selected = null;
    hovered = null;
    local = false;
    refresh();
    showDetail();
    if (wasLocal) fit();
    if (restoreFocus) {
      const target = previous?.button && !previous.button.hidden ? previous.button : toggle;
      target.focus({ preventScroll: true });
    }
  }

  function zoom(factor, x = width / 2, y = height / 2) {
    const scale = Math.max(.6, Math.min(3, camera.scale * factor));
    const ratio = scale / camera.scale;
    camera.x = x - (x - camera.x) * ratio;
    camera.y = y - (y - camera.y) * ratio;
    camera.scale = scale;
    draw();
  }

  function renderSearch() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = nodes.filter(node => {
      const text = `${node.name} ${node.summary} ${kindNames[node.kind]}`.toLowerCase();
      return terms.every(term => text.includes(term));
    });

    results.replaceChildren(...matches.map(node => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      const kind = document.createElement("small");
      button.type = "button";
      button.dataset.kind = node.kind;
      kind.textContent = kindNames[node.kind];
      button.append(node.name, kind);
      button.addEventListener("click", () => {
        hiddenKinds.delete(node.kind);
        legend.querySelector(`[data-group="${node.kind}"]`)?.setAttribute("aria-pressed", "true");
        closeFinder();
        select(node, true);
        fit();
      });
      item.append(button);
      return item;
    }));

    noResults.hidden = matches.length > 0;
  }

  function closeFinder(restoreFocus = false) {
    finder.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus();
  }

  detailHeading.tabIndex = -1;
  graph.querySelector("#graph-close").addEventListener("click", () => clearSelection(true));
  focusButton.addEventListener("click", () => {
    local = !local;
    refresh();
    showDetail();
    fit();
  });
  depth.addEventListener("change", () => {
    refresh();
    fit();
  });
  project.addEventListener("click", () => openProject(selected.id));
  section.addEventListener("click", () => {
    const target = document.getElementById(selected.section.slice(1));
    if (target instanceof HTMLDetailsElement) target.open = true;
    clearSelection();
  });

  toggle.addEventListener("click", () => {
    if (!finder.hidden) {
      closeFinder();
      return;
    }
    finder.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    search.value = "";
    renderSearch();
    search.focus();
  });
  search.addEventListener("input", renderSearch);
  search.addEventListener("keydown", event => {
    if (["ArrowDown", "Enter"].includes(event.key)) {
      event.preventDefault();
      results.querySelector("button")?.focus();
    }
  });
  document.addEventListener("pointerdown", event => {
    if (!finder.hidden && !finder.contains(event.target) && !toggle.contains(event.target)) closeFinder();
  });
  graph.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (!finder.hidden) closeFinder(true);
    else if (selected) clearSelection(true);
    else return;
    event.stopPropagation();
  });

  legend.addEventListener("click", event => {
    const button = event.target.closest("button[data-group]");
    if (!button) return;
    const kind = button.dataset.group;
    const isHidden = hiddenKinds.has(kind);
    if (isHidden) hiddenKinds.delete(kind);
    else hiddenKinds.add(kind);
    button.setAttribute("aria-pressed", String(isHidden));
    if (selected && hiddenKinds.has(selected.kind)) clearSelection();
    else refresh();
    if (local) fit();
  });

  zoomControls.addEventListener("click", event => {
    const action = event.target.closest("button")?.dataset.zoom;
    if (action === "in") zoom(1.22);
    if (action === "out") zoom(1 / 1.22);
    if (action === "fit") fit();
  });
  stage.addEventListener("wheel", event => {
    if (!event.ctrlKey || event.target.closest(".graph-finder")) return;
    event.preventDefault();
    const bounds = stage.getBoundingClientRect();
    zoom(event.deltaY < 0 ? 1.13 : 1 / 1.13, event.clientX - bounds.x, event.clientY - bounds.y);
  }, { passive: false });

  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest(".graph-finder, .graph-zoom")) return;
    const node = byID.get(event.target.closest("[data-node]")?.dataset.node);
    drag = { id: event.pointerId, node, x: event.clientX, y: event.clientY, moved: false };
  });
  stage.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 5) return;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
      drag.moved = true;
      hovered = null;
    }

    if (drag.node) {
      const node = drag.node;
      node.x = Math.max(30, Math.min(WORLD_WIDTH - 30, node.x + dx / (scaleX * camera.scale)));
      node.y = Math.max(30, Math.min(WORLD_HEIGHT - 30, node.y + dy / (scaleY * camera.scale)));
      node.anchorX = node.x;
      node.anchorY = node.y;
    } else {
      camera.x += dx;
      camera.y += dy;
    }

    drag.x = event.clientX;
    drag.y = event.clientY;
    draw();
  });

  function endDrag(event) {
    if (drag?.id !== event.pointerId) return;
    const { node, moved } = drag;
    drag = null;
    stage.classList.remove("is-dragging");
    if (node && moved) simulate(22);
  }

  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerleave", event => {
    if (!drag?.moved) endDrag(event);
  });

  canvas.hidden = false;
  stage.querySelector(".graph-fallback").hidden = true;
  for (const control of [toggle, zoomControls, legend]) control.hidden = false;
  resize();
  new ResizeObserver(resize).observe(stage);
  simulate();
}
