/* Los werk voor de Speeltuin. Elk item is één tegel op het canvas.

   src      pad naar het beeld of de video (korte, lichte loop: liefst onder 1 MB)
   type     "video" of "image"
   w, h     afmetingen in pixels (bepalen de verhouding van de tegel)
   poster   alleen bij video: stilstaand beeld dat direct zichtbaar is
   project  naam van het project, staat vet onder de tegel
   text     korte regel eronder, bijvoorbeeld wat het is en voor wie

   Voorbeeld:
   { src: 'assets/speeltuin/radio10-wipe.mp4', type: 'video', w: 1280, h: 720,
     poster: 'assets/speeltuin/radio10-wipe.jpg', project: 'Radio 10', text: 'Wipe voor tv en online' },
*/
window.YOKO_SPEELTUIN = [
    {"src": "assets/speeltuin/r10-leader.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/r10-leader.webp", "project": "Radio 10", "text": "Leader"},
    {"src": "assets/speeltuin/knrm-intro.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/knrm-intro.webp", "project": "KNRM", "text": "Intro"},
    {"src": "assets/speeltuin/zomerschool-leader.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/zomerschool-leader.webp", "project": "Zomerschool", "text": "Leader"},
    {"src": "assets/speeltuin/jules-unlimited.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/jules-unlimited.webp", "project": "Jules Unlimited", "text": "Leader"},
    {"src": "assets/speeltuin/logo-elementen.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/logo-elementen.webp", "project": "Insify", "text": "Logo-animatie"},
    {"src": "assets/speeltuin/dokter-in-de-zaal.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/dokter-in-de-zaal.webp", "project": "Is er een dokter in de zaal?", "text": "Leader"},
    {"src": "assets/speeltuin/r10-eindkaart.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/r10-eindkaart.webp", "project": "Radio 10", "text": "Eindkaart"},
    {"src": "assets/speeltuin/masterclass.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/masterclass.webp", "project": "MAX Masterclass", "text": "Leader"},
    {"src": "assets/speeltuin/argos.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/argos.webp", "project": "Argos", "text": "Logo-animatie"},
    {"src": "assets/speeltuin/wzdw.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/wzdw.webp", "project": "Wat zegt de Wetenschap?", "text": "Leader en vormgeving"},
    {"src": "assets/speeltuin/filemon.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/filemon.webp", "project": "Filemon Slaat Door", "text": "Leader"},
    {"src": "assets/speeltuin/polarsteps-social.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/polarsteps-social.webp", "project": "Polarsteps", "text": "Social"},
    {"src": "assets/speeltuin/leader-02.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/leader-02.webp", "project": "Evenblij met Sara Kroos", "text": "Leader"},
    {"src": "assets/speeltuin/het-lab.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/het-lab.webp", "project": "Het Lab", "text": "Vormgeving"},
    {"src": "assets/speeltuin/r10-wipe.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/r10-wipe.webp", "project": "Radio 10", "text": "Wipe"},
];
