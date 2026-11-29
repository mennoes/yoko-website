/* Curated lead, mixed work below. Expertise never determines case order. */
(() => {
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const overrides = {
        greenpeace: { thumbnail: 'assets/cases/greenpeace/pfas/poster.webp', video_preview: 'assets/cases/greenpeace/pfas/preview.mp4', summary: 'PFAS in beeld voor Greenpeace.' },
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
    const svg = content => `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
    const objects = {
        robot: svg('<rect x="17" y="24" width="66" height="56" rx="12" fill="#b0c6eb"/><path d="M50 24V10M13 40H5v26h8M87 40h8v26h-8"/><circle cx="50" cy="8" r="5" fill="#edeae4"/><circle cx="35" cy="45" r="6" fill="currentColor"/><circle cx="65" cy="45" r="6" fill="currentColor"/><path d="M32 65h36M43 59v12M56 59v12"/>'),
        pencil: svg('<path d="M18 80 28 53 73 8 92 27 47 72Z" fill="#edeae4"/><path d="m28 53 19 19M67 14l19 19M18 80l17-6"/><path d="M7 92q22-16 37-8t34-6"/>'),
        cube: svg('<path d="m50 7 39 23v44L50 96 11 74V30Z" fill="#c79bcf"/><path d="m11 30 39 23 39-23M50 53v43M30 19l39 23"/>'),
        star: svg('<path d="m50 4 10 25 26-16-9 29 20 10-27 10 13 28-28-16-15 23-5-29L6 70l21-20L8 31l29 4Z" fill="#edeae4"/><circle cx="44" cy="48" r="3" fill="currentColor"/><circle cx="60" cy="48" r="3" fill="currentColor"/><path d="M42 59q9 9 19-1"/>'),
    };
    const people = [
        { slug: 'menno', name: 'Menno', role: 'AI & tools', color: '#b0c6eb', object: 'robot', face: '50% 35%' },
        { slug: 'anne-fleur', name: 'Anne-Fleur', role: 'Animatie', color: '#c79bcf', object: 'pencil', face: '50% 28%' },
        { slug: 'vincent', name: 'Vincent', role: 'Concept, 3D & animatie', color: '#edeae4', object: 'cube', face: '55% 30%' },
        { slug: 'odette', name: 'Odette', role: 'Ontwerp & animatie', color: '#b0c6eb', object: 'star', face: '52% 34%' },
    ];
    function person(item) {
        return `<article class="crew-person">
            <button class="crew-person__stage" type="button" aria-label="Breng de collage van ${item.name} bij elkaar" aria-pressed="false" style="--face-position:${item.face}">
                <span class="crew-piece crew-piece--head"><img src="assets/team/${item.slug}.webp" alt="${item.name}" width="240" height="240" loading="lazy"></span>
                <span class="crew-piece crew-piece--body">${svg(`<path d="M22 5h56l16 86q-44 14-88 0Z" fill="${item.color}"/><path d="M39 6q11 23 23 0"/><path d="m40 44 10 16 14-23"/>`)}</span>
                <span class="crew-piece crew-piece--arm-left">${svg(`<path d="M83 4Q30 20 31 66l-9 18q-5 12 7 12l13-17Q52 35 94 27Z" fill="${item.color}"/>`)}</span>
                <span class="crew-piece crew-piece--arm-right">${svg(`<path d="M14 4q50 12 55 52l13 13q18 15 2 20L60 72Q47 39 6 28Z" fill="${item.color}"/>`)}</span>
                <span class="crew-piece crew-piece--legs">${svg('<path d="M12 4h30l-2 68 9 13H8l5-15Zm46 0h28l-1 67 13 14H57l3-16Z" fill="#202020"/><path d="M8 91h40M56 91h42"/>')}</span>
                <span class="crew-piece crew-piece--object">${objects[item.object]}</span>
            </button>
            <div class="crew-person__caption"><h3>${item.name}</h3><p>${item.role}</p></div>
        </article>`;
    }
    document.addEventListener('DOMContentLoaded', async () => {
        const projects = await loadCases();
        const leadSlugs = ['greenpeace', 'sas', 'universiteit-van-nederland', 'polarsteps'];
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
