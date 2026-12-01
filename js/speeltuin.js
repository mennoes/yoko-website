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
    // Genoeg houders om elk project minstens één keer in het patroon te zetten.
    const target = Math.max(24, needed(), items.length + 12);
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
        // De indeling is berekend voor helemaal uitgezoomd, zodat zoomen alleen schaalt en de stapel gelijk blijft.
        const width = stage.clientWidth / ZOOM_MIN, height = stage.clientHeight / ZOOM_MIN;
        colWidth = baseCol();
        // Het patroon is altijd breder dan wat er in beeld is, zodat een tegel nooit twee keer naast zichzelf staat.
        cols = Math.max(stage.clientWidth < 700 ? 4 : 6, Math.ceil(width / (colWidth + GAP)) + 2);
        patternWidth = cols * (colWidth + GAP);
        colHeights = new Array(cols).fill(0);
        // Elke kolom loopt de projecten op volgorde af en begint een flink stuk verder dan de kolom ernaast.
        // Zo staat hetzelfde project nooit vlak naast of onder zichzelf, op elk zoomniveau.
        const count = pool.length;
        // Elk project komt één keer voor voordat het patroon zich herhaalt: zoveel rijen als daarvoor nodig.
        const rows = Math.max(3, Math.min(Math.floor(tiles.length / cols),
            Math.max(Math.ceil(count / cols), Math.ceil(height / (colWidth * 0.56 + CAPTION + GAP)) + 3)));
        layout = new Array(tiles.length).fill(null);
        for (let col = 0; col < cols; col++) {
            for (let row = 0; row < rows; row++) {
                const index = col * rows + row;
                const tile = tiles[index];
                fill(tile, pool[(col * rows + row) % count]);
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
            // Bol: wat in het midden staat is groter; naar de randen toe schuift alles in en wordt het kleiner.
            const W = stage.clientWidth, H = stage.clientHeight;
            let sx = (left + colWidth / 2) * zoom - W / 2, sy = (top + entry.h / 2) * zoom - H / 2;
            tile._d = Math.hypot(sx, sy);
            let scale = 1;
            if (!reduceMotion) {
                const r = Math.min(1.5, tile._d / Math.hypot(W / 2, H / 2));
                const squeeze = 1 - 0.16 * r * r;
                sx *= squeeze; sy *= squeeze;
                scale = Math.max(0.5, 1.1 - 0.45 * r * r);
            }
            // Een groot geopend werk staat in het midden en duwt de rest naar buiten.
            if (expanded) {
                if (tile === expanded.tile) {
                    scale += (expanded.target - scale) * expanded.k;
                } else {
                    const d = Math.hypot(sx, sy) || 1, m = Math.min(W, H);
                    const push = expanded.k * m * 0.62 * Math.exp(-d / (m * 0.8));
                    sx += sx / d * push; sy += sy / d * push;
                }
            }
            const shownLeft = (sx + W / 2) / zoom - colWidth / 2, shownTop = (sy + H / 2) / zoom - entry.h / 2;
            tile.style.transform = `translate3d(${shownLeft.toFixed(1)}px, ${shownTop.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
            tile._left = left; tile._top = top; tile._h = entry.h;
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
        scheduleFocus();
    };

    // Focus: sta je even stil, dan komt de middelste tegel naar voren en wijkt de rest.
    // Blijf je staan, dan loopt er een balkje vol en opent hij vanzelf groot.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FOCUS_AFTER = 500, DWELL_START = 700, DWELL_OPEN = 2200;
    let focusTimer = 0, dwellTimer = 0, focused = null, autoOpen = true, expanded = null, expandFrame = 0;
    const clearFocus = () => {
        clearTimeout(focusTimer); clearTimeout(dwellTimer);
        if (focused) focused.classList.remove('is-focus', 'is-dwell');
        focused = null;
        canvas.classList.remove('has-focus');
    };
    const focusCenter = () => {
        if (dragging || dialog?.open || expanded) return;
        let best = null;
        tiles.forEach(tile => {
            if (tile.style.visibility === 'hidden' || tile.classList.contains('pg-ghost') || Number(tile.dataset.item) < 0) return;
            if (!best || tile._d < best._d) best = tile;
        });
        if (!best) return;
        focused = best;
        focused.classList.add('is-focus');
        canvas.classList.add('has-focus');
        if (!autoOpen || reduceMotion) return;
        dwellTimer = setTimeout(() => {
            if (!focused) return;
            focused.classList.add('is-dwell');
            dwellTimer = setTimeout(() => { if (focused && !dialog?.open) expandTile(focused); }, DWELL_OPEN);
        }, DWELL_START);
    };
    function scheduleFocus() {
        if (expanded) return;
        clearFocus();
        focusTimer = setTimeout(focusCenter, FOCUS_AFTER);
    }

    // Groot openen gebeurt op het canvas zelf: het werk schuift naar het midden, groeit en duwt de rest weg.
    const label = document.createElement('p');
    label.className = 'pg-expanded-label';
    label.innerHTML = '<strong></strong><span></span>';
    stage.parentElement.append(label);
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const animate = (ms, step, done) => {
        cancelAnimationFrame(expandFrame);
        const start = performance.now();
        const tick = now => {
            const t = Math.min(1, (now - start) / ms);
            step(reduceMotion ? 1 : ease(t));
            if (t < 1 && !reduceMotion) expandFrame = requestAnimationFrame(tick); else if (done) done();
        };
        expandFrame = requestAnimationFrame(tick);
    };
    const restoreVideo = tile => {
        const video = tile?.querySelector('video');
        if (!video || !tile._smallSrc) return;
        video.src = tile._smallSrc; video.muted = true; video.controls = false; video.play().catch(() => {});
        tile._smallSrc = null;
    };
    const collapse = (now = false) => {
        if (!expanded) return;
        const ex = expanded;
        restoreVideo(ex.tile);
        label.classList.remove('is-on');
        document.body.classList.remove('pg-is-expanded');
        const finish = () => { ex.tile.classList.remove('is-expanded'); canvas.classList.remove('has-expanded'); if (expanded === ex) expanded = null; render(); };
        if (now) { cancelAnimationFrame(expandFrame); expanded = null; finish(); return; }
        const k0 = ex.k;
        animate(450, e => { ex.k = k0 * (1 - e); render(); }, finish);
    };
    const expandTile = tile => {
        if (!tile || Number(tile.dataset.item) < 0 || expanded?.tile === tile) return;
        collapse(true);
        clearFocus();
        stopGlide();
        const item = items[Number(tile.dataset.item)];
        const W = stage.clientWidth, H = stage.clientHeight;
        const media = tile.querySelector('.pg-tile__media');
        const cx = (tile._left + colWidth / 2) * zoom - W / 2, cy = (tile._top + media.offsetHeight / 2) * zoom - H / 2;
        const target = Math.min(0.74 * W / (colWidth * zoom), 0.7 * H / (media.offsetHeight * zoom));
        const x0 = x, y0 = y, dx = -cx / zoom, dy = -cy / zoom;
        expanded = { tile, k: 0, target };
        tile.classList.add('is-expanded');
        canvas.classList.add('has-expanded');
        document.body.classList.add('pg-is-expanded');
        label.querySelector('strong').textContent = item.project || '';
        label.querySelector('span').textContent = item.text || '';
        label.classList.add('is-on');
        // De volledige versie speelt, met geluid als de browser dat toestaat.
        const video = tile.querySelector('video');
        const full = item.full || item.slides?.[0]?.src;
        if (video && full) {
            tile._smallSrc = video.getAttribute('src') || video.dataset.src;
            video.src = full; video.loop = true; video.muted = false;
            video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
        }
        animate(850, e => { x = x0 + dx * e; y = y0 + dy * e; expanded.k = e; render(); });
    };

    // Zoomen rond een punt op het scherm: wat daar staat, blijft daar staan.
    const setZoom = (next, anchorX = stage.clientWidth / 2, anchorY = stage.clientHeight / 2) => {
        next = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, next));
        if (Math.abs(next - zoom) < 0.0005) return;
        x += anchorX / next - anchorX / zoom;
        y += anchorY / next - anchorY / zoom;
        zoom = next;
        render();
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
        const playing = holder.querySelector('video');
        if (playing) playing.play().catch(() => { playing.muted = true; playing.play().catch(() => {}); });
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
        dragging = true; moved = 0; vx = vy = 0; autoOpen = true; clearFocus();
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
        if (expanded && moved > 6) collapse();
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
            const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest('.pg-tile');
            if (hit && hit === expanded?.tile) { const v = hit.querySelector('video'); if (v) { v.muted = !v.muted; v.play().catch(() => {}); } return; }
            if (hit) expandTile(hit); else collapse();
            return;
        }
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) frame = requestAnimationFrame(glide);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('wheel', event => {
        autoOpen = true;
        collapse();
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
        if (event.key === 'Escape' && expanded) { collapse(); return; }
        if (event.key === 'Enter' && document.activeElement?.classList.contains('pg-tile')) { expandTile(document.activeElement); return; }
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
    dialog?.addEventListener('close', () => { dialog.querySelector('.pg-dialog__media').innerHTML = ''; autoOpen = false; clearFocus(); scheduleFocus(); });

    // Filter op pijler, in één beweging. Projecten die blijven, houden hun eigen beeld: het middelste blijft
    // precies staan, de andere schuiven naar hun nieuwe plek. Wat wegvalt lost op, wat erbij komt verschijnt.
    const filters = [...document.querySelectorAll('.pg__filters [data-cat]')];
    let activeCat = 'all', switching = 0;
    const centre = (left, top, h) => Math.hypot((left + colWidth / 2) * zoom - stage.clientWidth / 2, (top + h / 2) * zoom - stage.clientHeight / 2);
    const settle = () => {
        canvas.querySelectorAll('.pg-ghost').forEach(ghost => ghost.remove());
        tiles.forEach(tile => { tile.style.transitionDelay = ''; tile.style.transition = ''; tile.style.translate = ''; tile.classList.remove('is-in-start'); });
    };
    const setFilter = cat => {
        if (cat === activeCat) return;
        const next = items.map((_, index) => index).filter(index => cat === 'all' || items[index].cat === cat);
        if (!next.length) return;
        activeCat = cat;
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cat === cat)));
        stopGlide();
        clearTimeout(switching);
        settle();
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pool = next; build(); return; }

        // Wat staat er nu in beeld, en met welk beeld-element?
        const keep = new Set(next);
        const old = tiles.filter(tile => tile.style.visibility === 'visible').map(tile => {
            const media = tile.querySelector('.pg-tile__media');
            return { item: Number(tile.dataset.item), left: tile._left, top: tile._top, h: media.offsetHeight,
                node: media.firstElementChild, used: false, far: centre(tile._left, tile._top, media.offsetHeight) };
        });
        tiles.forEach(tile => { tile.dataset.item = -1; tile.querySelector('.pg-tile__media').replaceChildren(); });
        pool = next;
        build();

        // Het blijvende project dat het dichtst bij het midden staat, blijft precies op zijn plek.
        const anchor = old.filter(rec => keep.has(rec.item)).sort((p, q) => p.far - q.far)[0];
        if (anchor) {
            let best = null, bestFar = Infinity;
            tiles.forEach((tile, index) => {
                if (!layout[index] || Number(tile.dataset.item) !== anchor.item) return;
                const far = Math.hypot(tile._left - anchor.left, tile._top - anchor.top);
                if (far < bestFar) { bestFar = far; best = tile; }
            });
            if (best) { x += anchor.left - best._left; y += anchor.top - best._top; render(); }
        }

        // Nieuwe tegels koppelen aan het dichtstbijzijnde oude beeld van hetzelfde project.
        const shown = tiles.filter(tile => tile.style.visibility === 'visible')
            .sort((p, q) => centre(p._left, p._top, 0) - centre(q._left, q._top, 0));
        const moving = [], fresh = [];
        shown.forEach(tile => {
            const item = Number(tile.dataset.item);
            let match = null, matchFar = Infinity;
            old.forEach(rec => {
                if (rec.used || rec.item !== item) return;
                const far = Math.hypot(rec.left - tile._left, rec.top - tile._top);
                if (far < matchFar) { matchFar = far; match = rec; }
            });
            if (!match) { fresh.push(tile); return; }
            match.used = true;
            if (match.node) tile.querySelector('.pg-tile__media').replaceChildren(match.node);
            tile.style.transition = 'none';
            tile.style.translate = `${match.left - tile._left}px ${match.top - tile._top}px`;
            moving.push(tile);
        });
        // Wat niet terugkomt, blijft nog even als schim staan en lost op.
        const ghosts = old.filter(rec => !rec.used).map(rec => {
            const ghost = document.createElement('figure');
            ghost.className = 'pg-tile pg-ghost';
            ghost.style.width = `${colWidth}px`;
            ghost.style.transform = `translate3d(${rec.left}px, ${rec.top}px, 0)`;
            ghost.style.transitionDelay = `${Math.min(220, Math.round(rec.far * 0.12))}ms`;
            const media = document.createElement('span');
            media.className = 'pg-tile__media';
            media.style.height = `${rec.h}px`;
            if (rec.node) media.append(rec.node);
            const caption = document.createElement('figcaption');
            caption.innerHTML = '<strong></strong><span></span>';
            caption.firstChild.textContent = items[rec.item]?.project || '';
            caption.lastChild.textContent = items[rec.item]?.text || '';
            ghost.append(media, caption);
            canvas.append(ghost);
            return ghost;
        });
        fresh.forEach(tile => tile.classList.add('is-in-start'));
        canvas.getBoundingClientRect();   // beginstand vastleggen
        ghosts.forEach(ghost => ghost.classList.add('is-out'));
        moving.forEach(tile => { tile.style.transition = ''; tile.style.translate = '0px 0px'; });
        fresh.forEach(tile => {
            tile.style.transitionDelay = `${180 + Math.min(420, Math.round(centre(tile._left, tile._top, 0) * 0.3))}ms`;
            tile.classList.remove('is-in-start');
        });
        render();   // de meeverhuisde video's spelen door
        switching = setTimeout(settle, 1500);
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
    const opened = new URLSearchParams(window.location.search).get('open');
    if (opened) {
        const index = items.findIndex(item => String(item.src || '').split('/').pop().split('?')[0] === opened);
        if (index >= 0) openTile({ dataset: { item: String(index) } });
    }
    window.addEventListener('resize', build, { passive: true });
})();
