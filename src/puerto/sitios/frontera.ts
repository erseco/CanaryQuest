import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PUEBLOS } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';
import { losa, terreno } from './terreno';

/**
 * La Frontera (El Hierro): el paseo litoral que une las piscinas de La Maceta con Las Puntas y
 * la Punta Grande. La carretera general discurre tierra adentro y el paseo va pegado al acantilado
 * de lava; al norte sube la ladera verde del Valle de El Golfo. Norte hacia −z; el mar queda al sur.
 * Las zonas pisables están en `PUEBLOS.frontera.plano.suelos`.
 */
export function trazarFrontera(t: Taller): Sitio {
  const { pieza, superficie, casa, relieve, azar, ventanas, blanco, madera, maceta, farol } = t;
  const { caja, esfera, poste } = t.formas;
  const { basalto, cal } = t.materiales;
  const tenido = (color: string, base = basalto) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const lava = tenido('#4b4747');
  const suelos = PUEBLOS.frontera.plano.suelos!;

  // --- Terreno: acantilado de lava al sur, paseo a media altura y ladera verde que sube al norte ---
  const altura = terreno(
    t,
    'frontera',
    [-96, -24, 96, 18],
    (x, z) => {
      if (z > 9) return 0.3 - (z - 9) * 1.6; // la pared cae al mar por el sur
      const falda = 0.3 + Math.max(0, -z - 2) * 0.3; // sube suave hacia el valle
      const risco = Math.max(0, -z - 14) * 1.2; // la pared del Valle de El Golfo, al fondo
      return falda + risco + 0.4 * Math.sin(x * 0.35 + z * 0.28) + 0.25 * Math.sin(x * 0.11 - z * 0.6);
    },
    lava,
    1.6,
  );
  relieve(-96, 96, -20);

  // --- Firme: losas del paseo y de las explanadas, más el asfalto de la carretera general ---
  const pisos = ['#b5ac9d', '#a99f92', '#8f8578', '#b5ac9d', '#b5ac9d', '#8f8578'];
  suelos.forEach((s, i) => losa(t, s, pisos[i]));
  pieza(caja, '#4b4743', 0, 0.3, 0.3, 172, 0.1, 2.6); // carretera general Las Puntas
  for (const x of [-84, -60, -36, -12, 12, 36, 60, 84])
    for (const z of [1.7, 2.4]) pieza(caja, '#66615c', x, 0.31, z, 2.3, 0.06, 1.3); // aparcamientos en batería

  // --- Paseo litoral: barandilla blanca del lado del mar, farolas y bancos ---
  for (let x = -86; x <= 86; x += 2.2) {
    pieza(caja, blanco, x, 0.62, 4.55, 0.1, 1.24, 0.1);
    if (x < 86) pieza(caja, blanco, x + 1.1, 1.22, 4.55, 2.2, 0.06, 0.06);
  }
  for (let x = -80; x <= 80; x += 14) {
    farol(x, 2.9);
    pieza(caja, '#594632', x + 2.5, 0.42, 2.4, 1.9, 0.14, 0.5);
    for (const lado of [-0.7, 0.7]) pieza(caja, '#655952', x + 2.5 + lado, 0.2, 2.4, 0.24, 0.4, 0.42);
  }

  // --- La Maceta: los charcos de marea sobre la lava, con su pretil y el kiosko ---
  const vasos: [number, number, number, number][] = [
    [-85, 5.5, -77, 8.2],
    [-74, 4.5, -66, 7.7],
  ];
  const agua = new T.MeshStandardMaterial({ color: '#2fbfd0', roughness: 0.2, emissive: '#0b5a63', emissiveIntensity: 0.2 });
  for (const [x0, z0, x1, z1] of vasos) {
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2;
    pieza(caja, '#9a958e', x, 0.36, z, x1 - x0 + 0.7, 0.5, z1 - z0 + 0.7); // borde de cantería
    pieza(caja, '#7d7974', x, 0.44, z, x1 - x0 - 0.2, 0.1, z1 - z0 - 0.2);
    const lamina = superficie(caja, agua, x, 0.42, z, x1 - x0 - 0.55, 0.05, z1 - z0 - 0.55, 1);
    lamina.receiveShadow = true;
    for (const lado of [-1, 1]) {
      const px = x + lado * (x1 - x0) * 0.42; // escalas de baño
      pieza(poste, '#cfd6d8', px, 0.8, z + (z1 - z0) * 0.32, 0.05, 1.1, 0.05);
      pieza(poste, '#cfd6d8', px, 1.15, z + (z1 - z0) * 0.2, 0.05, 0.4, 0.05, 0, 0, 0.5);
    }
  }
  for (let x = -85; x <= -66; x += 1.4) pieza(caja, '#8a857e', x, 0.5, 8.35, 1.1, 0.5, 0.3); // pretil contra el mar
  pieza(caja, '#f0eadf', -80, 1.15, -0.4, 3.4, 2.3, 3); // kiosko de La Maceta
  pieza(caja, '#a5583b', -80, 2.26, -0.4, 3.7, 0.14, 3.3);
  for (const dx of [-1, 1]) pieza(caja, '#3f6f8f', -80 + dx * 1.3, 1.1, 1.16, 0.9, 1.4, 0.08);
  ventanas.push([-80, 1.35, 1.18, 1.6, 0.9, 0.05]);
  for (let i = 0; i < 7; i++)
    pieza(caja, i % 2 ? '#f4e2b5' : '#2f8f8f', -80 - 1.6 + i * 0.53, 2.32, 0.2, 0.53, 0.07, 1.4, 0.16);

  // --- Mirador Punta del Pozo: el saliente de lava con su barandilla ---
  pieza(caja, '#7d7873', -58, 0.44, 5, 8, 0.1, 5);
  for (let x = -61; x <= -55; x += 0.9) pieza(caja, blanco, x, 0.72, 7.3, 0.1, 0.8, 0.1);

  // --- Las Puntas: casas encaladas en la ladera, al norte de la carretera, y la parada ---
  /** Casa blanca de azotea apoyada en la pendiente: zócalo de piedra que salva el desnivel. */
  const apoyo = (x: number, z: number, w: number, d: number) =>
    Math.min(...[-0.5, 0.5].flatMap((i) => [-0.5, 0.5].map((j) => altura(x + i * w, z + j * d))), altura(x, z));
  const casaLadera = (x: number, w: number, h: number, d: number, tinte: string) => {
    const base = apoyo(x, -3, w, d);
    pieza(caja, '#7d7770', x, base - 0.9, -3, w + 0.1, 2, d + 0.1);
    casa(x, -3, w, h, d, tinte, base);
  };
  for (const [x, w, h, d, tinte] of [
    [18, 4.2, 2.6, 2.6, '#2f6f9f'],
    [24, 4.2, 2.6, 2.6, '#3c8d7a'],
    [30, 4.2, 2.6, 2.6, '#b8863b'],
    [36, 4.2, 2.6, 2.6, '#2f6f9f'],
  ] as const)
    casaLadera(x, w, h, d, tinte);
  // Supermercado con su rótulo, al este de la plaza.
  casaLadera(42.4, 5, 2.8, 3.4, '#34677b');
  pieza(caja, '#d8453b', 42.4, apoyo(42.4, -3, 5, 3.4) + 1.55, -1.34, 4.4, 0.7, 0.08);
  pieza(caja, '#f7f2e6', 42.4, apoyo(42.4, -3, 5, 3.4) + 1.55, -1.29, 3.8, 0.5, 0.04);
  // Parada de la guagua: marquesina y banco, junto a la carretera.
  for (const x of [25, 27.6]) pieza(poste, '#3f4648', x, 1.05, 0.1, 0.08, 2.1, 0.08);
  pieza(caja, '#2f5f6f', 26.3, 2.16, 0.1, 2.8, 0.08, 1.6, 0.1);
  pieza(caja, '#594632', 26.3, 0.42, 0.9, 1.8, 0.12, 0.45);
  for (const x of [-12, 33, 40, 58]) maceta(x, 0.4);

  // --- Ermita de San Juan Bautista: triángulo blanco y austero, con su cruz ---
  const ex = 50,
    ez = 2.8,
    ey = 0.4;
  superficie(caja, tenido('#f6f2e8', cal), ex, ey + 1.7, ez, 6, 3.4, 3.4, 2.2);
  for (const lado of [-1, 1])
    superficie(caja, tenido('#e9e4d8', cal), ex, ey + 3.55, ez + lado * 0.85, 6.2, 0.12, 1.9, 2, -lado * 0.28);
  pieza(caja, '#4a3b30', ex, ey + 1.55, ez + 1.76, 0.8, 2.1, 0.06);
  ventanas.push([ex, ey + 1.7, ez + 1.82, 0.5, 1.6, 0.05]);
  pieza(caja, '#4a3b30', ex, ey + 3.1, ez + 1.73, 0.35, 0.06, 0.06); // la cruz de la fachada
  pieza(caja, '#4a3b30', ex, ey + 3.3, ez + 1.73, 0.06, 0.4, 0.06);

  // --- Punta Grande: el hotel más pequeño del mundo y su restaurante ---
  const hx = 78,
    hz = 3.2;
  superficie(caja, tenido('#fbf7ee', cal), hx, 0.4 + 2.3, hz, 5, 4.6, 2.6, 2.2);
  pieza(caja, '#4a3b30', hx, 0.4 + 2.4, hz + 1.36, 0.9, 2.2, 0.06); // puerta
  for (const dx of [-1.4, 1.4]) {
    pieza(caja, '#3f6f8f', hx + dx, 0.4 + 1.4, hz + 1.32, 0.7, 1, 0.06);
    pieza(caja, '#3f6f8f', hx + dx, 0.4 + 3.3, hz + 1.32, 0.7, 1, 0.06);
    ventanas.push([hx + dx, 0.4 + 1.4, hz + 1.36, 0.5, 0.7, 0.04]);
    ventanas.push([hx + dx, 0.4 + 3.3, hz + 1.36, 0.5, 0.7, 0.04]);
  }
  pieza(caja, '#e9e4d8', hx, 0.4 + 4.72, hz, 5.3, 0.16, 2.9);
  pieza(poste, madera, hx - 1.6, 0.4 + 4.5, hz - 1.6, 0.08, 2.4, 0.08); // rótulo del hotel
  pieza(caja, '#1f5f7f', hx - 1.6, 0.4 + 5.7, hz - 1.4, 2.6, 1.1, 0.12);
  superficie(caja, tenido('#f3eee2', cal), 82.6, 0.4 + 1.4, 2.6, 3.4, 2.8, 2.6, 2.2); // restaurante
  pieza(caja, '#a5583b', 82.6, 0.4 + 2.9, 2.6, 3.7, 0.14, 2.9);
  for (const dx of [-0.9, 0.9]) pieza(caja, '#3f6f8f', 82.6 + dx, 0.4 + 1.2, 3.96, 0.7, 1, 0.06);
  ventanas.push([82.6, 0.4 + 1.2, 4, 1.2, 0.8, 0.04]);

  // --- Costa: bolos de basalto en la rompiente, la punta de lava y la vegetación de la ladera ---
  const roca = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, azar() > 0.45 ? '#34302e' : '#4a4240', x, y, z, r, 0.45 + azar() * 0.55, r * 0.85, 0, azar() * 3, 0);
  for (let i = 0; i < 260; i++) {
    const x = -92 + azar() * 184,
      z = 8.6 + azar() * 6.5;
    if ((x > -86 && x < -62 && z < 9.2) || z < 8.6) continue; // ni en las piscinas ni en el firme
    roca(x, Math.max(-1, altura(x, z)) + 0.05, z, 0.35 + azar() * 1);
  }
  for (let k = 0; k < 20; k++)
    roca(83 + Math.sin(k) * 0.5 - k * 0.08, -0.4 + Math.max(0, 0.7 - k * 0.05), 8 + k * 0.5, 0.7 + azar() * 0.5);
  for (let i = 0; i < 180; i++) {
    const x = -90 + azar() * 180,
      z = -20 + azar() * 16,
      y = altura(x, z);
    if (y < 0.5) continue;
    if (i % 5 === 0) {
      pieza(esfera, i % 2 ? '#8a9a5b' : '#6f8452', x, y + 0.22, z, 0.3 + azar() * 0.25, 0.28, 0.32);
    } else if (i % 3 === 0) {
      const h = 0.9 + azar() * 0.8; // cardones
      for (let k = 0; k < 6; k++) {
        const a = k * 2.4;
        pieza(poste, '#5f7d47', x + Math.cos(a) * (k ? 0.17 : 0), y + (h * (k ? 0.6 : 0.4)) / 2, z + Math.sin(a) * (k ? 0.17 : 0), 0.13, k ? h : h * 0.8, 0.13);
      }
    }
  }
  // Espuma de la rompiente.
  const reloj = { value: 0 };
  const espuma = new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, roughness: 1, depthWrite: false });
  espuma.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.vertexShader =
      'uniform float reloj;\nvarying float vOla;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOla = sin(reloj * 1.6 + position.x * 0.7 + position.z * 0.4);\ntransformed.y += 0.07 * vOla;');
    s.fragmentShader =
      'varying float vOla;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= 0.6 + 0.38 * vOla;');
  };
  const blancas: T.BufferGeometry[] = [];
  for (let i = 0; i < 240; i++) {
    const x = -90 + azar() * 180;
    if (x > -60 && x < 60 && i % 2) continue;
    const g = esfera.clone();
    g.scale(0.5 + azar() * 1.2, 0.12, 0.4 + azar() * 0.6);
    g.rotateY(azar() * Math.PI);
    g.translate(x, -0.74, 8.6 + azar() * 1.6);
    blancas.push(g);
  }
  const olas = mergeGeometries(blancas);
  for (const g of blancas) g.dispose();
  const rompiente = superficie(olas, espuma, 0, 0, 0, 1, 1, 1, 1);
  rompiente.castShadow = rompiente.receiveShadow = false;
  rompiente.onBeforeRender = () => (reloj.value = performance.now() / 1000);
  olas.dispose();

  // Un velero faenando mar adentro y un pesquero al oeste.
  return {
    amarres: [
      [1, 30, 26],
      [0, -40, 24],
    ],
    enSeco: [],
  };
}
