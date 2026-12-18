import type * as T from 'three';
import { SOLANA as t } from '../../data/dialogos';
import { reflejos, Solana } from '../../sistemas/Solana';
import { mostrarDiorama } from '../diorama';
import { escenaSolana, type Arrastre } from './escena';
import './juego.css';

const FLECHA: Record<string, [number, number]> = {
  KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
};
type Dedo = { id: number; x: number; y: number; espejo?: Arrastre };

export function abrirSolana(
  puerto: HTMLElement, ganados: number, entregado: boolean, guardar: (n: number, fin: boolean) => void,
  sonido: (fin: boolean) => void, visitar: () => void,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama solana';
  panel.setAttribute('aria-labelledby', 'titulo-solana');
  panel.setAttribute('aria-describedby', 'pista-solana');
  panel.innerHTML = `<header><div><small aria-live="polite"></small><h2 id="titulo-solana"></h2></div>
    <div><button class="ritmo" title="${t.calmaLarga}">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="tablero" aria-hidden="true"></div>
    <footer>
      <p role="status" id="pista-solana"></p>
      <div class="mandos">
        <button class="principal"></button>
        <button class="cambiar" title="${t.elegirLargo}">${t.elegir}</button>
        <button class="ayuda" aria-keyshortcuts="E" title="${t.ayudar}">${t.pista}</button>
        <button class="pausa" aria-keyshortcuts="P">${t.pausa}</button>
        <button class="tubo">${t.ruta}</button>
        <button class="repetir">${t.practicar}</button>
      </div>
      <small></small>
    </footer>`;
  const [ritmo, salir, accion, cambiar, ayuda, pausa, tubo, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.tablero')!;
  const [progreso, guia] = panel.querySelectorAll('small');
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController();
  const opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const modelo = escenaSolana();
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  let practica = entregado, turnos = false;
  let j = new Solana(entregado ? 0 : ganados, reducido.matches);
  let dedo: Dedo | undefined;
  const teclas = new Set<string>();
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '', hito = '', tiempoPulsado = 0;

  function soltar() {
    teclas.clear();
    dedo = undefined;
    j.parar();
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { indice, pausado, fin, fase, tranquilo, elegido, huella, tablero } = j;
    const marca = [indice, fase, huella].join('/');
    if (hito && hito !== marca && fase !== 'espejos') {
      if (fase === 'mirar' && !practica) guardar(j.ganados, fin);
      sonido(fin);
      if (fase === 'mirar' || fase === 'pisadas' && !huella) {
        soltar();
        accion.focus({ preventScroll: true });
      }
    }
    hito = marca;
    const nuevo = [marca, pausado, tranquilo, elegido, ...j.giros, reducido.matches].join('/');
    if (nuevo === estado) return;
    estado = nuevo;
    const ver = fase === 'mirar', luz = fase === 'espejos';
    const n = tablero.huellas.length;
    const camino = reflejos(tablero, j.giros), rebotes = camino.length - 1;
    const espejos = tablero.espejos.length;
    titulo.textContent = fin && !practica ? t.premio : ver ? t.pieza : t.titulo;
    progreso.textContent = t.progreso(indice + 1);
    guia.textContent = ver ? t.mirar : luz ? t.ayuda : t.guia;
    const texto = pausado ? t.parar : ver ? fin && practica ? t.deNuevo : t.fichas[indice]
      : luz ? !indice ? t.inicio : camino.at(-1)?.fin === 'sol' ? t.regreso :
        rebotes > 1 ? t.acertando(rebotes, espejos) : t.rebote
      : !n ? t.tocar : huella === n ? t.ultimo : t.huella(huella + 1, n);
    if (pista.textContent !== texto) pista.textContent = texto;
    ritmo.hidden = ver || reducido.matches;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    pausa.hidden = ver || pausado;
    cambiar.hidden = !luz || espejos === 1 || pausado;
    ayuda.hidden = !luz || pausado;
    tubo.hidden = otra.hidden = !fin;
    accion.textContent = fin ? t.volver : pausado ? t.seguir : ver ? t.proxima : luz ? t.girar(elegido + 1) : t.paso;
    accion.setAttribute('aria-keyshortcuts', luz && !pausado ? 'ArrowRight' : 'E');
    panel.classList.toggle('final', fin);
    medir = dibujar = true;
  }

  function mandar(orden: 'accion' | 'ayuda' | 'pausa' | 'ritmo' | 'cambiar') {
    if (!abierto()) return;
    soltar();
    if (orden === 'ritmo') {
      if (reducido.matches || j.fase === 'mirar') return;
      turnos = !turnos;
      j.ritmo(turnos);
    } else if (orden === 'pausa') j.pausa();
    else if (j.pausado) j.pausa();
    else if (j.fin) { cerrar(); return; }
    else if (j.fase === 'mirar') j = new Solana(j.ganados, j.tranquilo);
    else if (orden === 'cambiar') j.cambiar(1);
    else if (orden === 'accion' && j.fase === 'espejos') j.girar(j.elegido, 1);
    else j.ayudar();
    sincronizar();
    accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  cambiar.onclick = () => mandar('cambiar');
  pausa.onclick = () => mandar('pausa');
  ritmo.onclick = () => mandar('ritmo');
  ayuda.onclick = () => mandar('ayuda');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  tubo.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    visitar();
  };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    j = new Solana(0, j.tranquilo);
    practica = true;
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  function paso(dx: number, dz: number) {
    j.irA({ x: j.x + dx * 0.411, z: j.z + dz * 0.411 });
    sincronizar();
    dibujar = true;
  }
  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (FLECHA[e.code]) {
      e.preventDefault();
      if (j.pausado || j.fase === 'mirar' || e.repeat) return;
      dedo = undefined;
      const [x, z] = FLECHA[e.code];
      if (j.fase === 'espejos') {
        if (x) j.girar(j.elegido, x);
        else j.cambiar(z);
        sincronizar();
      } else if (j.tranquilo) paso(x, z);
      else {
        teclas.add(e.code);
        tiempoPulsado = 0;
      }
    } else if (e.code === 'KeyP' || e.code === 'KeyE' || e.code === 'Escape' ||
        e.code === 'Space' && e.target === accion) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Escape') cerrar();
      else mandar(e.code === 'KeyP' ? 'pausa' : e.code === 'KeyE' ? 'ayuda' : 'accion');
    }
  }, opts);
  window.addEventListener('keyup', e => {
    if (!teclas.delete(e.code) || j.tranquilo || j.pausado || j.fase !== 'pisadas') return;
    if (!teclas.size && tiempoPulsado < 0.078) paso(...FLECHA[e.code]);
  }, opts);

  function apuntar(e: PointerEvent) {
    if (!dedo || dedo.id !== e.pointerId || !abierto() || j.pausado) return;
    if (dedo.espejo) {
      const px = (e.clientX - dedo.x) - (e.clientY - dedo.y) * 0.483;
      const giro = px / Math.max(41, Math.min(ventana.w, ventana.h) * 0.119);
      dedo.espejo.giro = j.giros[dedo.espejo.i] + Math.max(-4, Math.min(4, giro));
    } else if (j.fase === 'pisadas') {
      j.irA(modelo.andar(e.clientX, e.clientY, j.objetivo));
      sincronizar();
    }
    dibujar = true;
  }
  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo || j.pausado || j.fase === 'mirar') return;
    e.preventDefault();
    soltar();
    const x = e.clientX, y = e.clientY;
    if (j.fase === 'espejos') {
      const i = modelo.elegir(x, y);
      if (i < 0) return;
      j.elegido = i;
      dedo = { id: e.pointerId, x, y, espejo: { i, giro: j.giros[i] } };
      sincronizar();
    } else dedo = { id: e.pointerId, x, y };
    zona.setPointerCapture(e.pointerId);
    apuntar(e);
  };
  zona.onpointermove = e => {
    if (!j.tranquilo || dedo?.espejo) apuntar(e);
  };
  zona.onpointerup = e => {
    if (!abierto() || !dedo || dedo.id !== e.pointerId) return;
    const { espejo, x, y } = dedo;
    if (espejo) {
      apuntar(e);
      const n = Math.hypot(e.clientX - x, e.clientY - y) < 9 ? 1 : Math.round(espejo.giro) - j.giros[espejo.i];
      j.girar(espejo.i, n);
      sincronizar();
    } else if (!j.tranquilo) apuntar(e);
    dedo = undefined;
    dibujar = true;
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (dedo?.id === e.pointerId) soltar();
  };
  function parar() {
    soltar();
    if (abierto() && !j.pausado && j.fase !== 'mirar') mandar('pausa');
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { soltar(); medir = true; }, opts);
  reducido.addEventListener('change', () => {
    soltar();
    j.ritmo(reducido.matches || turnos);
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
    sincronizar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);

  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!medir && !dibujar && ancho === w && alto === h && (j.pausado || reducido.matches)) return;
      if (!j.pausado && !j.tranquilo && j.fase !== 'espejos') {
        let dx = 0, dz = 0;
        for (const tecla of teclas) {
          dx += FLECHA[tecla][0];
          dz += FLECHA[tecla][1];
        }
        tiempoPulsado += dt;
        j.avanzar(dt, dx, dz);
        sincronizar();
      }
      if (medir || ancho !== w || alto !== h) {
        if (w !== ancho || h !== alto) soltar();
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        const libre = zona.getBoundingClientRect();
        ventana = libre.width && libre.height ? {
          x: libre.left + libre.width / 2, y: libre.top + libre.height / 2,
          w: libre.width, h: libre.height,
        } : { x: ancho / 2, y: alto * 0.46, w: ancho * 0.94, h: alto * 0.696 };
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana, reducido.matches, dedo?.espejo);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
