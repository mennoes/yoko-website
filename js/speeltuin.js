/* Speeltuin: een eindeloos canvas met los werk uit data/speeltuin.js. De tegels staan in kolommen die
   in beide richtingen doorlopen; slepen, scrollen en de pijltjestoetsen verschuiven het vlak.
   Onder elke tegel staat het project met een korte regel. Een klik zonder slepen opent het werk groot. */
(() => {
    const stage = document.getElementById('playground');
    const canvas = document.getElementById('playgroundCanvas');
    const items = Array.isArray(window.YOKO_SPEELTUIN) ? window.YOKO_SPEELTUIN : [];
    if (!stage || !canvas) return;
    if (!items.length) { document.body.classList.add('is-empty'); return; }

    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    // Te weinig werk voor een vol vlak? Dan herhalen we de reeks, zodat het canvas nergens leeg is.
    const MIN_TILES = 24;
    const list = [];
    while (list.length < Math.max(MIN_TILES, items.length)) list.push(...items);
    canvas.innerHTML = list.map(item => {
        const media = item.type === 'video'
            ? `<video muted loop playsinline preload="none"${item.poster ? ` poster="${escape(item.poster)}"` : ''} data-src="${escape(item.src)}"></video>`
            : `<img src="${escape(item.src)}" alt="" draggable="false">`;
        return `<figure class="pg-tile" tabindex="0" data-src="${escape(item.src)}" data-type="${escape(item.type || 'image')}" data-ratio="${(item.h || 9) / (item.w || 16)}">
            <span class="pg-tile__media">${media}</span>
            <figcaption><strong>${escape(item.project)}</strong><span>${escape(item.text)}</span></figcaption>
        </figure>`;
    }).join('');
    const tiles = [...canvas.querySelectorAll('.pg-tile')];

    const dialog = document.getElementById('playgroundDialog');
    const GAP = 20, CAPTION = 58;
    let cols = 6, colWidth = 0, patternWidth = 0;
    let layout = [], colHeights = [];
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
            const col = index % cols;
            const mediaHeight = Math.round(colWidth * Number(tile.dataset.ratio));
            const h = mediaHeight + CAPTION;
            const entry = { col, top: colHeights[col], h };
            colHeights[col] += h + GAP;
            tile.style.width = `${colWidth}px`;
            tile.querySelector('.pg-tile__media').style.height = `${mediaHeight}px`;
            return entry;
        });
        // Elke kolom moet hoger zijn dan het scherm plus één tegel.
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
            // Video's laden en spelen alleen zolang ze in beeld zijn.
            const video = tile.querySelector('video');
            if (!video) return;
            if (visible) {
                if (!video.getAttribute('src')) video.src = video.dataset.src;
                if (video.paused) video.play().catch(() => {});
            } else if (!video.paused) {
                video.pause();
            }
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

    const openTile = tile => {
        if (!dialog || !tile) return;
        const holder = dialog.querySelector('.pg-dialog__media');
        const isVideo = tile.dataset.type === 'video';
        holder.innerHTML = isVideo
            ? `<video src="${escape(tile.dataset.src)}" controls autoplay loop playsinline></video>`
            : `<img src="${escape(tile.dataset.src)}" alt="">`;
        dialog.querySelector('.pg-dialog__caption strong').textContent = tile.querySelector('figcaption strong').textContent;
        dialog.querySelector('.pg-dialog__caption span').textContent = tile.querySelector('figcaption span').textContent;
        dialog.showModal();
    };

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
    const release = event => {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove('is-dragging');
        // Loslaten zonder te slepen telt als klik: het werk onder de muis opent groot.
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
        if (dialog?.open) return;
        if (event.key === 'Enter' && document.activeElement?.classList.contains('pg-tile')) { openTile(document.activeElement); return; }
        const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[event.key];
        if (!step) return;
        event.preventDefault();
        x += step[0]; y += step[1];
        render();
    });
    dialog?.querySelector('.pg-dialog__close').addEventListener('click', () => dialog.close());
    dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog?.addEventListener('close', () => { dialog.querySelector('.pg-dialog__media').innerHTML = ''; });

    document.body.classList.add('is-canvas');
    build();
    window.addEventListener('resize', build, { passive: true });
})();
