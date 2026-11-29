/* Vervolgcases onder een case. Wie aan het einde van de pagina blijft scrollen, opent de linker case:
   die komt mee en groeit, en opent daarna met een schermvullende overgang. Klikken werkt gewoon. */
(() => {
    const section = document.querySelector('.next-cases');
    const auto = section?.querySelector('[data-next-auto]');
    if (!section || !auto) return;

    const NEEDED = 720;      // hoeveel je moet doorscrollen voordat de case opent
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = 0, lastPull = 0, frame = 0, opening = false, touchY = null;

    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const render = () => {
        section.style.setProperty('--next-progress', progress.toFixed(3));
        section.classList.toggle('is-pulling', progress > 0.01);
    };
    const settle = now => {
        // Stop je met scrollen, dan zakt de case rustig terug.
        if (opening) return;
        if (now - lastPull > 260 && progress > 0) progress = Math.max(0, progress - 0.035);
        render();
        frame = progress > 0 ? requestAnimationFrame(settle) : 0;
    };
    const open = link => {
        if (opening) return;
        opening = true;
        const image = link.querySelector('img');
        if (reduced || !image) { window.location.href = link.href; return; }
        const rect = image.getBoundingClientRect();
        const cover = image.cloneNode();
        cover.className = 'next-case-opening';
        cover.removeAttribute('loading');
        Object.assign(cover.style, { top: `${rect.top}px`, left: `${rect.left}px`, width: `${rect.width}px`, height: `${rect.height}px` });
        document.body.append(cover);
        cover.getBoundingClientRect(); // startpositie vastleggen voordat de overgang begint
        Object.assign(cover.style, { top: '0px', left: '0px', width: '100vw', height: '100vh' });
        setTimeout(() => { window.location.href = link.href; }, 640);
    };
    const pull = distance => {
        if (opening || distance <= 0 || !atBottom()) return;
        lastPull = performance.now();
        progress = Math.min(1, progress + distance / NEEDED);
        render();
        if (!frame) frame = requestAnimationFrame(settle);
        if (progress >= 1) open(auto);
    };

    window.addEventListener('scroll', () => section.classList.toggle('is-armed', atBottom()), { passive: true });
    window.addEventListener('wheel', event => {
        if (!atBottom() || event.deltaY <= 0) return;
        event.preventDefault();
        pull(event.deltaY);
    }, { passive: false });
    window.addEventListener('touchstart', event => { touchY = atBottom() ? event.touches[0]?.clientY ?? null : null; }, { passive: true });
    window.addEventListener('touchmove', event => {
        if (touchY === null) return;
        const y = event.touches[0]?.clientY ?? touchY;
        pull((touchY - y) * 2.2);
        touchY = y;
    }, { passive: true });
    window.addEventListener('keydown', event => {
        if (['ArrowDown', 'PageDown', ' '].includes(event.key) && atBottom()) pull(event.key === 'ArrowDown' ? 120 : 360);
    });
    section.querySelectorAll('.next-case').forEach(link => link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
        event.preventDefault();
        open(link);
    }));
    // Terug via de browserknop: overgang opruimen zodat de pagina weer bruikbaar is.
    window.addEventListener('pageshow', () => {
        document.querySelectorAll('.next-case-opening').forEach(el => el.remove());
        opening = false; progress = 0; render();
    });
})();
