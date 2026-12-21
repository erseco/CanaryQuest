import { beforeEach, describe, expect, it, vi } from 'vitest';
import { alAgua, ID_APAREJOS, origenCesto } from '../src/sistemas/Barquilla';
import { ALBUM, ESPECIES, silueta } from '../src/sistemas/Fotosub';
import { SaveManager, type Partida } from '../src/sistemas/SaveManager';
import { RELOJ } from '../src/sistemas/Reloj';
import { MARCAPAGINAS, comienzo } from '../src/sistemas/Libro';
import { TOTAL_AMARRES, VAPOR } from '../src/sistemas/Remolque';
import { CASA, Mamposteria } from '../src/sistemas/Mamposteria';
import { CAMELLO } from '../src/sistemas/Hilera';
import { FAROL } from '../src/sistemas/Linterna';
import { LAMINA, PARADAS } from '../src/sistemas/TuboGuinea';
import { LAGARTO, SOLANAS } from '../src/sistemas/Solana';
import { PANUELO } from '../src/sistemas/Colada';
import { CAMPANA, ORDENES } from '../src/sistemas/Correo';
import { PIEZAS, POSTAL } from '../src/sistemas/Postal';
import { FLETES, MANIFIESTO } from '../src/sistemas/Pescante';
import { ID_JULAN, origenDibujo, empezarTizon, saltoTizon, moverLuz } from '../src/sistemas/Tizon';
import { AjustesStore } from '../src/sistemas/Ajustes';

// Stub mínimo de localStorage para entorno Node.
const almacen = new Map<string, string>();
(globalThis as Record<string, unknown>).localStorage = {
  getItem: (k: string) => almacen.get(k) ?? null,
  setItem: (k: string, v: string) => void almacen.set(k, String(v)),
  removeItem: (k: string) => void almacen.delete(k),
  clear: () => almacen.clear(),
};

beforeEach(() => almacen.clear());

describe('SaveManager', () => {
  it('mantiene la escala del mapa al recuperar el paseo entre el hotel y las piscinas', () => {
    const p: Partida = { ...SaveManager.nueva(), pueblo: 'frontera', islaActual: 'el-hierro', escala: 'la-maceta' };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.pasoLitoral).toBeUndefined();
    const paso = { x: -66, z: 6.04, destino: 'hotel' as const };
    SaveManager.guardar({ ...p, pasoLitoral: paso });
    expect(SaveManager.cargar()).toMatchObject({ escala: p.escala, pasoLitoral: paso });
    for (const dato of [null, 1, [], { x: 50, z: 2.8 }, { x: '11', z: 1 }, { x: 0, z: -16 }]) {
      SaveManager.guardar({ ...p, pasoLitoral: dato } as unknown as Partida);
      const vuelta = SaveManager.cargar()!;
      expect(vuelta.escala).toBe(p.escala);
      expect(vuelta.pasoLitoral).toBeUndefined();
    }
    SaveManager.guardar({ ...p, pasoLitoral: { ...paso, destino: 'otro' } } as unknown as Partida);
    expect(SaveManager.cargar()?.pasoLitoral).toEqual({ x: -66, z: 6.04 });
  });

  it('reanuda media subida y reconoce a quien ya había llegado a La Rambleta', () => {
    const p = SaveManager.nueva();
    SaveManager.guardar({ ...p, mapaTeide: 1 });
    expect(SaveManager.cargar()?.mapaTeide).toBe(1);
    SaveManager.guardar({ ...p, mapaTeide: 3 } as unknown as Partida);
    expect(SaveManager.cargar()?.mapaTeide).toBeUndefined();
    SaveManager.guardar({ ...p, pueblo: 'teide', islaActual: 'tenerife' });
    expect(SaveManager.cargar()?.mapaTeide).toBe(2);
    SaveManager.guardar({ ...p, inventario: ['sol-de-madera'] });
    expect(SaveManager.cargar()?.mapaTeide).toBe(2);
  });

  it('guarda el aspecto y recuerda cada lugar visitado una sola vez', () => {
    const p = SaveManager.nueva();
    p.visitas = ['mogan', 'agaete', 'teror', 'mogan'];
    p.postal = 'agaete';
    p.selladas = ['mogan', 'teide', 'mogan'];
    p.atuendo = { camisa: 'pino', gafas: true, sombrero: true };
    SaveManager.guardar(p);
    const copia = SaveManager.cargar()!;
    expect(copia.atuendo).toEqual(p.atuendo);
    expect(copia.postal).toBe('agaete');
    expect(copia.selladas).toEqual(['mogan']);
    expect(copia.visitas).toEqual(['mogan', 'agaete', 'teror']);
  });

  it('conserva los aparejos de Felo y recupera solo una posición navegable del mismo tramo', () => {
    const p = SaveManager.nueva();
    p.pueblo = 'caleta-de-sebo';
    p.islaActual = 'la-graciosa';
    const m = p.misiones[ID_APAREJOS] = { estado: 'activa', paso: 1, progreso: 1, origenes: [origenCesto(1)] };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.misiones[ID_APAREJOS].origenes).toEqual([origenCesto(0)]);
    const sitio = { ...alAgua(1, 4), x: 2, z: 13.369 };
    for (const mala of [{ ...sitio, x: 8.86 }, { ...sitio, recogidos: 2 }, { ...sitio, giro: Infinity }]) {
      p.barquilla = mala;
      SaveManager.guardar(p);
      const q = SaveManager.cargar()!;
      expect(q.barquilla).toBeUndefined();
      expect(q.misiones[ID_APAREJOS].progreso).toBe(1);
    }
    p.barquilla = sitio;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.barquilla).toMatchObject({ x: 2, z: 13.369, recogidos: 1, paladas: 4 });
    m.paso = 2;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.barquilla).toBeUndefined();
  });

  it('conserva los saltos y la luz de El Julan aunque hubiese una marca adelantada', () => {
    const p = SaveManager.nueva();
    p.misiones[ID_JULAN] = { estado: 'activa', paso: 1, progreso: 1, origenes: [origenDibujo(1)] };
    p.trazado = moverLuz(saltoTizon(empezarTizon(1), 1));
    SaveManager.guardar(p);
    const copia = SaveManager.cargar()!;
    expect(copia.misiones[ID_JULAN].origenes).toEqual([origenDibujo(0)]);
    expect(copia.trazado).toEqual(p.trazado);

    p.trazado.viaje.push(0);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.trazado).toBeUndefined();
    expect(SaveManager.cargar()?.misiones[ID_JULAN].progreso).toBe(1);

    p.misiones[ID_JULAN].progreso = 93;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.misiones[ID_JULAN].progreso).toBe(2);
  });

  it('solo conserva observaciones válidas mientras no se tenga la lente', () => {
    const p = SaveManager.nueva();
    p.buscador = { paso: 2, foco: 0, x: -3.64, y: 8.53 };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.buscador).toEqual(p.buscador);
    p.buscador.y = -31;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.buscador).toBeUndefined();
    p.buscador.y = 3;
    p.inventario.push('lente');
    SaveManager.guardar(p);
    const cargada = SaveManager.cargar();
    expect(cargada?.buscador).toBeUndefined();
    expect(cargada?.inventario).toEqual(['lente']);
  });
  it('mantiene una copia independiente al agotarse el espacio y reintenta la última escritura', () => {
    const p = SaveManager.nueva();
    SaveManager.guardar(p);
    const lleno = () => { throw new Error('Sin espacio'); };
    const persistente = localStorage;
    vi.stubGlobal('localStorage', { getItem: persistente.getItem, setItem: lleno, removeItem: lleno });
    try {
      p.inventario.push('postal-de-puntagrande');
      SaveManager.guardar(p);
      p.inventario.push('reloj-de-los-vencejos');
      expect(SaveManager.temporal()).toBe(true);
      expect(SaveManager.borrar()).toBe(false);
      expect(SaveManager.cargar()?.inventario).toEqual(['postal-de-puntagrande']);
      SaveManager.guardar(p);
      expect(SaveManager.cargar()?.inventario).toEqual(p.inventario);
    } finally {
      vi.unstubAllGlobals();
      SaveManager.guardar(p);
    }
    expect(SaveManager.temporal()).toBe(false);
    expect(JSON.parse(localStorage.getItem('canaryquest-partida')!)).toEqual(p);
    expect(SaveManager.cargar()).toEqual({ ...p, sellos: [...PIEZAS] });
  });

  it('no sobrescribe una partida anterior que no se pudo leer al arrancar', () => {
    const guardada = SaveManager.nueva();
    guardada.inventario.push('reloj-de-los-vencejos');
    SaveManager.guardar(guardada);
    const inicio = SaveManager.nueva();
    vi.stubGlobal('localStorage', undefined);
    try {
      expect(SaveManager.cargar()).toBeNull();
      SaveManager.guardar(inicio);
      expect(SaveManager.cargar()).toEqual(inicio);
    } finally {
      vi.unstubAllGlobals();
    }
    try {
      SaveManager.guardar(inicio);
      expect(SaveManager.temporal()).toBe(true);
      expect(SaveManager.borrar()).toBe(false);
      expect(JSON.parse(localStorage.getItem('canaryquest-partida')!)).toEqual(guardada);
      expect(SaveManager.cargar()).toEqual(inicio);
    } finally {
      localStorage.clear();
      SaveManager.borrar();
    }
  });

  it('recuerda la carga sin dar por terminada la mudada al recoger el tercer cesto', () => {
    const partida = { ...SaveManager.nueva(), pueblo: 'el-tamaduste', islaActual: 'el-hierro', callaos: 2 };
    for (const mudada of [1, 2, 3, 0, '1', -1, 4, 1.53, null, undefined]) {
      localStorage.setItem('canaryquest-partida', JSON.stringify({ ...partida, mudada }));
      const p = SaveManager.cargar()!;
      expect(p.mudada).toBe([1, 2, 3].includes(Number(mudada)) && typeof mudada === 'number' ? mudada : undefined);
      expect(p.callaos).toBe(2);
      expect(p.inventario).toEqual([]);
    }
  });

  it('conserva los demás tramos al reparar la partida de Lidia', () => {
    const p = SaveManager.nueva();
    const agaete = { fase: 'comparar' };
    const cargar = (tramoCanario: unknown) => {
      localStorage.setItem('canaryquest-partida', JSON.stringify({ ...p, tramoCanario }));
      return SaveManager.cargar()!;
    };
    expect(cargar('error').tramoCanario).toBeUndefined();
    expect(cargar({ mogan: null, agaete }).tramoCanario).toEqual({ agaete });
    const partida = cargar({ mogan: { fase: 'identificar', pistas: 9 }, agaete });
    expect(partida.tramoCanario).toEqual({ mogan: { fase: 'identificar', pistas: 0 }, agaete });
    const recuperada = cargar({ mogan: { fase: 'completada', destino: 'guardar' }, agaete });
    expect(recuperada.tramoCanario?.mogan).toEqual({ fase: 'soltar' });
    expect(recuperada.inventario).toEqual([]);
  });

  it('recupera la elección si la vieja ya se soltó con el premio recibido', () => {
    const p = SaveManager.nueva();
    p.inventario.push('catalejo-pescadora');
    p.tramoCanario = { mogan: { fase: 'completada', destino: 'soltar' } };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
  });

  it('sin partida guardada devuelve null', () => {
    expect(SaveManager.cargar()).toBeNull();
  });

  it('nueva() empieza en Gran Canaria con 3 corazones', () => {
    const p = SaveManager.nueva();
    expect(p.islaActual).toBe('gran-canaria');
    expect(p.corazones).toBe(3);
    expect(p.simbolos).toEqual([]);
  });

  it('guardar y cargar hace roundtrip completo', () => {
    const p: Partida = SaveManager.nueva();
    p.simbolos.push('gran-canaria');
    p.misiones['pastor-roque-nublo'] = { estado: 'activa', paso: 1, progreso: 2 };
    p.inventario.push('cabra');
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
  });

  it('conserva los oficios a medias y tolera una sección de oficios dañada', () => {
    const p = SaveManager.nueva();
    p.oficios = { red: [0, 1, 3], barro: [3] };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    almacen.set('canaryquest-partida', JSON.stringify({ ...p, oficios: 'incompleto' }));
    expect(SaveManager.cargar()).toEqual(SaveManager.nueva());
  });

  it('una misión mal formada no borra el resto ni inventa más rescates que el contador', () => {
    const valida = { estado: 'activa', paso: 1, progreso: 1 };
    const misiones = {
      legible: { ...valida, origenes: [5, null, '', 'dunas-4', 'dunas-4', 'dunas-3'] },
      futura: { ...valida, origenes: 22 },
      incompleta: null, error: { ...valida, paso: -5 },
    };
    almacen.set('canaryquest-partida', JSON.stringify({ ...SaveManager.nueva(), misiones }));
    expect(SaveManager.cargar()?.misiones).toEqual({
      legible: { ...valida, origenes: ['dunas-4'] }, futura: valida,
    });
  });

  it('conserva la descarga de la falúa y permite recuperar un manifiesto perdido', () => {
    const p = SaveManager.nueva();
    p.inventario.push('red');
    const ultima = FLETES.length;
    for (const fletes of [1, 2, ultima, 48, -1, 0.5]) {
      SaveManager.guardar({ ...p, fletes });
      expect(SaveManager.cargar()).toEqual({ ...p, fletes: [1, 2].includes(fletes) ? fletes : 0 });
    }
    p.inventario.push(MANIFIESTO);
    SaveManager.guardar({ ...p, fletes: ultima });
    expect(SaveManager.cargar()).toEqual({ ...p, fletes: ultima });
  });

  it('recuerda las fotos y permite recuperar el álbum si falta su entrega', () => {
    const p = SaveManager.nueva();
    const fotosub = ESPECIES.map((especie, t) => ({ especie, t, ...silueta(especie, t) }));
    SaveManager.guardar({ ...p, fotosub });
    expect(SaveManager.cargar()?.fotosub).toEqual(fotosub.slice(0, 2));
    SaveManager.guardar({ ...p, fotosub, inventario: [ALBUM] });
    expect(SaveManager.cargar()?.fotosub).toEqual(fotosub);
    localStorage.setItem('canaryquest-partida', JSON.stringify({ ...p, fotosub: [false, fotosub[1], fotosub[1]] }));
    expect(SaveManager.cargar()?.fotosub).toEqual([fotosub[1]]);
    localStorage.setItem('canaryquest-partida', JSON.stringify({ ...p, fotosub: { t: 1 } }));
    expect(SaveManager.cargar()).toEqual(p);
  });

  it('JSON corrupto devuelve null', () => {
    almacen.set('canaryquest-partida', '{esto no es json');
    expect(SaveManager.cargar()).toBeNull();
  });

  it('versión desconocida devuelve null', () => {
    almacen.set(
      'canaryquest-partida',
      JSON.stringify({ ...SaveManager.nueva(), version: 99 }),
    );
    expect(SaveManager.cargar()).toBeNull();
  });

  it('borrar() elimina la partida', () => {
    SaveManager.guardar(SaveManager.nueva());
    SaveManager.borrar();
    expect(SaveManager.cargar()).toBeNull();
  });
});

describe('Cuaderno de Ada', () => {
  it('guarda el último aro y descarta sólo el tramo inválido', () => {
    const p = SaveManager.nueva();
    p.silbo = { ronda: 1, trazo: [3, 2, 1, 0] };
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.silbo).toEqual(p.silbo);
    p.silbo.trazo.push(3);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.silbo?.trazo).toEqual([3, 2, 1, 0]);
    p.silbo.ronda = -5;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(SaveManager.nueva());
  });
});

describe('AjustesStore', () => {
  it('sin ajustes guardados usa los valores por defecto', () => {
    expect(AjustesStore.cargar()).toEqual({ volumen: 1, musica: 0.25 });
  });

  it('guarda y recorta valores fuera de rango o corruptos', () => {
    AjustesStore.guardar({ volumen: 0.3, musica: 0.8 });
    expect(AjustesStore.cargar()).toEqual({ volumen: 0.3, musica: 0.8 });
    localStorage.setItem('canaryquest-ajustes', '{"volumen": 7, "musica": "alto"}');
    expect(AjustesStore.cargar()).toEqual({ volumen: 1, musica: 0.25 });
    localStorage.setItem('canaryquest-ajustes', 'no es json');
    expect(AjustesStore.cargar()).toEqual({ volumen: 1, musica: 0.25 });
  });
});

describe('A salto de ola', () => {
  it('conserva los pasos abiertos aunque aún falte regresar con el cuaderno', () => {
    const p = SaveManager.nueva();
    p.callaos = 3;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    p.callaos = 0.5;
    p.inventario.push('catalejo');
    SaveManager.guardar(p);
    const vuelta = SaveManager.cargar();
    expect(vuelta?.callaos).toBeUndefined();
    expect(vuelta?.inventario).toEqual(['catalejo']);
  });
});


describe('Postal de Puntagrande', () => {
  it('conserva los sellos de la visita por libre y recupera solo las piezas válidas', () => {
    const p = SaveManager.nueva();
    p.sellos = ['telegrafo'];
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    localStorage.setItem('canaryquest-partida', JSON.stringify({ ...p, sellos: [false, 'telegrafo', 'ola', 'telegrafo'] }));
    expect(SaveManager.cargar()).toEqual(p);
    localStorage.setItem('canaryquest-partida', JSON.stringify({ ...p, sellos: null }));
    expect(SaveManager.cargar()).toEqual(SaveManager.nueva());
  });

  it('la postal y las tres marcas se recuperan juntas sin regalar un objeto al cargar', () => {
    const p = SaveManager.nueva();
    p.sellos = [...PIEZAS];
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.sellos).toEqual(PIEZAS.slice(0, 2));
    expect(SaveManager.cargar()?.inventario).toEqual([]);
    delete p.sellos;
    p.inventario.push('catalejo', POSTAL);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, sellos: PIEZAS });
  });
});


describe('Sala de máquinas de La Punta', () => {
  it('permite continuar desde el molinete sin adelantar la campana', () => {
    const p = SaveManager.nueva();
    p.correo = ORDENES.length;
    p.fletes = 1;
    p.sellos = ['telegrafo'];
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    p.correo = 2.5;
    SaveManager.guardar(p);
    delete p.correo;
    expect(SaveManager.cargar()).toEqual(p);
    p.inventario.push(CAMPANA);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, correo: ORDENES.length });
  });
});


describe('Las dos coladas', () => {
  it('conserva el orden de los charcos antes de llegar al pozo y no regala un pañuelo', () => {
    const p = SaveManager.nueva();
    p.puntadas = [2, 0, 1];
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    p.puntadas = [1, -1, 1.1, 1, 3, 0];
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, puntadas: [1, 0] });
    p.inventario.push('catalejo', PANUELO);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, puntadas: [1, 0, 2] });
  });
});

describe('La maqueta del lagartario', () => {
  it('retoma la siguiente piedra y reserva la última para el lagarto de madera', () => {
    const p = SaveManager.nueva();
    p.solana = 3;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    p.solana = SOLANAS.length;
    SaveManager.guardar(p);
    delete p.solana;
    expect(SaveManager.cargar()).toEqual(p);
    p.inventario.push('peine-de-colmo', LAGARTO);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, solana: SOLANAS.length });
  });
});

describe('Las paradas de Mara', () => {
  it('reanuda junto a la última parada y necesita la estampa para dar por terminada la visita', () => {
    const p = SaveManager.nueva();
    p.tubo = 2;
    p.solana = 1;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual(p);
    p.tubo = PARADAS.length;
    SaveManager.guardar(p);
    delete p.tubo;
    expect(SaveManager.cargar()).toEqual(p);
    p.inventario.push('peine-de-colmo', LAMINA);
    SaveManager.guardar(p);
    expect(SaveManager.cargar()).toEqual({ ...p, tubo: PARADAS.length });
  });
});

it('conserva las agujas y campanadas y descarta avances incoherentes de la villa', () => {
  const p = SaveManager.nueva();
  p.reloj = { etapa: 1, paso: 144, golpes: 1 };
  SaveManager.guardar(p);
  expect(SaveManager.cargar()).toEqual(p);
  p.reloj.paso--;
  SaveManager.guardar(p);
  expect(SaveManager.cargar()?.reloj).toBeUndefined();
  p.reloj = { etapa: 2, paso: 81, golpes: 2 };
  p.inventario.push(RELOJ);
  SaveManager.guardar(p);
  delete p.reloj;
  expect(SaveManager.cargar()).toEqual(p);
});

it('conserva un ajuste de la óptica o una cala de Orchilla sin duplicar la recompensa', () => {
  const p = SaveManager.nueva();
  p.linterna = { lentes: [0, 3, 5, 11], tramo: -1 };
  SaveManager.guardar(p);
  expect(SaveManager.cargar()).toEqual(p);
  p.linterna.tramo = 2;
  SaveManager.guardar(p);
  expect(SaveManager.cargar()?.linterna).toBeUndefined();
  p.linterna.lentes = [0, 3, 6, 9];
  SaveManager.guardar(p);
  expect(SaveManager.cargar()).toEqual(p);
  p.inventario.push(FAROL);
  SaveManager.guardar(p);
  delete p.linterna;
  expect(SaveManager.cargar()).toEqual(p);
});

it('conserva solo paradas intermedias de la hilera y retira el progreso al obtener la talla', () => {
  const p = SaveManager.nueva();
  for (const n of [-1, 0, 0.5, 1, 2, 3, 10]) {
    p.hilera = n;
    SaveManager.guardar(p);
    expect(SaveManager.cargar()?.hilera).toBe(n === 1 || n === 2 ? n : undefined);
  }
  p.hilera = 1;
  p.inventario.push(CAMELLO);
  SaveManager.guardar(p);
  delete p.hilera;
  expect(SaveManager.cargar()).toEqual(p);
});


it('retoma el libro y descarta combinaciones imposibles o una lectura ya premiada', () => {
  const p = SaveManager.nueva();
  p.lectura = { ...comienzo(0), lugar: 4, pluma: true };
  SaveManager.guardar(p);
  expect(SaveManager.cargar()).toEqual(p);
  for (const lectura of [{ ...comienzo(), lugar: 4 }, { ...comienzo(), vueltas: 2 },
    { ...comienzo(), lugar: 3, pluma: true }, { ...comienzo(), pagina: 20 }]) {
    SaveManager.guardar({ ...p, lectura });
    expect(SaveManager.cargar()?.lectura).toBeUndefined();
  }
  p.inventario.push(MARCAPAGINAS);
  SaveManager.guardar(p);
  delete p.lectura;
  expect(SaveManager.cargar()).toEqual(p);
});


it('solo guarda una esquina válida mientras buscas a Bizcocho y conserva los corazones de partidas anteriores', () => {
  const p = SaveManager.nueva();
  p.misiones.bizcocho = { estado: 'activa', paso: 1, progreso: 0 };
  SaveManager.guardar({ ...p, bizcocho: true });
  expect(SaveManager.cargar()!.bizcocho).toBeUndefined();
  for (const refugio of [undefined, -1, 0, 1, 2, 3, 4, 5, 1.1]) {
    SaveManager.guardar({ ...p, refugio });
    const partida = SaveManager.cargar()!;
    expect(partida.refugio).toBe(refugio && [1, 2, 3, 4].includes(refugio) ? refugio : undefined);
    expect(partida.misiones).toEqual(p.misiones);
  }
  p.misiones.bizcocho = { estado: 'completada', paso: 2, progreso: 0 };
  for (const bizcocho of [undefined, true, false, 'sí', 1]) {
    SaveManager.guardar({ ...p, bizcocho } as typeof p);
    expect(SaveManager.cargar()!.bizcocho).toBe(typeof bizcocho === 'boolean' ? bizcocho : undefined);
  }
  p.corazones = 4;
  SaveManager.guardar({ ...p, refugio: 4 });
  expect(SaveManager.cargar()).toEqual(p);
});


it('conserva en v1 el orden del muro y lo retira al recibir la maqueta', () => {
  const p = SaveManager.nueva();
  const casa = new Mamposteria();
  for (let i = 1; i < 10; i++) {
    casa.ayudar();
    casa.colocar();
    SaveManager.guardar({ ...p, mamposteria: casa.pasos });
    expect(SaveManager.cargar()?.mamposteria).toEqual(casa.pasos);
  }
  SaveManager.guardar({ ...p, mamposteria: casa.pasos, inventario: [CASA] });
  expect(SaveManager.cargar()).toEqual({ ...p, inventario: [CASA] });
});

it('recuerda la última marca en La Maceta sin dar un vapor al recuperar un contador roto', () => {
  const p = SaveManager.nueva();
  for (let amarres = 1; amarres < TOTAL_AMARRES; amarres++) {
    SaveManager.guardar({ ...p, amarres });
    expect(SaveManager.cargar()).toEqual({ ...p, amarres });
  }
  for (const amarres of [-1, 0, 0.41, TOTAL_AMARRES, 752, Infinity]) {
    SaveManager.guardar({ ...p, amarres });
    expect(SaveManager.cargar()).toEqual(p);
  }
  p.inventario.push(VAPOR);
  SaveManager.guardar({ ...p, amarres: 5 });
  expect(SaveManager.cargar()).toEqual(p);
});
