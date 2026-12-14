/* Curated lead, mixed work below. Expertise never determines case order. */
(() => {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const overrides = {
        greenpeace: { thumbnail: 'assets/cases/greenpeace/pfas/poster.webp', video_preview: 'assets/cases/greenpeace/pfas/preview.mp4?v=2' },
        sas: { thumbnail: 'assets/cases/sas/animation-04.webp' },
    };
    function card(project) {
        const item = { ...project, ...overrides[project.slug] };
        const href = item.href || `case.html?slug=${encodeURIComponent(item.slug)}`;
        return `<a class="home-case js-fade" href="${escape(href)}" data-slug="${escape(item.slug)}">
            <div class="home-case__media" style="--case-color:${escape(item.accent_color || '#d6d2ca')}">
                <img src="${escape(item.thumbnail)}" alt="${escape(item.title)}" loading="lazy" width="1200" height="750">
                ${item.video_preview ? `<video data-lazy-autoplay muted loop playsinline preload="none" poster="${escape(item.thumbnail)}" aria-hidden="true"><source data-src="${escape(item.video_preview)}" type="video/mp4"></video>` : ''}
            </div>
            <span class="home-case__caption"><strong>${escape(item.client || item.title)}</strong>${item.summary ? ` — ${escape(item.summary)}` : ''}</span>
        </a>`;
    }
    document.addEventListener('DOMContentLoaded', async () => {
        const projects = await loadCases();
        const leadSlugs = HOME_CASE_ORDER.slice(0, 4);
        const lead = leadSlugs.map(slug => projects.find(item => item.slug === slug)).filter(Boolean);
        document.querySelector('#home-selected-grid').innerHTML = lead.map(card).join('');
        document.querySelectorAll('.home-case video').forEach(video => {
            video.addEventListener('playing', () => video.classList.add('is-playing'));
        });
        initLazyAutoplayVideos();
        // Wat we doen: ga je over een regel, dan waaiert het werk uit op vaste plekken.
        // Elk kaartje ligt altijd op dezelfde plek, zodat je er naartoe kunt en erop kunt klikken.
        const TILTS = [-6, 4, -3, 7, -5, 3, -7, 5, -2, 6, -4, 2];
        const LIFTS = [-10, 12, -4, 8, -14, 6, -6, 14, -2, 10, -8, 4];
        document.querySelectorAll('.exp-row').forEach(row => {
            const items = JSON.parse(row.dataset.previews || '[]');
            const fan = row.querySelector('.exp-trail');
            if (!items.length || !fan || !window.matchMedia('(hover: hover)').matches) return;
            let cards = null, closing = 0;
            const build = () => {
                cards = items.map(([src, label, type, href], i) => {
                    // Alleen om te kijken: de kaartjes zijn geen links.
                    const card = document.createElement('span');
                    card.className = 'exp-trail__item';
                    card.style.setProperty('--tilt', `${TILTS[i % TILTS.length]}deg`);
                    card.style.zIndex = String(i + 1);
                    const media = document.createElement(type === 'video' ? 'video' : 'img');
                    if (type === 'video') { media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto'; media.poster = src.replace(/\?.*$/, '').replace(/\.(mp4|webm)$/, '.webp'); }
                    else media.alt = '';
                    media.src = src;
                    card.setAttribute('aria-label', label);
                    card.append(media);
                    fan.append(card);
                    return card;
                });
            };
            // Smalle kolom (testhomepage): alle kaartjes op één stapel links naast de tekst;
            // opzij bewegen over de regel bladert door de projecten.
            const stacked = !!row.closest('.pgh-split');
            const place = () => {
                if (stacked) {
                    const w = cards[0].offsetWidth, mid = row.offsetHeight / 2;
                    cards.forEach((card, i) => {
                        card._x = (i + 0.5) / cards.length * row.offsetWidth;
                        card.style.left = `${-w * 0.5 - 40 + (i % 3 - 1) * 10}px`;
                        card.style.top = `${mid + LIFTS[i % LIFTS.length] * 0.6}px`;
                    });
                    return;
                }
                const text = row.querySelector('.exp-row__text');
                const title = row.querySelector('.exp-row__title');
                const w = cards[0].offsetWidth;
                const from = title.offsetLeft + w * 0.5;
                const to = Math.max(from, (text ? text.offsetLeft : row.offsetWidth) - w * 0.5 - 24);
                const mid = row.offsetHeight / 2;
                cards.forEach((card, i) => {
                    const x = cards.length > 1 ? from + (to - from) * i / (cards.length - 1) : from;
                    card._x = x;
                    card.style.left = `${x}px`;
                    card.style.top = `${mid + LIFTS[i % LIFTS.length]}px`;
                    card.style.setProperty('--d', `${i * 40}ms`);
                });
            };
            // Er ligt steeds één kaartje: het dichtst bij de muis. Beweeg je opzij, dan komt het volgende
            // op zijn eigen vaste plek; de vorige blijven even liggen en vervagen dan.
            let active = null;
            const timers = new Map();
            const show = card => {
                clearTimeout(timers.get(card));
                if (active === card) return;
                if (active) {
                    const prev = active;
                    prev.classList.remove('is-active');
                    timers.set(prev, setTimeout(() => prev.classList.remove('is-on'), 900));
                }
                active = card;
                card.classList.add('is-on', 'is-active');
                card.querySelector('video')?.play().catch(() => {});
            };
            let lastX = null, lastY = null, travel = 0;
            const flip = (px, py) => {
                if (lastX === null) { lastX = px; lastY = py; if (!active) show(cards[0]); return; }
                const dx = px - lastX, dy = py - lastY;
                lastX = px; lastY = py;
                travel += Math.abs(dx) > Math.abs(dy) ? dx : dy;
                const STEP = 38;
                while (Math.abs(travel) >= STEP) {
                    const i = cards.indexOf(active);
                    const next = (i + (travel > 0 ? 1 : -1) + cards.length) % cards.length;
                    travel -= Math.sign(travel) * STEP;
                    show(cards[next]);
                }
            };
            if (stacked) {
                let lastScroll = window.scrollY;
                window.addEventListener('scroll', () => {
                    const d = window.scrollY - lastScroll; lastScroll = window.scrollY;
                    if (!cards || !active || !row.matches(':hover')) return;
                    travel += d;
                    flip(lastX ?? 0, lastY ?? 0);
                }, { passive: true });
            }
            const nearest = x => cards.reduce((best, card) => Math.abs(card._x - x) < Math.abs(best._x - x) ? card : best);
            row.addEventListener('pointerenter', () => {
                clearTimeout(closing);
                if (!cards) build();
                place();
            });
            row.addEventListener('pointermove', event => {
                if (!cards) return;
                const r = row.getBoundingClientRect();
                const x = event.clientX - r.left;
                if (stacked) {
                    // Testhomepage: elke beweging bladert, opzij én op en neer (ook scrollen over de regel).
                    flip(event.clientX, event.clientY);
                } else show(nearest(x));
                // Testhomepage: de stapel beweegt licht mee met de muis.
                if (stacked) fan.style.translate = `${((x / r.width) - 0.5) * 70}px ${((event.clientY - r.top) / r.height - 0.5) * 34}px`;
            });
            row.addEventListener('pointerleave', () => {
                if (!cards) return;
                cards.filter(card => card.classList.contains('is-on')).forEach((card, i) => {
                    clearTimeout(timers.get(card));
                    card.classList.remove('is-active');
                    timers.set(card, setTimeout(() => card.classList.remove('is-on'), 80 + i * 90));
                });
                active = null;
                lastX = lastY = null; travel = 0;
                if (stacked) fan.style.translate = '';
                closing = setTimeout(() => cards.forEach(card => card.querySelector('video')?.pause()), 1600);
            });
            window.addEventListener('resize', () => { if (cards) place(); }, { passive: true });
        });
        initScrollFade();
        initTileMagnet();
    });
})();

/* Hero: van ... tot ... wisselt als een carrousel */
(function () {
    const rots = document.querySelectorAll('.hero-rot');
    if (!rots.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sets = [...rots].map(el => {
        const words = el.dataset.words.split('|');
        el.textContent = '';
        const w = document.createElement('span');
        w.className = 'hero-rot__w';
        w.textContent = words[0];
        el.appendChild(w);
        return { el, words, cur: w };
    });
    let i = 0;
    function step(set) {
        const el = set.el;
        const next = document.createElement('span');
        next.className = 'hero-rot__w is-next';
        next.textContent = set.words[i % set.words.length];
        el.appendChild(next);
        el.style.width = el.getBoundingClientRect().width + 'px';
        const target = next.getBoundingClientRect().width;
        const old = set.cur;
        set.cur = next;
        requestAnimationFrame(() => requestAnimationFrame(() => {
            el.style.width = target + 'px';
            old.classList.add('is-out');
            next.classList.add('is-in');
        }));
        setTimeout(() => {
            old.remove();
            next.classList.remove('is-next', 'is-in');
            el.style.width = '';
        }, 700);
    }
    setInterval(() => {
        if (document.hidden) return;
        i++;
        sets.forEach((set, k) => setTimeout(() => step(set), k * 180));
    }, 2800);
})();
