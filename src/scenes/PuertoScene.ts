import Phaser from 'phaser';
import { DIALOGOS, OBJETIVOS } from '../data/dialogos';
import { continuarPaseo, nombrePaso } from '../sistemas/PasoLitoral';
import { ID_QUESO } from '../sistemas/Queso';
import { ID_SILBO } from '../sistemas/Silbo';
import { MISIONES } from '../data/misiones';
import type { QuestManager } from '../sistemas/QuestManager';
import type { EventoDialogo } from '../sistemas/DialogueBox';
import type { abrirPuerto } from '../puerto/vista';
import type { Partida } from '../sistemas/SaveManager';
import { PUEBLOS, type Pueblo } from '../data/pueblos';
import { camino, muelle, type PuntoPuerto } from '../puerto/paseo';
import { ISLAS, type Punto } from '../data/islas';
import { avisarSinVista, esperarLlegada } from '../atlas/llegada';
import { Musica, salidaAudio } from '../sistemas/Musica';
import { descubrir, postalActiva } from '../sistemas/Viajero';
import { prepararSubida } from '../atlas/subida';

export class PuertoScene extends Phaser.Scene {
  constructor() {
    super('Puerto');
  }

  async create(datos: { entrada?: Punto; grupo?: string; pueblo?: Pueblo; escala?: string; llegada?: PuntoPuerto; continuar?: boolean }): Promise<void> {
    const qm = this.registry.get('quest-manager') as QuestManager;
    const pueblo = datos.pueblo ?? 'mogan';
    const { isla: islaId, poi } = PUEBLOS[pueblo];
    const partida = this.registry.get('partida') as Partida;
    if (this.scene.isActive('UI')) this.scene.sleep('UI');
    const iniciarUI = () => {
      if (this.scene.isSleeping('UI')) this.scene.wake('UI');
      else this.scene.launch('UI');
    };
    if (pueblo === 'teide' && partida.mapaTeide !== 2) {
      const imagen = this.textures.get('isla-tenerife').getSourceImage() as HTMLImageElement;
      const cerrar = prepararSubida(partida, imagen, () => {
        this.game.events.emit('guardar-partida');
        Musica.progreso(this.sound, partida.mapaTeide === 2);
      }, subir => {
        if (subir) this.scene.restart(datos);
        else {
          iniciarUI();
          this.scene.start('Island', { islaId, lugar: poi });
        }
      });
      this.events.once('shutdown', cerrar);
      return;
    }
    const acceso = datos.escala ? PUEBLOS[pueblo].rincones.find(r => r.acceso === datos.escala) : undefined;
    // Entrar por Lugares, una postal, el mapa o una carretera siempre
    // lleva al acceso elegido. Solo la portada recupera la caminata.
    const paso = datos.continuar && pueblo === 'frontera' && !datos.llegada ? continuarPaseo(partida) : undefined;
    if (!paso) delete partida.pasoLitoral;
    const llegada = datos.llegada ?? paso ?? acceso;
    if (acceso && !datos.llegada) partida.escala = acceso.acceso;
    else delete partida.escala;
    partida.pueblo = pueblo;
    partida.islaActual = islaId;
    this.game.events.emit('guardar-partida');
    // El personaje del lugar lleva su misión; el rastro de las cabras sigue siendo del pastor.
    const personaje = PUEBLOS[pueblo].personaje;
    const mision = personaje?.mision ?? (pueblo === 'garajonay' ? ID_SILBO : pueblo === 'betancuria' ? ID_QUESO : 'pastor-roque-nublo');
    const cabras = 'pastor-roque-nublo';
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
      if (rastroDe.siempre) return true;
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
    const viaje = new AbortController();
    const alMapa = () => {
      iniciarUI();
      this.scene.start('Island', { islaId, lugar: partida.escala ?? poi });
    };
    const nombre = paso ? nombrePaso(paso) : acceso?.nombre ?? PUEBLOS[pueblo].nombre;
    const postal = postalActiva(partida);
    const quitarLlegada = esperarLlegada(nombre, PUEBLOS[pueblo].municipio, ISLAS[islaId].nombre, () => {
      const imagen = this.textures.get('isla-' + islaId).getSourceImage() as HTMLImageElement;
      const { layers } = this.cache.tilemap.get('map-' + islaId).data as {
        layers: { name: string; objects: (Punto & { name: string })[] }[];
      };
      const punto = layers.find(l => l.name === 'pois')?.objects.find(p => p.name === (acceso?.acceso ?? poi));
      return { imagen, punto };
    }, () => {
      viaje.abort();
      alMapa();
    }, postal, postal && partida.selladas?.includes(postal));
    this.events.once('shutdown', () => {
      viaje.abort();
      quitarLlegada();
    });
    try {
      const modulo = await import('../puerto/vista');
      if (viaje.signal.aborted) return;
      vista = await modulo.abrirPuerto(
        (npc = personaje?.npc ?? 'pastor') => this.game.events.emit('npc-hablar', { npc }),
        alMapa,
        objetivo,
        pueblo,
        (destino, porMar = false, entrada) => {
          if (destino === 'ferry') {
            iniciarUI();
            this.scene.start('TravelMap', { origen: islaId, terminal: poi, desdePueblo: true });
            return;
          }
          // Desde el vuelo se elige el acceso del mapa, que puede quedar
          // al otro extremo del sendero respecto a la llegada por carretera.
          if (entrada) this.scene.restart({ pueblo: destino, escala: entrada.escala });
          else this.scene.restart({ pueblo: destino, llegada: porMar ? muelle(destino) : camino(destino, pueblo) });
        },
        llegada,
        seguirRastro,
        (evento, carga) => this.game.events.emit(evento, carga),
        false,
        {
          partida,
          grupo: datos.grupo,
          enRastro,
          guardar: () => this.game.events.emit('guardar-partida'),
          ajustar: () => Musica.aplicarAjustes(this.game),
          silencio: Musica.silenciada(),
          silenciar: () => Musica.alternarMute(this.game),
          salidaSilbo: () => salidaAudio(this.sound),
          sonido: fin => {
            if (fin) Musica.progreso(this.sound, true);
            else if (!this.sound.locked && !this.sound.mute) this.sound.play('sfx-loot', { volume: 0.18 });
          },
        },
        viaje.signal,
      );
    } catch (error) {
      if (viaje.signal.aborted) return;
      avisarSinVista(nombre);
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
      if (pueblo !== 'mogan') {
        alMapa();
        return;
      }
      iniciarUI();
      const puntoPueblo = this.make
        .tilemap({ key: 'map-gran-canaria' })
        .getObjectLayer('pois')
        ?.objects.find((o) => o.name === 'pueblo');
      const entrada = datos.entrada ?? { x: puntoPueblo!.x!, y: puntoPueblo!.y! };
      this.scene.start('Detail', { mapaId: 'pueblo', retorno: { islaId, ...entrada } });
      return;
    } finally {
      quitarLlegada();
    }
    if (viaje.signal.aborted) {
      vista.destruir();
      return;
    }
    Musica.reproducir(this, 'musica-paseo');
    if (descubrir(partida, pueblo)) {
      this.game.events.emit('guardar-partida');
      vista.estreno();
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
