import { conectarCentro, type Conexion } from './canal';
import { AULA as t } from '../../data/dialogos';
import type { Pueblo } from '../../data/pueblos';
import { esPersonaje, type Personaje } from '../../sistemas/Viajero';
import { CODIGO, esPueblo, leerPaso, moverPaso, posicion, PLAZAS, type Compa, type Paso } from '../../sistemas/Aula';

const INTENTOS = 3;
const numeroValido = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= PLAZAS;

export function redAula(pueblo: Pueblo, centro: boolean, cambiar: (texto?: string) => void, senal: (n: number) => void,
  otroLugar: (lugar: Pueblo, codigo: string) => void) {
  let canal: Conexion | undefined;
  let intento = 0;
  let billete: string | undefined, reserva = 0, reintento = 0, espera = 0;
  let anterior = '', ropa = '', compacto = false;
  let preferido: Personaje | undefined;
  const sala = { personaje: undefined as Personaje | undefined, numero: 0, codigo: '', grupo: [] as Compa[], conectando: false };

  function dejar(texto?: string) {
    window.clearTimeout(espera);
    window.clearTimeout(reintento);
    intento++;
    if (sala.numero && !sala.conectando) canal?.send('{"tipo":"salir"}');
    canal?.close();
    canal = undefined;
    billete = undefined;
    reserva = 0;
    sala.personaje = undefined;
    sala.codigo = '';
    sala.numero = 0;
    sala.grupo = [];
    sala.conectando = false;
    cambiar(texto);
  }
  function conectar(codigo = '', personaje?: Personaje) {
    if (canal || sala.conectando) return;
    preferido = personaje;
    // Si se pierde la confirmación, repetir la misma petición no ocupa otra plaza.
    const peticion = !centro && codigo ? crypto.randomUUID() : undefined;
    return abrir(codigo, 1, peticion);
  }
  async function abrir(codigo: string, turno: number, peticion?: string) {
    if (billete && Date.now() >= reserva) return dejar(t.sinRed);
    sala.conectando = true;
    if (turno === 1) cambiar(billete ? t.volverRed : t.conectar);
    const actual = ++intento;
    const entrada = JSON.stringify({ tipo: codigo ? 'entrar' : 'crear', pueblo, codigo, billete, peticion, compacto: true, personaje: preferido });
    const error = (texto: string) => { if (actual === intento) dejar(texto); };
    const plazo = billete ? Math.min(7500, reserva - Date.now()) : centro ? 5500 : 15000;
    espera = window.setTimeout(perdida, plazo);
    function recibir(texto: string) {
      if (actual !== intento) return;
      let dato;
      try { dato = JSON.parse(texto); } catch { return dejar(t.sinRed); }
      switch (dato?.tipo) {
        case 'entrada': {
          if (codigo && codigo !== dato.codigo) return dejar(t.invalida);
          const personaje: unknown = dato.personaje;
          if (!esPersonaje(personaje) || !numeroValido(dato.numero) || typeof dato.codigo !== 'string' || !CODIGO.test(dato.codigo)
            || typeof dato.billete !== 'string') return dejar(t.sinRed);
          window.clearTimeout(espera);
          const vuelta = !!billete;
          sala.codigo = dato.codigo;
          sala.numero = dato.numero;
          sala.personaje = personaje;
          sala.conectando = false;
          billete = dato.billete;
          reserva = 0;
          anterior = ropa = '';
          compacto = dato.compacto === true;
          const aviso = preferido && preferido !== personaje ? t.asignado(t.jugadores[personaje]) : '';
          cambiar(vuelta ? t.recuperada : aviso);
          break;
        }
        case 'enUso': return cambiar(t.elegido);
        case 'grupo': {
          if (!sala.numero || !Array.isArray(dato.grupo) || dato.grupo.length > PLAZAS) return dejar(t.sinRed);
          const grupo: Compa[] = [];
          for (const m of dato.grupo) {
            if (!numeroValido(m?.numero) || !esPersonaje(m.personaje)
              || grupo.some(c => c.numero === m.numero || c.personaje === m.personaje)) return dejar(t.sinRed);
            const paso = leerPaso(m.paso, pueblo);
            if (paso) paso.ropa.personaje = m.personaje;
            grupo.push({ numero: m.numero, paso, personaje: m.personaje });
          }
          const yo = grupo.find(c => c.numero === sala.numero);
          if (!yo) return dejar(t.sinRed);
          sala.personaje = yo.personaje;
          sala.grupo = grupo;
          cambiar();
          break;
        }
        case 'pasos': {
          const pos = dato.pos;
          if (!compacto || !sala.grupo.length || !Array.isArray(pos) || pos.length !== sala.grupo.length) return dejar(t.sinRed);
          const grupo: Compa[] = [];
          for (const [i, m] of sala.grupo.entries()) {
            const paso = moverPaso(pos[i], m.paso, pueblo);
            if (!paso && (m.paso || pos[i] !== null)) return dejar(t.sinRed);
            grupo.push({ ...m, paso });
          }
          sala.grupo = grupo;
          cambiar();
          break;
        }
        case 'mira':
          if (numeroValido(dato.numero)) senal(dato.numero);
          break;
        case 'otro': {
          const lugar: unknown = dato.pueblo;
          if (!codigo || !esPueblo(lugar) || lugar === pueblo) return dejar(t.invalida);
          dejar('');
          otroLugar(lugar, codigo);
          return;
        }
        case 'cerrada': return dejar(t.cerrada);
        case 'invalida': return dejar(t.invalida);
        case 'llena': return dejar(t.llena);
        case 'ocupado': return dejar(t.ocupado);
        default: dejar(t.sinRed);
      }
    }
    function perdida() {
      if (actual !== intento) return;
      if (!billete && (!peticion || turno >= INTENTOS)) return dejar(t.sinRed);
      intento++;
      window.clearTimeout(espera);
      canal?.close();
      canal = undefined;
      sala.grupo = [];
      sala.conectando = true;
      if (billete) {
        if (!reserva) reserva = Date.now() + 16000;
        if (Date.now() >= reserva) return dejar(t.sinRed);
        cambiar(t.volverRed);
        reintento = window.setTimeout(() => abrir(sala.codigo, 1), 1200);
      } else {
        cambiar(t.reintento(turno + 1, INTENTOS));
        reintento = window.setTimeout(() => abrir(codigo, turno + 1, peticion), turno * 1000);
      }
    }
    const eventos = { recibir, perdida, error };
    try {
      if (centro) canal = conectarCentro(entrada, eventos);
      else {
        const { conectarP2P } = await import('./p2p');
        if (actual === intento) canal = conectarP2P(codigo, entrada, eventos);
      }
    } catch { perdida(); }
  }
  function enviar(paso: Paso | null) {
    if (!sala.numero || sala.conectando || !canal || canal.saturado()) return;
    const texto = JSON.stringify({ tipo: 'paso', paso });
    if (texto === anterior) return;
    const aspecto = paso ? JSON.stringify(paso.ropa) : '';
    const pos = compacto && paso && aspecto === ropa ? posicion(paso, pueblo) : null;
    anterior = texto;
    ropa = aspecto;
    canal.send(pos ? JSON.stringify({ tipo: 'mover', pos }) : texto);
  }
  function elegir(personaje: Personaje) {
    if (canal && !sala.conectando) canal.send(JSON.stringify({ tipo: 'elegir', personaje }));
  }
  function indicar() {
    if (canal && !sala.conectando) canal.send('{"tipo":"mira"}');
  }
  return { sala, conectar, dejar, enviar, elegir, indicar };
}
