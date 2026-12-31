import * as T from 'three';
import { CAMISAS, PERSONAJES, type Atuendo } from '../sistemas/Viajero';
import type { persona } from './persona';
import { tallerDePiezas } from './piezas';

/** La camisa y las mangas comparten malla con las manos y la mochila. */
export function prepararRopa(modelo: ReturnType<typeof persona>) {
  const tela = new T.Color(CAMISAS.mar);
  // Identificar los vértices una sola vez, antes de cambiar los colores del modelo.
  const paleta = {
    camisa: [CAMISAS.mar], piel: [PERSONAJES.airam.piel, '#edab74'],
    pelo: [PERSONAJES.airam.pelo, '#633921', '#673922', '#804023'],
  };
  type Zona = keyof typeof paleta;
  const zonas = (Object.keys(paleta) as Zona[]).map(zona => ({
    zona, tonos: paleta[zona].map(hex => new T.Color(hex).toArray().map(Math.fround)),
  }));
  const partes: { zona: Zona; colores: T.BufferAttribute; indices: number[] }[] = [];
  modelo.traverse(o => {
    if (!(o instanceof T.Mesh)) return;
    const colores = o.geometry.getAttribute('color') as T.BufferAttribute;
    for (const { zona, tonos } of zonas) {
      const indices = [];
      for (let i = 0; i < colores.count; i++) {
        if (tonos.some(([r, g, b]) => colores.getX(i) === r && colores.getY(i) === g && colores.getZ(i) === b)) indices.push(i);
      }
      if (indices.length) partes.push({ zona, colores, indices });
    }
  });
  const { pieza, reunir, bola } = tallerDePiezas();
  const gafas = new T.Group(), sombrero = new T.Group();
  modelo.cabeza.add(gafas, sombrero);
  const montura = '#2c2127';
  pieza(montura, 0, 0.024, 0.287, 0.112, 0.026, 0.023);
  for (const l of [-1, 1]) {
    pieza(montura, l * 0.265, 0.026, 0.13, 0.028, 0.03, 0.284, undefined, 0, -l * 0.32);
    pieza(montura, l * 0.119, 0.009, 0.266, 0.21, 0.173, 0.076, bola, 0, l * 0.22);
    pieza('#164a5b', l * 0.119, 0.009, 0.281, 0.185, 0.139, 0.068, bola, 0, l * 0.22);
    pieza('#9adde0', l * 0.119 - 0.024, 0.037, 0.309, 0.056, 0.017, 0.014, undefined, 0, l * 0.22, 0.54);
  }
  reunir(gafas);
  const palma = new T.CylinderGeometry(0.44, 0.52, 1, 16);
  pieza('#c78232', 0, 0.179, 0, 1.03, 0.049, 0.99, palma);
  pieza('#ffdc83', 0, 0.201, 0, 1.08, 0.039, 1.02, palma);
  pieza('#ebb354', 0, 0.321, -0.01, 0.696, 0.247, 0.679, palma);
  pieza('#1d737b', 0, 0.257, -0.01, 0.709, 0.094, 0.691, palma);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    pieza('#ea513d', 0.297 + 0.064 * Math.cos(a), 0.267 + 0.064 * Math.sin(a), 0.21, 0.109, 0.116, 0.085, bola);
  }
  pieza('#ffdc66', 0.3, 0.267, 0.254, 0.072, 0.072, 0.068, bola);
  reunir(sombrero);
  const gorro = new T.Group(), abrigo = new T.Group();
  modelo.cabeza.add(gorro);
  modelo.cabeza.parent!.add(abrigo);
  const lana = '#aa283a', borde = '#ffdb8d';
  pieza(lana, 0, 0.286, -0.02, 0.76, 0.48, 0.722, new T.IcosahedronGeometry(0.5, 1));
  pieza('#d9473c', 0, 0.193, 0, 0.735, 0.164, 0.714, palma);
  pieza(borde, 0, 0.182, 0, 0.733, 0.041, 0.736, palma);
  pieza('#fff5cc', 0, 0.54, -0.04, 0.206, 0.19, 0.198, bola);
  reunir(gorro);
  for (let i = 0; i < 4; i++) {
    pieza(i % 2 ? '#273e65' : '#2c5077', 0, 0.057 + 0.103 * i, 0, 0.601, 0.124, 0.597, palma);
  }
  pieza(borde, 0, 0.203, 0.298, 0.019, 0.39, 0.028);
  pieza(lana, 0, 0.436, 0, 0.694, 0.174, 0.67, palma);
  pieza(borde, 0, 0.417, 0, 0.739, 0.032, 0.715, palma);
  pieza('#ca3843', 0.105, 0.288, 0.342, 0.14, 0.315, 0.067, undefined, -0.057, 0, 0.255);
  pieza(borde, 0.134, 0.184, 0.349, 0.145, 0.035, 0.073, undefined, -0.057, 0, 0.255);
  reunir(abrigo);
  const peinados = new Map<string, T.Group>();
  for (const [id, { peinado, pelo }] of Object.entries(PERSONAJES)) {
    if (peinado === 'corto') continue;
    const grupo = new T.Group();
    if (peinado === 'coletas') {
      for (const l of [-1, 1]) {
        pieza(pelo, l * .306, .054, -.142, .335, .394, .365, bola);
        pieza('#ffca55', l * .25, .075, -.088, .115, .29, .287, bola);
      }
    } else if (peinado === 'rizos') {
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        pieza(pelo, .243 * Math.cos(a), .195, .21 * Math.sin(a), .243, .277, .235, bola);
      }
    } else {
      for (const l of [-1, 1]) pieza(pelo, l * .237, -.046, -.052, .225, .641, .401, bola);
      pieza(pelo, 0, -.078, -.211, .605, .625, .34, bola);
    }
    reunir(grupo);
    modelo.cabeza.add(grupo);
    peinados.set(id, grupo);
  }
  return (a: Atuendo) => {
    const id = a.personaje ?? 'airam';
    for (const [nombre, grupo] of peinados) grupo.visible = nombre === id;
    const tonos = { ...PERSONAJES[id], camisa: a.abrigo ? '#2c5077' : CAMISAS[a.camisa] };
    for (const { zona, colores, indices } of partes) {
      const color = tela.set(tonos[zona]);
      for (const i of indices) colores.setXYZ(i, color.r, color.g, color.b);
      colores.needsUpdate = true;
    }
    gafas.visible = a.gafas;
    sombrero.visible = a.sombrero;
    abrigo.visible = !!a.abrigo;
    gorro.visible = !!a.gorro;
  };
}
