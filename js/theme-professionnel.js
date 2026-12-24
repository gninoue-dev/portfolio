/* Thème professionnel, la page d'accueil du portfolio.
   Je fais du montage vidéo et j'ai codé un éditeur d'animation, du coup j'ai présenté
   mes projets comme dans un logiciel de montage : un écran, des pistes et des clips
   placés à leurs vraies dates. */
(function () {
  const PISTES = ['jeu', 'web', 'ia', 'outil'];
  const EN_PREMIER = ['worldnime2d', 'bot-trading', 'lasespada', 'fond-vivant'];
  const JOUR = 86400000, DEBUT = Date.UTC(2026, 2, 1), FIN = Date.UTC(2027, 0, 1);

  let zone = null, observateurs = [], clips = [], choisi = 0, lecture = null;
  const $ = s => zone.querySelector(s);
  const part = d => (d - DEBUT) / (FIN - DEBUT) * 100;
  const icone = nom => `<i class="${nom}" aria-hidden="true"></i>`;
  const mois = (d, forme) => new Intl.DateTimeFormat(langueCourante, { month: forme, timeZone: 'UTC' }).format(d);

  function gabarit() {
    const p = donnees.profil;
    return `
      <section id="accueil" class="pro-accueil">
        <div class="pro-large pro-intro">
          <div>
            <h1 data-i18n="pro.titre"></h1>
            <p class="pro-bonjour" data-i18n="pro.bonjour"></p>
            <p class="pro-actions">
              <a href="#contact" data-section="contact" class="pro-bouton" data-i18n="pro.bouton-contact"></a>
              <span data-zone-cv="pro-lien"></span>
              <a href="${donnees.liens.github}" target="_blank" rel="noopener" class="pro-lien">GitHub</a>
            </p>
          </div>
          <picture><source srcset="${p.photoWebp}" type="image/webp"><img src="${p.photo}" data-i18n-alt="pro.photo-alt" width="720" height="720" fetchpriority="high"></picture>
        </div>

        <div class="pro-banc" role="group" aria-labelledby="proFrise">
          <div class="pro-ecran" id="proEcran" aria-live="polite"></div>
          <div class="pro-reglages">
            <button id="proAvant" data-i18n-aria="pro.precedent">${icone('fa-solid fa-backward-step')}</button>
            <button id="proLire" class="pro-lire"></button>
            <button id="proApres" data-i18n-aria="pro.suivant">${icone('fa-solid fa-forward-step')}</button>
            <h2 id="proFrise" data-i18n="pro.frise"></h2><p data-i18n="pro.frise-aide"></p>
          </div>
          <div class="pro-defile" id="proDefile"><div class="pro-frise" id="proPistes"></div></div>
          <p class="pro-source" data-i18n="pro.frise-source"></p>
        </div>
      </section>

      <section id="projets" class="pro-large pro-projets" aria-labelledby="titreProjets">
        <h2 id="titreProjets" data-i18n="pro.projets-titre"></h2>
        <div id="proVedettes"></div>
        <h2 class="pro-reste" data-i18n="pro.reste"></h2>
        <ul class="pro-liste" id="proListe"></ul>
      </section>

      <section class="pro-jeu" aria-labelledby="titreJeu">
        <img src="res/jeu-ile.webp" alt="" loading="lazy">
        <div class="pro-large"><div>
          <h2 id="titreJeu" data-i18n="pro.jeu-titre"></h2>
          <p data-i18n="pro.jeu-texte"></p>
          <p class="pro-actions"><button class="pro-bouton" data-aller-theme="gaming" data-i18n="pro.jeu-bouton"></button>
          <button class="pro-lien" data-aller-theme="personnel" data-i18n="pro.manga"></button></p>
        </div></div>
      </section>

      <section id="apropos" class="pro-large pro-apropos" aria-labelledby="titreApropos">
        <h2 id="titreApropos" data-i18n="pro.objectif"></h2>
        <div>
          <p data-i18n="apropos.p1"></p><p data-i18n="apropos.p2"></p><p data-i18n="apropos.p3"></p>
          <p><strong data-i18n="apropos.distinction"></strong></p>
        </div>
      </section>

      <section id="competences" class="pro-competences" aria-labelledby="titreCompetences">
        <div class="pro-large"><h2 id="titreCompetences" data-i18n="pro.competences-titre"></h2><dl id="proCompetences"></dl></div>
      </section>

      <section id="contact" class="pro-large pro-contact" aria-labelledby="titreContact">
        <div>
          <h2 id="titreContact" data-i18n="contact.sous-titre"></h2>
          <p data-i18n="contact.dispo"></p>
          <p class="pro-adresses">
            <a href="mailto:${donnees.liens.email}">${donnees.liens.email}</a>
            <a href="${lienWhatsapp()}" target="_blank" rel="noopener">WhatsApp ${donnees.liens.whatsappAffiche}</a>
            <span class="pro-ville">${tr(p.ville)}</span>
          </p>
        </div>
        <form id="proFormulaire" novalidate>
          <input type="hidden" name="_subject" value="Portfolio : nouveau message">
          <input type="text" name="_honey" class="visuellement-cache" tabindex="-1" autocomplete="off" aria-hidden="true">
          <label for="proNom" data-i18n="contact.label-nom"></label><input type="text" id="proNom" name="Nom" autocomplete="name" required>
          <label for="proEmail" data-i18n="contact.label-email"></label><input type="email" id="proEmail" name="Email" autocomplete="email" required data-i18n-placeholder="contact.placeholder-email">
          <label for="proMessage" data-i18n="contact.label-message"></label><textarea id="proMessage" name="Message" rows="5" required></textarea>
          <button type="submit" class="pro-bouton" id="proEnvoyer"><span data-i18n="contact.bouton-envoyer"></span></button>
          <p class="pro-statut" id="proStatut" role="status"></p>
        </form>
      </section>`;
  }

  /* ---------- Les projets ---------- */
  const lien = (url, cle) => url ? `<a href="${url}" target="_blank" rel="noopener">${t(cle)}</a>` : '';
  const liens = p => `<p class="pro-liens">${lien(p.lienDemo, 'projets.demo')}${lien(p.lienTelechargement, 'projets.telecharger')}${lien(p.lienCode, 'projets.code') || `<span>${t(p.codeBientot ? 'projets.code-bientot' : 'projets.code-prive')}</span>`}</p>`;
  const etat = p => `<span class="pro-etat pro-${p.statut}">${t(`projets.${p.statut}`)}</span>`;
  // un projet sans capture (dépôt privé) garde son nom en grand à la place de l'image
  const image = (p, plus = '') => p.image ? `<img src="${p.image}" alt="" width="800" height="500" ${plus}>` : `<div class="pro-sans-image" aria-hidden="true">${tr(p.nom)}</div>`;

  function rendreProjets() {
    const premiers = EN_PREMIER.map(id => donnees.projets.find(p => p.id === id)).filter(Boolean);
    $('#proVedettes').innerHTML = premiers.map(p => `
      <article>${image(p, 'loading="lazy"')}<div><h3>${tr(p.nom)}</h3><p>${tr(p.description)}</p><p class="pro-technos">${p.technos.join(', ')}</p>${etat(p)}${liens(p)}</div></article>`).join('');
    $('#proListe').innerHTML = donnees.projets.filter(p => !premiers.includes(p)).map(p => `
      <li>${image(p, 'loading="lazy"')}<div><h3>${tr(p.nom)}</h3>${etat(p)}</div><p>${tr(p.description)}</p>${liens(p)}</li>`).join('');
  }
  function rendreCompetences() {
    $('#proCompetences').innerHTML = [...new Set(donnees.competences.map(c => c.categorie))].map(cat =>
      `<div><dt>${t(`categorie.${cat}`)}</dt><dd>${donnees.competences.filter(c => c.categorie === cat).map(c => `<span>${c.nom}</span>`).join(', ')}</dd></div>`).join('');
  }

  /* ---------- La table de montage ----------
     Sur chaque piste, deux clips qui se chevauchent passent sur deux lignes. Les projets
     faits en un ou deux jours ont une largeur minimum, sinon on ne pourrait pas cliquer. */
  function rendreFrise() {
    clips = donnees.projets.filter(p => p.dates).map(p => ({ p, a: Date.parse(p.dates[0]), b: Date.parse(p.dates[1]) + JOUR })).sort((x, y) => x.a - y.a);
    const mini = 27 * JOUR;
    let html = '<div class="pro-regle">';
    for (let m = 2; m < 12; m++) html += `<span style="left:${part(Date.UTC(2026, m, 1))}%">${mois(Date.UTC(2026, m, 1), 'short')}</span>`;
    html += '</div>';
    for (const piste of PISTES) {
      const lignes = [];
      const contenu = clips.map((c, i) => {
        if (c.p.categorie !== piste) return '';
        let debut = c.a, fin = Math.max(c.b, c.a + mini);
        if (fin > FIN) { debut = Math.min(debut, FIN - mini); fin = FIN; }
        let l = lignes.findIndex(x => x <= debut);
        if (l < 0) l = lignes.length;
        lignes[l] = fin;
        return `<button data-clip="${i}" style="left:${part(debut)}%;width:${part(DEBUT + fin - debut)}%;--l:${l}">${tr(c.p.nom)}</button>`;
      }).join('');
      if (contenu) html += `<div class="pro-piste pro-piste-${piste}" style="--n:${lignes.length}"><b>${t(`pro.piste-${piste}`)}</b><div>${contenu}</div></div>`;
    }
    $('#proPistes').innerHTML = `${html}<input type="range" id="proTete" min="0" max="1000" step="1" aria-label="${t('pro.tete')}"><i class="pro-tete" id="proTrait"></i>`;
    $('#proTete').addEventListener('input', e => {
      arreter();
      const d = DEBUT + (FIN - DEBUT) * e.target.value / 1000;
      // parmi les projets en cours à cette date, je prends celui commencé le plus récemment
      let i = clips.length - 1;
      while (i > 0 && !(clips[i].a <= d && d <= Math.max(clips[i].b, clips[i].a + 6 * JOUR))) i--;
      montrer(i, e.target.value / 10);
    });
  }
  function montrer(i, position) {
    choisi = (i + clips.length) % clips.length;
    const { p, a, b } = clips[choisi], x = position ?? part(Math.min((a + b) / 2, a + 12 * JOUR));
    const ecran = $('#proEcran');
    if (ecran.dataset.id !== p.id + langueCourante) {
      ecran.dataset.id = p.id + langueCourante;
      ecran.innerHTML = `<div class="pro-image">${image(p)}</div><div class="pro-fiche"><h3>${tr(p.nom)}</h3><p>${tr(p.description)}</p><p class="pro-technos">${p.technos.join(', ')}</p>${etat(p)}${liens(p)}</div>`;
    }
    $('#proTrait').style.setProperty('--x', x / 100);
    if (position === undefined) $('#proTete').value = x * 10;
    $('#proTete').setAttribute('aria-valuetext', `${mois(DEBUT + (FIN - DEBUT) * x / 100, 'long')}, ${tr(p.nom)}`);
    zone.querySelectorAll('[data-clip]').forEach(c => c.setAttribute('aria-pressed', Number(c.dataset.clip) === choisi));
    const cadre = $('#proDefile');   // sur téléphone la frise est plus large que l'écran, elle suit la lecture
    if (cadre.scrollWidth > cadre.clientWidth && position === undefined) cadre.scrollTo({ left: cadre.scrollWidth * x / 100 - cadre.clientWidth / 2, behavior: mouvementReduit.matches ? 'auto' : 'smooth' });
  }
  function boutonLire() { $('#proLire').innerHTML = `${icone(`fa-solid ${lecture ? 'fa-pause' : 'fa-play'}`)} ${t(lecture ? 'pro.arret' : 'pro.lecture')}`; }
  function arreter() { window.clearInterval(lecture); lecture = null; if (zone) boutonLire(); }

  function brancher() {
    $('#proLire').addEventListener('click', () => {
      if (lecture) { arreter(); return; }
      montrer(choisi + 1);
      lecture = window.setInterval(() => montrer(choisi + 1), 3800);
      boutonLire();
    });
    $('#proAvant').addEventListener('click', () => { arreter(); montrer(choisi - 1); });
    $('#proApres').addEventListener('click', () => { arreter(); montrer(choisi + 1); });
    $('#proPistes').addEventListener('click', e => {
      const c = e.target.closest('[data-clip]');
      if (c) { arreter(); montrer(Number(c.dataset.clip)); }
    });
    zone.querySelectorAll('[data-aller-theme]').forEach(b => b.addEventListener('click', () => appliquerTheme(b.dataset.allerTheme)));
    brancherFormulaire($('#proFormulaire'), $('#proStatut'), $('#proEnvoyer'));
  }

  // souligne dans le menu la partie de la page qu'on est en train de lire
  function suivreSections() {
    const o = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (e.isIntersecting) document.querySelectorAll('.lien-nav').forEach(l => l.classList.toggle('actif', l.dataset.section === e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    zone.querySelectorAll('section[id]').forEach(s => o.observe(s));
    observateurs.push(o);
  }
  function remplir() {
    rendreFrise();
    rendreProjets();
    rendreCompetences();
    boutonLire();
  }

  enregistrerTheme('professionnel', {
    monter(el) {
      zone = el;
      zone.innerHTML = gabarit();
      remplir();
      montrer(Math.max(0, clips.findIndex(c => c.p.id === 'djoman')));
      brancher();
      suivreSections();
    },
    demonter() {
      window.clearInterval(lecture);
      lecture = null;
      observateurs.forEach(o => o.disconnect());
      observateurs = [];
      document.querySelectorAll('.lien-nav.actif').forEach(l => l.classList.remove('actif'));
      zone = null;
    },
    changerLangue() {
      if (!zone) return;
      zone.querySelectorAll('.pro-ville').forEach(el => { el.textContent = tr(donnees.profil.ville); });
      remplir();
      montrer(choisi);
    }
  });
})();
