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
        // Wat we doen: beweeg je over een regel, dan laat de muis een spoor van werk achter.
        // Elk stuk valt net anders neer, blijft even liggen en verdwijnt weer; zo zie je er veel na elkaar.
        document.querySelectorAll('.exp-row').forEach(row => {
            const items = JSON.parse(row.dataset.previews || '[]');
            const trail = row.querySelector('.exp-trail');
            if (!items.length || !trail || !window.matchMedia('(hover: hover)').matches) return;
            const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const STEP = 110;      // afstand die de muis moet afleggen voor een volgend stuk
            const LIFE = 1100;     // hoe lang een stuk blijft liggen
            let next = 0, lastX = null, lastY = null, lastAngle = 0, loaded = false, latest = null;

            const drop = (x, y) => {
                const [src, , type] = items[next];
                next = (next + 1) % items.length;
                const card = document.createElement('span');
                card.className = 'exp-trail__item';
                const media = document.createElement(type === 'video' ? 'video' : 'img');
                if (type === 'video') { media.muted = true; media.loop = true; media.playsInline = true; media.autoplay = true; }
                media.src = src;
                card.append(media);
                let angle;
                do { angle = Math.random() * 18 - 9; } while (Math.abs(angle - lastAngle) < 4);
                lastAngle = angle;
                // Nooit over de uitlegtekst rechts: daar aangekomen stapelt het werk zich links ervan op.
                const text = row.querySelector('.exp-row__text');
                const cardWidth = Math.min(270, Math.max(170, window.innerWidth * 0.17));
                const limit = text ? text.offsetLeft - cardWidth * 0.56 - 18 : Infinity;
                if (x > limit) x = limit - Math.random() * 46;
                card.style.left = `${x}px`;
                card.style.top = `${y}px`;
                card.style.setProperty('--tilt', `${angle.toFixed(1)}deg`);
                trail.append(card);
                if (type === 'video') media.play().catch(() => card.remove());
                // Het nieuwste stuk blijft liggen zolang je stilstaat; pas als er een volgend stuk
                // bij komt, begint het vorige te vervagen.
                if (latest) leave(latest, LIFE);
                latest = card;
            };
            const leave = (card, delay) => {
                if (card.dataset.leaving) return;
                card.dataset.leaving = '1';
                setTimeout(() => card.classList.add('is-leaving'), delay);
                setTimeout(() => card.remove(), delay + 1150);
            };
            row.addEventListener('pointerleave', () => {
                // Alles wat er nog ligt gaat na elkaar weg, het oudste eerst.
                [...trail.children].forEach((card, index) => leave(card, 120 + index * 70));
                latest = null;
            });
            row.addEventListener('pointerenter', () => {
                lastX = lastY = null;
                if (loaded) return;
                loaded = true;   // beelden pas ophalen als iemand echt over de regel gaat
                items.forEach(([src, , type]) => { if (type !== 'video') new Image().src = src; });
            });
            row.addEventListener('pointermove', event => {
                if (reduced) return;
                const box = row.getBoundingClientRect();
                const x = event.clientX - box.left, y = event.clientY - box.top;
                if (lastX !== null && Math.hypot(x - lastX, y - lastY) < STEP) return;
                lastX = x; lastY = y;
                drop(x, y);
            });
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
