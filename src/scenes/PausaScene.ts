import Phaser from 'phaser';
import { GUARDADO, PAUSA } from '../data/dialogos';
import { abrirLugares } from '../lugares';
import { cargarJuego } from '../puerto/cargarJuego';
import { menuPaseo } from '../puerto/menuPaseo';
import { abrirPostales } from '../puerto/postales';
import { Musica } from '../sistemas/Musica';
import { SaveManager, type Partida } from '../sistemas/SaveManager';
import '../puerto/puerto.css';

/** El mapa y su HUD siguen dibujados, con la entrada en manos del diálogo. */
export class PausaScene extends Phaser.Scene {
  constructor() {
    super('Pausa');
  }

  create({ origen }: { origen: 'Island' | 'Detail' }): void {
    const partida = this.registry.get('partida') as Partida;
    const guardar = () => this.game.events.emit('guardar-partida');
    const control = new AbortController();
    const root = document.createElement('section');
    root.className = 'puerto pausa-mapa';
    const menu = menuPaseo({
      ajustar: () => Musica.aplicarAjustes(this.game),
      silencio: Musica.silenciada(),
      silenciar: () => Musica.alternarMute(this.game),
    }, origen === 'Island' ? 'mapa' : 'detalle');
    const estado = menu.querySelector<HTMLElement>('.estado-partida')!;
    function informar(texto: string) {
      estado.textContent = texto;
      estado.scrollIntoView({ block: 'nearest' });
    }
    let secundario: HTMLDialogElement | undefined;
    const confirmar = (borrar: boolean) => {
      const aviso = document.createElement('dialog');
      aviso.className = 'menu-paseo confirmar-partida';
      aviso.setAttribute('aria-labelledby', 'pregunta-partida');
      aviso.innerHTML = `<h2 id="pregunta-partida">${borrar ? PAUSA.borrar : GUARDADO.salir}</h2>
        <p role="status">${SaveManager.temporal() ? GUARDADO.breve : ''}</p>
        <button class="seguir" autofocus>${PAUSA.cancelar}</button>
        <button>${borrar ? PAUSA.confirmar : GUARDADO.confirmar}</button>`;
      const [cancelar, aceptar] = aviso.querySelectorAll('button');
      cancelar.onclick = () => aviso.close();
      aceptar.onclick = () => {
        if (borrar) {
          if (SaveManager.borrar()) window.location.reload();
          else aviso.querySelector('p')!.textContent = GUARDADO.sinBorrar;
          return;
        }
        guardar();
        this.scene.stop(origen);
        this.scene.stop('UI');
        this.scene.start('Title');
      };
      aviso.onclose = () => aviso.remove();
      root.append(aviso);
      aviso.showModal();
      return aviso;
    };

    menu.onclick = e => {
      const accion = (e.target as HTMLElement).closest('button')?.dataset.accion;
      switch (accion) {
        case 'cerrar-menu':
          menu.close();
          break;
        case 'guardar':
          guardar();
          if (!SaveManager.temporal()) this.sound.play('sfx-achievement', { volume: 0.5 });
          informar(SaveManager.temporal() ? GUARDADO.breve : GUARDADO.guardado);
          break;
        case 'salir':
        case 'reiniciar':
          secundario = confirmar(accion === 'reiniciar');
          break;
        case 'lugares':
          secundario = abrirLugares({
            isla: partida.islaActual,
            visitar: ({ pueblo, escala }) => {
              this.scene.stop(origen);
              this.scene.stop('UI');
              this.scene.start('Visita', { sitio: pueblo, escala });
            },
          });
          break;
        case 'postales':
          secundario = abrirPostales(root, partida, guardar);
          if (!secundario) informar(PAUSA.sinPostales);
          break;
        case 'inventario':
        case 'misiones':
          cargarJuego(control.signal, () => import('../puerto/cuaderno'), ({ crearCuaderno }) => {
            const libro = crearCuaderno(partida, guardar);
            secundario = libro.dialogo;
            document.body.append(libro.dialogo);
            libro.dialogo.onclose = () => libro.dialogo.remove();
            libro.abrir(accion);
          });
          break;
        case 'viajero':
          cargarJuego(control.signal, () => import('../puerto/vestidor'), ({ vestidorMapa }) => {
            try {
              vestidorMapa(root, partida, () => {
                guardar();
                this.scene.get(origen).events.emit('cambiar-atuendo');
              }, control.signal);
            } catch {
              informar(PAUSA.sinVestidor);
            }
          });
          break;
      }
    };
    menu.onkeydown = e => {
      e.stopPropagation();
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const lista = [...menu.querySelectorAll<HTMLElement>('button:enabled, input, summary')].filter(b => b.offsetHeight);
      const i = lista.indexOf(document.activeElement as HTMLElement);
      lista[(i + lista.length + (e.key === 'ArrowUp' ? -1 : 1)) % lista.length].focus();
    };
    menu.onclose = () => {
      this.scene.resume(origen);
      this.scene.resume('UI');
      this.scene.stop();
    };
    this.events.once('shutdown', () => {
      control.abort();
      secundario?.close();
      secundario?.remove();
      menu.onclose = null;
      menu.close();
      root.remove();
    });
    root.append(menu);
    document.body.append(root);
    menu.showModal();
    if (SaveManager.temporal()) informar(GUARDADO.breve);
  }
}
