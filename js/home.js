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
        // Wat we doen: beweeg je over een regel, dan trekt er een reeks werk voorbij, als een tijdlijn.
        // Beelden en korte video's wisselen elkaar af; elk stuk ligt net anders gedraaid.
        document.querySelectorAll('.exp-row').forEach(row => {
            const items = JSON.parse(row.dataset.previews || '[]');
            const preview = row.querySelector('.exp-row__preview');
            const image = preview?.querySelector('img');
            const video = preview?.querySelector('video');
            const label = row.querySelector('.exp-row__preview-label');
            const ticks = row.querySelector('.exp-row__ticks');
            if (!items.length || !image || !video) return;
            ticks.innerHTML = items.map(() => '<i></i>').join('');
            let current = -1, loaded = false, lastTilt = 0;
            const tilt = () => {
                // Steeds een andere hoek, nooit bijna dezelfde als de vorige.
                let angle;
                do { angle = Math.random() * 16 - 8; } while (Math.abs(angle - lastTilt) < 3 || Math.abs(angle) < 1.5);
                lastTilt = angle;
                preview.style.setProperty('--tilt', `${angle.toFixed(1)}deg`);
                preview.style.setProperty('--lift', `${(Math.random() * 24 - 12).toFixed(0)}px`);
            };
            const show = index => {
                if (index === current) return;
                current = index;
                const [src, name, type] = items[index];
                const isVideo = type === 'video';
                preview.classList.toggle('is-video', isVideo);
                if (isVideo) {
                    if (video.getAttribute('src') !== src) video.src = src;
                    video.play().catch(() => {});
                } else {
                    video.pause();
                    image.src = src;
                }
                label.textContent = name;
                [...ticks.children].forEach((tick, i) => tick.classList.toggle('is-on', i === index));
                tilt();
            };
            // Speelt een video niet af in deze browser, dan blijft het vorige beeld staan.
            video.addEventListener('error', () => preview.classList.remove('is-video'));
            row.addEventListener('pointerenter', () => {
                if (loaded) return;
                loaded = true;   // beelden pas ophalen als iemand echt over de regel gaat
                items.forEach(([src, , type]) => { if (type !== 'video') new Image().src = src; });
            });
            row.addEventListener('pointermove', event => {
                const box = row.getBoundingClientRect();
                const position = Math.min(Math.max((event.clientX - box.left) / box.width, 0), .9999);
                row.style.setProperty('--mx', `${(Math.min(Math.max(position, .22), .86) * 100).toFixed(1)}%`);
                show(Math.floor(position * items.length));
            });
            row.addEventListener('pointerleave', () => video.pause());
            const firstImage = items.findIndex(item => item[2] !== 'video');
            if (firstImage >= 0) image.src = items[firstImage][0];
            tilt();
        });
        initScrollFade();
        initTileMagnet();
    });
})();
