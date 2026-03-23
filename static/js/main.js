(function () {
    'use strict';

    // ===== DOM ELEMENTS =====
    var html = document.documentElement;
    var themeToggle = document.getElementById('themeToggle');
    var mobileMenuBtn = document.getElementById('mobileMenuBtn');
    var mobileMenu = document.getElementById('mobileMenu');
    var navbar = document.getElementById('navbar');
    var cursorOuter = document.getElementById('cursorOuter');
    var cursorMid = document.getElementById('cursorMid');
    var cursorCore = document.getElementById('cursorCore');
    var cursorDot = document.getElementById('cursorDot');
    var trailContainer = document.getElementById('trailContainer');
    var particlesContainer = document.getElementById('particles');

    // ===== CURSOR STATE =====
    var mouseX = 0, mouseY = 0;
    var outerX = 0, outerY = 0;
    var midX = 0, midY = 0;
    var coreX = 0, coreY = 0;
    var dotX = 0, dotY = 0;
    var lastTrailTime = 0;
    var mouseSpeed = 0;
    var lastMouseX = 0, lastMouseY = 0;
    var cursorVisible = false;

    // ===== THEME TOGGLE =====
    var savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        html.classList.remove('dark');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            html.classList.toggle('dark');
            localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
            themeToggle.style.transform = 'scale(0.85) rotate(180deg)';
            setTimeout(function () {
                themeToggle.style.transform = 'scale(1) rotate(0deg)';
            }, 300);
        });
    }

    // ===== MOBILE MENU =====
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function () {
            mobileMenu.classList.toggle('hidden');
        });

        mobileMenu.querySelectorAll('a').forEach(function (l) {
            l.addEventListener('click', function () {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // ===== NAVBAR SCROLL HIDE/SHOW =====
    var lastScroll = 0;
    if (navbar) {
        window.addEventListener('scroll', function () {
            var s = window.scrollY;
            navbar.style.top = s > 100 ? (s > lastScroll ? '-100px' : '16px') : '16px';
            lastScroll = s;
        });
    }

    // ===== CURSOR GLOW =====
    function isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    }

    if (!isTouchDevice() && window.innerWidth >= 1024 && cursorOuter && cursorMid && cursorCore && cursorDot) {
        cursorOuter.style.opacity = '0';
        cursorMid.style.opacity = '0';
        cursorCore.style.opacity = '0';
        cursorDot.style.opacity = '0';

        document.addEventListener('mousemove', function (e) {
            mouseX = e.clientX;
            mouseY = e.clientY;

            if (!cursorVisible) {
                cursorVisible = true;
                cursorOuter.style.opacity = '1';
                cursorMid.style.opacity = '1';
                cursorCore.style.opacity = '1';
                cursorDot.style.opacity = '1';
            }

            var dx = mouseX - lastMouseX;
            var dy = mouseY - lastMouseY;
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
            cursorOuter.style.opacity = '0';
            cursorMid.style.opacity = '0';
            cursorCore.style.opacity = '0';
            cursorDot.style.opacity = '0';
        });

        document.addEventListener('mouseenter', function () {
            cursorVisible = true;
            cursorOuter.style.opacity = '1';
            cursorMid.style.opacity = '1';
            cursorCore.style.opacity = '1';
            cursorDot.style.opacity = '1';
        });

        document.addEventListener('click', function (e) {
            createClickRipple(e.clientX, e.clientY);
            cursorCore.style.transform = 'scale(1.5)';
            cursorDot.style.transform = 'scale(2)';
            setTimeout(function () {
                cursorCore.style.transform = 'scale(1)';
                cursorDot.style.transform = 'scale(1)';
            }, 200);
        });

        function animateCursor() {
            outerX += (mouseX - outerX) * 0.04;
            outerY += (mouseY - outerY) * 0.04;
            cursorOuter.style.left = (outerX - 250) + 'px';
            cursorOuter.style.top = (outerY - 250) + 'px';

            midX += (mouseX - midX) * 0.08;
            midY += (mouseY - midY) * 0.08;
            cursorMid.style.left = (midX - 125) + 'px';
            cursorMid.style.top = (midY - 125) + 'px';

            coreX += (mouseX - coreX) * 0.15;
            coreY += (mouseY - coreY) * 0.15;
            cursorCore.style.left = (coreX - 40) + 'px';
            cursorCore.style.top = (coreY - 40) + 'px';

            dotX += (mouseX - dotX) * 0.25;
            dotY += (mouseY - dotY) * 0.25;
            cursorDot.style.left = (dotX - 4) + 'px';
            cursorDot.style.top = (dotY - 4) + 'px';

            var speedScale = Math.min(mouseSpeed / 20, 1);
            cursorOuter.style.transform = 'scale(' + (1 + speedScale * 0.3) + ')';

            requestAnimationFrame(animateCursor);
        }

        animateCursor();
    } else {
        // Hide cursor elements on touch/mobile
        [cursorOuter, cursorMid, cursorCore, cursorDot].forEach(function (el) {
            if (el) el.style.display = 'none';
        });
    }

    // ===== TRAIL PARTICLES =====
    function createTrailParticle(x, y) {
        if (!trailContainer) return;
        var t = document.createElement('div');
        t.className = 'cursor-trail';
        var s = Math.random() * 4 + 2;
        t.style.width = s + 'px';
        t.style.height = s + 'px';
        t.style.left = (x - s / 2 + (Math.random() - 0.5) * 10) + 'px';
        t.style.top = (y - s / 2 + (Math.random() - 0.5) * 10) + 'px';
        t.style.opacity = '0.8';
        t.style.transition = 'all 0.6s ease-out';
        trailContainer.appendChild(t);

        requestAnimationFrame(function () {
            t.style.opacity = '0';
            t.style.transform = 'scale(0) translate(' +
                (Math.random() - 0.5) * 30 + 'px,' +
                (Math.random() - 0.5) * 30 + 'px)';
        });

        setTimeout(function () {
            if (t.parentNode) t.remove();
        }, 700);
    }

    // ===== CLICK RIPPLE =====
    function createClickRipple(x, y) {
        var i, j;

        // Ripple rings
        for (i = 0; i < 3; i++) {
            (function (idx) {
                var r = document.createElement('div');
                r.className = 'click-ripple';
                r.style.left = x + 'px';
                r.style.top = y + 'px';
                r.style.marginLeft = '-75px';
                r.style.marginTop = '-75px';
                r.style.animationDelay = (idx * 0.15) + 's';
                document.body.appendChild(r);
                setTimeout(function () {
                    if (r.parentNode) r.remove();
                }, 900);
            })(i);
        }

        // Burst particles
        for (j = 0; j < 8; j++) {
            (function (idx) {
                var p = document.createElement('div');
                p.className = 'cursor-trail';
                var sz = Math.random() * 5 + 3;
                var angle = (Math.PI * 2 / 8) * idx + Math.random() * 0.5;
                var dist = Math.random() * 60 + 30;
                var tx = Math.cos(angle) * dist;
                var ty = Math.sin(angle) * dist;

                p.style.width = sz + 'px';
                p.style.height = sz + 'px';
                p.style.left = (x - sz / 2) + 'px';
                p.style.top = (y - sz / 2) + 'px';
                p.style.position = 'fixed';
                p.style.zIndex = '9999';
                p.style.transition = 'all 0.5s cubic-bezier(0.25,0.46,0.45,0.94)';
                document.body.appendChild(p);

                requestAnimationFrame(function () {
                    p.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(0)';
                    p.style.opacity = '0';
                });

                setTimeout(function () {
                    if (p.parentNode) p.remove();
                }, 600);
            })(j);
        }
    }

    // ===== SCROLL ANIMATIONS =====
    var scrollObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                e.target.style.opacity = '1';
                e.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
        scrollObserver.observe(el);
    });

    // ===== COUNTER ANIMATION =====
    var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                var c = e.target;
                var tgt = parseInt(c.dataset.target);
                var suf = c.dataset.suffix || '';
                var dur = 2000;
                var st = performance.now();

                function upd(ct) {
                    var p = Math.min((ct - st) / dur, 1);
                    var easeOut = 1 - Math.pow(1 - p, 3);
                    c.textContent = Math.floor(easeOut * tgt) + suf;
                    if (p < 1) {
                        requestAnimationFrame(upd);
                    } else {
                        c.textContent = tgt + suf;
                    }
                }

                requestAnimationFrame(upd);
                counterObserver.unobserve(c);
            }
        });
    }, { threshold: 0.5 });

    document.querySelectorAll('.stat-counter').forEach(function (c) {
        counterObserver.observe(c);
    });

    // ===== FLOATING PARTICLES =====
    function createFloatingParticle() {
        if (!particlesContainer) return;

        var p = document.createElement('div');
        p.className = 'particle';
        var sz = Math.random() * 4 + 1;
        var x = Math.random() * window.innerWidth;
        var dur = Math.random() * 12 + 10;
        var dr = (Math.random() - 0.5) * 150;
        var isDark = html.classList.contains('dark');
        var op = isDark
            ? (Math.random() * 0.4 + 0.15)
            : (Math.random() * 0.25 + 0.05);

        p.style.cssText =
            'width:' + sz + 'px;' +
            'height:' + sz + 'px;' +
            'left:' + x + 'px;' +
            'bottom:-10px;' +
            'background:rgba(46,204,22,' + op + ');' +
            '--drift:' + dr + 'px;' +
            'animation:floatUp ' + dur + 's ease-in-out forwards;' +
            'box-shadow:0 0 ' + (sz * 2) + 'px rgba(46,204,22,' + (op * 0.5) + ')';

        particlesContainer.appendChild(p);

        setTimeout(function () {
            if (p.parentNode) p.remove();
        }, dur * 1000);
    }

    setInterval(createFloatingParticle, 2500);
    for (var i = 0; i < 10; i++) {
        setTimeout(createFloatingParticle, i * 300);
    }

    // ===== MAGNETIC BUTTONS =====
    document.querySelectorAll('.magnetic-btn').forEach(function (b) {
        b.addEventListener('mousemove', function (e) {
            var r = b.getBoundingClientRect();
            var x = (e.clientX - r.left - r.width / 2) * 0.2;
            var y = (e.clientY - r.top - r.height / 2) * 0.2;
            b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        });

        b.addEventListener('mouseleave', function () {
            b.style.transform = 'translate(0,0)';
        });
    });

    // ===== SMOOTH SCROLL =====
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            var href = this.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            var t = document.querySelector(href);
            if (t) {
                t.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ===== TILT CARDS =====
    document.querySelectorAll('.card-hover').forEach(function (c) {
        c.addEventListener('mousemove', function (e) {
            var r = c.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width;
            var y = (e.clientY - r.top) / r.height;
            var tiltX = (y - 0.5) * 10;
            var tiltY = (x - 0.5) * -10;
            c.style.transform =
                'perspective(1000px) rotateX(' + tiltX + 'deg) rotateY(' + tiltY + 'deg) translateY(-8px) scale(1.02)';
        });

        c.addEventListener('mouseleave', function () {
            c.style.transform =
                'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
        });
    });

    // ===== HERO ANIMATION INIT =====
    window.addEventListener('load', function () {
        document.querySelectorAll(
            '.animate-slide-up,' +
            '.animate-slide-up-delayed,' +
            '.animate-slide-up-delayed-2,' +
            '.animate-slide-up-delayed-3'
        ).forEach(function (el) {
            el.style.animationFillMode = 'forwards';
        });
    });

})();