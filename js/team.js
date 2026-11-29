/* One shared character component: the same portraits and interactions everywhere. */
(() => {
    const people = [
        { slug: 'menno', name: 'Menno', role: 'AI & tools', mark: 'AI' },
        { slug: 'anne-fleur', name: 'Anne-Fleur', role: 'Animatie', mark: '↗', ok: true },
        { slug: 'vincent', name: 'Vincent', role: 'Concept, 3D & animatie', mark: '3D' },
        { slug: 'odette', name: 'Odette', role: 'Ontwerp & animatie', mark: 'Aa', ok: true },
    ];
    function person(item) {
        return `<article class="crew-person crew-person--${item.slug}">
            <button class="crew-person__stage" type="button" aria-label="Animeer het karakter van ${item.name}" aria-pressed="false">
                <span class="crew-piece crew-piece--paper" aria-hidden="true"></span>
                <span class="crew-piece crew-piece--type" aria-hidden="true">${item.mark}</span>
                <span class="crew-piece crew-piece--head"><img src="assets/team/${item.slug}-cutout.webp" alt="${item.name}" width="480" height="560" loading="lazy"></span>
                <span class="crew-piece crew-piece--body" aria-hidden="true"><img src="assets/team/${item.slug}-body.webp" alt="" width="500" height="900" loading="lazy"></span>
                ${item.ok ? '<span class="crew-piece crew-piece--ok" aria-hidden="true"><img src="assets/cursor-ok.svg" alt="" width="520" height="569" loading="lazy"></span>' : ''}
            </button>
            <div class="crew-person__caption"><h3>${item.name}</h3><p>${item.role}</p></div>
        </article>`;
    }
    function init() {
        document.querySelectorAll('[data-yoko-team]').forEach(grid => {
            if (grid.dataset.teamReady) return;
            grid.dataset.teamReady = 'true';
            grid.innerHTML = people.map(person).join('');
            grid.querySelectorAll('.crew-person__stage').forEach(button => {
                button.addEventListener('click', () => {
                    const pressed = button.getAttribute('aria-pressed') !== 'true';
                    button.setAttribute('aria-pressed', String(pressed));
                    button.classList.toggle('is-assembled', pressed);
                });
            });
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
