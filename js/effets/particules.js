/* Les particules du thème professionnel, calculées par la carte graphique.
   Chaque point connaît 3 places : autour de ma photo, dans le mot Dev.Gninoue, et dans la mer du fond.
   Je lui dis juste où on en est dans la page et c'est le shader qui le déplace, du coup le processeur ne fait presque rien. */
window.creerParticules = function (canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const nombre = innerWidth < 800 ? 5000 : 14000;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);

  const SOMMET = `
    precision highp float;
    attribute vec4 aHasard;
    attribute vec2 aMot;
    uniform vec2 uEcran, uPhoto;
    uniform float uRayon, uTemps, uMot, uMer, uHautMot, uDpr;
    varying float vForce;
    varying float vTeinte;
    void main() {
      // l'anneau incliné autour de la photo
      float angle = aHasard.x * 6.2832 + uTemps * (0.05 + 0.12 * aHasard.y);
      float r = uRayon * (1.12 + pow(aHasard.y, 2.5) * 2.6);
      vec2 anneau = vec2(cos(angle) * r, sin(angle) * r * 0.42);
      anneau = mat2(0.94, 0.34, -0.34, 0.94) * anneau;
      anneau += uPhoto + (aHasard.zw - 0.5) * uRayon * 0.35;
      float devant = 0.35 + 0.65 * step(0.0, sin(angle));

      vec2 mot = aMot + vec2(0.0, uHautMot);
      mot += vec2(sin(uTemps * 1.3 + aHasard.x * 40.0), cos(uTemps * 1.1 + aHasard.z * 40.0)) * 0.9;

      // la mer : une grille vue en perspective, avec deux vagues qui se croisent
      float z = 0.25 + fract(aHasard.y - uTemps * 0.012) * 2.2;
      float x = (aHasard.x - 0.5) * 5.0;
      float vague = sin(x * 3.0 + uTemps * 0.7) * 0.06 + sin(z * 6.0 - uTemps * 0.9 + x) * 0.05;
      vec2 mer = vec2(uEcran.x * 0.5 + x / z * uEcran.x * 0.42, uEcran.y * (0.42 + (0.3 + vague) / z * 0.55));

      // chaque point part à son moment, sinon tout bouge d'un bloc et ça fait mécanique
      float a = smoothstep(aHasard.z * 0.45, aHasard.z * 0.45 + 0.55, uMot);
      float b = smoothstep(aHasard.w * 0.45, aHasard.w * 0.45 + 0.55, uMer);
      vec2 p = mix(anneau, mot, a);
      float vol = sin(a * 3.1416) * uEcran.y * 0.22;
      p += vec2(cos(aHasard.x * 6.2832 + a * 5.0), sin(aHasard.x * 6.2832 + a * 5.0)) * vol;
      p = mix(p, mer, b);

      gl_Position = vec4(p / uEcran * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
      float taille = mix(mix(1.0 + aHasard.w * 1.8, 1.9, a), clamp(1.5 / z, 0.8, 3.2), b);
      gl_PointSize = taille * uDpr;
      vForce = mix(mix(devant * (0.75 - aHasard.y * 0.5), 0.9, a), clamp(1.15 - z * 0.38, 0.12, 0.95), b);
      vTeinte = aHasard.z;
    }`;
  const FRAGMENT = `
    precision mediump float;
    varying float vForce;
    varying float vTeinte;
    void main() {
      float rond = 1.0 - smoothstep(0.25, 0.5, length(gl_PointCoord - 0.5));
      vec3 bleu = mix(vec3(0.23, 0.61, 0.91), vec3(0.72, 0.88, 1.0), vTeinte);
      gl_FragColor = vec4(bleu * vForce * rond, vForce * rond);
    }`;

  function compiler(type, source) {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compiler(gl.VERTEX_SHADER, SOMMET));
  gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const u = {};
  ['uEcran', 'uPhoto', 'uRayon', 'uTemps', 'uMot', 'uMer', 'uHautMot', 'uDpr'].forEach(n => { u[n] = gl.getUniformLocation(prog, n); });

  const tampon = (nom, taille, valeurs) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, valeurs, gl.STATIC_DRAW);
    const place = gl.getAttribLocation(prog, nom);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, taille, gl.FLOAT, false, 0, 0);
    return b;
  };
  tampon('aHasard', 4, Float32Array.from({ length: nombre * 4 }, Math.random));
  const tamponMot = tampon('aMot', 2, new Float32Array(nombre * 2));
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);   // les points s'additionnent, donc là où il y en a beaucoup ça brille

  const etat = { mot: 0, mer: 0, photo: [0, 0], rayon: 150, hautMot: 0 };
  let largeur = 1, hauteur = 1, image = 0;

  /* J'écris le mot dans un canvas caché avec la même police et à la même place que le vrai texte,
     puis je tire des pixels au hasard dedans : ce sont les places des points. */
  function lireMot(signature) {
    const c = document.createElement('canvas');
    c.width = signature.offsetWidth;
    c.height = signature.offsetHeight;
    if (!c.width || !c.height) return;
    const x = c.getContext('2d', { willReadFrequently: true });
    const style = getComputedStyle(signature);
    x.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const m = x.measureText('D');
    signature.querySelectorAll('.pro-lettre').forEach(l => {
      const base = l.offsetTop + (l.offsetHeight - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
      x.fillText(l.textContent, l.offsetLeft, base);
    });
    const pixels = x.getImageData(0, 0, c.width, c.height).data;
    const pleins = [];
    for (let i = 3, n = 0; i < pixels.length; i += 4, n++) if (pixels[i] > 128) pleins.push(n);
    if (!pleins.length) return;
    const places = new Float32Array(nombre * 2);
    for (let i = 0; i < nombre; i++) {
      const n = pleins[Math.floor(Math.random() * pleins.length)];
      places[i * 2] = (n % c.width) + Math.random();
      places[i * 2 + 1] = Math.floor(n / c.width) + Math.random();
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, tamponMot);
    gl.bufferData(gl.ARRAY_BUFFER, places, gl.STATIC_DRAW);
  }

  function dimensionner(signature) {
    largeur = canvas.clientWidth;
    hauteur = canvas.clientHeight;
    canvas.width = largeur * dpr;
    canvas.height = hauteur * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    lireMot(signature);
  }

  function tourner(temps) {
    image = requestAnimationFrame(tourner);
    etat.avant?.();
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.uEcran, largeur, hauteur);
    gl.uniform2f(u.uPhoto, etat.photo[0], etat.photo[1]);
    gl.uniform1f(u.uRayon, etat.rayon);
    gl.uniform1f(u.uTemps, temps / 1000);
    gl.uniform1f(u.uMot, etat.mot);
    gl.uniform1f(u.uMer, etat.mer);
    gl.uniform1f(u.uHautMot, etat.hautMot);
    gl.uniform1f(u.uDpr, dpr);
    gl.drawArrays(gl.POINTS, 0, nombre);
  }
  image = requestAnimationFrame(tourner);

  return {
    etat,
    dimensionner,
    arreter() {
      cancelAnimationFrame(image);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  };
};
