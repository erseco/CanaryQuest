import type * as T from 'three';
import { ORIENTAR as t } from '../../data/dialogos';
import { Buscador, RADIO_CAMPO, type Observacion } from '../../sistemas/Buscador';
import type { SalidaSilbo } from '../vozSilbo';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import { escenaOrion } from './escena';
import { timbre } from './musica';
import './juego.css';

export function abrirBuscador(
  puerto: HTMLElement,
  guardado: Observacion | undefined,
  conLente: boolean,
  guardar: (estado: Observacion | undefined) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama buscador';
  panel.setAttribute('aria-labelledby', 'titulo-orion');
  panel.setAttribute('aria-describedby', 'astro-orion pista-orion');
  panel.innerHTML = `<header>
 <div><h2 id="titulo-orion">${t.titulo}</h2><strong id="astro-orion" aria-live="polite"></strong></div>
 <button class="salir" aria-keyshortcuts="Escape">${t.salir}</button></header>
 <div class="ocular" aria-hidden="true"></div>
 <footer><p id="pista-orion" role="status"></p><div class="mandos">
 <button class="menos" aria-label="${t.menos}" aria-keyshortcuts="ArrowLeft">←</button>
 <button class="mas" aria-label="${t.mas}" aria-keyshortcuts="ArrowRight">→</button>
 <button class="centrar" aria-keyshortcuts="H">${t.ayuda}</button>
 <button class="principal" aria-keyshortcuts="E"></button>
 </div><small></small></footer>`;
  const [salir, menos, mas, centrar, principal] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.ocular')!,
    astro = panel.querySelector('strong')!,
    pista = panel.querySelector('p')!,
    mandos = panel.querySelector('small')!;
  const control = new AbortController(),
    opts = { signal: control.signal },
    reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaOrion();
  let juego = new Buscador(guardado),
    premio = false;
  let marco = { x: 0, y: 0, w: 0, h: 0 },
    w = 0,
    h = 0,
    medir = true,
    pintar = true,
    cuenta = 0;
  const teclas = new Set<string>();
  let dedo: { id: number; x: number; y: number; antes: Observacion; carta: boolean; arrastra: boolean } | undefined;
  let callar: (() => void) | undefined;
  let marcha = 0,
    espera = 0;
  const abierto = () => panel.open && !control.signal.aborted;
  function nota(paso: number) {
    callar?.();
    callar = timbre(salida?.(), paso);
  }
  function mostrar(error = '') {
    const { paso, foco } = juego.actual;
    const anterior = document.activeElement;
    const texto =
      error ||
      (juego.fin
        ? premio
          ? t.fin
          : t.repetido
        : juego.listo
          ? t.logros[paso]
          : paso === 0 && foco !== -5
            ? t.giro(foco)
            : t.pistas[paso]);
    if (pista.textContent !== texto) {
      pista.textContent = texto;
      medir = true;
    }
    if (astro.textContent !== t.pasos[paso]) {
      astro.textContent = t.pasos[paso];
      mandos.textContent = juego.fin ? '' : paso ? t.control : t.enfoque;
      principal.textContent = juego.fin ? t.deNuevo : paso ? t.anotar : t.fijar;
      menos.hidden = mas.hidden = paso !== 0;
      centrar.hidden = juego.fin;
      medir = true;
    }
    if (anterior instanceof HTMLButtonElement && panel.contains(anterior) && anterior.hidden)
      principal.focus({ preventScroll: true });
    panel.classList.toggle('acierto', juego.listo || juego.fin);
    panel.classList.toggle('corregir', !!error);
    panel.classList.toggle('enfocar', paso === 0);
    pintar = true;
  }
  function cambios(listo: boolean) {
    if (!listo && juego.listo) {
      modelo.marcar();
      nota(juego.actual.paso);
    }
    mostrar();
  }
  function guardarSesion() {
    if (!juego.fin && !conLente) guardar(juego.guardar());
  }
  function soltar() {
    dedo = undefined;
    teclas.clear();
    marcha = espera = 0;
  }
  function parar() {
    if (!abierto()) return;
    soltar();
    callar?.();
    callar = undefined;
    guardarSesion();
  }
  function cerrar() {
    if (!abierto()) return;
    parar();
    control.abort();
    volver();
    modelo.destruir();
  }
  function foco(n: number) {
    if (juego.actual.paso || !abierto()) return;
    const antes = juego.actual.foco;
    juego.enfocar(n);
    if (antes === juego.actual.foco) return;
    if (!juego.listo) nota(-1);
    cambios(!antes);
  }
  function girar(n: number) {
    foco(juego.actual.foco + n);
    guardarSesion();
  }
  function guiar() {
    if (!abierto() || juego.fin) return;
    soltar();
    const listo = juego.listo;
    juego.guiar();
    cambios(listo);
    guardarSesion();
  }
  function accion() {
    if (!abierto() || dedo) return;
    soltar();
    if (juego.fin) {
      juego = new Buscador();
      premio = false;
      mostrar();
      return;
    }
    if (!juego.anotar()) {
      const { x, y, foco } = juego.actual;
      const o = juego.objetivo;
      mostrar(o ? t.pasosGuia(o.x - x, o.y - y) : t.giro(foco));
      return;
    }
    nota(juego.actual.paso);
    if (juego.fin) {
      premio = !conLente;
      if (premio) guardar(undefined);
      conLente = true;
      sonido(true);
    } else guardarSesion();
    mostrar();
  }
  const delta = (positivo: string, otro: string) => Number(teclas.has(positivo) || teclas.has(otro));
  function desplazar(dt: number, pulsar = false) {
    const dx = delta('ArrowRight', 'KeyD') - delta('ArrowLeft', 'KeyA'),
      dy = delta('ArrowUp', 'KeyW') - delta('ArrowDown', 'KeyS');
    if (!dx && !dy) return;
    marcha += dt;
    if (!pulsar && marcha < 0.177) return;
    if (!juego.actual.paso) {
      espera += dt;
      if (pulsar || espera > 0.159) {
        foco(juego.actual.foco + (dx || dy));
        espera = 0;
      }
      return;
    }
    const d = pulsar ? 0.337 : (dt * Math.min(9.2, 3.588 + marcha * 5.1)) / Math.hypot(dx, dy);
    const listo = juego.listo;
    juego.apuntar(juego.actual.x + dx * d, juego.actual.y + dy * d);
    cambios(listo);
  }
  salir.onclick = cerrar;
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  menos.onclick = () => girar(-1);
  mas.onclick = () => girar(1);
  centrar.onclick = guiar;
  principal.onclick = accion;
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.metaKey || e.altKey || e.ctrlKey) return;
      const k = e.code;
      if (k === 'Escape') {
        e.preventDefault();
        cerrar();
        return;
      }
      if (dedo) return;
      if (!juego.fin && ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(k)) {
        e.preventDefault();
        if (e.repeat || teclas.has(k)) return;
        teclas.add(k);
        marcha = espera = 0;
        desplazar(0, true);
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyH') guiar();
      else if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (teclas.delete(e.code) && !teclas.size) guardarSesion();
    },
    opts,
  );

  zona.onpointerdown = e => {
    if (!abierto() || !modelo.vista.r || dedo || juego.fin || e.button !== 0) return;
    const x = e.clientX,
      y = e.clientY;
    const carta = !!juego.actual.paso && !!modelo.tocarCarta(x, y);
    const v = modelo.vista;
    if (!carta && Math.hypot(x - v.x, y - v.y) > 1.273 * v.r) return;
    soltar();
    zona.setPointerCapture(e.pointerId);
    dedo = { id: e.pointerId, x, y, antes: { ...juego.actual }, carta, arrastra: false };
  };
  function mover(e: PointerEvent, fin = false) {
    if (!dedo || e.pointerId !== dedo.id) return;
    const { x, y, antes, carta } = dedo;
    const dx = e.clientX - x,
      dy = e.clientY - y,
      v = modelo.vista;
    if (Math.hypot(dx, dy) > 5) dedo.arrastra = true;
    const arrastra = dedo.arrastra;
    if (!arrastra && !fin) return;
    if (fin) dedo = undefined;
    if (!antes.paso) {
      if (arrastra) foco(antes.foco + dx / (v.r * 0.127));
      else if (juego.listo) accion();
      else girar(e.clientX < v.x ? -1 : 1);
    } else {
      const libre = RADIO_CAMPO / v.r;
      const listo = juego.listo;
      if (carta) {
        const p = modelo.tocarCarta(e.clientX, e.clientY);
        if (p) juego.tocar(p.x - juego.actual.x, p.y - juego.actual.y);
      } else if (arrastra) juego.apuntar(antes.x - dx * libre, antes.y + dy * libre);
      else if (listo && Math.hypot(x - v.x, y - v.y) < 0.213 * v.r) {
        accion();
        return;
      } else juego.tocar((x - v.x) * libre, (v.y - y) * libre);
      cambios(listo);
    }
    if (fin) guardarSesion();
  }
  zona.onpointermove = e => mover(e);
  zona.onpointerup = e => mover(e, true);
  zona.onlostpointercapture = zona.onpointercancel = e => {
    if (dedo?.id === e.pointerId) {
      soltar();
      guardarSesion();
    }
  };
  zona.addEventListener(
    'wheel',
    e => {
      if (juego.actual.paso || !e.deltaY || dedo) return;
      e.preventDefault();
      girar(Math.sign(e.deltaY));
    },
    { ...opts, passive: false },
  );
  const ajustar = () => {
    soltar();
    medir = true;
  };
  window.addEventListener('blur', parar, opts);
  window.addEventListener('resize', ajustar, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) parar();
      else medir = true;
    },
    opts,
  );
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', ajustar, opts);
  reducido.addEventListener('change', ajustar, opts);
  const observador =
    typeof ResizeObserver === 'undefined'
      ? undefined
      : new ResizeObserver(() => {
          medir = true;
        });
  observador?.observe(zona);
  control.signal.addEventListener('abort', () => observador?.disconnect());
  mostrar();
  const volver = mostrarDiorama(puerto, panel, principal);
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, ancho: number, alto: number) {
      if (!abierto()) return;
      if (teclas.size) desplazar(Math.min(dt, 0.073));
      const quieto = reducido.matches;
      cuenta += dt;
      if (!medir && !pintar && w === ancho && h === alto && (quieto || cuenta < 1 / 30)) return;
      if (medir || w !== ancho || h !== alto) {
        w = Math.max(1, ancho);
        h = Math.max(1, alto);
        marco = ventanaDiorama(zona, w, h);
        medir = false;
      }
      modelo.render(juego, Math.min(0.13, cuenta), w, h, marco, quieto, !!dedo?.arrastra || !!teclas.size);
      renderer.render(modelo.escena, modelo.camara);
      cuenta = 0;
      pintar = false;
    },
  };
}
