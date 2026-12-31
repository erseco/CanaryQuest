import { LAVA as t } from '../../data/dialogos';
import { ARMADURA, Mazmorra, PUERTA, VIDA, type Arma } from '../../sistemas/Mazmorra';
import type { Atuendo } from '../../sistemas/Viajero';
import type { Diorama } from '../cargarJuego';
import { mostrarDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { escenario } from './escena';
import '../diorama.css';
import './juego.css';

const iconos = {
  hoja: '<path fill="#8fe3ea" d="M11 23 25 4 32 2 30 10 14 26Z"/><path d="m8 20 9 9M6 31l7-7M4 29l4 4M14 23 30 5"/>',
  pica: '<path d="M4 33 26 9M16 17l5 4M12 21l5 4"/><path fill="#ffb965" d="m22 13 1-7 11-4-5 11-6 2Z"/><path fill="#c4412a" d="M22 14 26 24l-5-3-1-6"/>',
  honda: '<path d="M5 31 16 21 9 6Q21 20 31 12L16 21M7 25l5 5"/><circle fill="#43ccc9" cx="21" cy="8" r="5"/>',
};
const armas = Object.keys(iconos) as Arma[];
const svg = (lineas: string) => `<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor"
  stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${lineas}</svg>`;

export function abrirGalerias(puerto: HTMLElement, ropa: Atuendo, sonido: (fin: boolean) => void,
  canal?: () => SalidaSilbo | undefined): Diorama {
  const panel = document.createElement('dialog');
  panel.className = 'diorama lava';
  panel.setAttribute('aria-label', t.nombre);
  panel.innerHTML = `
    <div class="campo"></div>
    <div class="vida"><i></i><div><b></b><progress aria-label="${t.vida}" max="${VIDA}"></progress></div></div>
    <header><small></small><h2></h2><strong></strong><progress class="jefe" max="${ARMADURA.guardian.vida}"></progress></header>
    <div class="opciones"><button class="pausa" aria-keyshortcuts="P"></button>
      <button class="salir" aria-label="${t.salir}" title="${t.salir}">×</button></div>
    <section><h2></h2><p></p><button class="empezar"></button></section>
    <div class="cruzar"><button>${t.pasar}</button></div>
    <div class="palanca" aria-hidden="true"><i></i></div>
    <div class="arsenal" role="group" aria-label="${t.equipo}">
      ${armas.map((a, i) => `<button title="${t.detalle[a]}" aria-keyshortcuts="${i+1}">${svg(iconos[a])}
        <kbd>${i+1}</kbd>${t.armas[a]}</button>`).join('')}
    </div>
    <div class="acciones"><button class="esquivar">${svg('<path d="m7 11 8 7-8 7M17 8l11 10-11 10"/>')}${t.rodar}</button>
      <button class="atacar">${svg(iconos.hoja)}${t.atacar}</button></div>
    <div class="mensaje" role="status"></div>
    <div class="teclas">${t.teclas}</div>`;
  const elemento = (selector: string) => panel.querySelector<HTMLElement>(selector)!;
  const boton = (selector: string) => panel.querySelector<HTMLButtonElement>(selector)!;
  const pausa = boton('.pausa'), empezar = boton('.empezar'), atacar = boton('.atacar'), evadir = boton('.esquivar');
  const botones = panel.querySelectorAll<HTMLButtonElement>('.arsenal button');
  const vida = panel.querySelector('progress')!, jefe = panel.querySelector<HTMLProgressElement>('.jefe')!;
  const palanca = elemento('.palanca'), campo = elemento('.campo');
  const control = new AbortController(), opts = { signal: control.signal };
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenario(ropa);
  const teclas = new Set<string>();
  let equipada: Arma | undefined;
  let j = new Mazmorra(), pulsado = false, clave = '', pintar = true, ancho = 0, alto = 0;
  let dedo: { id: number; x: number; y: number; arrastre: boolean } | undefined;
  let dx = 0, dz = 0;
  const eje = (a: string, b: string) => Number(teclas.has(a) || teclas.has(b));
  const x = () => dx + eje('KeyD', 'ArrowRight') - eje('KeyA', 'ArrowLeft');
  const z = () => dz + eje('KeyS', 'ArrowDown') - eje('KeyW', 'ArrowUp');
  function soltar() {
    teclas.clear();
    pulsado = false;
    dedo = undefined;
    palanca.hidden = true;
    dx = dz = 0;
  }
  function indicar() {
    const enemigo = j.jefe;
    const aviso = enemigo?.ataque;
    const nueva = [j.estado, j.camara, j.arma, j.enemigos.length, j.heroe.vida, enemigo?.vida, aviso, j.recarga > 0].join('/');
    if (nueva === clave) return;
    clave = nueva;
    pintar = true;
    const juego = j.estado === 'juego', fin = j.estado === 'victoria' || j.estado === 'derrota';
    const victoria = j.estado === 'victoria';
    panel.dataset.estado = j.estado;
    panel.dataset.camara = String(j.camara + 1);
    elemento('.vida b').textContent = j.heroe.vida + ' / ' + VIDA;
    vida.value = j.heroe.vida;
    elemento('header small').textContent = t.camara(j.camara + 1);
    elemento('header h2').textContent = t.salas[j.camara];
    elemento('header strong').textContent = enemigo ? j.furia ? t.furia : t.jefe : j.enemigos.length ? t.restantes(j.enemigos.length) : '';
    jefe.hidden = !enemigo;
    jefe.setAttribute('aria-label', t.jefe);
    jefe.value = enemigo?.vida ?? 0;
    elemento('section').hidden = juego;
    elemento('section h2').textContent = fin ? victoria ? t.victoria : t.derrota : j.estado === 'pausa' ? t.pausa : t.nombre;
    elemento('section p').textContent = fin ? victoria ? t.ganar : t.perder : t.ayuda;
    empezar.textContent = fin ? t.repetir : j.estado === 'pausa' ? t.seguir : t.jugar;
    elemento('.mensaje').textContent = j.despejada ? t.puerta : aviso === 'carga' ? t.carga : aviso === 'golpe' ? t.golpe
      : aviso === 'estallido' ? t.estallido : '';
    elemento('.cruzar').hidden = !j.despejada;
    elemento('.acciones').hidden = !juego || j.despejada;
    pausa.hidden = !juego;
    pausa.textContent = t.pausa;
    evadir.disabled = j.recarga > 0;
    if (equipada !== j.arma) {
      equipada = j.arma;
      atacar.querySelector('svg')!.innerHTML = iconos[equipada];
      botones.forEach((b, i) => b.setAttribute('aria-pressed', String(j.arma === armas[i])));
    }
    if (fin) {
      soltar();
      empezar.focus();
    }
  }
  function iniciar() {
    if (j.estado === 'derrota' || j.estado === 'victoria') {
      const arma = j.arma;
      j = new Mazmorra();
      j.elegir(arma);
    }
    j.empezar();
    indicar();
    atacar.focus({ preventScroll: true });
  }
  function pausar() {
    soltar();
    if (j.estado !== 'juego') return;
    j.pausar();
    indicar();
    empezar.focus({ preventScroll: true });
  }
  function cerrar() {
    if (control.signal.aborted) return;
    control.abort();
    soltar();
    modelo.destruir();
    restaurar();
  }
  function seleccionar(i: number) {
    j.elegir(armas[i]);
    indicar();
  }
  botones.forEach((b, i) => b.onclick = () => seleccionar(i));
  boton('.salir').onclick = cerrar;
  panel.oncancel = e => { e.preventDefault(); cerrar(); };
  panel.onclose = cerrar;
  empezar.onclick = iniciar;
  pausa.onclick = pausar;
  boton('.cruzar button').onclick = () => j.ir(PUERTA);
  evadir.onclick = () => j.rodar(x(), z());
  atacar.onpointerdown = e => {
    atacar.setPointerCapture(e.pointerId);
    pulsado = true;
    j.atacar();
  };
  atacar.onlostpointercapture = atacar.onpointercancel = atacar.onpointerup = () => { pulsado = false; };
  atacar.onclick = e => { if (!e.detail) j.atacar(); };
  campo.onpointerdown = e => {
    if (dedo || j.estado !== 'juego') return;
    campo.setPointerCapture(e.pointerId);
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastre: false };
  };
  campo.onpointermove = e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    const a = e.clientX - dedo.x, b = e.clientY - dedo.y, r = Math.hypot(a, b);
    if (!dedo.arrastre && r < 8) return;
    dedo.arrastre = true;
    dx = r < 6 ? 0 : a / r;
    dz = r < 6 ? 0 : b / r;
    palanca.hidden = false;
    palanca.style.left = dedo.x + 'px';
    palanca.style.top = dedo.y + 'px';
    elemento('.palanca i').style.transform = `translate(${dx * 22}px,${dz * 22}px)`;
  };
  campo.onpointerup = e => {
    if (!dedo || e.pointerId !== dedo.id) return;
    if (!dedo.arrastre && ancho && alto) modelo.tocar(j, e.clientX * 2 / ancho - 1, 1 - e.clientY * 2 / alto);
  };
  campo.onlostpointercapture = () => { dedo = undefined; palanca.hidden = true; dx = dz = 0; };
  window.addEventListener('keydown', e => {
    if (!panel.open) return;
    if (e.code === 'KeyP') {
      if (!e.repeat) {
        if (j.estado === 'pausa') iniciar();
        else pausar();
      }
    } else if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) seleccionar(Number(e.code.slice(-1)) - 1);
    else if (j.estado !== 'juego') return;
    else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      if (!e.repeat) j.rodar(x(), z());
    } else if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      teclas.add(e.code);
      if (e.code === 'Space') j.atacar();
    } else return;
    e.preventDefault();
  }, opts);
  window.addEventListener('keyup', e => teclas.delete(e.code), opts);
  window.addEventListener('blur', pausar, opts);
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', () => { pintar = true; }, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); }, opts);

  function impacto(grave: boolean) {
    const salida = canal?.();
    if (!salida || salida.context.state !== 'running') return;
    const { context: c, destination } = salida;
    const oscilador = c.createOscillator(), nivel = c.createGain(), ahora = c.currentTime;
    oscilador.type = 'triangle';
    oscilador.frequency.setValueAtTime(grave ? 135 : 465, ahora);
    oscilador.frequency.exponentialRampToValueAtTime(45, ahora + .12);
    nivel.gain.setValueAtTime(.15, ahora);
    nivel.gain.exponentialRampToValueAtTime(.001, ahora + .14);
    oscilador.connect(nivel).connect(destination);
    oscilador.start();
    oscilador.stop(ahora + .15);
  }

  soltar();
  indicar();
  const restaurar = mostrarDiorama(puerto, panel, empezar);
  return {
    panel, cerrar,
    actualizar(dt, renderer, w, h) {
      if (!pintar && j.estado !== 'juego' && ancho === w && alto === h) return;
      ancho = w;
      alto = h;
      pintar = false;
      const antes = j.heroe.vida, jugando = j.estado === 'juego', sala = j.camara, n = j.enemigos.length;
      j.actualizar(dt, x(), z(), pulsado || teclas.has('Space'));
      if (jugando && (j.estado === 'victoria' || sala !== j.camara)) {
        soltar();
        if (j.estado === 'juego') atacar.focus({ preventScroll: true });
        sonido(true);
      } else if (antes > j.heroe.vida) impacto(true);
      else if (j.enemigos.length < n || j.efectos.some(f => f.tipo === 'impacto' && f.edad < dt)) impacto(false);
      indicar();
      modelo.presentar(j, w, h, quieto.matches);
      renderer.render(modelo.escena, modelo.camara);
    },
  };
}
