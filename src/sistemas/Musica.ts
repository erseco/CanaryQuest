import Phaser from 'phaser';
import { AjustesStore } from './Ajustes';
import { casilla } from './almacen';

const silencio = casilla('canaryquest-mute');

export function salidaAudio(s: Phaser.Scene['sound']) {
  if ('context' in s && 'destination' in s && !s.locked && !s.mute && s.volume > 0
    && s.context.state === 'running') return { context: s.context, destination: s.destination };
}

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
    if (sonando?.key === clave && (sonando.isPlaying || escena.sound.locked)) return;
    if (sonando) escena.sound.remove(sonando);
    escena.game.sound.mute = silencio.leer() === '1';
    const ajustes = AjustesStore.cargar();
    escena.game.sound.volume = ajustes.volumen;
    const pista = escena.game.sound.add(clave, { loop: true, volume: ajustes.musica });
    escena.registry.set('musica-actual', pista);
    // El primer gesto puede llegar cuando ya hemos cambiado de escena.
    if (escena.game.sound.locked) {
      const registro = escena.registry;
      escena.game.sound.once(Phaser.Sound.Events.UNLOCKED, () => {
        if (registro.get('musica-actual') === pista) pista.play();
      });
    } else {
      pista.play();
    }
  },

  /** Una misma acción puede resolver un minijuego y su misión. */
  progreso(s: Phaser.Scene['sound'], fin: boolean) {
    // El mezclador sin audio de Phaser admite play, pero no consulta pistas.
    // Una recompensa también debe completarse con ese gestor.
    if (s.locked || s.mute || !s.volume || typeof s.isPlaying !== 'function' || s.isPlaying('sfx-logro')) return;
    if (s.isPlaying('sfx-avance')) {
      if (!fin) return;
      s.removeByKey('sfx-avance');
    }
    s.play(fin ? 'sfx-logro' : 'sfx-avance', { volume: 0.43 });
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
    // Antes del primer gesto el contexto suspendido aún no refleja la ganancia.
    const nuevo = !Musica.silenciada();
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
