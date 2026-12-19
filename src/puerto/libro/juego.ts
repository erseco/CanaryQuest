import type * as T from 'three';
import { LIBRO as t } from '../../data/dialogos';
import {
  ABRIR,
  PAGINAS,
  PaseoDePapel,
  guardarLectura,
  pasos,
  pista,
  recogida,
  rueda,
  ultima,
  type Lectura,
  type Resultado,
} from '../../sistemas/Libro';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { trino } from '../sitios/trino';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaLibro } from './escena';
import './juego.css';

const FLECHA: Record<string, number> = {
  KeyW: -4,
  KeyS: 4,
  KeyA: -1,
  KeyD: 1,
  ArrowUp: -4,
  ArrowDown: 4,
  ArrowLeft: -1,
  ArrowRight: 1,
};

export function abrirLibro(
  puerto: HTMLElement,
  guardado: Lectura | undefined,
  completo: boolean,
  guardar: (siguiente: Lectura | undefined) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama libro-papel';
  panel.setAttribute('aria-labelledby', 'titulo-libro');
  panel.setAttribute('aria-describedby', 'pista-libro');
  panel.innerHTML = `<header>
    <div><small aria-live="polite"></small><h2 id="titulo-libro"></h2></div>
    <div><button class="reiniciar" title="${t.reiniciar}" aria-label="${t.reiniciar}">${t.flecha}</button>
    <button class="salir">${t.salir}</button></div></header>
    <div class="paginas" aria-hidden="true"></div>
    <footer><p id="pista-libro" role="status"></p>
      <div class="mandos"><button class="principal" aria-keyshortcuts="E" hidden></button>
        <button class="pista" aria-keyshortcuts="H">${t.ayuda}</button>
        <button class="repetir" hidden>${t.repetir}</button></div>
      <small>${t.guia}</small>
    </footer>`;
  const [reset, salir, accion, ayuda, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.paginas')!;
  const cuenta = panel.querySelector('small')!,
    texto = panel.querySelector('p')!,
    titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let juego = new PaseoDePapel(completo ? undefined : guardado);
  const modelo = escenaLibro(juego.j.pagina);
  let practica = completo,
    pliegue = 0;
  let callar: (() => void) | undefined;
  let ayudaActual: number[] = [];
  let dedo: number | undefined,
    inicioX = 0,
    inicioY = 0;
  let ancho = 0,
    alto = 0,
    medir = true,
    dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };

  function cerrar() {
    if (!abierto()) return;
    control.abort();
    dedo = undefined;
    callar?.();
    volver();
    modelo.destruir();
  }
  const libre = () => abierto() && !pliegue && !juego.moviendo;
  function sincronizar(mensaje?: string) {
    const { j } = juego,
      r = rueda(j);
    const sellada = recogida(j),
      fin = sellada && ultima(j);
    const anterior = document.activeElement;
    cuenta.textContent = `${t.hoja(j.pagina + 1)} · ${t.teatro}`;
    titulo.textContent = fin ? t.objeto : t.sitios[j.pagina];
    panel.classList.toggle('sellada', sellada);
    texto.textContent = sellada
      ? fin && practica
        ? t.correcto
        : t.versos[j.pagina]
      : (mensaje ??
        (j.lugar === PAGINAS[j.pagina].destino
          ? t.faltaPluma
          : r
            ? t.aqui(r === 2)
            : j.pluma
              ? t.premio
              : t.convite[j.pagina]));
    accion.hidden = !sellada && !r;
    accion.textContent = fin ? t.volver : sellada ? t.pasar : r === 2 ? t.luna : t.sol;
    ayuda.hidden = sellada;
    ayuda.textContent = ayudaActual.length ? t.seguir : t.ayuda;
    otra.hidden = !fin;
    reset.hidden = sellada;
    if (anterior instanceof HTMLButtonElement && anterior.hidden && panel.contains(anterior))
      (accion.hidden ? ayuda : accion).focus({ preventScroll: true });
    medir = dibujar = true;
  }

  function confirmar(j: Lectura, resultado: Resultado) {
    if (!practica) guardar(guardarLectura(j));
    const sello = resultado === 'pagina' || resultado === 'fin';
    if (sello) {
      callar?.();
      modelo.cantar();
      callar = trino(salida?.());
      if (!callar || resultado === 'fin') sonido(resultado === 'fin');
    } else if (resultado !== 'paso') sonido(false);
    if (!juego.moviendo) sincronizar(resultado === 'giro' ? t.abrir(rueda(j) === 2) : undefined);
  }

  function mover(lugar: number) {
    if (!libre() || recogida(juego.j)) return;
    const girar = lugar === ABRIR || lugar === juego.j.lugar;
    const vale = girar ? juego.girar() : juego.ir(lugar);
    ayudaActual = [];
    dibujar = true;
    if (!vale) {
      sincronizar(girar ? t.acera : t.cerrado);
      return;
    }
    if (reducido.matches) juego.andar(0, true, confirmar);
  }

  function sugerir() {
    if (!libre() || recogida(juego.j)) return;
    if (ayudaActual.length) {
      mover(ayudaActual[ayudaActual.length - 1]);
      return;
    }
    ayudaActual = pista(juego.j);
    const d = ayudaActual[0];
    const dir = [1, -1, 4, -4].indexOf(d - juego.j.lugar);
    sincronizar(d === ABRIR ? t.giro(rueda(juego.j) === 2) : t.paso(t.pasos[dir]));
  }
  function pasarHoja() {
    if (!juego.pasar()) return;
    ayudaActual = [];
    sincronizar();
  }
  function actuar() {
    if (!libre()) return;
    if (recogida(juego.j)) {
      if (ultima(juego.j)) {
        cerrar();
        return;
      }
      callar?.();
      sonido(false);
      if (reducido.matches) pasarHoja();
      else pliegue = 0.001;
    } else if (rueda(juego.j)) mover(ABRIR);
    else sugerir();
  }

  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  salir.onclick = cerrar;
  accion.onclick = actuar;
  ayuda.onclick = sugerir;
  reset.onclick = () => {
    if (!abierto() || pliegue || recogida(juego.j)) return;
    dedo = undefined;
    juego.reiniciar();
    ayudaActual = [];
    if (!practica) guardar(guardarLectura(juego.j));
    sincronizar(t.convite[juego.j.pagina]);
  };
  otra.onclick = () => {
    if (!libre() || !recogida(juego.j) || !ultima(juego.j)) return;
    callar?.();
    practica = true;
    juego = new PaseoDePapel();
    sincronizar();
  };

  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        cerrar();
        return;
      }
      const flecha = FLECHA[e.code];
      if (flecha) {
        e.preventDefault();
        if (!libre() || recogida(juego.j)) return;
        const lugar = juego.j.lugar + flecha;
        if (pasos(juego.j).includes(lugar)) mover(lugar);
        else if (!e.repeat) {
          ayudaActual = [];
          const hayPuente = PAGINAS[juego.j.pagina].caminos.some(
            ([a, b]) => (a === juego.j.lugar && b === lugar) || (b === juego.j.lugar && a === lugar),
          );
          sincronizar(hayPuente ? t.cerrado : t.acera);
        }
      } else if (e.code === 'KeyE' || e.code === 'KeyH' || (e.code === 'Space' && !(e.target instanceof HTMLButtonElement))) {
        e.preventDefault();
        if (!e.repeat) {
          if (e.code === 'KeyH') sugerir();
          else actuar();
        }
      }
    },
    opts,
  );
  zona.onpointerdown = e => {
    if (!libre() || dedo !== undefined || recogida(juego.j) || e.button !== 0) return;
    e.preventDefault();
    dedo = e.pointerId;
    inicioX = e.clientX;
    inicioY = e.clientY;
    zona.setPointerCapture(dedo);
  };
  zona.onpointerup = e => {
    if (dedo !== e.pointerId) return;
    dedo = undefined;
    if (!libre() || Math.hypot(e.clientX - inicioX, e.clientY - inicioY) > 23) return;
    const destino = modelo.tocar(e.clientX, e.clientY, juego);
    if (destino !== undefined) mover(destino);
    else if (!ayudaActual.length && !recogida(juego.j)) sincronizar(t.andar);
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo === e.pointerId) dedo = undefined;
  };
  function soltar() {
    dedo = undefined;
    callar?.();
    callar = undefined;
  }
  window.addEventListener('blur', soltar, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) soltar();
    },
    opts,
  );
  window.addEventListener(
    'resize',
    () => {
      dedo = undefined;
      medir = true;
    },
    opts,
  );
  reducido.addEventListener(
    'change',
    () => {
      soltar();
      dibujar = true;
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener(
    'webglcontextrestored',
    () => {
      dibujar = true;
    },
    opts,
  );

  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion.hidden ? ayuda : accion);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      const quieto = reducido.matches;
      if (quieto && !medir && !dibujar && !pliegue && !juego.moviendo && ancho === w && alto === h) return;
      if (pliegue > 0) {
        const antes = pliegue;
        pliegue += quieto ? 1 : dt / 1.056;
        if (antes < 0.5 && pliegue >= 0.5) pasarHoja();
        if (pliegue >= 1) pliegue = 0;
      }
      juego.andar(dt, quieto, confirmar);
      if (medir || w !== ancho || h !== alto) {
        if (w !== ancho || h !== alto) dedo = undefined;
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      modelo.pintar(juego, dt, ancho, alto, ventana, quieto, ayudaActual, pliegue);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
