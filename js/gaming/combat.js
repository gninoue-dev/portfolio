/* Tout ce qui se bat dans le jeu : la lanterne, l'esquive, les bugs, les gardiens et le Grand Bug.
   Je l'ai sorti de jeu.js parce que le fichier devenait trop long, du coup j'ajoute
   ces fonctions à la classe Jeu à la fin. */
(function () {
  const { Jeu, PALETTE, creerCanevas, aleatoireGraine } = window.JeuIle;

  // r = taille, eclats = ce que le bug lâche quand on l'éteint
  const BUGS = {
    rampeur: { pv: 3, vitesse: 54, r: 6, vue: 110, eclats: 1, couleur: '255,61,154' },
    boucle: { pv: 3, vitesse: 40, r: 7, vue: 125, eclats: 2, couleur: '61,242,255' },
    fuite: { pv: 5, vitesse: 32, r: 9, vue: 95, eclats: 1, couleur: '195,155,255' },
    goutte: { pv: 1, vitesse: 54, r: 5, vue: 130, eclats: 1, couleur: '195,155,255' },
    reine: { pv: 40, vitesse: 40, r: 17, vue: 260, eclats: 8, couleur: '195,155,255', chef: 'jeu.nom-reine' },
    gardien: { pv: 46, vitesse: 34, r: 14, vue: 260, eclats: 10, couleur: '127,193,255', chef: 'jeu.nom-gardien' }
  };
  const PALIERS = [6, 16, 30, 48, 70];   // éclats à ramasser pour chaque amélioration
  const SEUIL_ORBES = 12, SEUIL_STELES = 6;
  const PV_PHASE = 18, CHARGE_PYLONE = 1.5;
  const ecartAngle = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const combat = {
    preparerCombat() {
      this.scene = creerCanevas(64, 64);
      this.nids = [];
      this.herbes = this.monde.herbes;
    },
    viderCombat() {
      this.ennemis = []; this.projectiles = []; this.eclats = []; this.coups = []; this.trainee = []; this.ondes = [];
      this.vague = null; this.chef = null; this.gel = 0; this.alarme = 0;
      Object.assign(this.joueur, { vise: Math.PI / 2, pv: this.pvMax(), rechargeCoup: 0, serie: 0, finSerie: 0, esquive: 0, rechargeEsquive: 0 });
      this.nids.forEach(n => { n.attente = 0; n.bug = null; });
      this.majVie();
    },
    a(nom) { return this.etat.ameliorations.filter(x => x === nom).length; },
    pvMax() { return 5 + this.a('coeur'); },
    majVie() {
      const n = this.etat.ameliorations.length, bas = n ? PALIERS[n - 1] : 0;
      this.ui.vie({ pv: this.joueur.pv, max: this.pvMax(), progres: n >= PALIERS.length ? 1 : Math.min(1, (this.etat.eclats - bas) / (PALIERS[n] - bas)) });
    },
    soigner(n) {
      if (this.joueur.pv >= this.pvMax()) return;
      this.joueur.pv = Math.min(this.pvMax(), this.joueur.pv + n);
      for (let i = 0; i < 10; i++) this.emettre(this.joueur.x, this.joueur.y - 8, 'etincelle', '255,120,140');
      this.majVie();
    },
    // quand un coup touche, je fige presque le temps pendant un instant : c'est ce qui lui donne du poids
    ralentir(dt) {
      if (!(this.gel > 0)) return dt;
      this.gel -= dt;
      return dt * 0.06;
    },
    ennemiProche(d) { return this.ennemis.some(e => dist(e, this.joueur) < d) || (this.boss.eveille && !this.etat.bossVaincu); },

    /* Les bugs vivent autour de « nids » posés au hasard, toujours aux mêmes endroits. */
    poserNids() {
      const alea = aleatoireGraine(404), { ZONES, T } = this.monde;
      const poser = (zone, types, n, r0, r1) => {
        for (let i = 0, essais = 0; i < n && essais < 900; essais++) {
          const a = alea() * 6.28, r = (r0 + alea() * (r1 - r0)) * T;
          const x = zone.x * T + 8 + Math.cos(a) * r, y = zone.y * T + 8 + Math.sin(a) * r * 0.85;
          if (this.bloque(x, y) || Math.hypot(x / T - ZONES.camp.x, y / T - ZONES.camp.y) < 7) continue;
          if (this.nids.some(m => Math.hypot(m.x - x, m.y - y) < 44)) continue;
          this.nids.push({ x, y, zone: zone.nom, type: types[i++ % types.length], attente: 0, bug: null });
        }
      };
      poser({ ...ZONES.foret, nom: 'savoir' }, ['fuite', 'rampeur', 'fuite'], 10, 3, 11);
      poser({ ...ZONES.ruines, nom: 'oeuvres' }, ['boucle', 'rampeur'], 7, 3, 9);
      poser({ ...ZONES.camp, nom: 'route' }, ['rampeur', 'rampeur', 'boucle'], 10, 11, 19);
    },
    ajouterBug(type, x, y, plus = {}) {
      const m = BUGS[type];
      const e = { type, x, y, x0: x, y0: y, vx: 0, vy: 0, pv: m.pv, m, etat: 'erre', temps: 0, touche: 0, apparition: 0.5, phase: this.alea() * 6.28, recharge: 1 + this.alea(), sens: 1, ...plus };
      this.ennemis.push(e);
      for (let i = 0; i < 10; i++) this.emettre(x, y - 6, 'etincelle', m.couleur);
      return e;
    },
    // un point libre à peu près à la distance voulue autour d'un endroit
    pointLibre(cx, cy, r) {
      for (let i = 0; i < 60; i++) {
        const a = this.alea() * 6.28, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (!this.bloque(x, y)) return { x, y };
        if (i % 12 === 11) r *= 0.8;
      }
      return { x: this.joueur.x, y: this.joueur.y - 30 };
    },

    /* ---------- Le joueur ---------- */
    frapper(angle) {
      const j = this.joueur;
      if (this.mode !== 'jeu' || j.rechargeCoup > 0) return;
      const portee = 30 * (1 + 0.28 * this.a('portee'));
      // j'aide un peu à viser : s'il y a un bug tout près, le coup part vers lui
      const cibles = this.ennemis.map(e => ({ x: e.x, y: e.y - 6, r: e.m.r }));
      if (this.bossTouchable()) cibles.push({ x: this.boss.x, y: this.boss.y, r: 14 });
      const p = cibles.map(c => ({ c, d: Math.hypot(c.x - j.x, c.y - j.y + 6) - c.r })).filter(c => c.d < portee + 16).sort((a, b) => a.d - b.d)[0];
      const a = angle ?? (p ? Math.atan2(p.c.y - j.y + 6, p.c.x - j.x) : j.vise);
      j.serie = j.finSerie > 0 ? j.serie % 3 + 1 : 1;
      j.finSerie = 0.75;
      const fort = j.serie === 3;
      j.rechargeCoup = fort ? 0.42 : 0.24;
      j.vise = a;
      j.direction = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) < 0 ? 'gauche' : 'droite') : Math.sin(a) < 0 ? 'haut' : 'bas';
      j.vx += Math.cos(a) * 70; j.vy += Math.sin(a) * 70;
      const r = portee * (fort ? 1.25 : 1);
      this.coups.push({ a, r, vie: 0.2, sens: j.serie % 2 ? 1 : -1, fort });
      this.audio.jouer('frappe');
      const degats = 1 + this.a('force') + (fort ? 1 : 0);
      let touche = this.blesserAutour(j.x, j.y - 6, r, degats, fort ? 230 : 150, a);
      // la lanterne renvoie les tirs vers celui qui les a lancés
      for (const t of this.projectiles) {
        if (t.renvoye || Math.hypot(t.x - j.x, t.y - j.y + 6) > r + 8 || ecartAngle(Math.atan2(t.y - j.y + 6, t.x - j.x), a) > 1.5) continue;
        const but = this.boss.eveille && !this.etat.bossVaincu ? this.boss : t.auteur && t.auteur.pv > 0 ? t.auteur : { x: j.x + Math.cos(a) * 99, y: j.y + Math.sin(a) * 99 };
        const b = Math.atan2(but.y - t.y, but.x - t.x);
        Object.assign(t, { vx: Math.cos(b) * 210, vy: Math.sin(b) * 210, renvoye: true, vie: 2 });
        this.audio.jouer('renvoi');
        this.debloquerSucces('renvoi');
        touche = true;
      }
      if (fort && this.a('onde')) {
        this.ondes.push({ x: j.x, y: j.y - 6, r: 8, max: 62, vie: 0.35, duree: 0.35, couleur: '255,209,102' });
        this.blesserAutour(j.x, j.y - 6, 62, 1 + this.a('force'), 200);
      }
      if (touche) { this.gel = fort ? 0.09 : 0.045; this.secouer(fort ? 4 : 2); }
    },
    blesserAutour(x, y, r, degats, recul, angle) {
      let n = 0;
      const dans = (cx, cy, cr) => Math.hypot(cx - x, cy - y) < r + cr && (angle === undefined || Math.hypot(cx - x, cy - y) < cr + 6 || ecartAngle(Math.atan2(cy - y, cx - x), angle) < 1.25);
      for (const e of [...this.ennemis]) if (dans(e.x, e.y - 6, e.m.r)) { this.blesser(e, degats, recul, Math.atan2(e.y - 6 - y, e.x - x)); n++; }
      if (this.bossTouchable() && dans(this.boss.x, this.boss.y, 13)) { this.blesserBoss(degats); n++; }
      else if (this.boss.eveille && this.boss.bouclier && !this.etat.bossVaincu && dans(this.boss.x, this.boss.y, 22) && !(this.rappelBouclier > this.temps)) {
        this.rappelBouclier = this.temps + 4;
        this.audio.jouer('refus');
        this.ui.toast(t('jeu.bouclier-tient'), 'alerte');
      }
      return n > 0;
    },
    esquiver() {
      const j = this.joueur;
      if (this.mode !== 'jeu' || j.rechargeEsquive > 0) return;
      j.esquive = 0.17;
      j.rechargeEsquive = 0.75 * (this.a('vent') ? 0.55 : 1);
      j.invulnerable = Math.max(j.invulnerable, 0.28);
      j.discret = 0.28;
      this.audio.jouer('esquive');
      for (let i = 0; i < 8; i++) this.emettre(j.x, j.y, 'poussiere', '220,210,180');
    },
    elanEsquive(dt) {
      const j = this.joueur;
      if (!(j.esquive > 0)) return;
      j.esquive -= dt;
      j.vx = Math.cos(j.vise) * 300; j.vy = Math.sin(j.vise) * 300;
      if (!this.mouvementReduit) this.trainee.push({ x: j.x, y: j.y, d: j.direction, vie: 0.25 });
      if (j.esquive <= 0) { j.vx *= 0.35; j.vy *= 0.35; }
    },
    prendreCoup(x, y) {
      const j = this.joueur;
      if (j.invulnerable > 0 || this.mode !== 'jeu') return;
      const a = Math.atan2(j.y - 6 - y, j.x - x);
      j.pv -= 1; j.invulnerable = 1.2; j.discret = 0;
      j.vx = Math.cos(a) * 190; j.vy = Math.sin(a) * 190;
      this.etat.touche = true;
      this.gel = 0.07;
      this.secouer(6);
      this.flash = this.mouvementReduit ? 0 : 0.22;
      this.audio.jouer('coup');
      for (let i = 0; i < 14; i++) this.emettre(j.x, j.y - 6, 'etincelle', '255,77,109');
      this.majVie();
      if (j.pv <= 0) this.tomber();
    },
    tomber() {
      this.mode = 'mort';
      this.touches.clear(); this.joystick = null; this.cible = null;
      this.reveil = 2.4;
      this.gel = 0;
      this.audio.jouer('chute');
      this.ui.boutonAction(null);
      this.ui.bossPv(null);
      this.ui.annonce('jeu.mort', 'jeu.mort-sous');
      for (let i = 0; i < 40; i++) this.emettre(this.joueur.x, this.joueur.y - 8, 'explosion', '255,200,120');
      this.obscuriteCible = 0.97;
    },
    // on ne perd rien de ce qu'on a ramassé, on repart juste du feu de camp
    attendreReveil(dt) {
      this.reveil -= dt;
      if (this.reveil > 0) return;
      const phase = this.boss.phase;
      Object.assign(this.joueur, { x: this.monde.depart.x, y: this.monde.depart.y, vx: 0, vy: 0, invulnerable: 2 });
      this.viderCombat();
      Object.assign(this.boss, { eveille: false, bouclier: true, attaque: null, phase, x: this.monde.centreArene.x, y: this.monde.centreArene.y - 8 });
      this.monde.pylones.forEach((p, i) => { if (p.charge < 1 || !p.vaincu) this.eteindrePylone(p); });
      this.zoneCourante = null;
      this.mode = 'jeu';
      this.majObscurite();
      this.ambianceSelon();
      this.audio.jouer('eveil');
      this.majHud();
    },
    ramasserEclat(e) {
      const n = this.etat.ameliorations.length;
      if (e.coeur) { this.soigner(1); this.audio.jouer('orbe'); return; }
      this.etat.eclats++;
      this.audio.jouer('eclat');
      this.majVie();
      if (n >= PALIERS.length || this.etat.eclats < PALIERS[n]) return;
      const libres = ['coeur', 'force', 'portee', 'vent', 'onde'].filter(x => x === 'coeur' || !this.a(x));
      const tirage = libres.sort(() => this.alea() - 0.5).slice(0, 3);
      this.bloquer();
      this.audio.jouer('succes');
      this.ui.choix(tirage, nom => {
        this.etat.ameliorations.push(nom);
        this.sauvegarder();
        this.rendreControle();
        this.joueur.invulnerable = 1;
        if (nom === 'coeur') this.soigner(99);
        this.majVie();
        for (let i = 0; i < 40; i++) this.emettre(this.joueur.x, this.joueur.y - 8, 'etincelle', '255,209,102');
      });
    },

    /* ---------- Les bugs ---------- */
    blesser(e, degats, recul, a) {
      if (e.pv <= 0) return;
      e.pv -= degats;
      e.touche = 0.16;
      const f = e.m.chef ? 0.12 : 1;
      e.vx = Math.cos(a) * recul * f; e.vy = Math.sin(a) * recul * f;
      if (!e.m.chef) { e.etat = 'sonne'; e.temps = 0.2; }
      this.audio.jouer('touche');
      for (let i = 0; i < 8; i++) this.emettre(e.x, e.y - 6, 'etincelle', i % 3 ? e.m.couleur : '255,255,255');
      if (e.m.chef) this.ui.bossPv(Math.max(0, e.pv), e.m.pv, e.m.chef);
      if (e.pv <= 0) this.eteindre(e);
    },
    eteindre(e) {
      this.ennemis = this.ennemis.filter(x => x !== e);
      this.audio.jouer('eteint');
      this.ondes.push({ x: e.x, y: e.y - 6, r: 3, max: e.m.r * 3, vie: 0.3, duree: 0.3, couleur: e.m.couleur });
      for (let i = 0; i < (e.m.chef ? 90 : 16); i++) this.emettre(e.x, e.y - 6, 'explosion', i % 2 ? e.m.couleur : '255,255,255');
      for (let i = 0; i < e.m.eclats; i++) this.lacher(e.x, e.y);
      if (e.m.chef || this.alea() < 0.13) this.lacher(e.x, e.y, true);
      if (e.type === 'fuite') for (const s of [-1, 1]) this.ajouterBug('goutte', e.x + (this.bloque(e.x + s * 7, e.y) ? 0 : s * 7), e.y, { vx: s * 90, etat: 'sonne', temps: 0.3, vague: e.vague });
      if (e.nid) { e.nid.bug = null; e.nid.attente = 35; }
      if (++this.etat.eteints >= 30) this.debloquerSucces('nettoyeur');
      if (e.m.chef) {
        this.chef = null;
        this.ennemis.filter(x => x.escorte).forEach(x => this.eteindre(x));
        this.ui.bossPv(null);
        this.secouer(10);
        this.gel = 0.25;
        if (e.type === 'reine') { this.etat.reine = true; this.obtenirFragment('savoir', e.x, e.y); }
        else { this.etat.gardien = true; this.obtenirFragment('oeuvres', e.x, e.y); }
      }
    },
    lacher(x, y, coeur) {
      const a = this.alea() * 6.28, f = 40 + this.alea() * 50;
      this.eclats.push({ x, y, h: 8, vh: 60, vx: Math.cos(a) * f, vy: Math.sin(a) * f, age: 0, coeur });
    },
    tirer(auteur, a, vitesse, y = 6) {
      this.projectiles.push({ x: auteur.x, y: auteur.y - y, vx: Math.cos(a) * vitesse, vy: Math.sin(a) * vitesse, vie: 4, auteur });
    },
    peupler(dt) {
      const j = this.joueur, f = this.fragments();
      for (const n of this.nids) {
        n.attente = Math.max(0, n.attente - dt);
        const d = dist(n, j);
        if (n.bug && dist(n.bug, j) > 340) { this.ennemis = this.ennemis.filter(e => e !== n.bug); n.bug = null; }
        // pas d'apparition sous le nez du joueur, ni dans une région déjà libérée
        if (n.bug || n.attente || f[n.zone] || this.chef || this.boss.eveille || d > 230 || d < 90) continue;
        n.bug = this.ajouterBug(n.type, n.x, n.y, { nid: n });
      }
      if (!this.chef && !this.vague) {
        const { ZONES, T } = this.monde;
        const appeler = (type, z) => {
          const p = this.pointLibre(z.x * T + 8, z.y * T + 8, type === 'gardien' ? 10 : 30);
          this.ennemis = [];
          this.nids.forEach(n => { n.bug = null; });
          this.chef = this.ajouterBug(type, p.x, p.y, { apparition: 1.4, etat: 'poursuit' });
          this.ui.bossPv(this.chef.pv, this.chef.m.pv, this.chef.m.chef);
          this.ui.annonce(this.chef.m.chef);
          this.secouer(8);
          this.audio.jouer('explosion');
          this.majHud();
        };
        if (!f.savoir && this.zoneCourante === 'foret' && this.etat.orbes.size >= Math.min(SEUIL_ORBES, this.monde.orbes.length)) appeler('reine', ZONES.foret);
        else if (!f.oeuvres && this.zoneCourante === 'ruines' && this.etat.steles.size >= Math.min(SEUIL_STELES, this.monde.steles.length)) appeler('gardien', ZONES.ruines);
      } else if (this.chef && dist(this.chef, j) > 330) {   // on s'est enfui : le gardien se rendort
        this.ennemis = []; this.chef = null; this.ui.bossPv(null); this.majHud();
      }
    },
    lancerVague() {
      this.vague = { reste: ['rampeur', 'rampeur', 'rampeur', 'boucle', 'rampeur', 'fuite', 'rampeur', 'boucle'], prochain: 0.8 };
      this.majHud();
    },
    gererVague(dt) {
      const v = this.vague, a = this.monde.archiviste;
      if (!v) return;
      if (dist(this.joueur, a) > 300) { this.vague = null; this.ennemis = this.ennemis.filter(e => !e.vague); this.majHud(); return; }
      v.prochain -= dt;
      const vivants = this.ennemis.filter(e => e.vague).length;
      if (v.reste.length && v.prochain <= 0 && vivants < 4) {
        const p = this.pointLibre(a.x, a.y, 85);
        this.ajouterBug(v.reste.shift(), p.x, p.y, { vague: true, etat: 'poursuit' });
        v.prochain = 1.1;
      } else if (!v.reste.length && !vivants) {
        this.vague = null;
        this.etat.archiviste = true;
        this.obtenirFragment('histoire', a.x, a.y - 20);
        this.plusTard(900, () => {
          if (this.mode !== 'jeu') return;
          this.bloquer();
          this.ui.dialogue({ nom: 'jeu.nom-archiviste', portrait: 'archiviste', pages: ['jeu.archiviste-fin'] }, () => this.rendreControle());
        });
      }
    },
    majBug(e, dt) {
      const j = this.joueur, d = dist(e, j), a = Math.atan2(j.y - e.y, j.x - e.x), m = e.m;
      e.temps -= dt; e.touche = Math.max(0, e.touche - dt); e.phase += dt;
      if (e.apparition > 0) { e.apparition -= dt; return; }
      // le feu de camp leur fait peur : c'est le seul endroit où on peut souffler
      const feu = this.monde.feu, abri = !m.chef && !e.vague && dist(e, feu) < 95;
      if (abri || (dist(j, feu) < 60 && e.etat === 'poursuit' && !m.chef)) { e.etat = 'erre'; e.temps = 1; e.cap = Math.atan2(e.y - feu.y, e.x - feu.x); }
      let vx = 0, vy = 0;
      const vers = (angle, v) => { vx = Math.cos(angle) * v; vy = Math.sin(angle) * v; };
      switch (e.etat) {
        case 'sonne':
          vx = e.vx; vy = e.vy;
          if (e.temps <= 0) e.etat = 'poursuit';
          break;
        case 'erre':
          if (d < m.vue && !abri && dist(j, feu) >= 60) { e.etat = 'poursuit'; break; }
          if (e.temps <= 0) { e.temps = 1 + this.alea() * 2; e.cap = Math.hypot(e.x - e.x0, e.y - e.y0) > 36 ? Math.atan2(e.y0 - e.y, e.x0 - e.x) : this.alea() * 6.28; }
          vers(e.cap || 0, m.vitesse * 0.4);
          break;
        case 'prepare':   // il se ramasse avant de bondir : c'est le moment d'esquiver
          if (e.temps <= 0) { e.etat = 'bond'; e.temps = m.chef ? 0.55 : 0.3; e.cap = m.chef ? a : e.cap; }
          break;
        case 'bond':
          vers(e.cap, m.chef ? 190 : 175);
          if (e.temps <= 0) {
            e.etat = 'poursuit'; e.recharge = (m.chef ? 0.5 : 0.9) + this.alea() * 0.8;
            if (e.type === 'gardien') { this.anneau(e, 10, 62); this.secouer(5); this.ondes.push({ x: e.x, y: e.y, r: 6, max: 46, vie: 0.3, duree: 0.3, couleur: m.couleur }); }
            if (e.type === 'reine' && this.ennemis.length < 6) for (const s of [-1, 1]) this.ajouterBug('goutte', e.x, e.y, { vx: s * 110, etat: 'sonne', temps: 0.3, escorte: true });
          }
          break;
        default: {
          e.recharge -= dt;
          this.alarme = 1.5;
          if (d > m.vue * 1.9 && !m.chef && !e.vague) { e.etat = 'erre'; break; }
          if (e.type === 'boucle') {   // garde ses distances, tourne autour et tire
            vers(a + (d < 62 ? Math.PI : d > 92 ? 0 : 1.57 * e.sens), m.vitesse);
            if (e.recharge <= 0) { this.tirer(e, a, 92); this.audio.jouer('tir'); e.recharge = 1.5 + this.alea(); if (this.alea() < 0.4) e.sens *= -1; }
          } else {
            vers(a, m.vitesse);
            if (e.recharge <= 0 && d < (m.chef ? 130 : 48) && e.type !== 'goutte') { e.etat = 'prepare'; e.temps = m.chef ? 0.7 : 0.42; e.cap = a; }
            else if (e.type === 'gardien' && e.recharge < -1.2) { this.anneau(e, 12, 58); e.recharge = 1.4; }
          }
        }
      }
      // les bugs se poussent un peu entre eux, sinon ils finissent tous empilés
      for (const o of this.ennemis) if (o !== e) { const k = dist(o, e); if (k < m.r + o.m.r && k > 0.01) { vx += (e.x - o.x) / k * 40; vy += (e.y - o.y) / k * 40; } }
      if (e.etat === 'sonne') { e.vx *= Math.pow(0.02, dt); e.vy *= Math.pow(0.02, dt); }
      const avX = e.x, avY = e.y;
      if (!this.deplacer(e, vx * dt, vy * dt) && Math.hypot(e.x - avX, e.y - avY) < 0.2 * Math.hypot(vx, vy) * dt) {
        // coincé derrière un arbre : je le fais glisser sur le côté
        this.deplacer(e, -vy * dt * e.sens, vx * dt * e.sens);
        if (this.alea() < dt * 2) e.sens *= -1;
      }
      e.bouge = Math.hypot(vx, vy) > 5; e.gauche = Math.abs(vx) > 4 ? vx < 0 : e.gauche;
      if (e.etat !== 'sonne' && Math.hypot(e.x - j.x, (e.y - j.y) * 1.2) < m.r + 4) this.prendreCoup(e.x, e.y - 6);
    },
    anneau(e, n, v, y = 6) {
      const dec = this.alea() * 6.28;
      for (let i = 0; i < n; i++) this.tirer(e, dec + i / n * 6.283, v, y);
      this.audio.jouer('tir');
    },
    majTirs(dt) {
      const j = this.joueur, b = this.boss;
      this.projectiles = this.projectiles.filter(p => {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vie -= dt;
        if (p.renvoye) {
          const e = this.ennemis.find(x => Math.hypot(x.x - p.x, x.y - 6 - p.y) < x.m.r + 5);
          if (e) { this.blesser(e, 2 + this.a('force'), 160, Math.atan2(p.vy, p.vx)); return false; }
          if (b.eveille && !this.etat.bossVaincu && Math.hypot(b.x - p.x, b.y - p.y) < 17) {
            if (b.bouclier) { b.degat = 0.15; this.audio.jouer('refus'); } else this.blesserBoss(2 + this.a('force'));
            return false;
          }
        } else if (Math.hypot(p.x - j.x, p.y - (j.y - 6)) < 6.5 && !(j.discret > 0)) {
          this.prendreCoup(p.x - p.vx, p.y - p.vy);
          return false;
        }
        return p.vie > 0;
      });
    },
    majEclats(dt) {
      const j = this.joueur;
      this.eclats = this.eclats.filter(e => {
        e.age += dt;
        e.vh -= 260 * dt; e.h = Math.max(0, e.h + e.vh * dt); if (!e.h) e.vh = 0;
        e.vx *= Math.pow(0.02, dt); e.vy *= Math.pow(0.02, dt);
        const d = dist(e, j);
        if (e.age > 0.4 && d < 62) { const v = 90 + (62 - d) * 4; e.x += (j.x - e.x) / d * v * dt; e.y += (j.y - e.y) / d * v * dt; }
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.age > 0.4 && d < 9 && this.mode === 'jeu') { this.ramasserEclat(e); return false; }
        return e.age < 25;
      });
    },
    ambianceSelon() {
      const nom = this.etat.bossVaincu ? 'fin' : this.boss.eveille ? 'boss' : this.alarme > 0 || this.vague || this.chef ? 'combat' : 'exploration';
      if (nom !== this.audio.ambiance) this.audio.changerAmbiance(nom);
    },
    mettreAJourCombat(dt) {
      const j = this.joueur;
      for (const k of ['rechargeCoup', 'finSerie', 'rechargeEsquive', 'discret']) j[k] = Math.max(0, (j[k] || 0) - dt);
      this.alarme = Math.max(0, this.alarme - dt);
      this.coups = this.coups.filter(c => (c.vie -= dt) > 0);
      this.ondes = this.ondes.filter(o => (o.vie -= dt) > 0);
      this.trainee = this.trainee.filter(o => (o.vie -= dt) > 0);
      if (!this.etat.bossVaincu) { this.peupler(dt); this.gererVague(dt); }
      for (const e of [...this.ennemis]) if (this.mode === 'jeu' && e.pv > 0) this.majBug(e, dt);
      this.majTirs(dt);
      this.majEclats(dt);
      // le feu de camp soigne, un cœur à la fois
      if (dist(j, this.monde.feu) < 38 && j.pv < this.pvMax()) {
        this.chaleur = (this.chaleur || 0) + dt;
        if (this.chaleur > 0.7) { this.chaleur = 0; this.soigner(1); this.audio.jouer('eclat'); }
      }
      if (this.mode === 'jeu') this.mettreAJourBoss(dt);
      this.ambianceSelon();
    },
    objectifUrgent() {
      const a = this.monde.archiviste;
      if (this.vague) { const e = this.ennemis.find(x => x.vague) || a; return { cle: 'jeu.objectif-defense', x: e.x, y: e.y }; }
      if (this.chef) return { cle: `jeu.objectif-${this.chef.type}`, x: this.chef.x, y: this.chef.y };
      const f = this.fragments(), { ZONES, T } = this.monde;
      if (!f.histoire && !f.savoir && !f.oeuvres) return { cle: 'jeu.objectif-village', x: a.x, y: a.y };
      if (!f.savoir && this.etat.orbes.size >= SEUIL_ORBES) return { cle: 'jeu.objectif-reine', x: ZONES.foret.x * T, y: ZONES.foret.y * T };
      if (!f.oeuvres && this.etat.steles.size >= SEUIL_STELES) return { cle: 'jeu.objectif-gardien', x: ZONES.ruines.x * T, y: ZONES.ruines.y * T };
      return null;
    },

    /* ---------- Le Grand Bug ----------
       Trois phases. À chaque fois : on charge un pylône, le bouclier casse, on frappe. */
    bossTouchable() { return this.boss.eveille && !this.boss.bouclier && !this.etat.bossVaincu; },
    murArene(x, y) {
      if (!this.boss.eveille || this.etat.bossVaincu) return false;
      const c = this.monde.centreArene, R = this.monde.rayonArene - 3;
      return dist(this.joueur, c) <= R && Math.hypot(x - c.x, y - c.y) > R;
    },
    eteindrePylone(p) {
      p.actif = false; p.vaincu = false; p.charge = 0; p.sprite = this.sprites.pylone; p.lumiere.intensite = 0;
    },
    pvBoss() { return (this.boss.bouclier ? PV_PHASE : this.boss.pv) + (2 - this.boss.phase) * PV_PHASE; },
    reveillerBoss() {
      const b = this.boss;
      Object.assign(b, { eveille: true, bouclier: true, pv: PV_PHASE, attaque: null, recharge: 1.5 });
      this.ennemis = []; this.nids.forEach(n => { n.bug = null; });
      this.etat.touche = false;
      this.bloquer();
      const suite = () => { this.ui.bossPv(this.pvBoss(), PV_PHASE * 3, 'jeu.nom-bug'); this.rendreControle(); };
      if (this.dejaVu) suite();
      else this.ui.dialogue({ nom: 'jeu.nom-bug', portrait: 'bug', pages: ['jeu.bug-1', 'jeu.bug-2', 'jeu.bug-3'] }, suite);
      this.dejaVu = true;
    },
    mettreAJourBoss(dt) {
      const b = this.boss, j = this.joueur, c = this.monde.centreArene;
      if (this.etat.bossVaincu) return;
      if (!b.eveille) { if (this.domeOuvert() && dist(j, c) < this.monde.rayonArene - 14) this.reveillerBoss(); return; }
      b.degat = Math.max(0, b.degat - dt);
      const a = Math.atan2(j.y - 6 - b.y, j.x - b.x), at = b.attaque;
      if (at) {
        at.t += dt;
        if (at.nom === 'spirale') {
          at.prochain -= dt;
          if (at.prochain <= 0) { at.prochain = 0.11; at.a += 0.42; this.tirer(b, at.a, 66, 0); this.tirer(b, at.a + Math.PI, 66, 0); this.audio.jouer('tir'); }
          if (at.t > 2) b.attaque = null;
        } else {   // la charge : une ligne rouge prévient, puis il fonce
          if (at.t < 0.75) at.a = at.t < 0.55 ? a : at.a;
          else { b.x += Math.cos(at.a) * 260 * dt; b.y += Math.sin(at.a) * 260 * dt; }
          if (at.t > 0.75 && (dist(b, c) > 82 || at.t > 1.4)) { b.attaque = null; this.secouer(7); this.anneau(b, 8, 70, 0); }
        }
      } else if (b.etourdi > 0) b.etourdi -= dt;
      else {
        const k = Math.min(1, dt * 1.8);
        b.x += (c.x + Math.sin(this.temps * 0.8) * 34 - b.x) * k;
        b.y += (c.y - 8 + Math.cos(this.temps * 1.1) * 24 - b.y) * k;
        b.recharge -= dt;
        if (b.recharge <= 0) {
          const choix = [['salve', 'salve', 'anneau'], ['salve', 'anneau', 'spirale', 'renfort'], ['salve', 'spirale', 'charge', 'charge', 'renfort']][b.phase];
          const nom = choix[Math.floor(this.alea() * choix.length)];
          b.recharge = [1.6, 1.3, 1][b.phase];
          if (nom === 'salve') { for (const s of [-0.32, 0, 0.32]) this.tirer(b, a + s, 84 + b.phase * 8, 0); this.audio.jouer('tir'); }
          else if (nom === 'anneau') this.anneau(b, 11 + b.phase * 2, 62, 0);
          else if (nom === 'renfort') { if (this.ennemis.length < 3) for (const s of [-1, 1]) { const p = this.pointLibre(c.x + s * 50, c.y, 20); this.ajouterBug('rampeur', p.x, p.y, { etat: 'poursuit', escorte: true }); } }
          else b.attaque = { nom, t: 0, a, prochain: 0 };
        }
      }
      if (Math.hypot(b.x - j.x, b.y - j.y + 6) < 15 && !(b.etourdi > 0)) this.prendreCoup(b.x, b.y);
      if (!b.bouclier || this.mode !== 'jeu') return;
      for (const p of this.monde.pylones) {
        if (p.actif || dist(p, j) > p.interaction.rayon + 2) continue;
        p.charge = Math.min(1, p.charge + dt / CHARGE_PYLONE);
        if (Math.floor(this.temps * 8) !== Math.floor((this.temps - dt) * 8)) this.audio.jouer('charge');
        if (this.alea() < 0.5) this.emettre(p.x + (this.alea() - 0.5) * 10, p.y - 4, 'etincelle', '127,227,255');
        if (p.charge >= 1) { this.briserBouclier(p); break; }
      }
    },
    briserBouclier(p) {
      const b = this.boss;
      Object.assign(p, { actif: true, vaincu: false }); p.lumiere.intensite = 0.9;
      Object.assign(b, { bouclier: false, pv: PV_PHASE, etourdi: 2.6, attaque: null, degat: 0.5 });
      this.projectiles = this.projectiles.filter(t => t.renvoye);
      this.rayonPylone = { pylone: p, vie: 0.6 };
      this.audio.jouer('pylone');
      this.audio.jouer('boss-touche');
      this.secouer(8);
      this.gel = 0.12;
      this.flash = this.mouvementReduit ? 0 : 0.3;
      this.ondes.push({ x: b.x, y: b.y, r: 20, max: 70, vie: 0.4, duree: 0.4, couleur: '61,242,255' });
      this.ui.toast(t('jeu.bouclier-brise'), 'fragment');
    },
    blesserBoss(n) {
      const b = this.boss;
      if (b.bouclier || this.etat.bossVaincu) return;
      b.pv -= n; b.degat = 0.18;
      this.audio.jouer('touche');
      for (let i = 0; i < 10; i++) this.emettre(b.x, b.y, 'explosion', i % 2 ? '255,61,154' : '61,242,255');
      this.ui.bossPv(Math.max(0, b.pv) + (2 - b.phase) * PV_PHASE, PV_PHASE * 3, 'jeu.nom-bug');
      if (b.pv > 0) return;
      this.monde.pylones.forEach(p => { if (p.actif) p.vaincu = true; });
      if (b.phase >= 2) { this.gel = 0.3; this.vaincreBoss(); return; }
      b.phase++;
      Object.assign(b, { bouclier: true, pv: PV_PHASE, etourdi: 0, recharge: 1.4 });
      this.lacher(b.x, b.y, true);
      this.secouer(7);
      this.ui.toast(t('jeu.bouclier-revient'), 'alerte');
    }
  };
  Object.assign(Jeu.prototype, combat);
})();
