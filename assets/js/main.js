/* Zandrei Portfolio · main.js (no dependencies) */
(function () {
    'use strict';

    var root = document.documentElement;
    root.classList.add('js');

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Extra wait while the first-visit intro plays (see effects.css)
    var introDelay = root.classList.contains('no-intro') ? 0 : 550; // keep in step with --intro in effects.css
    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

    document.addEventListener('DOMContentLoaded', function () {
        var year = $('#year');
        if (year) year.textContent = new Date().getFullYear();

        var total = $('#certTotal');
        if (total) total.textContent = $$('.cert').length;
        var projTotal = $('#projectTotal');
        if (projTotal) projTotal.textContent = $$('.project').length;
        var demoTotal = $('#demoTotal');
        if (demoTotal) demoTotal.textContent = $$('.demo').length;

        // Keep every filter's count in step with the items on the page
        $$('.filters[data-filter-for]').forEach(function (bar) {
            var grid = document.getElementById(bar.getAttribute('data-filter-for'));
            if (!grid) return;
            $$('.filter', bar).forEach(function (btn) {
                var badge = $('.count', btn), cat = btn.getAttribute('data-filter');
                if (!badge) return;
                badge.textContent = cat === 'all' ? grid.children.length : $$('[data-cat="' + cat + '"]', grid).length;
            });
        });

        initTheme();
        initNav();
        initScrollEffects();
        initReveal();
        initCounters();
        initTyping();
        initFilters();
        initSpotlight();
        initViewer();
        initPlayer();
        initCopyEmail();
    });

    /* ---------- Theme ---------- */
    function initTheme() {
        var btn = $('#themeToggle');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            var meta = $('meta[name="theme-color"]');
            if (meta) meta.setAttribute('content', next === 'light' ? '#f7f7fb' : '#09090f');
        });
    }

    /* ---------- Navigation ---------- */
    function initNav() {
        var btn = $('#menuBtn');
        var links = $('#navLinks');
        if (!btn || !links) return;

        function setOpen(open) {
            links.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
            btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        }
        btn.addEventListener('click', function () { setOpen(!links.classList.contains('is-open')); });
        $$('.nav-link', links).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

        // Highlight the link for the section currently in view
        var navLinks = $$('.nav-link');
        var sections = navLinks
            .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
            .filter(Boolean);
        // Watch the hero too, so no link stays highlighted when scrolling back to the top
        var hero = document.getElementById('home');
        if (hero) sections.push(hero);
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                navLinks.forEach(function (a) {
                    a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id);
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(function (s) { io.observe(s); });
    }

    /* ---------- Scroll: nav background + progress bar (one rAF-throttled listener) ---------- */
    function initScrollEffects() {
        var nav = $('#nav');
        var bar = $('#scrollProgress');
        var ticking = false;

        function update() {
            var y = window.scrollY;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            nav.classList.toggle('is-scrolled', y > 20);
            bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
            ticking = false;
        }
        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true });
        update();
    }

    /* ---------- Reveal on scroll ---------- */
    function initReveal() {
        var items = $$('.reveal');
        if (reduceMotion || !('IntersectionObserver' in window)) {
            items.forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                io.unobserve(entry.target);
            });
        }, { threshold: 0, rootMargin: '0px 0px 60px 0px' });

        // Stagger cards that sit in the same grid row
        $$('.project-grid, .cert-grid').forEach(function (grid) {
            $$('.reveal', grid).forEach(function (el, i) { el.style.setProperty('--d', i % 4); });
        });
        items.forEach(function (el) { io.observe(el); });
    }

    /* ---------- Animated counters ---------- */
    function initCounters() {
        var counters = $$('.counter');
        counters.forEach(function (el) {
            var from = el.getAttribute('data-count-from');
            if (from === 'projects') el.dataset.target = $$('.project').length;
            else if (from === 'certificates') el.dataset.target = $$('.cert').length;
            el.textContent = reduceMotion ? el.dataset.target : '0';
        });
        if (reduceMotion) return;

        setTimeout(function () {
            counters.forEach(function (el) {
                var target = parseInt(el.dataset.target, 10) || 0;
                var start = performance.now();
                var dur = 1000;
                (function tick(now) {
                    var t = Math.min((now - start) / dur, 1);
                    var eased = 1 - Math.pow(1 - t, 3);
                    el.textContent = Math.round(target * eased);
                    if (t < 1) requestAnimationFrame(tick);
                })(start);
            });
        }, 250 + introDelay);
    }

    /* ---------- Typing effect ---------- */
    function initTyping() {
        var el = $('#typed');
        if (!el || reduceMotion) return;
        var words = ['web applications', 'embedded systems', 'IoT devices', 'desktop software', 'clean code'];
        var w = 0, c = words[0].length, deleting = true;

        function step() {
            var word = words[w];
            c += deleting ? -1 : 1;
            el.textContent = word.slice(0, c);
            var delay = deleting ? 38 : 80;
            if (!deleting && c === word.length) { deleting = true; delay = 2200; }
            else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
            setTimeout(step, delay);
        }
        setTimeout(step, 2800 + introDelay);
    }

    /* ---------- Filters (projects + certificates) ---------- */
    function initFilters() {
        $$('.filters').forEach(function (group) {
            var grid = document.getElementById(group.getAttribute('data-filter-for'));
            if (!grid) return;
            var items = Array.prototype.slice.call(grid.children);
            var buttons = $$('.filter', group);
            // The featured card shows a square cover beside its text on wider screens.
            // On phones (and when filtered) it is a normal stacked card, so it uses the wide one.
            var current = 'all';
            var phone = window.matchMedia('(max-width: 640px)');
            function pickCovers() {
                var square = current === 'all' && !phone.matches;
                $$('img[data-wide]', grid).forEach(function (img) {
                    var want = img.getAttribute(square ? 'data-square' : 'data-wide');
                    if (img.getAttribute('src') !== want) img.src = want;
                });
            }
            pickCovers();
            if (phone.addEventListener) phone.addEventListener('change', pickCovers);

            // On phones the bar scrolls sideways: fade the edge that has more buttons behind it
            function edges() {
                var max = group.scrollWidth - group.clientWidth;
                group.classList.toggle('more-left', max > 1 && group.scrollLeft > 1);
                group.classList.toggle('more-right', max > 1 && group.scrollLeft < max - 1);
            }
            group.addEventListener('scroll', edges, { passive: true });
            window.addEventListener('resize', edges);
            edges();
            buttons.forEach(function (b) {
                var f = b.getAttribute('data-filter');
                var n = items.filter(function (i) { return f === 'all' || i.getAttribute('data-cat') === f; }).length;
                var c = $('.count', b);
                if (c) c.textContent = n;
            });

            // Sliding highlight behind the active button. It moves with `translate`
            // (GPU) and only one absolutely-positioned element is resized, so nothing
            // else on the page has to re-layout.
            var pill = document.createElement('span');
            pill.className = 'filter-pill';
            pill.setAttribute('aria-hidden', 'true');
            group.insertBefore(pill, group.firstChild);
            group.classList.add('has-pill');
            buttons.forEach(function (b, i) { b.style.setProperty('--i', i); });

            function movePill(btn, animate) {
                if (!animate) pill.classList.add('no-anim');
                pill.style.width = btn.offsetWidth + 'px';
                pill.style.height = btn.offsetHeight + 'px';
                pill.style.translate = btn.offsetLeft + 'px ' + btn.offsetTop + 'px';
                if (!animate) { void pill.offsetWidth; pill.classList.remove('no-anim'); return; }
                pill.classList.remove('is-moving');
                void pill.offsetWidth; // restart the shine
                pill.classList.add('is-moving');
            }
            function activeBtn() { return $('.filter.is-active', group) || buttons[0]; }
            movePill(activeBtn(), false);
            // keep it in place when fonts load or the bar changes size
            if (window.ResizeObserver) new ResizeObserver(function () { movePill(activeBtn(), false); }).observe(group);

            // Buttons glide in the first time the bar scrolls into view
            var seen = new IntersectionObserver(function (entries) {
                if (!entries[0].isIntersecting) return;
                group.classList.add('is-in');
                seen.disconnect();
            }, { threshold: 0.4 });
            seen.observe(group);

            buttons.forEach(function (btn) {
                btn.addEventListener('click', function () {
                    var f = btn.getAttribute('data-filter');
                    movePill(btn, true);
                    if (group.scrollWidth > group.clientWidth) {
                        // phones: the bar scrolls sideways, so bring the chosen button into view
                        group.scrollTo({ left: btn.offsetLeft - (group.clientWidth - btn.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
                    }
                    grid.classList.toggle('is-filtered', f !== 'all');
                    current = f;
                    pickCovers();
                    buttons.forEach(function (b) {
                        var on = b === btn;
                        b.classList.toggle('is-active', on);
                        b.setAttribute('aria-pressed', String(on));
                    });
                    items.forEach(function (item) {
                        var show = f === 'all' || item.getAttribute('data-cat') === f;
                        item.classList.toggle('is-hidden', !show);
                        item.classList.remove('is-filtering');
                        if (show) {
                            item.classList.add('is-visible');
                            void item.offsetWidth; // restart animation
                            item.classList.add('is-filtering');
                        }
                    });
                });
            });
        });
    }

    /* ---------- Pointer spotlight on cards ---------- */
    function initSpotlight() {
        if (!window.matchMedia('(hover: hover)').matches) return;
        $$('.spotlight').forEach(function (card) {
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            });
        });
    }

    /* ---------- Modal helpers ---------- */
    var lastFocus = null;
    var FADE_MS = reduceMotion ? 0 : 320; // keep in step with .modal transition in main.css

    // Lock page scroll and tell effects.js to pause background animations.
    // html has scrollbar-gutter: stable, so hiding the scrollbar no longer shifts the page.
    function setPageLocked(on) {
        root.classList.toggle('modal-open', on);
        document.dispatchEvent(new CustomEvent('modalchange', { detail: on }));
    }
    function openModal(modal) {
        clearTimeout(modal._closeTimer);
        lastFocus = document.activeElement;
        modal.hidden = false;
        void modal.offsetWidth; // commit the starting state so the fade-in always plays
        modal.classList.add('is-open');
        setPageLocked(true);
        var close = $('.modal-close', modal);
        if (close) close.focus({ preventScroll: true });
    }
    function closeModal(modal, after) {
        if (!modal.classList.contains('is-open')) return;
        modal.classList.remove('is-open');
        clearTimeout(modal._closeTimer);
        modal._closeTimer = setTimeout(function () {
            modal.hidden = true;
            // only unlock if no other viewer was opened in the meantime
            if (!$('.modal.is-open')) setPageLocked(false);
            if (after) after();
        }, FADE_MS);
        if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function bindClose(modal, onClose) {
        $$('[data-close]', modal).forEach(function (el) { el.addEventListener('click', onClose); });
        modal.addEventListener('keydown', function (e) {
            if (e.key === 'Tab') trapFocus(modal, e);
        });
        // on the document, so Esc still works after clicking a non-focusable part like the image
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !modal.hidden && modal.classList.contains('is-open')) onClose();
        });
    }
    function trapFocus(modal, e) {
        var f = $$('button, video, [href]', modal).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }

    /* ---------- Image viewer for projects + certificates ---------- */
    function initViewer() {
        var modal = $('#viewer');
        var img = $('#viewerImg');
        var stage = $('#viewerStage');
        var sheet = $('#viewerSheet');
        var frame = $('#viewerFrame');
        var frameLabel = $('#viewerLabel');
        var text = $('#viewerText');
        var count = $('#viewerCount');
        var openFull = $('#viewerOpen');
        var zoom = $('#viewerZoom');
        var zoomImg = $('#zoomImg');
        var currentFull = '';
        var strip = $('#viewerStrip');
        if (!modal) return;
        var list = [], index = 0, token = 0, natural = null, kind = 'paper';
        var SWAP_MS = reduceMotion ? 0 : 140; // keep in step with the fade-out in main.css

        var CAT_NAMES = { web: 'Web App', software: 'Software', hardware: 'Hardware & IoT' };
        // padding the frame adds around the image, per side (keep in step with main.css)
        function framePad() {
            var small = window.innerWidth <= 880;
            if (kind === 'paper') return small ? 8 + 6 + 6 : 16 + 12 + 12;
            if (kind === 'photo') return small ? 6 : 10;
            return 0;
        }
        function barHeight() { return kind === 'browser' || kind === 'app' ? (window.innerWidth <= 880 ? 30 : 38) : 0; }

        // Size the image to fit the stage exactly so the frame hugs it
        function fit() {
            if (!natural) return;
            var cs = getComputedStyle(stage);
            var w = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - framePad() * 2 - 2;
            var h = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - framePad() * 2 - barHeight() - 2;
            var scale = Math.min(w / natural.w, h / natural.h, 1.6);
            img.style.width = Math.max(1, Math.floor(natural.w * scale)) + 'px';
            img.style.height = Math.max(1, Math.floor(natural.h * scale)) + 'px';
        }
        if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);

        function visible(sel) {
            return $$(sel).filter(function (el) { return !el.classList.contains('is-hidden'); });
        }
        function el(tag, cls, txt) {
            var n = document.createElement(tag);
            if (cls) n.className = cls;
            if (txt != null) n.textContent = txt;
            return n;
        }
        function details(item) {
            var isProject = item.classList.contains('project');
            var cat = item.getAttribute('data-cat');
            var frag = document.createDocumentFragment();
            var labelEl = $('.cert-label', item);
            frag.appendChild(el('span', 'v-chip', isProject ? CAT_NAMES[cat] : (labelEl ? labelEl.textContent : cat)));
            if (!isProject) frag.appendChild(el('span', 'v-kind', 'Certificate of ' + (labelEl ? labelEl.textContent : '')));
            var h = el('h2', 'v-title', isProject ? $('.project-title', item).textContent : item.getAttribute('data-title'));
            h.id = 'viewerTitle';
            frag.appendChild(h);
            var rule = el('span', 'v-rule'); rule.appendChild(el('i')); rule.appendChild(el('i'));
            frag.appendChild(rule);
            if (isProject) {
                frag.appendChild(el('p', 'v-desc', $('.project-desc', item).textContent));
                var tags = el('ul', 'v-tags');
                $$('.stack li', item).forEach(function (li) { tags.appendChild(el('li', null, li.textContent)); });
                frag.appendChild(tags);
            }
            return frag;
        }
        function buildStrip() {
            strip.innerHTML = '';
            list.forEach(function (item, i) {
                var b = el('button', item.classList.contains('cert') ? 'is-cert' : '');
                b.setAttribute('data-cat', item.getAttribute('data-cat'));
                var thumb = $('img', item);
                var t = el('img');
                // the featured card may show a square crop; the strip always uses the wide thumbnail
                t.src = thumb.getAttribute('data-wide') || thumb.currentSrc || thumb.src;
                t.alt = '';
                t.loading = 'lazy';
                b.appendChild(t);
                var name = $('.project-title', item);
                b.setAttribute('aria-label', 'Show ' + (name ? name.textContent : item.getAttribute('data-title')));
                b.addEventListener('click', function () { show(i); });
                strip.appendChild(b);
            });
        }
        function show(i, instant) {
            index = (i + list.length) % list.length;
            var item = list[index];
            var thumb = $('img', item);
            var src = item.getAttribute('data-full');
            var mine = ++token;
            var isProject = item.classList.contains('project');

            // colours + frame style for this item
            sheet.setAttribute('data-cat', item.getAttribute('data-cat'));
            var nextKind = isProject ? (item.getAttribute('data-frame') || 'photo') : 'paper';

            // text panel
            text.innerHTML = '';
            text.appendChild(details(item));
            text.classList.remove('is-swap'); void text.offsetWidth; text.classList.add('is-swap');
            var pad = function (n) { return (n < 10 ? '0' : '') + n; };
            count.innerHTML = '<b>' + pad(index + 1) + '</b> / ' + pad(list.length);
            currentFull = src;
            $$('button', strip).forEach(function (b, n) { b.classList.toggle('is-active', n === index); });
            var active = strip.children[index];
            // keep the active thumbnail in view (grid on desktop, single row on phones)
            if (active) {
                var sl = strip.scrollLeft, st = strip.scrollTop;
                var outX = active.offsetLeft < sl || active.offsetLeft + active.offsetWidth > sl + strip.clientWidth;
                var outY = active.offsetTop < st || active.offsetTop + active.offsetHeight > st + strip.clientHeight;
                if (outX || outY) strip.scrollTo({
                    left: outX ? active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2 : sl,
                    top: outY ? active.offsetTop - (strip.clientHeight - active.offsetHeight) / 2 : st,
                    behavior: reduceMotion ? 'auto' : 'smooth'
                });
            }

            // Decode the full image off-screen first, then swap it in, so it never
            // pops in half-drawn or at the wrong size.
            stage.classList.add('is-loading');
            var pre = new Image();
            pre.src = src;
            var ready = pre.decode ? pre.decode() : new Promise(function (res) { pre.onload = pre.onerror = res; });
            // Wait for the quick fade-out too, even when the image is already cached, so the
            // frame never visibly snaps from one image's size to the next
            var faded = new Promise(function (res) { setTimeout(res, instant ? 0 : SWAP_MS); });
            Promise.all([ready.catch(function () {}), faded]).then(function () {
                if (mine !== token) return; // user already moved to another image
                kind = nextKind;
                frame.className = 'vframe vframe--' + kind;
                frameLabel.textContent = item.getAttribute('data-label') || '';
                natural = { w: pre.naturalWidth || 1600, h: pre.naturalHeight || 1000 };
                fit();
                img.src = src;
                img.alt = thumb ? thumb.alt : '';
                stage.classList.remove('is-loading');
            });
            // Preload neighbours so next/prev feel instant
            [index + 1, index - 1].forEach(function (n) {
                var nb = list[(n + list.length) % list.length];
                if (nb) (new Image()).src = nb.getAttribute('data-full');
            });
        }
        // ---- Full-size view: shown on top of the viewer, never leaves the page ----
        function zoomOpen() {
            if (!currentFull) return;
            zoomImg.src = currentFull;
            zoomImg.alt = img.alt;
            zoom.classList.remove('is-zoomed');
            zoom.hidden = false;
            void zoom.offsetWidth;
            zoom.classList.add('is-open');
            $('#zoomClose').focus({ preventScroll: true });
        }
        function zoomClose() {
            if (zoom.hidden) return;
            zoom.classList.remove('is-open');
            setTimeout(function () { zoom.hidden = true; zoomImg.removeAttribute('src'); }, reduceMotion ? 0 : 300);
            openFull.focus({ preventScroll: true });
        }
        openFull.addEventListener('click', zoomOpen);
        $('#zoomClose').addEventListener('click', zoomClose);
        zoom.addEventListener('click', function (e) { if (e.target === zoom) zoomClose(); });
        // click the image to switch between "fit to screen" and actual size, keeping the clicked spot in view
        zoomImg.addEventListener('click', function (e) {
            var r = zoomImg.getBoundingClientRect();
            var fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
            var on = zoom.classList.toggle('is-zoomed');
            zoom.focus({ preventScroll: true });
            if (on) {
                var nr = zoomImg.getBoundingClientRect();
                zoom.scrollLeft = fx * nr.width + 24 - e.clientX;
                zoom.scrollTop = fy * nr.height + 24 - e.clientY;
            }
        });
        // while the full-size view is open, Esc and the arrow keys belong to it
        document.addEventListener('keydown', function (e) {
            if (zoom.hidden) return;
            if (e.key === 'Escape') { e.stopPropagation(); zoomClose(); }
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.stopPropagation();
        }, true);

        // The details text differs in length per item. Reserve room for the tallest one in
        // this list so the thumbnail grid below never jumps when switching items.
        var measured = '';
        function lockTextHeight() {
            var key = text.clientWidth + ':' + list.length + ':' + (list[0] && list[0].className);
            if (!text.clientWidth || key === measured) return;
            measured = key;
            var probe = text.cloneNode(false);
            probe.removeAttribute('id');
            probe.removeAttribute('aria-live');
            probe.className = 'viewer-text';
            probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;min-height:0;width:' + text.clientWidth + 'px';
            text.parentNode.appendChild(probe);
            var tallest = 0;
            list.forEach(function (item) {
                probe.innerHTML = '';
                probe.appendChild(details(item));
                probe.firstChild && probe.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
                tallest = Math.max(tallest, probe.offsetHeight);
            });
            probe.remove();
            text.style.minHeight = tallest + 'px';
        }
        if (window.ResizeObserver) new ResizeObserver(function () {
            if (!modal.hidden) lockTextHeight();
        }).observe(text);

        function open(item, sel) {
            list = visible(sel);
            buildStrip();
            openModal(modal);
            measured = '';
            lockTextHeight();
            show(list.indexOf(item), true); // first image: no fade-out to wait for
        }

        $$('.project').forEach(function (el) {
            el.addEventListener('click', function () { open(el, '.project'); });
            el.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el, '.project'); }
            });
            el.setAttribute('role', 'button');
            el.setAttribute('aria-label', 'View ' + $('.project-title', el).textContent);
        });
        $$('.cert').forEach(function (el) {
            el.addEventListener('click', function () { open(el, '.cert'); });
        });
        $$('[data-step]', modal).forEach(function (b) {
            b.addEventListener('click', function () { show(index + parseInt(b.getAttribute('data-step'), 10)); });
        });
        document.addEventListener('keydown', function (e) {
            if (modal.hidden) return;
            if (e.key === 'ArrowRight') show(index + 1);
            if (e.key === 'ArrowLeft') show(index - 1);
        });

        // Swipe on touch devices
        var x0 = null;
        modal.addEventListener('touchstart', function (e) {
            // the thumbnail strip scrolls sideways on its own
            x0 = strip.contains(e.target) || !zoom.hidden ? null : e.touches[0].clientX;
        }, { passive: true });
        modal.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
            x0 = null;
        });

        bindClose(modal, function () {
            token++;
            zoom.hidden = true; zoom.classList.remove('is-open'); zoomImg.removeAttribute('src');
            closeModal(modal, function () { img.removeAttribute('src'); natural = null; });
        });
    }

    /* ---------- Video player ---------- */
    function initPlayer() {
        var modal = $('#player');
        var video = $('#playerVideo');
        var title = $('#playerTitle');
        var frame = $('.player-frame', modal);
        if (!modal) return;

        video.addEventListener('loadeddata', function () { frame.classList.remove('is-loading'); });
        $$('.demo').forEach(function (btn) {
            btn.addEventListener('click', function () {
                frame.classList.add('is-loading');
                video.src = encodeURI(btn.getAttribute('data-video'));
                title.textContent = btn.getAttribute('data-title');
                openModal(modal);
                var p = video.play();
                if (p && p.catch) p.catch(function () {});
            });
        });
        bindClose(modal, function () {
            video.pause();
            closeModal(modal, function () { video.removeAttribute('src'); video.load(); });
        });
    }

    /* ---------- Copy email ---------- */
    function initCopyEmail() {
        var btn = $('#copyEmail');
        var toast = $('#toast');
        if (!btn) return;
        var timer;
        btn.addEventListener('click', function () {
            var email = btn.getAttribute('data-email');
            var done = function () {
                toast.textContent = 'Email copied to clipboard';
                toast.classList.add('is-shown');
                clearTimeout(timer);
                timer = setTimeout(function () { toast.classList.remove('is-shown'); }, 2200);
            };
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(email).then(done, function () { window.location.href = 'mailto:' + email; });
            } else {
                window.location.href = 'mailto:' + email;
            }
        });
    }
})();
