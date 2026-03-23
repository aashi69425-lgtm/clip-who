/* ============================================================
   WHO — Main JavaScript
   ============================================================ */
(function () {
  'use strict';

  /* ── DOM References ── */
  var html               = document.documentElement;
  var themeToggle        = document.getElementById('themeToggle');
  var mobileMenuBtn      = document.getElementById('mobileMenuBtn');
  var mobileMenu         = document.getElementById('mobileMenu');
  var navbar             = document.getElementById('navbar');
  var cursorOuter        = document.getElementById('cursorOuter');
  var cursorMid          = document.getElementById('cursorMid');
  var cursorCore         = document.getElementById('cursorCore');
  var cursorDot          = document.getElementById('cursorDot');
  var trailContainer     = document.getElementById('trailContainer');
  var particlesContainer = document.getElementById('particles');

  /* ── Cursor State ── */
  var mouseX = 0, mouseY = 0;
  var outerX = 0, outerY = 0;
  var midX   = 0, midY   = 0;
  var coreX  = 0, coreY  = 0;
  var dotX   = 0, dotY   = 0;
  var lastTrailTime = 0, mouseSpeed = 0;
  var lastMouseX = 0, lastMouseY = 0;
  var cursorVisible = false;

  /* ══════════════════════════════════════
     THEME TOGGLE
  ══════════════════════════════════════ */
  if (localStorage.getItem('theme') === 'light') html.classList.remove('dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      html.classList.toggle('dark');
      localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
    });
  }

  /* ══════════════════════════════════════
     MOBILE MENU
  ══════════════════════════════════════ */
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', function () {
      mobileMenu.classList.toggle('hidden');
    });

    // Close mobile menu when a link is clicked
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.add('hidden');
      });
    });
  }

  /* ══════════════════════════════════════
     NAVBAR — HIDE ON SCROLL DOWN
  ══════════════════════════════════════ */
  var lastScroll = 0;
  window.addEventListener('scroll', function () {
    var s = window.scrollY;
    if (navbar) navbar.style.top = s > 100 ? (s > lastScroll ? '-100px' : '16px') : '16px';
    lastScroll = s;
  });

  /* ══════════════════════════════════════
     MAILTO FALLBACK — Gmail Compose
  ══════════════════════════════════════ */
  document.querySelectorAll('a[href^="mailto:"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href    = this.getAttribute('href');
      var mailTo  = href.replace('mailto:', '').split('?')[0];
      var params  = new URLSearchParams(href.split('?')[1] || '');
      var subject = params.get('subject') || '';
      var body    = params.get('body')    || '';

      // Build Gmail compose URL
      var gmailUrl = 'https://mail.google.com/mail/?view=cm&fs=1'
        + '&to='  + encodeURIComponent(mailTo)
        + '&su='  + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(body);

      // Try native mailto first, fallback to Gmail after short delay
      var mailOpened = false;

      // Detect if mailto was handled
      var timeout = setTimeout(function () {
        if (!mailOpened) {
          window.open(gmailUrl, '_blank', 'noopener,noreferrer');
        }
      }, 1500);

      // If the page loses focus, mailto worked
      window.addEventListener('blur', function onBlur() {
        mailOpened = true;
        clearTimeout(timeout);
        window.removeEventListener('blur', onBlur);
      });

      // Don't prevent default — let mailto try first
    });
  });

  /* ══════════════════════════════════════
     CUSTOM CURSOR
  ══════════════════════════════════════ */
  function isTouchDevice() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }

  if (!isTouchDevice() && window.innerWidth >= 1024) {
    [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
      if (el) el.style.opacity = '0';
    });

    document.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!cursorVisible) {
        cursorVisible = true;
        [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
          if (el) el.style.opacity = '1';
        });
      }

      var dx = mouseX - lastMouseX, dy = mouseY - lastMouseY;
      mouseSpeed = Math.sqrt(dx * dx + dy * dy);
      lastMouseX = mouseX;
      lastMouseY = mouseY;

      var now = Date.now();
      if (mouseSpeed > 3 && now - lastTrailTime > 30) {
        createTrailParticle(mouseX, mouseY);
        lastTrailTime = now;
      }
    });

    document.addEventListener('mouseleave', function () {
      cursorVisible = false;
      [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
        if (el) el.style.opacity = '0';
      });
    });

    document.addEventListener('mouseenter', function () {
      cursorVisible = true;
      [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
        if (el) el.style.opacity = '1';
      });
    });

    function animateCursor() {
      outerX += (mouseX - outerX) * 0.04;
      outerY += (mouseY - outerY) * 0.04;
      if (cursorOuter) {
        cursorOuter.style.left = (outerX - 250) + 'px';
        cursorOuter.style.top  = (outerY - 250) + 'px';
      }

      midX += (mouseX - midX) * 0.08;
      midY += (mouseY - midY) * 0.08;
      if (cursorMid) {
        cursorMid.style.left = (midX - 125) + 'px';
        cursorMid.style.top  = (midY - 125) + 'px';
      }

      coreX += (mouseX - coreX) * 0.15;
      coreY += (mouseY - coreY) * 0.15;
      if (cursorCore) {
        cursorCore.style.left = (coreX - 40) + 'px';
        cursorCore.style.top  = (coreY - 40) + 'px';
      }

      dotX += (mouseX - dotX) * 0.25;
      dotY += (mouseY - dotY) * 0.25;
      if (cursorDot) {
        cursorDot.style.left = (dotX - 4) + 'px';
        cursorDot.style.top  = (dotY - 4) + 'px';
      }

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

  } else {
    [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
      if (el) el.style.display = 'none';
    });
  }

  function createTrailParticle(x, y) {
    if (!trailContainer) return;
    var t = document.createElement('div');
    t.className = 'cursor-trail';
    var s = Math.random() * 4 + 2;
    t.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (x - s / 2) + 'px;top:' + (y - s / 2) + 'px;opacity:0.8;transition:all 0.6s ease-out;';
    trailContainer.appendChild(t);
    requestAnimationFrame(function () {
      t.style.opacity   = '0';
      t.style.transform = 'scale(0)';
    });
    setTimeout(function () { if (t.parentNode) t.remove(); }, 700);
  }

  /* ══════════════════════════════════════
     SCROLL-REVEAL ANIMATIONS
  ══════════════════════════════════════ */
  var scrollObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        e.target.style.opacity   = '1';
        e.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
    scrollObs.observe(el);
  });

  /* ══════════════════════════════════════
     ANIMATED STAT COUNTERS
  ══════════════════════════════════════ */
  var statObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      var ft = el.textContent.trim();
      var m  = ft.match(/^([\d,.]+)(.*)/);
      if (m) {
        var n   = parseFloat(m[1].replace(/,/g, '')), sf = m[2];
        var hd  = m[1].indexOf('.') !== -1;
        var dp  = hd ? m[1].split('.')[1].length : 0;
        var dur = 2000, st = performance.now();
        function upd(ct) {
          var p  = Math.min((ct - st) / dur, 1);
          var ea = 1 - Math.pow(1 - p, 3);
          var c  = ea * n;
          el.textContent = (hd ? c.toFixed(dp) : Math.floor(c).toLocaleString()) + sf;
          if (p < 1) requestAnimationFrame(upd);
          else el.textContent = ft;
        }
        el.textContent = '0' + sf;
        requestAnimationFrame(upd);
      }
      statObs.unobserve(el);
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-value').forEach(function (el) {
    statObs.observe(el);
  });

  /* ══════════════════════════════════════
     FLOATING PARTICLES
  ══════════════════════════════════════ */
  var ps = document.createElement('style');
  ps.textContent = '@keyframes floatUp{0%{transform:translateY(0) scale(0);opacity:0}10%{opacity:1;transform:scale(1)}100%{transform:translateY(-100vh) translateX(var(--drift)) scale(0);opacity:0}}';
  document.head.appendChild(ps);

  function createFloatingParticle() {
    if (!particlesContainer) return;
    var p    = document.createElement('div');
    p.className = 'particle';
    var sz   = Math.random() * 4 + 1;
    var x    = Math.random() * window.innerWidth;
    var dur  = Math.random() * 12 + 10;
    var dr   = (Math.random() - 0.5) * 150;
    var isDark = html.classList.contains('dark');
    var op   = isDark ? (Math.random() * 0.4 + 0.15) : (Math.random() * 0.25 + 0.05);
    p.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;left:' + x + 'px;bottom:-10px;background:rgba(46,204,22,' + op + ');--drift:' + dr + 'px;animation:floatUp ' + dur + 's ease-in-out forwards';
    particlesContainer.appendChild(p);
    setTimeout(function () { if (p.parentNode) p.remove(); }, dur * 1000);
  }

  setInterval(createFloatingParticle, 2500);
  for (var i = 0; i < 10; i++) setTimeout(createFloatingParticle, i * 300);

  /* ══════════════════════════════════════
     SMOOTH SCROLL  (FIXED)
     — Skips href="#" (bare hash)
     — Skips mailto:, http://, etc.
     — Only handles real #section links
  ══════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var href = this.getAttribute('href');

      // Skip bare "#" (e.g. logo link)
      if (!href || href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Only smooth-scroll to valid section IDs
      try {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });

          // Close mobile menu if open
          if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
            mobileMenu.classList.add('hidden');
          }
        }
      } catch (err) {
        // Invalid selector — do nothing, let browser handle it
        console.warn('Smooth scroll: invalid selector "' + href + '"');
      }
    });
  });

  /* ══════════════════════════════════════
     3-D TILT CARDS
  ══════════════════════════════════════ */
  document.querySelectorAll('.card-hover').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top)  / r.height;
      c.style.transform =
        'perspective(1000px) rotateX(' + ((y - 0.5) * 10) + 'deg) rotateY(' +
        ((x - 0.5) * -10) + 'deg) translateY(-8px) scale(1.02)';
    });
    c.addEventListener('mouseleave', function () {
      c.style.transform = '';
    });
  });

  /* ── Hero slide-up animations ── */
  window.addEventListener('load', function () {
    document.querySelectorAll(
      '.animate-slide-up,.animate-slide-up-delayed,.animate-slide-up-delayed-2,.animate-slide-up-delayed-3'
    ).forEach(function (el) {
      el.style.animationFillMode = 'forwards';
    });
  });

  /* ══════════════════════════════════════
     REVIEW CAROUSEL
  ══════════════════════════════════════ */
  var track         = document.getElementById('reviewTrack');
  var prevBtn       = document.getElementById('reviewPrev');
  var nextBtn       = document.getElementById('reviewNext');
  var dotsContainer = document.getElementById('reviewDots');

  if (track && track.children.length > 0) {
    var currentSlide     = 0;
    var autoPlayInterval;
    var totalSlides      = track.children.length;

    function getSlidesPerView() {
      if (window.innerWidth < 768)  return 1;
      if (window.innerWidth < 1024) return 2;
      return 3;
    }

    function getMaxSlide() {
      return Math.max(0, totalSlides - getSlidesPerView());
    }

    function updateCarousel() {
      var slideWidth = 100 / getSlidesPerView();
      track.style.transform = 'translateX(-' + (currentSlide * slideWidth) + '%)';
      updateDots();
    }

    function createDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      var max = getMaxSlide();
      for (var i = 0; i <= max; i++) {
        (function (idx) {
          var dot = document.createElement('button');
          dot.className = 'review-dot dark:bg-white/20 bg-gray-300';
          dot.dataset.index = idx;
          dot.addEventListener('click', function () {
            currentSlide = idx;
            updateCarousel();
            resetAutoPlay();
          });
          dotsContainer.appendChild(dot);
        })(i);
      }
      updateDots();
    }

    function updateDots() {
      if (!dotsContainer) return;
      dotsContainer.querySelectorAll('.review-dot').forEach(function (dot, idx) {
        if (idx === currentSlide) {
          dot.classList.add('active', 'bg-brand-500');
          dot.classList.remove('dark:bg-white/20', 'bg-gray-300');
        } else {
          dot.classList.remove('active', 'bg-brand-500');
          dot.classList.add('dark:bg-white/20', 'bg-gray-300');
        }
      });
    }

    function goNext() {
      currentSlide = currentSlide >= getMaxSlide() ? 0 : currentSlide + 1;
      updateCarousel();
    }
    function goPrev() {
      currentSlide = currentSlide <= 0 ? getMaxSlide() : currentSlide - 1;
      updateCarousel();
    }
    function startAutoPlay()  { autoPlayInterval = setInterval(goNext, 4000); }
    function resetAutoPlay()  { clearInterval(autoPlayInterval); startAutoPlay(); }

    if (nextBtn) nextBtn.addEventListener('click', function () { goNext(); resetAutoPlay(); });
    if (prevBtn) prevBtn.addEventListener('click', function () { goPrev(); resetAutoPlay(); });

    /* Touch / swipe */
    var touchStartX = 0;
    var carousel    = document.getElementById('reviewCarousel');
    if (carousel) {
      carousel.addEventListener('touchstart', function (e) {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      carousel.addEventListener('touchend', function (e) {
        var diff = touchStartX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
          diff > 0 ? goNext() : goPrev();
          resetAutoPlay();
        }
      }, { passive: true });
      carousel.addEventListener('mouseenter', function () { clearInterval(autoPlayInterval); });
      carousel.addEventListener('mouseleave', function () { startAutoPlay(); });
    }

    window.addEventListener('resize', function () { createDots(); updateCarousel(); });
    createDots();
    updateCarousel();
    startAutoPlay();
  }

  /* ══════════════════════════════════════
     REVIEW MODAL
  ══════════════════════════════════════ */
  var modal     = document.getElementById('reviewModal');
  var openBtn   = document.getElementById('openReviewModal');
  var closeBtn  = document.getElementById('closeReviewModal');
  var cancelBtn = document.getElementById('cancelReviewModal');

  function openModal()  { if (modal) modal.classList.add('active'); }
  function closeModal() { if (modal) modal.classList.remove('active'); }

  if (openBtn)   openBtn.addEventListener('click',   openModal);
  if (closeBtn)  closeBtn.addEventListener('click',  closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
  if (modal)     modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ══════════════════════════════════════
     INTERACTIVE STAR RATING
  ══════════════════════════════════════ */
  var starContainer = document.getElementById('starRating');
  var ratingInput   = document.getElementById('ratingInput');
  var ratingText    = document.getElementById('ratingText');

  if (starContainer) {
    var stars         = starContainer.querySelectorAll('.star-btn');
    var currentRating = 5;

    function setRating(val) {
      currentRating = val;
      if (ratingInput) ratingInput.value      = val;
      if (ratingText)  ratingText.textContent  = val + '/5';
      stars.forEach(function (star, idx) {
        if (idx < val) { star.classList.add('filled');   star.classList.remove('empty'); }
        else           { star.classList.remove('filled'); star.classList.add('empty'); }
      });
    }

    stars.forEach(function (star) {
      star.addEventListener('click', function () {
        setRating(parseInt(this.dataset.value));
      });
      star.addEventListener('mouseenter', function () {
        var hv = parseInt(this.dataset.value);
        stars.forEach(function (s, idx) {
          if (idx < hv) { s.classList.add('filled');   s.classList.remove('empty'); }
          else          { s.classList.remove('filled'); s.classList.add('empty'); }
        });
      });
    });

    starContainer.addEventListener('mouseleave', function () {
      setRating(currentRating);
    });
    setRating(5);
  }

})();