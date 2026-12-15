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
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    {
        const reload = document.createElement('button');
        reload.type = 'button';
        reload.className = 'pgh-reload';
        reload.setAttribute('aria-label', 'Shuffle de speeltuin');
        reload.innerHTML = '<span class="pgh-reload__icon" aria-hidden="true">↻</span>';
        reload.addEventListener('click', () => {
            if (typeof window.pgShuffle !== 'function') { window.location.reload(); return; }
            reload.classList.add('is-spinning');
            setTimeout(() => reload.classList.remove('is-spinning'), 900);
            window.pgShuffle();
            clearTimeout(shown); shown = setTimeout(fadeOut, 1100);
        });
        document.body.append(reload);
        let pull = 0, idle = 0, shown = 0, fading = 0;
        const set = value => { pull = Math.max(0, Math.min(1, value)); reload.style.setProperty('--pull', pull.toFixed(3)); };
        // Weg met een rustige fade en krimp; daarna springt hij onzichtbaar terug naar zijn rustplek.
        const fadeOut = () => {
            clearTimeout(shown); clearTimeout(idle); clearTimeout(fading);
            if (!pull) return;
            reload.classList.remove('is-pulling');
            reload.classList.add('is-fading');
            fading = setTimeout(() => {
                reload.classList.add('is-pulling');
                set(0);
                requestAnimationFrame(() => requestAnimationFrame(() => reload.classList.remove('is-fading', 'is-pulling')));
            }, 1350);
        };
        if (finePointer) window.addEventListener('wheel', event => {
            if (window.scrollY > 0 || event.deltaY >= 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
            clearTimeout(fading);
            reload.classList.remove('is-fading');
            reload.classList.add('is-pulling');
            set(pull + Math.min(-event.deltaY, 60) / 260);
            clearTimeout(idle);
            // Losgelaten: ver genoeg getrokken, dan blijft hij kort staan om op te klikken; anders schiet hij snel terug.
            idle = setTimeout(() => {
                reload.classList.remove('is-pulling');
                if (pull > 0.6) { set(1); clearTimeout(shown); shown = setTimeout(fadeOut, 900); } else set(0);
            }, 220);
        }, { passive: true });
        window.addEventListener('scroll', () => { if (window.scrollY > 10 && pull) fadeOut(); }, { passive: true });
        // Telefoon: bovenaan verder naar beneden trekken laat de knop zakken. En wie van verder op de pagina
        // terug naar boven veegt, schiet meteen door tot de bovenkant: dan zakt hij vanzelf even in beeld.
        if (!finePointer) {
            let startY = null, wasDown = false;
            const release = () => {
                reload.classList.remove('is-pulling');
                if (pull > 0.45) { set(1); clearTimeout(shown); shown = setTimeout(fadeOut, 2600); } else set(0);
            };
            window.addEventListener('touchstart', event => {
                startY = window.scrollY <= 0 && event.touches.length === 1 ? event.touches[0].clientY : null;
            }, { passive: true });
            window.addEventListener('touchmove', event => {
                if (startY === null || window.scrollY > 0) return;
                const dy = event.touches[0].clientY - startY;
                if (dy <= 0) return;
                clearTimeout(fading); clearTimeout(shown);
                reload.classList.remove('is-fading');
                reload.classList.add('is-pulling');
                set(dy / 160);
            }, { passive: true });
            window.addEventListener('touchend', () => { if (startY !== null && pull) release(); startY = null; }, { passive: true });
            window.addEventListener('scroll', () => {
                const y = window.scrollY;
                if (y > window.innerHeight * 0.6) wasDown = true;
                if (y <= 0 && wasDown) {
                    wasDown = false;
                    clearTimeout(fading);
                    reload.classList.remove('is-fading', 'is-pulling');
                    set(1);
                    clearTimeout(shown); shown = setTimeout(fadeOut, 2600);
                }
            }, { passive: true });
        }
    }

    // Meer Yoko: eerst ontstaat de speeltuin, een tel later komt de knop erbij.
    const down = document.getElementById('pgDown');
    if (down) {
        let done = false;
        const showDown = () => { if (!done) { done = true; down.classList.add('is-in'); } };
        // Hover: de tekstring draait geleidelijk sneller en daarna weer rustig, zonder te verspringen.
        const ring = () => down.querySelector('svg')?.getAnimations?.()[0];
        let rate = 1, goal = 1, rateFrame = 0;
        const ease = () => {
            rate += (goal - rate) * 0.08;
            if (Math.abs(goal - rate) < 0.01) rate = goal;
            ring()?.updatePlaybackRate(rate);
            rateFrame = rate === goal ? 0 : requestAnimationFrame(ease);
        };
        const speed = value => { goal = value; if (!rateFrame) rateFrame = requestAnimationFrame(ease); };
        down.addEventListener('pointerenter', () => speed(2.8));
        down.addEventListener('pointerleave', () => speed(1));
        if (reduce) showDown();
        else {
            const later = () => setTimeout(showDown, 450);
            if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
            setTimeout(showDown, 3000);
        }
    }
    // Escape in de speeltuin (en niets open): door naar Show, don't tell, net als Meer Yoko.
    window.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.metaKey || event.ctrlKey || event.altKey) return;
        if (document.body.classList.contains('pg-is-expanded') || document.querySelector('.pg-player, dialog[open], .nav.is-open, .pg__return')) return;
        const header = document.getElementById('playground');
        if (!down || !header || window.scrollY > header.offsetHeight * 0.5) return;
        down.click();
    }, true);
    // Het logo staat in het midden zolang je in de speeltuin bent; daarna schuift het terug naar links.
    const header = document.getElementById('playground');
    if (header) {
        const past = () => {
            document.body.classList.toggle('pgh-past', window.scrollY > header.offsetHeight * 0.55);
            // Zolang de speeltuin nog voor meer dan de helft in beeld is, laat het menu hem zien in plaats van een beeld.
            document.body.classList.toggle('pgh-in-play', window.scrollY < header.offsetHeight * 0.5);
            // De speeltuin blijft staan terwijl de pagina eroverheen schuift. Is hij helemaal bedekt, dan hoeft hij niet meer te tekenen of te spelen.
            const covered = window.scrollY > header.offsetHeight + 40;
            if (covered !== document.body.classList.contains('pgh-covered')) {
                document.body.classList.toggle('pgh-covered', covered);
                if (covered) header.querySelectorAll('video').forEach(v => v.pause());
            }
        };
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
            const io = new IntersectionObserver(entries => {
                if (!entries.some(entry => entry.isIntersecting)) return;
                io.disconnect();
                go();
            }, { rootMargin: '0px 0px -8% 0px' });
            io.observe(show);
        }
    }
    // Op mobiel staat alles onder elkaar: daar komt elk blok pas binnen als je ernaartoe scrolt.
    if (split && !reduce && 'IntersectionObserver' in window && window.matchMedia('(max-width: 720px)').matches) {
        document.body.classList.add('pgh-mob-seq');
        let inAt = 0;
        new MutationObserver(() => { if (!inAt && split.classList.contains('is-in')) inAt = performance.now(); }).observe(split, { attributes: true, attributeFilter: ['class'] });
        const seen = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            // Later in beeld gescrold: meteen binnen, niet wachten op de volgorde van bovenaan.
            if (inAt && performance.now() - inAt > 1200) el.style.setProperty('--d', '.05s');
            el.classList.add('is-seen');
            seen.unobserve(el);
        }), { rootMargin: '0px 0px -12% 0px' });
        split.querySelectorAll('.pgh-seq').forEach(el => seen.observe(el));
    }
    const lead = document.querySelector('[data-pgh-words]');
    if (lead) {
        lead.innerHTML = lead.textContent.trim().split(/\s+/).map((word, k) => `<span class="pgh-w" style="--k:${k}"><i>${word}</i></span>`).join(' ');
        reveal(lead, 0.6);
    }

    // Samenwerken: de foto's schuif je opzij met de trackpad of door te slepen; gewoon scrollen gaat door naar beneden.
    const team = document.querySelector('.pgh-team'), strip = team?.querySelector('.pgh-team__strip'), track = team?.querySelector('.pgh-team__track');
    if (team && strip && track && !reduce) {
        let queued = false;
        const slide = () => {
            queued = false;
            const r = team.getBoundingClientRect(), vh = window.innerHeight;
            const p = Math.max(0, Math.min(1, (vh - r.top) / r.height));
            team.style.setProperty('--pgh-p', p.toFixed(3));
        };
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

    // Meet the team: iedereen komt een voor een van onder binnen, in de volgorde van het raster.
    const crew = document.getElementById('home-crew-grid');
    if (crew && !reduce && 'IntersectionObserver' in window) {
        crew.classList.add('pgh-crew-anim');
        const io = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting) || !crew.children.length) return;
            io.disconnect();
            [...crew.children].forEach((person, k) => { person.style.setProperty('--c', k); });
            requestAnimationFrame(() => crew.classList.add('is-in'));
        }, { rootMargin: '0px 0px -18% 0px' });
        const start = () => { if (crew.children.length) io.observe(crew); };
        new MutationObserver(start).observe(crew, { childList: true });
        start();
    }

    // Onder Show, don't tell: een seintje dat Meet the team eronder staat; een klik scrolt er rustig heen.
    const next = document.querySelector('.pgh-next'), crewSection = document.querySelector('.home-crew');
    if (next && crewSection) {
        next.addEventListener('click', () => {
            const from = window.scrollY, to = crewSection.getBoundingClientRect().top + from, start = performance.now();
            const ms = reduce ? 1 : 1100;
            const curve = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const step = now => { const t = Math.min(1, (now - start) / ms); window.scrollTo({ top: from + (to - from) * curve(t), behavior: 'instant' }); if (t < 1) requestAnimationFrame(step); };
            requestAnimationFrame(step);
        });
        // Zodra Meet the team zelf in beeld komt, is het seintje niet meer nodig.
        new IntersectionObserver(([entry]) => next.classList.toggle('is-done', entry.isIntersecting), { rootMargin: '0px 0px -12% 0px' }).observe(crewSection);
    }

    // Koppen onderaan (Meet the team, We werken voor, Samenwerken) komen rustig van onder binnen.
    document.querySelectorAll('.home-crew__title, .home-clients .worked-for__title, .pgh-team .page-handoff__eyebrow, .pgh-team__title').forEach(head => {
        head.classList.add('pgh-rise');
        reveal(head, 0.4);
    });

    // Naar Samenwerken: we zoomen in op de foto uit de strip die het dichtst bij het midden staat.
    // Die groeit tot schermvullend en loopt daarna over in het lichte wit van de Samenwerken-pagina.
    const zoomAway = () => {
        if (document.querySelector('.pgh-zoom')) return;
        const W = window.innerWidth, H = window.innerHeight;
        const pick = [...document.querySelectorAll('.pgh-team__track .pgh-team__photo')]
            .map(photo => ({ photo, r: photo.getBoundingClientRect() }))
            .filter(({ r }) => r.right > 0 && r.left < W && r.bottom > 0 && r.top < H && r.width)
            .sort((p, q) => Math.abs(p.r.left + p.r.width / 2 - W / 2) - Math.abs(q.r.left + q.r.width / 2 - W / 2))[0];
        const zoom = document.createElement('div');
        zoom.className = 'pgh-zoom';
        const r = pick ? pick.r : { left: 0, top: 0, width: W, height: H };
        const radius = pick ? getComputedStyle(pick.photo).borderRadius : '0px';
        Object.assign(zoom.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius });
        if (pick) {
            const img = document.createElement('img');
            img.src = pick.photo.currentSrc || pick.photo.src; img.alt = '';
            zoom.append(img);
            pick.photo.style.visibility = 'hidden';
            img.animate([{ scale: 1 }, { scale: 1.08 }], { duration: 1400, easing: 'ease-in', fill: 'forwards' });
        }
        document.body.append(zoom);
        document.body.classList.add('pgh-leaving');
        zoom.animate([
            { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: radius },
            { left: '0px', top: '0px', width: `${W}px`, height: `${H}px`, borderRadius: '0px' }
        ], { duration: pick ? 950 : 1, easing: 'cubic-bezier(.65, 0, .2, 1)', fill: 'forwards' });
        requestAnimationFrame(() => requestAnimationFrame(() => zoom.classList.add('is-white')));
    };
    if (team && !reduce) {
        new MutationObserver(() => { if (team.classList.contains('is-entering')) zoomAway(); })
            .observe(team, { attributes: true, attributeFilter: ['class'] });
        window.addEventListener('pageshow', () => {
            document.querySelector('.pgh-zoom')?.remove();
            document.body.classList.remove('pgh-leaving');
            document.querySelectorAll('.pgh-team__photo').forEach(photo => { photo.style.visibility = ''; });
        });
    }
    // De Samenwerken-knop en -kop onderaan gaan met dezelfde overgang naar de volgende pagina.
    if (team && !reduce) {
        team.querySelectorAll('a[href="samenwerken.html"]').forEach(link => link.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
            event.preventDefault();
            if (team.classList.contains('is-entering')) return;
            try { sessionStorage.setItem('yoko-arrive', '1'); } catch (e) {}
            team.classList.add('is-entering');
            setTimeout(() => { window.location.href = link.href; }, 1400);
        }));
    }

    // Fotokaarten in de footer: kantelen in 3D mee met de muis, en schuiven licht mee met scrollen.
    // De foto's in de strip kantelen niet: daar duwt een foto bij hover zijn buren opzij, zodat niets overlapt.
    const stripPhotos = [...document.querySelectorAll('.pgh-team__track .pgh-team__photo')];
    if (stripPhotos.length && !reduce) {
        const GROW = 1.06;
        stripPhotos.forEach((photo, i) => {
            photo.addEventListener('pointerenter', () => {
                const push = photo.offsetWidth * (GROW - 1) / 2;
                stripPhotos.forEach((other, k) => {
                    other.style.transform = k === i ? `scale(${GROW})` : `translateX(${k < i ? -push : push}px)`;
                    other.style.zIndex = k === i ? '1' : '';
                });
            });
            photo.addEventListener('pointerleave', () => stripPhotos.forEach(other => { other.style.transform = ''; }));
        });
    }

    const photos = [...document.querySelectorAll('.footer__photo')];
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
