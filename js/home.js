/* Curated lead, mixed work below. Expertise never determines case order. */
(() => {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const overrides = {
        greenpeace: { thumbnail: 'assets/cases/greenpeace/pfas/poster.webp', video_preview: 'assets/cases/greenpeace/pfas/preview.mp4?v=2', summary: 'PFAS in beeld voor Greenpeace.' },
        sas: { thumbnail: 'assets/cases/sas/animation-04.webp', summary: 'Van wetenschappelijk onderzoek naar een eigen beeldtaal.' },
        'universiteit-van-nederland': { summary: 'Al tien jaar vaste visuele partner.' },
        polarsteps: { summary: 'Een reisidentiteit die beweegt.' },
        // These older cases have stills but no published preview export yet.
        insify: { video_preview: null },
        'zomerschool-vrt': { video_preview: null },
        dikpijps: { video_preview: null },
        knrm: { video_preview: null },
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
    function shuffle(items) {
        const result = [...items];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }
    const people = [
        { slug: 'menno', name: 'Menno', role: 'AI & tools', mark: 'AI' },
        { slug: 'anne-fleur', name: 'Anne-Fleur', role: 'Animatie', mark: '↗' },
        { slug: 'vincent', name: 'Vincent', role: 'Concept, 3D & animatie', mark: '3D' },
        { slug: 'odette', name: 'Odette', role: 'Ontwerp & animatie', mark: 'Aa' },
    ];
    function person(item) {
        return `<article class="crew-person crew-person--${item.slug}">
            <button class="crew-person__stage" type="button" aria-label="Breng de fotocollage van ${item.name} bij elkaar" aria-pressed="false">
                <span class="crew-piece crew-piece--paper" aria-hidden="true"></span>
                <span class="crew-piece crew-piece--type" aria-hidden="true">${item.mark}</span>
                <span class="crew-piece crew-piece--head"><img src="assets/team/${item.slug}-cutout.webp" alt="${item.name}" width="480" height="560" loading="lazy"></span>
                <span class="crew-piece crew-piece--body" aria-hidden="true"><img src="assets/team/${item.slug}-body.webp" alt="" width="500" height="900" loading="lazy"></span>
            </button>
            <div class="crew-person__caption"><h3>${item.name}</h3><p>${item.role}</p></div>
        </article>`;
    }
    document.addEventListener('DOMContentLoaded', async () => {
        const projects = await loadCases();
        const leadSlugs = ['greenpeace', 'sas', 'polarsteps', 'universiteit-van-nederland'];
        const lead = leadSlugs.map(slug => projects.find(item => item.slug === slug)).filter(Boolean);
        const remaining = shuffle(projects.filter(item => !leadSlugs.includes(item.slug)));
        document.querySelector('#home-selected-grid').innerHTML = lead.map(card).join('');
        // All remaining cases can appear here; show four per visit to keep the page compact.
        document.querySelector('#home-more-grid').innerHTML = remaining.slice(0, 4).map(card).join('');
        document.querySelector('#home-crew-grid').innerHTML = people.map(person).join('');
        document.querySelectorAll('.crew-person__stage').forEach(button => {
            button.addEventListener('click', () => {
                const pressed = button.getAttribute('aria-pressed') !== 'true';
                button.setAttribute('aria-pressed', String(pressed));
                button.classList.toggle('is-assembled', pressed);
            });
        });
        document.querySelectorAll('.home-case video').forEach(video => {
            video.addEventListener('playing', () => video.classList.add('is-playing'));
        });
        initLazyAutoplayVideos();
        initScrollFade();
    });
})();
