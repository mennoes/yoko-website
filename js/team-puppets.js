/* Independent cutouts, shared by Home and About. Original portrait pixels stay untouched. */
(() => {
    const people = [
        ['menno', 'Menno', 'AI & tools', 'AI', 3, .15, .67, 3],
        ['anne-fleur', 'Anne-Fleur', 'Illustratie en animatie', '↗', -6, .075, .78, 1.5],
        ['vincent', 'Vincent', '3D en animatie', '3D', 5, .065, .82, 1.1],
        ['odette', 'Odette', 'Animatie', '▶', -4, .12, .65, 3.7],
        ['network', 'Ons netwerk', 'Extra makers voor grotere producties', '+', 2, .09, .76, 2],
    ];
    function visitOrder() {
        const core = people.filter(person => person[0] !== 'network');
        for (let i = core.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [core[i], core[j]] = [core[j], core[i]];
        }
        try {
            const key = 'yoko-team-order';
            const signature = () => core.map(person => person[0]).join(',');
            // Avoid an accidental identical order on two successive visits.
            if (sessionStorage.getItem(key) === signature()) core.push(core.shift());
            sessionStorage.setItem(key, signature());
        } catch (_) { /* The collage also works with browser storage disabled. */ }
        return [...core, people.find(person => person[0] === 'network')];
    }
    // Percentages in the source sheet. Every joint is independently transformed.
    const bodies = {
        menno: [416, [
            ['leg-l','22,44 51,44 51,100 18,100',38,48,4],
            ['leg-r','49,44 80,44 85,100 49,100',61,48,-5],
            ['arm-l','8,4 32,4 32,30 2,32',29,9,-10],
            ['arm-r','68,4 96,4 100,32 68,30',71,9,12],
            ['torso','29,0 72,0 75,47 25,47',50,12,3],
            ['hand-l','0,28 29,26 29,57 0,57',18,29,-17],
            ['hand-r','72,27 100,28 100,57 72,57',83,29,19],
        ]],
        vincent: [382, [
            ['leg-l','23,42 52,42 52,100 17,100',39,46,-5],
            ['leg-r','48,42 81,42 87,100 48,100',62,46,6],
            ['arm-l','4,5 32,5 30,28 0,28',30,9,-12],
            ['arm-r','68,5 96,5 100,28 70,28',70,9,10],
            ['torso','29,0 71,0 73,44 27,44',50,12,-3],
            ['hand-l','0,26 29,26 29,53 0,53',15,27,16],
            ['hand-r','71,26 100,26 100,53 71,53',85,27,-18],
        ]],
        odette: [584, [
            ['leg-l','20,40 53,40 53,100 12,100',40,43,-6],
            ['leg-r','48,40 83,40 86,100 48,100',65,43,7],
            ['arm-l','16,6 40,3 40,25 17,27',36,9,-16],
            ['arm-r','70,3 100,9 100,24 73,24',73,9,15],
            ['torso','37,0 70,0 80,43 28,43',53,12,4],
            ['hand-l','0,0 17,0 30,19 18,23 8,11 0,7',25,19,-27],
            ['hand-r','65,22 89,16 100,17 100,24 73,34 61,31',91,21,21],
        ]],
    };
    // The network is deliberately a patchwork, not a fictional fifth team member.
    bodies.network = [500, [
        ['vincent','leg-l',-2], ['menno','leg-r',3],
        ['menno','arm-l',9], ['vincent','arm-r',0],
        ['odette','torso',0], ['menno','hand-l',9], ['vincent','hand-r',0],
    ].map(([source,name,offset]) => {
        const [,points,x,y,swing] = bodies[source][1].find(part => part[0] === name);
        const shifted = points.split(' ').map(pair => {
            const [px,py] = pair.split(',').map(Number);
            return `${px+offset},${py}`;
        }).join(' ');
        return [name,shifted,x+offset,y,swing,source];
    })];
    const joint = (name,x,y,swing,content) => `<g data-joint="${name}" data-origin="${x},${y}" data-swing="${swing}">${content}</g>`;
    function drawing() {
        // Real, editable ink linework; no photographic body underneath.
        // Alleen een omlijning: geen vulling en geen arcering.
        const ink = 'fill="none" stroke="#242426" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
        const line = 'fill="none" stroke="none"';
        return `<svg viewBox="0 0 200 300" aria-hidden="true" class="crew-puppet crew-puppet--drawing">
            ${joint('leg-l',82,123,-7,`<path ${ink} d="M68 112Q57 146 57 174L42 266Q51 276 70 272L91 185 106 124Z"/><path ${line} d="m71 144-7 36m15-3-14 66m-15 8 20 4m-5-105-4 7m1 0-4 7"/><path ${ink} d="m43 266-7 12-17 8q-4 8 7 9l46-2-2-21Z"/><path ${line} d="m39 279 17 2m-20 2 16 2m-30 5 47-1"/>`)}
            ${joint('leg-r',116,123,8,`<path ${ink} d="m101 117 31-4q13 45 8 77l11 78q-10 9-27 3l-13-73-19-45Z"/><path ${line} d="m118 145 10 33m-11 16 15 59m-6 2 21-3m-21-104 5 8m-3-3 5 8"/><path ${ink} d="m126 268-1 23q10 6 26 3l24-1q7-6-3-10l-22-12Z"/><path ${line} d="m143 281 14-3m-8 7 14-3m-35 8 45-1"/>`)}
            ${joint('arm-l',68,23,-14,`<path ${ink} d="M68 18Q48 18 41 37L27 64q3 13 19 16l26-37Z"/><path ${line} d="m43 42-8 19m6 2 8 8m-13-12 9 5"/>`)}
            ${joint('arm-r',131,23,13,`<path ${ink} d="M130 18q18 1 25 20l14 29q-6 10-20 12l-26-38Z"/><path ${line} d="m146 43 10 20m-8 7 10-4m-9-12 8 10"/>`)}
            ${joint('torso',100,28,3,`<path ${ink} d="m81 7 15 9h11l15-9 12 13-1 31 6 63q-27 14-74 0l6-64-5-30Z"/><path ${line} d="m82 8q12 20 39 1M78 27l-3 24m49-24 4 24m-54 58q29 8 55-1M78 69l-5 23m49-13 5 21m-43-74 8 5m-8 3 12 3m18 63 7 4m-8 1 7 4"/>`)}
            ${joint('hand-l',36,69,-20,`<path ${ink} d="m29 68q7-3 14 5l12 21 17-5 6-8q3-3 4 0l-1 8 10-5q5-1 3 3l-11 9q-8 5-13 3l-16 9q-8 2-12-6Z"/><path ${line} d="m56 96-4 7m24-10 8-5m-10 8 9-5"/>`)}
            ${joint('hand-r',157,70,24,`<path ${ink} d="m151 73 13 3 13-24q11-1 17-9l4-8q0-4-3-2l-6 10 3-16q0-4-3-2l-4 15V22q-2-4-4 0l-1 17-4-15q-3-3-4 1l3 17-7-5q-5-1-3 3l6 11Z"/><path ${line} d="m175 44 9 5m-8-5 3-7"/>`)}
        </svg>`;
    }
    function cubes() {
        // Vincent: een lijf dat volledig uit isometrische kubussen is opgebouwd.
        const cube = (x, y, s) => {
            const a = +(s * .866).toFixed(1), h = s / 2;
            return `<g stroke="#242426" stroke-width="1.2" stroke-linejoin="round"><path fill="#c8d0fb" d="M${x} ${y}l${a} ${h}-${a} ${h}-${a}-${h}Z"/><path fill="#6560ef" d="M${x - a} ${y + h}l${a} ${h}v${s}l-${a}-${h}Z"/><path fill="#34309c" d="M${x + a} ${y + h}l-${a} ${h}v${s}l${a}-${h}Z"/></g>`;
        };
        // Onderste kubus eerst, zodat elke kubus bovenop de vorige staat.
        const stack = (x, y, s, count, drift = 0) => Array.from({ length: count }, (_, i) => count - 1 - i).map(i => cube(x + drift * i, y + s * i, s)).join('');
        return `<svg viewBox="0 0 200 300" aria-hidden="true" class="crew-puppet crew-puppet--drawing crew-puppet--cubes">
            ${joint('leg-l',82,112,-7, stack(82,102,20,8))}
            ${joint('leg-r',118,112,8, stack(118,102,20,8))}
            ${joint('arm-l',56,22,-14, stack(48,14,16,3,-1))}
            ${joint('arm-r',144,22,13, stack(152,14,16,3,1))}
            ${joint('torso',100,28,3, stack(100,2,36,2))}
            ${joint('hand-l',46,64,-20, stack(45,62,16,2,-3))}
            ${joint('hand-r',154,64,24, stack(155,62,16,2,3))}
        </svg>`;
    }
    function photoBody(slug,uid) {
        const [width,parts] = bodies[slug];
        return `<svg class="crew-puppet" viewBox="0 0 ${width} 900" aria-hidden="true">${parts.map(([name,points,x,y,swing,source],i) => {
            const id = `${uid}-${i}`;
            const polygon = points.split(' ').map(pair => { const [a,b] = pair.split(',').map(Number); return `${a*width/100},${b*9}`; }).join(' ');
            return `<defs><clipPath id="${id}"><polygon points="${polygon}"/></clipPath></defs>${joint(name,x*width/100,y*9,swing,`<image href="assets/team/${source || slug}-body.webp" width="${width}" height="900" preserveAspectRatio="none" clip-path="url(#${id})"/>`)}`;
        }).join('')}</svg>`;
    }
    function prop(slug,uid) {
        const shapes = {
            network: '<path d="m14 20 49 5-24 39Z" fill="none" stroke="#242426" stroke-width="3"/><circle cx="14" cy="20" r="12" fill="#b1c7e8" stroke="#242426" stroke-width="2"/><circle cx="63" cy="25" r="12" fill="#c493c8" stroke="#242426" stroke-width="2"/><circle cx="39" cy="64" r="12" fill="#edeae4" stroke="#242426" stroke-width="2"/>',
            menno: '<rect x="13" y="13" width="54" height="54" rx="2" fill="#233a32" stroke="#edeae4" stroke-width="3"/><path d="M0 23h20M0 39h20M0 55h20m40-32h20M60 39h20M60 55h20M23 0v20M39 0v20M55 0v20M23 60v20M39 60v20M55 60v20" stroke="#c6c3ba" stroke-width="4"/><rect x="27" y="27" width="26" height="26" fill="#9fae8e"/>',
            'anne-fleur': '<path d="m50 6 12 7-28 50-15 12 2-20Z" fill="#edeae4" stroke="#242426" stroke-width="2"/><path d="m51 10 7 4-28 47-6-5Zm-30 48 10 6-12 11Z" fill="#242426"/>',
            vincent: `<defs><linearGradient id="${uid}-cube" x2="1" y2="1"><stop stop-color="#c8d0fb"/><stop offset=".5" stop-color="#6560ef"/><stop offset="1" stop-color="#222537"/></linearGradient></defs><path d="m40 3 34 19-2 40-34 17L5 59 7 21Z" fill="url(#${uid}-cube)" stroke="#e6e5f4" stroke-width="2"/><path d="m7 21 32 19 35-18M39 40l-1 39" fill="none" stroke="#e6e5f4" stroke-width="2"/>`,
            odette: '<path d="M8 7h64v66H8Z" fill="#edeae4" stroke="#242426" stroke-width="2"/><path d="M17 7v66M63 7v66" stroke="#242426"/><path d="M23 18h34v44H23Z" fill="#b7c8e4"/><path d="m29 52 8-25 15 24Z" fill="#242426"/><path d="M10 15h5m-5 12h5m-5 12h5m-5 12h5m-5 12h5m50-48h5m-5 12h5m-5 12h5m-5 12h5m-5 12h5" stroke="#242426" stroke-width="4"/>',
        };
        if (slug === 'vincent') return '<span class="crew-cube"><span class="crew-cube__box"><i></i><i></i><i></i><i></i><i></i><i></i></span></span>';
        return `<svg viewBox="0 0 80 80" aria-hidden="true">${shapes[slug]}</svg>`;
    }
    function keyframe(index) {
        const modes = ['hold', 'linear', 'bezier', 'ease', 'bezier'];
        const shapes = [
            '<path d="M3 59H17V5H61" fill="none" stroke="#242426" stroke-width="2" stroke-dasharray="3 3"/><path d="M13 13H51V51H13Z" fill="#b1c7e8" stroke="#242426" stroke-width="3"/>',
            '<path d="M2 32H62" stroke="#242426" stroke-width="2"/><path d="M32 7 57 32 32 57 7 32Z" fill="#c493c8" stroke="#242426" stroke-width="3"/>',
            '<path d="M5 53 59 11" fill="none" stroke="#242426" stroke-width="2"/><circle cx="5" cy="53" r="4" fill="#edeae4" stroke="#242426" stroke-width="2"/><circle cx="59" cy="11" r="4" fill="#edeae4" stroke="#242426" stroke-width="2"/><path d="M32 17 47 32 32 47 17 32Z" fill="#b1c7e8" stroke="#242426" stroke-width="3"/>',
            '<path d="M3 59C29 59 35 5 61 5" fill="none" stroke="#242426" stroke-width="2" stroke-dasharray="3 3"/><path d="M12 10H52L41 32 52 54H12L23 32Z" fill="#c493c8" stroke="#242426" stroke-width="3"/>',
            '<circle cx="32" cy="32" r="19" fill="#b1c7e8" stroke="#242426" stroke-width="2"/><path d="M32 3V61M3 32H61" stroke="#242426" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="#edeae4"/>',
        ];
        return `<span class="crew-piece crew-piece--keyframe" data-layer="keyframe" data-motion="${modes[index]}" aria-hidden="true"><svg viewBox="0 0 64 64">${shapes[index]}</svg></span>`;
    }
    function person([slug,name,role,mark],i,grid) {
        const uid = `puppet-${grid}-${i}`;
        return `<article class="crew-person crew-person--${slug}"><button class="crew-person__stage" type="button" aria-label="Beweeg het karakter van ${name}" aria-pressed="false">
            <span class="crew-piece crew-piece--paper" data-layer="paper" aria-hidden="true"></span>
            <span class="crew-piece crew-piece--type" data-layer="type" aria-hidden="true">${mark}</span>
            <span class="crew-piece crew-piece--head" data-layer="head"><img src="${slug === 'network' ? 'assets/hand-ok-filled.svg' : `assets/team/${slug}-cutout.webp`}" alt="${name}" width="480" height="560" loading="lazy"></span>
            <span class="crew-piece crew-piece--body" aria-hidden="true">${slug === 'anne-fleur' ? drawing() : slug === 'vincent' ? cubes() : photoBody(slug,uid)}</span>
            <span class="crew-piece crew-piece--object" data-layer="object" aria-hidden="true">${prop(slug,uid)}</span>
            ${keyframe(i)}
            ${i === 1 || i === 3 ? '<span class="crew-piece crew-piece--ok" data-layer="ok" aria-hidden="true"><img src="assets/hand-ok-filled.svg" alt="" width="520" height="569" loading="lazy"></span>' : ''}
        </button><div class="crew-person__caption"><h3>${name}</h3><p>${role}</p></div></article>`;
    }
    function init() {
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const scenes = [];
        let pointer = null, frame = 0, lastTime = 0;
        const order = visitOrder();
        document.querySelectorAll('[data-yoko-team]').forEach((grid,g) => {
            if (grid.dataset.teamReady) return;
            grid.dataset.teamReady = 'true';
            grid.innerHTML = order.map(p => person(p,people.indexOf(p),g)).join('');
            grid.querySelectorAll('.crew-person__stage').forEach((button,i) => {
                const s = { button, person: order[i], visible: false, hover: false, focus: false, pinned: false, x: 0, y: 0, vx: 0, vy: 0, keyX: 0, keyY: 0, holdTime: 0, phase: people.indexOf(order[i])*1.7 };
                s.parts = [...button.querySelectorAll('[data-joint]')].map((el,n) => ({ el, origin: el.dataset.origin.split(',').map(Number), swing: +el.dataset.swing, phase: n*1.37 }));
                s.layers = [...button.querySelectorAll('[data-layer]')];
                button.addEventListener('pointerenter', () => { s.hover = true; });
                button.addEventListener('pointerleave', () => { s.hover = false; });
                button.addEventListener('focus', () => { s.focus = true; });
                button.addEventListener('blur', () => { s.focus = false; });
                button.addEventListener('click', () => { s.pinned = !s.pinned; button.setAttribute('aria-pressed',String(s.pinned)); wake(); });
                scenes.push(s);
            });
        });
        if (!scenes.length) return;
        function measure() { scenes.forEach(s => { s.rect = s.button.getBoundingClientRect(); }); }
        const observer = new IntersectionObserver(entries => {
            entries.forEach(e => { scenes.find(s => s.button === e.target).visible = e.isIntersecting; });
            measure(); wake();
        }, { rootMargin: '80px' });
        scenes.forEach(s => observer.observe(s.button));
        function wake() {
            if (!frame && !reduced.matches && !document.hidden && scenes.some(s => s.visible)) frame = requestAnimationFrame(tick);
        }
        function tick(time) {
            frame = 0;
            const dt = Math.min((time-(lastTime || time-16.67))/16.67,2);
            lastTime = time;
            scenes.filter(s => s.visible).forEach(s => {
                const [, , , ,angle,spring,drag,speed] = s.person;
                const active = s.hover || s.focus || s.pinned, r = s.rect;
                let nx = pointer ? Math.max(-1,Math.min(1,(pointer.x-r.left-r.width/2)/(r.width/2))) : 0;
                let ny = pointer ? Math.max(-1,Math.min(1,(pointer.y-r.top-r.height/2)/(r.height/2))) : 0;
                const t = time/1000*speed+s.phase;
                if ((s.focus || s.pinned) && !s.hover) { nx = Math.sin(t*.7)*.7; ny = Math.cos(t*.5)*.5; }
                if (!active) { nx *= .18; ny *= .18; }
                if (s.person[0] === 'menno' && active) { nx = Math.round(nx*7)/7; ny = Math.round(ny*7)/7; }
                s.vx = (s.vx+(nx-s.x)*spring*dt)*Math.pow(drag,dt);
                s.vy = (s.vy+(ny-s.y)*spring*dt)*Math.pow(drag,dt);
                s.x += s.vx*dt; s.y += s.vy*dt;
                const energy = active ? 1 : 0;
                s.parts.forEach((p,n) => {
                    const arm = /arm|hand/.test(p.el.dataset.joint);
                    const idle = s.person[0] === 'odette' ? Math.sin(t+p.phase)*1.4 : 0;
                    const roll = s.x*p.swing+s.y*p.swing*.23+Math.sin(t+p.phase)*energy*(arm?3:1.2)+idle;
                    const scale = s.person[0] === 'anne-fleur' ? 1 : 3;
                    const dx = (s.x*(n%2?-1:1)*4+(active?0:(n%2?2:-2)))*scale;
                    const dy = (s.y*3+Math.sin(t+p.phase)*energy*1.5)*scale;
                    p.el.setAttribute('transform',`translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${roll.toFixed(2)} ${p.origin.join(' ')})`);
                });
                s.layers.forEach(el => {
                    const name = el.dataset.layer;
                    if (name === 'head') el.style.transform = `perspective(550px) rotateX(${-s.y*11}deg) rotateY(${s.x*21}deg) rotateZ(${angle+s.x*4}deg)`;
                    else if (name === 'keyframe') {
                        const mode = el.dataset.motion;
                        const x = active ? nx : 0, y = active ? ny : 0;
                        if (mode === 'hold') {
                            // Hold: wait, then jump. No spring between the positions.
                            if (time-s.holdTime > 180) {
                                s.keyX = Math.round(x*2)/2;
                                s.keyY = Math.round(y*2)/2;
                                s.holdTime = time;
                            }
                        } else if (mode === 'linear') {
                            s.keyX = x; s.keyY = y;
                        } else {
                            const follow = 1-Math.exp(-dt*(mode === 'ease' ? .09 : .045));
                            s.keyX += (x-s.keyX)*follow;
                            s.keyY += (y-s.keyY)*follow;
                        }
                        const arc = mode === 'bezier' ? s.keyX*s.keyX*5 : 0;
                        el.style.transform = `translate3d(${s.keyX*12}px,${s.keyY*9-arc}px,0) rotate(${mode === 'hold' ? 0 : s.keyX*6}deg)`;
                    }
                    else {
                        const factor = { paper:-5,type:8,object:-12,ok:8 }[name], base = { paper:-8,type:-10,object:12,ok:-18 }[name];
                        el.style.transform = `translate3d(${s.x*factor}px,${s.y*factor+Math.sin(t+factor)*energy*2}px,0) rotate(${base+s.x*factor+Math.sin(t)*energy*(name==='ok'?12:2)}deg)`;
                    }
                });
            });
            wake();
        }
        document.addEventListener('pointermove',e => { pointer = { x:e.clientX,y:e.clientY }; wake(); },{passive:true});
        window.addEventListener('scroll',measure,{passive:true});
        window.addEventListener('resize',measure,{passive:true});
        document.addEventListener('visibilitychange',wake);
        reduced.addEventListener('change',() => {
            if (reduced.matches) {
                cancelAnimationFrame(frame); frame = 0;
                scenes.forEach(s => { s.parts.forEach(p => p.el.removeAttribute('transform')); s.layers.forEach(el => el.style.removeProperty('transform')); });
            } else wake();
        });
        measure();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
