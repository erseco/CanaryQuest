import { expect, it, vi } from 'vitest';
import { crearSalas } from '../src/sistemas/Salas';
import { PUEBLOS, type Pueblo } from '../src/data/pueblos';
import { inicio, rutaPuerto } from '../src/puerto/paseo';
import { CODIGO, encuentro, leerPaso, MINUTOS, posicion, reunidos, sellarPostal } from '../src/sistemas/Aula';
import { SaveManager } from '../src/sistemas/SaveManager';

const faro = encuentro('mogan')!;
const paso = { x: faro.x, z: faro.z, giro: 0, ropa: { camisa: 'pino', gafas: true } };

it('los puntos de encuentro se alcanzan a pie y exigen al menos dos figuras presentes', () => {
  for (const id of Object.keys(PUEBLOS) as Pueblo[]) {
    const meta = encuentro(id);
    expect(meta, id).toBeDefined();
    expect(rutaPuerto(inicio(id), meta!, id).at(-1), id).toMatchObject({ x: meta!.x, z: meta!.z });
  }
  expect(faro.nombre).toBe('Faro del espigón');
  const yo = { numero: 1, paso: leerPaso(paso, 'mogan') };
  expect(reunidos('mogan', [yo])).toBe(false);
  expect(reunidos('mogan', [yo, { numero: 2, paso: null }])).toBe(false);
  expect(reunidos('mogan', [yo, { ...yo, numero: 2 }])).toBe(true);
});

it('solo sella una vez cada postal ganada y no afecta a las misiones', () => {
  const p = SaveManager.nueva();
  p.visitas = ['mogan'];
  const antes = structuredClone(p);
  expect(sellarPostal(p, 'agaete')).toBe(false);
  expect(sellarPostal(p, 'mogan')).toBe(true);
  expect(sellarPostal(p, 'mogan')).toBe(false);
  expect(p).toEqual({ ...antes, selladas: ['mogan'] });
});

function aula(compacto = false) {
  const salas = crearSalas();
  function conectar(entrada: object, ahora = 0) {
    const mensajes: string[] = [];
    const canal = { send: (texto: string) => mensajes.push(texto), close: vi.fn() };
    const enviar = (dato: object, t = ahora) => salas.recibir(canal, JSON.stringify(dato), t);
    salas.conectar(canal, ahora);
    enviar({ pueblo: 'mogan', ...entrada });
    const ultimo = () => JSON.parse(mensajes.at(-1)!);
    return { canal, entrada: ultimo(), ultimo, enviar };
  }
  const guia = conectar({ tipo: 'crear', compacto });
  const entrada = { tipo: 'entrar', codigo: guia.entrada.codigo };
  return { salas, guia, entrada, conectar };
}

it('separa salas, identifica el destino y rechaza el décimo participante hasta que se libera su plaza', () => {
  const { guia, salas, entrada, conectar } = aula();
  expect(entrada.codigo).toMatch(CODIGO);
  expect(conectar({ ...entrada, pueblo: 'teror' }).entrada).toEqual({ tipo: 'otro', pueblo: 'mogan' });
  expect(conectar({ ...entrada, codigo: 'mal' }).entrada.tipo).toBe('invalida');
  const otra = conectar({ tipo: 'crear' });
  const segundo = conectar(entrada);
  const tercero = conectar(entrada);
  const cuarto = conectar(entrada);
  const resto = Array.from({ length: 5 }, () => conectar(entrada));
  expect(resto.at(-1)!.entrada.numero).toBe(9);
  expect(conectar(entrada).entrada.tipo).toBe('llena');
  segundo.enviar({ tipo: 'mira' });
  expect(cuarto.ultimo()).toEqual({ tipo: 'mira', numero: 2 });
  expect(otra.ultimo().tipo).toBe('entrada');
  tercero.enviar({ tipo: 'salir' });
  expect(conectar(entrada).entrada.numero).toBe(3);
  salas.actualizar(100);
  expect(guia.ultimo().grupo).toHaveLength(9);
  expect(new Set(guia.ultimo().grupo.map((m: { personaje: string }) => m.personaje)).size).toBe(9);
  expect(otra.ultimo().grupo).toHaveLength(1);
  guia.enviar({ tipo: 'salir' });
  expect(cuarto.ultimo().tipo).toBe('cerrada');
  expect(conectar(entrada).entrada.tipo).toBe('invalida');
});

it('comparte solo posición válida, aspecto y gestos previstos', () => {
  const { guia, salas, entrada, conectar } = aula();
  const otro = conectar(entrada);
  guia.enviar({ tipo: 'paso', paso: { ...paso, nombre: 'nombre', ropa: { ...paso.ropa, chat: 'texto' } } });
  otro.enviar({ tipo: 'paso', paso: { ...paso, x: -350 } });
  salas.actualizar(100);
  expect(otro.ultimo()).toEqual({ tipo: 'grupo', grupo: [
    { numero: 1, personaje: 'airam', paso: leerPaso({ ...paso, ropa: { ...paso.ropa, personaje: 'airam' } }, 'mogan') },
    { numero: 2, personaje: 'yaiza', paso: null },
  ] });
  expect(JSON.stringify(otro.ultimo())).not.toMatch(/chat|nombre|billete|codigo/);
  expect(leerPaso({ ...paso, x: '5' }, 'mogan')).toBeNull();
  expect(leerPaso({ ...paso, ropa: { camisa: '__proto__' } }, 'mogan')).toBeNull();
});

it('reserva el sitio al perder la red y caduca tanto la reserva como la invitación', () => {
  const { guia, salas, entrada, conectar } = aula();
  const otro = conectar(entrada);
  const vuelta = { ...entrada, billete: otro.entrada.billete };
  salas.desconectar(otro.canal, 20);
  expect(conectar({ ...vuelta, billete: 'otro' }, 100).entrada.tipo).toBe('invalida');
  const deNuevo = conectar(vuelta, 200);
  expect(deNuevo.entrada.numero).toBe(otro.entrada.numero);
  salas.desconectar(deNuevo.canal, 300);
  salas.actualizar(21000);
  expect(guia.ultimo().grupo).toHaveLength(1);
  expect(conectar(vuelta, 22000).entrada.tipo).toBe('invalida');
  const fin = MINUTOS * 60000;
  salas.actualizar(fin);
  expect(guia.ultimo().tipo).toBe('cerrada');
  expect(conectar(entrada, fin).entrada.tipo).toBe('invalida');
});

it('conserva el último paso de cada intervalo y cierra la sala si la guía pierde la conexión', () => {
  const { guia, salas, entrada, conectar } = aula();
  const otro = conectar(entrada);
  guia.enviar({ tipo: 'paso', paso: { ...paso, ...inicio('mogan') } }, 20);
  guia.enviar({ tipo: 'paso', paso }, 40);
  otro.enviar({ tipo: 'paso', paso }, 60);
  salas.actualizar(100);
  expect(reunidos('mogan', otro.ultimo().grupo)).toBe(true);
  salas.desconectar(guia.canal, 150);
  salas.actualizar(200);
  expect(reunidos('mogan', otro.ultimo().grupo)).toBe(false);
  salas.actualizar(20150);
  expect(otro.ultimo().tipo).toBe('cerrada');
  expect(otro.canal.close).toHaveBeenCalledOnce();
});

it('reserva la creación de la sala P2P al canal local del anfitrión', () => {
  const anfitrion = { send: vi.fn(), close: vi.fn() };
  const remoto = { send: vi.fn(), close: vi.fn() };
  const codigo = 'ABCD1234';
  const salas = crearSalas({ anfitrion, codigo });
  for (const canal of [anfitrion, remoto]) {
    salas.conectar(canal);
    salas.recibir(canal, JSON.stringify({ tipo: 'crear', pueblo: 'mogan' }));
  }
  expect(JSON.parse(anfitrion.send.mock.calls[0][0])).toMatchObject({ tipo: 'entrada', numero: 1, codigo });
  expect(JSON.parse(remoto.send.mock.calls[0][0])).toEqual({ tipo: 'invalida' });
  expect(remoto.close).toHaveBeenCalledOnce();
});

it('asigna personajes distintos desde la admisión y decide los cambios antes del siguiente paso', () => {
  const { guia, salas, entrada, conectar } = aula();
  const a = conectar({ ...entrada, personaje: 'guayarmina' });
  const b = conectar({ ...entrada, personaje: 'guayarmina' });
  expect(a.entrada.personaje).toBe('guayarmina');
  expect(b.entrada.personaje).not.toBe(a.entrada.personaje);
  for (const invitado of [a, b]) invitado.enviar({ tipo: 'elegir', personaje: 'jonay' });
  expect(b.ultimo().tipo).toBe('enUso');
  b.enviar({ tipo: 'paso', paso: { ...paso, ropa: { ...paso.ropa, personaje: 'jonay' } } });
  guia.enviar({ tipo: 'elegir', personaje: 'nombre libre' });
  salas.actualizar(10);
  const grupo = guia.ultimo().grupo;
  expect(grupo.map((m: { personaje: string }) => m.personaje)).toEqual(['airam', 'jonay', b.entrada.personaje]);
  expect(grupo[2].paso.ropa.personaje).toBe(b.entrada.personaje);
  b.enviar({ tipo: 'elegir', personaje: 'guayarmina' });
  salas.actualizar(20);
  expect(guia.ultimo().grupo[2].paso.ropa.personaje).toBe('guayarmina');
});

it('reserva el personaje en interiores y cortes de red y lo libera al salir o caducar', () => {
  const { guia, salas, entrada, conectar } = aula();
  const peticion = { ...entrada, personaje: 'nauzet' };
  const a = conectar(peticion);
  a.enviar({ tipo: 'paso', paso: null });
  guia.enviar({ tipo: 'elegir', personaje: 'nauzet' });
  expect(guia.ultimo().tipo).toBe('enUso');
  salas.desconectar(a.canal, 20);
  const b = conectar(peticion, 30);
  expect(b.entrada.personaje).not.toBe('nauzet');
  const recuperado = conectar({ ...entrada, billete: a.entrada.billete, personaje: 'ayoze' }, 50);
  expect(recuperado.entrada.personaje).toBe('nauzet');
  recuperado.enviar({ tipo: 'salir' });
  const c = conectar(peticion, 60);
  expect(c.entrada.personaje).toBe('nauzet');
  salas.desconectar(c.canal, 70);
  salas.actualizar(20070);
  expect(conectar(peticion, 20071).entrada.personaje).toBe('nauzet');
});

it('negocia posiciones compactas sin perder el atuendo ni mezclar plazas al reconectar', () => {
  const { guia, salas, entrada, conectar } = aula();
  const nuevo = conectar({ ...entrada, compacto: true });
  const mover = { tipo: 'mover', pos: [Math.round(paso.x * 1000), Math.round(paso.z * 1000), 1200] };
  nuevo.enviar({ tipo: 'paso', paso });
  nuevo.enviar(mover);
  salas.actualizar(100);
  expect(nuevo.ultimo().tipo).toBe('grupo');
  nuevo.enviar(mover);
  salas.actualizar(200);
  expect(nuevo.ultimo()).toEqual({ tipo: 'pasos', pos: [null, mover.pos] });
  expect(guia.ultimo().grupo[1].paso).toMatchObject({ giro: 1.2, ropa: { personaje: 'yaiza', gafas: true } });
  nuevo.enviar({ tipo: 'mover', pos: [0, 0, 9999] });
  nuevo.enviar({ tipo: 'mover', pos: [...mover.pos, 'texto'] });
  nuevo.enviar({ tipo: 'elegir', personaje: 'nauzet' });
  salas.actualizar(300);
  expect(nuevo.ultimo().grupo[1].paso).toMatchObject({ giro: 1.2, ropa: { personaje: 'nauzet' } });
  salas.desconectar(nuevo.canal, 400);
  const vuelta = conectar({ ...entrada, compacto: true, billete: nuevo.entrada.billete }, 500);
  vuelta.enviar(mover);
  salas.actualizar(600);
  expect(vuelta.ultimo().grupo[1]).toEqual({ numero: 2, personaje: 'nauzet', paso: null });
});

it.each([4, 6, 9])('mantiene los mensajes de movimiento por debajo de 250 bytes con %i participantes en el faro', n => {
  const { guia, salas, entrada, conectar } = aula(true);
  const grupo = [guia, ...Array.from({ length: n - 1 }, () => conectar({ ...entrada, compacto: true }))];
  for (const m of grupo) m.enviar({ tipo: 'paso', paso });
  salas.actualizar(0);
  expect(guia.ultimo().grupo).toHaveLength(n);
  for (let i = 1; i <= 100; i++) {
    const pos = grupo.map((_, j) => {
      const a = i * .05 + j * 2 * Math.PI / n;
      return posicion({ ...paso, x: faro.x + .3 * Math.cos(a), z: faro.z + .3 * Math.sin(a),
        giro: Math.atan2(Math.sin(a), Math.cos(a)), ropa: { camisa: 'pino', gafas: false, sombrero: false } }, 'mogan');
    });
    grupo.forEach((m, j) => m.enviar({ tipo: 'mover', pos: pos[j] }));
    salas.actualizar(i * 100);
    const recibido = grupo[n - 1].ultimo();
    expect(recibido).toEqual({ tipo: 'pasos', pos });
    expect(new TextEncoder().encode(JSON.stringify(recibido)).length).toBeLessThan(250);
  }
});
