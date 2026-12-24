/* Thème professionnel : c'est la page « classique » du portfolio.
   Les textes viennent de traductions.js et les projets de donnees.js, donc pour ajouter
   un projet je n'ai rien à toucher ici. */
(function () {
  const ICONES_CATEGORIES = {
    jeu: 'fa-solid fa-gamepad',
    web: 'fa-solid fa-globe',
    ia: 'fa-solid fa-wand-magic-sparkles',
    outil: 'fa-solid fa-screwdriver-wrench'
  };
  const ICONES_THEMES = {
    professionnel: 'fa-solid fa-briefcase',
    gaming: 'fa-solid fa-gamepad',
    personnel: 'fa-solid fa-bolt'
  };

  let zoneCourante = null;
  let filtreProjets = 'tout';
  let observateurs = [];

  function gabarit() {
    const p = donnees.profil;
    return `
      <div class="pro-fond" aria-hidden="true">
        <canvas id="proParticules"></canvas>
      </div>

      <div class="pro-avance-page" aria-hidden="true"></div>

      <section id="accueil" class="pro-accueil">
        <div class="pro-ecran">
        <div class="pro-accueil-conteneur">
          <div class="pro-accueil-texte">
            <p class="pro-salutation pro-entree"><span class="pro-trait"></span><span data-i18n="pro.salutation"></span></p>
            <h1 class="pro-titre pro-entree">
              <span class="pro-jesuis" data-i18n="pro.jesuis"></span>
              <span class="pro-nom">${p.nomComplet.replace(/-/g, "&#8209;")}</span>
            </h1>
            <p class="pro-role pro-entree" data-i18n-html="pro.role"></p>
            <p class="pro-accroche pro-entree" data-i18n="pro.accroche"></p>
            <p class="pro-pastilles pro-entree">
              <span class="pro-langage"><i class="fa-solid fa-code" aria-hidden="true"></i>
                <span data-i18n="pro.langage"></span> <strong>${p.langageFavori}</strong></span>
              <span class="pro-langage"><i class="fa-solid fa-location-dot" aria-hidden="true"></i>
                <span class="pro-ville">${tr(p.ville)}</span></span>
            </p>
            <div class="pro-actions pro-entree">
              <a href="#projets" data-section="projets" class="bouton-action bouton-principal">
                <span data-i18n="pro.bouton-projets"></span> <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
              <a href="#contact" data-section="contact" class="bouton-action bouton-secondaire">
                <i class="fa-solid fa-envelope" aria-hidden="true"></i> <span data-i18n="pro.bouton-contact"></span></a>
              <span data-zone-cv="bouton-action pro-bouton-cv"></span>
              <a href="${donnees.liens.github}" target="_blank" rel="noopener" class="pro-bouton-icone" aria-label="GitHub" title="GitHub">
                <i class="fa-brands fa-github" aria-hidden="true"></i></a>
            </div>
          </div>

          <div class="pro-accueil-visuel pro-entree">
            <div class="pro-carte-photo">
              <span class="pro-anneau" aria-hidden="true"></span>
              <span class="pro-orbite" aria-hidden="true"><span></span></span>
              <picture>
                <source srcset="${p.photoWebp}" type="image/webp">
                <img src="${p.photo}" data-i18n-alt="pro.photo-alt" class="pro-photo" width="720" height="720" fetchpriority="high">
              </picture>
              <span class="pro-badge pro-badge-experience">
                <span class="pro-badge-chiffre" data-compteur="${anneesExperience()}">0</span>
                <span class="pro-badge-libelle" data-i18n="pro.badge-experience"></span>
              </span>
              <span class="pro-badge pro-badge-projets">
                <span class="pro-badge-chiffre" data-compteur="${donnees.projets.length}">0</span>
                <span class="pro-badge-libelle" data-i18n="pro.badge-projets"></span>
              </span>
            </div>
          </div>
        </div>

        <a href="#apropos" data-section="apropos" class="pro-defiler" data-i18n-aria="pro.defiler">
          <span class="pro-souris" aria-hidden="true"><span></span></span>
        </a>

        <p class="pro-signature" aria-hidden="true">${[...'Dev.Gninoue'].map(l => `<span class="pro-lettre${l === '.' ? ' pro-lettre-point' : ''}">${l}</span>`).join('')}</p>
        </div>
      </section>

      <section id="apropos" class="pro-section pro-apropos" aria-labelledby="titreApropos">
        <div class="pro-conteneur">
          <h2 class="pro-etiquette pro-revele" id="titreApropos"><span class="pro-num">01.</span> <span data-i18n="apropos.titre"></span></h2>
          <div class="pro-apropos-grille">
            <div class="pro-apropos-texte">
              <p class="pro-phrase" data-phrase="apropos.p1"></p>
              <p class="pro-phrase" data-phrase="apropos.p2"></p>
              <p class="pro-phrase" data-phrase="apropos.p3"></p>
              <ul class="pro-puces pro-revele">
                <li><i class="fa-solid fa-graduation-cap" aria-hidden="true"></i><span data-i18n="apropos.etudes"></span></li>
                <li><i class="fa-solid fa-trophy" aria-hidden="true"></i><span data-i18n="apropos.distinction"></span></li>
                <li><i class="fa-solid fa-flag-checkered" aria-hidden="true"></i><span data-i18n="apropos.objectif"></span></li>
              </ul>
            </div>
            <aside class="pro-carte-identite">
              <p class="pro-identite-nom">Gninoue<br>Jean-Marc</p>
              <span class="pro-identite-separateur"></span>
              <p class="pro-identite-role" data-i18n="profil.role-court"></p>
              <dl class="pro-chiffres">
                <div><dt data-i18n="apropos.chiffre-projets"></dt><dd data-compteur="${donnees.projets.length}">0</dd></div>
                <div><dt data-i18n="apropos.chiffre-competences"></dt><dd data-compteur="${donnees.competences.length}">0</dd></div>
                <div><dt data-i18n="apropos.chiffre-annees"></dt><dd data-compteur="${anneesExperience()}">0</dd></div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section id="projets" class="pro-section pro-projets" aria-labelledby="titreProjets">
        <div class="pro-ecran">
          <div class="pro-conteneur pro-entete-section">
            <h2 class="pro-etiquette pro-revele" id="titreProjets"><span class="pro-num">02.</span> <span data-i18n="projets.titre"></span></h2>
            <div class="pro-filtres pro-revele" role="group" data-i18n-aria="projets.filtrer" id="proFiltres"></div>
          </div>
          <div class="pro-grille-projets" id="proGrilleProjets"></div>
          <div class="pro-conteneur pro-pied-projets">
            <p class="pro-avance-projets" aria-hidden="true"><b>1</b><span><i></i></span><em></em></p>
            <a href="${donnees.liens.github}?tab=repositories" target="_blank" rel="noopener" class="bouton-action bouton-secondaire">
              <i class="fa-brands fa-github" aria-hidden="true"></i> <span data-i18n="projets.voir-github"></span></a>
          </div>
        </div>
      </section>

      <section id="competences" class="pro-section pro-competences" aria-labelledby="titreCompetences">
        <div class="pro-conteneur">
          <h2 class="pro-etiquette pro-revele" id="titreCompetences"><span class="pro-num">03.</span> <span data-i18n="competences.titre"></span></h2>
          <div class="pro-grille-competences" id="proGrilleCompetences"></div>
        </div>
      </section>

      <section id="contact" class="pro-section pro-contact" aria-labelledby="titreContact">
        <div class="pro-conteneur">
          <h2 class="pro-etiquette pro-revele" id="titreContact"><span class="pro-num">04.</span> <span data-i18n="contact.titre"></span></h2>
          <div class="pro-contact-grille">
            <div class="pro-contact-intro">
              <p class="pro-contact-sous-titre" data-i18n="contact.sous-titre"></p>
              <p class="pro-disponibilite"><span class="pro-point-dispo" aria-hidden="true"></span><span data-i18n="contact.dispo"></span></p>
              <div class="pro-carte-cv">
                <span class="pro-carte-cv-icone"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i></span>
                <div>
                  <p class="pro-carte-cv-titre" data-i18n="cv.titre"></p>
                  <p class="pro-carte-cv-texte" data-i18n="cv.texte"></p>
                </div>
                <span data-zone-cv="bouton-action bouton-principal"></span>
              </div>
              <ul class="pro-contact-infos">
                <li><a href="mailto:${donnees.liens.email}"><span class="pro-contact-icone"><i class="fa-solid fa-envelope" aria-hidden="true"></i></span>
                  <span><small data-i18n="contact.email"></small>${donnees.liens.email}</span></a></li>
                <li><a href="https://wa.me/${donnees.liens.whatsapp}" target="_blank" rel="noopener"><span class="pro-contact-icone"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></span>
                  <span><small data-i18n="contact.whatsapp"></small>${donnees.liens.whatsappAffiche}</span></a></li>
                <li><a href="${donnees.liens.github}" target="_blank" rel="noopener"><span class="pro-contact-icone"><i class="fa-brands fa-github" aria-hidden="true"></i></span>
                  <span><small data-i18n="contact.github"></small>github.com/gninoue-dev</span></a></li>
                <li><span class="pro-contact-ligne"><span class="pro-contact-icone"><i class="fa-solid fa-location-dot" aria-hidden="true"></i></span>
                  <span><small data-i18n="contact.localisation"></small><span class="pro-ville">${tr(p.ville)}</span></span></span></li>
              </ul>
            </div>

            <form class="pro-formulaire" id="proFormulaire" novalidate>
              <h3 class="pro-formulaire-titre" data-i18n="contact.formulaire-titre"></h3>
              <input type="hidden" name="_subject" value="Portfolio : nouveau message">
              <input type="text" name="_honey" class="visuellement-cache" tabindex="-1" autocomplete="off" aria-hidden="true">
              <div class="pro-champ">
                <label for="proNom" data-i18n="contact.label-nom"></label>
                <input type="text" id="proNom" name="Nom" autocomplete="name" required data-i18n-placeholder="contact.placeholder-nom">
              </div>
              <div class="pro-champ">
                <label for="proEmail" data-i18n="contact.label-email"></label>
                <input type="email" id="proEmail" name="Email" autocomplete="email" required data-i18n-placeholder="contact.placeholder-email">
              </div>
              <div class="pro-champ">
                <label for="proMessage" data-i18n="contact.label-message"></label>
                <textarea id="proMessage" name="Message" rows="5" required data-i18n-placeholder="contact.placeholder-message"></textarea>
              </div>
              <button type="submit" class="bouton-action bouton-principal" id="proEnvoyer">
                <i class="fa-solid fa-paper-plane" aria-hidden="true"></i> <span data-i18n="contact.bouton-envoyer"></span>
              </button>
              <p class="pro-statut" id="proStatut" role="status"></p>
            </form>
          </div>
        </div>
      </section>

      <section class="pro-section pro-changer-theme" aria-labelledby="titreChangerTheme">
        <div class="pro-conteneur">
          <h2 class="pro-changer-titre" id="titreChangerTheme" data-i18n="pro.essayer-theme"></h2>
          <p class="pro-changer-texte" data-i18n="pro.essayer-theme-texte"></p>
          <div class="pro-ile" aria-hidden="true"><img src="res/jeu-ile.webp" alt="" width="1585" height="800" loading="lazy"></div>
          <div class="pro-cartes-themes">
            ${ORDRE_THEMES.filter(n => n !== 'professionnel').map(nom => `
              <button class="pro-carte-theme pro-carte-theme-${nom}" data-aller-theme="${nom}">
                <span class="pro-carte-theme-icone"><i class="${ICONES_THEMES[nom]}" aria-hidden="true"></i></span>
                <span class="pro-carte-theme-texte">
                  <strong data-i18n="theme.${nom}"></strong>
                  <small data-i18n="theme.description-${nom}"></small>
                </span>
                <i class="fa-solid fa-arrow-right pro-carte-theme-fleche" aria-hidden="true"></i>
              </button>`).join('')}
          </div>
          <button class="pro-bouton-changer" id="proBoutonChanger">
            <i class="fa-solid fa-shuffle" aria-hidden="true"></i> <span data-i18n="pro.essayer-bouton"></span>
          </button>
        </div>
      </section>
    `;
  }

  // Je coupe les phrases mot par mot pour pouvoir les allumer une par une au défilement
  function rendrePhrases() {
    zoneCourante.querySelectorAll('[data-phrase]').forEach(el => {
      el.innerHTML = t(el.dataset.phrase).split(' ').map(mot => `<span>${echapperHtml(mot)}</span>`).join(' ');
    });
  }

  function rendreCompetences() {
    const grille = zoneCourante.querySelector('#proGrilleCompetences');
    grille.innerHTML = donnees.competences.map(c => `
      <div class="pro-case-competence"><article class="pro-carte-competence">
        <div class="pro-competence-haut">
          <span class="pro-competence-icone"><i class="${c.icone}" aria-hidden="true"></i></span>
          <span class="pro-competence-categorie">${t(`categorie.${c.categorie}`)}</span>
        </div>
        <h3 class="pro-competence-nom">${c.nom}</h3>
      </article></div>`).join('');
  }

  function initialesProjet(nom) {
    return nom.split(/\s+/).slice(0, 2).map(m => m[0]).join('').toUpperCase();
  }

  function rendreFiltres() {
    const categories = ['tout', ...new Set(donnees.projets.map(p => p.categorie))];
    zoneCourante.querySelector('#proFiltres').innerHTML = categories.map(c => `
      <button class="pro-filtre ${c === filtreProjets ? 'actif' : ''}" data-filtre="${c}" aria-pressed="${c === filtreProjets}">
        ${t(`categorie.${c}`)}
      </button>`).join('');
  }

  function rendreProjets() {
    const grille = zoneCourante.querySelector('#proGrilleProjets');
    const liste = donnees.projets.filter(p => filtreProjets === 'tout' || p.categorie === filtreProjets);
    grille.innerHTML = liste.map((projet) => {
      const visuel = projet.image
        ? `<img src="${projet.image}" alt="${tr(projet.nom)}" loading="lazy">`
        : `<div class="pro-visuel-reserve pro-visuel-${projet.categorie}" role="img" aria-label="${tr(projet.nom)} — ${t('projets.capture-a-venir')}">
             <span class="pro-visuel-initiales">${initialesProjet(tr(projet.nom))}</span>
             <i class="${ICONES_CATEGORIES[projet.categorie]} pro-visuel-icone" aria-hidden="true"></i>
           </div>`;
      const lienCode = projet.lienCode
        ? `<a href="${projet.lienCode}" target="_blank" rel="noopener" class="pro-lien-projet"><i class="fa-brands fa-github" aria-hidden="true"></i> ${t('projets.code')}</a>`
        : `<span class="pro-lien-projet pro-lien-inactif"><i class="fa-solid fa-lock" aria-hidden="true"></i> ${t(projet.codeBientot ? 'projets.code-bientot' : 'projets.code-prive')}</span>`;
      const lienDemo = projet.lienDemo
        ? `<a href="${projet.lienDemo}" target="_blank" rel="noopener" class="pro-lien-projet pro-lien-demo"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${t('projets.demo')}</a>`
        : '';
      const lienTelechargement = projet.lienTelechargement
        ? `<a href="${projet.lienTelechargement}" target="_blank" rel="noopener" class="pro-lien-projet pro-lien-demo"><i class="fa-solid fa-download" aria-hidden="true"></i> ${t('projets.telecharger')}</a>`
        : '';
      return `
        <div class="pro-case-projet"><article class="pro-carte-projet${projet.vedette ? ' pro-projet-vedette' : ''}" style="view-transition-name: pro-projet-${projet.id}">
          <div class="pro-projet-image">
            ${visuel}
            <span class="pro-badge-statut pro-statut-${projet.statut}">${t(`projets.${projet.statut}`)}</span>
            ${projet.vedette ? `<span class="pro-badge-vedette"><i class="fa-solid fa-star" aria-hidden="true"></i> ${t('projets.vedette')}</span>` : ''}
          </div>
          <div class="pro-projet-contenu">
            <p class="pro-projet-categorie"><i class="${ICONES_CATEGORIES[projet.categorie]}" aria-hidden="true"></i> ${t(`categorie.${projet.categorie}`)}</p>
            <h3 class="pro-projet-nom">${tr(projet.nom)}</h3>
            <p class="pro-projet-description">${tr(projet.description)}</p>
            <ul class="pro-projet-technos">${projet.technos.map(x => `<li>${x}</li>`).join('')}</ul>
            <div class="pro-projet-liens">${lienCode}${lienDemo}${lienTelechargement}</div>
          </div>
        </article></div>`;
    }).join('');
  }

  function animerCompteur(el) {
    const cible = parseInt(el.dataset.compteur, 10);
    if (mouvementReduit.matches) { el.textContent = cible; return; }
    const debut = performance.now();
    const duree = 1200;
    function etape(maintenant) {
      const progression = Math.min((maintenant - debut) / duree, 1);
      const adouci = 1 - Math.pow(1 - progression, 3);
      el.textContent = Math.round(cible * adouci);
      if (progression < 1) requestAnimationFrame(etape);
    }
    requestAnimationFrame(etape);
  }

  function observerRevelations(racine) {
    const elements = racine.querySelectorAll('.pro-revele:not(.visible)');
    if (!('IntersectionObserver' in window) || mouvementReduit.matches) {
      elements.forEach(el => el.classList.add('visible'));
      return;
    }
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach(entree => {
        if (entree.isIntersecting) {
          entree.target.classList.add('visible');
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elements.forEach(el => observateur.observe(el));
    observateurs.push(observateur);
  }

  function observerCompteurs() {
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach(entree => {
        if (entree.isIntersecting) {
          animerCompteur(entree.target);
          observateur.unobserve(entree.target);
        }
      });
    }, { threshold: 0.5 });
    zoneCourante.querySelectorAll('[data-compteur]').forEach(el => observateur.observe(el));
    observateurs.push(observateur);
  }

  // Ce code permet de souligner dans le menu la section qu'on est en train de lire
  function observerSections() {
    const liens = document.querySelectorAll('.lien-nav');
    const observateur = new IntersectionObserver((entrees) => {
      entrees.forEach(entree => {
        if (!entree.isIntersecting) return;
        liens.forEach(l => l.classList.toggle('actif', l.dataset.section === entree.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    zoneCourante.querySelectorAll('section[id]').forEach(s => observateur.observe(s));
    observateurs.push(observateur);
  }

  /* ---------- Le défilement pilote les animations ----------
     Ici je ne lance aucune animation « toute seule » : chaque scène reçoit un nombre
     entre 0 et 1 qui dit où on en est dans la page. Du coup si on remonte, tout se rejoue à l'envers. */
  let scenes = [];
  let yLisse = 0;
  let image = 0;
  let dernierTemps = 0;
  let guetteurTaille = null;
  let longueurRail = 0;
  let particules = null;

  const borner = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  // la part de p qui se trouve entre a et b, ramenée entre 0 et 1
  const part = (p, a, b) => borner((p - a) / (b - a));
  const adoucir = (p) => 1 - Math.pow(1 - p, 3);

  // offsetTop ignore les transform, donc la mesure reste juste même quand l'élément est en train de bouger
  function hautDe(el) {
    let y = 0;
    for (; el; el = el.offsetParent) y += el.offsetTop;
    return y;
  }

  // la scène va de 0 à 1 pendant que le haut de l'élément monte de « de » à « a » (en hauteurs d'écran)
  function sceneEntree(el, de, a, jouer) {
    const haut = hautDe(el);
    scenes.push({ debut: haut - de * innerHeight, fin: haut - a * innerHeight, jouer });
  }

  function sceneAccueil() {
    const $ = (s) => zoneCourante.querySelector(s);
    const section = $('#accueil');
    const texte = $('.pro-accueil-texte');
    const photo = $('.pro-carte-photo');
    const orbite = $('.pro-orbite');
    const signature = $('.pro-signature');
    const lettres = [...signature.querySelectorAll('.pro-lettre')];
    const badges = zoneCourante.querySelectorAll('.pro-badge');
    const souris = $('.pro-defiler');
    const milieu = (lettres.length - 1) / 2;

    // les lettres arrivent éparpillées et viennent se ranger pour écrire Dev.Gninoue
    const ecrire = (p) => lettres.forEach((lettre, i) => {
      if (particules) {
        // les particules ont déjà écrit le mot, les vraies lettres prennent juste le relais à la fin
        lettre.style.opacity = part(p, 0.8 + i * 0.008, 0.9 + i * 0.008);
        lettre.style.transform = '';
        return;
      }
      const e = adoucir(part(p, Math.abs(i - milieu) * 0.05, 0.65 + Math.abs(i - milieu) * 0.05));
      const cote = i - milieu;
      lettre.style.opacity = e;
      lettre.style.transform = `translate(${cote * (1 - e) * 60}px, ${(i % 2 ? 1 : -1) * (1 - e) * 160}px) rotate(${cote * (1 - e) * 14}deg)`;
    });

    if (!section.classList.contains('epinglee')) {
      // petit écran : pas d'épinglage, la signature est juste sous l'accueil
      [texte, photo, orbite, souris, ...badges].forEach(el => el.removeAttribute('style'));
      sceneEntree(signature, 1.05, 0.35, (p) => { if (particules) particules.etat.mot = part(p, 0, 0.85); ecrire(p); });
      return;
    }

    // je mesure le chemin de la photo jusqu'au milieu de l'écran
    photo.style.transform = '';
    const r = photo.getBoundingClientRect();
    const versCentre = document.documentElement.clientWidth / 2 - (r.left + r.width / 2);
    scenes.push({
      debut: 0,
      fin: section.offsetHeight - innerHeight,
      jouer(p) {
        const depart = part(p, 0.02, 0.36);
        texte.style.opacity = 1 - depart;
        texte.style.transform = `translateX(${-depart * 160}px)`;
        texte.style.visibility = depart === 1 ? 'hidden' : '';
        souris.style.opacity = 1 - part(p, 0, 0.12);
        badges.forEach(b => { b.style.opacity = 1 - part(p, 0.05, 0.25); });

        const centre = adoucir(part(p, 0.05, 0.42));
        const recul = part(p, 0.42, 0.72);
        photo.style.transform = `translateX(${versCentre * centre}px) scale(${1 + centre * 0.3 - recul * 0.75})`;
        photo.style.opacity = 1 - part(p, 0.5, 0.7);
        orbite.style.rotate = `${p * 300}deg`;

        if (particules) particules.etat.mot = part(p, 0.4, 0.8);
        ecrire(part(p, 0.46, 0.86));
        signature.style.opacity = part(p, 0.46, 0.52);
      }
    });
  }

  function sceneApropos() {
    zoneCourante.querySelectorAll('.pro-phrase').forEach(phrase => {
      const mots = [...phrase.children];
      sceneEntree(phrase, 0.88, 0.45, (p) => {
        const avance = p * (mots.length + 6);
        mots.forEach((mot, i) => { mot.style.opacity = 0.2 + 0.8 * borner((avance - i) / 6); });
      });
    });

    const carte = zoneCourante.querySelector('.pro-carte-identite');
    sceneEntree(zoneCourante.querySelector('.pro-apropos-grille'), 0.95, 0.35, (p) => {
      const reste = 1 - adoucir(p);
      carte.style.opacity = part(p, 0, 0.4);
      carte.style.transform = `perspective(1000px) translateY(${reste * 90}px) rotateY(${reste * -55}deg)`;
    });
  }

  function sceneProjets() {
    const section = zoneCourante.querySelector('#projets');
    const rail = section.querySelector('.pro-grille-projets');
    const cases = [...rail.children];
    const compteur = section.querySelector('.pro-avance-projets b');
    const trait = section.querySelector('.pro-avance-projets i');
    section.querySelector('.pro-avance-projets em').textContent = cases.length;

    if (!section.classList.contains('epinglee')) {
      longueurRail = 0;
      section.style.height = '';
      rail.style.transform = '';
      cases.forEach(c => sceneEntree(c, 1.02, 0.68, (p) => {
        const reste = 1 - adoucir(p);
        c.style.opacity = 0.15 + 0.85 * p;
        c.style.transform = `translateY(${reste * 70}px) scale(${1 - reste * 0.08})`;
      }));
      return;
    }

    /* Sur grand écran la section reste collée et les projets passent de droite à gauche.
       J'ai mis 0.7 parce que faire défiler 18 cartes à la même vitesse que la molette c'était trop long. */
    const largeur = document.documentElement.clientWidth;
    longueurRail = Math.max(0, rail.offsetWidth - largeur);
    section.style.height = `${innerHeight + longueurRail * 0.7}px`;
    const centres = cases.map(c => c.offsetLeft + c.offsetWidth / 2);
    const debut = hautDe(section);
    scenes.push({
      debut,
      fin: debut + Math.max(1, longueurRail * 0.7),
      jouer(p) {
        const x = p * longueurRail;
        rail.style.transform = `translateX(${-x}px)`;
        cases.forEach((c, i) => {
          const ecart = (centres[i] - x - largeur / 2) / largeur;
          if (Math.abs(ecart) > 0.9) return;
          // au milieu la carte est bien droite pour rester lisible, elle ne se tourne que vers les bords
          const bord = Math.sign(ecart) * part(Math.abs(ecart), 0.3, 0.75);
          c.style.opacity = '';
          c.style.transform = bord ? `perspective(1100px) rotateY(${bord * -32}deg) scale(${1 - Math.abs(bord) * 0.12})` : 'none';
        });
        compteur.textContent = Math.round(p * (cases.length - 1)) + 1;
        trait.style.transform = `scaleX(${longueurRail ? p : 1})`;
      }
    });
  }

  function sceneCompetences() {
    // les cartes sont en vrac au départ et se rangent dans la grille quand on descend
    zoneCourante.querySelectorAll('.pro-case-competence').forEach((c, i) => {
      const dx = ((i * 97) % 240) - 120;
      const angle = ((i * 53) % 50) - 25;
      sceneEntree(c, 1.05, 0.68, (p) => {
        const reste = 1 - adoucir(p);
        c.style.opacity = part(p, 0, 0.5);
        c.style.transform = `translate(${dx * reste}px, ${110 * reste}px) rotate(${angle * reste}deg)`;
      });
    });
  }

  function sceneFin() {
    const grille = zoneCourante.querySelector('.pro-contact-grille');
    const [gauche, droite] = grille.children;
    sceneEntree(grille, 0.95, 0.5, (p) => {
      const reste = 1 - adoucir(p);
      gauche.style.opacity = droite.style.opacity = part(p, 0, 0.6);
      gauche.style.transform = `translateX(${-90 * reste}px)`;
      droite.style.transform = `translateX(${90 * reste}px)`;
    });

    const cadre = zoneCourante.querySelector('.pro-ile');
    const ile = cadre.firstElementChild;
    sceneEntree(cadre, 1, 0.3, (p) => {
      cadre.style.transform = `scale(${0.72 + 0.28 * adoucir(p)})`;
      ile.style.transform = `scale(${1.35 - 0.35 * p})`;
    });
  }

  function mesurer() {
    if (!zoneCourante || mouvementReduit.matches) return;
    // je n'épingle que si l'écran est assez grand, sinon le contenu serait coupé
    const grand = window.matchMedia('(min-width: 1000px) and (min-height: 640px)').matches;
    zoneCourante.querySelector('#accueil').classList.toggle('epinglee', grand);
    zoneCourante.querySelector('#projets').classList.toggle('epinglee', grand);
    scenes = [];
    sceneAccueil();
    // les projets d'abord : leur hauteur décale tout ce qui vient après
    sceneProjets();
    sceneApropos();
    sceneCompetences();
    sceneFin();

    const bas = document.documentElement.scrollHeight - innerHeight;
    scenes.forEach(s => {
      // tout en bas de la page on ne peut plus descendre, donc la scène doit finir avant
      if (s.fin > bas) { s.debut -= s.fin - bas; s.fin = bas; }
      s.avant = -1;
    });
    // après l'accueil, les particules quittent le mot et deviennent la mer du fond
    const signature = zoneCourante.querySelector('.pro-signature');
    const finAccueil = hautDe(zoneCourante.querySelector('#apropos'));
    scenes.push({ debut: finAccueil - innerHeight * 0.95, fin: finAccueil - innerHeight * 0.1, avant: -1, jouer(p) { if (particules) particules.etat.mer = p; } });
    particules?.dimensionner(signature);

    const barre = zoneCourante.querySelector('.pro-avance-page');
    scenes.push({ debut: 0, fin: Math.max(1, bas), avant: -1, jouer(p) { barre.style.transform = `scaleX(${p})`; } });
    yLisse = window.scrollY;
    dessiner();
  }

  function dessiner() {
    scenes.forEach(s => {
      const p = part(yLisse, s.debut, s.fin);
      if (p === s.avant) return;
      s.avant = p;
      s.jouer(p);
    });
  }

  // la molette avance par à-coups, alors je rattrape la vraie position petit à petit
  function avancer(temps) {
    const dt = Math.min(0.05, (temps - dernierTemps) / 1000);
    dernierTemps = temps;
    const reste = window.scrollY - yLisse;
    yLisse = Math.abs(reste) < 0.4 ? window.scrollY : yLisse + reste * (1 - Math.exp(-dt * 11));
    dessiner();
    image = yLisse === window.scrollY ? 0 : requestAnimationFrame(avancer);
  }

  function auDefilement() {
    if (image) return;
    dernierTemps = performance.now();
    image = requestAnimationFrame(avancer);
  }

  // Avec la touche Tab on peut arriver sur une carte hors de l'écran : je fais défiler jusqu'à elle
  function suivreClavier(e) {
    const section = zoneCourante.querySelector('#projets');
    const carte = e.target.closest('.pro-case-projet');
    if (!carte || !longueurRail || !e.target.matches(':focus-visible')) return;
    const x = borner(carte.offsetLeft + carte.offsetWidth / 2 - innerWidth / 2, 0, longueurRail);
    // le navigateur fait aussi son propre défilement au focus, donc j'attends qu'il ait fini de décider
    requestAnimationFrame(() => window.scrollTo({ top: hautDe(section) + x * 0.7, behavior: 'instant' }));
  }

  async function allumerParticules() {
    const zoneDepart = zoneCourante;
    try {
      await chargerBibliotheque('js/effets/particules.js');
      await document.fonts.ready;
      if (zoneCourante !== zoneDepart) return;   // on a changé de thème pendant le chargement
      particules = window.creerParticules(zoneCourante.querySelector('#proParticules'));
    } catch (erreur) {
      console.warn('Particules indisponibles :', erreur.message);
    }
    if (!particules) return;
    const photo = zoneCourante.querySelector('.pro-carte-photo');
    const signature = zoneCourante.querySelector('.pro-signature');
    // l'anneau doit suivre la photo partout où elle va, donc je relis sa place à chaque image
    particules.etat.avant = () => {
      if (particules.etat.mer === 1) return;
      const r = photo.getBoundingClientRect();
      particules.etat.photo = [r.left + r.width / 2, r.top + r.height / 2];
      particules.etat.rayon = Math.max(60, r.width / 2);
      particules.etat.hautMot = signature.getBoundingClientRect().top;
    };
    mesurer();
  }

  function brancherDefilement() {
    if (mouvementReduit.matches) return;
    zoneCourante.classList.add('pro-anime');
    window.addEventListener('scroll', auDefilement, { passive: true });
    zoneCourante.querySelector('#proGrilleProjets').addEventListener('focusin', suivreClavier);
    // les polices et les images changent les hauteurs en arrivant, donc je remesure à chaque fois
    guetteurTaille = new ResizeObserver(mesurer);
    guetteurTaille.observe(zoneCourante);
    window.addEventListener('resize', mesurer);
    mesurer();
    allumerParticules();
  }

  function debrancherDefilement() {
    window.removeEventListener('scroll', auDefilement);
    window.removeEventListener('resize', mesurer);
    guetteurTaille?.disconnect();
    particules?.arreter();
    particules = null;
    cancelAnimationFrame(image);
    image = 0;
    scenes = [];
    zoneCourante.classList.remove('pro-anime');
  }

  function brancherInteractions() {
    zoneCourante.querySelector('#proFiltres').addEventListener('click', (e) => {
      const bouton = e.target.closest('[data-filtre]');
      if (!bouton) return;
      filtreProjets = bouton.dataset.filtre;
      const filtrer = () => {
        rendreFiltres();
        rendreProjets();
        mesurer();
        // la liste change de longueur, donc je repars de son début pour ne pas se retrouver n'importe où
        window.scrollTo({ top: hautDe(zoneCourante.querySelector('#projets')), behavior: 'instant' });
        yLisse = window.scrollY;
        dessiner();
      };
      // si le navigateur sait le faire, les cartes glissent vers leur nouvelle place
      if (document.startViewTransition && !mouvementReduit.matches) document.startViewTransition(filtrer);
      else filtrer();
    });

    // la petite lumière qui suit la souris : je donne juste sa position au CSS
    if (window.matchMedia('(pointer: fine)').matches) {
      zoneCourante.querySelector('#proGrilleProjets').addEventListener('pointermove', (e) => {
        const carte = e.target.closest('.pro-carte-projet');
        if (!carte) return;
        const r = carte.getBoundingClientRect();
        carte.style.setProperty('--halo-x', `${e.clientX - r.left}px`);
        carte.style.setProperty('--halo-y', `${e.clientY - r.top}px`);
      });
    }

    zoneCourante.querySelectorAll('[data-aller-theme]').forEach(bouton => {
      bouton.addEventListener('click', () => appliquerTheme(bouton.dataset.allerTheme));
    });
    zoneCourante.querySelector('#proBoutonChanger').addEventListener('click', () => appliquerTheme(themeSuivant()));

    brancherFormulaire(
      zoneCourante.querySelector('#proFormulaire'),
      zoneCourante.querySelector('#proStatut'),
      zoneCourante.querySelector('#proEnvoyer')
    );
  }

  enregistrerTheme('professionnel', {
    monter(zone) {
      zoneCourante = zone;
      zone.innerHTML = gabarit();
      rendrePhrases();
      rendreCompetences();
      rendreFiltres();
      rendreProjets();
      brancherInteractions();
      observerRevelations(zone);
      observerCompteurs();
      observerSections();
      brancherDefilement();
    },

    demonter() {
      observateurs.forEach(o => o.disconnect());
      observateurs = [];
      debrancherDefilement();
      document.querySelectorAll('.lien-nav.actif').forEach(l => l.classList.remove('actif'));
      zoneCourante = null;
    },

    changerLangue() {
      if (!zoneCourante) return;
      zoneCourante.querySelectorAll('.pro-ville').forEach(el => { el.textContent = tr(donnees.profil.ville); });
      rendreCompetences();
      rendreFiltres();
      rendreProjets();
      rendrePhrases();
      mesurer();
    }
  });
})();
