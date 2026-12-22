/* Zandrei Portfolio · effects.js
   Decorative motion layer. Everything is rAF-throttled, pauses when off-screen,
   skips pointer effects on touch devices and turns off for reduced motion. */
(function () {
    'use strict';

    var root = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

    try { sessionStorage.setItem('introSeen', '1'); } catch (e) { /* private mode */ }

    document.addEventListener('DOMContentLoaded', function () {
        var intro = $('#intro');
        if (intro) setTimeout(function () { intro.remove(); }, root.classList.contains('no-intro') ? 0 : 1300);

        splitTitles();
        indexItems();
        if (reduce) return;

        scrambleKickers();
        ripples();
        heroCanvas();
        heroParallax();
        if (finePointer) {
            cursorGlow();
            tiltCards();
            magnetic();
            portraitTilt();
        }
    });

    /* Split section titles into words that slide up one after another */
    function splitTitles() {
        $$('.section-title').forEach(function (title) {
            var i = 0;
            Array.prototype.slice.call(title.childNodes).forEach(function (node) {
                if (node.nodeType === 3) {
                    var frag = document.createDocumentFragment();
                    node.textContent.split(/(\s+)/).forEach(function (part) {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                        frag.appendChild(word(document.createTextNode(part), i++));
                    });
                    title.replaceChild(frag, node);
                } else if (node.nodeName !== 'BR') {
                    var w = word(null, i++);
                    title.replaceChild(w, node);
                    w.firstChild.appendChild(node);
                }
            });
            title.classList.add('split');
        });

        function word(content, i) {
            var outer = document.createElement('span');
            var inner = document.createElement('span');
            outer.className = 'w';
            inner.style.setProperty('--i', i);
            if (content) inner.appendChild(content);
            outer.appendChild(inner);
            return outer;
        }
    }

    /* Give list items an index so CSS can stagger them */
    function indexItems() {
        $$('.tags, .stack, .facts, .specs, .contact-list').forEach(function (list) {
            Array.prototype.slice.call(list.children).forEach(function (el, i) { el.style.setProperty('--i', i); });
        });
    }

    /* "Decode" effect on the small mono labels above each heading */
    function scrambleKickers() {
        var glyphs = '!<>-_/[]{}=+*^?#01';
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                io.unobserve(entry.target);
                run(entry.target);
            });
        }, { threshold: 1 });

        $$('.section-kicker').forEach(function (el) {
            el.setAttribute('aria-label', el.textContent);
            io.observe(el);
        });

        function run(el) {
            var text = el.getAttribute('aria-label');
            var frame = 0, total = text.length * 2 + 12;
            (function tick() {
                var out = '';
                for (var i = 0; i < text.length; i++) {
                    out += (frame > i * 2 + 8 || text[i] === ' ') ? text[i] : glyphs[(Math.random() * glyphs.length) | 0];
                }
                el.textContent = out;
                if (++frame <= total) requestAnimationFrame(tick);
                else el.textContent = text;
            })();
        }
    }

    /* Click ripple on buttons */
    function ripples() {
        document.addEventListener('pointerdown', function (e) {
            var btn = e.target.closest('.btn');
            if (!btn) return;
            var r = btn.getBoundingClientRect();
            var dot = document.createElement('span');
            dot.className = 'ripple';
            dot.style.left = (e.clientX - r.left) + 'px';
            dot.style.top = (e.clientY - r.top) + 'px';
            btn.appendChild(dot);
            dot.addEventListener('animationend', function () { dot.remove(); });
        });
    }

    /* Constellation of drifting points behind the hero; pauses when hidden */
    function heroCanvas() {
        var hero = $('#home');
        if (!hero || !window.HTMLCanvasElement) return;
        var canvas = document.createElement('canvas');
        canvas.className = 'hero-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        hero.insertBefore(canvas, hero.firstChild);

        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        var w = 0, h = 0, pts = [], running = false, visible = true;
        var mouse = { x: -1e4, y: -1e4 };
        var LINK = 130;

        function resize() {
            var nw = hero.clientWidth, nh = hero.clientHeight;
            var regen = nw !== w;
            w = nw; h = nh;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (!regen) return;
            var n = Math.round(Math.min(70, (w * h) / 20000));
            pts = [];
            for (var i = 0; i < n; i++) {
                pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.4 + .6 });
            }
        }

        function frame() {
            if (!running) return;
            var rgb = root.getAttribute('data-theme') === 'light' ? '96,84,220' : '165,155,255';
            ctx.clearRect(0, 0, w, h);
            ctx.lineWidth = 1;
            for (var i = 0; i < pts.length; i++) {
                var p = pts[i];
                p.x += p.vx; p.y += p.vy;
                if (p.x < 0 || p.x > w) p.vx *= -1;
                if (p.y < 0 || p.y > h) p.vy *= -1;
                var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
                if (md < 22500) { var f = (1 - Math.sqrt(md) / 150) * 1.2; p.x += mx / 150 * f; p.y += my / 150 * f; }

                ctx.fillStyle = 'rgba(' + rgb + ',.75)';
                ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();

                for (var j = i + 1; j < pts.length; j++) {
                    var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
                    if (d2 < LINK * LINK) {
                        ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.2 * (1 - Math.sqrt(d2) / LINK)).toFixed(3) + ')';
                        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(frame);
        }

        function update() {
            var go = visible && !document.hidden && !root.classList.contains('modal-open');
            if (go && !running) { running = true; requestAnimationFrame(frame); }
            else if (!go) running = false;
        }

        resize();
        var t;
        var later = function () { clearTimeout(t); t = setTimeout(resize, 150); };
        if (window.ResizeObserver) new ResizeObserver(later).observe(hero);
        else window.addEventListener('resize', later, { passive: true });
        new IntersectionObserver(function (e) {
            visible = e[0].isIntersecting;
            root.classList.toggle('hero-off', !visible); // pauses the hero's CSS loops too
            update();
        }).observe(hero);
        document.addEventListener('visibilitychange', update);
        document.addEventListener('modalchange', update);
        hero.addEventListener('pointermove', function (e) {
            var r = hero.getBoundingClientRect();
            mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        }, { passive: true });
        hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -1e4; });
        update();
    }

    /* Hero content drifts at different speeds while scrolling away */
    function heroParallax() {
        var visual = $('.hero-visual'), copy = $('.hero-copy');
        if (!visual || !copy) return;
        var ticking = false;
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(function () {
                var y = window.scrollY;
                // stacked layout (phones, tablets): the photo would slide over the text below it
                var stacked = visual.offsetTop + visual.offsetHeight <= copy.offsetTop;
                if (stacked) visual.style.translate = copy.style.translate = '';
                else if (y < window.innerHeight * 1.2) {
                    visual.style.translate = '0 ' + (y * 0.08).toFixed(1) + 'px';
                    copy.style.translate = '0 ' + (y * 0.03).toFixed(1) + 'px';
                }
                ticking = false;
            });
        }, { passive: true });
    }

    /* Soft light that trails the cursor */
    function cursorGlow() {
        var glow = document.createElement('div');
        glow.className = 'cursor-glow';
        glow.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(glow, $('#main'));
        var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = null;

        function loop() {
            x += (tx - x) * 0.14; y += (ty - y) * 0.14;
            glow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
            raf = (Math.abs(tx - x) > .4 || Math.abs(ty - y) > .4) ? requestAnimationFrame(loop) : null;
        }
        window.addEventListener('pointermove', function (e) {
            tx = e.clientX; ty = e.clientY;
            glow.classList.add('is-on');
            if (!raf) raf = requestAnimationFrame(loop);
        }, { passive: true });
        document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) glow.classList.remove('is-on'); });
    }

    /* 3D tilt with a light glare that follows the pointer */
    function tiltCards() {
        $$('.project, .cert, .demo').forEach(function (el) {
            el.classList.add('tilt', 'spotlight');
            var raf = null, rx = 0, ry = 0;
            el.addEventListener('pointerenter', function () {
                el.style.setProperty('--d', 0);
                el.classList.add('is-tilting');
            });
            el.addEventListener('pointermove', function (e) {
                var r = el.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width - 0.5;
                var py = (e.clientY - r.top) / r.height - 0.5;
                var max = el.classList.contains('is-featured') ? 4 : 8;
                rx = -py * max; ry = px * max;
                el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                el.style.setProperty('--my', (e.clientY - r.top) + 'px');
                if (!raf) raf = requestAnimationFrame(function () {
                    el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
                    el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
                    raf = null;
                });
            });
            el.addEventListener('pointerleave', function () {
                el.classList.remove('is-tilting');
                el.style.setProperty('--rx', '0deg');
                el.style.setProperty('--ry', '0deg');
            });
        });
    }

    /* Buttons lean toward the cursor */
    function magnetic() {
        $$('.btn, .nav-actions .icon-btn, .nav .brand, .footer .icon-btn').forEach(function (el) {
            el.classList.add('magnetic');
            el.addEventListener('pointermove', function (e) {
                var r = el.getBoundingClientRect();
                var x = (e.clientX - r.left - r.width / 2) * 0.25;
                var y = (e.clientY - r.top - r.height / 2) * 0.35;
                el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
            });
            el.addEventListener('pointerleave', function () { el.style.translate = ''; });
        });
    }

    /* Portrait gently turns toward the cursor */
    function portraitTilt() {
        var hero = $('#home'), portrait = $('.portrait');
        if (!hero || !portrait) return;
        hero.addEventListener('pointermove', function (e) {
            var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
            portrait.style.setProperty('--prx', (-y * 10).toFixed(2) + 'deg');
            portrait.style.setProperty('--pry', (x * 14).toFixed(2) + 'deg');
        }, { passive: true });
        hero.addEventListener('pointerleave', function () {
            portrait.style.setProperty('--prx', '0deg');
            portrait.style.setProperty('--pry', '0deg');
        });
    }
})();
