import { GUARDADO } from './data/dialogos';
import './avisoGuardado.css';

let anterior: AbortController | undefined;

/** Esperar al cierre del minijuego para que el aviso no quede detrás de él. */
export function avisarGuardado({ temporal }: { temporal: boolean }) {
  anterior?.abort();
  const control = new AbortController();
  anterior = control;
  const { signal } = control;
  function mostrar() {
    const modal = document.querySelector('dialog[open]');
    if (modal) {
      modal.addEventListener('close', mostrar, { once: true, signal });
      return;
    }
    const aviso = document.createElement('p');
    aviso.className = 'aviso-guardado';
    aviso.setAttribute('role', 'status');
    aviso.textContent = temporal ? GUARDADO.temporal : GUARDADO.recuperado;
    document.body.append(aviso);
    const timer = window.setTimeout(() => control.abort(), temporal ? 7800 : 3600);
    signal.addEventListener('abort', () => {
      window.clearTimeout(timer);
      aviso.remove();
    }, { once: true });
  }
  mostrar();
}
