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
        const leadSlugs = ['greenpeace', 'sas', 'polarsteps', 'universiteit-van-nederland'];
        const lead = leadSlugs.map(slug => projects.find(item => item.slug === slug)).filter(Boolean);
        const moreSlugs = ['afhaalchinees', 'zin-in-morgen', 'rewind', 'kinderen-voor-kinderen'];
        const remaining = moreSlugs.map(slug => projects.find(item => item.slug === slug)).filter(Boolean);
        document.querySelector('#home-selected-grid').innerHTML = lead.map(card).join('');
        document.querySelector('#home-more-grid').innerHTML = remaining.map(card).join('');
        document.querySelectorAll('.home-case video').forEach(video => {
            video.addEventListener('playing', () => video.classList.add('is-playing'));
        });
        initLazyAutoplayVideos();
        const pipeline = document.querySelector('.home-expertise__grid');
        if (pipeline && 'IntersectionObserver' in window) {
            // Routelijn: slingert van stap naar stap in plaats van kaarsrecht te lopen.
            const steps = [...pipeline.querySelectorAll('.home-expertise__item')];
            pipeline.insertAdjacentHTML('beforeend', '<svg class="home-expertise__road" aria-hidden="true"><path class="home-expertise__road-line" pathLength="1"/><path class="home-expertise__road-arrow"/></svg><span class="home-expertise__tag home-expertise__tag--start" aria-hidden="true">Start</span><span class="home-expertise__tag home-expertise__tag--end" aria-hidden="true">Klaar</span><span class="home-expertise__traveller" aria-hidden="true"></span>');
            const tagStart = pipeline.querySelector('.home-expertise__tag--start'), tagEnd = pipeline.querySelector('.home-expertise__tag--end');
            const traveller = pipeline.querySelector('.home-expertise__traveller');
            const road = pipeline.querySelector('.home-expertise__road');
            const [roadLine, roadArrow] = road.querySelectorAll('path');
            pipeline.classList.add('has-road');
            const drawRoad = () => {
                const width = pipeline.clientWidth, height = pipeline.clientHeight, radius = 14;
                if (!width || !height) return;
                const vertical = window.matchMedia('(max-width: 720px)').matches;
                const lanes = vertical ? [15, 39] : [78, 24];
                const points = steps.map((step, index) => vertical
                    ? [lanes[index % 2], step.offsetTop + radius - 4]
                    : [step.offsetLeft + radius, lanes[index % 2]]);
                const end = vertical ? [lanes[steps.length % 2], height - 34] : [width - 3, lanes[steps.length % 2]];
                let d = `M${points[0][0]},${points[0][1]}`;
                [...points.slice(1), end].forEach((point, index) => {
                    const [x0, y0] = points[index], [x1, y1] = point;
                    d += vertical
                        ? ` C${x0},${y0 + (y1 - y0) / 2} ${x1},${y1 - (y1 - y0) / 2} ${x1},${y1}`
                        : ` C${x0 + (x1 - x0) / 2},${y0} ${x1 - (x1 - x0) / 2},${y1} ${x1},${y1}`;
                });
                road.setAttribute('viewBox', `0 0 ${width} ${height}`);
                roadLine.setAttribute('d', d);
                roadArrow.setAttribute('d', vertical
                    ? `M${end[0] - 8},${end[1] - 9} L${end[0]},${end[1]} L${end[0] + 8},${end[1] - 9}`
                    : `M${end[0] - 9},${end[1] - 8} L${end[0]},${end[1]} L${end[0] - 9},${end[1] + 8}`);
                traveller.style.offsetPath = `path('${d}')`;
                Object.assign(tagStart.style, vertical ? { left: '0px', top: '0px', right: 'auto' } : { left: '0px', top: `${points[0][1] - radius - 34}px`, right: 'auto' });
                Object.assign(tagEnd.style, vertical ? { left: `${Math.max(0, end[0] - 30)}px`, top: `${height - 24}px`, right: 'auto' } : { left: 'auto', right: '0px', top: `${end[1] + 16}px` });
                steps.forEach((step, index) => {
                    step.style.setProperty('--dot-x', `${points[index][0] - step.offsetLeft - radius}px`);
                    step.style.setProperty('--dot-y', `${points[index][1] - step.offsetTop - radius}px`);
                });
            };
            drawRoad();
            if ('ResizeObserver' in window) new ResizeObserver(drawRoad).observe(pipeline);
            window.addEventListener('resize', drawRoad, { passive: true });
            pipeline.classList.add('is-pipeline');
            const observer = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                pipeline.classList.add('is-drawn');
                observer.disconnect();
            }, { threshold: 0.25 });
            observer.observe(pipeline);
        }
        initScrollFade();
        initTileMagnet();
    });
})();
