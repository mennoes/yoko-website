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
        document.querySelectorAll('.exp-row').forEach(row => {
            const items = JSON.parse(row.dataset.previews || '[]');
            const image = row.querySelector('.exp-row__preview img');
            const label = row.querySelector('.exp-row__preview-label');
            const ticks = row.querySelector('.exp-row__ticks');
            if (!items.length || !image) return;
            ticks.innerHTML = items.map(() => '<i></i>').join('');
            let current = -1, loaded = false;
            const show = index => {
                if (index === current) return;
                current = index;
                image.src = items[index][0];
                label.textContent = items[index][1];
                [...ticks.children].forEach((tick, i) => tick.classList.toggle('is-on', i === index));
            };
            row.addEventListener('pointerenter', () => {
                if (loaded) return;
                loaded = true;   // de beelden pas ophalen als iemand echt over de regel gaat
                items.forEach(([src]) => { new Image().src = src; });
            });
            row.addEventListener('pointermove', event => {
                const box = row.getBoundingClientRect();
                const position = Math.min(Math.max((event.clientX - box.left) / box.width, 0), .9999);
                row.style.setProperty('--mx', `${(Math.min(Math.max(position, .22), .86) * 100).toFixed(1)}%`);
                show(Math.floor(position * items.length));
            });
            show(0);
        });
        initScrollFade();
        initTileMagnet();
    });
})();
