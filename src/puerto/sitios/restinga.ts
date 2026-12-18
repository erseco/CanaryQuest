import * as T from 'three';
import { RESTINGA } from '../../data/dialogos';
import { cabosDeLaRestinga } from './cabos';
import { playaRestinga } from './playa-restinga';
import { pantalanes } from './pantalanes';
import { espaldon } from './espaldon';
import { lajiales } from './malpaisRestinga';
import type { Sitio, Taller } from '../maqueta';

/**
 * La Restinga (El Hierro), trazada sobre la ortofoto PNOA y comprimida a escala de maqueta.
 * Norte hacia −z, como en los demás pueblos: la avenida marítima corre de oeste a este, la bahía
 * queda delante y el dique rompeolas la cierra por el sur, con la bocana abierta al oeste.
 * Las zonas pisables están en `PUEBLOS['la-restinga'].plano.suelos`; si se mueve una pieza
 * por la que se camina, hay que mover allí su rectángulo.
 */
export function trazarRestinga(t: Taller): Sitio {
  const { pieza, superficie, casa, farol, maceta, azar, ventanas, blanco, madera } = t;
  const { caja, esfera, poste } = t.formas;
  const { cal, adoquin, basalto } = t.materiales;
  const tenido = (base: T.MeshStandardMaterial, color: string) => {
    const m = base.clone();
    m.color.set(color);
    return m;
  };
  const hormigon = tenido(cal, '#b7b6b2'),
    asfalto = tenido(cal, '#6a6663'),
    lava = tenido(basalto, '#51555d');
  const azul = '#2f6fb3',
    muelle = '#8f8377';
  const roca = (x: number, y: number, z: number, r: number) =>
    pieza(esfera, azar() > 0.4 ? '#3f3733' : '#544842', x, y, z, r, 0.45 + azar() * 0.5, r * 0.85);

  // --- El pueblo: la avenida y, por detrás, dos bancales de calles que suben hacia la lava ---
  pieza(caja, muelle, -8.5, -0.76, -2.15, 43, 1.35, 11.7);
  superficie(caja, adoquin, -8.5, -0.09, -2.15, 43, 0.18, 11.7, 3.4);
  superficie(caja, hormigon, -8.5, 0.1, -11, 43, 1.2, 6, 4);
  superficie(caja, hormigon, -8.5, 0.9, -17, 43, 1.2, 6, 4);
  const tonos = ['#2f6f9f', '#3c8d7a', '#b8863b', '#1f6f8b', '#8a6a52'];
  [-27.4, -21.6, -16, -10.4, -4.8, 0.9, 6.4, 11].forEach((x, i) =>
    casa(x, -11.2, 4.2 + (i % 3) * 0.3, 3.6 + ((i * 7) % 4) * 0.6, 3.6, tonos[i % 5], 0.7),
  );
  [-24.6, -18.8, -13, -7.2, -1.5, 4.2, 9.8].forEach((x, i) =>
    casa(x, -17.2, 4.4 + (i % 2) * 0.4, 3.4 + ((i * 5) % 4) * 0.55, 3.6, tonos[(i + 2) % 5], 1.5),
  );
  lajiales(t);

  // --- Avenida marítima: pretil blanco con pasamanos azul, farolas, bancos y terrazas ---
  for (const [x0, x1] of [
    [-30, -19.4],
    [-16.6, -0.15],
  ]) {
    pieza(caja, blanco, (x0 + x1) / 2, 0.26, 3.58, x1 - x0, 0.52, 0.22);
    pieza(caja, azul, (x0 + x1) / 2, 0.57, 3.58, x1 - x0, 0.06, 0.28);
  }
  for (const x of [-26, -20.5, -14, -8.5, -3, 3, 8.5]) farol(x, 3.2);
  for (const x of [-23, -10.6, -5.6, 5.6]) {
    pieza(caja, blanco, x, 0.34, 2.7, 1.5, 0.09, 0.45);
    pieza(caja, blanco, x, 0.62, 2.48, 1.5, 0.4, 0.07);
    for (const dx of [-0.6, 0.6]) pieza(caja, blanco, x + dx, 0.16, 2.7, 0.1, 0.32, 0.4);
  }
  for (const x of [-24.7, -14.3, -9.6, 0.5, 6.3]) maceta(x, -2.85);
  // Veladores de la tasca y del bar, bajo sombrillas blancas y azules.
  const sombrilla = new T.ConeGeometry(1, 1, 8);
  for (const [i, x] of [-28.2, -25.8, -8.1, -5.7].entries()) {
    pieza(poste, '#e9e6de', x, 0.95, -0.9, 0.06, 1.9, 0.06);
    pieza(sombrilla, i % 2 ? azul : blanco, x, 1.98, -0.9, 0.95, 0.32, 0.95);
    pieza(poste, '#e9e6de', x, 0.62, -0.9, 0.75, 0.05, 0.75);
    for (const dx of [-0.5, 0.5]) pieza(poste, madera, x + dx, 0.2, -0.9, 0.26, 0.4, 0.26);
  }
  sombrilla.dispose();

  // --- Orilla de lava bajo la avenida, al oeste de la rampa ---
  superficie(caja, lava, -24.59, -0.75, 7.13, 10.85, 0.6, 7, 5, 0.13);
  superficie(caja, lava, -8.48, -0.68, 5.41, 16.75, 0.61, 3.55, 5, 0.23);
  for (let i = 0; i < 80; i++) {
    const x = -30.5 + azar() * 29;
    const fondo = x < -19.2 ? 5.6 : x < -12 ? 3.03 : 2.19;
    const z = 4.26 + azar() * fondo;
    if (Math.abs(x + 18) < 1.99) continue;
    roca(x, -0.12 - (z - 4) * 0.12, z, 0.35 + azar() * 0.7);
  }

  // --- Playa de arena negra y pasarelas de embarque ---
  const playa = playaRestinga(t);
  const atraques = pantalanes(t, hormigon);

  // --- Muelle viejo, al oeste: el primer abrigo del pueblo ---
  pieza(caja, muelle, -18, -0.76, 10.4, 2.4, 1.35, 13.4);
  superficie(caja, hormigon, -18, -0.09, 10.4, 2.4, 0.18, 13.4, 4);
  pieza(poste, muelle, -18, -0.72, 17.1, 2.6, 1.5, 2.6);
  const viejo = superficie(poste, hormigon, -18, 0.03, 17.1, 2.5, 0.1, 2.5, 2.1);
  for (const z of [7, 10.68, 15])
    for (const lado of [-1, 1]) {
      const x = -18 + lado * 1.119;
      pieza(poste, '#33343a', x, 0.12, z, 0.14, 0.24, 0.14);
      pieza(poste, '#25292d', x, 0.24, z, 0.19, 0.049, 0.19);
    }
  pieza(poste, '#b5533c', -18, 0.7, 17.5, 0.2, 1.3, 0.2);
  ventanas.push([-18, 1.48, 17.5, 0.2, 0.24, 0.2]);

  // --- Explanada del puerto, al este: varadero, pórtico elevador y nave de la cofradía ---
  pieza(caja, '#8a7f76', 25, -0.76, 13.45, 24, 1.35, 33.1);
  superficie(caja, hormigon, 25, -0.09, 13.45, 24, 0.18, 33.1, 5);
  superficie(caja, asfalto, 27, 0.01, 8.75, 15, 0.04, 11.5, 5);
  for (let i = 0; i <= 6; i++)
    for (const z of [3, 14.5]) pieza(caja, '#d9d4c8', 19.5 + i * 2.5, 0.3, z, 0.08, 0.6, 0.08);
  for (const z of [3, 14.5]) pieza(caja, azul, 27, 0.58, z, 15, 0.05, 0.05);
  for (const x of [19.5, 34.5]) pieza(caja, azul, x, 0.58, 8.75, 0.05, 0.05, 11.5);
  // Foso del pórtico: dos espigones cortos y el pórtico azul que saca los barcos del agua.
  for (const z of [15.4, 18.6]) {
    pieza(caja, '#8a7f76', 11.2, -0.5, z, 3.6, 1, 0.8);
    for (const x of [10, 12.4]) {
      pieza(caja, azul, x, 1.7, z, 0.28, 3.4, 0.28);
      pieza(poste, '#2b2b2b', x, 0.17, z, 0.4, 0.34, 0.4, Math.PI / 2);
    }
    pieza(caja, azul, 11.2, 3.45, z, 2.7, 0.24, 0.24);
  }
  for (const x of [10, 12.4]) pieza(caja, azul, x, 3.45, 17, 0.3, 0.3, 3.6);
  for (const z of [16.3, 17.7]) pieza(caja, '#30353a', 11.2, 2.3, z, 2.2, 2.1, 0.05);
  // Nave de la cofradía: paredes blancas, cubierta azul a dos aguas y portones.
  pieza(caja, '#eceae3', 29, 1.5, 19, 10, 3, 5);
  pieza(caja, azul, 29, 3.25, 17.72, 10.4, 0.14, 2.75, -0.2);
  pieza(caja, azul, 29, 3.25, 20.28, 10.4, 0.14, 2.75, 0.2);
  for (const x of [26.4, 31.6]) pieza(caja, '#2a5a8f', x, 1.2, 21.53, 2.6, 2.4, 0.08);
  for (const x of [25, 27.6, 30.4, 33]) ventanas.push([x, 2.4, 16.47, 0.9, 0.5, 0.06]);

  // --- Dique rompeolas: muelle de asfalto, muro alto y escollera de bloques al mar abierto ---
  pieza(caja, '#6f6862', 6.5, -0.76, 28.2, 61, 1.35, 4.4);
  superficie(caja, asfalto, 6.5, -0.09, 28, 61, 0.18, 4, 5);
  pieza(caja, '#c9c2b5', 6.5, 0.02, 26.12, 61, 0.1, 0.3);
  const frenteDique = espaldon(t);
  for (let x = -21; x <= 34; x += 6) {
    pieza(poste, '#5a4a3f', x, 0.2, 26.45, 0.22, 0.42, 0.22);
    pieza(poste, '#2b2b2b', x, 0.4, 26.45, 0.28, 0.05, 0.28);
  }
  // El giro bajo la baliza comunica el asfalto con la escalera de poniente.
  pieza(poste, '#6f6862', -24, -0.75, 28.2, 7.4, 1.47, 7.4);
  pieza(poste, '#6a6663', -24, -0.029, 28.2, 7.33, 0.074, 7.33);
  for (let i = 0; i < 360; i++) {
    // Los primeros rodean el morro; el resto se apila contra el muro, más bajos mar adentro.
    let x: number, z: number, lejos: number;
    if (i < 80) {
      const a = Math.PI * (0.5 + azar()),
        r = 4.52 + azar() * 2.58;
      x = -24 + Math.cos(a) * r;
      z = 28.2 + Math.sin(a) * r;
      lejos = r - 4.52;
    } else {
      x = -24 + azar() * 62;
      lejos = azar() * 4;
      z = 32.4 + lejos;
    }
    const s = 0.75 + azar() * 0.55;
    pieza(
      caja,
      ['#646265', '#747176', '#54535a'][i % 3],
      x,
      0.75 - lejos * 0.42 + azar() * 0.3,
      z,
      s,
      s,
      s,
      azar() * 1.6,
      azar() * 1.6,
      azar() * 1.6,
    );
  }

  // Todos los botes en seco se apoyan en el varadero, fuera de la zona de baño.
  const enSeco: Sitio['enSeco'] = [];
  [21, 24.2, 27.4, 30.6, 33.6].forEach((x, i) =>
    [5.7, 11.6].forEach((z, j) => {
      for (const dz of [-0.9, 0.9]) pieza(caja, madera, x, 0.2, z + dz, 1.3, 0.4, 0.22);
      enSeco.push([[0, 2, 0, 1, 2][(i + j * 2) % 5], x, 0.4, z, (i + j) % 2 ? 0.08 : -0.06]);
    }),
  );
  const cabos = cabosDeLaRestinga(t);
  return {
    amarres: cabos.amarres,
    actualizar(dt, tiempo, pos, dialogo, hablar, reducir, fase, viajero) {
      cabos.actualizar(reducir);
      playa.actualizar(dt, tiempo, pos, dialogo, hablar, reducir, fase, viajero);
    },
    enSeco,
    recortables: [frenteDique, atraques.madera, hormigon, playa.arena, playa.muro],
    hitos: [...atraques.hitos, playa.hito, { nombre: RESTINGA.viejo.nombre, superficies: [viejo] }],
  };
}
