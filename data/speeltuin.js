/* Los werk voor de Speeltuin. Elk item is één tegel op het canvas: één tegel per project.

   src      korte, lichte loop voor de tegel (zonder geluid, liefst onder 1 MB)
   full     de volledige versie, met geluid; die speelt als je de tegel opent
   slides   in plaats van full: meerdere video's [{src, label}], die openen als carrousel
   type     "video" of "image"
   w, h     afmetingen in pixels (bepalen de verhouding van de tegel)
   poster   stilstaand beeld dat direct zichtbaar is
   project  naam van het project, staat vet onder de tegel
   text     korte regel eronder
*/
window.YOKO_SPEELTUIN = [
    {"src": "assets/speeltuin/radio10.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/radio10.webp", "project": "Radio 10", "text": "Leader, wipes en eindkaart", "full": "assets/speeltuin/radio10-full.mp4"},
    {"src": "assets/speeltuin/gp-tippingpoint.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/gp-tippingpoint.webp", "project": "Greenpeace", "text": "Tipping Point", "full": "assets/speeltuin/gp-tippingpoint-full.mp4"},
    {"src": "assets/speeltuin/knrm-intro.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/knrm-intro.webp", "project": "KNRM", "text": "Intro", "full": "assets/speeltuin/knrm-intro-full.mp4"},
    {"src": "assets/speeltuin/zero-density-lino.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/zero-density-lino.webp", "project": "Zero Density", "text": "LINO-campagne", "full": "assets/speeltuin/zero-density-lino-full.mp4"},
    {"src": "assets/speeltuin/fremantle.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/fremantle.webp", "project": "Motion reel", "text": "Studio Yoko", "full": "assets/speeltuin/fremantle-full.mp4"},
    {"src": "assets/speeltuin/planeet-musk.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/planeet-musk.webp", "project": "HUMAN", "text": "Leader Planeet Musk", "full": "assets/speeltuin/planeet-musk-full.mp4"},
    {"src": "assets/speeltuin/argos.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/argos.webp", "project": "Argos", "text": "Logo-animatie", "full": "assets/speeltuin/argos-full.mp4"},
    {"src": "assets/speeltuin/zomerschool-leader.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/zomerschool-leader.webp", "project": "Zomerschool", "text": "Leader", "full": "assets/speeltuin/zomerschool-leader-full.mp4"},
    {"src": "assets/speeltuin/insify.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/insify.webp", "project": "Insify", "text": "Campagne-animaties", "full": "assets/speeltuin/insify-full.mp4"},
    {"src": "assets/speeltuin/polarsteps-brandmovie.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/polarsteps-brandmovie.webp", "project": "Polarsteps", "text": "Brandmovie", "full": "assets/speeltuin/polarsteps-brandmovie-full.mp4"},
    {"src": "assets/speeltuin/jules-unlimited.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/jules-unlimited.webp", "project": "Jules Unlimited", "text": "Leader", "full": "assets/speeltuin/jules-unlimited-full.mp4"},
    {"src": "assets/speeltuin/highlights-2023.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/highlights-2023.webp", "project": "Yoko", "text": "Highlights 2023", "full": "assets/speeltuin/highlights-2023-full.mp4"},
    {"src": "assets/speeltuin/zero-density-brandmovie.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/zero-density-brandmovie.webp", "project": "Zero Density", "text": "Brandmovie", "full": "assets/speeltuin/zero-density-full.mp4"},
    {"src": "assets/speeltuin/witte-man.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/witte-man.webp", "project": "Omroep ZWART", "text": "De Witte Man", "full": "assets/speeltuin/witte-man-full.mp4"},
    {"src": "assets/speeltuin/dokter-in-de-zaal.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/dokter-in-de-zaal.webp", "project": "Is er een dokter in de zaal?", "text": "Leader", "full": "assets/speeltuin/dokter-in-de-zaal-full.mp4"},
    {"src": "assets/speeltuin/krajicek.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/krajicek.webp", "project": "Krajicek Foundation", "text": "Vormgeving Let’s Play Cup", "full": "assets/speeltuin/krajicek-full.mp4"},
    {"src": "assets/speeltuin/masterclass.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/masterclass.webp", "project": "MAX Masterclass", "text": "Leader", "full": "assets/speeltuin/masterclass-full.mp4"},
    {"src": "assets/speeltuin/gp-diepzee.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/gp-diepzee.webp", "project": "Greenpeace", "text": "Diepzeemijnbouw", "full": "assets/speeltuin/gp-diepzee-full.mp4"},
    {"src": "assets/speeltuin/medische-scholing.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/medische-scholing.webp", "project": "Medische Scholing", "text": "Vormgeving", "full": "assets/speeltuin/medische-scholing-full.mp4"},
    {"src": "assets/speeltuin/wonen-zuid.mp4", "type": "video", "w": 720, "h": 540, "poster": "assets/speeltuin/wonen-zuid.webp", "project": "Wonen Zuid", "text": "Animatie", "full": "assets/speeltuin/wonen-zuid-full.mp4"},
    {"src": "assets/speeltuin/wzdw.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/wzdw.webp", "project": "Wat zegt de Wetenschap?", "text": "Leader en vormgeving", "full": "assets/speeltuin/wzdw-full.mp4"},
    {"src": "assets/speeltuin/dickpics.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/dickpics.webp", "project": "Dickpics", "text": "Titelshot", "full": "assets/speeltuin/dickpics-full.mp4"},
    {"src": "assets/speeltuin/zero-density-ibc.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/zero-density-ibc.webp", "project": "Zero Density", "text": "IBC 2024", "full": "assets/speeltuin/zero-density-ibc24.mp4"},
    {"src": "assets/speeltuin/reference-man.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/reference-man.webp", "project": "Reference Man", "text": "Vormgeving", "full": "assets/speeltuin/reference-man-full.mp4"},
    {"src": "assets/speeltuin/werkplaats.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/werkplaats.webp", "project": "Werkplaats", "text": "Vormgeving", "full": "assets/speeltuin/werkplaats-full.mp4"},
    {"src": "assets/speeltuin/wintergames.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/wintergames.webp", "project": "Wintergames", "text": "Leader", "full": "assets/speeltuin/wintergames-full.mp4"},
    {"src": "assets/speeltuin/filemon.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/filemon.webp", "project": "Filemon Slaat Door", "text": "Leader", "full": "assets/speeltuin/filemon-full.mp4"},
    {"src": "assets/speeltuin/ish.mp4", "type": "video", "w": 720, "h": 720, "poster": "assets/speeltuin/ish.webp", "project": "ISH Dance Collective", "text": "Vormgeving", "full": "assets/speeltuin/ish-full.mp4"},
    {"src": "assets/speeltuin/polarsteps-social.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/polarsteps-social.webp", "project": "Polarsteps", "text": "Social", "full": "assets/speeltuin/polarsteps-social-full.mp4"},
    {"src": "assets/speeltuin/gp-rabo.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/gp-rabo.webp", "project": "Greenpeace", "text": "Rabo-explainer", "full": "assets/speeltuin/gp-rabo-full.mp4"},
    {"src": "assets/speeltuin/medialogica.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/medialogica.webp", "project": "Medialogica", "text": "Animaties en infographics", "slides": [{"src": "assets/speeltuin/medialogica-lobby.mp4", "label": "Lobbybelangen"}, {"src": "assets/speeltuin/medialogica-telegraaf.mp4", "label": "De voorpagina"}, {"src": "assets/speeltuin/medialogica-contracten.mp4", "label": "Geheime contracten"}, {"src": "assets/speeltuin/medialogica-full.mp4", "label": "Europese subsidie"}, {"src": "assets/speeltuin/medialogica-vindicat-1.mp4", "label": "Vindicat in het nieuws"}, {"src": "assets/speeltuin/medialogica-vindicat-2.mp4", "label": "Vindicat: de berichtgeving"}, {"src": "assets/speeltuin/medialogica-maccabi.mp4", "label": "Maccabi: reacties op X"}]},
    {"src": "assets/speeltuin/zero-density-post.mp4", "type": "video", "w": 600, "h": 800, "poster": "assets/speeltuin/zero-density-post.webp", "project": "Zero Density", "text": "Socialpost", "full": "assets/speeltuin/zero-density-social.mp4"},
    {"src": "assets/speeltuin/leader-02.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/leader-02.webp", "project": "Evenblij met Sara Kroos", "text": "Leader", "full": "assets/speeltuin/leader-02-full.mp4"},
    {"src": "assets/speeltuin/filiaal.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/filiaal.webp", "project": "Het Filiaal", "text": "The Never Ending Story", "full": "assets/speeltuin/filiaal-full.mp4"},
    {"src": "assets/speeltuin/wzdw-palestina.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/wzdw-palestina.webp", "project": "Wat zegt de Wetenschap?", "text": "Palestina", "full": "assets/speeltuin/wzdw-palestina-full.mp4"},
    {"src": "assets/speeltuin/het-lab.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/het-lab.webp", "project": "Het Lab", "text": "Vormgeving", "full": "assets/speeltuin/het-lab-full.mp4"},
    {"src": "assets/speeltuin/faces-of-science.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/faces-of-science.webp", "project": "Faces of Science", "text": "Leader en vormgeving", "full": "assets/speeltuin/faces-of-science-full.mp4"},
    {"src": "assets/speeltuin/liayn.mp4", "type": "video", "w": 720, "h": 406, "poster": "assets/speeltuin/liayn.webp", "project": "Laugh Is All You Need", "text": "Leader", "full": "assets/speeltuin/liayn-full.mp4"},
];
