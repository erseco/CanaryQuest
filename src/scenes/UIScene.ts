import { CURSOR } from '../cursores';
import Phaser from 'phaser';
import { DialogueBox, type EventoDialogo } from '../sistemas/DialogueBox';
import { CARTA, DIALOGOS, RASTRO } from '../data/dialogos';
import { ESPECIES } from '../data/enemigos';
import type { QuestManager } from '../sistemas/QuestManager';
import type { PausaScene } from './PausaScene';
import { MISIONES } from '../data/misiones';
import type { Partida } from '../sistemas/SaveManager';

const CLAVE_MUTE = 'canaryquest-mute';

/**
 * Overlay permanente tras el título: corazones, misión activa,
 * caja de diálogo, botón de mute y controles táctiles.
 * La vida se mide en medios corazones (vida = 6 → 3 corazones).
 */
export class UIScene extends Phaser.Scene {
  private corazones!: Phaser.GameObjects.Text;
  private mision!: Phaser.GameObjects.Text;
  private mapa?: string;
  private iconoAccion?: Phaser.GameObjects.Text;
  private espada?: Phaser.GameObjects.Graphics;
  private enIsla = false;
  private dialogo!: DialogueBox;

  constructor() {
    super('UI');
  }

  create(): void {
    const partida = this.registry.get('partida') as Partida;
    this.registry.set('vida-max', partida.corazones * 2);
    this.registry.set('vida', partida.corazones * 2);
    this.registry.set('pad', { x: 0, y: 0 });

    this.corazones = this.add
      .text(14, 10, '', {
        fontFamily: 'monospace',
        fontSize: '26px',
        color: '#e63946',
        stroke: '#0a1a3a',
        strokeThickness: 4,
      })
      .setDepth(100);
    this.mision = this.add
      .text(14, 44, '', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f4c542',
        stroke: '#0a1a3a',
        strokeThickness: 3,
      })
      .setDepth(100);
    this.mision.setWordWrapWidth(327);
    this.pintarCorazones();
    this.enIsla = this.scene.isActive('Island');
    this.mapa = undefined;

    this.dialogo = new DialogueBox(this);
    this.crearBotonMute();
    this.crearBotonMenu();
    if (this.sys.game.device.input.touch) this.crearControlesTactiles();
    this.pintarAccion();

    // Eventos globales del juego
    const eventos = this.game.events;
    const alDialogo = (evento: EventoDialogo) => {
      if (this.scene.isActive()) this.abrirDialogo(evento);
    };
    const alDano = () => this.recibirDano();
    /** Sin cantidad cura del todo; los corazones que sueltan los enemigos curan 2 (uno entero). */
    const alCurar = (datos?: { cantidad?: number }) => {
      const max = this.registry.get('vida-max') as number;
      const vida = this.registry.get('vida') as number;
      this.registry.set('vida', Math.min(max, vida + (datos?.cantidad ?? max)));
      this.pintarCorazones();
    };
    const alMision = () => this.pintarMision();
    const alCambiar = ({ escena, mapaId }: { escena: string; mapaId?: string }) => {
      this.mapa = mapaId;
      this.enIsla = escena === 'Island';
      this.pintarAccion();
      this.pintarMision();
    };
    const alSimbolo = ({ isla }: { isla: string }) => this.mostrarSimbolo(isla);
    eventos.on('dialogo', alDialogo);
    eventos.on('dano', alDano);
    eventos.on('curar', alCurar);
    eventos.on('mision-cambiada', alMision);
    eventos.on('escena-cambiada', alCambiar);
    eventos.on('simbolo-conseguido', alSimbolo);
    this.events.once('shutdown', () => {
      eventos.off('dialogo', alDialogo);
      eventos.off('dano', alDano);
      eventos.off('curar', alCurar);
      eventos.off('mision-cambiada', alMision);
      eventos.off('escena-cambiada', alCambiar);
      eventos.off('simbolo-conseguido', alSimbolo);
    });

    // ESC abre/cierra el menú de pausa (solo aquí, para no procesarlo dos veces)
    this.input.keyboard?.on('keydown-ESC', () => this.alternarPausa());

    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.dialogo.enCurso) this.dialogo.avanzar();
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.dialogo.enCurso) this.dialogo.avanzar();
    });

    this.pintarMision();
  }

  private abrirDialogo({ clave, alTerminar, retrato }: EventoDialogo): void {
    const lineas = DIALOGOS[clave];
    if (lineas === undefined) return;
    this.registry.set('dialogo-abierto', true);
    this.dialogo.abrir(lineas, () => {
      this.registry.set('dialogo-abierto', false);
      alTerminar?.();
    }, retrato);
  }

  private recibirDano(): void {
    const vida = Math.max(0, (this.registry.get('vida') as number) - 1);
    this.registry.set('vida', vida);
    this.pintarCorazones();
    this.cameras.main.flash(120, 230, 57, 70);
    if (vida <= 0) {
      this.registry.set('vida', this.registry.get('vida-max'));
      this.time.delayedCall(400, () => {
        this.pintarCorazones();
        this.game.events.emit('jugador-muerto');
      });
    }
  }

  private pintarCorazones(): void {
    const max = (this.registry.get('vida-max') as number) ?? 6;
    const vida = (this.registry.get('vida') as number) ?? max;
    let s = '';
    for (let i = 0; i < max / 2; i++) {
      const restante = vida - i * 2;
      s += restante >= 2 ? '♥' : restante === 1 ? '❥' : '♡';
    }
    this.corazones.setText(s);
  }

  /** Toast celebratorio al conseguir el símbolo guanche de una isla. */
  private mostrarSimbolo(_isla: string): void {
    const { width, height } = this.scale;
    const icono = this.add.image(width / 2, height / 2 - 40, 'simbolo').setScale(3).setDepth(400);
    const texto = this.add
      .text(width / 2, height / 2 + 10, '¡Símbolo guanche conseguido!', {
        fontFamily: 'monospace',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#f4c542',
        stroke: '#0a1a3a',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(400);
    this.tweens.add({
      targets: [icono, texto],
      y: '-=30',
      alpha: { from: 1, to: 0 },
      delay: 1600,
      duration: 700,
      onComplete: () => {
        icono.destroy();
        texto.destroy();
      },
    });
  }

  private pintarMision(): void {
    const partida = this.registry.get('partida') as Partida;
    const activas = Object.entries(partida.misiones).filter(([id, e]) =>
      e?.estado === 'activa' && MISIONES[id]?.pasos?.[e.paso]);
    const activa = activas.find(([id]) => this.mapa === 'dunas' && id === 'pastor-roque-nublo')
      ?? activas.find(([id]) => MISIONES[id].isla === partida.islaActual)
      ?? activas[0];
    if (activa === undefined) {
      const simbolos = partida.simbolos.length;
      this.mision.setText(simbolos > 0 ? `Símbolos guanches: ${simbolos}/8` : '');
      return;
    }
    const qm = this.registry.get('quest-manager') as QuestManager | undefined;
    const paso = qm?.pasoActual(activa[0]);
    if (this.mapa === 'dunas' && activa[0] === 'pastor-roque-nublo') {
      this.mision.setText(paso?.tipo === 'recoger' ? RASTRO.reunidas(activa[1].progreso)
        : paso?.tipo === 'derrotar' ? RASTRO.bicho : RASTRO.listo);
      return;
    }
    let objetivo = '';
    if (paso?.tipo === 'derrotar') {
      objetivo = ` — ${ESPECIES[paso.enemigo]?.nombre ?? paso.enemigo} ${qm!.progreso(activa[0])}/${paso.cantidad}`;
    } else if (paso?.tipo === 'recoger') {
      objetivo = ` — Consigue: ${paso.item} ${qm!.progreso(activa[0])}/${paso.cantidad}`;
    }
    this.mision.setText(`Misión: ${MISIONES[activa[0]].titulo}${objetivo}`);
  }

  private alternarPausa(): void {
    if (this.scene.isActive('Pausa')) {
      (this.scene.get('Pausa') as PausaScene).atras();
      return;
    }
    // En el mapa de viaje ESC ya significa «volver»; ahí no se abre el menú
    if (this.scene.isActive('TravelMap')) return;
    const pausadas = ['Island', 'Detail'].filter((k) => this.scene.isActive(k));
    if (pausadas.length === 0) return;
    for (const k of pausadas) this.scene.pause(k);
    this.scene.launch('Pausa', { pausadas });
    this.scene.bringToTop('Pausa');
  }

  private botonSuperior(desdeDerecha: number, activar: () => void) {
    const x = this.scale.width - desdeDerecha, y = 30;
    this.add.circle(x, y, 19, 0x10363d, 0.94).setStrokeStyle(1.5, 0xf3cb81).setDepth(300);
    this.add.zone(x, y, 46, 46).setDepth(302).setInteractive({ cursor: CURSOR.usar })
      .on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, evento: Phaser.Types.Input.EventData) => {
        evento.stopPropagation();
        activar();
      });
    return this.add.graphics({ x, y }).setDepth(301);
  }

  private crearBotonMenu(): void {
    const g = this.botonSuperior(80, () => this.alternarPausa());
    for (const y of [-6, 0, 6]) g.fillStyle(0xffefc9).fillRoundedRect(-9, y - 1.25, 18, 2.5, 1);
  }

  private crearBotonMute(): void {
    let silencio = localStorage.getItem(CLAVE_MUTE) === '1';
    this.game.sound.mute = silencio;
    const g = this.botonSuperior(30, () => {
      silencio = !silencio;
      this.game.sound.mute = silencio;
      localStorage.setItem(CLAVE_MUTE, silencio ? '1' : '0');
      pintar();
    });
    function pintar() {
      g.clear().fillStyle(0xffefc9).fillRect(-10, -4, 6, 8);
      g.fillTriangle(-7, 0, 0, -9, 0, 9);
      if (silencio) {
        g.lineStyle(2.4, 0xffae79).lineBetween(3, -4, 11, 4).lineBetween(3, 4, 11, -4);
      } else {
        for (const r of [5, 10])
          g.lineStyle(2, 0xffefc9).beginPath().arc(0, 0, r, -0.84, 0.84, false).strokePath();
      }
    }
    pintar();
  }

  private pintarAccion() {
    const usar = this.enIsla || this.mapa === 'dunas';
    this.iconoAccion?.setVisible(usar).setText(this.enIsla ? CARTA.mando : RASTRO.mando);
    this.espada?.setVisible(!usar);
  }

  /** Pad direccional + botón de ataque para pantallas táctiles. */
  private crearControlesTactiles(): void {
    const { height } = this.scale;
    const centro = { x: 96, y: height - 96 };
    const pad = this.registry.get('pad') as { x: number; y: number };

    this.add.circle(centro.x, centro.y, 62, 0x0a1a3a, 0.35).setDepth(250);
    const stick = this.add.circle(centro.x, centro.y, 28, 0xffffff, 0.45).setDepth(251);
    const zona = this.add
      .circle(centro.x, centro.y, 92, 0xffffff, 0.001)
      .setDepth(252)
      .setInteractive();

    const mover = (pointer: Phaser.Input.Pointer) => {
      const dx = pointer.x - centro.x;
      const dy = pointer.y - centro.y;
      const v = new Phaser.Math.Vector2(dx, dy);
      if (v.length() > 60) v.setLength(60);
      stick.setPosition(centro.x + v.x, centro.y + v.y);
      pad.x = Math.abs(v.x) > 14 ? Math.sign(v.x) : 0;
      pad.y = Math.abs(v.y) > 14 ? Math.sign(v.y) : 0;
    };
    const soltar = () => {
      stick.setPosition(centro.x, centro.y);
      pad.x = 0;
      pad.y = 0;
    };
    zona.on('pointerdown', mover);
    zona.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.isDown) mover(p);
    });
    zona.on('pointerup', soltar);
    zona.on('pointerout', soltar);

    const x = this.scale.width - 80, y = height - 96;
    const botonB = this.add.circle(x, y, 40, 0x9d3542, 0.84).setStrokeStyle(2.6, 0xf3cb81)
      .setDepth(251).setInteractive();
    this.iconoAccion = this.add.text(x, y, '', {
      fontFamily: 'Georgia, serif', fontSize: '32px', fontStyle: 'bold', color: '#fff3d4',
    }).setOrigin(0.5).setDepth(252);
    const hoja = this.espada = this.add.graphics({ x, y }).setDepth(252);
    hoja.lineStyle(6, 0xe7bd7a).lineBetween(-13, 13, -4, 4);
    hoja.lineStyle(7, 0xfdf6df).lineBetween(-4, 4, 12, -12);
    hoja.fillStyle(0xfdf6df).fillTriangle(8, -14, 16, -16, 14, -8);
    hoja.lineStyle(4, 0x683c31).lineBetween(-13, 0, 0, 13);
    hoja.lineStyle(3, 0xf7cb63).lineBetween(-12, -1, 1, 12);
    botonB.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      if (this.dialogo.enCurso) {
        this.dialogo.avanzar();
      } else {
        this.game.events.emit(this.enIsla ? 'accion-isla' : 'atacar');
      }
    });
  }
}
