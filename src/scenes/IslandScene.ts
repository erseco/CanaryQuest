import { CURSOR } from '../cursores';
import { SITIOS } from '../atlas/carta';
import { escalaDeIsla } from '../atlas/destinos';
import { rotular } from '../atlas/marcas';
import Phaser from 'phaser';
import { CARTA } from '../data/dialogos';
import { ISLAS, buscarTerminal, type IslaId } from '../data/islas';
import { Jugador } from '../sistemas/Jugador';
import { caminosDeIsla } from '../sistemas/RutaIsla';
import { Musica } from '../sistemas/Musica';
import { puebloDeTerminal } from '../puerto/paseo';

interface Poi {
  nombre: string;
  tipo: string;
  x: number;
  y: number;
}

const RADIO_POI = 48;

/** POIs del overworld que abren un mapa de detalle (pueblo, dunas, ciudades…). */
const ENTRADAS_DETALLE = new Set(['pueblo', 'dunas', 'las-palmas', 'roque-nublo']);

/**
 * Overworld de isla: ilustración + polígono andable + POIs.
 * Sin NPCs, monstruos ni items de misión — eso vive solo en DetailScene.
 */
export class IslandScene extends Phaser.Scene {
  private islaId!: IslaId;
  private jugador!: Jugador;
  private andable!: Phaser.Geom.Polygon;
  private pois: Poi[] = [];
  private poiCercano: Poi | null = null;
  private aviso!: Phaser.GameObjects.Text;
  private fondoAviso!: Phaser.GameObjects.Graphics;
  private saliendo = false;
  private localizador!: Phaser.GameObjects.Arc;
  private miniatura!: Phaser.GameObjects.Image;
  private camino!: Phaser.GameObjects.Graphics;
  private anterior?: { x: number; y: number; pasos: number };

  constructor() {
    super('Island');
  }

  init(datos: { islaId: IslaId; lugar?: string; entrada?: { x: number; y: number } }): void {
    this.islaId = datos.islaId;
    this.saliendo = false;
    this.poiCercano = null;
  }

  create(datos: { islaId: IslaId; lugar?: string; entrada?: { x: number; y: number } }): void {
    const isla = ISLAS[this.islaId];
    const fondo = this.add.image(0, 0, `isla-${this.islaId}`).setOrigin(0);

    const mapa = this.make.tilemap({ key: `map-${this.islaId}` });
    const orilla = mapa.getObjectLayer('colisiones')!.objects[0];
    this.andable = new Phaser.Geom.Polygon(
      orilla.polygon!.map((p) => new Phaser.Math.Vector2(p.x, p.y)),
    );
    this.pois = mapa.getObjectLayer('pois')!.objects.map((o) => ({
      nombre: o.name,
      tipo: o.type!,
      x: o.x!,
      y: o.y!,
    }));
    const spawn = datos.entrada ?? this.pois.find((p) => p.nombre === (datos.lugar ?? 'spawn'))!;
    this.jugador = new Jugador(this, spawn.x, spawn.y, (x, y) =>
      Phaser.Geom.Polygon.Contains(this.andable, x, y),
    );

    this.jugador.setDepth(12);
    const ruta = caminosDeIsla(this.andable.points);
    this.camino = this.add.graphics().setDepth(4);
    this.anterior = undefined;
    const ir = (poi: Poi) => {
      if (this.saliendo || this.jugador.bloqueado) return;
      this.jugador.seguirRuta(ruta(this.jugador, poi));
      this.anterior = undefined;
      if (this.jugador.ruta.length) {
        this.poiCercano = null;
        this.avisar(CARTA.rumbo(buscarTerminal(poi.nombre)?.terminal.nombre ?? this.nombrePoi(poi)));
      }
    };
    rotular(this, fondo.width, this.pois.filter(p => p.tipo !== 'spawn'),
      p => CARTA.abreviados[p.nombre] ?? this.nombrePoi(p),
      p => buscarTerminal(p.nombre)?.terminal.tipo ?? p.tipo, ir);

    this.cameras.main.setBounds(0, 0, fondo.width, fondo.height);
    this.cameras.main.startFollow(this.jugador, true, 0.08, 0.08);
    this.cameras.main.fadeIn(300);

    // Tap-to-move / activar POI
    this.input.on(
      'pointerdown',
      (pointer: Phaser.Input.Pointer, objetos: Phaser.GameObjects.GameObject[]) => {
        if (objetos.length) return;
        const mundo = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        // Incluir el pie de la marca y el margen que cubre un dedo.
        let cerca: Poi | undefined;
        let radio = 17;
        for (const p of this.pois) {
          if (p.tipo === 'spawn') continue;
          const d = Math.hypot(p.x - mundo.x, Math.max(0, Math.abs(p.y - 7 - mundo.y) - 7));
          if (d < radio) { cerca = p; radio = d; }
        }
        if (cerca) ir(cerca);
        else this.jugador.irA(mundo.x, mundo.y);
      },
    );

    this.fondoAviso = this.add.graphics().setScrollFactor(0).setDepth(99);
    this.aviso = this.add
      .text(this.scale.width / 2, this.scale.height - 48, '', {
        fontFamily: 'Georgia, serif',
        fontStyle: 'bold',
        fontSize: '17px',
        color: '#fff3d4',
        align: 'center',
        wordWrap: { width: 524 },
        padding: { x: 16, y: 11 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100)
      .setVisible(false)
      .on('pointerdown', () => this.activarPoi());

    this.input.keyboard?.on('keydown-E', () => this.activarPoi());
    this.input.keyboard?.on('keydown-ENTER', () => this.activarPoi());
    const alTocar = () => { if (this.scene.isActive()) this.activarPoi(); };
    this.game.events.on('accion-isla', alTocar);
    this.events.once('shutdown', () => this.game.events.off('accion-isla', alTocar));

    const abrirCarta = () =>
      this.scene.start('Carta', {
        islaId: this.islaId,
        entrada: { x: this.jugador.x, y: this.jugador.y },
      });
    const islaActual = this.add.text(0, 30, isla.nombre, {
      fontFamily: 'Georgia, serif', fontSize: '22px', color: '#fff2d6', fontStyle: 'bold',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);
    const ancho = islaActual.width + 129;
    const centro = this.scale.width / 2;
    const izquierda = centro - ancho / 2;
    islaActual.x = izquierda + 16 + islaActual.width / 2;
    const eje = izquierda + ancho - 82;
    const banda = this.add.graphics().setScrollFactor(0).setDepth(99);
    banda.fillStyle(0x0b343e, 0.94).fillRoundedRect(izquierda, 8, ancho, 44, 13);
    banda.lineStyle(1.5, 0xe7be72).strokeRoundedRect(izquierda, 8, ancho, 44, 13);
    banda.lineStyle(1, 0xb9c395, 0.64).lineBetween(eje - 15, 17, eje - 15, 43);
    banda.lineStyle(1.5, 0xffdf96).strokeCircle(eje + 4, 30, 10);
    banda.fillStyle(0xffdf96).fillTriangle(eje + 9, 22, eje, 28, eje + 7, 32);
    banda.fillStyle(0x74ccb7).fillTriangle(eje - 1, 38, eje, 28, eje + 7, 32);
    this.add.text(eje + 21, 30, CARTA.carta, {
      fontFamily: 'Georgia, serif', fontSize: '17px', color: '#ffe2a5',
    }).setOrigin(0, 0.5).setDepth(100).setScrollFactor(0);
    this.add.zone(centro, 30, ancho, 47).setName(CARTA.titulo)
      .setDepth(101).setScrollFactor(0).setInteractive({ cursor: CURSOR.usar }).on('pointerdown', abrirCarta);
    this.input.keyboard?.on('keydown-C', abrirCarta);

    // La miniatura usa la misma textura y proyección que el terreno bajo los pies.
    const borde = this.add.rectangle(878, 130, 124, 104, 0xf4d8a0).setDepth(89).setScrollFactor(0);
    this.miniatura = this.add
      .image(878, 130, fondo.texture.key)
      .setDisplaySize(120, 100)
      .setScrollFactor(0)
      .setDepth(90)
      .setInteractive({ cursor: CURSOR.usar });
    this.localizador = this.add
      .circle(0, 0, 4, 0xffde7c)
      .setStrokeStyle(2, 0x315054)
      .setScrollFactor(0)
      .setDepth(92);
    const destinos = this.pois
      .filter((p) => p.tipo !== 'spawn')
      .map((p) => ({
        p,
        marca: this.add
          .circle(0, 0, 2.5, 0xf3e9cd)
          .setStrokeStyle(1, 0x314844)
          .setScrollFactor(0)
          .setDepth(91),
      }));
    const situar = () =>
      destinos.forEach(({ p, marca }) =>
        marca.setPosition(
          this.miniatura.x + (p.x / fondo.width - 0.5) * this.miniatura.displayWidth,
          this.miniatura.y + (p.y / fondo.height - 0.5) * this.miniatura.displayHeight,
        ),
      );
    situar();
    let ampliada = false;
    const ampliar = () => {
      ampliada = !ampliada;
      this.miniatura
        .setPosition(ampliada ? 480 : 878, ampliada ? 271 : 130)
        .setDisplaySize(ampliada ? 432 : 120, ampliada ? 360 : 100);
      borde
        .setPosition(this.miniatura.x, this.miniatura.y)
        .setSize(this.miniatura.displayWidth + 4, this.miniatura.displayHeight + 4);
      situar();
    };
    this.miniatura.on('pointerdown', ampliar);
    this.input.keyboard?.on('keydown-M', ampliar);
    Musica.reproducir(this, 'musica-isla');

    // Depuración: ?debug=1 pinta el polígono andable
    if (new URLSearchParams(location.search).get('debug') === '1') {
      const g = this.add.graphics().setDepth(50);
      g.lineStyle(3, 0xff00ff, 0.8);
      g.strokePoints(this.andable.points, true);
    }

    this.game.events.emit('escena-cambiada', { escena: 'Island', islaId: this.islaId });
  }

  update(_time: number, delta: number): void {
    this.jugador.bloqueado = this.registry.get('dialogo-abierto') === true;
    const pad = (this.registry.get('pad') as { x: number; y: number }) ?? { x: 0, y: 0 };
    this.jugador.padTactil.set(pad.x, pad.y);
    this.jugador.actualizar(delta);
    this.pintarCamino();

    this.localizador.setPosition(
      this.miniatura.x + (this.jugador.x / this.miniatura.width - 0.5) * this.miniatura.displayWidth,
      this.miniatura.y + (this.jugador.y / this.miniatura.height - 0.5) * this.miniatura.displayHeight,
    );
    // Durante el trayecto, E detiene la marcha aunque pasemos junto a otra marca.
    if (this.jugador.ruta.length) return;
    // Detectar POI cercano
    let cercano: Poi | null = null;
    let radio = RADIO_POI;
    for (const p of this.pois) {
      if (p.tipo === 'spawn') continue;
      const distancia = Math.hypot(p.x - this.jugador.x, p.y - this.jugador.y);
      if (distancia < radio) {
        cercano = p;
        radio = distancia;
      }
    }
    if (cercano !== this.poiCercano || (cercano === null && this.aviso.visible)) {
      this.poiCercano = cercano;
      if (cercano === null) {
        this.fondoAviso.clear();
        this.aviso.setVisible(false).disableInteractive();
      } else {
        const activo = cercano.tipo !== 'paisaje';
        this.avisar(this.etiquetaPoi(cercano) + (activo ? CARTA.activar : ''), activo);
      }
    }
  }

  private avisar(texto: string, activo = true) {
    const { x, y, width, height } = this.aviso.setText(texto).setVisible(true);
    if (activo) this.aviso.setInteractive({ cursor: CURSOR.usar });
    else this.aviso.disableInteractive();
    this.fondoAviso.clear().fillStyle(0x0b343e, 0.94)
      .fillRoundedRect(x - width / 2, y - height / 2, width, height, 13)
      .lineStyle(1.5, 0xe7be72).strokeRoundedRect(x - width / 2, y - height / 2, width, height, 13);
  }

  /** Las migas desaparecen a los pies del viajero. Pulsar el aviso o E
   * sigue siendo necesario para entrar aunque se llegue caminando. */
  private pintarCamino() {
    const { x, y, ruta } = this.jugador;
    const ultimo = this.anterior;
    if (ultimo && ultimo.pasos === ruta.length && (!ruta.length || Math.hypot(x - ultimo.x, y - ultimo.y) < 7)) return;
    this.anterior = { x, y, pasos: ruta.length };
    this.camino.clear();
    let a = x, b = y;
    for (const punto of ruta) {
      const dx = punto.x - a, dy = punto.y - b;
      const d = Math.hypot(dx, dy);
      for (let t = d - 2; t > 6; t -= 13) {
        const u = a + t * dx / d, v = b + t * dy / d;
        this.camino.fillStyle(0x13353c, 0.8).fillCircle(u, v, 3.65);
        this.camino.fillStyle(0xffeaaa).fillCircle(u, v - 0.28, 2.26);
      }
      a = punto.x;
      b = punto.y;
    }
  }

  private nombrePoi(poi: Poi): string {
    return buscarTerminal(poi.nombre)?.terminal.nombre.replace(/^Puerto de |^Aeropuerto de /, '')
      ?? ISLAS[this.islaId].zonas?.find(z => z.mapa === poi.nombre)?.etiqueta
      ?? CARTA.lugares[poi.nombre] ?? poi.nombre;
  }

  private etiquetaPoi(poi: Poi): string {
    const terminal = buscarTerminal(poi.nombre)?.terminal;
    if (terminal) return `${terminal.nombre} (${terminal.tipo === 'puerto' ? 'ferry' : 'Binter'})`;
    return this.nombrePoi(poi);
  }

  private activarPoi(): void {
    if (this.jugador.ruta.length) {
      this.jugador.pararObjetivo();
      return;
    }
    if (this.poiCercano === null || this.saliendo) return;
    const poi = this.poiCercano;
    const pueblo = puebloDeTerminal(poi.nombre);
    if (ENTRADAS_DETALLE.has(poi.nombre) || poi.tipo === 'entrada') {
      this.saliendo = true;
      this.cameras.main.fadeOut(250);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        const escala = escalaDeIsla(this.islaId, poi.nombre);
        if (escala) {
          this.scene.start('Visita', { sitio: escala.pueblo, escala: escala.escala });
          return;
        }
        if (Object.hasOwn(SITIOS, poi.nombre)) {
          this.scene.start('Visita', { sitio: poi.nombre });
          return;
        }
        if (poi.nombre === 'pueblo') {
          this.scene.start('Puerto', { entrada: { x: poi.x, y: poi.y } });
          return;
        }
        this.scene.start('Detail', {
          mapaId: poi.nombre,
          retorno: { islaId: this.islaId, x: poi.x, y: poi.y },
        });
      });
    } else if (pueblo) {
      // Terminal del ferry que es también un pueblo: se entra en él y desde su muelle se embarca.
      this.saliendo = true;
      this.scene.start('Puerto', { pueblo, entrada: { x: poi.x, y: poi.y } });
    } else if (poi.tipo === 'transporte') {
      this.scene.start('TravelMap', { origen: this.islaId, terminal: poi.nombre });
    } else if (poi.tipo === 'hito') {
      this.game.events.emit('llegar', { poi: poi.nombre });
    }
  }
}
