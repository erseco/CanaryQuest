import * as T from 'three';
import { perfiles, seccion, MAR, HOTEL, MACETA } from './litoral';
import { completarCosta, type Obras } from './costa';
export { MAR } from './litoral';
import { tallerDePiezas } from '../piezas';
const { sin, cos, PI, hypot, min, max, floor } = Math;
const { lerp, smoothstep: suave, clamp } = T.MathUtils;
function orilla(t: number) {
  const [x, z] = seccion(t);
  const a = 0.742 * sin(6.165 * t) + 0.252 * sin(21.671 * t) + 0.167 * cos(33.718 * t);
  return [x + a * 0.737, MAR + 0.194, z - a * 0.676];
}

function carretera(t: number) {
  return 0.817 - 0.385 * suave(t, 7.27, 10.712) + 0.057 * sin(t * 2.675);
}
function laderas(o: Obras) {
  const { escena, azar } = o.t;
  const vertices: number[] = [],
    colores: number[] = [],
    triangulos: number[] = [];
  const tinta = new T.Color();
  function cara(p: number[], q: number[], r: number[], s: number[], color: string, tono = 1) {
    const i = vertices.length / 3;
    vertices.push(...p, ...q, ...r, ...s);
    tinta.set(color).multiplyScalar(tono);
    for (let k = 0; k < 4; k++) colores.push(tinta.r, tinta.g, tinta.b);
    triangulos.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const huertas = [
    '#557332',
    '#887438',
    '#7d9d3d',
    '#436b42',
    '#94874d',
    '#6d9044',
    '#a39066',
    '#594937',
    '#659247',
    '#797b46',
    '#577339',
  ];
  const riscos = ['#304a3c', '#364b40', '#52523e', '#556337', '#5d493f', '#526542', '#44403e', '#436043'];
  const campos = ['#70603f', '#746c47', '#779544', '#786b4c', '#91895a', '#574933', '#67863f'];
  const escala = (t: number, u: number) => {
    const [x, z, l, h] = seccion(t);
    const caida = u > 1,
      subida = max(0, u - 1);
    const y = MAR + 1.077 + min(1, u) * l * 0.151;
    const d = min(u, 1) * l + subida * 16.873;
    const grieta = sin(t * 3.685) + 0.673 * cos(t * 5.746) + 0.384 * sin(t * 16.76);
    const poco = caida ? suave(subida, 0, 0.49) : 0;
    const f = d + grieta * poco * 3.961;
    const alto = suave(subida + grieta * 0.067, 0, 1.141);
    const cresta = (h - 1.071 - l * 0.151 + 1.462 * grieta + 0.683 * sin(t * 27.523)) * alto;
    const p = poco * suave(t, 1.117, 4.416) * (1 - suave(t, 12.137, 16.245));
    const extremo = suave(t, 10.761, 15.389) * max(0, subida) * 12.564;
    return [x - f * 0.737, y + cresta * p - extremo, z + f * 0.676];
  };
  const corte = perfiles.length - 1;
  for (let i = 0; i < corte * 6; i++) {
    const t = i / 6,
      r = (i + 1) / 6;
    const a = orilla(t),
      b = orilla(r);
    const pie = (v: number[]) => [v[0] + 0.636, MAR - 0.172, v[2] - 0.583];
    cara(a, b, pie(b), pie(a), '#272f36');
    cara(a, b, escala(r, 0), escala(t, 0), '#3a3536', 0.672 + 0.876 * azar());
    for (let j = 0; j < 7; j++) {
      const u = j / 7,
        v = (j + 1) / 7;
      cara(
        escala(t, u),
        escala(r, u),
        escala(r, v),
        escala(t, v),
        campos[floor(azar() * campos.length)],
        0.77 + azar() * 0.193,
      );
    }
    for (let j = 0; j < 8; j++) {
      const u = 1 + j * 0.177,
        v = u + 0.177;
      const k = sin(i * 0.621 + j * 0.436) * 0.239 + 0.81;
      cara(
        escala(t, u),
        escala(r, u),
        escala(r, v),
        escala(t, v),
        riscos[floor(azar() * riscos.length)],
        k + 0.354 * azar(),
      );
    }
  }
  const parcela = (t: number, u: number, subir: number) => {
    const p = escala(t, u);
    p[1] += subir;
    return p;
  };
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 32; i++) {
      const a = 3.538 + 0.293 * i + (j % 3) * 0.06 + azar() * 0.038;
      const b = a + 0.162 + 0.081 * azar(),
        u = 0.082 + j * 0.078,
        v = u + 0.061 + azar() * 0.014;
      const invernadero = azar() < 0.184;
      const lado = azar() > 0.5 ? 0.034 : 0.162;
      const campo = invernadero ? '#e4e6d7' : huertas[floor(azar() * huertas.length)];
      const h = invernadero ? 0.171 : 0.079;
      if (!invernadero && j < 7 && azar() < 0.387) {
        // Una hilera de árboles baja entre dos fincas.
        for (let k = 0; k < 4; k++) {
          const [px, py, pz] = parcela(lerp(a, b, (k + 0.5) / 4), v, 0.209);
          const r = 0.21 + azar() * 0.125;
          o.t.pieza(o.t.formas.esfera, k % 3 ? '#3f7039' : '#507f35', px, py, pz, r, r + 0.16, r, 0.21, i, 0.14);
        }
      }
      cara(parcela(a, u, h), parcela(b, u, h), parcela(b, v, h), parcela(a, v, h), campo, 0.904 + azar() * 0.158);
      if (a > 5.47 && a < 10.76 && j < 6 && (invernadero || (i + j) % 3 !== 0)) {
        const color = invernadero ? '#fff5e0' : j % 3 ? '#7c9a43' : '#4c743b';
        for (let k = 1; k <= 5; k++) {
          const r = lerp(u, v, k / 6),
            s = r + 0.0047;
          cara(
            parcela(a, r, h + 0.013),
            parcela(b, r, h + 0.013),
            parcela(b, s, h + 0.013),
            parcela(a, s, h + 0.013),
            color,
          );
        }
      }
      if (lado > 0.07)
        cara(
          parcela(a, u, h + 0.031),
          parcela(b, u, h + 0.031),
          parcela(b, u + 0.014, h + 0.031),
          parcela(a, u + 0.014, h + 0.031),
          invernadero ? '#f9fbfc' : '#463d2f',
        );
    }
  // Carretera al pie del risco y dos enlaces hasta Las Puntas.
  const camino = carretera;
  const secundaria = (t: number) =>
    0.025 + 0.032 * suave(t, 9.174, 12.862) + 0.048 * suave(t, 4.981, 6.138) * (1 - suave(t, 8.448, 9.019));
  for (let i = 20; i < 86; i++) {
    const a = i / 6,
      b = a + 0.166667;
    for (const lado of [-1, 1]) {
      const f = lado < 0 ? -0.013 : 0.013;
      cara(
        parcela(a, camino(a), 0.218),
        parcela(b, camino(b), 0.218),
        parcela(b, camino(b) + f, 0.218),
        parcela(a, camino(a) + f, 0.218),
        '#8c8d89',
      );
    }
    const u = secundaria(a),
      v = secundaria(b);
    cara(
      parcela(a, u, 0.185),
      parcela(b, v, 0.185),
      parcela(b, v + 0.016, 0.185),
      parcela(a, u + 0.016, 0.185),
      '#cbbaa5',
    );
    if (a > 5.34 && a < 8.39 && Math.abs(a - 7.5) > 0.115) {
      const tono = i % 2 ? '#473c37' : '#584943';
      const A = parcela(a, u - 0.003, 0.223),
        B = parcela(b, v - 0.003, 0.223);
      cara(A, B, parcela(b, v - 0.003, -0.012), parcela(a, u - 0.003, -0.012), tono);
      cara(A, B, parcela(b, v - 0.01, 0.223), parcela(a, u - 0.01, 0.223), tono);
    }
  }
  for (const a of [7.483, 8.886, 9.783]) {
    const b = a + 0.057;
    cara(
      parcela(a, secundaria(a), 0.173),
      parcela(b, secundaria(b), 0.173),
      parcela(b, camino(a), 0.179),
      parcela(a, camino(a), 0.179),
      '#c4b393',
    );
  }
  const luces: number[] = [];
  const paredes = ['#fff8e6', '#e8d9bf', '#ecb887', '#edeadd', '#d6e0d9'];
  for (let i = 0; i < 193; i++) {
    const fila = i < 64 ? 6.662 + azar() * 3.84 : 8.427 + azar() * 1.97;
    const d = i < 64 ? 0.492 + azar() * 0.336 : 0.066 + azar() * 0.201;
    if (Math.abs(camino(fila) - d) < 0.026) continue;
    const [x, y, z] = escala(fila, d);
    const cerca = d < 0.32;
    const w = azar() * 0.411 + 0.327,
      f = azar() * 0.318 + 0.281,
      h = 0.227 + 0.412 * azar();
    if (cerca && d < secundaria(fila) + 0.018) continue;
    const color = paredes[i % paredes.length];
    if (i % 3 !== 0) luces.push(x - w * 0.35, y + h * 0.716, z + f + 0.085);
    const a = [x - w, y + h, z],
      b = [x, y + h, z],
      c = [x, y + h, z + f],
      e = [x - w, y + h, z + f];
    cara(a, b, c, e, i % 3 ? '#eddfc7' : '#aa4933');
    cara(e, a, [x - w, y - 0.251, z], [x - w, y - 0.251, z + f], color, 0.827);
    cara(a, b, [x, y - 0.251, z], [x - w, y - 0.251, z], color, 0.862);
    cara(b, c, [x, y - 0.251, z + f], [x, y - 0.251, z], color);
    cara(c, e, [x - w, y - 0.251, z + f], [x, y - 0.251, z + f], color);
    if (cerca) {
      // Persianas y huecos azules en los frentes hacia el puerto.
      const k = z + f + 0.006;
      for (let j = 0; j < 2; j++) {
        const a = x - w * (0.184 + 0.413 * j),
          b = a - 0.219 * w;
        const u = y + h * 0.753,
          v = y + h * (j ? 0.397 : 0.151);
        cara([a, u, k], [b, u, k], [b, v, k], [a, v, k], j ? '#31535a' : '#476a79');
        const q = z + f * (0.311 + 0.441 * j);
        cara(
          [x + 0.005, u, q],
          [x + 0.005, u, q - 0.227 * f],
          [x + 0.005, v, q - 0.227 * f],
          [x + 0.005, v, q],
          '#484b4a',
        );
      }
      if (i % 3 === 0) {
        const a = [x - w * 0.5, y + h + 0.157, z - 0.027],
          b = [x - w * 0.5, y + h + 0.157, z + f + 0.028];
        for (const lado of [-1, 1]) {
          const u = x - w * 0.5 + lado * (w * 0.5 + 0.031);
          cara(a, b, [u, y + h, z + f + 0.028], [u, y + h, z - 0.027], '#b14b32');
        }
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.setIndex(triangulos);
  g.computeVertexNormals();
  const camposAltos = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 1, flatShading: true }),
  );
  camposAltos.name = 'Fincas y escarpes de El Golfo';
  escena.add(camposAltos);
  const alumbrado = new T.BufferGeometry();
  alumbrado.setAttribute('position', new T.Float32BufferAttribute(luces, 3));
  const lamparas = new T.Points(
    alumbrado,
    new T.PointsMaterial({
      color: '#ffda80',
      size: 0.387,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    }),
  );
  escena.add(lamparas);
  const coches: T.Mesh[] = [];
  for (const tono of ['#fff8df', '#ed8434', '#c4d2e7']) {
    const coche = new T.Mesh(
      new T.BoxGeometry(0.357, 0.146, 0.137),
      new T.MeshStandardMaterial({ color: tono, roughness: 0.7 }),
    );
    escena.add(coche);
    coches.push(coche);
  }
  return (tiempo: number, noche: number) => {
    lamparas.material.opacity = suave(noche, 0.23, 0.862);
    lamparas.visible = lamparas.material.opacity > 0;
    for (let i = 0; i < coches.length; i++) {
      const t = 8.939 + 4.141 * sin(i * 2.12 + tiempo * 0.046);
      const u = camino(t) + (cos(i * 2.12 + tiempo * 0.046) > 0 ? 0.006 : -0.006);
      const [x, y, z] = parcela(t, u, 0.321),
        [a, , b] = parcela(t + 0.019, camino(t + 0.019), 0.31);
      const m = coches[i];
      m.position.set(x, y, z);
      m.rotation.y = -Math.atan2(b - z, a - x);
    }
  };
}

function puntagrande(o: Obras) {
  const ventanas = tallerDePiezas();
  const { t, bloque } = o;
  const { x, z } = HOTEL,
    y = MAR + 1.481;
  const { esfera } = t.formas;
  // Portal azul, ventanas con dintel blanco, petos de los hastiales.
  for (let i = 0; i < 43; i++) {
    const u = i / 43;
    t.pieza(
      esfera,
      i % 3 ? '#443c41' : '#322f34',
      x + sin(i * 1.382) * 1.489 - 0.515 * u,
      MAR + 0.19,
      z - 2.067 + u * 7.242,
      0.837 + t.azar() * 0.727,
      0.536 + t.azar() * 0.423,
      0.953 + t.azar() * 0.886,
      0.136,
      i,
      0.198,
    );
  }
  bloque('#675d58', x, MAR + 0.721, z - 0.474, 3.126, 1.552, 4.011);
  bloque('#564b47', x, y + 0.521, z, 2.139, 1.313, 2.656);
  bloque('#594c4a', x, y + 1.526, z, 1.967, 0.978, 2.437);
  bloque('#3b3232', x, y + 1.989, z, 1.886, 0.086, 2.397);
  for (const a of [-1, 1]) {
    bloque('#655654', x + a * 0.959, y + 2.036, z, 0.112, 0.166, 2.367);
    for (const b of [-1, 1]) bloque('#655654', x + a * 0.917, y + 2.12, z + b * 1.117, 0.19, 0.276, 0.239);
    for (let i = -2; i <= 2; i++) {
      bloque('#fff4d8', x + a * 1.007, y + 1.506, z + i * 0.451, 0.064, 0.54, 0.343);
      ventanas.pieza('#223d48', x + a * 1.046, y + 1.479, z + i * 0.451, 0.062, 0.374, 0.207);
      t.pieza(esfera, '#e1bf73', x + a * 1.078, y + 0.619, z + i * 0.494, 0.084, 0.145, 0.145);
    }
    bloque('#fff7e2', x + a * 0.463, y + 1.53, z + 1.243, 0.432, 0.509, 0.063);
    ventanas.pieza('#2b4654', x + a * 0.463, y + 1.504, z + 1.293, 0.286, 0.323, 0.063);
    bloque('#51433b', x + a * 0.902, y + 1.063, z + 1.285, 0.323, 2.313, 0.215);
  }
  // Las ventanas son pequeñas desde el pretil y ocupan todo el
  // primer plano al asomarse con el zoom del comedor.
  ventanas.reunir(o.t.escena, false);
  ventanas.bola.dispose();
  ventanas.cubo.dispose();
  const vidrio = o.t.escena.children.at(-1) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  vidrio.name = 'Ventanas de Puntagrande';
  vidrio.material.emissive.set('#ffbf56');
  vidrio.material.emissiveIntensity = 0;
  bloque('#f8dfc7', x, y + 0.482, z + 1.354, 0.878, 1.016, 0.138);
  bloque('#22637d', x, y + 0.45, z + 1.441, 0.719, 0.917, 0.056);
  bloque('#b49162', x, y - 0.559, z + 3.517, 2.228, 0.203, 4.253);
  bloque('#62544d', x, y - 0.757, z + 3.507, 2.31, 0.412, 4.369);
  completarCosta(o);
  return (noche: number) => {
    vidrio.material.emissiveIntensity = suave(noche, 0.278, 0.837) * 2.281;
  };
}

/** Hacer que la lámina local se pierda en el mar del horizonte,
 * también al girar la cámara desde los extremos del camino. */
function bruma(m: T.MeshStandardMaterial) {
  m.transparent = true;
  m.forceSinglePass = true;
  m.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      ['diffuseColor.a *= 1. - smoothstep(64., 111., length(vViewPosition));', '#include <opaque_fragment>'].join('\n'),
    );
  };
  m.customProgramCacheKey = () => 'pena-mar';
  return m;
}
function oleaje(o: Obras) {
  const { t } = o;
  const { azar, escena } = t;
  const { esfera } = t.formas;
  const agua = new T.PlaneGeometry(361, 326, 52, 48);
  agua.rotateX(-PI * 0.5);
  agua.translate(0, MAR, -61.34);
  const a = agua.attributes.position;
  const rgb = new T.Float32BufferAttribute(new Float32Array(a.count * 3), 3);
  const c = new T.Color(),
    profundo = new T.Color('#115b97'),
    azul = new T.Color('#378db2');
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i);
    const f = clamp(
      0.19 +
        0.111 * cos(z * 0.667 + x * 0.56) +
        0.142 * sin(z * 1.634 - x * 0.439) +
        0.645 * suave(hypot(x, z), 54, 131),
      0,
      1,
    );
    c.copy(profundo).lerp(azul, f);
    rgb.setXYZ(i, c.r, c.g, c.b);
  }
  agua.setAttribute('color', rgb);
  const fondo = new T.Mesh(
    agua,
    bruma(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.864, fog: false })),
  );
  fondo.renderOrder = -2;
  fondo.name = 'Atlántico desde el risco';
  escena.add(fondo);
  const puntos: number[] = [],
    tintes: number[] = [],
    caras: number[] = [];
  const raya = (x: number, z: number, r: number, d: number, giro: number, color: string) => {
    const i = puntos.length / 3,
      h = azar() * 0.046;
    const alto = MAR + 0.087 + h;
    c.set(color);
    if (d < 0.106) {
      const ax = r * cos(giro),
        az = r * sin(giro),
        bx = -d * sin(giro),
        bz = d * cos(giro);
      for (const [u, v] of [
        [ax, az],
        [-bx, -bz],
        [-ax, -az],
        [bx, bz],
      ]) {
        puntos.push(x + u, alto, z + v);
        tintes.push(c.r, c.g, c.b, 0.681);
      }
      caras.push(i, i + 1, i + 2, i, i + 2, i + 3);
      return;
    }
    // El agua pierde color hacia los bordes de cada cresta. Un
    // abanico muy bajo evita cortes duros al cruzarse dos olas.
    const cerca = color === '#efffff' || color === '#e0fffc';
    const ancho = cerca ? r * 1.081 : r * 1.637;
    const fondo = cerca ? d * 1.177 : d * 2.479;
    puntos.push(x, alto + 0.012, z);
    tintes.push(c.r, c.g, c.b, cerca ? 0.973 : 0.829);
    for (let n = 0; n < 8; n++) {
      const a = PI * 0.25 * n;
      const u = ancho * cos(a),
        v = fondo * (sin(a) + 0.246 * cos(2 * a));
      puntos.push(x + u * cos(giro) - v * sin(giro), alto, z + u * sin(giro) + v * cos(giro));
      tintes.push(c.r, c.g, c.b, 0);
      caras.push(i, i + 1 + ((n + 1) % 8), i + 1 + n);
    }
  };
  for (let k = 0; k < 1577; k++) {
    const x = azar() * 192 - 95,
      z = -14 - azar() * 123;
    raya(
      x,
      z,
      0.296 + 1.629 * azar(),
      0.021 + 0.072 * azar(),
      -0.084 + 0.142 * azar(),
      k % 7 === 0 ? '#99c9dc' : '#438ab1',
    );
  }
  for (let i = 0; i < 612; i++) {
    const u = (i * (perfiles.length - 1)) / 612;
    const [x, , z] = orilla(u);
    const f = 0.356 + 0.919 * azar();
    const [a, , b] = orilla(u + 0.023);
    const giro = Math.atan2(b - z, a - x);
    raya(x + 0.71 * f, z - 0.68 * f, 0.751 + 0.873 * azar(), 0.396 + 0.262 * azar(), giro, '#42b0b3');
    raya(x + 0.64 * f, z - 0.61 * f, 0.454 + 0.673 * azar(), 0.151 + 0.206 * azar(), giro, '#e0fffc');
    if (i % 4 === 0) raya(x + f * 1.623, z - f * 1.524, 0.862, 0.092, giro, '#a4e0ea');
    if (i % 3 === 0)
      t.pieza(
        esfera,
        i % 2 ? '#45343b' : '#343239',
        x + 0.371,
        MAR - 0.158,
        z - 0.321,
        0.743,
        0.485,
        0.627,
        0.247,
        i,
        0.279,
      );
  }
  function espuma(x: number, z: number, w: number, d: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.3999,
        r = 0.849 + 0.303 * azar();
      const p = x + r * cos(a) * w,
        q = z + r * sin(a) * d;
      raya(p, q, 0.731 + azar() * 0.684, 0.19 + azar() * 0.394, a + PI * 0.5, i % 2 ? '#67c7c7' : '#4a9eb0');
      raya(p, q, 0.477 + azar() * 0.713, 0.19 + azar() * 0.193, a + PI * 0.5, '#efffff');
    }
  }
  espuma(HOTEL.x, HOTEL.z + 0.811, 2.664, 4.387, 84);
  espuma(MACETA.x + 0.337, MACETA.z - 0.397, 3.747, 4.131, 98);
  for (const [x, z, r, h] of [
    [67.334, -33.936, 3.145, 4.116],
    [61.472, -40.658, 1.781, 2.515],
  ]) {
    espuma(x, z, r * 1.311, r * 1.483, 57);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.399,
        u = 0.63 + azar() * 0.693;
      t.pieza(
        esfera,
        '#453a36',
        x + r * u * cos(a),
        MAR,
        z + r * u * sin(a),
        0.392 + azar() * 0.779,
        0.389 + azar() * 0.932,
        0.689 + azar(),
        0.62,
        a,
        0.351,
      );
    }
    const grande = h > 3;
    for (const s of [-1, 1]) {
      const altura = s === 1 || !grande ? h : h * 0.61;
      const color = grande ? (s === 1 ? '#504442' : '#635147') : '#92613d';
      const forma = new T.CylinderGeometry(r * 0.397, r * 0.701, altura + 0.263, 7);
      t.pieza(
        forma,
        color,
        x + s * r * 0.433,
        MAR + altura * 0.5 - 0.153,
        z + s * 0.257,
        1,
        1,
        1,
        -0.114,
        s * 0.91,
        grande ? -s * 0.206 : 0.018,
      );
      forma.dispose();
      for (let j = 0; j < 4; j++)
        t.pieza(
          esfera,
          j % 3 === 2 ? '#5e4d44' : color,
          x + s * r * 0.431 + r * cos(j * 2.216) * 0.291,
          MAR + altura * 0.447,
          z + r * sin(j * 2.216) * 0.493,
          r * 0.36,
          altura * 0.562,
          r * 0.391,
          -0.181,
          j,
          -0.11 * s,
        );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tintes, 4));
  g.setIndex(caras);
  g.computeVertexNormals();
  const espumaMar = new T.Mesh(
    g,
    bruma(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.949, depthWrite: false })),
  );
  const curso = { value: 0 };
  const desvanecer = espumaMar.material.onBeforeCompile;
  espumaMar.material.onBeforeCompile = (shader, renderer) => {
    desvanecer.call(espumaMar.material, shader, renderer);
    shader.uniforms.curso = curso;
    shader.vertexShader =
      'uniform float curso;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        [
          '#include <begin_vertex>',
          'float ola=sin(position.x*.83+position.z*.65+curso*1.87);',
          'transformed.xz+=vec2(.121,-.158)*ola;',
          'vColor.a*=.834+.153*ola;',
        ].join('\n'),
      );
  };
  espumaMar.material.customProgramCacheKey = () => 'pena-espuma';
  espumaMar.name = 'Rompientes de El Golfo';
  espumaMar.renderOrder = -1;
  escena.add(espumaMar);
  return (tiempo: number) => {
    curso.value = tiempo;
    espumaMar.position.set(0.163 * sin(tiempo * 0.853), 0.035 * cos(tiempo * 1.257), 0.213 * sin(tiempo * 0.964));
  };
}

/** Las nubes del alisio rebasan la cresta del valle. Un solo grupo
 * de velos elípticos pierde altura por la vertiente de sotavento. */
function alisio(o: Obras) {
  const n = 48;
  const g = new T.SphereGeometry(1, 9, 5);
  const m = new T.MeshStandardMaterial({
    color: '#fffdf8',
    roughness: 1,
    transparent: true,
    opacity: 0.367,
    depthWrite: false,
  });
  const banco = new T.InstancedMesh(g, m, n);
  const tmp = new T.Object3D();
  const { azar } = o.t;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    tmp.position.set(
      -80.637 + 17.342 * u + azar() * 3.179,
      3.737 + 4.248 * u + 2.118 * azar() - 2.146 * cos(u * 18.431),
      -64.441 + 47.118 * u,
    );
    tmp.rotation.set(-0.088, 0.213 * sin(3 * u), -0.13);
    tmp.scale.set(4.327 + azar() * 4.394, 0.615 + 2.221 * azar(), 2.362 + azar() * 3.825);
    tmp.updateMatrix();
    banco.setMatrixAt(i, tmp.matrix);
  }
  o.t.escena.add(banco);
  return (t: number) => banco.position.set(1.134 * sin(t * 0.097), 0.331 * cos(t * 0.173), 1.656 * sin(t * 0.078));
}

export function paisaje(taller: Pick<Obras['t'], 'azar' | 'formas'>) {
  // El salón y las terrazas ven el mismo océano. Mantener la costa
  // en un grupo aparte permite ocultar la casa al entrar sin duplicarla.
  const escena = new T.Group();
  const lote = tallerDePiezas();
  const o: Obras = {
    t: {
      ...taller,
      escena,
      pieza: (forma, color, x, y, z, w, h, d, rx, ry, rz) => lote.pieza(color, x, y, z, w, h, d, forma, rx, ry, rz),
    },
    bloque: (color, x, y, z, w, h, d) => lote.pieza(color, x, y, z, w, h, d),
  };
  const circular = laderas(o);
  const alumbrar = puntagrande(o);
  const romper = oleaje(o),
    nubes = alisio(o);
  lote.reunir(escena, false);
  lote.cubo.dispose();
  lote.bola.dispose();
  let tiempo = 0;
  function actualizar(dt: number, reducir: boolean, noche = 0) {
    if (!reducir) tiempo += dt;
    const t = reducir ? 0 : tiempo;
    romper(t);
    circular(t, noche);
    alumbrar(noche);
    nubes(t);
  }
  return { escena, actualizar };
}
