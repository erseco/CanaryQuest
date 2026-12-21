import type Phaser from 'phaser';
import { corazonAbierto, ENTRADA_TEIDE, ESPIRITU, RAYOS, SOMBRA_TEIDE } from './CorazonTeide';
import { TEIDE_ID } from './AgujaTeide';
import { QuestManager, type EventoJuego } from './QuestManager';
import { SaveManager, type Partida } from './SaveManager';
import type { IslaId } from '../data/islas';
import { MISIONES } from '../data/misiones';
import { ID_QUESO, pistaQueso } from './Queso';
import { CARGAS } from './Reparto';
import { CLARO, ECO, ID_SILBO, MAESTRA, turnoSilbo } from './Silbo';
import type { EventoDialogo } from './DialogueBox';

type Interlocutor = Pick<EventoDialogo, 'retrato'> & { npc: string };

/**
 * Une los eventos del juego con el QuestManager y el guardado.
 * Se inicia una sola vez al empezar/continuar partida y vive en game.events.
 */
export function iniciarOrquestador(game: Phaser.Game): void {
  const partida = (): Partida => game.registry.get('partida') as Partida;
  const actual = partida();
  const anterior = game.registry.get('partida-orquestada') as Partida | undefined;
  if (actual === anterior) return;
  game.registry.set('partida-orquestada', actual);
  if (anterior) {
    // Si la portada se abre sin recargar la página, los oyentes siguen
    // vivos. Cambiar solo el estado al que apuntan, sin duplicarlos.
    const activo = game.registry.get('quest-manager') as QuestManager;
    activo.restaurar(actual.misiones);
    return;
  }
  const qm = new QuestManager(actual.misiones);

  let temporal = false;
  const guardar = (): void => {
    const p = partida();
    p.misiones = qm.exportar();
    SaveManager.guardar(p);
    if (temporal !== SaveManager.temporal()) {
      temporal = SaveManager.temporal();
      game.events.emit('estado-guardado', { temporal });
    }
  };

  const avanzar = (evento: EventoJuego, permanente = false): void => {
    const { avanzadas, cambio } = qm.registrar(evento);
    if (!cambio && !permanente) return;
    avanzadas.push(...qm.sincronizarInventario(partida().inventario));
    // Misiones que terminan con «llegar» o «recoger» (sin NPC final): recompensa aquí
    for (const id of new Set(avanzadas)) {
      if (id !== ID && qm.estaCompletada(id)) {
        darRecompensa(MISIONES[id].recompensa);
        game.events.emit('dialogo', { clave: `${id}-fin` });
      }
    }
    guardar();
    if (cambio || avanzadas.length) game.events.emit('mision-cambiada', avanzadas.some(id => qm.estaCompletada(id)));
    else game.events.emit('mision-cambiada');
  };

  game.events.on('recoger', ({ item, origen }: { item: string; origen?: string }) => {
    avanzar({ tipo: 'recoger', objetivo: item, origen });
  });

  // Objetos permanentes (cofres): van al inventario y se guardan aunque no haya misión
  game.events.on('objeto-conseguido', ({ item }: { item: string }) => {
    const p = partida();
    if (!p.inventario.includes(item)) p.inventario.push(item);
    avanzar({ tipo: 'recoger', objetivo: item }, true);
  });

  game.events.on('reparto-quesos', () => {
    if (partida().reparto?.entregas !== CARGAS.length) return;
    if (qm.pasoActual(ID_QUESO)?.tipo !== 'derrotar') return;
    avanzar({ tipo: 'recuperar', objetivo: 'cajas-de-rosa' });
  });

  game.events.on('derrotado', ({ enemigo }: { enemigo: string }) => {
    if (enemigo === SOMBRA_TEIDE) {
      const p = partida();
      if (!corazonAbierto(p) || p.rayos !== RAYOS || qm.pasoActual(TEIDE_ID)?.tipo !== 'derrotar') return;
      delete p.rayos;
    }
    avanzar({ tipo: 'derrotar', objetivo: enemigo });
  });

  game.events.on('llegar', ({ poi }: { poi: string }) => {
    if (poi === ENTRADA_TEIDE) {
      if (!corazonAbierto(partida())) return;
      qm.activar(TEIDE_ID);
    }
    if (poi === CLARO && turnoSilbo(partida().misiones[ID_SILBO], partida().silbo) === 'eco') return;
    avanzar({ tipo: 'llegar', objetivo: poi });
  });

  game.events.on('npc-hablar', ({ npc, retrato }: Interlocutor) => {
    if (npc === ESPIRITU && (!corazonAbierto(partida()) ||
      (!qm.estaCompletada(TEIDE_ID) && qm.pasoActual(TEIDE_ID)?.tipo !== 'hablar'))) return;
    const interlocutor = { npc, retrato };
    if (npc === 'pastor') hablarConPastor(interlocutor);
    else if (npc === 'comico') game.events.emit('dialogo', { clave: 'comico-chistera', ...interlocutor });
    else hablarConNpcDeMision(interlocutor);
  });

  game.events.on('guardar-partida', () => guardar());

  game.events.on('escena-cambiada', (datos: { escena: string; islaId?: IslaId }) => {
    if (datos.islaId !== undefined) {
      partida().islaActual = datos.islaId;
      delete partida().pueblo;
      delete partida().escala;
      delete partida().pasoLitoral;
    }
    guardar();
  });

  const ID = 'pastor-roque-nublo';

  function hablarConPastor(interlocutor: Interlocutor): void {
    if (qm.estaCompletada(ID)) {
      game.events.emit('dialogo', { clave: 'pastor-completada', ...interlocutor });
      return;
    }
    if (!qm.estaActiva(ID)) {
      qm.activar(ID);
      qm.notificar({ tipo: 'hablar', objetivo: 'pastor' }); // paso 0: el encargo
      game.events.emit('dialogo', {
        clave: 'pastor-encargo',
        ...interlocutor,
        alTerminar: () => game.events.emit('mision-cambiada', false),
      });
      guardar();
      return;
    }
    const paso = qm.pasoActual(ID);
    if (paso?.tipo === 'recoger') {
      game.events.emit('dialogo', { clave: 'pastor-en-curso-cabras', ...interlocutor });
    } else if (paso?.tipo === 'derrotar') {
      game.events.emit('dialogo', { clave: 'pastor-en-curso-alimana', ...interlocutor });
    } else if (paso?.tipo === 'hablar') {
      // Entrega de la misión
      qm.notificar({ tipo: 'hablar', objetivo: 'pastor' });
      const p = partida();
      if (!p.simbolos.includes('gran-canaria')) p.simbolos.push('gran-canaria');
      game.events.emit('dialogo', {
        clave: 'pastor-gracias',
        ...interlocutor,
        alTerminar: () => {
          game.events.emit('mision-cambiada', true);
          game.events.emit('simbolo-conseguido', { isla: 'gran-canaria' });
        },
      });
      guardar();
    }
  }

  /**
   * NPC genérico de misión (todas salvo la del pastor, que tiene líneas propias).
   * Diálogos: el `dialogo` de cada paso «hablar», `<mision>-en-curso` mientras
   * falta algo y `<mision>-completada` después.
   */
  function hablarConNpcDeMision(interlocutor: Interlocutor): void {
    const { npc } = interlocutor;
    const mision = Object.values(MISIONES).find((m) =>
      m.pasos.some((p) => p.tipo === 'hablar' && p.npc === npc),
    );
    if (mision === undefined) return;
    const id = mision.id;
    if (id === ID_QUESO) {
      // Un único testigo y un único encargo en el sendero y en la plaza.
      const clave = pistaQueso(npc, qm.pasoActual(id), qm.estaCompletada(id));
      if (clave) {
        game.events.emit('dialogo', { clave, ...interlocutor });
        return;
      }
    }
    if (qm.estaCompletada(id)) {
      game.events.emit('dialogo', { clave: `${id}-completada`, ...interlocutor });
      return;
    }
    if (!qm.estaActiva(id)) qm.activar(id);
    const paso = qm.pasoActual(id);
    if (npc === 'guardiana-jameos' && (paso?.tipo === 'recoger' || (paso?.tipo === 'llegar' && paso.poi === 'jameos-del-agua'))) {
      game.events.emit('dialogo', { clave: paso.tipo === 'recoger' ? 'guardiana-cofre' : 'guardiana-lago', ...interlocutor });
      return;
    }
    if (npc === 'astronoma' && paso?.tipo === 'llegar') {
      game.events.emit('dialogo', { clave: 'astronoma-con-lente', ...interlocutor });
      return;
    }
    if (paso?.tipo !== 'hablar' || paso.npc !== npc) {
      game.events.emit('dialogo', { clave: `${id}-en-curso`, ...interlocutor });
      return;
    }
    if (npc === MAESTRA && paso.dialogo === 'silbo-leccion-2' && partida().silbo?.ronda !== ECO) {
      game.events.emit('dialogo', { clave: 'silbo-repetir', ...interlocutor });
      return;
    }
    qm.notificar({ tipo: 'hablar', objetivo: npc });
    qm.sincronizarInventario(partida().inventario);
    const completada = qm.estaCompletada(id);
    if (completada && id === 'bizcocho') delete partida().refugio;
    if (completada) darRecompensa(mision.recompensa);
    game.events.emit('dialogo', {
      clave: npc === 'astronoma' && qm.pasoActual(id)?.tipo === 'llegar' ? 'astronoma-con-lente' : paso.dialogo,
      ...interlocutor,
      alTerminar: () => game.events.emit('mision-cambiada', completada),
    });
    guardar();
  }

  function darRecompensa(recompensa: string): void {
    const p = partida();
    if (recompensa === 'corazon') {
      p.corazones += 1;
      game.registry.set('vida-max', p.corazones * 2);
      game.events.emit('curar');
    } else if (recompensa.startsWith('simbolo-')) {
      const isla = recompensa.slice('simbolo-'.length) as IslaId;
      if (!p.simbolos.includes(isla)) p.simbolos.push(isla);
      game.events.emit('simbolo-conseguido', { isla });
    }
  }

  // Estado de misión consultable por las escenas (cabras, alimaña…)
  game.registry.set('quest-manager', qm);
}
