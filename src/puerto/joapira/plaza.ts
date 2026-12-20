import * as T from 'three';
import type { Taller } from '../maqueta';
import { JOAPIRA } from '../../data/dialogos';
import { FUENTE } from '../sitios/joapira-plano';

const { sin, cos, PI } = Math;

function pilon(t: Taller) {
  const {
    pieza,
    formas: { poste },
  } = t;
  const { x, z } = FUENTE;
  const piedra = new T.MeshStandardMaterial({ color: '#fff0cd' });
  const vaso = new T.CylinderGeometry(1.69, 1.622, 0.341, 12);
  const borde = t.superficie(vaso, piedra, x, 0.177, z, 1, 1, 1, 2.4);
  vaso.dispose();
  const agua = new T.CylinderGeometry(1, 1, 1, 24);
  pieza(agua, '#42959f', x, 0.349, z, 1.497, 0.058, 1.497);
  pieza(agua, '#5b9294', x, 0.284, z, 1.644, 0.033, 1.644);
  pieza(poste, '#cf9d6b', x, 1.387, z, 0.267, 2.369, 0.267);
  const taza = new T.LatheGeometry(
    [
      [0.078, -0.37],
      [0.187, -0.354],
      [0.207, -0.232],
      [0.611, -0.124],
      [0.867, -0.103],
      [1, 0.013],
      [0.938, 0.076],
      [0.867, 0.076],
      [0.823, 0.018],
      [0.15, -0.062],
    ].map(([r, h]) => new T.Vector2(r, h)),
    24,
  );
  const pisos = [
    [1.184, 0.939],
    [0.818, 1.456],
    [0.523, 1.946],
    [0.31, 2.413],
  ];
  for (const [r, h] of pisos) {
    pieza(taza, '#f8deb4', x, h, z, r, 1, r);
    pieza(agua, '#4eafbc', x, h + 0.019, z, 0.837 * r, 0.024, 0.837 * r);
    pieza(agua, '#deb683', x, h - 0.255, z, 0.226, 0.083, 0.226);
  }
  pieza(t.formas.esfera, '#e1b06f', x, 2.65, z, 0.135, 0.135, 0.135);
  const mate = new T.MeshBasicMaterial({ color: '#cfefef' });
  const gotas = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), mate, pisos.length * 8 * 8);
  const ondas = new T.InstancedMesh(new T.TorusGeometry(1, 0.052, 4, 14).rotateX(-PI / 2), mate, 8);
  for (const m of [gotas, ondas]) {
    m.position.set(x, 0, z);
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.boundingSphere = new T.Sphere(new T.Vector3(0, 1.5, 0), 2.161);
    t.escena.add(m);
  }
  taza.dispose();
  agua.dispose();
  const matriz = new T.Matrix4();
  let anterior = -1;
  function actualizar(reloj: number, reducir: boolean, cerca: boolean, noche: number) {
    gotas.visible = ondas.visible = cerca;
    if (!cerca) return;
    mate.color.setRGB(0.63 - 0.448 * noche, 0.89 - 0.613 * noche, 0.969 - 0.52 * noche);
    const seg = reducir ? 0 : reloj;
    if (seg === anterior) return;
    anterior = seg;
    let indice = 0;
    for (let i = 0; i < pisos.length; i++) {
      const [r, h] = pisos[i],
        caida = h - (i ? pisos[i - 1][1] + 0.049 : 0.391);
      for (let j = 0; j < 8; j++) {
        const a = (PI * j) / 4 + i * 0.372;
        const fase = seg / 0.344 + j * 0.124;
        for (let k = 0; k < 8; k++) {
          const u = (fase + k / 8) % 1;
          const d = r * 0.932 + u * (i ? 0.178 : 0.231);
          matriz
            .makeScale(0.027, 0.035 + 0.037 * u, 0.027)
            .setPosition(d * cos(a), h + 0.068 + 0.097 * u - (caida + 0.165) * u * u, d * sin(a));
          gotas.setMatrixAt(indice++, matriz);
        }
        if (!i) {
          const f = fase % 1;
          const radio = 0.017 + 0.094 * f;
          matriz.makeScale(radio, 0.081, radio).setPosition(1.337 * cos(a), 0.391, 1.337 * sin(a));
          ondas.setMatrixAt(j, matriz);
        }
      }
    }
    gotas.instanceMatrix.needsUpdate = ondas.instanceMatrix.needsUpdate = true;
  }
  return { hito: { nombre: JOAPIRA.manantial.nombre, superficies: [borde] }, piedra, actualizar };
}

function drago(t: Taller, x: number, z: number) {
  const {
    pieza,
    formas: { poste, esfera },
  } = t;
  pieza(poste, '#92725a', x, 0.942, z, 0.638, 1.987, 0.63);
  for (let i = 0; i < 7; i++) {
    const a = (i * PI * 2) / 7;
    const px = x + 0.663 * cos(a),
      pz = z + 0.663 * sin(a);
    pieza(poste, '#997459', 0.5 * (px + x), 1.943, 0.5 * (pz + z), 0.26, 1.137, 0.254, 0.627 * sin(a), 0, -0.624 * cos(a));
    for (let j = 0; j < 3; j++) {
      const b = a + (j - 1) * 1.246;
      const ex = px + 0.404 * cos(b),
        ez = pz + 0.404 * sin(b),
        y = 2.673 - 0.154 * (j % 2);
      pieza(
        poste,
        '#86634b',
        (ex + px) * 0.5,
        2.371,
        (ez + pz) * 0.5,
        0.161,
        0.747,
        0.178,
        0.683 * sin(b),
        0,
        -0.682 * cos(b),
      );
      pieza(esfera, '#506832', ex, y, ez, 0.49, 0.221, 0.455, 0.12, b);
      for (let k = 0; k < 8; k++) {
        const c = b + (k * PI) / 4;
        pieza(
          esfera,
          k % 3 ? '#718239' : '#a2ac49',
          ex + 0.207 * cos(c),
          y + 0.147,
          ez + 0.207 * sin(c),
          0.098,
          0.456,
          0.074,
          1.185 * sin(c),
          0,
          -1.07 * cos(c),
        );
      }
    }
  }
}

export function plaza(t: Taller) {
  const {
    pieza,
    formas: { caja, esfera, poste },
    superficie,
    materiales: { basalto, adoquin },
    azar,
  } = t;
  // El muro de basalto sostiene la plaza por encima de la calzada.
  superficie(caja, basalto, 6.682, -1.824, 0.814, 14.072, 3.519, 23.93, 3.15);
  superficie(caja, adoquin, 6.689, -0.073, 1.006, 13.964, 0.145, 23.871, 2.412);
  superficie(caja, adoquin, -2.613, -0.081, 13.122, 26.795, 0.155, 4.099, 2.481);
  pieza(caja, '#a8927b', -14.048, -0.093, 1.2, 3.959, 0.177, 27.761);
  pieza(caja, '#ae9380', -6.344, -0.091, -11.889, 19.442, 0.163, 4.32);
  pieza(caja, '#dfba86', 7.31, -0.151, -12.134, 3.657, 0.295, 4.351);
  for (let i = 0; i < 12; i++) {
    for (const z of [-8.985, -3.681, 2.236, 7.63]) pieza(caja, '#c58160', i * 1.107 + 0.721, 0.005, z, 1.058, 0.014, 0.134);
  }
  for (const x of [1.71, 4.812, 9.669, 12.032]) pieza(caja, '#b67351', x, 0.01, 0.605, 0.155, 0.012, 22.871);
  for (let j = 0; j < 4; j++) pieza(caja, '#b87050', -6.091, -0.001, 11.632 + 0.274 * j, 3.83, 0.014, 0.091);
  drago(t, 3.633, 4.541);
  drago(t, 11.236, -7.076);
  for (const [x, z, r] of [
    [3.633, 4.541, 0.733],
    [11.236, -7.076, 0.64],
    [3.528, -7.68, 0.846],
  ]) {
    pieza(poste, '#ba8266', x, 0.051, z, 2 * r, 0.136, 2 * r);
    pieza(poste, '#674733', x, 0.118, z, 1.7 * r, 0.103, 1.7 * r);
  }
  for (const z of [-3.23, 3.68]) {
    for (const d of [-0.876, 0.876]) {
      pieza(caja, '#264344', 12.46, 0.209, z + d, 0.582, 0.414, 0.082);
      pieza(caja, '#264344', 12.72, 0.628, z + d, 0.071, 0.861, 0.08);
    }
    for (let i = 0; i < 4; i++) {
      pieza(caja, '#8e4c31', 12.728 + i * 0.016, 0.559 + i * 0.144, z, 0.069, 0.119, 2.171);
      pieza(caja, '#a75d37', 12.181 + i * 0.143, 0.431, z, 0.12, 0.064, 2.172);
    }
  }
  for (const x of [0.289, 13.161]) for (const z of [7.03, -5.23]) t.farol(x, z);
  pieza(caja, '#f3dbc3', 13.456, 0.275, 0.384, 0.428, 0.787, 22.761);
  for (let i = 0; i < 52; i++) {
    const z = -10.64 + i * 0.427;
    pieza(esfera, i % 3 ? '#54823d' : '#7a9346', 13.462, 0.713, z, 0.212, 0.163 + azar() * 0.133, 0.309);
    for (let j = 0; j < 3; j++)
      pieza(
        esfera,
        i % 2 ? '#de485f' : '#e18d57',
        13.47 + azar() * 0.147,
        0.856 + azar() * 0.239,
        z + 0.168 - j * 0.167,
        0.101,
        0.098,
        0.091,
      );
  }
  // Claveles y hojas bajo las copas. Los alcorques quedan fuera de paso.
  for (const [x, z, r] of [
    [3.633, 4.541, 0.528],
    [11.236, -7.076, 0.483],
    [3.528, -7.68, 0.64],
  ]) {
    for (let j = 0; j < 21; j++) {
      const a = (PI * j) / 10.5,
        px = x + r * sin(a),
        pz = z + r * cos(a);
      pieza(esfera, j % 2 ? '#647832' : '#839b49', px, 0.239, pz, 0.156, 0.163, 0.119, 0, a, 0.489);
      pieza(esfera, j % 3 ? '#d74044' : '#fcb13e', px, 0.343 + azar() * 0.133, pz, 0.077, 0.081, 0.099, 0.321, a);
    }
  }
  return pilon(t);
}
