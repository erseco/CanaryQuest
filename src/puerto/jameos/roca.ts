import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { JARDIN, PIE } from '../sitios/jameos-plano';

const { sin, cos, abs, PI } = Math;
const { smoothstep, lerp } = T.MathUtils;
/** Sección abierta del tubo. Las capas del frente se cortan por debajo
 * de la vista. En la bóveda el borde del lucernario es geometría real. */
export function malpais(o: Obras) {
  const { t, barra } = o,
    {
      azar,
      pieza,
      formas: { esfera, caja },
    } = t;
  const posiciones: number[] = [],
    colores: number[] = [];
  const vertice = (p: number[], color: T.Color) => {
    posiciones.push(...p);
    colores.push(color.r, color.g, color.b);
  };
  function unir(a: number[], b: number[], c: number[], d: number[], color: string, brillo = 1) {
    const tono = new T.Color(color).multiplyScalar(brillo * (0.75 + 0.42 * azar()));
    vertice(a, tono);
    vertice(b, tono);
    vertice(c, tono);
    tono.multiplyScalar(0.807 + 0.376 * azar());
    vertice(a, tono);
    vertice(c, tono);
    vertice(d, tono);
  }
  const basaltos = ['#46424c', '#58505b', '#363b45', '#46414b', '#5d4c50', '#403947'];
  const piedra = (i: number) => basaltos[abs(i) % basaltos.length];
  // Los labios de ambos jameos quedan al descubierto, con el perfil
  // irregular de cada colada y un espesor tostado en la capa de picón.
  function pared(x: number, z: number, u: number, v: number, pasos: number, cota: number, alto: number) {
    let anterior: number[][] = [];
    for (let i = 0; i <= pasos; i++) {
      const a = x + u * i,
        b = z + v * i;
      const perfil = alto + 0.759 * sin(i * 0.225) + 0.512 * cos(i * 0.517) + 0.63 * azar();
      const fila: number[][] = [];
      for (const [j, h] of [
        -3.6, 0.02, 0.72, 1.31, 1.704, 2.658, 3.54, 4.76, 4.993, 5.4, 6.52, 7.6, 8.4, 8.896, 9.561, 10.03,
      ].entries()) {
        const boca = 0.753 * sin(i * 0.461) + 0.362 * cos(i * 1.472) + 0.51 * azar();
        const r =
          boca + 0.32 * sin(h * 5) + 0.295 * sin(i * 1.733 + h * 0.624) + 0.523 * cos(i * 0.251 + h) + 0.09 * h;
        const y = h < 0 ? h : cota + (h / 10) * perfil + 0.186 * (azar() - 0.5) + 0.173 * sin(i * 0.397 + h * 0.903);
        const p = [a + v * r, y, b - u * r];
        fila.push(p);
        if (i && j)
          unir(
            anterior[j - 1],
            fila[j - 1],
            p,
            anterior[j],
            j === 8 || j === 13 ? '#95533e' : piedra(j + Math.floor(i * 0.25)),
            0.56 + 0.075 * h,
          );
        if (h > 0.5 && azar() < 0.124) {
          const escala = 0.11 + azar() * 0.41;
          pieza(
            esfera,
            piedra(i + j),
            p[0],
            p[1],
            p[2],
            escala * 1.66,
            escala * 0.61,
            escala * 1.19,
            0.24,
            azar(),
            0.22 * azar(),
          );
        }
      }
      anterior = fila;
    }
  }
  pared(-44, -11.66, 0.787, 0, 45, JARDIN, 9.67);
  pared(-10.667, -9.873, 0.806, 0, 54, 0.36, 9.856);
  pared(32.255, -12, 0, 0.739, 28, PIE, 8.435);
  pared(-42.25, 8.79, 0, -0.784, 29, JARDIN, 10.633);
  // Arco basáltico con una perforación descentrada en la clave.
  const tramos = 54,
    frente = 18;
  const borde: number[][] = [];
  let previo: number[][] = [];
  for (let i = 0; i <= tramos; i++) {
    const fila: number[][] = [];
    for (let j = 0; j <= frente; j++) {
      const a = lerp(-0.419, 1.972, j / frente);
      const x = lerp(-12.29, 12.99, i / tramos) + 0.192 * sin(j * 1.427 + i * 0.423);
      const boca = smoothstep(abs(x), 7.88, 12.98);
      const r =
        6.757 + boca * 1.95 + 0.212 * cos(i * 0.675 + j * 0.211) + 0.397 * sin(j * 2.016 + i * 0.124) + 0.483 * azar();
      const z = -2 - r * cos(a);
      const y = -0.887 + r * 1.199 * sin(a) + 0.246 * sin(0.732 * x) + 0.205 * cos(1.37 * x);
      const p = [x, y, z];
      fila.push(p);
      const luz = ((i - 28.02) / 2.714) ** 2 + ((j - 15.486) / 1.754) ** 2 < 1;
      if (i && j && !luz)
        unir(
          previo[j - 1],
          fila[j - 1],
          p,
          previo[j],
          j === 7 ? '#856058' : j <= 5 ? '#32737d' : piedra(j + Math.floor(i / 7)),
          0.72 + 0.458 * boca,
        );
      if (j > 4 && j < 14 && azar() < 0.23) {
        const k = 0.127 + azar() * 0.777;
        pieza(esfera, piedra(i), x, y, z, k, k * 0.87, k * 1.395, azar(), 0.566, azar());
      }
      if (j === frente && i) {
        const alto = [x, y + 0.767, z + 0.1];
        unir(previo[j], p, alto, [previo[j][0], previo[j][1] + 0.767, previo[j][2] + 0.1], piedra(i));
      }
    }
    borde.push(fila[frente]);
    previo = fila;
  }
  // En el extremo de tierra la boca del auditorio tiene su propia visera.
  for (let i = 0; i < 32; i++) {
    const a = (i / 31) * PI,
      y = 2.79 + 6.531 * sin(a),
      z = -1.349 + 6.37 * cos(a);
    pieza(esfera, piedra(i), -38.74, y, z, 4.86 + azar(), 1.062 + azar(), 1.626, 0.44, 0.2, 0.11);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  g.computeVertexNormals();
  const m = t.materiales.basalto.clone();
  m.vertexColors = true;
  m.color.setRGB(1.863, 1.712, 1.946);
  m.side = T.DoubleSide;
  o.recortables.push(m);
  t.superficie(g, m, 0, 0, 0, 1, 1, 1, 3.046);
  g.dispose();
  // El paseo se contempla en sección. Al mirar a ras del lago se
  // restituye el lado que queda entre la cámara exterior y la senda.
  posiciones.length = colores.length = 0;
  let ultimo = borde;
  for (let j = 1; j <= 13; j++) {
    const fila = borde.map(([x, y, z], i) => {
      const a = j * 0.155,
        k = Math.min(1, 0.32 * j);
      const r = 8.695 + 0.74 * cos(i * 0.631 - j * 0.436) + 0.238 * sin(j * 4.356 + i * 7.041);
      return [x, lerp(y, r * cos(a), k), lerp(z, 0.296 + 0.83 * r * sin(a), k)];
    });
    for (let i = 1; i < fila.length; i++) {
      unir(ultimo[i - 1], ultimo[i], fila[i], fila[i - 1], j === 9 ? '#724534' : piedra(j + Math.floor(i / 9)));
    }
    ultimo = fila;
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(posiciones, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const boveda = t.superficie(geo, m, 0, 0, 0, 1, 1, 1, 3.046);
  boveda.castShadow = boveda.visible = false;
  geo.dispose();
  // Lajial visto al girar y al alejar la cámara.
  const suelo = t.materiales.basalto.clone();
  suelo.color.set('#6b595c');
  const llanura = new T.BoxGeometry(150, 1, 123, 20, 1, 14);
  t.superficie(llanura, suelo, -3, -2.337, 0, 1, 1, 1, 5.41);
  llanura.dispose();
  for (let i = 0; i < 211; i++) {
    const x = -45 + azar() * 81;
    const y = x > 14 ? PIE : x < -14 ? JARDIN : 0;
    const k = 0.376 + 1.51 * azar(),
      z = 8.631 + azar() * 14.342;
    pieza(esfera, piedra(i), x, y - 1.773, z, k * 1.578, k * 0.878, k * 1.613, azar(), azar(), 0.53);
  }
  for (let i = 0; i < 67; i++) {
    const x = -11.991 + azar() * 24.1,
      z = -7.367 + azar() * 1.758;
    const k = 0.335 + azar() * 0.856;
    pieza(esfera, i % 3 ? piedra(i) : '#28535f', x, -0.554, z, 1.752 * k, k, 1.251 * k, 0, azar(), 0.16);
  }
  // Iluminación empotrada que no precisa luces por píxel.
  for (let i = 0; i < 15; i++) {
    const x = -13.36 + i * 1.938;
    const y = alturaPasillo(x);
    pieza(caja, '#5c382c', x, y + 0.024, 4.698, 0.165, 0.066, 0.213);
    barra('#f3b35f', [x - 0.103, y + 0.068, 4.697], [x + 0.103, y + 0.068, 4.697], 0.071);
  }
  return boveda;
}

export function alturaPasillo(x: number) {
  return x < -8 ? JARDIN * Math.min(1, (-8 - x) / 6) : x > 9 ? PIE * Math.min(1, (x - 9) / 5) : 0;
}

/** Bordes oblicuos de las dos rampas, enrasados con la senda. */
export function senda(o: Obras) {
  const { t, barra } = o,
    { esfera, poste } = t.formas;
  const acera = t.materiales.adoquin.clone();
  acera.color.set('#8d857f');
  const arena = t.materiales.adoquin.clone();
  arena.color.set('#d6ae88');
  const piso = t.materiales.basalto.clone();
  piso.color.set('#776564');
  for (const [a, b, y, z, d] of [
    [14, 30.928, PIE, -0.382, 13.445],
    [-34.427, -14, JARDIN, -1.534, 15.675],
  ]) {
    const losa = new T.BoxGeometry(b - a, 4.382, d, 7, 1, 7);
    t.superficie(losa, a > 0 ? acera : piso, (a + b) * 0.5, y - 2.191, z, 1, 1, 1, 3.272);
    losa.dispose();
  }
  for (const [a, b] of [
    [-14, -8],
    [-8, 9],
    [9, 14],
  ]) {
    const g = new T.BoxGeometry(b - a, 3.014, 2.754, 8, 1, 3);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + (a + b) * 0.5;
      p.setXYZ(i, x, p.getY(i) - 1.507 + alturaPasillo(x), 3.49 + p.getZ(i));
    }
    g.computeVertexNormals();
    t.superficie(g, arena, 0, 0, 0, 1, 1, 1, 1.925);
    g.dispose();
    for (let i = 0; i < (b - a) * 4; i++) {
      const x = a + 0.125 + i * 0.25,
        y = alturaPasillo(x),
        k = 0.128 + t.azar() * 0.146;
      for (const z of [2.068, 4.904]) {
        t.pieza(
          esfera,
          i % 2 ? '#574653' : '#675455',
          x,
          y - 0.287,
          z,
          0.304,
          0.298,
          0.25 + t.azar() * 0.134,
          0.214,
          0.865,
          0.1,
        );
        t.pieza(esfera, i % 3 ? '#3d3947' : '#6d5351', x, y - 0.536, z, k * 1.7, 0.247, 0.322, 0.07, 0.212, 0.12);
      }
      if (i % 2 === 0) barra('#ecd8b9', [x, y + 0.01, 2.147], [x, y + 0.01, 4.825], 0.028);
    }
    for (const z of [2.178, 4.768]) {
      const ancho = b - a,
        n = Math.ceil(ancho / 1.82);
      for (let i = 0; i <= n; i++) {
        const x = a + (i * ancho) / n,
          y = alturaPasillo(x);
        if (i || a === -14) {
          t.pieza(poste, '#5a3b2b', x, y + 0.42, z, 0.088, 0.91, 0.088);
          t.pieza(poste, '#e1aa64', x, y + 0.79, z, 0.094, 0.111, 0.094);
        }
        if (!i) continue;
        const x0 = x - ancho / n;
        for (const h of [0.455, 0.874])
          barra(
            h > 0.65 ? '#854423' : '#d7ad73',
            [x0, alturaPasillo(x0) + h, z],
            [x, y + h, z],
            h > 0.65 ? 0.092 : 0.046,
          );
      }
    }
  }
  for (const extremo of [-14, 14])
    for (let i = 0; i < 21; i++) {
      const z = 1.927 - 0.422 * i,
        y = alturaPasillo(extremo);
      t.pieza(esfera, i % 2 ? '#594748' : '#434051', extremo, y - 0.588, z, 0.744, 0.871, 0.627, 0.144, 0.51, 0);
    }
  // El pie del muro desaparece entre las escorias de la colada.
  // Los bordes rebasan el corte de la maqueta, nunca la banda pisable.
  for (let i = 0; i < 176; i++) {
    const x = -35 + i * 0.376,
      y = alturaPasillo(x);
    const borde = Math.abs(x) < 14 ? 5.352 : 6.952;
    const c = ['#392c38', '#693f36', '#51434e', '#383442', '#743e34'][i % 5];
    const r = 0.463 + t.azar() * 0.367;
    t.pieza(esfera, c, x, y - 0.518, borde + 0.326 * t.azar(), 1.42 * r, 0.81 * r, 0.78 * r, 0.312, i * 0.741, 0.17);
    t.pieza(esfera, c, x, y - 1.566, borde + 0.49, r * 1.651, 1.494, 1.073 * r, 0.327, i * 0.812, 0.379);
  }
  for (const l of [-1, 1])
    for (let i = 0; i < 33; i++) {
      const z = 1.88 - i * 0.314,
        r = 0.346 + t.azar() * 0.758;
      const c = i % 3 ? '#462d34' : '#3e3542';
      const y = l > 0 ? PIE : JARDIN;
      t.pieza(esfera, c, 13.653 * l, y - 1.865, z, 1.961 * r, 1.652, r, 0, 0.219, 0.318);
      t.pieza(esfera, c, 13.128 * l, -0.315, z, 1.584 * r, 0.663, r, 0.183, 0.24, 0.286);
    }
}
