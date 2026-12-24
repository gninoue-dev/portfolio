/* Thème personnel : le manga. La couverture s'ouvre sur un petit film d'anime (js/effets/film-anime.js)
   et après chaque section est un chapitre. J'utilise GSAP pour lier les animations au défilement ;
   si GSAP ne charge pas, la page reste lisible, il y a juste moins d'effets. */
(function () {
  const CDN_GSAP = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/';
  const GSAP = CDN_GSAP + 'gsap.min.js';
  const SCROLL_TRIGGER = CDN_GSAP + 'ScrollTrigger.min.js';
  // Bonus facultatifs : sans eux, les animations de base restent
  const SPLIT_TEXT = CDN_GSAP + 'SplitText.min.js';
  const SCRAMBLE_TEXT = CDN_GSAP + 'ScrambleTextPlugin.min.js';
  const KATAKANA_BROUILLAGE = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン';
  const ICONES_CATEGORIES = {
    jeu: 'fa-solid fa-gamepad', web: 'fa-solid fa-globe', ia: 'fa-solid fa-wand-magic-sparkles', outil: 'fa-solid fa-screwdriver-wrench',
    logiciel: 'fa-solid fa-microchip', creation: 'fa-solid fa-palette'
  };
  // Mot décoratif en katakana par catégorie de projet (lecture du mot anglais)
  const KATAKANA_CATEGORIES = { jeu: 'ゲーム', web: 'ウェブ', ia: 'エーアイ', outil: 'ツール' };

  let zone = null;
  let categorieCompetences = 'tout';
  let contexteGsap = null;
  let observateur = null;
  let minuteurTerminal = null;
  let film = null;
  let guetteurFilm = null;

  // les 4 projets qui ont droit à leur « attaque » en plein écran
  const ATTAQUES = ['worldnime2d', 'editsensei', 'lasespada', 'zaomon'];

  const $ = selecteur => zone.querySelector(selecteur);
  const racine = () => zone.querySelector('.perso-racine');

  // Lignes de vitesse (SVG) façon planche de manga
  function lignesDeVitesse(nombre, graine) {
    let a = graine;
    const alea = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
    const lignes = Array.from({ length: nombre }, () => {
      const angle = alea() * Math.PI * 2;
      const debut = 150 + alea() * 120;
      const epaisseur = 0.6 + alea() * 2.6;
      const x1 = 500 + Math.cos(angle) * debut, y1 = 500 + Math.sin(angle) * debut;
      const x2 = 500 + Math.cos(angle) * 760, y2 = 500 + Math.sin(angle) * 760;
      const nx = Math.cos(angle + Math.PI / 2) * epaisseur, ny = Math.sin(angle + Math.PI / 2) * epaisseur;
      return `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${(x2 + nx).toFixed(1)},${(y2 + ny).toFixed(1)} ${(x2 - nx).toFixed(1)},${(y2 - ny).toFixed(1)}"/>`;
    }).join('');
    return `<svg class="perso-vitesse" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${lignes}</svg>`;
  }

  function reserve(valeur) {
    // information personnelle non fournie : espace réservé assumé
    const texte = Array.isArray(valeur) ? listeTraduite(valeur) : tr(valeur);
    return texte
      ? echapperHtml(texte)
      : `<span class="perso-verrou"><i class="fa-solid fa-lock" aria-hidden="true"></i> ${t('perso.a-debloquer')}</span>`;
  }

  // Lignes de la fiche personnage (reconstruites au changement de langue)
  function lignesFiche() {
    const p = donnees.profil;
    return [
      ['perso.fiche-nom', echapperHtml(p.nomComplet)],
      ['perso.fiche-pseudo', t('perso.fiche-pseudo-valeur')],
      ['perso.fiche-classe', t('profil.role-court')],
      ['perso.fiche-niveau', t('apropos.etudes')],
      ['perso.fiche-distinction', t('apropos.distinction')],
      ['perso.fiche-origine', reserve(p.ville)],
      ['perso.fiche-arme', echapperHtml(p.langageFavori)],
      ['perso.fiche-quete', t('apropos.objectif')],
      ['perso.fiche-personnalite', reserve(p.personnalite)],
      ['perso.fiche-animes', reserve(p.animesFavoris)],
      ['perso.fiche-jeux', reserve(p.jeuxFavoris)],
      ['perso.fiche-tekken', reserve(p.personnagesTekken)],
      ['perso.fiche-idole', reserve(p.idole)],
      ['perso.fiche-devise', reserve(p.citation)]
    ].map(([cle, valeur]) => `<div${cle === 'perso.fiche-devise' ? ' class="perso-fiche-devise"' : ''}><dt>${t(cle)}</dt><dd>${valeur}</dd></div>`).join('');
  }

  // Un panneau par projet, ils se coupent en diagonale l'un sur l'autre au défilement
  function attaques() {
    return ATTAQUES.map(id => donnees.projets.find(p => p.id === id)).filter(Boolean).map((p, i) => {
      const lien = p.lienDemo || p.lienTelechargement || p.lienCode;
      const libelle = p.lienDemo ? 'projets.demo' : p.lienTelechargement ? 'projets.telecharger' : 'projets.code';
      return `
        <article class="perso-attaque perso-volume-${p.categorie}">
          ${lignesDeVitesse(90, 31 + i)}
          <span class="perso-attaque-katakana" aria-hidden="true">${KATAKANA_CATEGORIES[p.categorie]}</span>
          <div class="perso-attaque-image"><img src="${p.image}" alt="" width="800" height="500" loading="lazy"></div>
          <div class="perso-attaque-texte">
            <h3>${echapperHtml(tr(p.nom))}</h3>
            <p data-attaque="${p.id}">${echapperHtml(tr(p.description))}</p>
            ${lien ? `<a class="perso-bouton" href="${lien}" target="_blank" rel="noopener"><span data-i18n="${libelle}"></span></a>` : ''}
          </div>
        </article>`;
    }).join('');
  }

  // Les compétences écrites sur des talismans, rangés en deux anneaux qui tournent dans l'autre sens
  function sceaux() {
    const liste = donnees.competences;
    const moitie = Math.ceil(liste.length / 2);
    return '<span class="perso-sceaux-kanji">技</span>' + [liste.slice(0, moitie), liste.slice(moitie)].map(groupe => `
      <div class="perso-anneau">${groupe.map((c, i) => `
        <span class="perso-talisman" style="--angle:${(i * 360 / groupe.length).toFixed(1)}deg"><i class="${c.icone}"></i><b>${c.nom}</b></span>`).join('')}
      </div>`).join('');
  }

  // Le gabarit de toute la page
  function gabarit() {
    const p = donnees.profil;
    return `
      ${lignesDeVitesse(90, 23).replace('perso-vitesse', 'perso-vitesse perso-vitesse-page')}
      <!-- COUVERTURE -->
      <div class="perso-ouverture">
      <section id="accueil" class="perso-couverture" aria-labelledby="persoTitre">
        ${lignesDeVitesse(110, 7)}
        <span class="perso-kanji-vertical" aria-hidden="true">開発者</span>
        <span class="perso-onomatopee perso-onomatopee-1" aria-hidden="true">ドン</span>

        <div class="perso-couverture-grille">
          <div class="perso-couverture-texte">
            <p class="perso-tampon"><span data-i18n="perso.volume"></span> <strong>01</strong> <span class="perso-alias">a.k.a. ${p.pseudoJeu}</span></p>
            <h1 class="perso-titre" id="persoTitre">
              <span class="perso-glitch" data-texte="GNINOUE">GNINOUE</span>
              <span class="perso-glitch perso-glitch-rouge" data-texte="JEAN-MARC">JEAN&#8209;MARC</span>
            </h1>
            <p class="perso-sous-titre" data-i18n="perso.sous-titre"></p>
            <div class="perso-terminal perso-terminal-mini" aria-hidden="true">
              <span class="perso-invite">dev@gninoue:~$</span> <span id="persoTape"></span><span class="perso-curseur">█</span>
            </div>
            <div class="perso-actions">
              <a href="#projets" data-section="projets" class="perso-bouton perso-bouton-encre"><i class="fa-solid fa-book" aria-hidden="true"></i> <span data-i18n="perso.lire-volumes"></span></a>
              <a href="#contact" data-section="contact" class="perso-bouton"><i class="fa-solid fa-comment" aria-hidden="true"></i> <span data-i18n="perso.ecrire"></span></a>
              <span data-zone-cv="perso-bouton perso-bouton-cv"></span>
            </div>
          </div>

          <div class="perso-case-photo">
            <div class="perso-photo-cadre">
              <picture>
                <source srcset="${p.photoWebp}" type="image/webp">
                <img src="${p.photo}" data-i18n-alt="pro.photo-alt" width="720" height="720" fetchpriority="high">
              </picture>
              <span class="perso-trame" aria-hidden="true"></span>
            </div>
            <p class="perso-bulle perso-bulle-photo" data-i18n="perso.bulle-bonjour"></p>
            <span class="perso-onomatopee perso-onomatopee-2" aria-hidden="true">ゴゴゴ</span>
          </div>
        </div>

        <p class="perso-defiler" aria-hidden="true"><span data-i18n="perso.tourner-page"></span> <i class="fa-solid fa-arrow-down"></i></p>
      </section>
      <div class="perso-film">
        <canvas id="persoFilm" aria-hidden="true"></canvas>
        <p class="perso-carton" data-i18n="perso.film-jour"></p>
        <p class="perso-carton" data-i18n="perso.film-soir"></p>
        <p class="perso-carton" data-i18n="perso.film-nuit"></p>
        <p class="perso-generique" aria-hidden="true"><span>DEV.</span><span>GNINOUE</span></p>
      </div>
      </div>

      <!-- CHAPITRE 1 : À PROPOS -->
      <section id="apropos" class="perso-chapitre perso-papier" aria-labelledby="persoApropos">
        <header class="perso-entete-chapitre perso-anime">
          <span class="perso-numero-chapitre">01</span>
          <div>
            <p class="perso-etiquette-chapitre" data-i18n="perso.chapitre"></p>
            <h2 id="persoApropos" data-i18n="apropos.titre"></h2>
          </div>
          <span class="perso-kanji-titre" aria-hidden="true">物語</span>
        </header>

        <div class="perso-planche">
          <div class="perso-case perso-case-large perso-eclat">
            <p class="perso-narration" data-i18n="apropos.p1"></p>
          </div>
          <div class="perso-case perso-case-sombre perso-eclat">
            ${lignesDeVitesse(60, 3)}
            <p class="perso-bulle perso-bulle-centre" data-i18n="apropos.p2"></p>
          </div>
          <div class="perso-case perso-eclat">
            <p class="perso-narration" data-i18n="apropos.p3"></p>
            <span class="perso-onomatopee perso-onomatopee-3" aria-hidden="true">キラッ</span>
          </div>

          <aside class="perso-case perso-fiche perso-eclat" aria-labelledby="persoFicheTitre">
            <h3 id="persoFicheTitre"><i class="fa-solid fa-id-card" aria-hidden="true"></i> <span data-i18n="perso.fiche"></span></h3>
            <dl id="persoFicheLignes">${lignesFiche()}</dl>
          </aside>
        </div>
      </section>

      <!-- CHAPITRE 2 : PROJETS -->
      <section id="projets" class="perso-chapitre perso-nuit" aria-labelledby="persoProjets">
        <header class="perso-entete-chapitre perso-anime">
          <span class="perso-numero-chapitre">02</span>
          <div>
            <p class="perso-etiquette-chapitre" data-i18n="perso.chapitre"></p>
            <h2 id="persoProjets" data-i18n="projets.titre"></h2>
          </div>
          <span class="perso-kanji-titre" aria-hidden="true">作品</span>
        </header>
        <p class="perso-intro-chapitre perso-anime" data-i18n="perso.intro-volumes"></p>
        <div class="perso-attaques"><div class="perso-attaques-ecran">${attaques()}</div></div>
        <div class="perso-etagere" id="persoEtagere"></div>
      </section>

      <!-- CHAPITRE 3 : COMPÉTENCES -->
      <section id="competences" class="perso-chapitre perso-papier" aria-labelledby="persoCompetences">
        <header class="perso-entete-chapitre perso-anime">
          <span class="perso-numero-chapitre">03</span>
          <div>
            <p class="perso-etiquette-chapitre" data-i18n="perso.chapitre"></p>
            <h2 id="persoCompetences" data-i18n="competences.titre"></h2>
          </div>
          <span class="perso-kanji-titre" aria-hidden="true">技術</span>
        </header>

        <div class="perso-sceaux" aria-hidden="true">${sceaux()}</div>
        <div class="perso-terminal perso-terminal-grand perso-anime">
          <div class="perso-terminal-barre" aria-hidden="true"><span></span><span></span><span></span><em>skills.exe</em></div>
          <div class="perso-onglets" role="group" data-i18n-aria="perso.filtrer-competences" id="persoOnglets"></div>
          <ul class="perso-liste-competences" id="persoCompetencesListe"></ul>
        </div>
      </section>

      <!-- CHAPITRE 4 : CONTACT -->
      <section id="contact" class="perso-chapitre perso-nuit" aria-labelledby="persoContact">
        <header class="perso-entete-chapitre perso-anime">
          <span class="perso-numero-chapitre">04</span>
          <div>
            <p class="perso-etiquette-chapitre" data-i18n="perso.chapitre"></p>
            <h2 id="persoContact" data-i18n="contact.titre"></h2>
          </div>
          <span class="perso-kanji-titre" aria-hidden="true">連絡</span>
        </header>

        <div class="perso-contact">
          <div class="perso-case perso-case-papier perso-anime">
            <p class="perso-bulle perso-bulle-cri" data-i18n="contact.sous-titre"></p>
            <p class="perso-dispo"><span class="perso-point" aria-hidden="true"></span><span data-i18n="contact.dispo"></span></p>
            <p class="perso-cv-contact"><span data-zone-cv="perso-bouton perso-bouton-cv"></span></p>
            <ul class="perso-liens-contact">
              <li><a href="mailto:${donnees.liens.email}"><i class="fa-solid fa-envelope" aria-hidden="true"></i> ${donnees.liens.email}</a></li>
              <li><a href="https://wa.me/${donnees.liens.whatsapp}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> ${donnees.liens.whatsappAffiche}</a></li>
              <li><a href="${donnees.liens.github}" target="_blank" rel="noopener"><i class="fa-brands fa-github" aria-hidden="true"></i> github.com/gninoue-dev</a></li>
            </ul>
          </div>

          <form class="perso-terminal perso-formulaire perso-anime" id="persoFormulaire" novalidate>
            <div class="perso-terminal-barre" aria-hidden="true"><span></span><span></span><span></span><em>message.sh</em></div>
            <input type="hidden" name="_subject" value="Portfolio (thème personnel) : nouveau message">
            <input type="text" name="_honey" class="visuellement-cache" tabindex="-1" autocomplete="off" aria-hidden="true">
            <label for="persoNom"><span aria-hidden="true">&gt;</span> <span data-i18n="contact.label-nom"></span></label>
            <input type="text" id="persoNom" name="Nom" autocomplete="name" required data-i18n-placeholder="contact.placeholder-nom">
            <label for="persoEmail"><span aria-hidden="true">&gt;</span> <span data-i18n="contact.label-email"></span></label>
            <input type="email" id="persoEmail" name="Email" autocomplete="email" required data-i18n-placeholder="contact.placeholder-email">
            <label for="persoMessage"><span aria-hidden="true">&gt;</span> <span data-i18n="contact.label-message"></span></label>
            <textarea id="persoMessage" name="Message" rows="5" required data-i18n-placeholder="contact.placeholder-message"></textarea>
            <button type="submit" class="perso-bouton perso-bouton-neon" id="persoEnvoyer"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i> <span data-i18n="contact.bouton-envoyer"></span></button>
            <p class="perso-statut" id="persoStatut" role="status"></p>
          </form>
        </div>
      </section>

      <!-- À SUIVRE : autres thèmes -->
      <section class="perso-a-suivre perso-papier" aria-labelledby="persoASuivre">
        ${lignesDeVitesse(80, 11)}
        <p class="perso-a-suivre-titre" id="persoASuivre" data-i18n="perso.a-suivre"></p>
        <p class="perso-a-suivre-texte" data-i18n="perso.autre-dimension"></p>
        <div class="perso-portails">
          <button class="perso-portail" data-aller-theme="professionnel"><i class="fa-solid fa-briefcase" aria-hidden="true"></i> <span data-i18n="theme.professionnel"></span></button>
          <button class="perso-portail" data-aller-theme="gaming"><i class="fa-solid fa-gamepad" aria-hidden="true"></i> <span data-i18n="theme.gaming"></span></button>
        </div>
      </section>
    `;
  }

  // Compétences : liste filtrable par catégorie
  function rendreOnglets() {
    const categories = ['tout', ...new Set(donnees.competences.map(c => c.categorie))];
    $('#persoOnglets').innerHTML = categories.map(c => `
      <button class="perso-onglet ${c === categorieCompetences ? 'actif' : ''}" data-categorie="${c}" aria-pressed="${c === categorieCompetences}">
        ${t(`categorie.${c}`)}
      </button>`).join('');
  }

  function rendreCompetences() {
    const liste = donnees.competences.filter(c => categorieCompetences === 'tout' || c.categorie === categorieCompetences);
    $('#persoCompetencesListe').innerHTML = liste.map((c, i) => `
      <li class="perso-competence" style="--i:${i}">
        <span class="perso-competence-nom"><i class="${c.icone}" aria-hidden="true"></i> ${c.nom}</span>
      </li>`).join('');
  }

  // Projets : couvertures de volumes de manga
  function rendreEtagere() {
    $('#persoEtagere').innerHTML = donnees.projets.map((projet, i) => {
      const numero = String(i + 1).padStart(2, '0');
      const liens = [
        projet.lienCode
          ? `<a href="${projet.lienCode}" target="_blank" rel="noopener" class="perso-lien-volume"><i class="fa-brands fa-github" aria-hidden="true"></i> ${t('projets.code')}</a>`
          : `<span class="perso-lien-volume perso-lien-inactif"><i class="fa-solid fa-lock" aria-hidden="true"></i> ${t(projet.codeBientot ? 'projets.code-bientot' : 'projets.code-prive')}</span>`,
        projet.lienDemo
          ? `<a href="${projet.lienDemo}" target="_blank" rel="noopener" class="perso-lien-volume"><i class="fa-solid fa-play" aria-hidden="true"></i> ${t('projets.demo')}</a>`
          : '',
        projet.lienTelechargement
          ? `<a class="perso-lien-volume" href="${projet.lienTelechargement}" target="_blank" rel="noopener"><i class="fa-solid fa-download" aria-hidden="true"></i> ${t('projets.telecharger')}</a>`
          : ''
      ].join('');
      return `
        <article class="perso-volume perso-volume-${projet.categorie} perso-anime" style="--i:${i}">
          <div class="perso-volume-couverture" aria-hidden="true">
            <span class="perso-volume-numero">VOL.${numero}</span>
            <span class="perso-volume-katakana">${KATAKANA_CATEGORIES[projet.categorie] || ''}</span>
            <i class="${ICONES_CATEGORIES[projet.categorie]} perso-volume-icone"></i>
            <span class="perso-volume-titre-couverture${tr(projet.nom).length > 18 ? ' perso-titre-long' : ''}">${echapperHtml(tr(projet.nom))}</span>
          </div>
          <div class="perso-volume-contenu">
            <p class="perso-volume-meta">
              ${projet.vedette ? `<span class="perso-vedette"><i class="fa-solid fa-star" aria-hidden="true"></i> ${t('projets.vedette')}</span>` : ''}
              <span class="perso-statut-${projet.statut}">${t(`projets.${projet.statut}`)}</span>
              <span>${t(`categorie.${projet.categorie}`)}</span>
            </p>
            <h3>${tr(projet.nom)}</h3>
            <p>${tr(projet.description)}</p>
            <ul class="perso-technos">${projet.technos.map(x => `<li>${x}</li>`).join('')}</ul>
            <div class="perso-volume-liens">${liens}</div>
          </div>
        </article>`;
    }).join('');
  }

  // Terminal qui tape des commandes dans la couverture
  function lancerTerminal() {
    const cible = $('#persoTape');
    const commandes = t('perso.commandes').split('|');
    if (mouvementReduit.matches) { cible.textContent = commandes[0]; return; }
    let indexCommande = 0, indexLettre = 0, efface = false;
    window.clearInterval(minuteurTerminal);
    minuteurTerminal = window.setInterval(() => {
      if (!zone) return;
      const texte = commandes[indexCommande];
      if (!efface) {
        indexLettre++;
        if (indexLettre > texte.length + 22) efface = true;
      } else {
        indexLettre -= 2;
        if (indexLettre <= 0) { efface = false; indexCommande = (indexCommande + 1) % commandes.length; indexLettre = 0; }
      }
      cible.textContent = texte.slice(0, Math.min(indexLettre, texte.length));
    }, 55);
  }

  // Animations (GSAP si disponible, sinon IntersectionObserver)
  function animerAvecObservateur() {
    racine().classList.add('perso-avec-observateur');
    observateur = new IntersectionObserver(entrees => {
      entrees.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); observateur.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    zone.querySelectorAll('.perso-anime:not(.visible)').forEach(el => observateur.observe(el));
  }

  // Le film passe par-dessus la couverture. S'il ne peut pas démarrer, on garde juste la couverture.
  async function allumerFilm() {
    try {
      await chargerBibliotheque('js/effets/film-anime.js');
      if (!zone) return;
      racine().classList.add('perso-avec-film');
      film = window.creerFilmAnime($('#persoFilm'));
    } catch (erreur) {
      console.warn('Film indisponible :', erreur.message);
    }
    if (!film) { racine()?.classList.remove('perso-avec-film'); return; }
    guetteurFilm = new IntersectionObserver(([e]) => film?.marche(e.isIntersecting));
    guetteurFilm.observe($('.perso-ouverture'));
    window.addEventListener('resize', film.dimensionner);
  }

  function animerFilm() {
    if (!film) return;
    const couverture = $('#accueil');
    const large = window.matchMedia('(min-width: 1000px) and (min-height: 640px)').matches;
    // la tache d'encre part de ma photo sur grand écran
    film.etat.centre = large ? [0.72, 0.5] : [0.5, 0.45];
    // sur téléphone la couverture défile d'abord, donc le film commence quand il arrive en haut
    const depart = large ? { trigger: '.perso-ouverture', start: 'top top' } : { trigger: '.perso-film', start: 'top 70%' };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { ...depart, endTrigger: '.perso-ouverture', end: 'bottom bottom', scrub: 0.6 }
    });
    tl.fromTo(film.etat, { encre: 0 }, { encre: 1, duration: 22 }, 2)
      .fromTo(film.etat, { zoom: 0 }, { zoom: 1, duration: 90 }, 8)
      .fromTo(film.etat, { couleur: 0 }, { couleur: 1, duration: 15 }, 27)
      .fromTo(film.etat, { heure: 0 }, { heure: 0.5, duration: 20 }, 44)
      .to(film.etat, { heure: 1, duration: 18 }, 68);
    if (large) tl.fromTo('.perso-couverture-grille', { scale: 1 }, { scale: 1.12, duration: 20 }, 0).set(couverture, { visibility: 'hidden' }, 24);

    const cache = 'polygon(0% 0%, 0% 0%, -20% 100%, -20% 100%)';
    const ouvert = 'polygon(0% 0%, 120% 0%, 100% 100%, -20% 100%)';
    const parti = 'polygon(120% 0%, 120% 0%, 100% 100%, 100% 100%)';
    [[30, 43], [48, 63], [68, 80]].forEach(([a, b], i) => {
      const carton = zone.querySelectorAll('.perso-carton')[i];
      tl.fromTo(carton, { clipPath: cache, x: -60 }, { clipPath: ouvert, x: 0, duration: 4, ease: 'power2.out' }, a)
        .to(carton, { clipPath: parti, x: 60, duration: 3, ease: 'power2.in' }, b);
    });
    tl.fromTo('.perso-generique span', { xPercent: i => (i ? 130 : -130), skewX: i => (i ? 30 : -30), opacity: 0 }, { xPercent: 0, skewX: -8, opacity: 1, duration: 7, ease: 'power3.out' }, 85)
      .to({}, { duration: 6 });
  }

  function animerAttaques() {
    const panneaux = gsap.utils.toArray('.perso-attaque');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.perso-attaques', start: 'top 60%', end: 'bottom bottom', scrub: 0.5 }
    });
    panneaux.forEach((panneau, i) => {
      const q = gsap.utils.selector(panneau);
      const sens = i % 2 ? -1 : 1;
      // une fois sur deux la coupure vient de l'autre côté
      const ferme = sens > 0 ? 'polygon(140% 0%, 140% 0%, 100% 100%, 100% 100%)' : 'polygon(0% 0%, 0% 0%, -40% 100%, -40% 100%)';
      const ouvert = 'polygon(0% 0%, 140% 0%, 100% 100%, -40% 100%)';
      const t0 = i * 10;
      // je cache aussi le panneau, sinon on pourrait cliquer sur les liens d'un panneau qu'on ne voit pas
      tl.set(panneau, { visibility: 'visible' }, t0)
        .fromTo(panneau, { clipPath: ferme }, { clipPath: ouvert, duration: 4, ease: 'power2.inOut' }, t0)
        .fromTo(q('.perso-attaque-image'), { xPercent: 70 * sens, rotateY: -50 * sens, rotate: 10 * sens }, { xPercent: 0, rotateY: -10 * sens, rotate: -3 * sens, duration: 5, ease: 'power3.out' }, t0 + 1)
        .fromTo(q('.perso-attaque-texte'), { x: -140 * sens, opacity: 0 }, { x: 0, opacity: 1, duration: 4, ease: 'power3.out' }, t0 + 1.8)
        .fromTo(q('.perso-attaque-katakana'), { xPercent: 25 * sens }, { xPercent: -25 * sens, duration: 14 }, t0)
        .fromTo(q('.perso-vitesse'), { rotate: 0, scale: 1.3 }, { rotate: 14 * sens, scale: 1, duration: 14 }, t0);
      if (i) tl.set(panneaux[i - 1], { visibility: 'hidden' }, t0 + 4);
    });
    tl.to({}, { duration: 2 });
  }

  function animerDefilement() {
    // les cases de la planche arrivent chacune d'un côté et s'emboîtent
    const departs = [{ x: -260, y: 60, rotate: -14 }, { x: 260, y: -40, rotate: 12 }, { x: -160, y: 180, rotate: 9 }, { x: 0, y: 200, rotate: -5 }];
    gsap.utils.toArray('.perso-eclat').forEach((el, i) => {
      gsap.fromTo(el, { ...departs[i], scale: 0.8, opacity: 0 }, {
        x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, ease: 'power2.out',
        scrollTrigger: { trigger: i < 3 ? '.perso-planche' : el, start: i < 3 ? `top ${98 - i * 6}%` : 'top 105%', end: i < 3 ? `top ${50 - i * 6}%` : 'top 65%', scrub: 0.5 }
      });
    });

    gsap.utils.toArray('.perso-anneau').forEach((anneau, i) => {
      gsap.fromTo(anneau, { rotateX: i ? 7 : -7, rotateY: i ? 160 : -160 }, {
        rotateY: i ? -160 : 160, ease: 'none',
        scrollTrigger: { trigger: '.perso-sceaux', start: 'top bottom', end: 'bottom top', scrub: 0.8 }
      });
    });
    gsap.fromTo('.perso-sceaux-kanji', { scale: 0.4, rotate: -20 }, { scale: 1.15, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.perso-sceaux', start: 'top bottom', end: 'bottom top', scrub: 0.8 } });

    gsap.fromTo('.perso-a-suivre-titre', { scale: 2.6, rotate: 10, opacity: 0 }, { scale: 1, rotate: -3, opacity: 1, ease: 'power2.in', scrollTrigger: { trigger: '.perso-a-suivre', start: 'top 90%', end: 'top 45%', scrub: 0.4 } });
    gsap.fromTo('.perso-a-suivre .perso-vitesse', { rotate: -20 }, { rotate: 25, ease: 'none', scrollTrigger: { trigger: '.perso-a-suivre', scrub: true } });

    // plus on défile vite, plus les lignes de vitesse apparaissent sur les bords
    const force = gsap.quickTo('.perso-vitesse-page', 'opacity', { duration: 0.25 });
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => force(Math.min(0.5, Math.max(0, Math.abs(s.getVelocity()) - 1500) / 7000)) });
    ScrollTrigger.addEventListener('scrollEnd', calmer);
  }
  const calmer = () => zone && gsap.to('.perso-vitesse-page', { opacity: 0, duration: 0.3 });

  // Chaque clic fait un petit impact comme dans une case de combat
  function impact(e) {
    if (mouvementReduit.matches || e.target.closest('input, textarea')) return;
    const el = document.createElement('span');
    el.className = 'perso-impact';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = ['ドン', 'バン', 'ゴッ', 'ズバ'][Math.floor(Math.random() * 4)];
    el.style.left = `${e.clientX}px`;
    el.style.top = `${e.clientY}px`;
    racine().appendChild(el);
    const angle = Math.random() * 30 - 15;
    el.animate([
      { transform: `translate(-50%, -50%) rotate(${angle}deg) scale(.3)`, opacity: 1 },
      { transform: `translate(-50%, -80%) rotate(${angle}deg) scale(1.15)`, opacity: 1, offset: 0.35 },
      { transform: `translate(-50%, -110%) rotate(${angle}deg) scale(1)`, opacity: 0 }
    ], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1)' }).onfinish = () => el.remove();
  }

  async function animer() {
    if (mouvementReduit.matches) {
      zone.querySelectorAll('.perso-anime').forEach(el => el.classList.add('visible'));
      return;
    }
    try {
      await chargerBibliotheque(GSAP);
      await chargerBibliotheque(SCROLL_TRIGGER);
    } catch (erreur) {
      animerAvecObservateur();
      return;
    }
    const bonus = await Promise.allSettled([chargerBibliotheque(SPLIT_TEXT), chargerBibliotheque(SCRAMBLE_TEXT)]);
    if (!zone || !window.gsap) return;
    await allumerFilm();
    if (!zone) return;
    const avecSplit = bonus[0].status === 'fulfilled' && window.SplitText;
    const avecBrouillage = bonus[1].status === 'fulfilled' && window.ScrambleTextPlugin;
    gsap.registerPlugin(ScrollTrigger, ...(avecSplit ? [SplitText] : []), ...(avecBrouillage ? [ScrambleTextPlugin] : []));
    racine().classList.add('perso-avec-gsap');
    contexteGsap = gsap.context(() => {
      // dans l'ordre de la page, sinon ScrollTrigger calcule mal les positions
      animerFilm();
      // sous-titre : le texte se « décode » depuis des katakana
      const sousTitre = zone.querySelector('.perso-sous-titre');
      if (avecBrouillage && sousTitre) {
        gsap.from(sousTitre, { duration: 1.4, delay: .55, ease: 'none', scrambleText: { text: '{original}', chars: KATAKANA_BROUILLAGE, speed: .6 } });
      }

      // titres de chapitre : lettres qui jaillissent d'un masque, comme un panneau qui s'ouvre
      if (avecSplit) {
        gsap.utils.toArray('.perso-entete-chapitre h2').forEach(titre => {
          SplitText.create(titre, {
            type: 'words,chars', mask: 'chars', autoSplit: true,
            onSplit: self => gsap.from(self.chars, {
              yPercent: 110, rotate: 12, duration: .55, stagger: .03, ease: 'back.out(2)',
              scrollTrigger: { trigger: titre, start: 'top 85%', once: true }
            })
          });
        });
      }

      // numéros de chapitre : impact façon case de manga
      gsap.utils.toArray('.perso-numero-chapitre').forEach(numero => {
        gsap.from(numero, { scale: 2.2, rotate: -14, opacity: 0, duration: .45, ease: 'power4.out', scrollTrigger: { trigger: numero, start: 'top 85%', once: true } });
      });

      // couverture : entrée en "coup de poing"
      gsap.from('.perso-titre .perso-glitch', { x: -80, skewX: -20, opacity: 0, duration: .7, stagger: .12, ease: 'power4.out' });
      gsap.from('.perso-case-photo', { scale: .7, rotate: 6, opacity: 0, duration: .9, ease: 'back.out(1.6)', delay: .15 });
      gsap.from('.perso-bulle-photo', { scale: 0, opacity: 0, duration: .5, ease: 'back.out(2.5)', delay: .9 });
      gsap.from('.perso-onomatopee', { scale: 2.4, opacity: 0, duration: .5, stagger: .2, ease: 'power3.out', delay: .5 });
      gsap.to('.perso-couverture .perso-vitesse', { rotate: 8, duration: 30, ease: 'none', repeat: -1, yoyo: true });
      gsap.to('.perso-kanji-vertical', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.perso-couverture', start: 'top top', end: 'bottom top', scrub: true } });

      animerAttaques();
      animerDefilement();

      // le reste arrive avec un léger angle
      gsap.utils.toArray('.perso-anime:not(.perso-volume)').forEach((el, i) => {
        gsap.fromTo(el, { y: 60, rotate: i % 2 ? 1.5 : -1.5, opacity: 0 }, {
          y: 0, rotate: 0, opacity: 1, duration: .8, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
      });
      gsap.set('#persoEtagere .perso-volume', { opacity: 0 });
      ScrollTrigger.batch('#persoEtagere .perso-volume', {
        start: 'top 90%', once: true,
        onEnter: lot => gsap.fromTo(lot, { y: 80, rotateY: -35, opacity: 0 }, { y: 0, rotateY: 0, opacity: 1, duration: .7, stagger: .08, ease: 'power3.out', overwrite: true, clearProps: 'transform' })
      });
      gsap.utils.toArray('.perso-kanji-titre').forEach(el => {
        gsap.fromTo(el, { yPercent: 40 }, { yPercent: -40, ease: 'none', scrollTrigger: { trigger: el, scrub: true } });
      });
    }, racine());
    ScrollTrigger.refresh();
  }

  // Inclinaison 3D des volumes au survol (souris uniquement)
  function brancherInclinaison() {
    if (mouvementReduit.matches || !window.matchMedia('(pointer: fine)').matches) return;
    $('#persoEtagere').addEventListener('pointermove', (e) => {
      const volume = e.target.closest('.perso-volume');
      if (!volume) return;
      const r = volume.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      volume.style.setProperty('--incl-x', `${(-y * 8).toFixed(2)}deg`);
      volume.style.setProperty('--incl-y', `${(x * 10).toFixed(2)}deg`);
    });
    $('#persoEtagere').addEventListener('pointerout', (e) => {
      const volume = e.target.closest('.perso-volume');
      if (volume && !volume.contains(e.relatedTarget)) {
        volume.style.setProperty('--incl-x', '0deg');
        volume.style.setProperty('--incl-y', '0deg');
      }
    });
  }

  function brancherInteractions() {
    $('#persoOnglets').addEventListener('click', (e) => {
      const bouton = e.target.closest('[data-categorie]');
      if (!bouton) return;
      categorieCompetences = bouton.dataset.categorie;
      rendreOnglets();
      rendreCompetences();
    });
    zone.querySelectorAll('[data-aller-theme]').forEach(b => b.addEventListener('click', () => appliquerTheme(b.dataset.allerTheme)));
    brancherFormulaire($('#persoFormulaire'), $('#persoStatut'), $('#persoEnvoyer'));
    brancherInclinaison();
    racine().addEventListener('pointerdown', impact);
  }

  enregistrerTheme('personnel', {
    credits: 'perso.credits',

    monter(el) {
      zone = el;
      zone.innerHTML = `<div class="perso-racine">${gabarit()}</div>`;
      traduireElements(zone);
      rendreOnglets();
      rendreCompetences();
      rendreEtagere();
      brancherInteractions();
      lancerTerminal();
      animer();
    },

    demonter() {
      if (contexteGsap) contexteGsap.revert();
      contexteGsap = null;
      if (window.ScrollTrigger) ScrollTrigger.removeEventListener('scrollEnd', calmer);
      guetteurFilm?.disconnect();
      if (film) { window.removeEventListener('resize', film.dimensionner); film.arreter(); }
      film = null;
      if (observateur) observateur.disconnect();
      observateur = null;
      window.clearInterval(minuteurTerminal);
      zone = null;
    },

    changerLangue() {
      if (!zone) return;
      rendreOnglets();
      rendreCompetences();
      rendreEtagere();
      zone.querySelectorAll('#persoEtagere .perso-anime').forEach(el => { el.classList.add('visible'); el.style.opacity = 1; });
      $('#persoFicheLignes').innerHTML = lignesFiche();
      zone.querySelectorAll('[data-attaque]').forEach(el => { el.textContent = tr(donnees.projets.find(p => p.id === el.dataset.attaque).description); });
      lancerTerminal();
    }
  });
})();
