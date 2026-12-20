import Phaser from 'phaser';
import type { Punto } from '../data/islas';
import { oirPuerto } from '../puerto/sebo/cabos';
import { salidaAudio } from './Musica';
import { atuendo } from './Viajero';
import { vestirMapa } from './ropaMapa';
import { aspectoCan } from './Chispa';
import { mascotaMapa } from './chispaMapa';
import type { Partida } from './SaveManager';

export const VELOCIDAD = 120;

/**
 * Héroe controlable con teclado (flechas/WASD) y tap-to-move.
 * La escena puede pasar `puedeEstar` para restringir el movimiento
 * (p. ej. polígono de costa en las islas). En escenas con tilemap,
 * basta el collider de arcade y `puedeEstar` se omite.
 */
export class Jugador extends Phaser.Physics.Arcade.Sprite {
  private cursors: Phaser.Types.Input.Keyboard.CursorKeys;
  private teclas: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;
  private objetivo: Punto | null = null;
  private pasos: Punto[] = [];
  private puedeEstar: (x: number, y: number) => boolean;
  /** Dirección virtual del pad táctil (-1..1 en cada eje). */
  public padTactil = new Phaser.Math.Vector2(0, 0);
  public bloqueado = false;
  public direccion: 'front' | 'back' | 'left' | 'right' = 'front';
  public invulnerable = false;
  private ultimoAtaque = 0;
  private readonly botas = oirPuerto(() => salidaAudio(this.scene.sound));
  private distancia = 0;
  private derecha = false;
  private mascotas: ReturnType<typeof mascotaMapa>[] = [];

  constructor(
    escena: Phaser.Scene,
    x: number,
    y: number,
    puedeEstar?: (x: number, y: number) => boolean,
  ) {
    super(escena, x, y, 'viajero', 0);
    escena.add.existing(this);
    escena.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.body!.setSize(20, 14);
    (this.body as Phaser.Physics.Arcade.Body).setOffset(6, 50);
    this.puedeEstar = puedeEstar ?? (() => true);
    this.actualizarAspecto();
    escena.events.on('cambiar-atuendo', this.actualizarAspecto, this);
    this.once('destroy', () => escena.events.off('cambiar-atuendo', this.actualizarAspecto, this));
    this.cursors = escena.input.keyboard!.createCursorKeys();
    this.teclas = escena.input.keyboard!.addKeys('W,A,S,D') as Jugador['teclas'];
    this.once('destroy', this.botas.callar);
  }

  private actualizarAspecto(): void {
    const { scene, x, y } = this;
    const partida = scene.registry.get('partida') as Partida;
    vestirMapa(scene.textures, atuendo(partida));
    for (const mascota of this.mascotas) mascota.figura.destroy();
    this.mascotas.length = 0;
    if (!partida.chispa && !partida.bizcocho) return;
    // Junto a la costa a veces solo hay sitio detrás del viajero.
    const sitios = [[-31, 0], [31, 0], [-24, -23], [24, -23], [0, 29], [0, -32]]
      .filter(([a, b]) => this.puedeEstar(x + a, y + b) && this.puedeEstar(x + a / 2, y + b / 2));
    const llamar = (aspecto: ReturnType<typeof aspectoCan> | 'bizcocho', distancia: number) => {
      const [a, b] = sitios.shift() ?? [0, 0];
      this.mascotas.push(mascotaMapa(scene, x + a, y + b, aspecto, distancia));
    };
    if (partida.chispa) llamar(aspectoCan(partida), 34);
    if (partida.bizcocho) llamar('bizcocho', partida.chispa ? 65 : 32);
  }

  irA(x: number, y: number): void {
    if (this.bloqueado) return;
    this.pasos.length = 0;
    this.objetivo = { x, y };
  }

  /** Solo al tocar un marcador de la isla. Un toque libre sigue apuntando al suelo. */
  seguirRuta(ruta: Punto[]): void {
    if (this.bloqueado) return;
    this.objetivo = null;
    this.pasos = ruta.slice();
  }

  get ruta(): readonly Punto[] {
    return this.pasos;
  }

  pararObjetivo(): void {
    this.pasos.length = 0;
    this.objetivo = null;
  }

  actualizar(delta: number): void {
    for (const mascota of this.mascotas) mascota.actualizar(this.x, this.y, this.depth);
    if (this.bloqueado) {
      this.setVelocity(0, 0);
      this.pararAnimacion();
      return;
    }

    let dx =
      (this.cursors.left.isDown || this.teclas.A.isDown ? -1 : 0) +
      (this.cursors.right.isDown || this.teclas.D.isDown ? 1 : 0) +
      this.padTactil.x;
    let dy =
      (this.cursors.up.isDown || this.teclas.W.isDown ? -1 : 0) +
      (this.cursors.down.isDown || this.teclas.S.isDown ? 1 : 0) +
      this.padTactil.y;
    dx = Phaser.Math.Clamp(dx, -1, 1);
    dy = Phaser.Math.Clamp(dy, -1, 1);

    // Arcade ya ha avanzado el cuerpo cuando se ejecuta Scene.update.
    // El sprite recibe esa posición en postUpdate. Usar los pies actuales
    // evita pasar de largo en el último fotograma junto a un acantilado.
    const cuerpo = this.body as Phaser.Physics.Arcade.Body;
    const x = this.pasos.length ? cuerpo.center.x : this.x;
    const y = this.pasos.length ? cuerpo.bottom : this.y;
    const avance = Math.hypot(cuerpo.center.x - this.x, cuerpo.bottom - this.y);
    if (avance < 14) this.distancia += avance;
    if (this.distancia >= 32) {
      this.distancia -= 32;
      this.derecha = !this.derecha;
      this.botas.sonar('jable', this.derecha ? 1.04 : 0.96);
    }
    let restante = 0;
    if (dx !== 0 || dy !== 0) {
      this.pararObjetivo(); // el teclado/pad manda
    } else {
      while (this.pasos.length || this.objetivo) {
        const meta = this.pasos[0] ?? this.objetivo!;
        restante = Math.hypot(meta.x - x, meta.y - y);
        if (restante >= (this.pasos.length ? 3 : 6)) {
          dx = (meta.x - x) / restante;
          dy = (meta.y - y) / restante;
          break;
        }
        if (this.pasos.length) this.pasos.shift();
        else this.objetivo = null;
      }
    }

    const vector = new Phaser.Math.Vector2(dx, dy);
    if (vector.length() > 1) vector.normalize();

    // Validar contra el terreno andable, con deslizamiento por ejes.
    const paso = (VELOCIDAD * delta) / 1000;
    let vx = vector.x;
    let vy = vector.y;
    let velocidad = VELOCIDAD;
    if (this.pasos.length) {
      // Cerca de un muelle, anticipar por ejes hasta más allá de la meta
      // puede parar al viajero a mitad de camino aunque el segmento sea válido.
      const avance = Math.min(restante, paso * 3);
      if (!this.puedeEstar(x + vx * avance, y + vy * avance)) {
        this.pararObjetivo();
        vx = vy = 0;
      }
      velocidad = Math.min(velocidad, restante * 14);
    } else {
      if (vx !== 0 && !this.puedeEstar(this.x + vx * paso * 3, this.y)) {
        vx = 0;
        this.objetivo = null;
      }
      if (vy !== 0 && !this.puedeEstar(this.x, this.y + vy * paso * 3)) {
        vy = 0;
        this.objetivo = null;
      }
    }

    this.setVelocity(vx * velocidad, vy * velocidad);

    if (vx !== 0 || vy !== 0) {
      if (Math.abs(vx) >= Math.abs(vy)) {
        this.direccion = vx < 0 ? 'left' : 'right';
      } else {
        this.direccion = vy < 0 ? 'back' : 'front';
      }
      this.anims.play(`viajero-${this.direccion}-walk`, true);
    } else {
      this.pararAnimacion();
    }
  }

  /**
   * Golpe de espada hacia la dirección actual. Devuelve el círculo de
   * impacto, o null si aún está en cooldown o el jugador está bloqueado.
   */
  atacar(): { x: number; y: number; radio: number } | null {
    const ahora = this.scene.time.now;
    if (this.bloqueado || ahora - this.ultimoAtaque < 350) return null;
    this.ultimoAtaque = ahora;

    const offsets: Record<Jugador['direccion'], [number, number, number]> = {
      front: [0, 10, 90],
      back: [0, -46, -90],
      left: [-22, -18, 180],
      right: [22, -18, 0],
    };
    const [ox, oy, angulo] = offsets[this.direccion];
    const tajo = this.scene.add
      .image(this.x + ox, this.y + oy, 'slash')
      .setAngle(angulo)
      .setDepth(this.depth + 1);
    this.scene.tweens.add({
      targets: tajo,
      alpha: 0,
      scale: 1.4,
      duration: 150,
      onComplete: () => tajo.destroy(),
    });
    this.scene.sound.play('sfx-hit', { volume: 0.5 });
    return { x: this.x + ox, y: this.y + oy - 4, radio: 30 };
  }

  /** Daño recibido: knockback + invulnerabilidad parpadeante de 1 s. */
  recibirDano(desdeX: number, desdeY: number): void {
    if (this.invulnerable) return;
    this.invulnerable = true;
    const angulo = Math.atan2(this.y - desdeY, this.x - desdeX);
    this.x += Math.cos(angulo) * 18;
    this.y += Math.sin(angulo) * 18;
    this.scene.sound.play('sfx-hurt', { volume: 0.6 });
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.setAlpha(1);
        this.invulnerable = false;
      },
    });
  }

  private pararAnimacion(): void {
    const actual = this.anims.currentAnim?.key;
    if (actual !== undefined) {
      this.anims.stop();
      this.setFrame({front:0,back:5,left:10,right:15}[this.direccion]);
    }
  }
}
