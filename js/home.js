/* Curated lead, mixed work below. Expertise never determines case order. */
(() => {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const overrides = {
        greenpeace: { thumbnail: 'assets/cases/greenpeace/pfas/poster.webp', video_preview: 'assets/cases/greenpeace/pfas/preview.mp4?v=2', summary: 'Complexe milieuvraagstukken, helder in beeld.' },
        sas: { thumbnail: 'assets/cases/sas/animation-04.webp', summary: 'Van wetenschappelijk onderzoek naar een eigen beeldtaal.' },
        'universiteit-van-nederland': { summary: 'Al tien jaar vaste visuele partner.' },
        polarsteps: { summary: 'Een reisidentiteit die beweegt.' },
        'kinderen-voor-kinderen': { client: 'Kinderen voor Kinderen', summary: 'Een speelse visuele wereld voor het grootste kinderkoor van Nederland.' },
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
        const moreSlugs = HOME_CASE_ORDER.slice(4);
        const remaining = moreSlugs.map(slug => projects.find(item => item.slug === slug)).filter(Boolean);
        document.querySelector('#home-selected-grid').innerHTML = lead.map(card).join('');
        document.querySelector('#home-more-grid').innerHTML = remaining.map(card).join('');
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
                    const card = document.createElement('a');
                    card.className = 'exp-trail__item';
                    card.href = href;
                    card.tabIndex = -1;
                    card.style.setProperty('--tilt', `${TILTS[i % TILTS.length]}deg`);
                    card.style.zIndex = String(i + 1);
                    const media = document.createElement(type === 'video' ? 'video' : 'img');
                    if (type === 'video') { media.muted = true; media.loop = true; media.playsInline = true; media.preload = 'auto'; }
                    else media.alt = '';
                    media.src = src;
                    card.setAttribute('aria-label', label);
                    card.append(media);
                    fan.append(card);
                    return card;
                });
            };
            const place = () => {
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
            const nearest = x => cards.reduce((best, card) => Math.abs(card._x - x) < Math.abs(best._x - x) ? card : best);
            row.addEventListener('pointerenter', () => {
                clearTimeout(closing);
                if (!cards) build();
                place();
            });
            row.addEventListener('pointermove', event => {
                if (!cards) return;
                const x = event.clientX - row.getBoundingClientRect().left;
                show(nearest(x));
            });
            row.addEventListener('pointerleave', () => {
                if (!cards) return;
                cards.filter(card => card.classList.contains('is-on')).forEach((card, i) => {
                    clearTimeout(timers.get(card));
                    card.classList.remove('is-active');
                    timers.set(card, setTimeout(() => card.classList.remove('is-on'), 80 + i * 90));
                });
                active = null;
                closing = setTimeout(() => cards.forEach(card => card.querySelector('video')?.pause()), 1600);
            });
            window.addEventListener('resize', () => { if (cards) place(); }, { passive: true });
        });
        initScrollFade();
        initTileMagnet();
    });
})();

// Opdrachtgevers: het logo waar je overheen gaat, beweegt een stukje met de muis mee en veert terug als je weggaat.
(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.home-clients__mark').forEach(mark => {
        mark.addEventListener('pointermove', event => {
            const box = mark.getBoundingClientRect();
            const dx = event.clientX - (box.left + box.width / 2), dy = event.clientY - (box.top + box.height / 2);
            mark.style.setProperty('--mx', (dx * 0.28).toFixed(1) + 'px');
            mark.style.setProperty('--my', (dy * 0.38).toFixed(1) + 'px');
            mark.classList.add('is-follow');
        });
        mark.addEventListener('pointerleave', () => {
            mark.classList.remove('is-follow');
            mark.style.setProperty('--mx', '0px');
            mark.style.setProperty('--my', '0px');
        });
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
