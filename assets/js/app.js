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
})();
