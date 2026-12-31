import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AULA } from '../src/data/dialogos';
import { redAula } from '../src/puerto/aula/red';
import { conectarP2P } from '../src/puerto/aula/p2p';
import { crearSalas } from '../src/sistemas/Salas';

vi.mock('../src/puerto/aula/p2p', () => ({ conectarP2P: vi.fn() }));
const abrir = vi.mocked(conectarP2P);
const codigo = 'ABCD1234';
const cambiar = vi.fn();
const crear = () => redAula('mogan', false, cambiar, vi.fn(), vi.fn());
const eventos = (i: number) => abrir.mock.calls[i][2];
const aceptar = (i: number) => eventos(i).recibir(JSON.stringify({ tipo: 'entrada', numero: 2, personaje: 'yaiza', codigo, billete: 'plaza' }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
  abrir.mockImplementation(() => ({ send: vi.fn(), close: vi.fn(), saturado: () => false }));
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('reanuda con la misma petición, ignora el canal anterior y conserva el billete al perder la red', async () => {
  const red = crear();
  await red.conectar(codigo);
  await vi.advanceTimersByTimeAsync(16000);
  expect(abrir).toHaveBeenCalledTimes(2);
  expect(abrir.mock.calls[0][1]).toEqual(abrir.mock.calls[1][1]);
  aceptar(0);
  expect(red.sala.numero).toBe(0);
  aceptar(1);
  expect(red.sala.numero).toBe(2);
  eventos(1).perdida();
  await vi.advanceTimersByTimeAsync(1200);
  expect(JSON.parse(abrir.mock.calls[2][1]).billete).toBe('plaza');
  await vi.advanceTimersByTimeAsync(14800);
  expect(red.sala.conectando).toBe(false);
  expect(red.sala.numero).toBe(0);
});

it('agota tres intentos y permite volver a empezar', async () => {
  const red = crear();
  await red.conectar(codigo);
  await vi.advanceTimersByTimeAsync(60000);
  expect(abrir).toHaveBeenCalledTimes(3);
  expect(cambiar).toHaveBeenLastCalledWith(AULA.sinRed);
  await red.conectar(codigo);
  expect(abrir).toHaveBeenCalledTimes(4);
});

it.each(['llena', 'invalida', 'cerrada', 'ocupado', 'cancelar'])('no insiste tras %s', async tipo => {
  const red = crear();
  await red.conectar(codigo);
  if (tipo === 'cancelar') {
    eventos(0).perdida();
    red.dejar();
  } else eventos(0).recibir(JSON.stringify({ tipo }));
  await vi.advanceTimersByTimeAsync(60000);
  expect(abrir).toHaveBeenCalledTimes(1);
  expect(red.sala.conectando).toBe(false);
});

it('si falta la confirmación de entrada, el anfitrión reutiliza la plaza sin publicar la petición', () => {
  const canal = () => ({ send: vi.fn(), close: vi.fn() });
  const anfitrion = canal();
  const salas = crearSalas({ anfitrion, codigo });
  salas.conectar(anfitrion);
  salas.recibir(anfitrion, JSON.stringify({ tipo: 'crear', pueblo: 'mogan' }));
  const entrada = JSON.stringify({ tipo: 'entrar', pueblo: 'mogan', codigo, peticion: crypto.randomUUID() });
  const a = canal(), b = canal();
  for (const invitado of [a, b]) {
    salas.conectar(invitado);
    salas.recibir(invitado, entrada);
  }
  expect(a.close).toHaveBeenCalled();
  expect(a.send.mock.calls[0]).toEqual(b.send.mock.calls[0]);
  salas.actualizar();
  const grupo = JSON.parse(b.send.mock.calls.at(-1)![0]).grupo;
  expect(grupo).toHaveLength(2);
  expect(JSON.stringify(grupo)).not.toMatch(/peticion|billete/);
});

it('envía solo coordenadas al caminar y restablece el aspecto al volver al exterior', async () => {
  const red = crear();
  await red.conectar(codigo);
  const recibir = (dato: object) => eventos(0).recibir(JSON.stringify(dato));
  recibir({ tipo: 'entrada', numero: 2, personaje: 'yaiza', codigo, billete: 'plaza', compacto: true });
  const { encuentro } = await import('../src/sistemas/Aula');
  const { x, z } = encuentro('mogan')!;
  const paso = { x, z, giro: 0, ropa: { camisa: 'pino' as const, gafas: false, sombrero: false } };
  const enviar = vi.mocked(abrir.mock.results[0].value.send as (texto: string) => void);
  red.enviar(paso);
  recibir({ tipo: 'grupo', grupo: [{ numero: 2, personaje: 'yaiza', paso }] });
  red.enviar({ ...paso, giro: 1.2345 });
  const mover = JSON.parse(enviar.mock.calls[1][0]);
  expect(mover.tipo).toBe('mover');
  expect(mover).not.toHaveProperty('ropa');
  recibir({ tipo: 'pasos', pos: [mover.pos] });
  expect(red.sala.grupo[0].paso).toMatchObject({ giro: 1.235, ropa: { personaje: 'yaiza', camisa: 'pino' } });
  red.enviar({ ...paso, ropa: { ...paso.ropa, gafas: true } });
  red.enviar(null);
  red.enviar(paso);
  expect(enviar.mock.calls.map(([texto]) => JSON.parse(texto).tipo)).toEqual(['paso', 'mover', 'paso', 'paso', 'paso']);
  recibir({ tipo: 'pasos', pos: [] });
  expect(red.sala.numero).toBe(0);
});
