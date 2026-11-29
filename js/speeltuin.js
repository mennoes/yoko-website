/* Speeltuin: een eindeloos canvas. De tegels staan in kolommen die in beide richtingen doorlopen;
   slepen, scrollen en de pijltjestoetsen verschuiven het vlak. Een klik zonder slepen opent het beeld groot. */
(() => {
    const stage = document.getElementById('playground');
    const canvas = document.getElementById('playgroundCanvas');
    const tiles = canvas ? [...canvas.querySelectorAll('.pg-tile')] : [];
    if (!stage || !tiles.length) return;

    const dialog = document.getElementById('playgroundDialog');
    const GAP = 20;
    let cols = 6, colWidth = 0, patternWidth = 0;
    let layout = [];            // per tegel: kolom, positie in de kolom, breedte en hoogte
    let colHeights = [];
    let x = 0, y = 0, vx = 0, vy = 0, frame = 0;
    let dragging = false, moved = 0, lastX = 0, lastY = 0, lastTime = 0;

    const mod = (value, size) => ((value % size) + size) % size;

    const build = () => {
        const width = stage.clientWidth, height = stage.clientHeight;
        cols = width < 700 ? 4 : 6;
        // Het patroon is altijd breder dan het scherm, zodat een tegel nooit twee keer in beeld is.
        colWidth = Math.max(width < 700 ? 190 : 280, Math.ceil(width / (cols - 2.2)));
        patternWidth = cols * (colWidth + GAP);
        colHeights = new Array(cols).fill(0);
        layout = tiles.map((tile, index) => {
            const image = tile.querySelector('img');
            const ratio = (Number(image.getAttribute('height')) || 3) / (Number(image.getAttribute('width')) || 4);
            const col = index % cols;
            const h = Math.round(colWidth * ratio);
            const entry = { col, top: colHeights[col], w: colWidth, h };
            colHeights[col] += h + GAP;
            tile.style.width = `${colWidth}px`;
            tile.style.height = `${h}px`;
            return entry;
        });
        // Elke kolom moet hoger zijn dan het scherm plus één tegel, anders rekt de tussenruimte mee.
        colHeights = colHeights.map(total => Math.max(total, height + colWidth * 1.4));
        render();
    };

    const render = () => {
        const width = stage.clientWidth, height = stage.clientHeight;
        layout.forEach((entry, index) => {
            const stagger = entry.col % 2 ? colHeights[entry.col] * 0.37 : 0;   // kolommen verspringen
            const left = mod(entry.col * (colWidth + GAP) + x + colWidth, patternWidth) - colWidth;
            const top = mod(entry.top + stagger + y + entry.h, colHeights[entry.col]) - entry.h;
            const visible = left < width && top < height;
            const tile = tiles[index];
            tile.style.transform = `translate3d(${left}px, ${top}px, 0)`;
            tile.style.visibility = visible ? 'visible' : 'hidden';
        });
    };

    const glide = () => {
        // Na het loslaten schuift het vlak nog even door.
        x += vx; y += vy;
        vx *= 0.94; vy *= 0.94;
        render();
        frame = Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05 ? requestAnimationFrame(glide) : 0;
    };
    const stopGlide = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };

    stage.addEventListener('pointerdown', event => {
        if (event.button || event.target.closest('.pg__back')) return;
        stopGlide();
        dragging = true; moved = 0; vx = vy = 0;
        lastX = event.clientX; lastY = event.clientY; lastTime = performance.now();
        stage.classList.add('is-dragging');
        stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove', event => {
        if (!dragging) return;
        const dx = event.clientX - lastX, dy = event.clientY - lastY;
        const now = performance.now(), dt = Math.max(1, now - lastTime);
        x += dx; y += dy; moved += Math.abs(dx) + Math.abs(dy);
        vx = dx / dt * 16; vy = dy / dt * 16;
        lastX = event.clientX; lastY = event.clientY; lastTime = now;
        render();
    });
    const openTile = tile => {
        if (!dialog || !tile) return;
        const image = tile.querySelector('img');
        const big = dialog.querySelector('img');
        big.src = image.currentSrc || image.src;
        big.alt = image.alt;
        dialog.querySelector('.pg-dialog__caption strong').textContent = tile.dataset.client;
        dialog.querySelector('.pg-dialog__caption span').textContent = tile.dataset.what;
        dialog.querySelector('.pg-dialog__caption a').href = tile.getAttribute('href');
        dialog.showModal();
    };
    const release = event => {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove('is-dragging');
        // Loslaten zonder te slepen telt als klik: het beeld onder de muis opent groot.
        if (moved <= 6 && event.type === 'pointerup') {
            vx = vy = 0;
            openTile(document.elementFromPoint(event.clientX, event.clientY)?.closest('.pg-tile'));
            return;
        }
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) frame = requestAnimationFrame(glide);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('wheel', event => {
        event.preventDefault();
        stopGlide();
        x -= event.deltaX; y -= event.deltaY;
        render();
    }, { passive: false });
    window.addEventListener('keydown', event => {
        const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[event.key];
        if (!step || dialog?.open) return;
        event.preventDefault();
        x += step[0]; y += step[1];
        render();
    });

    // Een klik zonder slepen opent het beeld groot; na slepen gebeurt er niets.
    // De tegels zijn links naar hun case; op het canvas opent een klik het beeld (zie release),
    // en met het toetsenbord doet Enter hetzelfde.
    tiles.forEach(tile => {
        tile.addEventListener('click', event => event.preventDefault());
        tile.addEventListener('keydown', event => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            openTile(tile);
        });
    });
    dialog?.querySelector('.pg-dialog__close').addEventListener('click', () => dialog.close());
    dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

    document.body.classList.add('is-canvas');
    // Alles moet meteen kunnen laden: tegels komen van alle kanten in beeld.
    tiles.forEach(tile => tile.querySelector('img').removeAttribute('loading'));
    build();
    window.addEventListener('resize', build, { passive: true });
})();
