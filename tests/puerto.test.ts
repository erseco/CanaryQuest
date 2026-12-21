import { describe, expect, it } from 'vitest';
import { INICIO, PASTOR, alturaPaseo, rutaPuerto, transitable } from '../src/puerto/paseo';

describe('paseo de Mogán', () => {
  it('se puede llegar al pastor desde el muelle sin pisar el canal', () => {
    let anterior = INICIO;
    const ruta = rutaPuerto(INICIO, PASTOR);
    expect(ruta.at(-1)).toEqual(PASTOR);
    for (const punto of ruta) {
      for (let i = 0; i <= 20; i++) {
        expect(
          transitable(
            anterior.x + ((punto.x - anterior.x) * i) / 20,
            anterior.z + ((punto.z - anterior.z) * i) / 20,
          ),
        ).toBe(true);
      }
      anterior = punto;
    }
    expect(alturaPaseo(0, 1)).toBeGreaterThan(alturaPaseo(2.2, 1));
    expect(rutaPuerto(INICIO, { x: 0, z: 3 })).toEqual([]);
  });
});

import { PUEBLOS } from '../src/data/pueblos';
import { camino, inicio, muelle, umbral } from '../src/puerto/paseo';
import { destinosDesde } from '../src/sistemas/viajes';
import { sueloInterior } from '../src/puerto/interior';
import { VASOS } from '../src/puerto/sitios/caleta-plano';
for (const pueblo of Object.keys(PUEBLOS) as (keyof typeof PUEBLOS)[]) {
  it('comunica todas las puertas, el camino y el embarcadero de ' + pueblo, () => {
    const { casas, rincones, salidas } = PUEBLOS[pueblo];
    const destinos = [
      ...casas.map(umbral),
      ...rincones,
      ...(salidas.tierra ? [camino(pueblo)] : []),
      ...(salidas.mar ? [muelle(pueblo)] : []),
    ];
    let origen = inicio(pueblo);
    for (const destino of destinos) {
      const ruta = rutaPuerto(origen, destino, pueblo);
      expect(ruta.at(-1)).toEqual(destino);
      for (const p of ruta) {
        for (let i = 0; i <= 100; i++)
          expect(
            transitable(
              origen.x + ((p.x - origen.x) * i) / 100,
              origen.z + ((p.z - origen.z) * i) / 100,
              pueblo,
            ),
          ).toBe(true);
        origen = p;
      }
    }
    expect(PUEBLOS[pueblo].casas.every((c) => !transitable(c.x, c.z, pueblo))).toBe(true);
  });
}
it('sale de una esquina aunque falten las cuatro celdas vecinas y vuelve a pie al mismo lugar', () => {
  const puntos = {
    guinea: { x: 7.268329321306113, z: 5.693613904877339 },
    mogan: { x: -6.1799, z: -3.7701 },
    'la-restinga': { x: -5.7, z: -2.8229 },
    'la-caleta': { x: -21.5001, z: 7.1901 },
    'puerto-del-rosario': { x: 24.3999, z: -13.5099 },
    agaete: { x: -45.5099, z: -3.7001 },
    triana: { x: -4.2001, z: -14.0099 },
  };
  for (const id of Object.keys(puntos) as (keyof typeof puntos)[]) {
    const esquina = puntos[id];
    expect(transitable(esquina.x, esquina.z, id), id).toBe(true);
    for (const [a, b] of [[esquina, inicio(id)], [inicio(id), esquina]]) {
      const ruta = rutaPuerto(a, b, id);
      expect(ruta.at(-1), id).toEqual(b);
      let previo = a;
      for (const punto of ruta) {
        const partes = Math.ceil(Math.hypot(punto.x - previo.x, punto.z - previo.z) / 0.02);
        for (let i = 1; i <= partes; i++) {
          const x = previo.x + (punto.x - previo.x) * i / partes;
          const z = previo.z + (punto.z - previo.z) * i / partes;
          if (!transitable(x, z, id)) throw new Error(id + ' atraviesa una pared');
        }
        previo = punto;
      }
    }
  }
  for (const objetivo of [camino('guinea'), umbral(PUEBLOS.guinea.casas[0]), ...PUEBLOS.guinea.rincones])
    expect(rutaPuerto(puntos.guinea, objetivo, 'guinea').at(-1)).toEqual(objetivo);
});

it('la esquina detrás del parapeto de La Maceta no admite un destino aislado', () => {
  const borde = { x: -87.705, z: 8.31 };
  expect(transitable(borde.x, borde.z, 'frontera')).toBe(false);
  expect(rutaPuerto(inicio('frontera'), borde, 'frontera')).toEqual([]);
});

it('en La Caleta comprueba el primer paso desde la posición exacta aunque conozca la celda', () => {
  const hasta = { x: -6.6, z: 22.2 };
  const centro = { x: 6, z: 10.5 };
  const esquina = { x: 5.74, z: 10.25 };
  // Al salir desde el centro se pasa por (5.5, 10.5). Desde la esquina,
  // aprovechar su salida hacia el oeste cortaría la pared.
  for (const desde of [centro, esquina, centro]) {
    const ruta = rutaPuerto(desde, hasta, 'la-caleta');
    expect(ruta.at(-1)).toEqual(hasta);
    let anterior = desde;
    for (const punto of ruta) {
      const n = Math.ceil(Math.hypot(punto.x - anterior.x, punto.z - anterior.z) * 100);
      for (let i = 0; i < n; i++) {
        const x = anterior.x + (punto.x - anterior.x) * i / n;
        const z = anterior.z + (punto.z - anterior.z) * i / n;
        if (!transitable(x, z, 'la-caleta')) throw new Error(`La ruta cruza una pared en ${x}, ${z}`);
      }
      anterior = punto;
    }
  }
});

it('desde el margen transitable de Orchilla se vuelve sin caer al nivel del mar', () => {
  const borde = { x: 12.005, z: -9 }; // 5 mm al este de la explanada
  const salida = inicio('orchilla');
  expect(transitable(borde.x, borde.z, 'orchilla')).toBe(true);
  expect(alturaPaseo(borde.x, borde.z, 'orchilla')).toBeCloseTo(5.52);
  expect(rutaPuerto(borde, salida, 'orchilla').at(-1)).toEqual(salida);
  expect(rutaPuerto(salida, borde, 'orchilla').at(-1)).toEqual(borde);
  expect(rutaPuerto(salida, { x: 12.02, z: -9 }, 'orchilla')).toEqual([]);
  expect(alturaPaseo(33.005, 5.57, 'orchilla')).toBe(2.48); // al pie de la rampa
  expect(alturaPaseo(26.55, 7.305, 'orchilla')).toBeCloseTo(3.4475, 8); // margen en plena cuesta
  expect(alturaPaseo(8.25, -3.495, 'agaete')).toBeCloseTo(-0.7, 8);
  expect(alturaPaseo(-55.005, 24.8, 'dunas')).toBeCloseTo(0.3);
});

it('la holgura de los suelos no ensancha el acceso a través de obstáculos', () => {
  // La basa se adosa a la casa de los torreros. Cruzar de oeste a este
  // obliga a rodear los dos edificios y salir al patio entre ambos.
  const inicioFaro = { x: -6.74, z: -9 };
  const fin = { x: 2.66, z: -9 };
  const ruta = rutaPuerto(inicioFaro, fin, 'orchilla');
  expect(ruta.length).toBeGreaterThan(1);
  expect(ruta.at(-1)).toEqual(fin);
  expect(rutaPuerto(inicioFaro, { x: -6.729, z: -9 }, 'orchilla')).toEqual([]);
});

it('Mogán llega hasta la playa y el espigón sin pisar el agua', () => {
  expect(transitable(-23, 1.6)).toBe(true); // arena
  expect(transitable(-23, 6)).toBe(false); // mar frente a la playa
  expect(transitable(24.9, 12)).toBe(true); // punta del espigón
  expect(transitable(22, 8)).toBe(false); // agua junto al espigón
  expect(transitable(16.6, -2)).toBe(false); // segundo canal
  expect(transitable(16.6, 1)).toBe(true); // su puente
  expect(alturaPaseo(16.6, 1)).toBeGreaterThan(0.3);
  expect(alturaPaseo(-23, 4)).toBeLessThan(-0.5); // la arena baja hacia la orilla
});
it('Agaete lleva del paseo al Dedo de Dios y al ferry sin pisar el agua', () => {
  const pisa = (x: number, z: number) => transitable(x, z, 'agaete');
  expect(pisa(-9, 6)).toBe(true); // paseo de la playa
  expect(pisa(-20, 15)).toBe(true); // dique
  expect(pisa(28, 15)).toBe(true); // morro del dique
  expect(pisa(8.8, 8)).toBe(true); // contradique de la dársena
  expect(pisa(5, 0.75)).toBe(true); // muelle viejo
  expect(pisa(10, -5)).toBe(true); // playa de las Nieves
  expect(pisa(-34, 2)).toBe(true); // las Salinas
  expect(pisa(-43, 3.5)).toBe(false); // una de sus piscinas
  expect(pisa(4, 8)).toBe(false); // agua de la dársena
  expect(pisa(18, 11)).toBe(false); // el ferry amarrado
  expect(pisa(22.6, -1.6)).toBe(false); // el Dedo de Dios, en el agua
  expect(pisa(0, 20)).toBe(false); // mar abierto tras el dique
  expect(alturaPaseo(10, -4, 'agaete')).toBeLessThan(alturaPaseo(10, -6.5, 'agaete')); // los callaos bajan al mar
  const { inicio, embarcadero, rincones } = PUEBLOS.agaete;
  const dedo = rincones.find((r) => r.nombre === 'Dedo de Dios')!;
  // Al Dedo de Dios se llega rodeando la bahía por la plaza de la ermita y la playa.
  const alDedo = rutaPuerto(inicio!, dedo, 'agaete');
  expect(alDedo.at(-1)).toEqual(dedo);
  expect(alDedo.some((p) => p.z < -3.5)).toBe(true);
  expect(rutaPuerto(inicio!, embarcadero!, 'agaete').at(-1)).toEqual(embarcadero);
});
it('en Agaete queda un paso continuo entre el pretil y los dos barquillos de la playa', () => {
  for (const [x, z] of [[-4.35, 3.73], [-4.69, 7.87], [-7.05, 2.7], [-2, -5]])
    expect(transitable(x, z, 'agaete')).toBe(false);
  const destino = { x: -6.3, z: 9.1 };
  expect(rutaPuerto(inicio('agaete'), destino, 'agaete').at(-1)).toEqual(destino);
  expect(rutaPuerto(destino, inicio('agaete'), 'agaete').at(-1)).toEqual(inicio('agaete'));
});

it.each([
  ['agaete', { x: -5.5, z: -1.5 }, { x: 6, z: -5.3 }],
  ['las-canteras', { x: -8, z: 1.6 }, { x: -50.8, z: 2.6 }],
  ['dunas', { x: 8.67, z: -5.18 }, { x: 14, z: 8 }],
] as const)('los accesos a la arena de %s evitan los saltos laterales', (pueblo, desde, destino) => {
  const ruta = rutaPuerto(desde, destino, pueblo);
  expect(ruta.at(-1)).toEqual(destino);
  let a = desde as { x: number; z: number };
  let h = alturaPaseo(a.x, a.z, pueblo);
  for (const b of ruta) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.06);
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const siguiente = alturaPaseo(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, pueblo);
      expect(Math.abs(siguiente - h)).toBeLessThan(0.35);
      h = siguiente;
    }
    a = b;
  }
});

it('La Restinga se recorre de la avenida al dique sin cruzar la bahía', () => {
  const pisa = (x: number, z: number) => transitable(x, z, 'la-restinga');
  expect(pisa(-10, 2)).toBe(true); // avenida
  expect(pisa(-10, 12)).toBe(false); // agua de la bahía
  expect(pisa(1.2, 15)).toBe(true); // pantalán
  expect(pisa(8, 6)).toBe(true); // playa
  expect(pisa(-18, 12)).toBe(true); // muelle viejo
  expect(pisa(0, 28)).toBe(true); // dique
  expect(pisa(0, 32)).toBe(false); // escollera, al otro lado del muro
  expect(pisa(27, 9)).toBe(false); // barcos en seco del varadero
  expect(alturaPaseo(1.2, 15, 'la-restinga')).toBeLessThan(-0.5); // el pantalán flota bajo el muelle
  expect(alturaPaseo(8, 8, 'la-restinga')).toBeLessThan(alturaPaseo(8, 5, 'la-restinga'));
  // Del arranque a la punta del dique hay que rodear por la explanada del puerto.
  const ruta = rutaPuerto(INICIO, { x: -21, z: 28 }, 'la-restinga');
  expect(ruta.at(-1)).toEqual({ x: -21, z: 28 });
  expect(ruta.some((p) => p.x >= 13)).toBe(true);
});
it('La Caleta se pasea por los bordes de los vasos y sus caminos sin meterse en el agua', () => {
  const pisa = (x: number, z: number) => transitable(x, z, 'la-caleta');
  // Bordes de los tres vasos, del lado de la plataforma.
  for (const [x, z] of [
    [0.5, 4.4], // vaso alto, por el oeste
    [9.1, 8.5], // y por el este, bajo el mirador
    [-4.1, 17.5], // vaso grande de abajo
    [-1.5, 19.6],
    [5.9, 12.3], // vaso pequeño
  ])
    expect(pisa(x, z)).toBe(true);
  // El agua de cada vaso y el mar no se pisan.
  for (const vaso of VASOS) {
    const cx = vaso.reduce((s, [x]) => s + x, 0) / vaso.length,
      cz = vaso.reduce((s, [, z]) => s + z, 0) / vaso.length;
    expect(pisa(cx, cz)).toBe(false);
  }
  expect(pisa(0, 30)).toBe(false);
  expect(pisa(20, 14)).toBe(false);
  // Caminos: aparcamiento, carretera, mirador, paseo de la orilla, barandilla y escalera al mar.
  for (const [x, z] of [
    [-19, 9.5],
    [0, -9.8],
    [11.6, 4],
    [14.5, 4.5],
    [22, 10.4],
    [33.4, 7],
    [-6.6, 22.2],
  ])
    expect(pisa(x, z)).toBe(true);
  expect(pisa(-9.7, 8.5)).toBe(false); // jardinera
  expect(alturaPaseo(0.5, 4.4, 'la-caleta')).toBeGreaterThan(alturaPaseo(-1.5, 19.6, 'la-caleta'));
  expect(alturaPaseo(11.6, 4, 'la-caleta')).toBeGreaterThan(1.5); // azotea del mirador
  // Desde el inicio se llega a cada rincón sin salirse de lo pisable.
  for (const rincon of PUEBLOS['la-caleta'].rincones) {
    let desde = inicio('la-caleta');
    const ruta = rutaPuerto(desde, rincon, 'la-caleta');
    expect(ruta.at(-1)).toEqual(rincon);
    for (const p of ruta) {
      for (let i = 0; i <= 50; i++)
        expect(pisa(desde.x + ((p.x - desde.x) * i) / 50, desde.z + ((p.z - desde.z) * i) / 50)).toBe(true);
      desde = p;
    }
  }
});
it('da acceso a la salida de la habitación y al ferry de regreso', () => {
  expect(sueloInterior(0, 2.7)).toBe(true);
  expect(sueloInterior(2.7, -0.6)).toBe(false);
  expect(destinosDesde('gc-agaete').some((d) => d.terminal.id === 'tf-santa-cruz')).toBe(true);
  expect(destinosDesde('tf-santa-cruz').some((d) => d.terminal.id === 'gc-agaete')).toBe(true);
});
it('Las Palmas: la plaza y las calles de Vegueta se pisan, los edificios no, y se llega a cada rincón', () => {
  const pueblo = 'las-palmas';
  const pisa = (x: number, z: number) => transitable(x, z, pueblo);
  expect(pisa(0, 6)).toBe(true); // plaza de Santa Ana
  expect(pisa(16, 0)).toBe(true); // calle Obispo Codina, ante la catedral
  expect(pisa(-20, 12.5)).toBe(true); // calle del Castillo
  expect(pisa(-17.8, 6)).toBe(true); // soportal de las Casas Consistoriales
  expect(pisa(25, 16)).toBe(true); // calle del Espíritu Santo
  expect(pisa(40, 5)).toBe(false); // pilar del Pilar Nuevo
  expect(pisa(26, 6)).toBe(false); // naves de la catedral
  expect(pisa(-22, 6)).toBe(false); // Casas Consistoriales
  expect(pisa(6, -4)).toBe(false); // Palacio Episcopal
  expect(pisa(40, -2)).toBe(false); // Casa de Colón
  expect(pisa(13, 3)).toBe(false); // pedestales de los perros
  expect(alturaPaseo(0, 6, pueblo)).toBeGreaterThan(0.1); // la plaza está un escalón por encima
  // Se camina como en la vista: paso a paso, primero en x y luego en z, dando por alcanzado
  // cada punto de la ruta a menos de 8 mm. Con varios largos de paso, como a distintos fotogramas
  // por segundo, alguno se detiene justo antes de una esquina entre dos suelos.
  const caminar = (desde: { x: number; z: number }, hasta: { x: number; z: number }, zancada: number) => {
    const pos = { ...desde },
      ruta = rutaPuerto(desde, hasta, pueblo);
    for (let i = 0; i < 20000 && ruta.length; i++) {
      const dx = ruta[0].x - pos.x,
        dz = ruta[0].z - pos.z,
        largo = Math.hypot(dx, dz);
      if (largo < 0.008) {
        ruta.shift();
        continue;
      }
      const paso = Math.min(largo, zancada);
      if (transitable(pos.x + (dx / largo) * paso, pos.z, pueblo)) pos.x += (dx / largo) * paso;
      if (transitable(pos.x, pos.z + (dz / largo) * paso, pueblo)) pos.z += (dz / largo) * paso;
    }
    return Math.hypot(pos.x - hasta.x, pos.z - hasta.z);
  };
  const { rincones } = PUEBLOS[pueblo];
  for (const zancada of [0.031, 0.047, 0.059, 0.067, 0.083, 0.097, 0.113]) {
    for (const r of rincones) expect(caminar(inicio(pueblo), r, zancada), r.nombre).toBeLessThan(0.01);
    // También de un extremo a otro: de la Casa de Colón a la plazoleta del Espíritu Santo.
    expect(caminar(rincones.at(-1)!, rincones.at(-2)!, zancada)).toBeLessThan(0.01);
  }
});
