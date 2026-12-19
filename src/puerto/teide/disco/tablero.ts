import { DISCO as t } from '../../../data/dialogos';
import './juego.css';

export function tableroDisco(rotulo: string, reiniciar: string, mandos: string) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama sol-madera';
  panel.setAttribute('aria-label', rotulo);
  panel.setAttribute('aria-describedby', 'info-sol');
  panel.innerHTML = `<header>
  <div><small></small><h2></h2></div>
  <div><button class="pausa" aria-keyshortcuts="P"></button><button class="cerrar">${t.cerrar}</button></div>
 </header>
 <div class="campo"></div>
 <footer>
 <p role="status" id="info-sol"></p>
 <div class="mandos">
 <button class="guia" aria-keyshortcuts="H"></button>
 <button class="volver" aria-label="${reiniciar}" title="${reiniciar}" aria-keyshortcuts="R">↺</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 <button class="otra" hidden>${t.otra}</button>
 </div><small>${mandos}</small>
 </footer>`;
  const [pausa, salir, guia, reinicio, principal, otra] = panel.querySelectorAll('button');
  const cuenta = panel.querySelector('small')!,
    nombre = panel.querySelector('h2')!,
    aviso = panel.querySelector('p')!;
  const campo = panel.querySelector<HTMLElement>('.campo')!;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = new AbortController(),
    opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;

  function vincular(cerrar: () => void, pausar: () => void, accion: () => void, ayudar: () => void, volver: () => void) {
    panel.oncancel = e => {
      e.preventDefault();
      cerrar();
    };
    salir.onclick = cerrar;
    pausa.onclick = pausar;
    principal.onclick = accion;
    guia.onclick = () => ayudar();
    reinicio.onclick = volver;
  }
  function observar(
    puerto: HTMLElement,
    pausado: () => boolean,
    pausar: () => void,
    soltar: () => void,
    ayudar: (b: boolean) => void,
    reajustar: () => void,
  ) {
    window.addEventListener(
      'blur',
      () => {
        if (!pausado()) pausar();
      },
      opts,
    );
    window.addEventListener(
      'resize',
      () => {
        soltar();
        reajustar();
      },
      opts,
    );
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden && !pausado()) pausar();
      },
      opts,
    );
    reducido.addEventListener(
      'change',
      () => {
        ayudar(reducido.matches);
        reajustar();
      },
      opts,
    );
    puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
    const observador = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
    observador?.observe(campo);
    control.signal.addEventListener('abort', () => observador?.disconnect());
  }
  return {
    panel,
    pausa,
    guia,
    reinicio,
    principal,
    otra,
    cuenta,
    nombre,
    aviso,
    campo,
    reducido,
    control,
    abierto,
    vincular,
    observar,
  };
}
