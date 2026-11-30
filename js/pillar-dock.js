/* Onderkant van de Samenwerken-pagina: de drie pijlers als tabbladen. De eerste staat open; een klik op een
   tab wisselt. Wie onderaan de pagina blijft scrollen, opent de pijler die openstaat: het beeld groeit en
   vult het scherm, daarna opent de pagina van die pijler. Klikken op het beeld doet hetzelfde. */
(() => {
    const dock = document.querySelector('.pillar-dock');
    if (!dock) return;
    const tabs = [...dock.querySelectorAll('.pillar-dock__tab')];
    const stage = dock.querySelector('.pillar-dock__stage');
    const media = dock.querySelector('.pillar-dock__media');
    const video = media.querySelector('video');
    const title = dock.querySelector('.pillar-dock__title');
    const text = dock.querySelector('.pillar-dock__text');

    const NEEDED = 1300;     // hoeveel je moet doorscrollen voordat de pijler opent
    const DWELL = 450;       // eerst even onderaan zijn
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = 0, shown = 0, lastPull = 0, frame = 0, opening = false, touchY = null, bottomSince = 0, active = 0;

    const select = (index, focus) => {
        active = index;
        const tab = tabs[index];
        tabs.forEach((item, i) => {
            item.setAttribute('aria-selected', String(i === index));
            item.tabIndex = i === index ? 0 : -1;
        });
        stage.href = tab.dataset.href;
        // even wegfaden, dan het nieuwe beeld en de nieuwe tekst erin
        stage.classList.add('is-switching');
        setTimeout(() => {
            title.textContent = tab.dataset.title;
            text.textContent = tab.dataset.text;
            video.poster = tab.dataset.poster;
            video.src = tab.dataset.video;
            video.play().catch(() => {});
            stage.classList.remove('is-switching');
        }, 180);
        if (focus) tab.focus();
    };
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => { if (index !== active) select(index); });
        tab.addEventListener('keydown', event => {
            if (event.key === 'ArrowRight') select((index + 1) % tabs.length, true);
            if (event.key === 'ArrowLeft') select((index + tabs.length - 1) % tabs.length, true);
        });
    });

    // Video speelt alleen als het blok in beeld is.
    new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { if (!video.getAttribute('src')) video.src = tabs[active].dataset.video; video.play().catch(() => {}); }
            else video.pause();
        });
    }, { threshold: 0.2 }).observe(media);

    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const paint = () => {
        const a = ease(shown);
        media.style.transform = `translate3d(0, ${(-18 * a).toFixed(1)}px, 0) scale(${(1 + 0.12 * a).toFixed(4)})`;
        dock.style.setProperty('--dock-progress', shown.toFixed(3));
        dock.classList.toggle('is-pulling', shown > 0.01);
    };
    const open = () => {
        if (opening) return;
        opening = true;
        if (reduced) { window.location.href = stage.href; return; }
        const rect = media.getBoundingClientRect();
        const cover = document.createElement('div');
        cover.className = 'pillar-dock-opening';
        cover.style.backgroundImage = `url("${tabs[active].dataset.poster}")`;
        Object.assign(cover.style, { top: `${rect.top}px`, left: `${rect.left}px`, width: `${rect.width}px`, height: `${rect.height}px` });
        document.body.append(cover);
        cover.getBoundingClientRect();
        Object.assign(cover.style, { top: '0px', left: '0px', width: '100vw', height: '100vh' });
        setTimeout(() => { window.location.href = stage.href; }, 640);
    };
    const tick = now => {
        if (opening) { frame = 0; return; }
        if (now - lastPull > 200 && progress > 0) progress = Math.max(0, progress - 0.035);   // zakt terug als je stopt
        const next = shown + (progress - shown) * 0.14;
        shown = Math.abs(progress - next) < 0.0015 ? progress : next;
        paint();
        if (progress >= 1 && shown > 0.9 && now - lastPull < 400) { open(); frame = 0; return; }
        frame = shown !== progress || progress > 0 ? requestAnimationFrame(tick) : 0;
    };
    const pull = distance => {
        if (opening || distance <= 0 || !atBottom()) return;
        if (!bottomSince || performance.now() - bottomSince < DWELL) return;
        lastPull = performance.now();
        progress = Math.min(1, progress + distance / NEEDED);
        if (!frame) frame = requestAnimationFrame(tick);
    };

    // De wiel-luisteraar mag scrollen tegenhouden en staat daarom alleen aan zolang je onderaan bent.
    const onWheel = event => {
        if (!atBottom() || event.deltaY <= 0) return;
        event.preventDefault();
        pull(event.deltaY);
    };
    let wheelOn = false;
    const arm = () => {
        const bottom = atBottom();
        if (bottom && !bottomSince) bottomSince = performance.now();
        if (!bottom) bottomSince = 0;
        dock.classList.toggle('is-armed', bottom);
        if (bottom && !wheelOn) { window.addEventListener('wheel', onWheel, { passive: false }); wheelOn = true; }
        if (!bottom && wheelOn) { window.removeEventListener('wheel', onWheel); wheelOn = false; }
    };
    window.addEventListener('scroll', arm, { passive: true });
    arm();
    window.addEventListener('touchstart', event => { touchY = atBottom() ? event.touches[0]?.clientY ?? null : null; }, { passive: true });
    window.addEventListener('touchmove', event => {
        if (touchY === null) return;
        const y = event.touches[0]?.clientY ?? touchY;
        pull((touchY - y) * 1.6);
        touchY = y;
    }, { passive: true });
    window.addEventListener('keydown', event => {
        if (['ArrowDown', 'PageDown', ' '].includes(event.key) && atBottom() && !event.target.closest('.pillar-dock__tab')) pull(event.key === 'ArrowDown' ? 120 : 360);
    });
    stage.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
        event.preventDefault();
        open();
    });
    window.addEventListener('pageshow', () => {
        document.querySelectorAll('.pillar-dock-opening').forEach(el => el.remove());
        opening = false; progress = 0; shown = 0; paint();
    });
})();
