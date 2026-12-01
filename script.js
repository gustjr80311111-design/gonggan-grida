/* 공간, 그리다 — 홈페이지 시안 스크립트
   외부 라이브러리 없이 동작합니다. */

(function () {
  "use strict";

  /* ---------- 헤더 상태 ---------- */
  const header = document.getElementById("header");
  const hero = document.querySelector(".hero");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const mobileBar = document.querySelector(".mobile-bar");

  function updateHeader() {
    const y = window.scrollY;
    const heroBottom = hero ? hero.offsetHeight - 80 : 0;
    const overHero = y < heroBottom - 200;
    header.classList.toggle("on-hero", overHero);
    header.classList.toggle("is-scrolled", y > 10);
    if (overHero) {
      nav.querySelectorAll("a").forEach(function (a) { a.classList.remove("is-active"); });
    }
    if (mobileBar) mobileBar.classList.toggle("is-visible", y > 420);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);

  /* ---------- 모바일 메뉴 ---------- */
  function closeNav() {
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  navToggle.addEventListener("click", function () {
    const open = nav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", closeNav);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeNav();
  });

  /* ---------- 현재 구역 표시 ---------- */
  const navLinks = Array.from(nav.querySelectorAll("a"));
  const sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- 스크롤 등장 ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 갤러리 필터 ---------- */
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const grid = document.getElementById("galleryGrid");
  const tiles = Array.from(grid.querySelectorAll(".tile"));

  function visibleTiles() {
    return tiles.filter(function (t) { return !t.classList.contains("is-hidden"); });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      const filter = tab.dataset.filter;
      tiles.forEach(function (tile) {
        const show = filter === "all" || tile.dataset.cat === filter;
        tile.classList.toggle("is-hidden", !show);
      });
    });
  });

  /* ---------- 라이트박스 ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCap = document.getElementById("lbCap");
  const lbCount = document.getElementById("lbCount");
  let current = 0;
  let list = [];

  function paint(index) {
    if (!list.length) return;
    current = (index + list.length) % list.length;
    const tile = list[current];
    const img = tile.querySelector("img");
    const cap = tile.querySelector(".tile-cap");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : "";
    lbCount.textContent = (current + 1) + " / " + list.length;
  }

  function openLightbox(tile) {
    list = visibleTiles();
    const index = list.indexOf(tile);
    paint(index < 0 ? 0 : index);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () { lb.hidden = true; }, 250);
  }

  tiles.forEach(function (tile) {
    tile.addEventListener("click", function () { openLightbox(tile); });
  });

  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", function () { paint(current - 1); });
  document.getElementById("lbNext").addEventListener("click", function () { paint(current + 1); });
  lb.addEventListener("click", function (e) {
    if (e.target === lb) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") paint(current - 1);
    if (e.key === "ArrowRight") paint(current + 1);
  });

  // 좌우 스와이프
  let touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) paint(current + (dx < 0 ? 1 : -1));
    touchX = null;
  }, { passive: true });

  /* ---------- 주소 복사 ---------- */
  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-show"); }, 2200);
  }

  const copyBtn = document.getElementById("copyAddr");
  const ADDRESS = "인천광역시 강화군 삼산면 삼산북로806번길 92-63";

  copyBtn.addEventListener("click", function () {
    function done() { showToast("주소가 복사되었습니다."); }
    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = ADDRESS;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); }
      catch (err) { showToast("복사가 어려우면 주소를 직접 선택해 주세요."); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(ADDRESS).then(done, fallback);
    } else {
      fallback();
    }
  });
})();
