/* Speeltuin: een eindeloos canvas met los werk uit data/speeltuin.js. De tegels staan in kolommen die
   in beide richtingen doorlopen; slepen, scrollen en de pijltjestoetsen verschuiven het vlak.
   Uitzoomen kan met de knoppen, met ctrl/cmd + scrollen, met knijpen op een trackpad of touchscreen
   en met de toetsen + en -. Een klik zonder slepen opent het werk groot, in de volledige versie. */
(() => {
    const stage = document.getElementById('playground');
    const canvas = document.getElementById('playgroundCanvas');
    const items = Array.isArray(window.YOKO_SPEELTUIN) ? window.YOKO_SPEELTUIN : [];
    if (!stage || !canvas) return;
    if (!items.length) { document.body.classList.add('is-empty'); return; }

    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const ZOOM_MIN = 0.4, ZOOM_MAX = 1;
    const PLAY_FROM = 0.7;      // verder uitgezoomd staan er te veel tegels in beeld om allemaal te laten spelen
    const GAP = 20, CAPTION = 58;
    const baseCol = () => {
        const width = window.innerWidth;
        return Math.max(width < 700 ? 190 : 280, Math.ceil(width / ((width < 700 ? 4 : 6) - 2.2)));
    };
    // Genoeg tegels om ook helemaal uitgezoomd het hele vlak te vullen; de reeks herhaalt zich daarvoor.
    const needed = () => {
        const col = baseCol();
        const cols = Math.ceil(window.innerWidth / ZOOM_MIN / (col + GAP)) + 2;
        const rows = Math.ceil(window.innerHeight / ZOOM_MIN / (col * 0.56 + CAPTION + GAP)) + 3;
        return cols * rows;
    };
    // De tegels zijn lege houders; welke tegel welk project toont, hangt af van de indeling (zie build).
    // Welke projecten nu meedoen: alles, of alleen één pijler (zie setFilter).
    let pool = items.map((_, index) => index);
    const target = Math.max(24, needed());
    canvas.innerHTML = new Array(target).fill(
        '<figure class="pg-tile" tabindex="0" data-item="-1"><span class="pg-tile__media"></span><figcaption><strong></strong><span></span></figcaption></figure>'
    ).join('');
    const fill = (tile, position) => {
        if (Number(tile.dataset.item) === position) return;
        const item = items[position];
        tile.dataset.item = position;
        tile.dataset.ratio = (item.h || 9) / (item.w || 16);
        tile.querySelector('.pg-tile__media').innerHTML = item.type === 'video'
            ? `<video muted loop playsinline preload="none"${item.poster ? ` poster="${escape(item.poster)}"` : ''} data-src="${escape(item.src)}"></video>`
            : `<img src="${escape(item.src)}" alt="" draggable="false">`;
        tile.querySelector('figcaption strong').textContent = item.project;
        tile.querySelector('figcaption span').textContent = item.text;
    };
    const tiles = [...canvas.querySelectorAll('.pg-tile')];

    const dialog = document.getElementById('playgroundDialog');
    const zoomOut = document.getElementById('playgroundZoomOut');
    const zoomIn = document.getElementById('playgroundZoomIn');
    let cols = 6, colWidth = 0, patternWidth = 0;
    let layout = [], colHeights = [];
    let x = 0, y = 0, vx = 0, vy = 0, frame = 0, zoom = 1;
    let dragging = false, moved = 0, lastX = 0, lastY = 0, lastTime = 0;
    const pointers = new Map();
    let pinchDistance = 0, hovered = null;

    const mod = (value, size) => ((value % size) + size) % size;

    const build = () => {
        const width = stage.clientWidth / zoom, height = stage.clientHeight / zoom;
        colWidth = baseCol();
        // Het patroon is altijd breder dan wat er in beeld is, zodat een tegel nooit twee keer naast zichzelf staat.
        cols = Math.max(stage.clientWidth < 700 ? 4 : 6, Math.ceil(width / (colWidth + GAP)) + 2);
        patternWidth = cols * (colWidth + GAP);
        colHeights = new Array(cols).fill(0);
        // Elke kolom loopt de projecten op volgorde af en begint een flink stuk verder dan de kolom ernaast.
        // Zo staat hetzelfde project nooit vlak naast of onder zichzelf, op elk zoomniveau.
        const count = pool.length;
        const rows = Math.max(3, Math.min(Math.floor(tiles.length / cols),
            Math.ceil(height / (colWidth * 0.56 + CAPTION + GAP)) + 3));
        const shift = Math.max(1, Math.round(count * 0.38));
        layout = new Array(tiles.length).fill(null);
        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows; row++) {
                const index = col * rows + row;
                const tile = tiles[index];
                fill(tile, pool[(col * shift + row) % count]);
                const mediaHeight = Math.round(colWidth * Number(tile.dataset.ratio));
                const h = mediaHeight + CAPTION;
                layout[index] = { col, top: colHeights[col], h };
                colHeights[col] += h + GAP;
                tile.style.width = `${colWidth}px`;
                tile.querySelector('.pg-tile__media').style.height = `${mediaHeight}px`;
            }
        }
        colHeights = colHeights.map(total => Math.max(total, height + colWidth * 1.4));
        render();
    };

    const render = () => {
        const width = stage.clientWidth / zoom, height = stage.clientHeight / zoom;
        canvas.style.transform = `scale(${zoom})`;
        layout.forEach((entry, index) => {
            if (!entry) { tiles[index].style.visibility = 'hidden'; tiles[index].querySelector('video')?.pause(); return; }
            const stagger = entry.col % 2 ? colHeights[entry.col] * 0.37 : 0;   // kolommen verspringen
            const left = mod(entry.col * (colWidth + GAP) + x + colWidth, patternWidth) - colWidth;
            const top = mod(entry.top + stagger + y + entry.h, colHeights[entry.col]) - entry.h;
            const visible = left < width && top < height;
            const tile = tiles[index];
            tile.style.transform = `translate3d(${left}px, ${top}px, 0)`;
            tile.style.visibility = visible ? 'visible' : 'hidden';
            // Video's laden en spelen alleen zolang ze in beeld zijn. Ver uitgezoomd speelt alleen de tegel onder de muis.
            const video = tile.querySelector('video');
            if (!video) return;
            if (visible && (zoom >= PLAY_FROM || tile === hovered)) {
                if (!video.getAttribute('src')) video.src = video.dataset.src;
                if (video.paused) video.play().catch(() => {});
            } else if (!video.paused) {
                video.pause();
            }
        });
        if (zoomOut) zoomOut.disabled = zoom <= ZOOM_MIN + 0.001;
        if (zoomIn) zoomIn.disabled = zoom >= ZOOM_MAX - 0.001;
    };

    // Zoomen rond een punt op het scherm: wat daar staat, blijft daar staan.
    const setZoom = (next, anchorX = stage.clientWidth / 2, anchorY = stage.clientHeight / 2) => {
        next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
        if (Math.abs(next - zoom) < 0.0005) return;
        x += anchorX / next - anchorX / zoom;
        y += anchorY / next - anchorY / zoom;
        zoom = next;
        build();
    };
    let zoomFrame = 0;
    const zoomTo = goal => {
        // Knoppen en toetsen zoomen vloeiend in een paar stappen.
        cancelAnimationFrame(zoomFrame);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setZoom(goal); return; }
        const step = () => {
            const delta = goal - zoom;
            if (Math.abs(delta) < 0.004) { setZoom(goal); return; }
            setZoom(zoom + delta * 0.22);
            zoomFrame = requestAnimationFrame(step);
        };
        step();
    };
    const clampZoom = value => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, value));

    const glide = () => {
        // Na het loslaten schuift het vlak nog even door.
        x += vx; y += vy;
        vx *= 0.94; vy *= 0.94;
        render();
        frame = Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05 ? requestAnimationFrame(glide) : 0;
    };
    const stopGlide = () => { if (frame) cancelAnimationFrame(frame); frame = 0; };

    // Groot bekijken toont de volledige versie, met geluid. Heeft een project meerdere video's,
    // dan is het een carrousel: pijlen, puntjes, pijltjestoetsen, en na afloop door naar de volgende.
    let slides = [], slide = 0, current = null;
    const holder = dialog?.querySelector('.pg-dialog__media');
    const nav = dialog?.querySelector('.pg-dialog__nav');
    const showSlide = index => {
        slide = (index + slides.length) % slides.length;
        const entry = slides[slide];
        const many = slides.length > 1;
        holder.innerHTML = current.type === 'video'
            ? `<video src="${escape(entry.src)}" controls autoplay playsinline${many || current.full ? '' : ' loop'}></video>`
            : `<img src="${escape(entry.src)}" alt="">`;
        if (many) holder.querySelector('video')?.addEventListener('ended', () => showSlide(slide + 1));
        dialog.querySelector('.pg-dialog__caption span').textContent = many && entry.label ? entry.label : current.text;
        if (nav) {
            nav.hidden = !many;
            nav.querySelector('.pg-dialog__count').textContent = `${slide + 1} / ${slides.length}`;
            nav.querySelector('.pg-dialog__dots').innerHTML = slides.map((_, i) => `<button type="button" data-slide="${i}" aria-label="Video ${i + 1}"${i === slide ? ' aria-current="true"' : ''}></button>`).join('');
        }
    };
    const openTile = tile => {
        if (!dialog || !tile) return;
        current = items[Number(tile.dataset.item)];
        if (!current) return;
        slides = Array.isArray(current.slides) && current.slides.length ? current.slides : [{ src: current.full || current.src }];
        dialog.querySelector('.pg-dialog__caption strong').textContent = current.project;
        dialog.showModal();
        showSlide(0);
    };
    nav?.addEventListener('click', event => {
        const dot = event.target.closest('[data-slide]');
        if (dot) showSlide(Number(dot.dataset.slide));
        else if (event.target.closest('.pg-dialog__prev')) showSlide(slide - 1);
        else if (event.target.closest('.pg-dialog__next')) showSlide(slide + 1);
    });
    dialog?.addEventListener('keydown', event => {
        if (slides.length < 2) return;
        if (event.key === 'ArrowRight') { event.preventDefault(); showSlide(slide + 1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); showSlide(slide - 1); }
    });

    const isControl = target => target.closest('.pg__back, .pg__zoom, .pg__filters');
    stage.addEventListener('pointerdown', event => {
        if (event.button || isControl(event.target)) return;
        stopGlide();
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        stage.setPointerCapture(event.pointerId);
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            pinchDistance = Math.hypot(a[0] - b[0], a[1] - b[1]);
            dragging = false; moved = 99;
            return;
        }
        dragging = true; moved = 0; vx = vy = 0;
        lastX = event.clientX; lastY = event.clientY; lastTime = performance.now();
        stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', event => {
        if (pointers.has(event.pointerId)) pointers.set(event.pointerId, [event.clientX, event.clientY]);
        if (pointers.size === 2 && pinchDistance) {
            const [a, b] = [...pointers.values()];
            const distance = Math.hypot(a[0] - b[0], a[1] - b[1]);
            setZoom(zoom * distance / pinchDistance, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
            pinchDistance = distance;
            return;
        }
        if (!dragging) {
            // Ver uitgezoomd: de tegel onder de muis komt tot leven.
            const tile = event.target.closest?.('.pg-tile') || null;
            if (tile !== hovered) { hovered = tile; if (zoom < PLAY_FROM) render(); }
            return;
        }
        const dx = (event.clientX - lastX) / zoom, dy = (event.clientY - lastY) / zoom;
        const now = performance.now(), dt = Math.max(1, now - lastTime);
        x += dx; y += dy; moved += Math.abs(event.clientX - lastX) + Math.abs(event.clientY - lastY);
        vx = dx / dt * 16; vy = dy / dt * 16;
        lastX = event.clientX; lastY = event.clientY; lastTime = now;
        render();
    });
    const release = event => {
        pointers.delete(event.pointerId);
        if (pointers.size < 2) pinchDistance = 0;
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
        if (event.ctrlKey || event.metaKey) {
            // Knijpen op een trackpad komt binnen als ctrl + scrollen.
            setZoom(zoom * Math.exp(-event.deltaY * 0.01), event.clientX, event.clientY);
            return;
        }
        x -= event.deltaX / zoom; y -= event.deltaY / zoom;
        render();
    }, { passive: false });
    window.addEventListener('keydown', event => {
        if (dialog?.open) return;
        if (event.key === 'Enter' && document.activeElement?.classList.contains('pg-tile')) { openTile(document.activeElement); return; }
        if (event.key === '-' || event.key === '_') { zoomTo(clampZoom(zoom - 0.2)); return; }
        if (event.key === '+' || event.key === '=') { zoomTo(clampZoom(zoom + 0.2)); return; }
        const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[event.key];
        if (!step) return;
        event.preventDefault();
        x += step[0] / zoom; y += step[1] / zoom;
        render();
    });
    zoomOut?.addEventListener('click', () => zoomTo(clampZoom(zoom - 0.3)));
    zoomIn?.addEventListener('click', () => zoomTo(clampZoom(zoom + 0.3)));
    dialog?.querySelector('.pg-dialog__close').addEventListener('click', () => dialog.close());
    dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog?.addEventListener('close', () => { dialog.querySelector('.pg-dialog__media').innerHTML = ''; });

    // Filter op pijler. De projecten die niet meedoen krimpen weg, van het midden naar buiten;
    // daarna schuift de gekozen groep opnieuw het beeld in.
    const filters = [...document.querySelectorAll('.pg__filters [data-cat]')];
    let activeCat = 'all', switching = 0;
    const distance = tile => {
        const r = tile.getBoundingClientRect();
        return Math.hypot(r.left + r.width / 2 - stage.clientWidth / 2, r.top + r.height / 2 - stage.clientHeight / 2);
    };
    const setFilter = cat => {
        if (cat === activeCat) return;
        const next = items.map((_, index) => index).filter(index => cat === 'all' || items[index].cat === cat);
        if (!next.length) return;
        activeCat = cat;
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cat === cat)));
        stopGlide();
        clearTimeout(switching);
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pool = next; build(); return; }
        const keep = new Set(next);
        const shown = tiles.filter(tile => tile.style.visibility === 'visible');
        shown.forEach(tile => {
            tile.style.transitionDelay = `${Math.round(distance(tile) * 0.22)}ms`;
            tile.classList.add(keep.has(Number(tile.dataset.item)) ? 'is-kept' : 'is-out');
        });
        switching = setTimeout(() => {
            pool = next;
            tiles.forEach(tile => { tile.style.transitionDelay = '0ms'; tile.classList.remove('is-out', 'is-kept'); tile.classList.add('is-in-start'); });
            build();
            canvas.getBoundingClientRect();   // beginstand vastleggen voordat de tegels binnenkomen
            tiles.forEach(tile => {
                if (tile.style.visibility === 'visible') tile.style.transitionDelay = `${Math.round(distance(tile) * 0.3)}ms`;
                tile.classList.remove('is-in-start');
            });
            switching = setTimeout(() => tiles.forEach(tile => { tile.style.transitionDelay = '0ms'; }), 1200);
        }, 620);
    };
    filters.forEach(button => button.addEventListener('click', () => setFilter(button.dataset.cat)));
    const wanted = new URLSearchParams(window.location.search).get('cat');
    if (wanted && filters.some(button => button.dataset.cat === wanted)) {
        pool = items.map((_, index) => index).filter(index => items[index].cat === wanted);
        activeCat = wanted;
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cat === wanted)));
    }

    document.body.classList.add('is-canvas');
    build();
    window.addEventListener('resize', build, { passive: true });
})();
