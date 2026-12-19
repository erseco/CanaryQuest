import type * as T from 'three';
import { PRIMERA_LUZ as t } from '../../data/dialogos';
import { DESTELLO, Linterna, type Farol } from '../../sistemas/Linterna';
import { toqueDeBronce } from '../correo/campana';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaLinterna } from './escena';
import './juego.css';

type Dedo = { id: number; x: number; y: number; ultima: number; paso: number; arrastra: boolean };
type Orden = 'pausa' | 'ritmo' | 'accion' | 'ayuda' | -1 | 1;
const direccion: Record<string, [number, number]> = {
  KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

export function abrirLinterna(
  puerto: HTMLElement, guardado: Farol | undefined, entregado: boolean, guardar: (p: Farol | undefined) => void,
  sonido: (fin: boolean) => void, visitar: () => void, salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama linterna';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'pista-linterna');
  panel.innerHTML = `<header><div><small></small><h2></h2></div>
    <div><button class="ritmo">${t.calma}</button><button class="salir">${t.salir}</button></div></header>
    <div class="optica" aria-hidden="true"></div>
    <footer><p role="status" id="pista-linterna"></p>
      <div class="mandos">
        <button class="menos" aria-label="${t.girarMenos}" aria-keyshortcuts="ArrowLeft">${t.menos}</button>
        <button class="principal"></button>
        <button class="mas" aria-label="${t.girarMas}" aria-keyshortcuts="ArrowRight">${t.mas}</button>
        <button class="ayuda" aria-label="${t.ayudar}" aria-keyshortcuts="E">${t.ayuda}</button>
        <button class="pausa" aria-keyshortcuts="P">${t.pausa}</button>
        <button class="muelle">${t.muelle}</button>
        <button class="repetir">${t.repetir}</button>
      </div>
      <small></small></footer>`;
  const [ritmo, salir, menos, accion, mas, ayuda, pausa, muelle, otra] = panel.querySelectorAll('button');
  const zona = panel.querySelector<HTMLElement>('.optica')!;
  const [progreso, guia] = panel.querySelectorAll('small');
  const pista = panel.querySelector('p')!, titulo = panel.querySelector('h2')!;
  const control = new AbortController(), opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaLinterna();
  const teclas = new Set<string>();
  let practica = entregado, turnos = false, tocado = false, tope = false;
  let j = new Linterna(practica ? undefined : guardado, reducido.matches);
  let dedo: Dedo | undefined, timon: number | undefined, apagar: ReturnType<typeof toqueDeBronce>;
  let ancho = 0, alto = 0, medir = true, dibujar = true;
  let ventana = { x: 0, y: 0, w: 0, h: 0 };
  let estado = '', apuntado = claveGuardado();

  function soltar() {
    teclas.clear();
    timon = dedo = undefined;
    dibujar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    control.abort();
    soltar();
    apagar?.();
    volver();
    modelo.destruir();
  }

  function sincronizar() {
    const { tramo, activa, lentes, tranquilo, pausado, fin, enMar, encendida, escala, aviso, junto } = j;
    const clave = [tramo, activa, lentes, tranquilo, pausado, escala, aviso, junto?.periodo,
      tocado, tope, reducido.matches].join('/');
    if (clave === estado) return;
    estado = clave;
    const frase = pausado ? t.enPausa : escala ? fin && practica ? t.repetida : t.aciertos[tramo]
      : !enMar ? encendida ? t.giro : tope ? t.tope : !tocado ? t.alinear : t.lente(activa, activa * 3 - lentes[activa])
      : aviso === 'roca' ? t.tropiezo : aviso === 'espera' ? t.espera
      : aviso === 'otra' && junto ? t.equivocada(junto.periodo) : tranquilo ? t.salirCalma : t.remar;
    if (pista.textContent !== frase) pista.textContent = frase;
    titulo.textContent = fin ? practica ? t.titulo : t.premio : enMar ? t.salidas[tramo]
      : encendida || !tocado ? t.titulo : t.piezas(activa);
    progreso.textContent = fin || !enMar && (encendida || !tocado) ? t.fecha
      : enMar ? t.singladura(tramo) : t.encajan(j.correctas);
    guia.textContent = fin ? t.fondeo : j.libre ? t.mecanismo : j.remando ? t.mandos : t.fecha;
    ritmo.hidden = fin || reducido.matches;
    ritmo.setAttribute('aria-pressed', String(tranquilo));
    menos.hidden = mas.hidden = ayuda.hidden = !j.libre;
    muelle.hidden = otra.hidden = !fin;
    pausa.hidden = pausado || escala || !encendida;
    accion.textContent = pausado ? t.seguir : fin ? t.volver : escala ? t.siguiente
      : j.remando ? t.palada : encendida ? t.proa : t.cambiar;
    accion.setAttribute('aria-keyshortcuts', j.libre ? 'Space' : 'Space E');
    panel.classList.toggle('mar', enMar);
    panel.classList.toggle('final', fin);
    panel.classList.toggle('corregir', !pausado && (tope || aviso === 'roca' || aviso === 'otra'));
    medir = dibujar = true;
  }

  function claveGuardado() {
    return j.fin ? 'fin' : j.lentes.join() + '/' + (j.tramo + Number(j.escala));
  }
  function bronce(nota: number, duracion: number) {
    apagar?.();
    apagar = toqueDeBronce(salida?.(), nota, duracion);
  }
  function registrar() {
    const nueva = claveGuardado();
    if (nueva !== apuntado) {
      apuntado = nueva;
      if (!practica) guardar(j.guardar());
      if (j.escala || (!j.enMar && j.encendida)) {
        soltar();
        apagar?.();
        sonido(j.fin);
        accion.focus({ preventScroll: true });
      } else if (j.libre) {
        const ajustada = j.lentes[j.activa] === 3 * j.activa;
        bronce(ajustada ? 523.25 : 329.63, ajustada ? 0.592 : 0.185);
      }
    }
    sincronizar();
  }

  function girar(marca: number) {
    tocado = true;
    tope = j.limitar(Math.round(marca)) !== Math.round(marca);
    j.mover(marca);
  }
  function mandar(orden: Orden) {
    if (!abierto()) return;
    soltar();
    tope = false;
    if (orden === 'ritmo') {
      if (reducido.matches || j.fin) return;
      turnos = !j.tranquilo;
      j.ritmo(turnos);
    } else if (orden === 'pausa' || j.pausado) j.pausa();
    else if (j.fin) { cerrar(); return; }
    else if (typeof orden === 'number') girar(j.lentes[j.activa] + orden);
    else if (orden === 'accion' && j.libre) {
      tocado = true;
      j.elegir(j.activa % 3 + 1);
    } else {
      tocado = true;
      j.ayudar();
      if (j.tranquilo && !reducido.matches) turnos = true;
    }
    if (j.pausado || j.tranquilo) apagar?.();
    registrar();
    if (orden !== 'ritmo' && typeof orden !== 'number') accion.focus({ preventScroll: true });
  }
  accion.onclick = () => mandar('accion');
  ayuda.onclick = () => mandar('ayuda');
  mas.onclick = () => mandar(1);
  menos.onclick = () => mandar(-1);
  ritmo.onclick = () => mandar('ritmo');
  pausa.onclick = () => mandar('pausa');
  salir.onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  muelle.onclick = () => {
    if (!abierto() || !j.fin) return;
    cerrar();
    visitar();
  };
  otra.onclick = () => {
    if (!abierto() || !j.fin) return;
    soltar();
    practica = true;
    tocado = tope = false;
    j = new Linterna(undefined, reducido.matches || turnos);
    apuntado = claveGuardado();
    sincronizar();
    accion.focus({ preventScroll: true });
  };

  window.addEventListener('keydown', e => {
    if (!abierto() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) cerrar();
      return;
    }
    const eje = direccion[e.code];
    if (eje) {
      e.preventDefault();
      if (e.repeat || j.pausado) return;
      const [x, z] = eje;
      if (j.libre && x) mandar(x < 0 ? -1 : 1);
      else if (j.remando && j.tranquilo) {
        j.apuntar(j.x + x * 2, j.z + z * 2);
        registrar();
        dibujar = true;
      } else if (j.remando) teclas.add(e.code);
      return;
    }
    const orden = e.code === 'KeyP' ? 'pausa' : e.code === 'KeyE' ? 'ayuda'
      : e.code === 'Space' && (e.target === accion || !(e.target instanceof window.HTMLButtonElement)) ? 'accion'
      : undefined;
    if (orden === undefined) return;
    e.preventDefault();
    if (!e.repeat) mandar(orden);
  }, opts);
  window.addEventListener('keyup', e => { teclas.delete(e.code); }, opts);

  function navegar(e: PointerEvent) {
    const p = modelo.rumbo(e.clientX, e.clientY);
    if (!p) return;
    j.apuntar(p.x, p.z);
    dibujar = true;
    registrar();
  }

  zona.onpointerdown = e => {
    if (!abierto() || !e.isPrimary || e.button !== 0 || !ancho || dedo || timon !== undefined || j.pausado) return;
    e.preventDefault();
    if (j.remando) {
      timon = e.pointerId;
      zona.setPointerCapture(timon);
      navegar(e);
      return;
    }
    if (!j.libre) return;
    const x = e.clientX, y = e.clientY, p = modelo.muesca(x, y, true);
    if (!p || p.r > 2.946) return;
    const i = p.placa ?? j.lentes.indexOf(Math.round(p.marca) % 12);
    if (!i && p.r < 2.2) return;
    if (i > 0) j.elegir(i);
    tope = false;
    tocado = true;
    const paso = j.lentes[j.activa];
    dedo = { id: e.pointerId, x, y, ultima: i > 0 ? paso : p.marca, paso, arrastra: false };
    zona.setPointerCapture(e.pointerId);
    sincronizar();
  };
  function arrastrar(e: PointerEvent) {
    if (!dedo || dedo.id !== e.pointerId) return;
    const p = modelo.muesca(e.clientX, e.clientY);
    if (!p) return;
    if (Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 6) dedo.arrastra = true;
    if (!dedo.arrastra) return;
    // Un giro por las doce no puede saltar al lado opuesto del tornillo.
    const delta = (p.marca - dedo.ultima + 18) % 12 - 6;
    dedo.paso = j.limitar(dedo.paso + delta);
    dedo.ultima = p.marca;
    dibujar = true;
  }
  zona.onpointermove = e => {
    if (timon === e.pointerId && j.remando && !j.tranquilo) navegar(e);
    else arrastrar(e);
  };
  zona.onpointerup = e => {
    if (timon === e.pointerId) { timon = undefined; return; }
    if (!abierto() || !dedo || dedo.id !== e.pointerId) return;
    arrastrar(e);
    girar(dedo.arrastra ? dedo.paso : dedo.ultima);
    soltar();
    registrar();
    accion.focus({ preventScroll: true });
  };
  zona.onpointercancel = zona.onlostpointercapture = e => {
    if (timon === e.pointerId) {
      j.ritmo(j.tranquilo);
      soltar();
      registrar();
    } else if (dedo?.id === e.pointerId) soltar();
  };
  function parar() {
    soltar();
    if (abierto() && !j.pausado && !j.fin) mandar('pausa');
  }
  window.addEventListener('blur', parar, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); }, opts);
  window.addEventListener('resize', () => { soltar(); medir = true; }, opts);
  reducido.addEventListener('change', () => {
    soltar();
    j.ritmo(reducido.matches || turnos);
    if (reducido.matches && document.activeElement === ritmo) accion.focus({ preventScroll: true });
    registrar();
  }, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { dibujar = true; }, opts);

  sincronizar();
  const volver = mostrarDiorama(puerto, panel, accion);
  return {
    panel, cerrar,
    actualizar(dt: number, renderer: T.WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      w = Math.max(1, w);
      h = Math.max(1, h);
      const quieto = j.tranquilo || j.pausado;
      if (!medir && !dibujar && ancho === w && alto === h && quieto) return;
      if (!quieto && j.encendida) {
        let x = 0, z = 0;
        for (const k of teclas) { x += direccion[k][0]; z += direccion[k][1]; }
        const pulso = Math.floor(j.tiempo / DESTELLO), remando = j.remando;
        j.avanzar(dt, Math.sign(x), Math.sign(z));
        if (j.remando && pulso !== Math.floor(j.tiempo / DESTELLO)) bronce(392, 0.729);
        if (remando && j.escala) registrar();
        else sincronizar();
      }
      if (medir || ancho !== w || alto !== h) {
        if (ancho && (ancho !== w || alto !== h)) soltar();
        ancho = w;
        alto = h;
        ventana = ventanaDiorama(zona, ancho, alto);
        medir = false;
      }
      modelo.pintar(j, dt, ancho, alto, ventana, quieto, dedo?.paso);
      renderer.render(modelo.escena, modelo.camara);
      dibujar = false;
    },
  };
}
