import Phaser from 'phaser';
import type { IslaId, Punto } from '../data/islas';
import type { Pueblo } from '../data/pueblos';
import { abrirLugares } from '../lugares';

export interface RegresoCarta {
  islaId: IslaId;
  entrada?: Punto;
  pueblo?: Pueblo;
  escala?: string;
}

export class CartaScene extends Phaser.Scene {
  constructor() {
    super('Carta');
  }

  create(regreso: RegresoCarta) {
    if (this.scene.isActive('UI')) this.scene.sleep('UI');
    let activa = true;
    const carta = abrirLugares({
      isla: regreso.islaId,
      pueblo: regreso.pueblo,
      escala: regreso.escala,
      visitar: ({ pueblo, escala }) => this.scene.start('Visita', { sitio: pueblo, escala }),
      volver: () => {
        if (!activa) return;
        if (regreso.pueblo) {
          this.scene.start('Puerto', { pueblo: regreso.pueblo, escala: regreso.escala });
          return;
        }
        if (this.scene.isSleeping('UI')) this.scene.wake('UI');
        else this.scene.launch('UI');
        this.scene.start('Island', { islaId: regreso.islaId, entrada: regreso.entrada });
      },
    });
    this.events.once('shutdown', () => {
      activa = false;
      if (carta.open) carta.close();
    });
  }
}
