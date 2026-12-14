/* Testhomepage met de speeltuin als header: binnenkomst, beelden bij Wat we doen, logo's en fotokaarten. */
(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Klantlogo's staan ver onder de speeltuin: pas laden als je erheen scrolt, zodat de speeltuin eerst alles krijgt.
    const lazyLogos = [...document.querySelectorAll('image[data-href]')];
    const showLogos = () => lazyLogos.forEach(image => image.setAttribute('href', image.dataset.href));
    if (lazyLogos.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { showLogos(); io.disconnect(); } }, { rootMargin: '800px 0px' });
        io.observe(lazyLogos[0].closest('section, div') || lazyLogos[0]);
    } else showLogos();

    // Wat we doen: per pijler het werk uit de speeltuin, de cases eerst. Opzij bewegen over de regel bladert erdoorheen.
    const items = Array.isArray(window.YOKO_SPEELTUIN) ? window.YOKO_SPEELTUIN : [];
    const extra = window.YOKO_SPEELTUIN_EXTRA || {};
    const heroes = Object.values(extra).map(list => list.find(item => item.hero)).filter(Boolean);
    const CAT_OF_ROW = ['identiteit', 'animatie', 'tools'];
    const HERO_CAT = { 'Zin in Morgen': 'identiteit', 'Polarsteps': 'identiteit', 'HEY U!': 'identiteit' };
    document.querySelectorAll('.pgh-split .exp-row').forEach((row, index) => {
        const cat = CAT_OF_ROW[index];
        const own = JSON.parse(row.dataset.previews || '[]');
        const seen = new Set(own.map(entry => entry[0]));
        const add = (src, label, type) => { if (!src || seen.has(src)) return; seen.add(src); own.push([src, label, type, '']); };
        if (cat !== 'tools') heroes.filter(hero => (HERO_CAT[hero.client || ''] || 'animatie') === cat && hero.type === 'video').forEach(hero => add(hero.src, hero.client || '', 'video'));
        items.filter(item => item.cat === cat && item.type === 'video' && !item.extra && /\.mp4/.test(item.src)).forEach(item => add(item.src, item.project, 'video'));
        row.dataset.previews = JSON.stringify(own.slice(0, 14));
    });


    // We werken voor: de logo's komen een voor een binnen zodra ze in beeld komen.
    const grid = document.querySelector('.home-clients__grid');
    if (grid) {
        [...grid.children].forEach((mark, i) => mark.style.setProperty('--i', i));
        grid.classList.add('pgh-logos');
        if (reduce || !('IntersectionObserver' in window)) grid.classList.add('is-in');
        else {
            const io = new IntersectionObserver(entries => {
                if (entries.some(entry => entry.isIntersecting)) { grid.classList.add('is-in'); io.disconnect(); }
            }, { threshold: 0.25 });
            io.observe(grid);
        }
    }

    // Menu: dicht gaat precies andersom als open (via het logo, het kruisje of Escape). Het beeld links beweegt mee met de muis.
    const nav = document.getElementById('nav'), toggle = document.getElementById('navToggle');
    const wide = window.matchMedia('(min-width: 721px)');
    if (nav && toggle && !reduce) {
        let passing = false;
        const closeSoftly = event => {
            if (passing || !wide.matches || !nav.classList.contains('is-open') || nav.classList.contains('is-closing')) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            nav.classList.add('is-closing');
            setTimeout(() => {
                passing = true;
                toggle.click();
                passing = false;
                nav.classList.remove('is-closing');
            }, 680);
        };
        toggle.addEventListener('click', closeSoftly, true);
        nav.querySelector('.nav__logo')?.addEventListener('click', closeSoftly, true);
        window.addEventListener('keydown', event => { if (event.key === 'Escape') closeSoftly(event); }, true);
        nav.addEventListener('pointermove', event => {
            if (!nav.classList.contains('is-open')) return;
            nav.style.setProperty('--mx', ((event.clientX / window.innerWidth - 0.5) * 2).toFixed(3));
            nav.style.setProperty('--my', ((event.clientY / window.innerHeight - 0.5) * 2).toFixed(3));
        });
    }

    // Voorbij de bovenkant scrollen (twee vingers omhoog terwijl je al bovenaan staat): er zakt een herlaadknop in beeld.
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        const reload = document.createElement('button');
        reload.type = 'button';
        reload.className = 'pgh-reload';
        reload.setAttribute('aria-label', 'Pagina opnieuw laden');
        reload.textContent = '↻';
        reload.addEventListener('click', () => window.location.reload());
        document.body.append(reload);
        let pull = 0, idle = 0, shown = 0, fading = 0;
        const set = value => { pull = Math.max(0, Math.min(1, value)); reload.style.setProperty('--pull', pull.toFixed(3)); };
        // Weg met een korte fade; daarna springt hij onzichtbaar terug naar zijn rustplek.
        const fadeOut = () => {
            clearTimeout(shown); clearTimeout(idle); clearTimeout(fading);
            if (!pull) return;
            reload.classList.remove('is-pulling');
            reload.classList.add('is-fading');
            fading = setTimeout(() => {
                reload.classList.add('is-pulling');
                set(0);
                requestAnimationFrame(() => requestAnimationFrame(() => reload.classList.remove('is-fading', 'is-pulling')));
            }, 320);
        };
        window.addEventListener('wheel', event => {
            if (window.scrollY > 0 || event.deltaY >= 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
            clearTimeout(fading);
            reload.classList.remove('is-fading');
            reload.classList.add('is-pulling');
            set(pull + Math.min(-event.deltaY, 60) / 260);
            clearTimeout(idle);
            // Losgelaten: ver genoeg getrokken, dan blijft hij kort staan om op te klikken; anders schiet hij snel terug.
            idle = setTimeout(() => {
                reload.classList.remove('is-pulling');
                if (pull > 0.6) { set(1); clearTimeout(shown); shown = setTimeout(fadeOut, 1800); } else set(0);
            }, 220);
        }, { passive: true });
        window.addEventListener('scroll', () => { if (window.scrollY > 10 && pull) fadeOut(); }, { passive: true });
    }

    // Het logo staat in het midden zolang je in de speeltuin bent; daarna schuift het terug naar links.
    const header = document.getElementById('playground');
    if (header) {
        const past = () => document.body.classList.toggle('pgh-past', window.scrollY > header.offsetHeight * 0.55);
        window.addEventListener('scroll', past, { passive: true });
        past();
    }

    // Show, don't tell en de tekst bij Samenwerken: woord voor woord binnen zodra ze in beeld komen.
    const reveal = (el, threshold) => {
        if (!el) return;
        el.classList.add('pgh-anim');
        if (reduce || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
        const io = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { el.classList.add('is-in'); io.disconnect(); } }, { threshold });
        io.observe(el);
    };
    // Show, don't tell: pas als de kop goed in beeld staat (en na een klik op Meer Yoko pas als het scrollen klaar is).
    // Daarna komen de tekst, de knop en Wat we doen stap voor stap binnen.
    document.querySelectorAll('.pgh-show .pgh-w').forEach((word, k) => word.style.setProperty('--k', k));
    const show = document.querySelector('.pgh-show'), split = document.querySelector('.pgh-split');
    if (show && split) {
        show.classList.add('pgh-anim');
        const go = () => { show.classList.add('is-in'); split.classList.add('is-in'); };
        if (reduce || !('IntersectionObserver' in window)) go();
        else {
            let settle = 0;
            const whenStill = () => {
                clearTimeout(settle);
                settle = setTimeout(() => { window.removeEventListener('scroll', whenStill); go(); }, 160);
            };
            const io = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                io.disconnect();
                if (document.body.classList.contains('pgh-jumped')) { window.addEventListener('scroll', whenStill, { passive: true }); whenStill(); }
                else go();
            }, { rootMargin: '0px 0px -38% 0px' });
            io.observe(show);
        }
    }
    const lead = document.querySelector('[data-pgh-words]');
    if (lead) {
        lead.innerHTML = lead.textContent.trim().split(/\s+/).map((word, k) => `<span class="pgh-w" style="--k:${k}"><i>${word}</i></span>`).join(' ');
        reveal(lead, 0.6);
    }

    // Samenwerken: de foto's schuiven opzij mee met scrollen, de kop zoomt langzaam in naar de volgende pagina.
    const team = document.querySelector('.pgh-team'), strip = team?.querySelector('.pgh-team__strip'), track = team?.querySelector('.pgh-team__track');
    if (team && strip && track && !reduce) {
        let queued = false;
        const slide = () => {
            queued = false;
            const r = team.getBoundingClientRect(), vh = window.innerHeight;
            const p = Math.max(0, Math.min(1, (vh - r.top) / r.height));
            team.style.setProperty('--pgh-p', p.toFixed(3));
        };
        // Onderaan de pagina schuift gewoon scrollen eerst de foto's opzij; pas aan het eind telt het mee voor de volgende pagina.
        document.addEventListener('wheel', event => {
            const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
            const room = strip.scrollWidth - strip.clientWidth;
            if (!atBottom || Math.abs(event.deltaX) > Math.abs(event.deltaY) || room <= 0) return;
            const left = strip.scrollLeft;
            if ((event.deltaY > 0 && left < room - 2) || (event.deltaY < 0 && left > 2)) {
                event.preventDefault();
                event.stopPropagation();
                strip.scrollLeft = left + event.deltaY * 1.2;
            }
        }, { capture: true, passive: false });
        // Met de muis slepen werkt ook.
        let drag = null;
        strip.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') return; drag = { x: event.clientX, left: strip.scrollLeft, moved: 0 }; });
        window.addEventListener('pointermove', event => {
            if (!drag) return;
            drag.moved = Math.abs(event.clientX - drag.x);
            if (drag.moved > 4) strip.classList.add('is-dragging');
            strip.scrollLeft = drag.left - (event.clientX - drag.x);
        });
        window.addEventListener('pointerup', () => { drag = null; strip.classList.remove('is-dragging'); });
        window.addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(slide); } }, { passive: true });
        window.addEventListener('resize', slide);
        track.querySelectorAll('img').forEach(img => img.addEventListener('load', slide));
        slide();
    }

    // Meer Yoko krimpt mee terwijl je naar beneden scrolt.
    const down = document.getElementById('pgDown');
    if (down && header) {
        const shrink = () => down.style.setProperty('--pgd', Math.max(0, Math.min(1, window.scrollY / (header.offsetHeight * 0.5))).toFixed(3));
        window.addEventListener('scroll', shrink, { passive: true });
        shrink();
    }

    // Meet the team: om en om binnen, van links en van rechts, zodra ze in beeld komen.
    const crew = document.getElementById('home-crew-grid');
    if (crew && !reduce && 'IntersectionObserver' in window) {
        crew.classList.add('pgh-crew-anim');
        let batch = 0, batchTimer = 0;
        const io = new IntersectionObserver(entries => {
            entries.filter(entry => entry.isIntersecting).forEach(entry => {
                entry.target.style.setProperty('--c', batch++);
                entry.target.classList.add('is-in');
                io.unobserve(entry.target);
            });
            clearTimeout(batchTimer); batchTimer = setTimeout(() => { batch = 0; }, 400);
        }, { threshold: 0.2 });
        const watch = () => [...crew.children].forEach(person => { if (!person._watched) { person._watched = true; io.observe(person); } });
        new MutationObserver(watch).observe(crew, { childList: true });
        watch();
    }

    // Fotokaarten in de footer: kantelen in 3D mee met de muis, en schuiven licht mee met scrollen.
    const photos = [...document.querySelectorAll('.footer__photo, .pgh-team__photo')];
    if (photos.length && !reduce) {
        const state = new Map(photos.map(photo => [photo, { rx: 0, ry: 0, lift: 0 }]));
        const apply = photo => {
            const st = state.get(photo);
            const r = photo.getBoundingClientRect();
            const par = ((r.top + r.height / 2) - window.innerHeight / 2) * -0.06 * (photos.indexOf(photo) % 2 ? 1.4 : 1);
            photo.style.transform = `perspective(900px) translateY(${par.toFixed(1)}px) rotate(var(--rot, 0deg)) rotateX(${st.rx}deg) rotateY(${st.ry}deg) scale(${1 + st.lift * 0.04})`;
        };
        photos.forEach(photo => {
            photo.style.transition = 'transform .5s cubic-bezier(.2, .9, .2, 1), box-shadow .5s ease';
            photo.addEventListener('pointermove', event => {
                const r = photo.getBoundingClientRect();
                const px = (event.clientX - r.left) / r.width - 0.5, py = (event.clientY - r.top) / r.height - 0.5;
                Object.assign(state.get(photo), { rx: (-py * 14).toFixed(2), ry: (px * 16).toFixed(2), lift: 1 });
                photo.style.transition = 'transform .12s ease-out, box-shadow .3s ease';
                photo.style.boxShadow = `${(-px * 24).toFixed(0)}px ${(18 - py * 18).toFixed(0)}px 48px rgba(0, 0, 0, .35)`;
                apply(photo);
            });
            photo.addEventListener('pointerleave', () => {
                Object.assign(state.get(photo), { rx: 0, ry: 0, lift: 0 });
                photo.style.transition = 'transform .7s cubic-bezier(.2, .9, .2, 1), box-shadow .5s ease';
                photo.style.boxShadow = '';
                apply(photo);
            });
        });
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => { photos.forEach(apply); ticking = false; });
        }, { passive: true });
        photos.forEach(apply);
    }
})();
