/* La partie « joli » du jeu : herbes qui bougent, vagues, bugs, coups de lanterne, halo et mini-carte.
   Tout est dessiné en code, je n'utilise aucune image. */
(function () {
  const JeuIle = window.JeuIle;
  const { Jeu, PALETTE, pixel, disque, ellipse, creerCanevas } = JeuIle;
  const N = PALETTE.contour;

  // Dessine un bug dans un petit canevas centré en (32, 44). x et y partent des pieds.
  const FORMES = {
    rampeur(c, e, t) {
      const m = e.bouge ? Math.floor(t * 14) % 2 : 0, y = e.etat === 'prepare' ? 46 : 44;
      for (const [dx, k] of [[-6, m], [-2, 1 - m], [2, m], [5, 1 - m]]) pixel(c, 32 + dx, 41 - k, N, 2, 4);
      ellipse(c, 32, y - 6, 8, 5, N); ellipse(c, 32, y - 6, 7, 4, '#8f1d5c'); ellipse(c, 31, y - 7, 5, 2, '#d62f86');
      pixel(c, 32, y - 10, N, 1, 8); pixel(c, 28, y - 7, '#ff9ccb', 2, 2); pixel(c, 35, y - 5, '#ff9ccb', 2, 1);
      disque(c, 39, y - 6, 3, N); disque(c, 39, y - 6, 2, '#3a1030'); pixel(c, 40, y - 7, '#ffe45e', 2, 2);
      pixel(c, 41, y - 12, N, 1, 4); pixel(c, 42, y - 13, '#ff3d9a', 1, 2);
    },
    boucle(c, e, t) {
      const y = 33 + Math.round(Math.sin(t * 4) * 2);
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * 6.283 + t * 2.4, x = 32 + Math.cos(a) * 11, z = y + Math.sin(a * 2) * 4.5;
        pixel(c, x - 1, z - 1, N, 4, 4);
      }
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * 6.283 + t * 2.4, x = 32 + Math.cos(a) * 11, z = y + Math.sin(a * 2) * 4.5;
        pixel(c, x, z, i < 6 ? '#ffffff' : i % 2 ? '#3df2ff' : '#1a9fc4', 2, 2);
      }
      disque(c, 32, y, 4, N); disque(c, 32, y, 3, '#e8fdff'); pixel(c, 33, y - 1, e.recharge < 0.4 ? '#ff3d9a' : N, 2, 2);
    },
    fuite(c, e, t, r = 9) {
      const s = e.etat === 'prepare' ? 0.7 : 1 + Math.sin(t * 7) * 0.1, h = Math.max(2, Math.round(r * 0.8 * s)), l = Math.round(r * (2 - s) * 1.02);
      ellipse(c, 32, 44 - h, l + 1, h + 1, N); ellipse(c, 32, 44 - h, l, h, '#6d3fb5'); ellipse(c, 31, 43 - h, Math.max(1, l - 2), Math.max(1, h - 2), '#9a68e0');
      ellipse(c, 32 - Math.round(l * 0.4), 44 - Math.round(h * 1.5), Math.max(1, Math.round(l * 0.25)), Math.max(1, Math.round(h * 0.2)), '#e3ccff');
      const o = Math.max(1, Math.round(r / 5)), y = 44 - h;
      pixel(c, 32, y - o, N, o, o * 2); pixel(c, 32 + o * 2, y - o, N, o, o * 2); pixel(c, 32, y - o, '#ffffff'); pixel(c, 32 + o * 2, y - o, '#ffffff');
      if (r > 12) { pixel(c, 24, 44 - h * 2 - 5, N, 17, 6); for (let i = 0; i < 4; i++) pixel(c, 25 + i * 4, 44 - h * 2 - (i % 2 ? 6 : 3), '#ffd166', 3, i % 2 ? 6 : 3); }
    },
    goutte(c, e, t) { FORMES.fuite(c, e, t, 5); },
    reine(c, e, t) { FORMES.fuite(c, e, t, 17); },
    gardien(c, e, t) {
      const p = e.bouge ? Math.round(Math.sin(t * 7)) : 0, y = e.etat === 'prepare' ? 2 : 0, rune = e.etat === 'prepare' ? '#ff6b35' : PALETTE.rune;
      for (const [x, k] of [[22, p], [35, -p]]) { pixel(c, x, 35 + Math.max(0, k), N, 9, 10 - Math.max(0, k)); pixel(c, x + 1, 36 + Math.max(0, k), PALETTE.dalleSombre, 7, 8 - Math.max(0, k)); }
      pixel(c, 17, 13 + y, N, 31, 24); pixel(c, 18, 14 + y, PALETTE.dalle, 29, 22); pixel(c, 18, 14 + y, PALETTE.dalleClaire, 29, 3); pixel(c, 18, 32 + y, PALETTE.dalleSombre, 29, 4);
      for (const x of [9, 47]) { pixel(c, x, 17 + y * 2 + (x > 30 ? p : -p), N, 9, 19); pixel(c, x + 1, 18 + y * 2 + (x > 30 ? p : -p), PALETTE.dalle, 7, 17); pixel(c, x + 1, 30 + y * 2 + (x > 30 ? p : -p), PALETTE.dalleSombre, 7, 5); }
      pixel(c, 24, 4 + y, N, 18, 12); pixel(c, 25, 5 + y, PALETTE.dalleClaire, 16, 10); pixel(c, 25, 11 + y, PALETTE.dalle, 16, 4);
      pixel(c, 28, 8 + y, rune, 4, 2); pixel(c, 35, 8 + y, rune, 4, 2);
      for (const [x, z, l, h] of [[27, 21, 2, 2], [25, 23, 2, 3], [27, 26, 2, 2], [36, 21, 2, 2], [38, 23, 2, 3], [36, 26, 2, 2], [32, 20, 1, 9]]) pixel(c, x, z + y, rune, l, h);
      pixel(c, 19, 14 + y, PALETTE.feuillage, 6, 2); pixel(c, 40, 5 + y, PALETTE.feuillageClair, 3, 1);
    }
  };

  Object.assign(Jeu.prototype, {
    dessinerEnnemi(ctx, e, x, y) {
      const s = this.scene, c = s.getContext('2d');
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, 64, 64);
      FORMES[e.type](c, e, e.phase);
      if (e.touche > 0) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); }
      const k = e.apparition > 0 ? Math.max(0.1, 1 - e.apparition / (e.m.chef ? 1.4 : 0.5)) : 1;
      ellipse(ctx, Math.round(x), Math.round(y), e.m.r, Math.max(2, Math.round(e.m.r / 3)), 'rgba(5,4,20,.35)');
      const tremble = e.etat === 'prepare' ? Math.round(this.alea() * 2 - 1) : 0;
      ctx.save();
      ctx.translate(Math.round(x) + tremble, Math.round(y));
      ctx.scale(e.gauche ? -1 : 1, k);
      ctx.drawImage(s, -32, -44);
      ctx.restore();
      if (e.etat === 'prepare') { pixel(ctx, x - 1, y - e.m.r * 2 - 14, '#ff3d3d', 3, 6); pixel(ctx, x - 1, y - e.m.r * 2 - 6, '#ff3d3d', 3, 2); }
      if (!e.m.chef && e.pv < e.m.pv && e.pv > 0) { pixel(ctx, x - 7, y + 4, N, 14, 3); pixel(ctx, x - 6, y + 5, '#ff4d6d', Math.ceil(12 * e.pv / e.m.pv), 1); }
    },

    // seules les herbes visibles sont ajoutées, triées avec le reste pour passer devant ou derrière le joueur
    ajouterHerbes(liste, camX, camY) {
      for (const h of this.herbes) if (h.x > camX - 6 && h.x < camX + this.vueL + 6 && h.y > camY - 2 && h.y < camY + this.vueH + 10) liste.push(h);
    },
    dessinerHerbe(ctx, h, x, y) {
      const dx = h.x - this.joueur.x, dy = h.y - this.joueur.y, pres = dx * dx + dy * dy < 90;
      const v = pres ? (dx < 0 ? -2 : 2) : Math.round(Math.sin(this.temps * 1.7 + h.x * 0.05 + h.y * 0.03) * 1.2);
      for (let i = 0; i < 3; i++) {
        const bx = Math.round(x) + i * 2 - 2, l = h.h - (i === 1 ? 0 : 2);
        pixel(ctx, bx, y - l + 2, h.c, 1, l - 2);
        pixel(ctx, bx + v, y - l + (pres ? 2 : 0), h.clair, 1, 2);
      }
    },
    // le feuillage bouge avec le vent, et l'arbre devient transparent quand on passe derrière
    dessinerArbre(ctx, o, x, y) {
      const s = o.sprite, j = this.joueur, X = Math.round(x - o.ox), Y = Math.round(y - o.oy), haut = s.height - 15;
      ellipse(ctx, Math.round(x), Math.round(y - 1), 12, 4, 'rgba(5,4,20,.32)');
      const cache = j.y < o.y && j.y > o.y - o.oy + 6 && Math.abs(j.x - o.x) < 17;
      if (cache) ctx.globalAlpha = 0.5;
      ctx.drawImage(s, 0, haut, s.width, 15, X, Y + haut, s.width, 15);
      ctx.drawImage(s, 0, 0, s.width, haut, X + Math.round(Math.sin(this.temps * 1.1 + o.x * 0.04) * 0.8), Y, s.width, haut);
      ctx.globalAlpha = 1;
    },
    dessinerVagues(ctx, camX, camY) {
      this.monde.ecumes.forEach((e, i) => {
        ctx.globalAlpha = Math.max(0, Math.sin(this.temps * 1.1 - i * 1.5)) * 0.65;
        ctx.drawImage(e, -camX, -camY);
      });
      ctx.globalAlpha = 1;
    },

    dessinerAuSol(ctx, camX, camY) {
      for (const g of this.trainee) {
        ctx.globalAlpha = g.vie * 1.8;
        JeuIle.dessinerJoueur(ctx, g.x - camX, g.y - camY, g.d, null, this.temps, false);
      }
      ctx.globalAlpha = 1;
      for (const e of this.eclats) {
        if (e.age > 21 && Math.floor(e.age * 8) % 2) continue;
        const x = Math.round(e.x - camX), y = Math.round(e.y - camY - 3 - e.h - Math.sin(this.temps * 5 + e.x) * 1);
        pixel(ctx, x - 2, Math.round(e.y - camY), 'rgba(5,4,20,.35)', 5, 1);
        if (e.coeur) { pixel(ctx, x - 3, y - 3, '#ff4d6d', 3, 3); pixel(ctx, x + 1, y - 3, '#ff4d6d', 3, 3); pixel(ctx, x - 2, y - 1, '#ff4d6d', 5, 2); pixel(ctx, x - 1, y + 1, '#ff4d6d', 3, 1); pixel(ctx, x, y + 2, '#c92748'); pixel(ctx, x - 2, y - 2, '#ffd3db'); }
        else { pixel(ctx, x, y - 3, '#fff6cf', 1, 7); pixel(ctx, x - 1, y - 2, PALETTE.lumiereChaude, 3, 5); pixel(ctx, x - 2, y, PALETTE.lumiereChaude, 5, 1); pixel(ctx, x, y - 1, '#ffffff', 1, 2); }
      }
      const at = this.boss.attaque;
      if (at && at.nom === 'charge' && at.t < 0.75) {
        ctx.save(); ctx.translate(this.boss.x - camX, this.boss.y - camY); ctx.rotate(at.a);
        ctx.fillStyle = `rgba(255,61,90,${0.25 + 0.25 * Math.sin(at.t * 40)})`; ctx.fillRect(10, -9, 150, 18); ctx.restore();
      }
    },
    dessinerBouclier(ctx, camX, camY) {
      if (!this.boss.bouclier) return;
      const x = this.boss.x - camX, y = this.boss.y - camY;
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * 6.283 + this.temps * 0.8, r = 25 + Math.sin(this.temps * 6 + i) * 1.2;
        pixel(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, i % 5 ? PALETTE.bugCyan : '#ffffff', 2, 2);
      }
    },
    // un croissant de lumière en gros pixels, plus large au troisième coup
    dessinerCoups(ctx, camX, camY) {
      const jx = this.joueur.x - camX, jy = this.joueur.y - 6 - camY;
      for (const c of this.coups) {
        const k = 1 - c.vie / 0.2, tete = -1.35 + Math.min(1, k * 1.9) * 2.7;
        for (let i = 0; i < 26; i++) {
          const f = i / 25, b = tete - f * 1.7;
          if (b < -1.4) break;
          const a = c.a + b * c.sens, l = Math.round((c.fort ? 9 : 6) * Math.sin((1 - f) * 2.6 + 0.35) * (1 - k * 0.6));
          for (let q = 0; q < l; q++) {
            ctx.fillStyle = `rgba(${q > l - 3 ? '255,255,255' : c.fort ? '255,170,70' : '255,215,120'},${(1 - f) * (1 - k * 0.7)})`;
            ctx.fillRect(Math.round(jx + Math.cos(a) * (c.r - l + q)), Math.round(jy + Math.sin(a) * (c.r - l + q)), 2, 2);
          }
        }
      }
      for (const o of this.ondes) {
        const k = 1 - o.vie / o.duree, r = o.r + (o.max - o.r) * Math.sqrt(k);
        ctx.strokeStyle = `rgba(${o.couleur},${1 - k})`; ctx.lineWidth = 3 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(o.x - camX, o.y - camY, r, 0, 6.283); ctx.stroke();
      }
    },
    lumieresCombat(sources) {
      const { ZONES, T } = this.monde, f = this.fragments();
      // chaque région libérée reste éclairée : on voit l'île revenir petit à petit
      for (const [cle, z] of [['histoire', ZONES.village], ['savoir', ZONES.foret], ['oeuvres', ZONES.ruines]]) {
        if (f[cle]) sources.push({ x: z.x * T + 8, y: z.y * T + 8, r: (z.r + 7) * T, couleur: '255,226,160', intensite: 0.85 });
      }
      for (const e of this.ennemis) sources.push({ x: e.x, y: e.y - 6, r: e.m.r * 2.6 + 8, couleur: e.m.couleur, intensite: 0.55 });
      for (const e of this.eclats) sources.push({ x: e.x, y: e.y - 4, r: 13, couleur: e.coeur ? '255,77,109' : '255,209,102', intensite: 0.6 });
      for (const c of this.coups) sources.push({ x: this.joueur.x + Math.cos(c.a) * 18, y: this.joueur.y - 6 + Math.sin(c.a) * 18, r: c.r * 1.9, couleur: '255,215,130', intensite: Math.min(1, c.vie * 6) });
    },

    /* Le halo : je réduis l'image, je la multiplie par elle-même pour ne garder que ce qui brille,
       et je la repose par-dessus en flou. Ça coûte presque rien comparé à un vrai flou. */
    halo(c) {
      if (!this.mini) this.mini = creerCanevas(8, 8);
      const L = Math.ceil(this.vueL / 4), H = Math.ceil(this.vueH / 4), m = this.mini, x = m.getContext('2d');
      if (m.width !== L || m.height !== H) { m.width = L; m.height = H; this.vignette = null; }
      const l = this.affichage.width, h = this.affichage.height;
      x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = true; x.drawImage(this.tampon, 0, 0, L, H);
      x.globalCompositeOperation = 'multiply'; x.drawImage(this.tampon, 0, 0, L, H);
      c.save();
      c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.36;
      c.drawImage(m, 0, 0, l, h);
      c.restore();
      if (!this.vignette) {
        this.vignette = c.createRadialGradient(l / 2, h / 2, Math.min(l, h) * 0.35, l / 2, h / 2, Math.hypot(l, h) * 0.56);
        this.vignette.addColorStop(0, 'rgba(6,4,24,0)'); this.vignette.addColorStop(1, 'rgba(6,4,24,.62)');
      }
      c.fillStyle = this.vignette; c.fillRect(0, 0, l, h);
      // plus on est blessé, plus le bord de l'écran rougit
      if (this.mode === 'jeu' && this.joueur.pv === 1) { c.strokeStyle = `rgba(255,45,85,${0.35 + Math.sin(this.temps * 5) * 0.15})`; c.lineWidth = 14 * this.ratio; c.strokeRect(0, 0, l, h); }
    },

    majCarte() {
      if (this.temps < (this.prochaineCarte || 0) && this.temps > (this.prochaineCarte || 0) - 1) return;
      this.prochaineCarte = this.temps + 0.2;
      const el = this.conteneur.querySelector('#jeuCarte');
      if (!el || el.hidden) return;
      const c = el.getContext('2d'), { T, tuiles, LARGEUR, HAUTEUR, ZONES } = this.monde, f = this.fragments();
      if (!this.fondCarte) this.fondCarte = creerCanevas(LARGEUR, HAUTEUR, k => {
        const tons = ['#10264a', '#c9a86c', '#3d7a4c', '#9a7a50', '#7d859b'];
        for (let i = 0; i < tuiles.length; i++) pixel(k, i % LARGEUR, Math.floor(i / LARGEUR), tons[tuiles[i]]);
      });
      c.globalAlpha = 1;
      c.drawImage(this.fondCarte, 0, 0);
      for (const [cle, z] of [['histoire', ZONES.village], ['savoir', ZONES.foret], ['oeuvres', ZONES.ruines], ['lien', ZONES.arene]]) disque(c, z.x, z.y, 2, f[cle] ? '#ffd166' : '#1a1433');
      for (const e of this.ennemis) pixel(c, e.x / T, e.y / T, '#ff3d9a');
      const o = this.objectifCourant();
      if (o && Math.floor(this.temps * 2.5) % 2) disque(c, o.x / T, o.y / T, 2, '#fff3cf');
      pixel(c, this.joueur.x / T - 1, this.joueur.y / T - 1, '#0b0918', 4, 4); pixel(c, this.joueur.x / T, this.joueur.y / T, '#ffffff', 2, 2);
    }
  });
})();
