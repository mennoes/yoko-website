(() => {
    const trigger = document.querySelector('[data-showreel-trigger]');
    const dialog = document.querySelector('#showreelDialog');
    const film = dialog?.querySelector('video');
    const preview = trigger?.querySelector('video');
    if (!trigger || !dialog || !film) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let pausedVideos = [];
    let previousOverflow = '';
    if (preview) {
        preview.muted = true;
        preview.defaultMuted = true;
        if (reducedMotion.matches) {
            preview.autoplay = false;
            preview.pause();
        } else {
            preview.play().catch(() => {});
        }
    }
    trigger.addEventListener('click', () => {
        if (dialog.open) return;
        pausedVideos = [...document.querySelectorAll('video')].filter(video => video !== film && !video.paused);
        pausedVideos.forEach(video => video.pause());
        previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        dialog.showModal();
        film.muted = false;
        film.currentTime = 0;
        film.play().catch(() => {});
    });
    const close = () => {
        film.pause();
        dialog.close();
    };
    dialog.querySelector('button').addEventListener('click', close);
    dialog.addEventListener('cancel', () => film.pause());
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    });
    dialog.addEventListener('close', () => {
        film.pause();
        document.body.style.overflow = previousOverflow;
        pausedVideos.forEach(video => video.play().catch(() => {}));
        pausedVideos = [];
        trigger.focus({ preventScroll: true });
    });
})();
