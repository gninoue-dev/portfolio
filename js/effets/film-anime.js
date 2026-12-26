/* Le film du thème personnel : un plan d'anime où on regarde Abidjan depuis un toit.
   Je dessine la ville et le personnage dans un canvas 2D, puis je l'envoie au shader qui fait
   le ciel, les nuages, l'eau, et surtout le passage du manga noir et blanc à la couleur.
   Tout est dessiné par le code, il n'y a aucune image. */
window.creerFilmAnime = function (canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;

  const FRAGMENT = `
    precision highp float;
    uniform vec2 uEcran, uCentre;
    uniform float uTemps, uHeure, uEncre, uCouleur, uTrame;
    uniform sampler2D uPlan, uBruit;
    const float HORIZON = 0.3;

    float hasard(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float bruit(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      // le hasard est déjà dans une texture : une seule lecture au lieu de 4 calculs
      return texture2D(uBruit, (i + f + 0.5) / 256.0).r;
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) { v += a * bruit(p); p = p * 2.03 + 17.1; a *= 0.5; }
      return v;
    }
    // jour, puis coucher du soleil, puis nuit
    vec3 heure(vec3 jour, vec3 soir, vec3 nuit) {
      return uHeure < 0.5 ? mix(jour, soir, smoothstep(0.0, 1.0, uHeure * 2.0)) : mix(soir, nuit, smoothstep(0.0, 1.0, uHeure * 2.0 - 1.0));
    }
    vec2 astre(float asp) { return vec2(asp * 0.36, mix(0.86, 0.22, smoothstep(0.0, 0.85, uHeure))); }

    /* Les nuages d'anime ont des tons bien séparés, pas un dégradé. Donc je calcule la lumière
       normalement et après je la coupe en 3 paliers. */
    vec4 banc(vec2 p, float graine, float hauteur, float grain) {
      if (p.y > hauteur * 1.45 + 0.21) return vec4(0.0);   // trop haut, il n'y a jamais de nuage ici
      float x = p.x + graine + uTemps * 0.006 * grain;
      float relief = hauteur * (0.35 + 1.1 * bruit(vec2(x * 1.7, graine)));
      float f = fbm(vec2(x, p.y * 1.25) * grain);
      float d = relief - p.y + (f - 0.5) * 0.42;
      float bord = smoothstep(0.0, 0.018, d);
      if (bord <= 0.0) return vec4(0.0);
      vec2 versSoleil = normalize(vec2(-0.5, mix(0.9, -0.1, uHeure)));
      float l = (f - fbm(vec2(x, p.y * 1.25) * grain + versSoleil * 0.22)) * 2.2 + 0.5 - d * 0.55;
      vec3 ombre = heure(vec3(0.55, 0.72, 0.93), vec3(0.46, 0.25, 0.53), vec3(0.09, 0.12, 0.29));
      vec3 moyen = heure(vec3(0.82, 0.91, 1.0), vec3(0.94, 0.45, 0.45), vec3(0.15, 0.2, 0.42));
      vec3 clair = heure(vec3(1.0), vec3(1.0, 0.82, 0.55), vec3(0.3, 0.38, 0.66));
      vec3 c = mix(ombre, moyen, smoothstep(0.32, 0.36, l));
      c = mix(c, clair, smoothstep(0.55, 0.6, l));
      return vec4(c, bord);
    }

    vec3 ciel(vec2 p, float asp) {
      float y = clamp((p.y - HORIZON) / (1.0 - HORIZON), 0.0, 1.0);
      vec3 haut = heure(vec3(0.06, 0.33, 0.82), vec3(0.2, 0.14, 0.43), vec3(0.015, 0.025, 0.1));
      vec3 mil = heure(vec3(0.25, 0.63, 0.97), vec3(0.88, 0.32, 0.42), vec3(0.06, 0.1, 0.3));
      vec3 bas = heure(vec3(0.75, 0.93, 1.0), vec3(1.0, 0.74, 0.38), vec3(0.17, 0.2, 0.48));
      vec3 c = mix(mix(bas, mil, smoothstep(0.0, 0.45, y)), haut, smoothstep(0.35, 1.0, y));

      float nuit = smoothstep(0.62, 0.95, uHeure);
      if (nuit > 0.0) {
        vec2 g = p * 70.0, id = floor(g);
        float h = hasard(id);
        float e = step(0.93, h) * (1.0 - smoothstep(0.03, 0.16, length(fract(g) - 0.5)));
        c += e * nuit * (0.55 + 0.45 * sin(uTemps * 2.0 + h * 90.0));
        // la voie lactée
        float bande = exp(-pow((p.y - 0.42 - p.x * 0.28) * 5.0, 2.0));
        c += bande * fbm(p * 5.0) * nuit * vec3(0.24, 0.2, 0.42);
        // une étoile filante toutes les 5 secondes
        float tour = floor(uTemps / 5.0), k = fract(uTemps / 5.0) * 6.0;
        vec2 q = p - vec2(asp * (0.3 + 0.6 * hasard(vec2(tour, 3.0))), 0.95) - vec2(-0.75, -0.35) * k;
        vec2 dir = normalize(vec2(0.75, 0.35));
        float recul = dot(q, dir), travers = abs(dot(q, vec2(-dir.y, dir.x)));
        c += step(0.0, recul) * (1.0 - smoothstep(0.0, 0.32, recul)) * (1.0 - smoothstep(0.0, 0.004, travers)) * nuit * step(k, 1.6);
      }

      float ds = distance(p, astre(asp));
      vec3 or = heure(vec3(1.0, 0.98, 0.86), vec3(1.0, 0.75, 0.4), vec3(0.0));
      c += or * exp(-ds * 5.0) * 0.55 * (1.0 - nuit);
      c = mix(c, heure(vec3(1.0), vec3(1.0, 0.95, 0.75), vec3(1.0)), (1.0 - smoothstep(0.075, 0.08, ds)) * (1.0 - nuit));
      vec2 lune = vec2(asp * 0.3, 0.8);
      float dl = distance(p, lune);
      float croissant = (1.0 - smoothstep(0.052, 0.055, dl)) * smoothstep(0.048, 0.052, distance(p, lune + vec2(0.024, 0.014)));
      c += (croissant * vec3(1.0, 0.96, 0.8) + exp(-dl * 9.0) * vec3(0.2, 0.25, 0.5)) * nuit;

      vec2 n = vec2(p.x, y);
      vec4 pres = banc(n, 11.0, 0.3, 2.3);
      if (pres.a >= 1.0) return pres.rgb;   // caché par le nuage de devant, pas besoin de calculer celui du fond
      vec4 loin = banc(n * vec2(1.0, 1.1), 4.0, 0.5, 3.0);
      c = mix(c, loin.rgb, loin.a * 0.75);
      return mix(c, pres.rgb, pres.a);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uEcran;
      float asp = uEcran.x / uEcran.y;
      vec2 p = vec2(uv.x * asp, uv.y);

      // la tache d'encre qui s'ouvre
      float d = distance(p, vec2(uCentre.x * asp, uCentre.y));
      float bave = uEncre < 1.0 || uCouleur < 1.0 ? fbm(p * 4.0) + 0.25 * bruit(p * 22.0) : 0.0;
      float bord = uEncre * (asp + 1.3) - 0.4 - d + (bave - 0.6) * 0.7;
      if (uEncre < 1.0 && bord < 0.0) { gl_FragColor = vec4(0.0); return; }

      vec3 c;
      if (p.y > HORIZON) c = ciel(p, asp);
      else {
        // l'eau : je relis le ciel à l'envers, en le décalant avec des petites vagues
        float prof = (HORIZON - p.y) / HORIZON;
        float onde = (bruit(vec2(p.x * 7.0, p.y * 90.0 / (0.3 + prof) + uTemps * 0.9)) - 0.5) * (0.02 + prof * 0.07);
        c = ciel(vec2(p.x + onde, min(0.99, HORIZON + (HORIZON - p.y) * 1.5 + abs(onde))), asp);
        c = mix(c, heure(vec3(0.03, 0.42, 0.66), vec3(0.3, 0.13, 0.36), vec3(0.02, 0.04, 0.16)), 0.35 + prof * 0.2);
        float colonne = exp(-abs(p.x - astre(asp).x) * (5.0 - prof * 3.0));
        float eclat = step(0.7, bruit(vec2(p.x * 26.0, p.y * 150.0 + uTemps * 1.6)));
        c += eclat * colonne * heure(vec3(0.7), vec3(0.95, 0.65, 0.35), vec3(0.22, 0.26, 0.45));
      }
      vec4 plan = texture2D(uPlan, uv);
      c = plan.rgb + c * (1.0 - plan.a);

      // version manga : du noir, du papier, et des points de trame entre les deux
      if (uCouleur >= 1.0 && uEncre >= 1.0) { gl_FragColor = vec4(c, 1.0); return; }
      float gris = dot(c, vec3(0.3, 0.55, 0.15));
      vec2 q = mat2(0.707, -0.707, 0.707, 0.707) * gl_FragCoord.xy / uTrame;
      float point = length(fract(q) - 0.5);
      float encre = 1.0 - smoothstep(0.0, 0.12, point - (0.78 - gris) * 0.72);
      encre = max(encre * step(gris, 0.8), 1.0 - smoothstep(0.2, 0.26, gris));
      vec3 manga = mix(vec3(0.95, 0.925, 0.88), vec3(0.055, 0.055, 0.063), encre);

      // la couleur part du soleil et mange le noir et blanc
      float onde2 = uCouleur * (asp + 1.0) - distance(p, astre(asp)) + (bave - 0.6) * 0.5;
      float couleur = uCouleur >= 1.0 ? 1.0 : uCouleur <= 0.0 ? 0.0 : smoothstep(0.0, 0.03, onde2);
      c = mix(manga, c, couleur);
      if (uCouleur > 0.0 && uCouleur < 1.0) c += vec3(1.0, 0.95, 0.7) * (1.0 - smoothstep(0.0, 0.09, abs(onde2 - 0.03))) * 0.8;

      if (uEncre < 1.0) c = mix(vec3(0.055, 0.055, 0.063), c, smoothstep(0.05, 0.075, bord));
      gl_FragColor = vec4(c, 1.0);
    }`;

  function compiler(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compiler(gl.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }'));
  gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const u = {};
  ['uEcran', 'uCentre', 'uTemps', 'uHeure', 'uEncre', 'uCouleur', 'uTrame'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  // la texture de hasard, rangée sur la deuxième place pour ne pas gêner celle du dessin
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 256, 256, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, Uint8Array.from({ length: 65536 }, () => Math.random() * 256));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(gl.getUniformLocation(prog, 'uBruit'), 1);
  gl.uniform1i(gl.getUniformLocation(prog, 'uPlan'), 0);
  gl.activeTexture(gl.TEXTURE0);

  /* ---- Le dessin : la ville, le toit, le personnage ----
     Je dessine toujours sur 900 de haut, la largeur dépend de l'écran. */
  const toile = document.createElement('canvas');
  const pinceau = toile.getContext('2d');
  let x = pinceau;
  const etat = { encre: 0, couleur: 0, heure: 0, zoom: 0, centre: [0.5, 0.5] };
  let W = 1600;

  let graine = 5;
  const alea = () => { graine = (graine * 9301 + 49297) % 233280; return graine / 233280; };
  const immeubles = Array.from({ length: 46 }, (_, i) => ({ x: i / 46, l: 24 + alea() * 34, h: 26 + alea() * 62, loin: alea() < 0.5 }));
  const fenetres = Array.from({ length: 420 }, () => [alea(), alea(), alea()]);
  const petales = Array.from({ length: 46 }, () => ({ x: alea(), y: alea(), t: 5 + alea() * 9, v: 0.03 + alea() * 0.05, r: alea() * 6 }));

  // la même idée que dans le shader : une couleur de jour, une du soir, une de nuit
  function teinte(jour, soir, nuit) {
    const h = etat.heure;
    const [a, b, k] = h < 0.5 ? [jour, soir, h * 2] : [soir, nuit, h * 2 - 1];
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  }
  function forme(points, couleur) {
    x.fillStyle = couleur;
    x.beginPath();
    points.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.closePath();
    x.fill();
  }

  function ville() {
    const SOL = 634;
    const loin = teinte([136, 184, 224], [168, 82, 112], [30, 37, 84]);
    const pres = teinte([74, 126, 184], [96, 46, 98], [15, 20, 54]);
    const ombre = teinte([56, 102, 160], [70, 32, 84], [10, 14, 40]);
    const lampe = Math.max(0, etat.heure * 1.9 - 0.75);

    immeubles.forEach(b => {
      x.fillStyle = b.loin ? loin : pres;
      x.fillRect(b.x * W, SOL - b.h, b.l + 14, b.h);
    });

    // les tours du Plateau, avec la Pyramide au milieu
    const cx = W * 0.2;
    const tour = (dx, l, h, biais = 0) => {
      forme([[cx + dx, SOL], [cx + dx, SOL - h], [cx + dx + l, SOL - h - biais], [cx + dx + l, SOL]], pres);
      forme([[cx + dx + l * 0.62, SOL], [cx + dx + l * 0.62, SOL - h - biais * 0.62], [cx + dx + l, SOL - h - biais], [cx + dx + l, SOL]], ombre);
    };
    tour(-170, 46, 150); tour(-112, 58, 212, 14); tour(-46, 40, 168); tour(92, 52, 238, -18); tour(152, 44, 176); tour(204, 60, 128, 12);
    forme([[cx + 2, SOL], [cx + 46, SOL - 160], [cx + 90, SOL]], pres);
    forme([[cx + 52, SOL], [cx + 46, SOL - 160], [cx + 90, SOL]], ombre);
    x.fillStyle = pres;
    x.fillRect(cx - 84, SOL - 262, 4, 56);
    x.fillRect(cx + 116, SOL - 272, 4, 60);

    if (lampe > 0) {
      x.fillStyle = `rgba(255, 214, 128, ${Math.min(0.95, lampe)})`;
      fenetres.forEach(([a, b, c], i) => {
        if (c > lampe) return;   // elles ne s'allument pas toutes en même temps
        if (i < 230) x.fillRect(cx - 166 + a * 420, SOL - 6 - b * 150, 3.4, 4.6);
        else x.fillRect(a * W, SOL - 4 - b * 34, 3, 3.6);
      });
    }

    // le pont à haubans de Cocody
    const px = W * 0.56, demi = Math.min(300, W * 0.24), haut = 250;
    x.strokeStyle = pres;
    x.lineWidth = 1.6;
    x.beginPath();
    for (let i = 1; i <= 11; i++) [-1, 1].forEach(s => {
      x.moveTo(px, SOL - haut + i * 9);
      x.lineTo(px + s * demi * (i / 11), SOL - 22);
    });
    x.stroke();
    x.fillStyle = ombre;
    x.fillRect(px - demi - 90, SOL - 24, demi * 2 + 180, 7);
    forme([[px - 13, SOL + 8], [px - 3, SOL - haut], [px + 3, SOL - haut], [px + 13, SOL + 8], [px + 5, SOL + 8], [px, SOL - haut + 90], [px - 5, SOL + 8]], ombre);
    x.fillStyle = `rgba(255, 220, 150, ${Math.min(1, lampe)})`;
    for (let i = 0; i <= 18; i++) x.fillRect(px - demi - 80 + i * (demi * 2 + 160) / 18, SOL - 31, 3.5, 5);
    x.fillStyle = loin;
    x.fillRect(0, SOL - 6, W, 5);
  }

  /* La ville a plein de petits traits et c'était elle qui ralentissait tout. Vu qu'elle ne bouge pas,
     je la dessine dans une image à part et je la refais seulement quand la lumière a changé. */
  const decor = document.createElement('canvas');
  const pinceauDecor = decor.getContext('2d');
  let heureDecor = -1;
  function villeEnMemoire(e) {
    if (Math.abs(heureDecor - etat.heure) > 0.02 || decor.width !== toile.width || decor.height !== toile.height) {
      decor.width = toile.width;
      decor.height = toile.height;
      heureDecor = etat.heure;
      x = pinceauDecor;
      x.setTransform(e, 0, 0, e, 0, 0);
      ville();
      x = pinceau;
    }
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.drawImage(decor, 0, 0);
    x.setTransform(e, 0, 0, e, 0, 0);
  }

  // pareil pour les palmiers : je garde le dessin et je le penche un peu pour faire le vent
  const palmiers = [];
  function palmierEnMemoire(n, px, py, h, sens, t, e) {
    const taille = Math.ceil(h * 1.9 * e);
    const p = palmiers[n] ||= { toile: document.createElement('canvas'), heure: -1 };
    if (Math.abs(p.heure - etat.heure) > 0.02 || p.toile.width !== taille) {
      p.toile.width = p.toile.height = taille;
      p.heure = etat.heure;
      x = p.toile.getContext('2d');
      x.setTransform(e, 0, 0, e, 0, 0);
      palmier(h * 0.95, h * 1.6, h, sens, 0);
      x = pinceau;
    }
    x.save();
    x.translate(px, py);
    x.transform(1, 0, Math.sin(t * 1.1 + n * 2) * 0.03, 1, 0, 0);
    x.drawImage(p.toile, -h * 0.95, -h * 1.6, h * 1.9, h * 1.9);
    x.restore();
  }

  function palmier(px, py, h, sens, t) {
    const couleur = teinte([20, 66, 66], [42, 18, 48], [6, 8, 26]);
    const bout = [px + sens * h * 0.2, py - h];
    x.strokeStyle = couleur;
    x.lineCap = 'round';
    x.lineWidth = h * 0.04;
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(px - sens * h * 0.03, py - h * 0.55, bout[0], bout[1]);
    x.stroke();
    x.fillStyle = couleur;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI * (0.02 + i * 0.12) + Math.sin(t * 1.1 + i) * 0.045;
      const l = h * 0.46, fx = bout[0] + Math.cos(a) * l, fy = bout[1] + Math.sin(a) * l * 0.62 + h * 0.13;
      const mx = bout[0] + Math.cos(a) * l * 0.55, my = bout[1] + Math.sin(a) * l * 0.8 - h * 0.05;
      x.beginPath();
      x.moveTo(bout[0], bout[1]);
      x.quadraticCurveTo(mx, my, fx, fy);
      // les dents de la palme
      for (let k = 8; k >= 0; k--) {
        const f = k / 8, g = 1 - f;
        const bx = g * g * bout[0] + 2 * g * f * mx + f * f * fx, by = g * g * bout[1] + 2 * g * f * my + f * f * fy;
        x.lineTo(bx + 2, by + h * 0.075 * Math.sin(f * Math.PI) + 5);
        x.lineTo(bx - 3, by + 2);
      }
      x.fill();
    }
  }

  function toit(gauche) {
    const dessus = teinte([226, 214, 196], [150, 78, 92], [34, 38, 78]);
    const face = teinte([150, 142, 146], [82, 40, 74], [16, 19, 48]);
    const trait = teinte([40, 40, 58], [36, 14, 42], [5, 6, 20]);
    x.fillStyle = face;
    x.fillRect(gauche, 806, W, 200);
    x.fillStyle = dessus;
    x.fillRect(gauche - 14, 790, W, 20);
    x.fillStyle = trait;
    x.fillRect(gauche - 14, 787, W, 4);
    x.fillRect(gauche - 14, 810, W, 3);
    for (let i = 0; i < 7; i++) x.fillRect(gauche + 40 + i * 150, 834 + (i % 2) * 28, 52, 3);
    // le réservoir d'eau et l'antenne
    const rx = Math.max(gauche + 300, W - 210);
    x.fillStyle = face;
    x.fillRect(rx + 10, 700, 8, 90); x.fillRect(rx + 112, 700, 8, 90);
    x.fillStyle = teinte([44, 84, 148], [74, 32, 84], [12, 16, 48]);
    x.beginPath(); x.roundRect(rx - 6, 590, 142, 116, 16); x.fill();
    x.fillStyle = trait;
    x.fillRect(rx - 6, 626, 142, 3); x.fillRect(rx - 6, 662, 142, 3);
    x.fillRect(rx + 164, 520, 5, 270); x.fillRect(rx + 136, 545, 62, 4); x.fillRect(rx + 144, 570, 46, 4);
  }

  /* Le personnage est vu de dos, il regarde la ville. L'écharpe et la veste suivent un sinus
     qui grandit vers le bout, c'est ça qui donne l'impression de vent. */
  function personnage(px, py, taille, t) {
    x.save();
    x.translate(px, py);
    x.scale(taille / 340, taille / 340);
    x.lineJoin = 'round';
    x.lineCap = 'round';
    const encre = teinte([24, 24, 38], [32, 12, 38], [4, 5, 18]);
    const veste = teinte([246, 246, 250], [226, 150, 138], [78, 88, 146]);
    const vesteOmbre = teinte([176, 190, 220], [134, 70, 104], [38, 44, 92]);
    const jean = teinte([44, 58, 104], [54, 28, 66], [16, 20, 50]);
    const jeanOmbre = teinte([28, 38, 76], [36, 16, 48], [9, 11, 32]);
    const peau = teinte([122, 74, 48], [128, 62, 44], [56, 38, 52]);
    const peauOmbre = teinte([84, 48, 34], [80, 34, 38], [32, 22, 38]);
    const rouge = teinte([255, 45, 85], [255, 52, 74], [196, 32, 82]);
    const rougeOmbre = teinte([188, 18, 58], [172, 20, 66], [112, 14, 62]);
    const lumiere = teinte([255, 255, 255], [255, 206, 128], [120, 150, 255]);
    const souffle = Math.sin(t * 1.6) * 1.6;
    const tracer = (couleur, dessin, contour = 5) => {
      x.beginPath(); dessin(); x.closePath();
      if (contour) { x.lineWidth = contour; x.strokeStyle = encre; x.stroke(); }
      x.fillStyle = couleur; x.fill();
    };

    // l'écharpe derrière, qui part vers la droite avec le vent
    const pan = (y0, longueur, epaisseur, phase, couleur) => {
      const haut = [], bas = [];
      for (let i = 0; i <= 18; i++) {
        const f = i / 18;
        const ox = 8 + f * longueur, oy = y0 + f * 26 + Math.sin(t * 4.2 - f * 6.5 + phase) * 26 * f + Math.sin(t * 2.3 - f * 3) * 12 * f;
        const e = epaisseur * (0.6 + f * 0.6);
        haut.push([ox, oy - e / 2]); bas.unshift([ox - 4, oy + e / 2]);
      }
      tracer(couleur, () => [...haut, ...bas].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))));
    };
    pan(-262, 215, 25, 1.4, rougeOmbre);
    pan(-268, 250, 27, 0, rouge);

    // les jambes et les baskets
    tracer(jean, () => { x.moveTo(-37, -152); x.lineTo(-45, -14); x.lineTo(-11, -14); x.lineTo(0, -122); x.lineTo(14, -14); x.lineTo(48, -14); x.lineTo(38, -152); });
    tracer(jeanOmbre, () => { x.moveTo(-4, -150); x.lineTo(-20, -16); x.lineTo(-12, -16); x.lineTo(0, -120); }, 0);
    tracer(jeanOmbre, () => { x.moveTo(28, -150); x.lineTo(36, -16); x.lineTo(47, -16); x.lineTo(37, -150); }, 0);
    [-29, 32].forEach(c => {
      tracer(teinte([250, 250, 250], [240, 190, 170], [120, 130, 180]), () => x.roundRect(c - 21, -17, 42, 17, 6));
      x.fillStyle = rouge; x.fillRect(c - 17, -7, 34, 4);
    });

    // les bras, puis la veste avec le bas qui flotte
    const vent = Math.sin(t * 3.4) * 5;
    tracer(vesteOmbre, () => { x.moveTo(44, -246); x.quadraticCurveTo(76, -206, 66, -146); x.lineTo(44, -144); x.lineTo(40, -210); });
    tracer(veste, () => { x.moveTo(-44, -246); x.quadraticCurveTo(-74, -206, -70, -138); x.lineTo(-48, -134); x.lineTo(-38, -210); });
    tracer(peau, () => x.arc(-60, -128, 10, 0, 7));
    tracer(veste, () => {
      x.moveTo(-20, -266 + souffle); x.quadraticCurveTo(-52, -260 + souffle, -52, -234);
      x.lineTo(-46, -140); x.quadraticCurveTo(-6, -126, 30, -138);
      x.quadraticCurveTo(54 + vent, -134 + vent, 64 + vent * 2, -146 + vent); x.lineTo(52, -234);
      x.quadraticCurveTo(52, -260 + souffle, 20, -266 + souffle);
    });
    tracer(vesteOmbre, () => { x.moveTo(20, -262); x.quadraticCurveTo(30, -200, 24, -138); x.quadraticCurveTo(54 + vent, -134 + vent, 62 + vent * 2, -146 + vent); x.lineTo(51, -234); x.quadraticCurveTo(50, -258, 20, -264); }, 0);
    // mon logo dans le dos
    x.fillStyle = rouge;
    x.font = '700 27px "Share Tech Mono", monospace';
    x.textAlign = 'center';
    x.fillText('</>', -8, -186 + souffle * 0.5);

    // le cou, la tête, et les cheveux courts dégradés sur les côtés
    tracer(peauOmbre, () => x.rect(-12, -284, 24, 22));
    tracer(peau, () => x.ellipse(0, -306 + souffle * 0.4, 27, 31, 0, 0, 7));
    tracer(peauOmbre, () => x.ellipse(-28, -301, 5, 8, 0, 0, 7), 3);
    tracer(peau, () => x.ellipse(28, -301, 5, 8, 0, 0, 7), 3);
    x.fillStyle = encre;
    x.beginPath();
    x.moveTo(-27, -296);
    x.lineTo(-30, -326);
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1 - i / 12);
      const r = i % 2 ? 37 : 32;
      x.lineTo(Math.cos(a) * r * 0.94, -324 - Math.sin(a) * r * 0.82 + souffle * 0.4);
    }
    x.lineTo(27, -296);
    x.quadraticCurveTo(0, -276, -27, -296);
    x.fill();

    // l'écharpe autour du cou
    tracer(rouge, () => { x.moveTo(-31, -274); x.quadraticCurveTo(0, -290, 31, -274); x.quadraticCurveTo(38, -256, 25, -250); x.quadraticCurveTo(0, -240, -26, -250); x.quadraticCurveTo(-38, -258, -31, -274); });
    x.strokeStyle = rougeOmbre; x.lineWidth = 4;
    x.beginPath(); x.moveTo(-24, -260); x.quadraticCurveTo(0, -250, 26, -264); x.stroke();

    // la lumière du soleil sur le bord gauche, c'est le détail qui fait vraiment anime
    x.strokeStyle = lumiere;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(-49, -244); x.quadraticCurveTo(-68, -206, -67, -146);
    x.moveTo(-31, -322); x.quadraticCurveTo(-30, -350, -6, -355);
    x.moveTo(-36, -146); x.lineTo(-42, -22);
    x.stroke();
    x.restore();
  }

  function dessinerPlan(t) {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, toile.width, toile.height);
    const e = toile.height / 900;
    x.setTransform(e, 0, 0, e, 0, 0);
    W = toile.width / e;
    const etroit = W < 1000;
    const px = etroit ? W * 0.5 : W * 0.7;

    villeEnMemoire(e);
    // le premier plan bouge plus vite que la ville, comme si la caméra s'approchait
    const z = 1 + etat.zoom * 0.22;
    x.translate(px, 830);
    x.scale(z, z);
    x.translate(-px, -830 + (1 - etat.zoom) * 24);
    if (!etroit) palmierEnMemoire(0, W * 0.05, 980, 520, 1, t, e);
    palmierEnMemoire(1, px + (etroit ? 190 : 330), 900, 400, 1, t, e);
    toit(px - (etroit ? 230 : 250));
    personnage(px, 790, 380, t);
    x.setTransform(e, 0, 0, e, 0, 0);

    // des pétales de flamboyant dans le vent
    petales.forEach((f, i) => {
      const a = (f.x + t * f.v) % 1.1, b = (f.y + t * f.v * 0.5 + Math.sin(t + i) * 0.012) % 1.05;
      x.save();
      x.translate((a - 0.05) * W, b * 900);
      x.rotate(f.r + t * (1 + f.v * 20));
      x.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i)));
      x.fillStyle = i % 3 ? teinte([255, 84, 60], [255, 150, 84], [196, 70, 120]) : teinte([255, 150, 70], [255, 214, 120], [150, 90, 190]);
      x.beginPath(); x.ellipse(0, 0, f.t, f.t * 0.55, 0, 0, 7); x.fill();
      x.restore();
    });
  }

  let qualite = 1, pret = false;
  function dimensionner() {
    // un peu en dessous de la taille de l'écran : ça ne se voit pas et ça va beaucoup plus vite
    // (je compare avec les vrais pixels, sinon c'était flou quand le navigateur est dézoomé)
    const echelle = Math.min(devicePixelRatio || 1, 1.25, 1280 / canvas.clientWidth) * qualite;
    canvas.width = Math.max(2, Math.round(canvas.clientWidth * echelle));
    canvas.height = Math.max(2, Math.round(canvas.clientHeight * echelle));
    toile.width = canvas.width;
    toile.height = canvas.height;
    gl.viewport(0, 0, canvas.width, canvas.height);
    pret = false;
    etat.trame = Math.max(5, 6 * echelle);   // en dessous de 5 pixels les points deviennent de la bouillie
  }

  let image = 0, avant = 0, retard = 0, numero = 0;
  function tourner(temps) {
    image = requestAnimationFrame(tourner);
    if (etat.encre <= 0) { gl.clear(gl.COLOR_BUFFER_BIT); return; }
    // si l'appareil n'arrive pas à suivre (plus de 22 ms par image pendant un moment), je baisse un peu la qualité
    retard += (Math.min(60, temps - avant) - retard) * 0.04;
    avant = temps;
    if (retard > 22 && qualite > 0.5) { qualite *= 0.85; retard = 12; dimensionner(); }
    const t = temps / 1000;
    // une image sur deux, comme les vrais animes « animés en 2 ». L'eau et le ciel restent à pleine vitesse
    if (++numero % 2 || !pret) {
      dessinerPlan(t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, toile);
      pret = true;
    }
    gl.uniform2f(u.uEcran, canvas.width, canvas.height);
    gl.uniform2f(u.uCentre, etat.centre[0], etat.centre[1]);
    gl.uniform1f(u.uTemps, t % 1000);
    gl.uniform1f(u.uHeure, etat.heure);
    gl.uniform1f(u.uEncre, etat.encre);
    gl.uniform1f(u.uCouleur, etat.couleur);
    gl.uniform1f(u.uTrame, etat.trame);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dimensionner();
  return {
    etat,
    dimensionner,
    // quand on ne voit pas le film j'arrête tout, ça ne sert à rien de le calculer
    marche(oui) {
      cancelAnimationFrame(image);
      avant = performance.now();
      image = oui ? requestAnimationFrame(tourner) : 0;
    },
    arreter() {
      cancelAnimationFrame(image);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
};
