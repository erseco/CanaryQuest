import Phaser from 'phaser';
import { DIALOGOS, OBJETIVOS } from '../data/dialogos';
import { ID_QUESO } from '../sistemas/Queso';
import { ID_SILBO } from '../sistemas/Silbo';
import { MISIONES } from '../data/misiones';
import type { QuestManager } from '../sistemas/QuestManager';
import type { EventoDialogo } from '../sistemas/DialogueBox';
import type { abrirPuerto } from '../puerto/vista';
import type { Partida } from '../sistemas/SaveManager';
import { PUEBLOS, type Pueblo } from '../data/pueblos';
import { camino, muelle, type PuntoPuerto } from '../puerto/paseo';
import type { Punto } from '../data/islas';

export class PuertoScene extends Phaser.Scene {
  /** Cuenta las aperturas: una vista que termina de cargar tarde sabe que ya no es la vigente. */
  private turno = 0;
  constructor() {
    super('Puerto');
  }

  async create(datos: { entrada?: Punto; pueblo?: Pueblo; escala?: string; llegada?: PuntoPuerto }): Promise<void> {
    const qm = this.registry.get('quest-manager') as QuestManager;
    const pueblo = datos.pueblo ?? 'mogan';
    const { isla: islaId, poi } = PUEBLOS[pueblo];
    const partida = this.registry.get('partida') as Partida;
    const acceso = datos.escala ? PUEBLOS[pueblo].rincones.find(r => r.acceso === datos.escala) : undefined;
    const llegada = datos.llegada ?? acceso;
    if (acceso && !datos.llegada) partida.escala = acceso.acceso;
    else delete partida.escala;
    partida.pueblo = pueblo;
    partida.islaActual = islaId;
    this.game.events.emit('guardar-partida');
    // El personaje del lugar lleva su misión; el rastro de las cabras sigue siendo del pastor.
    const personaje = PUEBLOS[pueblo].personaje;
    const mision = personaje?.mision ?? (pueblo === 'garajonay' ? ID_SILBO : pueblo === 'betancuria' ? ID_QUESO : 'pastor-roque-nublo');
    const cabras = 'pastor-roque-nublo';
    if (this.scene.isActive('UI')) this.scene.sleep('UI');

    const iniciarUI = () => {
      if (this.scene.isSleeping('UI')) this.scene.wake('UI');
      else this.scene.launch('UI');
    };
    const objetivo = () => {
      const textos = OBJETIVOS[mision];
      if (!textos) return '';
      if (qm.estaCompletada(mision)) return textos.completada;
      const paso = qm.pasoActual(mision);
      return paso ? (textos.pasos[MISIONES[mision].pasos.indexOf(paso)] ?? '') : '';
    };
    // Al salir del rastro volvemos al cartel. Si falló el 3D, regresamos a la isla
    // para no repetir indefinidamente el mismo intento de apertura.
    const { rastro, rastroDe = { mision: cabras, mapa: 'dunas', pasos: ['recoger', 'derrotar'] } } = PUEBLOS[pueblo];
    const enRastro = () => {
      const paso = qm.pasoActual(rastroDe.mision)?.tipo;
      return rastroDe.pasos ? paso !== undefined && rastroDe.pasos.includes(paso) : !qm.estaCompletada(rastroDe.mision);
    };
    const seguirRastro =
      rastro
        ? (volver = true) => {
            if (!enRastro()) return;
            const punto = this.make
              .tilemap({ key: 'map-' + islaId })
              .getObjectLayer('pois')!
              .objects.find((o) => o.name === poi)!;
            iniciarUI();
            this.scene.start('Detail', {
              mapaId: rastroDe.mapa,
              retorno: { islaId, x: punto.x!, y: punto.y!, pueblo: volver ? pueblo : undefined },
            });
          }
        : undefined;
    let vista: Awaited<ReturnType<typeof abrirPuerto>>;
    const turno = ++this.turno;
    this.events.once('shutdown', () => this.turno++);
    try {
      const modulo = await import('../puerto/vista');
      vista = await modulo.abrirPuerto(
        (npc = personaje?.npc ?? 'pastor') => this.game.events.emit('npc-hablar', { npc }),
        () => {
          iniciarUI();
          this.scene.start('Island', { islaId, lugar: partida.escala ?? poi });
        },
        objetivo,
        pueblo,
        (destino, porMar = false) => {
          if (destino === 'ferry') {
            iniciarUI();
            this.scene.start('TravelMap', { origen: islaId, terminal: poi, desdePueblo: true });
            return;
          }
          this.scene.restart({ pueblo: destino, llegada: porMar ? muelle(destino) : camino(destino) });
        },
        llegada,
        seguirRastro,
        (evento, carga) => this.game.events.emit(evento, carga),
        false,
        {
          partida,
          enRastro,
          guardar: () => this.game.events.emit('guardar-partida'),
          salidaSilbo: () => {
            const s = this.sound;
            if ('context' in s && 'destination' in s && !s.locked && !s.mute && s.volume > 0
              && s.context.state === 'running') return { context: s.context, destination: s.destination };
          },
          sonido: fin => {
            if (!this.sound.locked && !this.sound.mute)
              this.sound.play(fin ? 'sfx-achievement' : 'sfx-loot', { volume: fin ? 0.45 : 0.18 });
          },
        },
      );
    } catch (error) {
      if (turno !== this.turno) return;
      console.warn('No se pudo abrir la vista 3D de', pueblo, error);
      // Sin 3D, la misión de las cabras sigue en su mapa de tiles.
      if (seguirRastro && enRastro()) {
        seguirRastro(false);
        return;
      }
      if (PUEBLOS[pueblo].salidas.mar === 'ferry') {
        iniciarUI();
        this.scene.start('TravelMap', { origen: islaId, terminal: poi });
        return;
      }
      iniciarUI();
      if (pueblo !== 'mogan') {
        this.scene.start('Island', { islaId, lugar: partida.escala ?? poi });
        return;
      }
      const puntoPueblo = this.make
        .tilemap({ key: 'map-gran-canaria' })
        .getObjectLayer('pois')
        ?.objects.find((o) => o.name === 'pueblo');
      const entrada = datos.entrada ?? { x: puntoPueblo!.x!, y: puntoPueblo!.y! };
      this.scene.start('Detail', { mapaId: 'pueblo', retorno: { islaId, ...entrada } });
      return;
    }
    if (turno !== this.turno) {
      vista.destruir();
      return;
    }
    const dialogo = ({ clave, alTerminar, npc }: EventoDialogo) => {
      const lineas = DIALOGOS[clave];
      if (lineas) vista.mostrar(lineas, alTerminar, npc);
    };
    this.game.events.on('dialogo', dialogo);
    this.events.once('shutdown', () => {
      this.game.events.off('dialogo', dialogo);
      vista.destruir();
    });
  }
}
