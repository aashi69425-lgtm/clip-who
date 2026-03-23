(function () {
    'use strict';

    // ===== CENTER-FOCUS CAROUSEL =====
    var track = document.getElementById('carouselTrack');
    var prevBtn = document.getElementById('carouselPrev');
    var nextBtn = document.getElementById('carouselNext');
    var dotsContainer = document.getElementById('carouselDots');

    if (track && prevBtn && nextBtn) {
        var slides = track.querySelectorAll('.carousel-slide');
        var totalSlides = slides.length;
        var currentIndex = 0;
        var autoplayInterval = null;
        var isAnimating = false;

        function getSlideWidth() {
            var vw = track.parentElement.offsetWidth;
            if (window.innerWidth >= 1024) {
                // Desktop: center slide ~45%, side slides ~27.5% each
                return vw * 0.38;
            } else if (window.innerWidth >= 768) {
                // Tablet: center bigger
                return vw * 0.45;
            } else {
                // Mobile: single slide
                return vw * 0.75;
            }
        }

        function getCenterOffset() {
            var vw = track.parentElement.offsetWidth;
            var sw = getSlideWidth();
            return (vw - sw) / 2;
        }

        function updateSlideClasses() {
            slides.forEach(function (slide, i) {
                slide.classList.remove('active-slide', 'adjacent-slide');

                if (i === currentIndex) {
                    slide.classList.add('active-slide');
                } else if (i === currentIndex - 1 || i === currentIndex + 1) {
                    slide.classList.add('adjacent-slide');
                }
            });
        }

        function updateCarousel(animate) {
            if (animate === undefined) animate = true;

            var slideWidth = getSlideWidth();
            var gap = window.innerWidth >= 768 ? 24 : 16;
            var centerOffset = getCenterOffset();

            // Set each slide width
            slides.forEach(function (s) {
                s.style.width = slideWidth + 'px';
                s.style.marginRight = gap + 'px';
            });

            // Calculate offset to center the active slide
            var offset = currentIndex * (slideWidth + gap) - centerOffset;

            if (!animate) {
                track.style.transition = 'none';
            } else {
                track.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            }

            track.style.transform = 'translateX(' + (-offset) + 'px)';

            if (!animate) {
                // Force reflow then re-enable transition
                track.offsetHeight;
                track.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            }

            updateSlideClasses();
            updateDots();
            updateButtons();
        }

        function updateDots() {
            if (!dotsContainer) return;
            dotsContainer.innerHTML = '';

            for (var i = 0; i < totalSlides; i++) {
                var dot = document.createElement('button');
                dot.className = 'carousel-dot' + (i === currentIndex ? ' active' : '');
                dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));

                (function (index) {
                    dot.addEventListener('click', function () {
                        if (isAnimating) return;
                        currentIndex = index;
                        updateCarousel();
                        resetAutoplay();
                    });
                })(i);

                dotsContainer.appendChild(dot);
            }
        }

        function updateButtons() {
            prevBtn.style.opacity = currentIndex === 0 ? '0.3' : '1';
            prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';
            nextBtn.style.opacity = currentIndex >= totalSlides - 1 ? '0.3' : '1';
            nextBtn.style.pointerEvents = currentIndex >= totalSlides - 1 ? 'none' : 'auto';
        }

        function goNext() {
            if (isAnimating) return;
            isAnimating = true;

            if (currentIndex < totalSlides - 1) {
                currentIndex++;
            } else {
                currentIndex = 0;
            }

            updateCarousel();

            setTimeout(function () {
                isAnimating = false;
            }, 650);
        }

        function goPrev() {
            if (isAnimating) return;
            isAnimating = true;

            if (currentIndex > 0) {
                currentIndex--;
            } else {
                currentIndex = totalSlides - 1;
            }

            updateCarousel();

            setTimeout(function () {
                isAnimating = false;
            }, 650);
        }

        function startAutoplay() {
            autoplayInterval = setInterval(goNext, 4000);
        }

        function resetAutoplay() {
            clearInterval(autoplayInterval);
            startAutoplay();
        }

        // Button events
        nextBtn.addEventListener('click', function () {
            goNext();
            resetAutoplay();
        });

        prevBtn.addEventListener('click', function () {
            goPrev();
            resetAutoplay();
        });

        // Click on side slides to navigate
        slides.forEach(function (slide, i) {
            slide.addEventListener('click', function (e) {
                if (i !== currentIndex) {
                    e.preventDefault();
                    currentIndex = i;
                    updateCarousel();
                    resetAutoplay();
                }
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') {
                goPrev();
                resetAutoplay();
            } else if (e.key === 'ArrowRight') {
                goNext();
                resetAutoplay();
            }
        });

        // Touch/swipe
        var touchStartX = 0;
        var touchStartY = 0;
        var isSwiping = false;

        track.addEventListener('touchstart', function (e) {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
            isSwiping = true;
        }, { passive: true });

        track.addEventListener('touchmove', function (e) {
            if (!isSwiping) return;
            var diffY = Math.abs(e.changedTouches[0].screenY - touchStartY);
            if (diffY > 30) {
                isSwiping = false;
            }
        }, { passive: true });

        track.addEventListener('touchend', function (e) {
            if (!isSwiping) return;
            var diff = touchStartX - e.changedTouches[0].screenX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    goNext();
                } else {
                    goPrev();
                }
                resetAutoplay();
            }
            isSwiping = false;
        }, { passive: true });

        // Init
        updateCarousel(false);
        startAutoplay();

        // Responsive resize
        var resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                updateCarousel(false);
            }, 150);
        });

        // Pause autoplay on hover
        track.parentElement.addEventListener('mouseenter', function () {
            clearInterval(autoplayInterval);
        });

        track.parentElement.addEventListener('mouseleave', function () {
            startAutoplay();
        });
    }

    // ===== FILTER TABS =====
    var filterTabs = document.querySelectorAll('.filter-tab');
    var campaignCards = document.querySelectorAll('.campaign-card');
    var noResults = document.getElementById('noResults');
    var searchInput = document.getElementById('searchInput');
    var activeFilter = 'all';

    function applyFilters() {
        var searchVal = searchInput ? searchInput.value.toLowerCase().trim() : '';
        var visibleCount = 0;

        campaignCards.forEach(function (card) {
            var matchesFilter = activeFilter === 'all' || card.dataset.status === activeFilter;
            var matchesSearch = searchVal === '' || card.dataset.title.indexOf(searchVal) !== -1;

            if (matchesFilter && matchesSearch) {
                card.classList.remove('hidden-by-filter');
                visibleCount++;
            } else {
                card.classList.add('hidden-by-filter');
            }
        });

        if (noResults) {
            noResults.classList.toggle('hidden', visibleCount > 0 || campaignCards.length === 0);
        }
    }

    filterTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            filterTabs.forEach(function (t) {
                t.classList.remove('active');
            });
            tab.classList.add('active');
            activeFilter = tab.dataset.filter;
            applyFilters();
        });
    });

    // Search
    var searchTimer;
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(applyFilters, 200);
        });
    }
})();