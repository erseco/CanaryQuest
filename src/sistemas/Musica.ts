import Phaser from 'phaser';
import { AjustesStore } from './Ajustes';
import { casilla } from './almacen';

const silencio = casilla('canaryquest-mute');

/**
 * Música de fondo compartida entre escenas: una sola pista sonando,
 * cambio con parada de la anterior, y botón de mute persistente.
 */
export const Musica = {
  silenciada: () => silencio.leer() === '1',
  reproducir(escena: Phaser.Scene, clave: string): void {
    const sonando = escena.registry.get('musica-actual') as
      | Phaser.Sound.BaseSound
      | undefined;
    if (sonando?.key === clave && sonando.isPlaying) return;
    sonando?.stop();
    escena.game.sound.mute = silencio.leer() === '1';
    const ajustes = AjustesStore.cargar();
    escena.game.sound.volume = ajustes.volumen;
    const pista = escena.game.sound.add(clave, { loop: true, volume: ajustes.musica });
    // Los navegadores bloquean el audio hasta el primer gesto del usuario.
    if (escena.game.sound.locked) {
      escena.game.sound.once(Phaser.Sound.Events.UNLOCKED, () => pista.play());
    } else {
      pista.play();
    }
    escena.registry.set('musica-actual', pista);
  },

  /** Aplica los ajustes guardados al audio que ya está sonando. */
  aplicarAjustes(game: Phaser.Game): void {
    const ajustes = AjustesStore.cargar();
    game.sound.volume = ajustes.volumen;
    const pista = game.registry.get('musica-actual') as Phaser.Sound.WebAudioSound | undefined;
    pista?.setVolume(ajustes.musica);
  },

  /** Activa o silencia el sonido y lo recuerda; devuelve si queda silenciado. */
  alternarMute(game: Phaser.Game): boolean {
    const nuevo = !game.sound.mute;
    game.sound.mute = nuevo;
    silencio.guardar(nuevo ? '1' : '0');
    return nuevo;
  },

  crearBotonMute(escena: Phaser.Scene): void {
    const muted = silencio.leer() === '1';
    const boton = escena.add
      .text(escena.scale.width - 12, 12, muted ? '🔇' : '🔊', { fontSize: '26px' })
      .setOrigin(1, 0)
      .setScrollFactor(0)
      .setDepth(1000)
      .setInteractive({ useHandCursor: true });
    boton.on('pointerdown', (_pointer: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      const nuevo = Musica.alternarMute(escena.game);
      boton.setText(nuevo ? '🔇' : '🔊');
    });
  },
};
