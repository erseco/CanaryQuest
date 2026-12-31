import type { Pueblo } from '../data/pueblos';
import { esPersonaje, VIAJEROS, type Personaje } from './Viajero';
import { CODIGO, esPueblo, leerPaso, moverPaso, posicion, MINUTOS, PLAZAS, type Compa } from './Aula';

export interface Canal {
  send(texto: string): void;
  close(): void;
}
interface Miembro extends Compa {
  personaje: Personaje;
  compacto?: boolean;
  billete: string;
  peticion?: string;
  canal?: Canal;
  reserva: number;
  aviso: number;
}
interface Sala {
  codigo: string;
  pueblo: Pueblo;
  fin: number;
  grupo: Miembro[];
  cambio?: 'grupo' | 'pasos';
}

export function codigoSala() {
  return crypto.randomUUID().slice(0, 8).toUpperCase();
}

/** Una sala vive en memoria. Solo se comparte la lista pública de figuras. */
export function crearSalas(local?: { anfitrion: Canal; codigo: string }) {
  const salas = new Map<string, Sala>();
  const activos = new Map<Canal, { sala: Sala; yo: Miembro }>();
  const pendientes = new Map<Canal, number>();

  function terminar(canal: Canal, tipo: string, pueblo?: Pueblo) {
    activos.delete(canal);
    pendientes.delete(canal);
    canal.send(JSON.stringify({ tipo, pueblo }));
    canal.close();
  }
  function cerrar(sala: Sala) {
    salas.delete(sala.codigo);
    for (const { canal } of sala.grupo) if (canal) terminar(canal, 'cerrada');
  }
  function salir(sala: Sala, yo: Miembro) {
    if (yo.numero === 1) return cerrar(sala);
    sala.grupo.splice(sala.grupo.indexOf(yo), 1);
    sala.cambio = 'grupo';
    if (yo.canal) terminar(yo.canal, 'salir');
  }
  function recibir(canal: Canal, texto: string, ahora = Date.now()) {
    if (!activos.has(canal) && !pendientes.has(canal)) return;
    let dato;
    try { dato = JSON.parse(texto); } catch { return canal.close(); }
    const sesion = activos.get(canal);
    if (sesion) {
      const { sala, yo } = sesion;
      if (dato?.tipo === 'salir') return salir(sala, yo);
      // La reserva pertenece a la plaza, incluso en interiores o durante una reconexión.
      if (dato?.tipo === 'elegir') {
        if (!esPersonaje(dato.personaje) || sala.grupo.some(m => m !== yo && m.personaje === dato.personaje)) {
          canal.send(JSON.stringify({ tipo: 'enUso' }));
          return;
        }
        yo.personaje = dato.personaje;
        if (yo.paso) yo.paso.ropa.personaje = yo.personaje;
        sala.cambio = 'grupo';
      }
      if (dato?.tipo === 'paso') {
        yo.paso = leerPaso(dato.paso, sala.pueblo);
        if (yo.paso) yo.paso.ropa.personaje = yo.personaje;
        sala.cambio = 'grupo';
      }
      if (dato?.tipo === 'mover' && yo.compacto) {
        const paso = moverPaso(dato.pos, yo.paso, sala.pueblo);
        if (paso) {
          yo.paso = paso;
          sala.cambio ??= 'pasos';
        }
      }
      if (dato?.tipo === 'mira' && ahora >= yo.aviso) {
        yo.aviso = ahora + 4000;
        const aviso = JSON.stringify({ tipo: 'mira', numero: yo.numero });
        for (const m of sala.grupo) m.canal?.send(aviso);
      }
      return;
    }
    const { pueblo, codigo, billete, tipo } = dato ?? {};
    if (!esPueblo(pueblo)) return terminar(canal, 'invalida');
    let sala: Sala | undefined;
    if (tipo === 'crear' && (!local || local.anfitrion === canal)) {
      if (salas.size >= 32) return terminar(canal, 'ocupado');
      let id = local?.codigo ?? codigoSala();
      while (salas.has(id)) id = codigoSala();
      sala = { codigo: id, grupo: [], pueblo, fin: ahora + MINUTOS * 60000, cambio: 'grupo' };
      salas.set(id, sala);
    } else if (tipo === 'entrar' && typeof codigo === 'string' && CODIGO.test(codigo)) {
      sala = salas.get(codigo);
    }
    if (!sala || ahora >= sala.fin) return terminar(canal, 'invalida');
    if (sala.pueblo !== pueblo) return terminar(canal, 'otro', sala.pueblo);
    let yo: Miembro;
    // Solo se deduplican las entradas P2P, nunca la creación ni los billetes del aula.
    const peticion = local && tipo === 'entrar' && typeof dato.peticion === 'string'
      && /^[a-f0-9-]{36}$/.test(dato.peticion) ? dato.peticion : undefined;
    const repetida = peticion && sala.grupo.find(m => m.peticion === peticion);
    if ((billete !== undefined && tipo === 'entrar') || repetida) {
      const anterior = billete !== undefined ? sala.grupo.find(m => m.billete === billete) : repetida;
      if (!anterior || ahora >= anterior.reserva) return terminar(canal, 'invalida');
      if (anterior.canal) terminar(anterior.canal, 'salir');
      yo = anterior;
    } else {
      if (sala.grupo.length >= PLAZAS) return terminar(canal, 'llena');
      let numero = 1;
      while (sala.grupo.some(m => m.numero === numero)) numero++;
      const libre = (id: Personaje) => !sala.grupo.some(m => m.personaje === id);
      const preferido = esPersonaje(dato.personaje) ? dato.personaje : VIAJEROS[numero - 1];
      const personaje = libre(preferido) ? preferido : VIAJEROS.find(libre)!;
      yo = { numero, personaje, paso: null, peticion, billete: crypto.randomUUID(), reserva: Infinity, aviso: 0 };
      sala.grupo.push(yo);
    }
    pendientes.delete(canal);
    yo.compacto = dato.compacto === true;
    yo.canal = canal;
    yo.reserva = Infinity;
    activos.set(canal, { sala, yo });
    canal.send(JSON.stringify({ tipo: 'entrada', codigo: sala.codigo, numero: yo.numero, personaje: yo.personaje, billete: yo.billete, compacto: yo.compacto }));
    sala.cambio = 'grupo';
  }
  function desconectar(canal: Canal, ahora = Date.now()) {
    pendientes.delete(canal);
    const sesion = activos.get(canal);
    if (!sesion) return;
    activos.delete(canal);
    sesion.yo.canal = undefined;
    sesion.yo.reserva = ahora + 20000;
    sesion.yo.paso = null;
    sesion.sala.cambio = 'grupo';
  }
  function actualizar(ahora = Date.now()) {
    for (const [canal, fin] of pendientes) if (ahora >= fin) terminar(canal, 'invalida');
    for (const sala of salas.values()) {
      if (ahora >= sala.fin || ahora >= sala.grupo[0].reserva) {
        cerrar(sala);
        continue;
      }
      for (let i = sala.grupo.length - 1; i > 0; i--) {
        if (ahora >= sala.grupo[i].reserva) salir(sala, sala.grupo[i]);
      }
      if (!sala.cambio) continue;
      // Cada alta, reconexión, salida o cambio de aspecto envía una base completa.
      // Entre ellas basta la posición absoluta de cada figura visible, en el orden del grupo.
      let corto: string | undefined;
      if (sala.cambio === 'pasos') {
        const pos = sala.grupo.map(m => m.paso && posicion(m.paso, sala.pueblo));
        if (pos.every((p, i) => p || !sala.grupo[i].paso)) corto = JSON.stringify({ tipo: 'pasos', pos });
      }
      sala.cambio = undefined;
      let estado: string | undefined;
      for (const m of sala.grupo) {
        if (!m.canal) continue;
        if (corto && m.compacto) m.canal.send(corto);
        else {
          estado ??= JSON.stringify({ tipo: 'grupo', grupo: sala.grupo.map(({ numero, paso, personaje }) => ({ numero, paso, personaje })) });
          m.canal.send(estado);
        }
      }
    }
  }
  function conectar(canal: Canal, ahora = Date.now()) {
    pendientes.set(canal, ahora + 7000);
  }
  return { conectar, recibir, desconectar, actualizar };
}
