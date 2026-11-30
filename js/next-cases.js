/* Vervolgcases onder een case. Wie aan het einde van de pagina blijft scrollen, opent een van de twee:
   de case onder de muis. Die groeit en komt naar je toe, de andere wijkt. Beweeg je de muis naar de
   andere kant, dan neemt die case het over. Op een touchscreen (geen muis) is het de linker.
   Aan het eind vult het beeld het scherm en opent de case. Klikken werkt gewoon. */
(() => {
    const section = document.querySelector('.next-cases');
    const cards = section ? [...section.querySelectorAll('.next-case')] : [];
    if (!section || !cards.length) return;

    const NEEDED = 1500;     // hoeveel je moet doorscrollen voordat de case opent
    const DWELL = 450;       // eerst even onderaan zijn: wie gewoon uitscrolt, opent niets
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let progress = 0, lastPull = 0, frame = 0, opening = false, touchY = null, bottomSince = 0;
    let target = 0;                         // welke kaart nu "aan de beurt" is
    const amount = cards.map(() => 0);      // hoe ver elke kaart is uitgeklapt; loopt soepel achter progress aan

    // Elke kaart krijgt het label en de voortgangsbalk; alleen op de gekozen kaart zijn ze zichtbaar.
    cards.forEach(card => {
        const media = card.querySelector('.next-case__media');
        if (media && !media.querySelector('.next-case__hint')) {
            media.insertAdjacentHTML('beforeend', '<span class="next-case__hint" aria-hidden="true">Blijf scrollen om te openen</span>');
        }
        if (media && !media.querySelector('.next-case__progress')) {
            media.insertAdjacentHTML('beforeend', '<span class="next-case__progress" aria-hidden="true"><i></i></span>');
        }
    });

    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
    const ease = t => 1 - Math.pow(1 - t, 3);
    const setTarget = index => {
        if (index === target || opening) return;
        target = index;
        cards.forEach((card, i) => card.classList.toggle('is-target', i === target));
        if (!frame) frame = requestAnimationFrame(tick);
    };

    const paint = () => {
        const box = section.getBoundingClientRect();
        cards.forEach((card, i) => {
            const a = ease(amount[i]);
            const other = cards.length > 1 ? ease(amount[i === 0 ? 1 : 0]) : 0;
            // de gekozen kaart schuift naar het midden van het scherm en groeit
            const left = card.offsetLeft, width = card.offsetWidth;
            const toCentre = (box.width / 2) - (left + width / 2);
            const x = toCentre * 0.42 * a + (i === 0 ? -1 : 1) * width * 0.07 * other;
            const y = -26 * a;
            const scale = 1 + 0.2 * a - 0.1 * other;
            card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
            card.style.opacity = (1 - 0.72 * other).toFixed(3);
            card.style.zIndex = a > other ? 2 : 1;
            card.style.setProperty('--case-progress', amount[i].toFixed(3));
        });
        section.classList.toggle('is-pulling', progress > 0.01);
    };

    const tick = now => {
        if (opening) { frame = 0; return; }
        // Stop je met scrollen, dan zakt het rustig terug.
        if (now - lastPull > 200 && progress > 0) progress = Math.max(0, progress - 0.035);
        let moving = false;
        cards.forEach((card, i) => {
            const goal = i === target ? progress : 0;
            const next = amount[i] + (goal - amount[i]) * 0.14;   // veert naar het doel toe
            amount[i] = Math.abs(goal - next) < 0.0015 ? goal : next;
            if (amount[i] !== goal) moving = true;
        });
        paint();
        if (progress >= 1 && amount[target] > 0.9 && now - lastPull < 400) { open(cards[target]); frame = 0; return; }
        frame = moving || progress > 0 ? requestAnimationFrame(tick) : 0;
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
        if (!bottomSince || performance.now() - bottomSince < DWELL) return;
        lastPull = performance.now();
        progress = Math.min(1, progress + distance / NEEDED);
        if (!frame) frame = requestAnimationFrame(tick);
        // pas openen als de kaart zelf ook zo ver is: wissel je net van kant, dan loopt hij eerst bij
        if (progress >= 1 && amount[target] > 0.9) open(cards[target]);
    };

    // Een wiel-luisteraar die scrollen mag tegenhouden, remt de hele pagina af: de browser moet dan bij
    // elke scrollbeweging op het script wachten. Daarom staat hij alleen aan zolang je helemaal onderaan bent.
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
        section.classList.toggle('is-armed', bottom);
        if (bottom && !wheelOn) { window.addEventListener('wheel', onWheel, { passive: false }); wheelOn = true; }
        if (!bottom && wheelOn) { window.removeEventListener('wheel', onWheel); wheelOn = false; }
    };
    window.addEventListener('scroll', arm, { passive: true });
    arm();
    cards[target].classList.add('is-target');

    // De muis bepaalt welke kaart: de kaart waar je boven hangt, anders de helft van het scherm.
    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || cards.length < 2) return;
        const over = event.target.closest?.('.next-case');
        if (over) { setTarget(cards.indexOf(over)); return; }
        const box = section.getBoundingClientRect();
        if (event.clientY >= box.top) setTarget(event.clientX < box.left + box.width / 2 ? 0 : 1);
    }, { passive: true });

    window.addEventListener('touchstart', event => { touchY = atBottom() ? event.touches[0]?.clientY ?? null : null; }, { passive: true });
    window.addEventListener('touchmove', event => {
        if (touchY === null) return;
        const y = event.touches[0]?.clientY ?? touchY;
        pull((touchY - y) * 1.6);
        touchY = y;
    }, { passive: true });
    window.addEventListener('keydown', event => {
        if (['ArrowDown', 'PageDown', ' '].includes(event.key) && atBottom()) pull(event.key === 'ArrowDown' ? 120 : 360);
        if (atBottom() && cards.length > 1 && event.key === 'ArrowLeft') setTarget(0);
        if (atBottom() && cards.length > 1 && event.key === 'ArrowRight') setTarget(1);
    });
    cards.forEach(link => link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
        event.preventDefault();
        open(link);
    }));
    // Terug via de browserknop: overgang opruimen zodat de pagina weer bruikbaar is.
    window.addEventListener('pageshow', () => {
        document.querySelectorAll('.next-case-opening').forEach(el => el.remove());
        opening = false; progress = 0; amount.fill(0); paint();
    });
})();
