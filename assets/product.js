// Shared behaviour for product sites: menu, footer year, reveal, gallery lightbox.
document.documentElement.classList.add("js");

const menuBtn = document.querySelector(".menu-btn");
const links = document.querySelector(".p-links");
if (menuBtn && links) menuBtn.addEventListener("click", () => menuBtn.setAttribute("aria-expanded", links.classList.toggle("open")));

document.querySelectorAll("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

// In-app browsers (TikTok, Instagram, Facebook...) show pages without the fade-in, so nothing starts hidden.
const inApp = /FBAN|FBAV|FB_IAB|FB4A|FBIOS|Instagram|musical_ly|Bytedance|TikTok|trill_|Snapchat|LinkedInApp|Twitter|Pinterest|Line\/|; wv\)/i.test(navigator.userAgent || "") || /[?&]inapp=1/.test(location.search);
if (inApp) { document.documentElement.classList.add("inapp"); const st = document.createElement("style"); st.textContent = ".inapp .reveal{opacity:1!important;transform:none!important;transition:none!important}"; document.head.appendChild(st); }
const items = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !inApp && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
  items.forEach(el => io.observe(el));
} else items.forEach(el => el.classList.add("in"));

// lightbox for gallery + deep-dive images
const box = document.createElement("div");
box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Screenshot");
box.innerHTML = '<img alt="">';
document.body.appendChild(box);
const open = src => { box.firstChild.src = src; box.classList.add("open"); };
box.addEventListener("click", () => box.classList.remove("open"));
document.addEventListener("keydown", e => { if (e.key === "Escape") box.classList.remove("open"); });
document.querySelectorAll(".gallery button, .row-media img").forEach(el =>
  el.addEventListener("click", () => open((el.querySelector("img") || el).src)));

// Page-view counter (assets/traffic.js, next to this file): loaded from here so every product site counts.
(function () { try { var me = document.currentScript && document.currentScript.src; if (!me) return; var s = document.createElement("script"); s.src = me.replace(/product\.js(\?.*)?$/, "traffic.js"); s.defer = true; document.head.appendChild(s); } catch (e) {} })();
