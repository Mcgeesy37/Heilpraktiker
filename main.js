/**
 * main.js
 * Small UX helpers: mobile nav, active section highlighting, to-top button,
 * and a "mailto:" handoff for the contact form (no backend needed).
 */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function setupYear() {
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

function setupMobileNav() {
  const toggle = $(".nav-toggle");
  const links = $("#nav-links");
  if (!toggle || !links) return;

  const setExpanded = (expanded) => {
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    links.classList.toggle("open", expanded);
  };

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    setExpanded(!expanded);
  });

  // Close on link click
  $$("#nav-links a").forEach((a) => {
    a.addEventListener("click", () => setExpanded(false));
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!links.classList.contains("open")) return;
    const isInside = links.contains(e.target) || toggle.contains(e.target);
    if (!isInside) setExpanded(false);
  });
}

function setupActiveNav() {
  const navAnchors = $$("#nav-links a[href^='#']").filter((a) => a.getAttribute("href") !== "#top");
  const sections = navAnchors
    .map((a) => $(a.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  const byId = new Map(navAnchors.map((a) => [a.getAttribute("href"), a]));

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      navAnchors.forEach((a) => a.classList.remove("active"));
      const key = `#${visible.target.id}`;
      const active = byId.get(key);
      if (active) active.classList.add("active");
    },
    { root: null, threshold: [0.25, 0.4, 0.6] }
  );

  sections.forEach((s) => obs.observe(s));
}

function setupToTop() {
  const btn = $(".to-top");
  if (!btn) return;

  const onScroll = () => {
    const show = window.scrollY > 500;
    btn.classList.toggle("show", show);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function setupContactForm() {
  const form = $("#contact-form");
  const note = $("#form-note");
  if (!form || !note) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const topic = String(fd.get("topic") || "").trim();
    const message = String(fd.get("message") || "").trim();

    const subject = encodeURIComponent(`Termin-Anfrage: ${topic}`);
    const body = encodeURIComponent(
      `Name: ${name}\nE-Mail: ${email}\nThema: ${topic}\n\nNachricht:\n${message}\n`
    );

    // Replace with real address
    const to = "kontakt@praxis.de";
    const href = `mailto:${to}?subject=${subject}&body=${body}`;

    note.textContent = "Öffne dein E-Mail-Programm… (Du kannst die Nachricht dort nochmal prüfen.)";
    window.location.href = href;
  });
}

setupYear();
setupMobileNav();
setupActiveNav();
setupToTop();
setupContactForm();
