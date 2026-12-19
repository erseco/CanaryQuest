import { MISIONES, type PasoMision } from '../data/misiones';
import type { EstadoMision } from './SaveManager';

export interface EventoJuego {
  tipo: 'hablar' | 'recoger' | 'derrotar' | 'llegar' | 'recuperar';
  objetivo: string;
  origen?: string;
}

/** Objetivo textual de un paso, para casar eventos con pasos. */
function objetivoDelPaso(paso: PasoMision): string {
  switch (paso.tipo) {
    case 'hablar':
      return paso.npc;
    case 'recoger':
      return paso.item;
    case 'derrotar':
      return paso.enemigo;
    case 'llegar':
      return paso.poi;
  }
}

function cantidadDelPaso(paso: PasoMision): number {
  return paso.tipo === 'recoger' || paso.tipo === 'derrotar' ? paso.cantidad : 1;
}

export class QuestManager {
  private estado: Record<string, EstadoMision>;

  constructor(estado: Record<string, EstadoMision>) {
    this.estado = structuredClone(estado);
  }

  restaurar(estado: Record<string, EstadoMision>): void {
    this.estado = structuredClone(estado);
  }

  activar(id: string): void {
    if (!(id in MISIONES)) throw new Error(`Misión desconocida: ${id}`);
    const actual = this.estado[id];
    if (actual === undefined || actual.estado === 'pendiente') {
      this.estado[id] = { estado: 'activa', paso: 0, progreso: 0 };
    }
  }

  pasoActual(id: string): PasoMision | null {
    const e = this.estado[id];
    if (e?.estado !== 'activa') return null;
    return MISIONES[id]?.pasos?.[e.paso] ?? null;
  }

  progreso(id: string): number {
    return this.estado[id]?.progreso ?? 0;
  }

  estaActiva(id: string): boolean {
    return this.estado[id]?.estado === 'activa';
  }

  estaCompletada(id: string): boolean {
    return this.estado[id]?.estado === 'completada';
  }

  /** Devuelve los ids de misiones que avanzaron de paso con este evento. */
  notificar(evento: EventoJuego): string[] {
    return this.registrar(evento).avanzadas;
  }

  /** Un paso incompleto también cambia el guardado y el contador de la interfaz. */
  registrar(evento: EventoJuego) {
    const avanzadas: string[] = [];
    let cambio = false;
    for (const [id, e] of Object.entries(this.estado)) {
      const paso = this.pasoActual(id);
      if (!paso) continue;
      if (evento.tipo === 'recuperar') {
        // En Betancuria se puede reconocer la mercancía y traerla al taller.
        if (paso.tipo !== 'derrotar' || paso.recuperar !== evento.objetivo) continue;
      } else if (paso.tipo !== evento.tipo || objetivoDelPaso(paso) !== evento.objetivo) continue;
      if (evento.tipo === 'recoger' && evento.origen !== undefined) {
        const origenes = Array.isArray(e.origenes) ? e.origenes : [];
        if (origenes.includes(evento.origen)) continue;
        e.origenes = [...origenes, evento.origen];
      }
      cambio = true;
      e.progreso += 1;
      if (e.progreso < cantidadDelPaso(paso)) continue;
      delete e.origenes;
      e.paso += 1;
      e.progreso = 0;
      if (e.paso >= MISIONES[id].pasos.length) {
        e.estado = 'completada';
      }
      avanzadas.push(id);
    }
    return { cambio, avanzadas };
  }

  /**
   * Avanza los pasos «recoger» de 1 unidad cuyo objeto ya está en el inventario
   * (p. ej. si ya abriste el cofre de la espada antes de que te la pidieran).
   */
  sincronizarInventario(inventario: string[]): string[] {
    const avanzadas: string[] = [];
    for (const id of Object.keys(this.estado)) {
      let paso = this.pasoActual(id);
      while (paso?.tipo === 'recoger' && paso.cantidad === 1 && inventario.includes(paso.item)) {
        this.notificar({ tipo: 'recoger', objetivo: paso.item });
        avanzadas.push(id);
        paso = this.pasoActual(id);
      }
    }
    return avanzadas;
  }

  exportar(): Record<string, EstadoMision> {
    return structuredClone(this.estado);
  }
}
