/* 하늘원 추모관 · 장례문화원 — interactions */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var header = document.getElementById('site-header');
  var nav = document.getElementById('main-nav');
  var navToggle = document.getElementById('nav-toggle');
  var navOverlay = document.getElementById('nav-overlay');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function headerHeight() {
    return header ? header.offsetHeight : 76;
  }

  /* ---------- header shadow on scroll ---------- */
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 12) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile navigation ---------- */
  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', '메뉴 열기');
    document.body.classList.remove('nav-open');
    document.body.style.overflow = '';
    if (navOverlay) {
      navOverlay.classList.remove('is-visible');
      window.setTimeout(function () {
        if (!nav.classList.contains('open')) navOverlay.hidden = true;
      }, 260);
    }
  }

  function openNav() {
    if (!nav || !navToggle) return;
    nav.classList.add('open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', '메뉴 닫기');
    document.body.classList.add('nav-open');
    document.body.style.overflow = 'hidden';
    if (navOverlay) {
      navOverlay.hidden = false;
      window.requestAnimationFrame(function () { navOverlay.classList.add('is-visible'); });
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      if (nav.classList.contains('open')) closeNav();
      else openNav();
    });
  }
  if (navOverlay) navOverlay.addEventListener('click', closeNav);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeNav();
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 1120) closeNav();
  });

  /* ---------- smooth anchor scrolling (header-aware) ---------- */
  function scrollToTarget(target, updateHistory) {
    if (!target) return;
    var id = target.getAttribute('id');
    var top = id === 'home' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight() - 8);
    window.scrollTo({ top: top, left: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    if (updateHistory && id) {
      try { history.pushState(null, '', '#' + id); } catch (err) {}
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var href = link.getAttribute('href');
    if (!href || href === '#') return;
    var target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    var wasOpen = nav && nav.classList.contains('open');
    closeNav();
    if (wasOpen) {
      window.setTimeout(function () { scrollToTarget(target, true); }, 60);
    } else {
      scrollToTarget(target, true);
    }
  });

  window.addEventListener('popstate', function () {
    var hash = location.hash;
    if (!hash) { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); return; }
    var el = document.querySelector(hash);
    if (el) scrollToTarget(el, false);
  });

  /* ---------- scrollspy ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  var spySections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);
  var contactSection = document.getElementById('contact');
  if (contactSection) spySections.push(contactSection);

  function setActive(id) {
    navLinks.forEach(function (a) {
      var match = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', match);
      if (match) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
    // Reveal anything already within the first viewport immediately
    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
      });
    }, 80);
  }
})();
