/* Les dessins du jeu, faits pixel par pixel en code : pas d'image à charger, et rien à emprunter. */
(function () {
  const JeuIle = window.JeuIle = window.JeuIle || {};

  const PALETTE = {
    eauProfonde: '#0f2c4d',
    eau: '#17466f',
    eauClaire: '#2a6a9a',
    ecume: '#9fe3ff',
    sable: '#d6b479',
    sableOmbre: '#b48f58',
    herbe: '#3d7a4c',
    herbeClaire: '#4f9459',
    herbeSombre: '#2c5e3c',
    chemin: '#8c6b45',
    cheminClair: '#a8845a',
    cheminSombre: '#6f5235',
    dalle: '#6d7488',
    dalleClaire: '#8a92a6',
    dalleSombre: '#4f5566',
    feuillage: '#2f7048',
    feuillageClair: '#4a9a5e',
    feuillageSombre: '#1c4a31',
    tronc: '#5e3c25',
    troncSombre: '#3e2717',
    roche: '#6d7480',
    rocheClaire: '#949cab',
    rocheSombre: '#4a505b',
    mur: '#b0835a',
    murSombre: '#8a633f',
    toit: '#8e2f45',
    toitClair: '#b2465c',
    toitSombre: '#62202f',
    lumiereChaude: '#ffd166',
    lumiereFroide: '#7fe3ff',
    rune: '#7fc1ff',
    runeActive: '#ffd166',
    contour: '#151021',
    peau: '#7a4a2a',
    peauOmbre: '#5c361d',
    cape: '#2ec4b6',
    capeSombre: '#1d8a80',
    echarpe: '#ff6b35',
    pantalon: '#2a2238',
    blanc: '#f8f1e5',
    orbe: '#8affc1',
    champignon: '#c39bff',
    bugRose: '#ff3d9a',
    bugCyan: '#3df2ff'
  };
  JeuIle.PALETTE = PALETTE;

  // du hasard qui donne toujours la même suite avec la même graine (mulberry32), comme ça l'île ne change pas
  function aleatoireGraine(graine) {
    let a = graine >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let r = Math.imul(a ^ a >>> 15, 1 | a);
      r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r;
      return ((r ^ r >>> 14) >>> 0) / 4294967296;
    };
  }
  JeuIle.aleatoireGraine = aleatoireGraine;

  function creerCanevas(largeur, hauteur, dessin) {
    const canevas = document.createElement('canvas');
    canevas.width = largeur;
    canevas.height = hauteur;
    const ctx = canevas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (dessin) dessin(ctx);
    return canevas;
  }
  JeuIle.creerCanevas = creerCanevas;

  function pixel(ctx, x, y, couleur, l = 1, h = 1) {
    ctx.fillStyle = couleur;
    ctx.fillRect(Math.round(x), Math.round(y), l, h);
  }
  JeuIle.pixel = pixel;

  // un rond en vrais pixels, sans bords flous
  function disque(ctx, cx, cy, r, couleur) {
    ctx.fillStyle = couleur;
    for (let y = -r; y <= r; y++) {
      const demiLargeur = Math.floor(Math.sqrt(r * r - y * y) + 0.35);
      ctx.fillRect(Math.round(cx - demiLargeur), Math.round(cy + y), demiLargeur * 2 + 1, 1);
    }
  }
  JeuIle.disque = disque;

  function ellipse(ctx, cx, cy, rx, ry, couleur) {
    ctx.fillStyle = couleur;
    for (let y = -ry; y <= ry; y++) {
      const demi = Math.floor(rx * Math.sqrt(1 - (y * y) / (ry * ry)) + 0.35);
      ctx.fillRect(Math.round(cx - demi), Math.round(cy + y), demi * 2 + 1, 1);
    }
  }
  JeuIle.ellipse = ellipse;

  /* Les arbres : je remplis des boules de feuilles pixel par pixel. Chaque pixel prend un ton
     selon son côté (la lumière vient d'en haut à gauche), avec un peu de hasard pour le côté feuillu. */
  function masse(ctx, l, h, boules, tons, alea) {
    const dans = (x, y) => boules.some(([bx, by, r]) => (x - bx) ** 2 + ((y - by) * 1.15) ** 2 < r * r);
    for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) {
      if (!dans(x, y)) {
        if (dans(x + 1, y) || dans(x - 1, y) || dans(x, y + 1) || dans(x, y - 1)) pixel(ctx, x, y, PALETTE.contour);
        continue;
      }
      let lum = -2;
      for (const [bx, by, r] of boules) {
        const dx = (x - bx) / r, dy = (y - by) * 1.15 / r;
        if (dx * dx + dy * dy < 1) lum = Math.max(lum, -dx * 0.55 - dy * 0.85 + Math.sin(x * 1.9 + y * 0.7) * 0.12);
      }
      const n = Math.floor((lum + 0.75 + (alea() - 0.5) * 0.45) / 1.6 * tons.length);
      pixel(ctx, x, y, tons[Math.max(0, Math.min(tons.length - 1, n))]);
    }
  }
  function tronc(ctx, x, y, l, h) {
    pixel(ctx, x - 1, y, PALETTE.contour, l + 2, h); pixel(ctx, x - 3, y + h - 2, PALETTE.contour, l + 6, 2);
    pixel(ctx, x, y, PALETTE.troncSombre, l, h - 1); pixel(ctx, x, y, PALETTE.tronc, Math.ceil(l / 2), h - 1);
    pixel(ctx, x + 1, y + 2, '#7d5636', 1, h - 4);
  }
  const VERTS = [['#143a2b', '#1f5638', '#2f7544', '#479554', '#74b866'], ['#173b34', '#1f5a4a', '#2e7a5c', '#4a9c70', '#86c48a'], ['#2a3d1e', '#40602a', '#5d8236', '#86a648', '#b9c969']];
  function creerArbre(graine) {
    const alea = aleatoireGraine(graine);
    return creerCanevas(46, 60, ctx => {
      tronc(ctx, 20, 38, 6, 20);
      const boules = [[23, 28, 14], [13, 25 + alea() * 4, 9 + alea() * 2], [33, 24 + alea() * 4, 9 + alea() * 2], [21 + alea() * 5, 14, 10 + alea() * 2]];
      masse(ctx, 46, 46, boules, VERTS[graine % 3], alea);
      if (alea() < 0.35) for (let i = 0; i < 4; i++) { const x = 12 + alea() * 22, y = 14 + alea() * 20; pixel(ctx, x, y, '#ffb347', 2, 2); pixel(ctx, x, y, '#ffe0a3'); }
    });
  }
  // un palmier pour les plages
  function creerPalmier(graine) {
    const alea = aleatoireGraine(graine);
    return creerCanevas(46, 60, ctx => {
      for (let i = 0; i < 38; i++) { const x = 23 + Math.sin(i / 38 * 1.4) * 5 - 4; pixel(ctx, x - 1, 57 - i, PALETTE.contour, 6, 1); pixel(ctx, x, 57 - i, i % 4 ? '#8a633f' : '#6b4a2c', 4, 1); pixel(ctx, x, 57 - i, '#b0835a', 1, 1); }
      for (let k = 0; k < 9; k++) {
        const a = -Math.PI + k / 8 * Math.PI + (alea() - 0.5) * 0.2, lg = 17 + alea() * 3;
        for (let i = 0; i < lg; i++) { const x = 25 + Math.cos(a) * i, y = 19 + Math.sin(a) * i * 0.7 + i * i * 0.035; pixel(ctx, x - 1, y - 1, PALETTE.contour, 4, 5); }
        for (let i = 0; i < lg; i++) { const x = 25 + Math.cos(a) * i, y = 19 + Math.sin(a) * i * 0.7 + i * i * 0.035; pixel(ctx, x, y, k % 2 ? '#3f8f4d' : '#2f7544', 2, 3); if (i % 2) pixel(ctx, x, y, '#86c46a'); }
      }
      pixel(ctx, 23, 20, '#6b4a2c', 3, 3); pixel(ctx, 27, 21, '#8a633f', 3, 3);
    });
  }
  // le baobab du camp et du village : gros tronc, petites touffes
  function creerBaobab() {
    const alea = aleatoireGraine(9);
    return creerCanevas(84, 88, ctx => {
      for (let y = 34; y < 87; y++) { const d = Math.round(13 + Math.max(0, y - 74) * 0.7 + Math.max(0, 44 - y) * 0.5); pixel(ctx, 42 - d - 1, y, PALETTE.contour, d * 2 + 2, 1); pixel(ctx, 42 - d, y, '#5e4632', d * 2, 1); pixel(ctx, 42 - d, y, '#8f6f4f', Math.round(d * 0.8), 1); pixel(ctx, 42 - d + 1, y, '#b08b63', 3, 1); }
      for (let i = 0; i < 9; i++) pixel(ctx, 32 + alea() * 20, 46 + alea() * 28, '#46321f', 1, 6);
      for (const [x, y] of [[18, 26], [30, 18], [54, 18], [66, 26]]) for (let i = 0; i < 20; i++) { const k = i / 20; pixel(ctx, 42 + (x - 42) * k - 2, 40 + (y - 40) * k, PALETTE.contour, 6, 3); pixel(ctx, 42 + (x - 42) * k - 1, 40 + (y - 40) * k, '#7a5c40', 4, 2); }
      masse(ctx, 84, 44, [[16, 22, 12], [31, 13, 11], [53, 13, 11], [68, 22, 12], [42, 20, 9]], VERTS[2], alea);
    });
  }

  function creerRocher(graine) {
    const alea = aleatoireGraine(graine);
    return creerCanevas(18, 14, ctx => {
      ellipse(ctx, 9, 8, 8, 5, PALETTE.contour);
      ellipse(ctx, 9, 8, 7, 4, PALETTE.rocheSombre);
      ellipse(ctx, 8, 7, 5, 3, PALETTE.roche);
      ellipse(ctx, 7, 6, 2, 1, PALETTE.rocheClaire);
      if (alea() < 0.5) pixel(ctx, 12, 9, PALETTE.feuillage, 3, 1);
    });
  }

  // Les cases du village : mur rond en terre avec une frise peinte, toit de paille
  function creerMaison(variante) {
    const alea = aleatoireGraine(60 + variante), frise = ['#ffb71b', '#e8f0ff', '#ff7a45'][variante];
    return creerCanevas(52, 52, ctx => {
      for (let y = 26; y < 50; y++) {
        const d = y > 47 ? 17 : 18;
        pixel(ctx, 26 - d - 1, y, PALETTE.contour, d * 2 + 2, 1);
        for (let x = -d; x < d; x++) { const k = x / d; pixel(ctx, 26 + x, y, k < -0.45 ? '#c98f5c' : k < 0.35 ? '#b0774a' : k < 0.75 ? '#8f5d39' : '#6f4629'); }
      }
      for (let x = -17; x < 17; x++) { const h = Math.abs((x + 34) % 6 - 3); pixel(ctx, 26 + x, 32 + h, frise); pixel(ctx, 26 + x, 45, x % 2 ? frise : '#6f4629'); }
      pixel(ctx, 21, 35, PALETTE.contour, 10, 15); pixel(ctx, 22, 36, '#ffcf70', 8, 14); pixel(ctx, 22, 36, '#ff9d3c', 8, 3); pixel(ctx, 22, 44, '#ffe6a6', 8, 6);
      for (let y = 0; y < 29; y++) {
        const d = Math.round(2 + y * 0.82);
        pixel(ctx, 26 - d - 1, 1 + y, PALETTE.contour, d * 2 + 2, 1);
        for (let x = -d; x < d; x++) { const k = x / d; pixel(ctx, 26 + x, 1 + y, y % 7 === 6 ? '#7a5a2e' : alea() < 0.22 ? '#a37b3f' : k < -0.2 ? '#e0b765' : k < 0.4 ? '#c99c4e' : '#97712f'); }
      }
      for (let x = -25; x < 25; x += 2) pixel(ctx, 26 + x, 29, '#97712f', 1, 2 + Math.floor(alea() * 3));
      pixel(ctx, 24, 0, PALETTE.contour, 4, 2);
    });
  }

  function creerPuits() {
    return creerCanevas(22, 24, ctx => {
      pixel(ctx, 3, 4, PALETTE.troncSombre, 2, 12);
      pixel(ctx, 17, 4, PALETTE.troncSombre, 2, 12);
      pixel(ctx, 1, 2, PALETTE.contour, 20, 4);
      pixel(ctx, 2, 3, PALETTE.toit, 18, 2);
      ellipse(ctx, 11, 16, 9, 6, PALETTE.contour);
      ellipse(ctx, 11, 16, 8, 5, PALETTE.roche);
      ellipse(ctx, 11, 15, 6, 3, PALETTE.eauProfonde);
      pixel(ctx, 8, 14, PALETTE.ecume, 2, 1);
      pixel(ctx, 10, 6, PALETTE.contour, 1, 7);
    });
  }

  // la stèle d'un projet
  function creerStele(allumee) {
    return creerCanevas(16, 30, ctx => {
      pixel(ctx, 1, 25, PALETTE.contour, 14, 5);
      pixel(ctx, 2, 26, PALETTE.dalleSombre, 12, 3);
      pixel(ctx, 3, 2, PALETTE.contour, 10, 24);
      pixel(ctx, 4, 1, PALETTE.contour, 8, 1);
      pixel(ctx, 4, 2, PALETTE.dalle, 8, 23);
      pixel(ctx, 4, 2, PALETTE.dalleClaire, 2, 23);
      pixel(ctx, 11, 2, PALETTE.dalleSombre, 1, 23);
      const rune = allumee ? PALETTE.runeActive : PALETTE.rune;
      // le signe < / > gravé dessus
      [[6, 7], [5, 8], [6, 9], [9, 7], [10, 8], [9, 9], [8, 6], [8, 7], [7, 8], [7, 9], [7, 10]].forEach(([x, y]) => pixel(ctx, x, y, rune));
      pixel(ctx, 6, 14, rune, 4, 1);
      pixel(ctx, 6, 17, rune, 3, 1);
      pixel(ctx, 6, 20, rune, 4, 1);
      if (allumee) pixel(ctx, 4, 24, PALETTE.runeActive, 8, 1);
    });
  }

  // le phare
  function creerPhare(allume) {
    return creerCanevas(34, 86, ctx => {
      // le socle
      pixel(ctx, 3, 74, PALETTE.contour, 28, 12);
      pixel(ctx, 4, 75, PALETTE.rocheSombre, 26, 10);
      pixel(ctx, 4, 75, PALETTE.roche, 26, 3);
      // la tour rayée, plus fine en haut
      for (let y = 22; y < 75; y++) {
        const demi = Math.round(7 + (y - 22) * 0.12);
        const bande = Math.floor((y - 22) / 8) % 2 === 0;
        pixel(ctx, 17 - demi - 1, y, PALETTE.contour, demi * 2 + 2, 1);
        pixel(ctx, 17 - demi, y, bande ? '#ece4d4' : '#b8323f', demi * 2, 1);
        pixel(ctx, 17 + demi - 3, y, bande ? '#c9bfac' : '#8a2530', 3, 1);
      }
      // la porte
      pixel(ctx, 14, 64, PALETTE.contour, 7, 11);
      pixel(ctx, 15, 65, PALETTE.troncSombre, 5, 10);
      // le balcon
      pixel(ctx, 6, 20, PALETTE.contour, 22, 3);
      pixel(ctx, 7, 21, PALETTE.rocheSombre, 20, 1);
      // la salle de la lanterne
      pixel(ctx, 10, 8, PALETTE.contour, 14, 12);
      pixel(ctx, 11, 9, allume ? '#fff3b0' : '#2b3550', 12, 11);
      if (allume) pixel(ctx, 13, 11, '#ffffff', 8, 6);
      pixel(ctx, 16, 9, PALETTE.contour, 1, 11);
      // le toit
      for (let y = 0; y < 8; y++) {
        const demi = Math.round(1 + y * 0.9);
        pixel(ctx, 17 - demi - 1, y, PALETTE.contour, demi * 2 + 2, 1);
        pixel(ctx, 17 - demi, y, '#b8323f', demi * 2, 1);
      }
    });
  }

  // les pylônes de l'arène
  function creerPylone(etat) {
    return creerCanevas(16, 30, ctx => {
      pixel(ctx, 2, 22, PALETTE.contour, 12, 8);
      pixel(ctx, 3, 23, PALETTE.dalleSombre, 10, 6);
      pixel(ctx, 3, 23, PALETTE.dalle, 10, 2);
      const coeur = etat === 'actif' ? '#fff3b0' : etat === 'pret' ? PALETTE.lumiereFroide : '#3b4560';
      const coeurSombre = etat === 'actif' ? PALETTE.lumiereChaude : etat === 'pret' ? '#3aa7c9' : '#262d40';
      for (let y = 0; y < 20; y++) {
        const demi = y < 10 ? Math.floor(y / 2.2) : Math.floor((20 - y) / 2.2);
        pixel(ctx, 8 - demi - 1, 2 + y, PALETTE.contour, demi * 2 + 2, 1);
        pixel(ctx, 8 - demi, 2 + y, coeurSombre, demi * 2, 1);
        pixel(ctx, 8 - demi, 2 + y, coeur, Math.max(1, demi), 1);
      }
    });
  }

  function creerPanneau() {
    return creerCanevas(16, 18, ctx => {
      pixel(ctx, 7, 8, PALETTE.troncSombre, 2, 10);
      pixel(ctx, 1, 1, PALETTE.contour, 14, 9);
      pixel(ctx, 2, 2, PALETTE.tronc, 12, 7);
      pixel(ctx, 2, 2, '#7d5636', 12, 1);
      pixel(ctx, 4, 4, '#d9b48a', 8, 1);
      pixel(ctx, 4, 6, '#d9b48a', 6, 1);
    });
  }

  function creerChampignon(graine) {
    const alea = aleatoireGraine(graine);
    const couleur = alea() < 0.5 ? PALETTE.champignon : PALETTE.lumiereFroide;
    return creerCanevas(8, 8, ctx => {
      pixel(ctx, 3, 4, '#e8dccb', 2, 4);
      pixel(ctx, 1, 2, couleur, 6, 2);
      pixel(ctx, 2, 1, couleur, 4, 1);
      pixel(ctx, 2, 2, '#ffffff', 1, 1);
    });
  }

  JeuIle.creerSprites = function () {
    return {
      arbres: Array.from({ length: 8 }, (_, i) => creerArbre(101 + i * 17)),
      palmiers: Array.from({ length: 3 }, (_, i) => creerPalmier(31 + i)),
      baobab: creerBaobab(),
      rochers: Array.from({ length: 3 }, (_, i) => creerRocher(7 + i)),
      maisons: [creerMaison(0), creerMaison(1), creerMaison(2)],
      puits: creerPuits(),
      stele: creerStele(false),
      steleAllumee: creerStele(true),
      phare: creerPhare(false),
      phareAllume: creerPhare(true),
      pylone: creerPylone('eteint'),
      pylonePret: creerPylone('pret'),
      pyloneActif: creerPylone('actif'),
      panneau: creerPanneau(),
      champignons: [creerChampignon(1), creerChampignon(2)]
    };
  };

  // les personnages, redessinés à chaque image

  // le voyageur à la lanterne. direction : bas | haut | gauche | droite
  JeuIle.dessinerJoueur = function (ctx, x, y, direction, pas, temps, clignote) {
    x = Math.round(x); y = Math.round(y);
    const enMarche = pas !== null;
    const phase = enMarche ? Math.floor(pas) % 2 : 0;
    const respiration = enMarche ? 0 : Math.round(Math.sin(temps * 2.4) * 0.5 + 0.5) * 0;
    const corpsY = y - 13 + (enMarche && phase ? -1 : 0) + respiration;

    // l'ombre
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 4, y - 1, 9, 2);

    if (clignote && Math.floor(temps * 16) % 2) return;

    // les jambes
    const jambeG = enMarche && phase ? -1 : 0;
    const jambeD = enMarche && !phase ? -1 : 0;
    pixel(ctx, x - 3, y - 4 + jambeG, PALETTE.contour, 3, 4 - jambeG);
    pixel(ctx, x + 1, y - 4 + jambeD, PALETTE.contour, 3, 4 - jambeD);
    pixel(ctx, x - 2, y - 4 + jambeG, PALETTE.pantalon, 1, 3 - jambeG);
    pixel(ctx, x + 2, y - 4 + jambeD, PALETTE.pantalon, 1, 3 - jambeD);

    // la cape
    pixel(ctx, x - 5, corpsY + 5, PALETTE.contour, 11, 6);
    pixel(ctx, x - 4, corpsY + 5, PALETTE.cape, 9, 5);
    pixel(ctx, x - 4, corpsY + 9, PALETTE.capeSombre, 9, 1);
    if (direction === 'gauche') pixel(ctx, x + 2, corpsY + 6, PALETTE.capeSombre, 2, 3);
    if (direction === 'droite') pixel(ctx, x - 3, corpsY + 6, PALETTE.capeSombre, 2, 3);

    // l'écharpe qui flotte
    const flottement = Math.round(Math.sin(temps * 8) * 1);
    pixel(ctx, x - 4, corpsY + 4, PALETTE.echarpe, 9, 2);
    if (direction !== 'haut') {
      const cote = direction === 'gauche' ? 4 : -6;
      pixel(ctx, x + cote, corpsY + 5 + flottement, PALETTE.echarpe, 2, 3);
    } else {
      pixel(ctx, x - 1, corpsY + 6, PALETTE.echarpe, 2, 4);
    }

    // la tête et la capuche
    pixel(ctx, x - 4, corpsY - 2, PALETTE.contour, 9, 7);
    pixel(ctx, x - 3, corpsY - 3, PALETTE.contour, 7, 1);
    pixel(ctx, x - 3, corpsY - 2, PALETTE.cape, 7, 6);
    pixel(ctx, x - 3, corpsY - 2, '#5fe0d3', 3, 1);
    if (direction === 'bas') {
      pixel(ctx, x - 2, corpsY, PALETTE.peau, 5, 4);
      pixel(ctx, x - 2, corpsY + 3, PALETTE.peauOmbre, 5, 1);
      pixel(ctx, x - 1, corpsY + 1, PALETTE.blanc);
      pixel(ctx, x + 1, corpsY + 1, PALETTE.blanc);
    } else if (direction === 'gauche') {
      pixel(ctx, x - 3, corpsY, PALETTE.peau, 4, 4);
      pixel(ctx, x - 3, corpsY + 3, PALETTE.peauOmbre, 4, 1);
      pixel(ctx, x - 2, corpsY + 1, PALETTE.blanc);
    } else if (direction === 'droite') {
      pixel(ctx, x, corpsY, PALETTE.peau, 4, 4);
      pixel(ctx, x, corpsY + 3, PALETTE.peauOmbre, 4, 1);
      pixel(ctx, x + 2, corpsY + 1, PALETTE.blanc);
    } else {
      pixel(ctx, x - 3, corpsY - 2, PALETTE.capeSombre, 7, 6);
      pixel(ctx, x - 1, corpsY + 1, PALETTE.cape, 3, 2);
    }

    // la lanterne se balance quand il marche
    const balancement = Math.round(Math.sin(temps * (enMarche ? 9 : 2.2)) * (enMarche ? 1.4 : 0.6));
    const coteLanterne = direction === 'gauche' ? -8 : direction === 'haut' ? -7 : 6;
    if (direction !== 'haut') {
      const lx = x + coteLanterne + balancement;
      const ly = corpsY + 7;
      pixel(ctx, lx + 1, ly - 2, PALETTE.contour, 1, 2);
      pixel(ctx, lx, ly, PALETTE.contour, 3, 4);
      pixel(ctx, lx, ly + 1, PALETTE.lumiereChaude, 3, 2);
      pixel(ctx, lx + 1, ly + 1, '#fffbe0', 1, 1);
    }
  };

  // l'endroit exact de la lanterne, c'est de là que part la lumière
  JeuIle.positionLanterne = function (x, y, direction) {
    const cote = direction === 'gauche' ? -7 : direction === 'haut' ? -6 : 7;
    return { x: x + cote, y: y - 4 };
  };

  // l'Archiviste, le vieux sage
  JeuIle.dessinerArchiviste = function (ctx, x, y, temps, regardeGauche) {
    x = Math.round(x); y = Math.round(y);
    const flotte = Math.round(Math.sin(temps * 1.8));
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 6, y - 1, 13, 2);
    // la robe
    for (let i = 0; i < 12; i++) {
      const demi = 3 + Math.floor(i / 3);
      pixel(ctx, x - demi - 1, y - 14 + i + flotte, PALETTE.contour, demi * 2 + 3, 1);
      pixel(ctx, x - demi, y - 14 + i + flotte, i > 9 ? '#3d2a5c' : '#5a3f86', demi * 2 + 1, 1);
    }
    pixel(ctx, x - 1, y - 12 + flotte, '#d8c27a', 3, 8);
    // la tête
    pixel(ctx, x - 4, y - 21 + flotte, PALETTE.contour, 9, 8);
    pixel(ctx, x - 3, y - 21 + flotte, '#5a3f86', 7, 7);
    pixel(ctx, x - 2, y - 19 + flotte, '#a87650', 5, 4);
    // la barbe
    pixel(ctx, x - 2, y - 16 + flotte, '#e8e2d4', 5, 4);
    pixel(ctx, x - 1, y - 12 + flotte, '#e8e2d4', 3, 2);
    // les yeux qui brillent
    pixel(ctx, x - 1, y - 18 + flotte, PALETTE.lumiereFroide);
    pixel(ctx, x + 1, y - 18 + flotte, PALETTE.lumiereFroide);
    // le bâton et son cristal
    const bx = regardeGauche ? x - 8 : x + 7;
    pixel(ctx, bx, y - 22 + flotte, PALETTE.troncSombre, 1, 21);
    pixel(ctx, bx - 1, y - 25 + flotte, PALETTE.lumiereFroide, 3, 3);
    pixel(ctx, bx, y - 24 + flotte, '#ffffff');
  };

  // le Grand Bug : un tas de pixels qui n'arrive pas à tenir en place
  JeuIle.dessinerBug = function (ctx, x, y, temps, cibleX, cibleY, degat, alea) {
    const flotte = Math.sin(temps * 2) * 3;
    const cy = y + flotte;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const decalages = [[-2, 0, PALETTE.bugRose], [2, 0, PALETTE.bugCyan]];
    decalages.forEach(([dx, dy, couleur]) => {
      ctx.fillStyle = couleur;
      for (let i = 0; i < 46; i++) {
        const angle = i * 2.39996 + temps * (i % 2 ? 0.7 : -0.5);
        const rayon = (i % 7) * 2.3 + Math.sin(temps * 3 + i) * 1.5;
        const taille = 2 + (i % 3);
        ctx.fillRect(Math.round(x + dx + Math.cos(angle) * rayon - taille / 2), Math.round(cy + dy + Math.sin(angle) * rayon * 0.9 - taille / 2), taille, taille);
      }
    });
    ctx.restore();
    // des morceaux qui se décalent sur le côté
    for (let i = 0; i < 4; i++) {
      if (alea() < 0.5) {
        ctx.fillStyle = alea() < 0.5 ? PALETTE.bugRose : PALETTE.bugCyan;
        ctx.fillRect(Math.round(x - 18 + alea() * 20), Math.round(cy - 14 + alea() * 28), Math.round(4 + alea() * 14), 1);
      }
    }
    // l'oeil
    disque(ctx, x, cy, 6, PALETTE.contour);
    disque(ctx, x, cy, 5, degat > 0 ? '#ffffff' : '#f2f2ff');
    const angle = Math.atan2(cibleY - cy, cibleX - x);
    disque(ctx, x + Math.cos(angle) * 2.5, cy + Math.sin(angle) * 2.5, 2, degat > 0 ? PALETTE.bugRose : PALETTE.contour);
  };

  // le feu de camp
  JeuIle.dessinerFeu = function (ctx, x, y, temps) {
    x = Math.round(x); y = Math.round(y);
    pixel(ctx, x - 7, y - 3, PALETTE.troncSombre, 14, 3);
    pixel(ctx, x - 5, y - 4, PALETTE.tronc, 10, 2);
    [[-6, -1], [5, -1], [-3, 0], [2, 0]].forEach(([dx, dy]) => pixel(ctx, x + dx, y + dy, PALETTE.rocheSombre, 3, 2));
    for (let i = 0; i < 7; i++) {
      const h = 5 + Math.round(Math.sin(temps * 9 + i * 1.7) * 2 + (i === 3 ? 4 : 0));
      const couleur = i === 3 ? '#fff3b0' : i % 2 ? '#ffb347' : '#ff6b35';
      pixel(ctx, x - 4 + i, y - 4 - h, couleur, 1, h);
    }
    pixel(ctx, x - 1, y - 8, '#ffffff', 2, 2);
  };
})();
