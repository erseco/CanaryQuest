import * as T from 'three';
import { ORCHILLA as textos } from '../../data/dialogos';
import type { Suelo } from '../../data/pueblos';
import type { Sitio, Taller } from '../maqueta';
import { aljibe, viviendas } from './torreros';
import { levantarTorre } from './faro-orchilla';
import { monumento } from './meridiano';
import { lenguasDeLava } from './lajial';
import { coladas } from './orchilla-costa';
import { carga, embarcadero } from './orchilla-muelle';
import { PISTA, SUELOS } from './orchilla-plano';
import { tierraPisada } from './orchilla-picon';
import { losa } from './terreno';

/** Los mojones flanquean los tramos largos. Dejar libres los cruces y
 * prolongar el firme unos centímetros bajo los bloques de los taludes. */
function pistas(t: Taller, altura: (x: number, z: number) => number) {
  tierraPisada(t);
  for (const [j, s] of SUELOS.entries()) {
    if (s === PISTA.at(-1) || s === PISTA.at(-2)) continue;
    const [x0, z0, x1, z1] = s.r, w = x1 - x0, d = z1 - z0;
    const explanada = j === 0 || (w > 6 && d > 5);
    const y = s.y ?? 0;
    // Zócalo de lava bajo la tierra suelta, incluso en los centímetros
    // de tolerancia al caminar entre dos tramos de la pista.
    losa(t, { ...s, y: y - 0.062, y2: (s.y2 ?? y) - 0.062 }, '#544846', 0.163);
    const porX = w > d;
    const margen = (p: Suelo, x: number, z: number) => p !== s
      && x > p.r[0] - 0.37 && x < p.r[2] + 0.37 && z > p.r[1] - 0.37 && z < p.r[3] + 0.37;
    for (let i = 0; i < (w + d) * 2.39; i++) {
      const lado = i % 2, b = 0.21 + t.azar() * 0.137;
      const x = porX ? x0 + w * t.azar() : lado ? x0 - b : x1 + b;
      const z = porX ? lado ? z0 - b : z1 + b : z0 + d * t.azar();
      if (SUELOS.some(p => margen(p, x, z))) continue;
      const a = 0.094 + t.azar() * 0.13;
      t.pieza(t.formas.esfera, t.azar() > 0.4 ? '#684e41' : '#a4896c',
        x, altura(x, z) + 0.112, z, a, a, a * 0.8, 0.19, i);
    }
    // Pequeños áridos al ras en las rodadas, también en las pendientes.
    if (!explanada) for (let i = 0; i < (w + d) * 3.03; i++) {
      const u = t.azar(), v = t.azar(), radio = 0.04 + t.azar() * 0.08;
      const h = y + ((s.y2 ?? y) - y) * (s.eje === 'x' ? u : v);
      t.pieza(t.formas.esfera, i % 2 ? '#b7987d' : '#816652',
        x0 + w * u, h - 0.005, z0 + d * v, radio, 0.029, radio * 0.76, 0, i);
    }
  }
}

function senal(t: Taller, x: number, y: number, z: number, texto: string, sentido: number) {
  const letrero = document.createElement('canvas');
  letrero.width = 288;
  letrero.height = 72;
  const c = letrero.getContext('2d')!;
  c.fillStyle = '#6e4835';
  c.fillRect(0, 0, 288, 72);
  c.textAlign = 'center';
  c.font = 'bold 41px sans-serif';
  c.fillStyle = '#fff2c2';
  c.fillText(texto, 144 - 22 * sentido, 51, 205);
  c.beginPath();
  c.moveTo(143 + 130 * sentido, 36);
  c.lineTo(143 + 93 * sentido, 15);
  c.lineTo(143 + 93 * sentido, 57);
  c.fill();
  const map = new T.CanvasTexture(letrero);
  map.colorSpace = T.SRGBColorSpace;
  const tabla = new T.Mesh(new T.BoxGeometry(1.98, 0.495, 0.101), new T.MeshStandardMaterial({ map }));
  tabla.position.set(x, y + 1.231, z);
  tabla.castShadow = true;
  t.escena.add(tabla);
  t.pieza(t.formas.poste, t.madera, x, y + 0.655, z, 0.166, 1.608, 0.154);
  return tabla;
}

export function trazarOrchilla(t: Taller): Sitio {
  const { altura, roca } = coladas(t);
  pistas(t, altura);
  const lenguas = lenguasDeLava(t, altura);
  const pared = t.materiales.cal.clone();
  pared.color.setRGB(1.34, 1.38, 1.46);
  const casa = viviendas(t, pared), agua = aljibe(t, pared);
  const torre = levantarTorre(t);
  const globo = monumento(t);
  const piedras = carga(t), muelle = embarcadero(t);
  const cartel = senal(t, -15.93, 5.121, -26.999, textos.cero, -1);
  const vuelta = senal(t, 31.50, 2.678, 3.426, textos.flecha, -1);
  const costa = senal(t, 22.51, 4.003, 3.468, textos.costa, 1);
  const hitos = [
    { nombre: textos.faro.nombre, superficies: [...torre.superficies, vuelta] },
    { nombre: textos.casa.nombre, superficies: casa },
    { nombre: textos.agua.nombre, superficies: agua },
    { nombre: textos.meridiano.nombre, superficies: [...globo, cartel] },
    { nombre: textos.colada.nombre, superficies: lenguas },
    { nombre: textos.arucas.nombre, superficies: piedras },
    { nombre: textos.muelle.nombre, superficies: [...muelle, costa] },
  ];
  // El puntero y el recorte de cámara deben usar las mismas superficies,
  // desde la pila de sillares hasta los aros de hierro del monumento.
  const recortables = [roca, pared];
  for (const hito of hitos) for (const superficie of hito.superficies) {
    if (superficie.material instanceof T.MeshStandardMaterial) recortables.push(superficie.material);
  }
  return {
    recortables, hitos,
    amarres: [[1, -28, 12, 0.72], [0, 29, 22, -0.49], [2, 43.26, 13.93, 0.14]],
    enSeco: [[2, 44.33, 1.187, 1.682, -1.571]],
    actualizar(_dt, tiempo, _pos, _habla, _avisar, reducir, _fase, _viajero, _detalle, noche) {
      torre.girar(tiempo, noche ?? 0, reducir);
    },
  };
}
