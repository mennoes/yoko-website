/* "Wat we doen" op Samenwerken: de drie kaarten zijn tabbladen. De uitleg klapt op dezelfde pagina
   open; zonder JavaScript blijven het gewone links naar de losse pagina's. */
(() => {
    const tabs = [...document.querySelectorAll('[data-do-tab]')];
    if (!tabs.length) return;
    const grid = tabs[0].parentElement;
    const panelOf = tab => document.getElementById(tab.getAttribute('aria-controls'));
    const stacked = window.matchMedia('(max-width: 800px)');
    grid.classList.add('has-do-tabs');

    const place = tab => {
        // Op smalle schermen staat het paneel direct onder de aangeklikte kaart, anders onder de rij.
        const panel = panelOf(tab);
        if (stacked.matches) tab.after(panel); else grid.append(panel);
    };
    const select = (tab, { scroll = false } = {}) => {
        tabs.forEach(other => {
            const active = other === tab;
            other.setAttribute('aria-expanded', String(active));
            other.classList.toggle('is-open', active);
            panelOf(other).hidden = !active;
        });
        place(tab);
        if (scroll && stacked.matches) tab.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    tabs.forEach(tab => tab.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return; // nieuw tabblad blijft werken
        event.preventDefault();
        select(tab, { scroll: true });
        history.replaceState(null, '', `#${tab.dataset.doTab}`);
    }));
    stacked.addEventListener('change', () => place(tabs.find(tab => tab.classList.contains('is-open')) || tabs[0]));
    const fromHash = tabs.find(tab => tab.dataset.doTab === location.hash.slice(1));
    select(fromHash || tabs[0]);
    // Kom je vanaf Home op één van de drie binnen, dan staat die open en in beeld.
    if (fromHash) requestAnimationFrame(() => grid.scrollIntoView({ block: 'start' }));
})();
