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

    // Klant en case per werk. Werk van dezelfde klant staat bij elkaar, en bij een klik komt al het werk
    // van die klant eromheen, aangevuld met materiaal uit de case (data/speeltuin-extra.js).
    const baseCount = items.length;
    const CLIENT_OF = { 'De Vooruitblik': 'Universiteit van Vlaanderen', 'Werkplaats': 'Universiteit van Nederland', 'Het Lab': 'Universiteit van Nederland', 'UvNL Titelbalk-tool': 'Universiteit van Nederland',
        'HUMAN / Rewind': 'HUMAN', 'Motion reel': 'Studio Yoko', 'Yoko': 'Studio Yoko', 'Yoko Planner': 'Studio Yoko' };
    const CASES = { 'Universiteit van Nederland': ['uvnl', 'universiteit-van-nederland.html'], 'De Afhaalchinees': ['afhaal', 'afhaalchinees.html'],
        'Greenpeace': ['greenpeace', 'greenpeace.html'], 'HUMAN': ['human', 'rewind.html'], 'SAS-ICU': ['sas', 'sas.html'], 'Polarsteps': ['polarsteps', 'polarsteps.html'],
        'Zin in Morgen': ['zin', 'zin-in-morgen.html'], 'HEY U!': ['heyu', 'heyu.html'], 'Zero Density': [null, 'case.html?slug=zero-density'], 'Kinderen voor Kinderen': [null, 'case.html?slug=kinderen-voor-kinderen'] };
    items.forEach(item => { item.client = CLIENT_OF[item.project] || item.project; item.caseHref = CASES[item.client]?.[1] || ''; });
    const extra = window.YOKO_SPEELTUIN_EXTRA || {};
    // De cases staan zelf ook in de speeltuin (een tegel per case plus een paar losse beelden); de rest komt pas bij een klik.
    const CAT = { 'Zin in Morgen': 'identiteit', 'Polarsteps': 'identiteit', 'HEY U!': 'identiteit' };
    Object.entries(CASES).forEach(([client, [key, href]]) => {
        (extra[key] || []).forEach(e => items.push({ ...e, project: client, text: e.text || '', client, caseHref: href, cat: CAT[client] || 'animatie', extra: true }));
    });
    // HEY U!: de social-clips laten alleen een pratend hoofd zien, niets van ons werk. Die doen niet mee.
    for (let i = items.length - 1; i >= 0; i--) if (/heyu-social/.test(items[i].src)) items.splice(i, 1);
    // Greenpeace begint met de smeltende aarde uit Tipping Point; de Rabo-explainer (dierenleed, stikstof) komt pas bij een klik.
    {
        const melt = items.findIndex(item => /\/gp-tippingpoint\.mp4/.test(item.src));
        const hero = items.find(item => item.client === 'Greenpeace' && item.hero);
        if (melt >= 0 && hero) {
            const m = items[melt];
            Object.assign(hero, { src: m.src, poster: m.poster, w: m.w, h: m.h, lqip: m.lqip, full: m.full || hero.full });
            items.splice(melt, 1);
        }
        items.forEach(item => { if (/\/gp-rabo/.test(item.src)) { item.extra = true; item.base = false; } });
    }
    // Universiteit van Nederland is de langste samenwerking; daar staat meer van in de speeltuin.
    const BOOST = 'Universiteit van Nederland';
    let boostImages = 0;
    items.forEach(item => { if (item.extra && item.client === BOOST && (item.type === 'video' || boostImages++ < 4)) item.base = true; });
    // Indeling: wat voor werk het is, en voor welke omroep. Daarop kun je klikken: dan zie je al dat soort werk.
    const NET = { 'What the Fact': 'KRO-NCRV', 'Omroep ZWART': 'Omroep ZWART', 'De Afhaalchinees': 'Omroep ZWART', 'HUMAN': 'HUMAN', 'HUMAN / Rewind': 'HUMAN',
        'Argos': 'VPRO', 'MAX Masterclass': 'MAX', 'Kinderen voor Kinderen': 'BNNVARA', 'Zomerschool': 'VRT' };
    const kindOf = item => {
        const text = String(item.text || '');
        if (/motion (identiteit|branding)/i.test(text)) return 'Motion identiteit';
        if (/explainer|uitgelegd/i.test(text)) return 'Uitlegvideo';
        if (item.cat === 'identiteit' && /^(leader|bumper|intro|vormgeving|titelshot)|leader|bumper|studiodecor|wipes|vormgevingspakket/i.test(text)) return 'Vormgevingspakket';
        return '';
    };
    items.forEach(item => {
        item.kind = kindOf(item);
        item.net = NET[item.client] || '';
        // Publieke omroepen vallen samen onder NPO: daar kun je ook op klikken.
        item.npo = /^(KRO-NCRV|Omroep ZWART|HUMAN|VPRO|MAX|BNNVARA|NTR|EO|AVROTROS|NOS|PowNed|WNL)$/.test(item.net) ? 'NPO' : '';
        // Een leader of bumper is onderdeel van het pakket: zo heet het ook.
        if (item.kind === 'Vormgevingspakket' && /^(leader|bumper|intro|vormgeving|titelshot)( (en|,) [a-z ,]+| podcast| 200 jaar)?$/i.test(String(item.text).trim())) item.text = 'Vormgevingspakket';
    });
    // Al het werk van Universiteit van Nederland draagt dezelfde naam en zin, en verwijst naar de case.
    const SAME_TEXT = { 'Universiteit van Nederland': 'Al tien jaar vaste visuele partner.', 'Laugh Is All You Need': 'Vormgevingspakket' };
    items.forEach(item => { const line = SAME_TEXT[item.client]; if (line) { item.project = item.client; item.text = line; item.desc = ''; if (item.client !== 'Laugh Is All You Need') item.kind = ''; } });
    // Soms is werk meer dan één ding: dan staan er meer klikbare soorten onder.
    const KINDS = { 'VWS': ['Uitlegvideo'], 'Medische Scholing': ['Uitlegvideo'], 'Reference Man': ['Uitlegvideo', 'Graphics', 'Motion identiteit'], 'Massage.nl': ['Motion identiteit'] };
    const TEXT = { 'Reference Man': 'Complete vormgeving met graphics voor alle animaties eromheen', 'Massage.nl': '' };
    // Thema per klant, voor werk dat er zelf nog geen heeft: daarop kun je onder elk werk filteren.
    const THEME = {
        'Argos': 'Uitlegvideo', 'Greenpeace': 'Uitlegvideo', 'SAS-ICU': 'Uitlegvideo', 'HUMAN': 'Uitlegvideo', 'Wat zegt de Wetenschap?': 'Uitlegvideo',
        'What the Fact': 'Uitlegvideo', 'Wonen Zuid': 'Uitlegvideo', 'Universiteit van Nederland': 'Uitlegvideo',
        'Polarsteps': 'Motion identiteit', 'Zin in Morgen': 'Motion identiteit', 'HEY U!': 'Motion identiteit', 'De Burger Reserve': 'Motion identiteit',
        'Zero Density': 'Campagne', 'Insify': 'Campagne', 'Unicef': 'Campagne', 'Antoni van Leeuwenhoek': 'Campagne', 'Universiteit van Vlaanderen': 'Campagne',
        'De Afhaalchinees': 'Animatie', 'Omroep ZWART': 'Animatie', 'Het Filiaal': 'Animatie', 'Gerard Joling & Donnie': 'Animatie', 'Studio Yoko': 'Animatie'
    };
    items.forEach(item => {
        item.kinds = KINDS[item.client] || (item.kind ? [item.kind] : THEME[item.client] ? [THEME[item.client]] : []);
        if (item.cat === 'tools' && !item.kinds.includes('Tool')) item.kinds = [...item.kinds, 'Tool'];
        if (item.client in TEXT) { item.text = TEXT[item.client]; item.desc = ''; }
        // Losse clips die ook zelf in de speeltuin staan, komen niet in een carrousel maar als tegels rond het werk.
        if (item.slides?.length > 1 && item.slides.slice(1).every(slide => items.some(other => other !== item && other.src === slide.src))) {
            item.full = item.full || item.slides[0].src; delete item.slides;
        }
    });
    // Laugh Is All You Need: de korte momenten staan niet los in het vlak; ze komen pas rondom als je op het werk klikt.
    items.forEach(item => { if (item.client === 'Laugh Is All You Need' && item.clip) { item.extra = true; item.base = false; } });
    const own = index => !items[index].extra || !!items[index].base;
    // Hoeveel werk er per klant is (alleen dan heeft 'Meer van …' zin), en de kernzin van de case.
    const clientCount = {};
    items.forEach(item => { clientCount[item.client] = (clientCount[item.client] || 0) + 1; });
    const SUMMARY = {};
    Object.entries(CASES).forEach(([client, [key]]) => { const hero = (extra[key] || []).find(e => e.hero); if (hero?.desc) SUMMARY[client] = hero.desc; });
    const ownCount = items.filter((_, index) => own(index)).length;
    const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const ZOOM_MIN = 0.4, ZOOM_MAX = 1;
    const PLAY_FROM = 0.7;      // verder uitgezoomd staan er te veel tegels in beeld om allemaal te laten spelen
    const GAP = 20, CAPTION = 54;
    const baseCol = () => {
        const width = window.innerWidth;
        return Math.max(width < 700 ? 170 : 260, Math.ceil(width / ((width < 700 ? 4 : 6) - 1.8)));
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
    let pool = items.map((_, index) => index).filter(own);
    // Genoeg houders om elk project minstens één keer in het patroon te zetten.
    const target = Math.max(24, needed(), ownCount + 12);
    canvas.innerHTML = new Array(target).fill(
        '<figure class="pg-tile" tabindex="0" data-item="-1"><span class="pg-tile__media"></span><figcaption><strong></strong><span></span><em class="pg-tile__desc"></em></figcaption></figure>'
    ).join('');
    const fill = (tile, position) => {
        if (Number(tile.dataset.item) === position) return;
        const item = items[position];
        tile.dataset.item = position;
        // Staand werk wordt in het raster niet hoger dan 4:5, zodat het bijschrift eronder in beeld past.
        tile.dataset.ratio = Math.min(1.25, (item.h || 9) / (item.w || 16));
        const mediaBox = tile.querySelector('.pg-tile__media');
        // Altijd iets te zien: eerst een wazige mini-versie, dan de poster, dan de video.
        // De echte poster en het beeld laden pas als de tegel in beeld komt (zie wake), zodat een trage verbinding
        // eerst alleen binnenhaalt wat je ziet.
        mediaBox.style.backgroundImage = item.lqip ? `url("${item.lqip}")` : '';
        mediaBox.innerHTML = item.type === 'video'
            ? `<video muted loop playsinline preload="none" data-src="${escape(item.src)}"></video>`
            : `<img data-src="${escape(item.src)}" alt="" draggable="false">`;
        tile._asleep = item;
        tile.classList.toggle('is-case', !!item.hero);
        mediaBox.dataset.client = item.client || '';
        tile.querySelector('figcaption strong').textContent = item.project;
        tile.querySelector('figcaption span').textContent = item.text;
        tile.querySelector('figcaption em').textContent = item.desc || '';
    };
    const tiles = [...canvas.querySelectorAll('.pg-tile')];
    // In het raster volstaat een kleine versie van zware beelden (data/speeltuin-thumbs.js); groot komt het origineel.
    const THUMBS = window.YOKO_THUMBS || {};
    const wake = tile => {
        const item = tile._asleep;
        if (!item) return;
        tile._asleep = null;
        const mediaBox = tile.querySelector('.pg-tile__media');
        const poster = item.poster && (THUMBS[item.poster] || item.poster);
        mediaBox.style.backgroundImage = [poster && `url("${poster}")`, item.lqip && `url("${item.lqip}")`].filter(Boolean).join(', ');
        const video = mediaBox.querySelector('video'), img = mediaBox.querySelector('img');
        if (video && poster) video.poster = poster;
        if (img && !img.getAttribute('src')) img.src = THUMBS[img.dataset.src] || img.dataset.src;
    };

    const dialog = document.getElementById('playgroundDialog');
    const zoomOut = document.getElementById('playgroundZoomOut');
    const zoomIn = document.getElementById('playgroundZoomIn');
    let cols = 6, colWidth = 0, patternWidth = 0;
    let layout = [], colHeights = [];
    let heartTile = -1;
    const visitSeed = 1 + Math.floor(Math.random() * 2147483645);
    let x = 0, y = 0, vx = 0, vy = 0, frame = 0, zoom = 0.86;   // start iets uitgezoomd: dan zie je de bol
    let dragging = false, moved = 0, lastX = 0, lastY = 0, lastTime = 0;
    const pointers = new Map();
    let pinchDistance = 0, hovered = null;
    // Werk onder de muis: iets groter, en het bijschrift op een vaste, leesbare maat, hoe ver je ook uitgezoomd bent.
    const setHover = tile => {
        hovered?.classList.remove('is-hover');
        hovered = tile;
        tile?.classList.add('is-hover');
    };

    const mod = (value, size) => ((value % size) + size) % size;

    const build = () => {
        // De indeling is berekend voor helemaal uitgezoomd, zodat zoomen alleen schaalt en de stapel gelijk blijft.
        const width = stage.clientWidth / ZOOM_MIN, height = stage.clientHeight / ZOOM_MIN;
        colWidth = baseCol();
        // Het patroon is altijd breder dan wat er in beeld is, zodat een tegel nooit twee keer naast zichzelf staat.
        cols = Math.max(stage.clientWidth < 700 ? 4 : 6, Math.ceil(width / (colWidth + GAP)) + 2);
        patternWidth = cols * (colWidth + GAP);
        colHeights = new Array(cols).fill(0);
        layout = new Array(tiles.length).fill(null);
        tiles.forEach(tile => { clearTimeout(tile._swapT); tile.classList.remove('is-swapping', 'is-related'); tile.querySelectorAll('.pg-tile__old').forEach(node => node.remove()); });
        // Verdeling: elke kolom wordt gevuld tot hij hoog genoeg is. Een werk dat nog niet in het raster staat gaat voor;
        // daarna krijgt elke plek het werk waarvan het andere exemplaar het verst weg staat, gemeten met de echte
        // posities, in schermbreedtes en -hoogtes, en met het rondom doorlopen van het raster meegerekend.
        const needH = height + colWidth * 1.4;
        const colStep = colWidth + GAP;
        const viewW = stage.clientWidth / 0.85, viewH = stage.clientHeight / 0.85;
        const apart = (a, b) => {
            let dx = Math.abs(a[0] - b[0]); dx = Math.min(dx, patternWidth - dx);
            let dy = Math.abs(a[1] - b[1]); dy = Math.min(dy, needH - dy);
            return Math.max(dx / viewW, dy / viewH);
        };
        // Elk bezoek een andere indeling; binnen een bezoek (ook na een resize) blijft hij gelijk.
        let seed = visitSeed;
        const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const order = [...Array(cols).keys()];
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        // Startpunt: alle cases staan een keer in beeld, met Universiteit van Nederland in het hart.
        // Daaromheen geen tweede tegel van een case, zodat er ruimte is voor ander werk.
        const HERO_ORDER = ['Universiteit van Nederland', 'Greenpeace', 'De Afhaalchinees', 'SAS-ICU', 'Polarsteps', 'HUMAN', 'Zin in Morgen', 'HEY U!', 'Zero Density', 'Kinderen voor Kinderen'];
        const heroes = HERO_ORDER.map(client => pool.find(item => items[item].hero && items[item].client === client) ?? pool.find(item => items[item].client === client)).filter(item => item !== undefined);
        // Welke case waar rond het hart staat, wisselt ook per bezoek; Universiteit van Nederland blijft in het hart.
        for (let i = heroes.length - 1; i > 1; i--) { const j = 1 + Math.floor(random() * i); [heroes[i], heroes[j]] = [heroes[j], heroes[i]]; }
        // De volgorde waarin werk wordt bekeken bepaalt bij gelijke stand wat er komt: ook die wisselt per bezoek.
        const mixed = [...pool];
        for (let i = mixed.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }
        const heroClients = new Set(heroes.map(item => items[item].client));
        const midCol = Math.floor(cols / 2), midY = needH / 2;
        // Eén verdeling. forced: welke plek (kolom:volgnummer) welk werk krijgt; near: plekken rond het startpunt.
        const run = (forced, near) => {
            colHeights = new Array(cols).fill(0);
            layout = new Array(tiles.length).fill(null);
            const spots = new Map(pool.map(item => [item, []]));
            // Hoe vaak een klant al staat: elke klant even vaak, of hij nu een werk heeft of twintig.
            const clientSpots = new Map();
            // Werk van dezelfde klant staat in de buurt, maar verspreid: naast elkaar in de kolommen ernaast,
            // hooguit twee onder elkaar.
            const byClient = new Map();
            const slots = [];
            let index = 0;
            order.forEach(col => {
                const stagger = col % 2 ? needH * 0.37 : 0;
                let above = -1, run = 0, k = 0;
                while (colHeights[col] < needH && index < tiles.length) {
                    const top = colHeights[col];
                    const key = `${col}:${k}`;
                    // Eerst wat het minst vaak staat; daarbij gaat werk van dezelfde klant als erboven voor, zodat dat bij elkaar staat.
                    let pick = forced.has(key) ? forced.get(key) : null, fewest = Infinity, best = -1, close = false;
                    if (pick === null) {
                        const pickable = near.has(key) ? mixed.filter(item => !heroClients.has(items[item].client)) : mixed;
                        (pickable.length ? pickable : mixed).forEach(item => {
                            const own = spots.get(item);
                            const list = clientSpots.get(items[item].client) || [];
                            const h = colWidth * Math.min(1.25, (items[item].h || 9) / (items[item].w || 16)) + CAPTION;
                            const here = [col * colStep, top + stagger + h / 2];
                            const d = list.length ? Math.min(...list.map(spot => apart(spot, here))) : Infinity;
                            const client = items[item].client;
                            const beside = (byClient.get(client) || []).some(([c, cy]) => c !== col && Math.abs(c - col) <= 1 && Math.abs(cy - here[1]) < colWidth * 0.9);
                            const below = above >= 0 && item !== above && client === items[above].client;
                            // Hetzelfde werk niet binnen ruim een scherm van zichzelf (het vlak is maar zo groot): liever een klant die een keer vaker staat.
                            const twin = own.length ? Math.min(...own.map(spot => apart(spot, here))) : Infinity;
                            const twinNear = twin < 1.15;
                            const same = !twinNear && (below ? run < 1 && !beside : beside && !(above >= 0 && client === items[above].client));
                            const count = list.length * 1000 + own.length + (twinNear ? 1500 : 0);
                            if (count < fewest || (count === fewest && ((same && !close) || (same === close && d > best)))) { fewest = count; best = d; pick = item; close = same; }
                        });
                    }
                    run = above >= 0 && items[pick].client === items[above].client ? run + 1 : 0;
                    above = pick;
                    const tile = tiles[index];
                    fill(tile, pick);
                    const mediaHeight = Math.round(colWidth * Number(tile.dataset.ratio));
                    const h = mediaHeight + CAPTION;
                    const spot = [col * colStep, top + stagger + h / 2];
                    spots.get(pick).push(spot);
                    if (!clientSpots.has(items[pick].client)) clientSpots.set(items[pick].client, []);
                    clientSpots.get(items[pick].client).push(spot);
                    if (!byClient.has(items[pick].client)) byClient.set(items[pick].client, []);
                    byClient.get(items[pick].client).push([col, spot[1]]);
                    layout[index] = { col, top, h };
                    slots.push({ key, col, top, h, index });
                    colHeights[col] += h + GAP;
                    tile.style.width = `${colWidth}px`;
                    tile.querySelector('.pg-tile__media').style.height = `${mediaHeight}px`;
                    index++; k++;
                }
            });
            // Waar de plek echt komt: de kolommen verspringen met hun uiteindelijke hoogte (zie render).
            slots.forEach(slot => { slot.y = slot.top + slot.h / 2 + (slot.col % 2 ? Math.max(colHeights[slot.col], height + colWidth * 1.4) * 0.37 : 0); });
            return slots;
        };
        let slots = run(new Map(), new Set());
        heartTile = -1;
        if (heroes.length > 1) {
            // Daarna schuiven de cases naar de plekken die je bij binnenkomst ziet. Alleen de inhoud van tegels wisselt;
            // de rest van de verdeling blijft staan, de kolommen sluiten daarna weer aan.
            const W = stage.clientWidth, H = stage.clientHeight;
            const ratioOf = item => Math.min(1.25, (items[item].h || 9) / (items[item].w || 16));
            const at = slot => Number(tiles[slot.index].dataset.item);
            const byCol = new Map();
            slots.forEach(slot => { if (!byCol.has(slot.col)) byCol.set(slot.col, []); byCol.get(slot.col).push(slot); });
            const loopOf = col => Math.max(colHeights[col], height + colWidth * 1.4);
            const shift = col => col % 2 ? loopOf(col) * 0.37 : 0;
            const restack = () => {
                byCol.forEach((list, col) => {
                    let top = 0;
                    list.forEach(slot => {
                        const tile = tiles[slot.index];
                        const mediaHeight = Math.round(colWidth * Number(tile.dataset.ratio));
                        tile.querySelector('.pg-tile__media').style.height = `${mediaHeight}px`;
                        slot.top = top; slot.h = mediaHeight + CAPTION;
                        layout[slot.index] = { col, top, h: slot.h };
                        top += slot.h + GAP;
                    });
                    colHeights[col] = top;
                });
            };
            const heart = slots.filter(s => s.col === midCol).sort((a, b) => Math.abs(a.y - midY) - Math.abs(b.y - midY))[0];
            const count = new Map();
            slots.forEach(slot => { const client = items[at(slot)].client; count.set(client, (count.get(client) || 0) + 1); });
            const put = (slot, item) => {
                const was = items[at(slot)].client;
                count.set(was, count.get(was) - 1);
                count.set(items[item].client, (count.get(items[item].client) || 0) + 1);
                fill(tiles[slot.index], item);
            };
            put(heart, heroes[0]);
            restack();
            for (let round = 0; round < 8; round++) {
                // Precies zoals render het straks neerzet, met het hart in het midden (zie de start onderaan).
                const x0 = W / (2 * zoom) - colWidth / 2 - heart.col * colStep, y0 = H / (2 * zoom) - heart.h / 2 - heart.top - shift(heart.col);
                const far = s => {
                    const left = mod(s.col * colStep + x0 + colWidth, patternWidth) - colWidth;
                    const top = mod(s.top + shift(s.col) + y0 + s.h, loopOf(s.col)) - s.h;
                    const sx = (left + colWidth / 2) * zoom - W / 2, sy = (top + s.h / 2) * zoom - H / 2;
                    return Math.max(Math.abs(sx) / W, Math.abs(sy) / H) + Math.hypot(sx / W, sy / H) * 0.01;
                };
                // Afstand tussen twee plekken in schermen, met het rondom doorlopen van het vlak meegerekend.
                const gap = (a, b) => {
                    let dx = Math.abs(a.col - b.col) * colStep; dx = Math.min(dx, patternWidth - dx);
                    const ya = a.top + shift(a.col) + a.h / 2, yb = b.top + shift(b.col) + b.h / 2;
                    let dy = Math.abs(ya - yb); const loop = Math.max(loopOf(a.col), loopOf(b.col)); dy = Math.min(dy, loop - dy);
                    return Math.max(dx * zoom / W, dy * zoom / H);
                };
                const twinOf = (item, slot) => slots.some(other => other !== slot && at(other) === item && gap(other, slot) < 1.15);
                const ranked = slots.filter(s => s !== heart).sort((a, b) => far(a) - far(b));
                const front = ranked.slice(0, heroes.length - 1);
                const around = ranked.slice(0, heroes.length + 14);
                let changed = false;
                // Staat een case vooraan twee keer, dan is de tweede plek vrij.
                const doubles = new Set(), had = new Set();
                [heart, ...front].forEach(slot => { if (had.has(at(slot))) doubles.add(slot); had.add(at(slot)); });
                // Elke case die nog niet vooraan staat, krijgt de voorste plek zonder case; liefst een met dezelfde maat.
                heroes.slice(1).forEach(hero => {
                    if (front.some(slot => at(slot) === hero)) return;
                    const free = front.filter(slot => !heroes.includes(at(slot)) || doubles.has(slot));
                    const slot = free.find(s => Math.abs(ratioOf(at(s)) - ratioOf(hero)) < 0.02) || free[0];
                    if (slot) { put(slot, hero); changed = true; }
                });
                // Rond het startpunt geen tweede tegel van een case en geen werk dat er al staat: daar komt ander werk
                // met dezelfde maat, het werk dat het minst vaak staat.
                const seen = new Set([heart, ...front].map(slot => items[at(slot)].client));
                around.slice(heroes.length - 1).forEach(slot => {
                    const client = items[at(slot)].client;
                    if (!heroClients.has(client) && !seen.has(client)) { seen.add(client); return; }
                    const ratio = Number(tiles[slot.index].dataset.ratio);
                    const swap = mixed.filter(item => !heroClients.has(items[item].client) && !seen.has(items[item].client) && Math.abs(ratioOf(item) - ratio) < 0.02 && !twinOf(item, slot))
                        .sort((a, b) => (count.get(items[a].client) || 0) - (count.get(items[b].client) || 0))[0];
                    if (swap !== undefined) { put(slot, swap); seen.add(items[swap].client); changed = true; }
                });
                // Overal op het vlak: hetzelfde werk niet binnen ruim een scherm van zichzelf. De tegel verder van het hart
                // krijgt ander werk met dezelfde maat.
                const pinned = new Set([heart, ...front].filter(slot => !doubles.has(slot) && heroes.includes(at(slot))));
                slots.forEach(slot => {
                    if (pinned.has(slot)) return;
                    const item = at(slot);
                    if (!twinOf(item, slot)) return;
                    const ratio = Number(tiles[slot.index].dataset.ratio);
                    const swap = mixed.filter(other => other !== item && !heroClients.has(items[other].client) && Math.abs(ratioOf(other) - ratio) < 0.02 && !twinOf(other, slot))
                        .sort((a, b) => (count.get(items[a].client) || 0) - (count.get(items[b].client) || 0))[0];
                    if (swap !== undefined) { put(slot, swap); changed = true; }
                });
                if (!changed) break;
                restack();
            }
            heartTile = heart.index;
        }
        colHeights = colHeights.map(total => Math.max(total, height + colWidth * 1.4));
        render();
    };

    const render = () => {
        const W = stage.clientWidth, H = stage.clientHeight, half = Math.hypot(W / 2, H / 2);
        canvas.style.transform = `scale(${zoom})`;
        canvas.classList.toggle('is-far', zoom < 0.6);   // ver uitgezoomd: geen bijschriften
        // Eerst bepalen waar alles staat: een bol, waarin het midden groot is en de randen kleiner worden.
        // De randen schuiven minder naar binnen dan de tegels krimpen, zodat niets overlapt.
        const placed = [];
        // Bol: binnen R0 is alles even groot, daarbuiten krimpt het naar de rand tot FLOOR.
        // De positie is de optelsom van de schaal (p' = s), dus de ruimte tussen tegels krimpt precies even hard mee:
        // er overlapt nooit iets.
        // CENTRE: hoeveel groter het midden is. Naar de rand zakt de schaal naar FLOOR.
        const CENTRE = 1.36, R0 = half * 0.1, SPAN = half * 0.9, FLOOR = 0.5, DROP = CENTRE - FLOOR, E = 1.4;
        const sphere = d => {
            if (d <= R0) return { p: d * CENTRE, s: CENTRE, t: 0 };
            const t = Math.min(1, (d - R0) / SPAN), u = d - R0;
            const inner = R0 * CENTRE;
            if (u <= SPAN) return { p: inner + CENTRE * u - DROP * SPAN * Math.pow(t, E + 1) / (E + 1), s: CENTRE - DROP * Math.pow(t, E), t };
            const pMax = inner + CENTRE * SPAN - DROP * SPAN / (E + 1);
            return { p: pMax + (u - SPAN) * FLOOR, s: FLOOR, t: 1 + (u - SPAN) / SPAN };
        };
        layout.forEach((entry, index) => {
            const tile = tiles[index];
            if (!entry) { tile.style.visibility = 'hidden'; tile.querySelector('video')?.pause(); return; }
            const stagger = entry.col % 2 ? colHeights[entry.col] * 0.37 : 0;   // kolommen verspringen
            const left = mod(entry.col * (colWidth + GAP) + x + colWidth, patternWidth) - colWidth;
            const top = mod(entry.top + stagger + y + entry.h, colHeights[entry.col]) - entry.h;
            let sx = (left + colWidth / 2) * zoom - W / 2, sy = (top + entry.h / 2) * zoom - H / 2;
            tile._left = left; tile._top = top; tile._h = entry.h; tile._d = Math.hypot(sx, sy);
            let scale = 1;
            if (!reduceMotion) {
                // Als door een fisheye: het midden blijft groot, naar de rand krimpt alles.
                const f = sphere(tile._d);
                // Waar komen de randen van de tegel terecht? Daaruit volgen zijn nieuwe midden en maat,
                // zodat hij zijn plek precies vult: geen gaten en geen overlap.
                const map = (px, py) => { const d = Math.hypot(px, py); const m = d > 1 ? sphere(d).p / d : CENTRE; return [px * m, py * m]; };
                const hw = colWidth * zoom / 2, hh = entry.h * zoom / 2;
                // Per rand het binnenste punt van midden en hoeken: zo valt de tegel altijd binnen zijn vervormde plek.
                const xs = [sx - hw, sx, sx + hw], ys = [sy - hh, sy, sy + hh];
                const l = Math.max(...ys.map(py => map(xs[0], py)[0])), r = Math.min(...ys.map(py => map(xs[2], py)[0]));
                const tp = Math.max(...xs.map(px => map(px, ys[0])[1])), bt = Math.min(...xs.map(px => map(px, ys[2])[1]));
                scale = Math.min((r - l) / (2 * hw), (bt - tp) / (2 * hh));
                sx = (l + r) / 2; sy = (tp + bt) / 2;
                tile._t = Math.min(f.t, 1.2);
                // Naar de randen toe vervaagt het werk. Alleen bijwerken als het echt verandert.
                const fade = Math.round(Math.min(1, Math.max(0.15, 0.15 + (f.s - FLOOR) / DROP * 1.1)) * 20) / 20;
                if (tile._fade !== fade) { tile._fade = fade; tile.style.setProperty('--fade', fade); }
            }
            const dir = tile._d > 1 ? 1 / tile._d : 0, bend = reduceMotion ? 0 : (tile._t || 0) * 0.22;
            placed.push({ tile, entry, sx, sy, scale, rx: -sy * dir * bend, ry: sx * dir * bend });
        });
        // Groeit er een werk, dan schuift alles eromheen even ver naar buiten: precies genoeg om vrij te blijven.
        [leaving, expanded].forEach(grown => {
            if (!grown) return;
            const ex = placed.find(item => item.tile === grown.tile);
            if (ex) {
                ex.scale += (grown.target - ex.scale) * grown.k;
                const exHalfW = colWidth * zoom * ex.scale / 2, exHalfH = grown.mediaH * zoom * ex.scale / 2;
                let shift = 0;
                placed.forEach(item => {
                    if (item === ex) return;
                    const dx = item.sx - ex.sx, dy = item.sy - ex.sy, d = Math.hypot(dx, dy) || 1;
                    const halfW = colWidth * zoom * item.scale / 2, halfH = item.entry.h * zoom * item.scale / 2;
                    const fx = Math.abs(dx) > .5 ? (exHalfW + halfW + GAP) / Math.abs(dx) : Infinity;
                    const fy = Math.abs(dy) > .5 ? (exHalfH + halfH + GAP) / Math.abs(dy) : Infinity;
                    const f = Math.min(fx, fy);
                    if (f > 1) shift = Math.max(shift, d * (f - 1));
                });
                placed.forEach(item => {
                    if (item === ex) return;
                    const dx = item.sx - ex.sx, dy = item.sy - ex.sy, d = Math.hypot(dx, dy) || 1;
                    item.sx += dx / d * shift; item.sy += dy / d * shift;
                });
            }
        });
        // Alleen de werken die het dichtst bij het midden staan, spelen af; de rest wacht. Zo blijft slepen soepel.
        const PLAY_MAX = 5;
        const playing = new Set(placed.filter(item => item.tile.style.visibility !== 'hidden').sort((p, q) => p.tile._d - q.tile._d).slice(0, PLAY_MAX).map(item => item.tile));
        placed.forEach(({ tile, entry, sx, sy, scale, rx = 0, ry = 0 }) => {
            const tileH = tile === expanded?.tile ? expanded.mediaH + CAPTION : tile === leaving?.tile ? leaving.mediaH + CAPTION : entry.h;
            const shownLeft = (sx + W / 2) / zoom - colWidth / 2, shownTop = (sy + H / 2) / zoom - tileH / 2;
            const bendCss = (rx || ry) && tile !== expanded?.tile && tile !== leaving?.tile ? ` perspective(${Math.round(colWidth * 4)}px) rotateX(${rx.toFixed(3)}rad) rotateY(${ry.toFixed(3)}rad)` : '';
            tile.style.transform = `translate3d(${shownLeft.toFixed(1)}px, ${shownTop.toFixed(1)}px, 0)${bendCss} scale(${scale.toFixed(3)})`;
            if (tile === hovered) tile.style.setProperty('--ink', Math.min(2.4, Math.max(1, 1 / (zoom * scale * 1.06))).toFixed(3));
            const w = colWidth * zoom * scale, h = entry.h * zoom * scale;
            const visible = W / 2 + sx + w / 2 > 0 && W / 2 + sx - w / 2 < W && H / 2 + sy + h / 2 > 0 && H / 2 + sy - h / 2 < H;
            tile.style.visibility = visible ? 'visible' : 'hidden';
            if (visible) wake(tile);
            // Video's laden en spelen alleen zolang ze in beeld zijn. Ver uitgezoomd speelt alleen de tegel onder de muis.
            const video = tile.querySelector('video');
            if (!video) return;
            // Staat er een werk open, dan staat de rest stil: alle aandacht naar die ene video.
            const active = expanded ? (tile === expanded.tile && !player) || tile.classList.contains('is-related') || tile === leaving?.tile : (zoom >= PLAY_FROM && playing.has(tile)) || tile === hovered;
            // Op de testhome staat de speeltuin vast onder de pagina; is hij helemaal bedekt, dan speelt er niets.
            if (visible && active && !document.body.classList.contains('pgh-covered')) {
                if (!video.getAttribute('src')) video.src = video.dataset.src;
                if (video.paused) video.play().catch(() => {});
            } else if (!video.paused) {
                video.pause();
            }
        });
        if (zoomOut) zoomOut.disabled = zoom <= ZOOM_MIN + 0.001;
        if (zoomIn) zoomIn.disabled = zoom >= ZOOM_MAX - 0.001;
        scheduleFocus();
        syncPlayer();
    };

    // Sta je stil, dan groeit het werk in het midden langzaam naar schermvullend en duwt de rest weg.
    // Beweeg je weer, dan krimpt het terug.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const START_AFTER = 160, GROW_SLOW = 1700, GROW_CLICK = 900;
    let focusTimer = 0, autoOpen = true, expanded = null, leaving = null, expandFrame = 0;
    const clearFocus = () => { clearTimeout(focusTimer); };
    const centreTile = () => {
        let best = null;
        tiles.forEach(tile => {
            if (tile.style.visibility === 'hidden' || tile.classList.contains('pg-ghost') || Number(tile.dataset.item) < 0) return;
            if (!best || tile._d < best._d) best = tile;
        });
        return best;
    };
    // Geen aparte zoom: het werk dat in het midden staat, krijgt alleen zijn naam en rol erbij.
    let centred = null;
    // Als header: bij elk werk dat helemaal goed in beeld staat de naam erbij, de dichtstbijzijnde vier.
    const manyLabels = true;
    let labelled = new Set();
    function scheduleFocus() {
        if (manyLabels) {
            const next = new Set();
            if (!expanded) {
                const box = stage.getBoundingClientRect(), W = window.innerWidth;
                // Goed in beeld: het bijschrift (onderaan) staat helemaal in beeld en van het beeld zelf minstens de helft.
                const top = Math.max(box.top, 0) + 60, bottom = Math.min(box.bottom, window.innerHeight) - 20;
                // Hoe dichter bij het midden, hoe beter leesbaar. In de breedte valt het snel weg, in de hoogte pas later.
                const cx = W / 2, cy = (top + bottom) / 2, rx = W * 0.27, ry = (bottom - top) * 0.85;
                tiles.filter(tile => tile.style.visibility !== 'hidden' && Number(tile.dataset.item) >= 0 && !tile.classList.contains('pg-ghost'))
                    .sort((a, b) => a._d - b._d).slice(0, 16)
                    .forEach(tile => {
                        if (next.size >= 7) return;
                        const r = tile.getBoundingClientRect();
                        const seen = Math.min(r.bottom, bottom) - Math.max(r.top, top);
                        if (!(r.left > 4 && r.right < W - 4 && r.bottom < bottom && r.bottom > top + 40 && seen > r.height * 0.5)) return;
                        const d = Math.hypot(((r.left + r.right) / 2 - cx) / rx, ((r.top + r.bottom) / 2 - cy) / ry);
                        const lab = Math.round(Math.min(1, Math.max(0, (1.1 - d) / 0.55)) * 10) / 10;
                        if (lab <= 0) return;
                        if (tile._lab !== lab) { tile._lab = lab; tile.style.setProperty('--lab', lab); }
                        next.add(tile);
                    });
            }
            labelled.forEach(tile => { if (!next.has(tile)) tile.classList.remove('is-centre'); });
            next.forEach(tile => tile.classList.add('is-centre'));
            labelled = next;
            return;
        }
        const best = expanded ? null : centreTile();
        if (best === centred) return;
        centred?.classList.remove('is-centre');
        centred = best;
        centred?.classList.add('is-centre');
    }

    // Onder het werk: de klant (klikbaar: dan zie je al het werk van die klant) en, als die er is, de case.
    // Bijschrift: klant met rechts de case, daaronder één zin. Alleen als er geen zin is, de kernzin van de case.
    // Onder het bijschrift: witte, ronde tags (klant, omroep, NPO, soort werk). Klik je erop, dan zie je alles uit die groep.
    const inGroup = (group, value) => item => group === 'kind' ? item.kinds.includes(value) : item[group] === value;
    // Alleen wat je kunt aanklikken staat eronder: een tag met maar één werk erachter laat niets zien.
    const tagPill = (group, value) => items.filter(inGroup(group, value)).length > 1
        ? `<button class="pg-tag" type="button" data-group="${group}:${escape(value)}">${escape(value)}</button>` : '';
    const tagPills = item => {
        const tags = [];
        // Geen tag met de naam van het werk zelf: die staat er al boven. Alleen thema's en omroep.
        if (item.net && item.net !== item.client) tags.push(tagPill('net', item.net));
        if (item.npo) tags.push(tagPill('npo', item.npo));
        item.kinds.forEach(kind => tags.push(tagPill('kind', kind)));
        return tags.filter(Boolean).length ? `<span class="pg-tags">${tags.join('')}</span>` : '';
    };
    const captionHtml = item => {
        const who = item.client || item.project || '';
        const what = [item.project !== who ? item.project : '', item.text].filter(Boolean).join(' · ') || item.desc || SUMMARY[who] || '';
        return `<span class="pg-label-top"><strong class="pg-who">${escape(who)}</strong>`
            + (item.caseHref ? `<a class="pg-case word-chip" href="${escape(item.caseHref)}">Bekijk case <span aria-hidden="true">↗</span></a>` : '')
            + `</span>` + (what ? `<span class="pg-label-line">${escape(what)}</span>` : '') + tagPills(item);
    };
    document.addEventListener('click', event => {
        const button = event.target.closest('.pg-client');
        if (button) { event.stopPropagation(); showClient(button.dataset.client); return; }
        const tag = event.target.closest('.pg-tag');
        if (tag) {
            event.stopPropagation();
            const [group, ...rest] = tag.dataset.group.split(':'); const value = rest.join(':');
            showGroup(value, inGroup(group, value));
        }
    });
    const label = document.createElement('p');
    label.className = 'pg-expanded-label';
    label.innerHTML = '<strong></strong><span></span>';
    stage.parentElement.append(label);
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOut = t => 1 - Math.pow(1 - t, 3);
    const easeSlow = t => (1 - Math.cos(Math.PI * t)) / 2;   // rustig op gang, rustig tot stilstand
    const animate = (ms, curve, step, done) => {
        cancelAnimationFrame(expandFrame);
        const start = performance.now();
        const tick = now => {
            const t = reduceMotion ? 1 : Math.min(1, (now - start) / ms);
            step(curve(t));
            if (t < 1) expandFrame = requestAnimationFrame(tick); else if (done) done();
        };
        expandFrame = requestAnimationFrame(tick);
    };
    const restoreVideo = tile => {
        const video = tile?.querySelector('video');
        if (!video || !tile._smallSrc) return;
        video.src = tile._smallSrc; video.muted = true; video.play().catch(() => {});
        tile._smallSrc = null;
    };
    // Speelt een werk groot, dan ligt er een gewone speler overheen: scherp beeld, bediening en een kruisje.
    let player = null;
    // De speler ligt precies over het geopende werk, ook als dat nog even beweegt.
    function syncPlayer() {
        if (!player || !expanded) return;
        const r = expanded.tile.querySelector('.pg-tile__media').getBoundingClientRect();
        Object.assign(player.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    }
    const closePlayer = () => {
        if (!player) return;
        clearTimeout(slideTimer);
        const el = player; player = null;
        document.querySelector('.is-under-player')?.classList.remove('is-under-player');
        el.classList.remove('is-on');
        el.querySelector('video')?.pause();
        setTimeout(() => el.remove(), 250);
    };
    const isImage = src => /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(String(src || ''));
    let slideTimer = 0;
    const openPlayer = (tile, item, startAt = 0) => {
        closePlayer();
        const media = tile.querySelector('.pg-tile__media');
        const rect = media.getBoundingClientRect();
        const slides = item.slides?.length ? item.slides : [{ src: item.full || item.src, label: '' }];
        const many = slides.length > 1;
        // Een korte clip zonder langere versie speelt als stil beeld door, zonder geluid en bediening.
        const clip = !!item.clip && !item.slides?.length;
        let index = 0;
        const el = document.createElement('div');
        el.className = 'pg-player';
        el.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px`;
        // Bij een carrousel zie je rechts naast de speler al een stukje van de volgende.
        el.innerHTML = `<div class="pg-player__poster"></div><div class="pg-player__stage"></div>
            <p class="pg-player__label">${captionHtml(item)}</p>
            <button class="pg-player__close" type="button" aria-label="Sluiten">×</button>
            ${many ? `<button class="pg-player__peek" type="button" aria-label="Volgende"></button>
            <div class="pg-player__nav"><button type="button" data-step="-1" aria-label="Vorige">←</button><span></span><button type="button" data-step="1" aria-label="Volgende">→</button></div>` : ''}`;
        const stageEl = el.querySelector('.pg-player__stage');
        // Telefoon: geen zware systeembediening over het beeld, maar een klein geluidsknopje en een dun balkje.
        const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
        let bar = null, sound = null;
        if (clip) el.classList.add('is-clip');
        // Een kort moment nodigt uit tot de hele film(s) van hetzelfde werk: een rond knopje naast het beeld.
        const longs = clip ? items.filter(other => other.client === item.client && !other.clip && other.full && !isImage(other.full)) : [];
        if (longs.length) {
            el.insertAdjacentHTML('beforeend', `<button class="pg-player__more" type="button"><i aria-hidden="true"></i><span>${longs.length > 1 ? 'Bekijk de films' : 'Bekijk de hele film'}</span></button>`);
            const more = el.querySelector('.pg-player__more');
            more.addEventListener('pointerdown', event => event.stopPropagation());
            more.addEventListener('click', event => {
                event.stopPropagation();
                openPlayer(tile, longs.length > 1 ? { ...longs[0], slides: longs.map(other => ({ src: other.full, label: '' })) } : longs[0]);
            });
        }
        if (touch && !clip) {
            el.classList.add('is-touch');
            stageEl.insertAdjacentHTML('afterend', '<span class="pg-player__bar"><i></i></span><button class="pg-player__sound" type="button" aria-label="Geluid aan"></button><button class="pg-player__full" type="button" aria-label="Volledig scherm"></button>');
            el.querySelector('.pg-player__full').addEventListener('click', () => {
                const v = stageEl.querySelector('video'); if (!v) return;
                // iPhone kent alleen volledig scherm op de video zelf; andere telefoons kunnen het hele element.
                if (v.webkitEnterFullscreen) { v.webkitEnterFullscreen(); return; }
                (v.requestFullscreen || v.webkitRequestFullscreen)?.call(v);
            });
            bar = el.querySelector('.pg-player__bar i');
            sound = el.querySelector('.pg-player__sound');
            const syncSound = () => {
                const v = stageEl.querySelector('video');
                const muted = !v || v.muted;
                sound.classList.toggle('is-muted', muted);
                sound.setAttribute('aria-label', muted ? 'Geluid aan' : 'Geluid uit');
            };
            sound.addEventListener('click', () => {
                const v = stageEl.querySelector('video'); if (!v) return;
                v.muted = !v.muted; if (!v.muted) v.play().catch(() => {});
                syncSound();
            });
            stageEl.addEventListener('click', () => {
                const v = stageEl.querySelector('video'); if (!v) return;
                if (v.paused) v.play().catch(() => {}); else v.pause();
                el.classList.toggle('is-paused', v.paused);
            });
            el._syncSound = syncSound;
        }
        // Achter de speler staat de poster (en daaronder de mini-versie), zodat hij nooit leeg is tijdens het laden.
        el.querySelector('.pg-player__poster').style.backgroundImage = [item.poster && `url("${item.poster}")`, item.type !== 'video' && `url("${item.src}")`, item.lqip && `url("${item.lqip}")`].filter(Boolean).join(', ');
        const peek = el.querySelector('.pg-player__peek');
        const show = (next, time = 0) => {
            clearTimeout(slideTimer);
            index = (next + slides.length) % slides.length;
            const src = slides[index].src;
            if (isImage(src)) {
                const img = document.createElement('img');
                img.src = src; img.alt = slides[index].label || item.project || '';
                stageEl.replaceChildren(img);
                if (many) slideTimer = setTimeout(() => show(index + 1), 5000);
            } else {
                const video = document.createElement('video');
                video.controls = !touch && !clip; video.playsInline = true; video.loop = !many; video.muted = clip;
                if (touch) {
                    video.addEventListener('timeupdate', () => { if (bar && video.duration) bar.style.width = `${(video.currentTime / video.duration) * 100}%`; });
                    video.addEventListener('volumechange', () => el._syncSound?.());
                    video.addEventListener('play', () => { el.classList.remove('is-paused'); el._syncSound?.(); });
                }
                // Zodra de film speelt, verdwijnt de poster. Heeft de film een andere vorm dan het vlak
                // (een staande 9:16 in een liggend kader), dan zie je alleen de film, zonder zwarte randen.
                video.addEventListener('playing', () => el.classList.add('is-playing'), { once: true });
                video.addEventListener('loadedmetadata', () => {
                    const box = stageEl.getBoundingClientRect();
                    if (!video.videoWidth || !box.height) return;
                    const va = video.videoWidth / video.videoHeight, sa = box.width / box.height;
                    const fit = Math.abs(va / sa - 1) > 0.12;
                    el.classList.toggle('is-fit', fit);
                    if (!fit) return;
                    const w = va < sa ? box.height * va : box.width, h = va < sa ? box.height : box.width / va;
                    el.style.setProperty('--fit-x', `${Math.round((box.width - w) / 2)}px`);
                    el.style.setProperty('--fit-y', `${Math.round((box.height - h) / 2)}px`);
                    video.classList.add(va < sa ? 'is-tall' : 'is-wide');
                }, { once: true });
                video.src = src;
                if (time) video.addEventListener('loadedmetadata', () => { video.currentTime = time; }, { once: true });
                video.addEventListener('ended', () => { if (many) show(index + 1); });
                stageEl.replaceChildren(video);
                video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
            }
            const counter = el.querySelector('.pg-player__nav span');
            if (counter) counter.textContent = `${slides[index].label ? slides[index].label + '  ' : ''}${index + 1}/${slides.length}`;
            if (peek) {
                const upcoming = slides[(index + 1) % slides.length].src;
                peek.innerHTML = isImage(upcoming)
                    ? `<img src="${escape(upcoming)}" alt="">`
                    : `<video muted playsinline preload="metadata" src="${escape(upcoming)}#t=0.5"></video>`;
            }
        };
        el.querySelector('.pg-player__close').addEventListener('click', () => { autoOpen = false; collapse(); });
        peek?.addEventListener('click', () => show(index + 1));
        el.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => show(index + Number(button.dataset.step))));
        document.body.append(el);
        player = el;
        label.classList.remove('is-on');
        tile.classList.add('is-under-player');
        show(0, startAt);
        requestAnimationFrame(() => el.classList.add('is-on'));
        tile.querySelector('video')?.pause();
    };
    // Verband: bij een klik wisselen de tegels rondom naar ander werk van dezelfde klant en materiaal uit de case.
    let swapped = [], keepTile = null;
    // Wisselen gaat in één vloeiende overvloei: het oude beeld ligt nog even bovenop en lost op in het nieuwe.
    const swapTo = (tile, index, delay = 0) => {
        clearTimeout(tile._swapT);
        tile._swapT = setTimeout(() => {
            if (Number(tile.dataset.item) === index) return;
            const media = tile.querySelector('.pg-tile__media');
            tile.querySelectorAll('.pg-tile__old').forEach(node => node.remove());
            const old = media.cloneNode(true);
            old.classList.add('pg-tile__old');
            old.querySelectorAll('video').forEach(node => node.remove());
            const video = media.querySelector('video');
            if (video && video.readyState >= 2) {
                const shot = document.createElement('canvas');
                shot.width = video.videoWidth; shot.height = video.videoHeight;
                try { shot.getContext('2d').drawImage(video, 0, 0); old.append(shot); } catch (e) { /* dan blijft de poster staan */ }
            }
            Object.assign(old.style, { position: 'absolute', left: `${media.offsetLeft}px`, top: `${media.offsetTop}px`, width: `${media.offsetWidth}px`, height: `${media.offsetHeight}px`, zIndex: 2, pointerEvents: 'none', margin: 0 });
            tile.append(old);
            fill(tile, index); wake(tile);
            render();
            requestAnimationFrame(() => requestAnimationFrame(() => { old.style.opacity = '0'; }));
            setTimeout(() => old.remove(), 700);
        }, delay);
    };
    const relatedFor = index => {
        const it = items[index];
        const same = items.map((_, i) => i).filter(i => i !== index && items[i].client === it.client && items[i].src !== it.src);
        const vid = i => items[i].type === 'video';
        const late = i => /gp-rabo/.test(items[i].src);
        return [...same.filter(i => own(i) && vid(i)), ...same.filter(i => !own(i) && vid(i)), ...same.filter(i => own(i) && !vid(i)), ...same.filter(i => !own(i) && !vid(i))]
            .sort((p, q) => late(p) - late(q));
    };
    // Ook werk van deze klant dat al vanzelf in beeld staat, hoort erbij en krijgt het label.
    const tagClient = (tile, before = new Map()) => {
        const client = items[Number(tile.dataset.item)].client;
        const known = new Set(swapped.map(entry => entry.tile));
        tiles.forEach(t => {
            if (t === tile || known.has(t) || t.style.visibility !== 'visible' || Number(t.dataset.item) < 0 || t.classList.contains('pg-ghost')) return;
            if (items[Number(t.dataset.item)].client !== client) return;
            t.classList.add('is-related');
            swapped.push({ tile: t, orig: before.has(t) ? before.get(t) : Number(t.dataset.item) });
        });
    };
    // Rond het werk komen de werken van dezelfde klant te staan. Wat al klopt blijft gewoon staan; alleen de rest wisselt.
    const showRelated = tile => {
        const index = Number(tile.dataset.item), client = items[index].client;
        const rel = relatedFor(index);
        const before = new Map(swapped.map(entry => [entry.tile, entry.orig]));
        swapped = [];
        const want = Math.min(12, rel.length);
        const cx = tile._left + colWidth / 2, cy = tile._top + tile._h / 2;
        const zone = want ? tiles.filter(t => t !== tile && t.style.visibility === 'visible' && Number(t.dataset.item) >= 0 && !t.classList.contains('pg-ghost'))
            .sort((p, q) => Math.hypot(p._left + colWidth / 2 - cx, p._top + p._h / 2 - cy) - Math.hypot(q._left + colWidth / 2 - cx, q._top + q._h / 2 - cy))
            .slice(0, want) : [];
        const shown = new Set([items[index].src]);
        // Wat van de vorige klik nog werk van deze klant laat zien, blijft gewoon staan (zonder rand).
        const stays = [...before.keys()].filter(t => t !== tile && !zone.includes(t) && items[Number(t.dataset.item)].client === client);
        stays.forEach(t => shown.add(items[Number(t.dataset.item)].src));
        const free = [];
        zone.forEach(t => {
            const it = items[Number(t.dataset.item)];
            if (it.client === client && !shown.has(it.src)) shown.add(it.src); else free.push(t);
        });
        const next = rel.filter(i => !shown.has(items[i].src));
        stays.forEach(t => t.classList.add('is-related'));
        // Is er niets meer om te tonen, dan doet een vrije plek niet mee (en krijgt hij zijn eigen werk terug).
        const unused = new Set(free.slice(next.length));
        zone.forEach(t => {
            if (unused.has(t)) return;
            swapped.push({ tile: t, orig: before.has(t) ? before.get(t) : Number(t.dataset.item) });
            t.classList.add('is-related');
        });
        free.forEach((t, i) => { if (next[i] !== undefined) swapTo(t, next[i], 40 + i * 35); });
        unused.forEach(t => { t.classList.remove('is-related'); if (before.has(t) && Number(t.dataset.item) !== before.get(t)) swapTo(t, before.get(t), 0); });
        tagClient(tile, before);
        // Tegels die bij de vorige klik meededen maar nu niet meer, krijgen hun eigen werk terug.
        stays.forEach(t => { swapped.push({ tile: t, orig: before.get(t) }); });
        before.forEach((orig, t) => {
            if (t === tile || zone.includes(t) || stays.includes(t)) return;
            t.classList.remove('is-related');
            if (Number(t.dataset.item) !== orig) swapTo(t, orig, 0);
        });
    };
    function restoreRelated() {
        swapped.forEach(({ tile, orig }) => {
            tile.classList.remove('is-related');
            if (tile === keepTile) return;   // het werk waar je net op klikte, blijft staan
            if (Number(tile.dataset.item) !== orig) swapTo(tile, orig, 0);
        });
        swapped = [];
    }
    const shrinkDone = ex => { const li = tiles.indexOf(ex.tile); ex.tile.querySelector('.pg-tile__media').style.height = `${layout[li] ? layout[li].h - CAPTION : Math.round(colWidth * Number(ex.tile.dataset.ratio))}px`; ex.tile.classList.remove('is-expanded'); if (leaving === ex) leaving = null; };
    const collapse = (now = false) => {
        if (!expanded) return;
        closePlayer();
        const ex = expanded;
        restoreVideo(ex.tile);
        label.classList.remove('is-on');
        document.body.classList.remove('pg-is-expanded');
        canvas.classList.remove('has-expanded');
        restoreRelated();
        if (leaving) shrinkDone(leaving);
        const finish = () => { shrinkDone(ex); if (expanded === ex) expanded = null; render(); };
        if (now) { cancelAnimationFrame(expandFrame); expanded = null; finish(); return; }
        const k0 = ex.k;
        animate(380, easeOut, e => { ex.k = k0 * (1 - e); render(); }, finish);
    };
    const expandTile = (tile, ms = GROW_CLICK) => {
        if (!tile || Number(tile.dataset.item) < 0 || expanded?.tile === tile) return;
        // Klik je door naar een ander werk, dan krimpt het vorige terwijl het nieuwe groeit: geen tussenstap.
        const prev = expanded;
        if (leaving) shrinkDone(leaving);
        if (prev) {
            closePlayer();
            restoreVideo(prev.tile);
            label.classList.remove('is-on');
            leaving = prev; expanded = null;
        }
        tile.classList.remove('is-related');
        clearTimeout(tile._swapT);
        clearFocus();
        stopGlide();
        // Vaste regel: een klik opent altijd een film. Een stilstaand beeld wordt eerst de film van hetzelfde project.
        const filmFor = index => {
            const it = items[index];
            if (it.type === 'video' || (it.full && !isImage(it.full))) return index;
            const vids = items.map((_, i) => i).filter(i => items[i].type === 'video' && items[i].client === it.client);
            const pick = test => vids.find(i => test(items[i]));
            return pick(v => v.hero) ?? pick(v => v.full && v.project === it.project) ?? pick(v => v.project === it.project) ?? pick(v => v.full) ?? vids[0] ?? index;
        };
        const film = filmFor(Number(tile.dataset.item));
        if (film !== Number(tile.dataset.item)) { fill(tile, film); wake(tile); }
        const item = items[Number(tile.dataset.item)];
        const bigImg = tile.querySelector('.pg-tile__media img');
        if (bigImg && bigImg.dataset.src && bigImg.getAttribute('src') !== bigImg.dataset.src) bigImg.src = bigImg.dataset.src;
        const W = stage.clientWidth, H = stage.clientHeight;
        // Groot getoond krijgt het werk zijn eigen verhouding terug.
        const media = tile.querySelector('.pg-tile__media');
        const mediaH = Math.round(colWidth * Number(tile.dataset.ratio));
        media.style.height = `${mediaH}px`;
        const cx = (tile._left + colWidth / 2) * zoom - W / 2, cy = (tile._top + tile._h / 2) * zoom - H / 2;
        // Op een telefoon mag het werk bijna de hele breedte vullen.
        const narrow = W < 700;
        const target = Math.min((narrow ? 0.94 : 0.6) * W / (colWidth * zoom), (narrow ? 0.7 : 0.58) * H / (mediaH * zoom));
        const x0 = x, y0 = y, dx = -cx / zoom, dy = -cy / zoom;
        expanded = { tile, k: 0, target, mediaH };
        tile.classList.add('is-expanded');
        canvas.classList.add('has-expanded');
        document.body.classList.add('pg-is-expanded');
        label.innerHTML = captionHtml(item);
        showRelated(tile);
        // De volledige versie speelt meteen; het geluid gaat aan zodra het werk het scherm vult.
        const video = tile.querySelector('video');
        const full = item.full || item.slides?.[0]?.src;
        if (video && full && !isImage(full)) {
            tile._smallSrc = video.getAttribute('src') || video.dataset.src;
            video.src = full; video.loop = true; video.muted = true;
            video.play().catch(() => {});
        }
        // Komt er een speler, dan verschijnt alleen het grote bijschrift daaronder (geen klein tussenlabel).
        const willPlay = !!(video || (item.full && !isImage(item.full)));
        const ex = expanded, lv = leaving, lk = lv ? lv.k : 0;
        animate(ms, ms > 2000 ? easeSlow : ease, e => {
            if (expanded !== ex) return;
            if (lv && leaving === lv) { lv.k = lk * (1 - e); if (e >= 1) shrinkDone(lv); }
            x = x0 + dx * e; y = y0 + dy * e; ex.k = e; render();
            if (e > .8 && !willPlay) label.classList.add('is-on');
        }, () => {
            if (expanded !== ex) return;
            tagClient(tile);
            render();
            if (willPlay) openPlayer(tile, item, video?.currentTime || 0);
        });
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
        // Bijna stil telt als stil: dan kan het werk in het midden meteen gaan groeien.
        frame = Math.hypot(vx, vy) > 0.35 ? requestAnimationFrame(glide) : 0;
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

    const isControl = target => target.closest('.pg__back, .pg__zoom, .pg__filters, .pg__chip, .pg__return');
    // Nooit tekst selecteren of beeld meeslepen: alleen het vlak beweegt.
    stage.addEventListener('dragstart', event => event.preventDefault());
    stage.addEventListener('selectstart', event => event.preventDefault());
    stage.addEventListener('pointerdown', event => {
        if (event.button || isControl(event.target)) return;
        if (event.pointerType === 'mouse') event.preventDefault();
        stopGlide();
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        stage.setPointerCapture(event.pointerId);
        if (pointers.size === 2) {
            const [a, b] = [...pointers.values()];
            pinchDistance = Math.hypot(a[0] - b[0], a[1] - b[1]);
            dragging = false; moved = 99;
            return;
        }
        dragging = true; moved = 0; vx = vy = 0; autoOpen = true; clearFocus(); setHover(null);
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
            const tile = event.pointerType === 'mouse' ? event.target.closest?.('.pg-tile') || null : null;
            if (tile !== hovered) { setHover(tile); if (zoom < PLAY_FROM) render(); }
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
            if (hit) expandTile(hit);
            else if (!expanded && trail.length) goBack();
            else { autoOpen = false; collapse(); }
            return;
        }
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) frame = requestAnimationFrame(glide);
    };
    stage.addEventListener('pointerleave', () => { if (hovered) { setHover(null); render(); } });
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    // Als header op de homepage: verticaal scrollen scrolt de pagina, alleen opzij scrollen en slepen bewegen het vlak.
    const asHeader = stage.classList.contains('pg--header');
    if (asHeader) window.addEventListener('scroll', () => { if (expanded && window.scrollY > 40) { autoOpen = false; collapse(); } }, { passive: true });
    // Het vlak drijft rustig van links naar rechts, met een lichte golf. Raak je het aan, dan staat het stil;
    // na een paar seconden zonder aanraking, of als je terugscrolt naar boven, gaat het weer drijven (zacht op gang).
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const IDLE = 2200;
        let touched = -1e9, last = 0, t = 0, speed = 1;
        const hold = () => { touched = performance.now(); speed = 0; };
        // Alleen echt aanraken (klikken, slepen) zet het stil. Scrollen, ook opzij, laat het drijven.
        // Op een telefoon telt een veeg omhoog (de pagina scrollen) niet: pas bij loslaten na tikken of opzij slepen.
        stage.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse') hold(); }, { passive: true, capture: true });
        stage.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') hold(); }, { passive: true, capture: true });
        // Alleen toetsen die het vlak echt bewegen houden het stil; Cmd, Ctrl, sneltoetsen en dergelijke niet.
        window.addEventListener('keydown', event => {
            if (event.metaKey || event.ctrlKey || event.altKey || !/^(Arrow|Page|Home|End|\+|-|=|_)/.test(event.key)) return;
            if (!asHeader || window.scrollY < 40) hold();
        });
        const drift = now => {
            const dt = last ? Math.min(50, now - last) : 16; last = now;
            const inView = !asHeader || window.scrollY < stage.clientHeight;
            if (!document.hidden && inView && !expanded && !player && !pointers.size && now - touched > IDLE) {
                speed = Math.min(1, speed + dt / 900);
                t += dt / 1000;
                x += speed * dt * 0.045 / zoom;
                y += speed * Math.sin(t * 0.7) * dt * 0.018 / zoom;
                render();
            }
            requestAnimationFrame(drift);
        };
        requestAnimationFrame(drift);
    }
    stage.addEventListener('wheel', event => {
        if (asHeader && !event.ctrlKey && !event.metaKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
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
        if (dialog?.open || event.metaKey || event.ctrlKey || event.altKey) return;
        if (event.key === 'Escape' && expanded) { autoOpen = false; collapse(); return; }
        if (event.key === 'Enter' && document.activeElement?.classList.contains('pg-tile')) { expandTile(document.activeElement); return; }
        if (event.key === '-' || event.key === '_') { zoomTo(clampZoom(zoom - 0.2)); return; }
        if (event.key === '+' || event.key === '=') { zoomTo(clampZoom(zoom + 0.2)); return; }
        const step = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[event.key];
        if (!step || (asHeader && window.scrollY > 40)) return;
        event.preventDefault();
        x += step[0] / zoom; y += step[1] / zoom;
        render();
    });
    // Husselen: het vlak zoeft naar een heel ander stuk van de speeltuin, even uitgezoomd onderweg.
    let shuffleFrame = 0;
    window.pgShuffle = () => {
        autoOpen = false; collapse(); stopGlide(); clearFocus();
        const z0 = zoom, x0 = x, y0 = y, W = stage.clientWidth, H = stage.clientHeight;
        const dx = (Math.random() < .5 ? -1 : 1) * W * (1.4 + Math.random() * 1.2), dy = (Math.random() - .5) * H * 2.6;
        const start = performance.now(), ms = reduceMotion ? 1 : 1800;
        cancelAnimationFrame(shuffleFrame);
        const step = now => {
            const t = Math.min(1, (now - start) / ms), e = ease(t);
            x = x0 + dx * e / z0; y = y0 + dy * e / z0;
            zoom = Math.max(ZOOM_MIN, z0 * (1 - Math.sin(Math.PI * t) * .32));
            render();
            if (t < 1) shuffleFrame = requestAnimationFrame(step);
            else { zoom = z0; render(); autoOpen = true; scheduleFocus(); }
        };
        shuffleFrame = requestAnimationFrame(step);
    };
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
    const filterBox = document.querySelector('.pg__filters');
    let chip = null;
    // Terug: elke klik op een tag onthoudt waar je vandaan kwam (de groep en het werk dat open stond).
    let trail = [], group = null, backBtn = null;
    const syncBack = () => { if (backBtn) backBtn.hidden = !trail.length; };
    const reopen = index => {
        if (index == null) return;
        setTimeout(() => {
            const tile = tiles.filter(t => t.style.visibility === 'visible' && Number(t.dataset.item) === index)
                .sort((p, q) => centre(p._left, p._top, p._h) - centre(q._left, q._top, q._h))[0];
            if (tile) expandTile(tile);
        }, 650);
    };
    function goBack() {
        const step = trail.pop();
        if (!step) return;
        if (step.group) showGroup(step.group.name, step.group.test, true);
        else { collapse(true); setFilter(step.cat, true); }
        syncBack();
        reopen(step.item);
    }
    const setFilter = (cat, internal = false) => {
        if (!internal) { trail = []; group = null; syncBack(); }
        else group = null;
        if (cat === activeCat) return;
        const next = items.map((_, index) => index).filter(index => own(index) && (cat === 'all' || (cat === 'case' ? !!items[index].caseHref : items[index].cat === cat)));
        applyPool(cat, next);
    };
    // Klik op een klant: alleen het werk van die klant, plus het materiaal uit de case.
    function showClient(client) { showGroup(client, item => item.client === client); }
    // Alleen een groep laten zien (een klant, een soort werk, een omroep), met een knop om terug te gaan naar alles.
    function showGroup(name, test, internal = false) {
        autoOpen = false;
        const next = items.map((_, index) => index).filter(index => test(items[index]) && (own(index) || items[index].client === name));
        if (!next.length) return;
        if ('client:' + name === activeCat) { collapse(); return; }
        if (!internal) trail.push({ cat: activeCat, group, item: expanded ? Number(expanded.tile.dataset.item) : null });
        group = { name, test };
        // Staat er een werk open, dan zoomt dat eerst rustig terug op zijn plek; daarna wisselt het vlak eromheen,
        // met dat werk als vast punt in het midden.
        const openItem = expanded ? Number(expanded.tile.dataset.item) : null;
        const calm = openItem !== null && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (calm) collapse(); else collapse(true);
        if (!backBtn) {
            backBtn = document.createElement('button');
            backBtn.type = 'button'; backBtn.className = 'pg__return'; backBtn.hidden = true;
            backBtn.innerHTML = '<span aria-hidden="true">←</span> Overzicht';
            backBtn.addEventListener('pointerdown', event => event.stopPropagation());
            backBtn.addEventListener('click', event => { event.stopPropagation(); goBack(); });
            // Op de testhome staat de speeltuin in een eigen laag; knoppen erin zouden onder het menu vallen.
            (stage.closest('.pg--header') ? document.body : stage).append(backBtn);
        }
        syncBack();
        if (!chip) {
            chip = document.createElement('button');
            chip.type = 'button'; chip.className = 'pg__chip';
            chip.addEventListener('pointerdown', event => event.stopPropagation());
            chip.addEventListener('click', event => { event.stopPropagation(); setFilter('all'); });
            (stage.closest('.pg--header') ? document.body : filterBox || stage).append(chip);
        }
        chip.innerHTML = `${escape(name)} <span aria-hidden="true">×</span>`; chip.setAttribute('aria-label', `${name}, filter wissen`);
        clearTimeout(groupTimer);
        if (calm) groupTimer = setTimeout(() => { anchorItem = openItem; applyPool('client:' + name, next); anchorItem = null; }, 420);
        else applyPool('client:' + name, next);
    }
    let groupTimer = 0, anchorItem = null;
    const applyPool = (cat, next) => {
        if (cat === activeCat || !next.length) return;
        activeCat = cat;
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cat === cat)));
        if (chip) { chip.hidden = !cat.startsWith('client:'); chip.setAttribute('aria-pressed', String(!chip.hidden)); }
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
        const anchor = old.filter(rec => keep.has(rec.item)).sort((p, q) => (q.item === anchorItem) - (p.item === anchorItem) || p.far - q.far)[0];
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
        pool = items.map((_, index) => index).filter(index => own(index) && (wanted === 'case' ? !!items[index].caseHref : items[index].cat === wanted));
        activeCat = wanted;
        filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.cat === wanted)));
    }

    document.body.classList.add('is-canvas');
    build();
    // Bij binnenkomst staat de tegel van Universiteit van Nederland in het midden.
    if (!new URLSearchParams(window.location.search).get('open')) {
        const start = heartTile >= 0 && layout[heartTile] ? heartTile : tiles.findIndex((tile, index) => layout[index] && items[tile.dataset.item]?.client === BOOST && items[tile.dataset.item]?.hero);
        if (start >= 0) {
            const entry = layout[start], stagger = entry.col % 2 ? colHeights[entry.col] * 0.37 : 0;
            x = stage.clientWidth / (2 * zoom) - colWidth / 2 - entry.col * (colWidth + GAP);
            y = stage.clientHeight / (2 * zoom) - entry.h / 2 - entry.top - stagger;
            render();
        }
    }
    const opened = new URLSearchParams(window.location.search).get('open');
    if (opened) {
        const path = item => String(item.src || '').split('?')[0];
        let index = items.findIndex(item => path(item) === opened || path(item).endsWith('/' + opened));
        if (index < 0) index = items.findIndex(item => path(item).split('/').pop() === opened);
        // Een link naar één werk opent dat werk groot op het canvas, net als een klik.
        if (index >= 0) {
            const tile = tiles.filter(t => Number(t.dataset.item) === index).sort((p, q) => p._d - q._d)[0];
            if (tile) setTimeout(() => expandTile(tile), 350);
        }
    }
    window.addEventListener('resize', () => { collapse(true); build(); }, { passive: true });
})();
