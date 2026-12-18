import { describe, expect, it } from 'vitest';
import { MeshStandardMaterial } from 'three';
import type { Taller } from '../src/puerto/maqueta';
import { terreno } from '../src/puerto/sitios/terreno';
import { GOLFO } from '../src/data/dialogos';
import { CHARCOS, DESCANSO, ORILLA, PASEO, rebajarMaceta, TERRAZA } from '../src/puerto/sitios/maceta-plano';
import { ejeSendero, MIRADORES, SEMIANCHO, SUELOS_SENDERO } from '../src/puerto/sitios/sendero-plano';
import { ACCESO_MACETA, escalaDelPaseo, escaleraHotel, PORTAL } from '../src/puerto/sitios/frontera-plano';
import { cotaGolfo } from '../src/puerto/sitios/escarpe';
import { PUEBLOS } from '../src/data/pueblos';
import { alturaPaseo, enPuertaInterior, inicio, juntoALaMesa, rutaPuerto, sueloInterior, transitable, umbral } from '../src/puerto/paseo';

const pisa = (x: number, z: number) => transitable(x, z, 'frontera');
const alto = (x: number, z: number) => alturaPaseo(x, z, 'frontera');

describe('La Frontera (El Hierro)', () => {
  it('se pisa el paseo litoral y las explanadas, no los vasos ni los edificios', () => {
    expect(pisa(0, 3)).toBe(true); // paseo litoral
    expect(pisa(0, 0.3)).toBe(true); // carretera general
    expect(pisa(-80, 3)).toBe(true); // explanada de La Maceta
    expect(pisa(-58, 5)).toBe(true); // mirador Punta del Pozo
    expect(pisa(30, 1)).toBe(true); // plaza de Las Puntas
    expect(pisa(78, 0.5)).toBe(true); // Punta Grande, frente al hotel
    expect(pisa(-80, 6.5)).toBe(false); // vaso de una piscina
    expect(pisa(50, 2.8)).toBe(false); // ermita
    expect(pisa(78, 3.2)).toBe(false); // hotel Punta Grande
    expect(pisa(83, 2.5)).toBe(false); // restaurante
  });

  it('el paseo recorre de La Maceta al Hotel Punta Grande a ras de mar', () => {
    expect(alto(-80, 3)).toBeCloseTo(0.4, 1);
    expect(alto(0, 3)).toBeCloseTo(0.4, 1);
    expect(alto(78, 0.5)).toBeCloseTo(0.4, 1);
  });

  it('se llega del inicio a cada rincón, de oeste a este', () => {
    const { rincones } = PUEBLOS.frontera;
    for (const r of rincones) expect(rutaPuerto(inicio('frontera'), r, 'frontera').at(-1)).toEqual(r);
    // El recorrido avanza de La Maceta al hotel: los rincones quedan en orden a lo largo del eje x.
    const xs = rincones.map((r) => r.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
  });
});

describe('Las Puntas y el embarcadero', () => {
  const rincon = (nombre: string) => PUEBLOS.frontera.rincones.find(r => r.nombre === nombre)!;

  it('se cruza la calle General y se bordea el olivo hasta el umbral de San Juan', () => {
    const acera = rincon(GOLFO.ermita.nombre);
    expect(pisa(50.3, 5)).toBe(false); // olivo
    expect(pisa(54.57, 3.12)).toBe(false); // viviendas
    expect(pisa(26.3, 0.6)).toBe(false); // marquesina
    for (let z = 4.5; z < 12.35; z += 0.1) {
      expect(pisa(46.5, z)).toBe(true);
      expect(alto(46.5, z)).toBeCloseTo(0.4);
    }
    for (const desde of [rincon(GOLFO.plaza.nombre), { x: 54.5, z: 5.2 }, rincon(GOLFO.hotel)]) {
      const ruta = rutaPuerto(desde, acera, 'frontera');
      expect(ruta.at(-1)).toEqual(acera);
      expect(ruta.every(p => pisa(p.x, p.z))).toBe(true);
    }
    expect(acera.z).toBeGreaterThan(4.79);
    expect(acera.z).toBeLessThan(6.54);
  });

  it('el hotel queda entre dos ensenadas y se rodea por el pasillo lateral', () => {
    const hotel = rincon(GOLFO.hotel), grua = rincon(GOLFO.pescante);
    expect(PUEBLOS.frontera.nombre).toBe(GOLFO.hotel);
    expect(Math.hypot(inicio('frontera').x - hotel.x, inicio('frontera').z - hotel.z)).toBeLessThan(7);
    for (const x of [72, 89]) {
      expect(cotaGolfo(x, 6)).toBeLessThan(-1);
      expect(pisa(x, 6)).toBe(false);
    }
    // La antigua barrera cerraba también el centro de las escaleras.
    expect(pisa(80, 11)).toBe(true);
    expect(pisa(79.4, 11)).toBe(false);
    expect(pisa(81.3, 11)).toBe(false);
    expect(pisa(80.35, 9.95)).toBe(false);
    expect(pisa(84, 5)).toBe(true);
    for (const [a, b] of [[hotel, grua], [grua, hotel]]) {
      const ruta = rutaPuerto(a, b, 'frontera');
      expect(ruta.at(-1)).toEqual(b);
      expect(ruta.some(p => p.x > 83.44)).toBe(true);
    }
  });

  it('el toque del tercer peldaño y la tecla de salir no activan la placa ni la mesa', () => {
    const casa = PUEBLOS.frontera.casas.find(c => c.interior === 'coleccion')!;
    const placa = rincon(GOLFO.hotel);
    expect(escaleraHotel(80.333, 11.39)).toBe(true);
    expect(escaleraHotel(placa.x, placa.z)).toBe(false);
    for (const x of [-0.84, 0, 0.544, 0.84]) {
      expect(enPuertaInterior(x, 2.588)).toBe(true);
      expect(juntoALaMesa(x, 2.588, casa)).toBe(false);
    }
    expect(juntoALaMesa(1.13, 1, casa)).toBe(true);
  });

  it('sube los ocho peldaños por el centro hasta el umbral, también desde el sendero', () => {
    const casa = PUEBLOS.frontera.casas.find(c => c.interior === 'coleccion')!;
    const puerta = umbral(casa);
    expect(puerta.x).toBe(PORTAL.x);
    expect(pisa(puerta.x, puerta.z)).toBe(true);
    expect(alto(puerta.x, puerta.z)).toBeCloseTo(PORTAL.alto);
    for (let i = 0; i <= 8; i++) {
      const z = PORTAL.inicio + (PORTAL.rellano - PORTAL.inicio) * i / 8;
      expect(pisa(puerta.x, z)).toBe(true);
      expect(alto(puerta.x, z)).toBeCloseTo(0.4 + 0.16 * i);
    }
    for (const r of [inicio('frontera'), ...PUEBLOS.frontera.rincones]) {
      expect(rutaPuerto(r, puerta, 'frontera').at(-1)).toEqual(puerta);
      expect(rutaPuerto(puerta, r, 'frontera').at(-1)).toEqual(r);
    }
    for (const [x, z] of [[-2.52, -0.65], [2.43, 1], [3.07, -1.14]])
      expect(sueloInterior(x, z, casa)).toBe(false);
    for (const [x, z] of [[0, 2.71], [0, -1.93], [-1.17, -0.65], [1.18, 1], [1.18, -1.14]])
      expect(sueloInterior(x, z, casa)).toBe(true);
  });

  it('se puede hacer el recorrido de ida y vuelta hasta las piscinas sin cortar por el agua', () => {
    const hotel = rincon(GOLFO.hotel), charcos = rincon(GOLFO.maceta);
    for (const [a, b] of [[hotel, charcos], [charcos, hotel]]) {
      const ruta = rutaPuerto(a, b, 'frontera');
      expect(ruta.at(-1)).toEqual(b);
      let origen: { x: number; z: number } = a;
      for (const p of ruta) {
        const n = Math.ceil(12 * Math.hypot(p.x - origen.x, p.z - origen.z));
        for (let i = 1; i < n; i++) {
          const x = origen.x + (p.x - origen.x) * i / n, z = origen.z + (p.z - origen.z) * i / n;
          if (!pisa(x, z)) throw new Error(`Tramo fuera del sendero en (${x}, ${z})`);
        }
        origen = p;
      }
    }
  });
});

describe('La Maceta', () => {
  it('tiene entrada propia dentro de La Frontera y una ruta de vuelta a Las Puntas', () => {
    const { rincones } = PUEBLOS.frontera;
    const acceso = rincones.find(r => r.acceso === 'la-maceta')!;
    expect(acceso.nombre).toBe(GOLFO.maceta);
    expect(pisa(acceso.x, acceso.z)).toBe(true);
    for (const r of rincones.filter(r => r.x < -70)) {
      expect(rutaPuerto(acceso, r, 'frontera').at(-1)).toEqual(r);
    }
    const hotel = inicio('frontera');
    expect(rutaPuerto(acceso, hotel, 'frontera').at(-1)).toEqual(hotel);
  });

  it('llega al quiosco por la rampa y vuelve a los lavaderos sin pisar las mesas', () => {
    const { rincones } = PUEBLOS.frontera;
    const mesas = rincones.find(r => r.nombre === GOLFO.quiosco.nombre)!;
    expect(alto(mesas.x, mesas.z)).toBeCloseTo(TERRAZA);
    expect(alto(-66.31, 11.6)).toBeCloseTo(TERRAZA);
    expect(alto(-67.08, 11.6)).toBeCloseTo((PASEO + TERRAZA) / 2);
    expect(alto(-67.85, 11.6)).toBeCloseTo(PASEO);
    // Mismo meridiano, camino independiente bajo la baranda.
    expect(alto(-64.925, 6)).toBeCloseTo((PASEO + ORILLA) / 2);
    for (const z of [9.58, 13.56]) expect(pisa(mesas.x, z)).toBe(false);
    for (const x of [-82.5, -77.64]) expect(pisa(x, 11.46)).toBe(false);
    for (const nombre of [GOLFO.maceta, GOLFO.lavaderos.nombre, GOLFO.hotel]) {
      const sitio = rincones.find(r => r.nombre === nombre)!;
      for (const [a, b] of [[sitio, mesas], [mesas, sitio]]) {
        const ruta = rutaPuerto(a, b, 'frontera');
        expect(ruta.at(-1)).toEqual(b);
        expect(ruta.every(p => pisa(p.x, p.z))).toBe(true);
        // No se salta desde el borde al camino de abajo.
        expect(ruta.some(p => p.x <= -67.85 && p.z > 7.5)).toBe(true);
      }
    }
  });

  it('los tres vasos dejan paso por la Y y bloquean todos sus bordes', () => {
    expect(CHARCOS).toHaveLength(3);
    for (const vaso of CHARCOS) {
      vaso.forEach(([x, z], i) => {
        const [u, v] = vaso[(i + 1) % vaso.length];
        for (let j = 0; j < 20; j++) {
          const a = x + (u - x) * j / 20, b = z + (v - z) * j / 20;
          if (pisa(a, b) || rebajarMaceta(a, b, 0) > -0.5) throw new Error(`Borde de vaso en ${a}, ${b}`);
        }
      });
    }
    for (const [x, z] of [[-80, 3], [-82, 3.2], [-79.6, 7.94]]) expect(pisa(x, z)).toBe(true);
    for (const [x, z] of [[-80, 1], [-86, 5], [-80, 6], [-80, 11.5]]) expect(pisa(x, z)).toBe(false);
  });

  it('la bajada enlaza el aparcamiento con el rellano y los peldaños de la orilla', () => {
    expect(alto(-72.7, 11)).toBeCloseTo(PASEO);
    expect(alto(-72.7, 3.4)).toBeCloseTo(DESCANSO);
    expect(alto(-75, 4.6)).toBeCloseTo(ORILLA);
    for (const [x, z0, z1] of [[-72.7, 3.4, 11], [-75, 3.4, 4.6]]) {
      for (let z = z0; z < z1; z += 0.1) {
        expect(pisa(x, z)).toBe(true);
        expect(Math.abs(alto(x, z) - alto(x, z + 0.1))).toBeLessThan(0.05);
      }
    }
  });
});

describe('Sendero de Las Puntas a La Maceta', () => {
  it('mantiene un carril continuo sobre el picón de cada curva y cada cambio de rasante', () => {
    let anterior = 0.4;
    for (let i = 0; i <= 1640; i++) {
      const x = -62 + i * 0.05, { z, y } = ejeSendero(x);
      for (const q of [z - 0.79, z, z + 0.79]) {
        if (!pisa(x, q) || Math.abs(alto(x, q) - y) > 0.001) throw new Error('Curva sin apoyo en ' + x);
      }
      if (Math.abs(y - anterior) > 0.013) throw new Error('Desnivel en ' + x);
      anterior = y;
    }
    expect(alto(-43, 1.8)).toBeGreaterThan(1.9);
    expect(pisa(-37, 0)).toBe(false);
  });

  it('las esquinas de los rectángulos de marcha quedan dentro de las dos paredes', () => {
    for (const { r, eje } of SUELOS_SENDERO) {
      if (!eje) continue;
      for (const x of [r[0], r[2]]) for (const z of [r[1], r[3]]) {
        expect(Math.abs(z - ejeSendero(x).z)).toBeLessThan(SEMIANCHO - 0.24);
      }
    }
  });

  it('cada tarima tiene acceso desde tierra y termina antes de la rompiente', () => {
    expect(MIRADORES).toHaveLength(8);
    for (const { x, y, borde, fondo, parada } of MIRADORES) {
      expect(PUEBLOS.frontera.rincones).toContainEqual(parada);
      expect(alto(x, parada.z)).toBeCloseTo(y);
      expect(pisa(x, borde - fondo)).toBe(false);
      const acceso = { x, z: borde + 1.34 };
      expect(rutaPuerto(acceso, parada, 'frontera')).toEqual([parada]);
      expect(rutaPuerto(parada, acceso, 'frontera')).toEqual([acceso]);
    }
    expect(pisa(35, -11.31)).toBe(false);
    expect(pisa(50, 4.56)).toBe(false);
  });
});

describe('Continuar en el extremo visitado', () => {
  const rincon = (nombre: string) => PUEBLOS.frontera.rincones.find(r => r.nombre === nombre)!;
  it('guarda el inicio del sendero aunque se vaya directo del mirador al pescante', () => {
    const acceso = rincon(GOLFO.maceta).acceso;
    expect(acceso).toBe(ACCESO_MACETA);
    let ultima = acceso;
    for (const nombre of [GOLFO.mirador, GOLFO.hotel, GOLFO.pescante]) {
      const x = rincon(nombre).x;
      expect(escalaDelPaseo(x, acceso)).toBeUndefined();
      ultima = escalaDelPaseo(x, ultima);
      expect(ultima).toBeUndefined();
    }
    for (const nombre of [GOLFO.terrazas, GOLFO.dragon, GOLFO.merendero, GOLFO.maceta])
      expect(escalaDelPaseo(rincon(nombre).x)).toBe(acceso);
  });

  it('mantiene el último extremo en la rampa y en todos los miradores intermedios', () => {
    for (const x of [-66, -63, 23, 50, 67, 74, ...MIRADORES.map(m => m.x)]) {
      for (const escala of [undefined, ACCESO_MACETA])
        expect(escalaDelPaseo(x, escala)).toBe(escala);
    }
  });
});

it('al alejarse del paseo alto la ladera recupera su propia cota', () => {
  const t = { azar: () => 0.5, superficie() {} } as unknown as Taller;
  const roca = new MeshStandardMaterial();
  const cota = terreno(t, 'frontera', [-79, 14, -77, 20], () => -2, roca);
  const borde = 14.8;
  expect(cota(-78, borde)).toBeCloseTo(PASEO - 0.1);
  expect(cota(-78, borde + 0.9)).toBeCloseTo(PASEO - 0.1);
  expect(cota(-78, borde + 2.65)).toBeCloseTo((PASEO - 0.1 - 2) / 2);
  expect(cota(-78, borde + 4.4)).toBeCloseTo(-2);
  expect(cota(-78, borde + 6)).toBeCloseTo(-2);
  roca.dispose();
});
