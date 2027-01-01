/* ==========================================================================
   원주시장로교회 홈페이지 — main.js
   헤더 · 모바일 메뉴 · 히어로 슬라이드쇼 · 스크롤 등장 · 계좌번호 복사
   ========================================================================== */
(function () {
  'use strict';

  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- 헤더 그림자 · 맨 위로 버튼 ---------- */
  var header = document.getElementById('siteHeader');
  var toTop = document.getElementById('toTop');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('scrolled', y > 8);
      if (toTop) toTop.classList.toggle('show', y > 640);
      updateActive();
      ticking = false;
    });
  }

  if (toTop) {
    toTop.addEventListener('click', function () {
      try {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      } catch (e) {
        window.scrollTo(0, 0);
      }
    });
  }

  /* ---------- 모바일 메뉴 ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('mainNav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setMenu(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && nav.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- 현재 섹션 표시 (상단 메뉴 + 하단 네비게이션) ---------- */
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]')) : [];
  var bottomNav = document.getElementById('bottomNav');
  var bottomLinks = bottomNav ? Array.prototype.slice.call(bottomNav.querySelectorAll('a[href^="#"]')) : [];
  var sectionIds = ['home', 'about', 'worship', 'nextgen', 'training', 'sermons', 'bulletin', 'location'];
  var bottomIds = ['home', 'about', 'worship', 'nextgen', 'bulletin'];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var lastActive = null;
  var lastBottomActive = null;

  function markLinks(links, current) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }

  function updateActive() {
    if (!sections.length) return;
    var probe = (header ? header.offsetHeight : 0) + window.innerHeight * 0.3;
    var current = null;
    var bottomCurrent = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= probe) {
        current = sections[i].id;
        if (bottomIds.indexOf(current) !== -1) bottomCurrent = current;
      }
    }
    var doc = document.documentElement;
    if (window.innerHeight + (window.pageYOffset || 0) >= doc.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    if (current !== lastActive && navLinks.length) {
      lastActive = current;
      markLinks(navLinks, current);
    }
    if (!bottomCurrent) bottomCurrent = 'home';
    if (bottomCurrent !== lastBottomActive && bottomLinks.length) {
      lastBottomActive = bottomCurrent;
      markLinks(bottomLinks, bottomCurrent);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 히어로 슬라이드쇼 ---------- */
  (function () {
    var root = document.getElementById('heroSlideshow');
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll('.slide'));
    if (slides.length < 2) return;

    var dotsWrap = document.getElementById('slideDots');
    var prev = root.querySelector('.slide-prev');
    var next = root.querySelector('.slide-next');
    var index = 0;
    var timer = null;
    var INTERVAL = 3800;

    var dots = slides.map(function (_, i) {
      if (!dotsWrap) return null;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slide-dot' + (i === 0 ? ' is-active' : '');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', (i + 1) + ' / ' + slides.length + ' 번째 사진 보기');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () {
        go(i);
        restart();
      });
      dotsWrap.appendChild(b);
      return b;
    });

    function go(n) {
      index = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === index;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (d, i) {
        if (!d) return;
        d.classList.toggle('is-active', i === index);
        d.setAttribute('aria-selected', i === index ? 'true' : 'false');
      });
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      if (reducedMotion || timer || document.hidden) return;
      timer = window.setInterval(function () { go(index + 1); }, INTERVAL);
    }

    function restart() {
      stop();
      start();
    }

    if (prev) prev.addEventListener('click', function () { go(index - 1); restart(); });
    if (next) next.addEventListener('click', function () { go(index + 1); restart(); });

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', function () {
      if (!root.contains(document.activeElement)) start();
    });
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) start();
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { go(index - 1); restart(); }
      else if (e.key === 'ArrowRight') { go(index + 1); restart(); }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    go(0);
    start();
  })();

  /* ---------- 스크롤 등장 ---------- */
  (function () {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    items.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- 계좌번호 복사 ---------- */
  (function () {
    var btn = document.getElementById('copyAccount');
    if (!btn) return;
    var label = btn.textContent;
    var resetId = null;

    function done(ok) {
      btn.textContent = ok ? '복사되었습니다 ✓' : '복사에 실패했습니다';
      btn.classList.toggle('is-copied', ok);
      if (resetId) window.clearTimeout(resetId);
      resetId = window.setTimeout(function () {
        btn.textContent = label;
        btn.classList.remove('is-copied');
      }, 2200);
    }

    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          done(true);
        }).catch(function () {
          done(fallbackCopy(text));
        });
      } else {
        done(fallbackCopy(text));
      }
    });
  })();
})();
