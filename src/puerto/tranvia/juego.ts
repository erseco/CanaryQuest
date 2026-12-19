import type { WebGLRenderer } from 'three';
import { TRANVIA as t } from '../../data/dialogos';
import { Tranvia, type Talon, type Palanca } from '../../sistemas/Tranvia';
import { mostrarDiorama, ventanaDiorama } from '../diorama';
import type { SalidaSilbo } from '../vozSilbo';
import { escenaTranvia } from './escena';
import { sonidosTranvia } from './sonido';
import './juego.css';

const teclas: Record<string, Palanca> = { ArrowDown: -1, KeyS: -1, ArrowRight: 0, KeyD: 0, ArrowUp: 1, KeyW: 1 };
const accion = [t.freno, t.rodar, t.vapor];

export function abrirTranvia(
  puerto: HTMLElement,
  origen: HTMLButtonElement,
  libro: HTMLDialogElement | undefined,
  talon: Talon | undefined,
  guardar: (estado: Talon) => void,
  sonido: (fin: boolean) => void,
  salida?: () => SalidaSilbo | undefined,
) {
  const panel = document.createElement('dialog');
  panel.className = 'diorama tranvia';
  panel.setAttribute('aria-label', t.titulo);
  panel.setAttribute('aria-describedby', 'info-tranvia');
  panel.innerHTML = `<header>
  <div class="placa"><small></small><h2></h2></div>
  <div class="cambios">
   <button class="vista" aria-keyshortcuts="G"></button>
   <button class="pasos" aria-keyshortcuts="H"></button>
   <button class="pausa" aria-keyshortcuts="P"></button>
   <button class="salir">${t.salir}</button>
  </div>
 </header>
 <div class="via" aria-hidden="true"></div>
 <footer>
  <p id="info-tranvia" role="status"></p>
  <div class="palancas" role="group" aria-label="${t.volante}">
   <div class="esfera"><i aria-hidden="true"></i><strong></strong><span></span></div>
   <div class="palanca" aria-label="${t.mando}" role="group">
    <button class="freno" aria-keyshortcuts="ArrowDown S"><b>↓</b> ${t.freno}</button>
    <button class="rodar" aria-keyshortcuts="ArrowRight D"><b>→</b> ${t.rodar}</button>
    <button class="vapor" aria-keyshortcuts="ArrowUp W"><b>↑</b> ${t.vapor}</button>
   </div>
   <button class="principal" aria-keyshortcuts="E"></button>
   <button class="otra" aria-keyshortcuts="R">${t.otro}</button>
  </div>
  <small></small>
 </footer>`;
  const [vista, pasos, pausa, salir, freno, rodar, vapor, principal, otra] = panel.querySelectorAll('button');
  const [etapa, atajos] = panel.querySelectorAll('small');
  const zona = panel.querySelector<HTMLElement>('.via')!,
    palanca = panel.querySelector<HTMLElement>('.palanca')!;
  const titulo = panel.querySelector('h2')!,
    aviso = panel.querySelector('p')!;
  const esfera = panel.querySelector<HTMLElement>('.esfera')!,
    vel = panel.querySelector('strong')!,
    dist = panel.querySelector('span')!;
  const palos = [freno, rodar, vapor];
  const pasajero = !!libro;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const modelo = escenaTranvia(),
    audio = sonidosTranvia(salida);
  const control = new AbortController(),
    opts = { signal: control.signal };
  const abierto = () => panel.open && !control.signal.aborted;
  let j = new Tranvia(pasajero ? undefined : talon, reducido.matches);
  let cabina = pasajero,
    ancho = 0,
    alto = 0;
  let medir = true,
    pintar = true,
    libre = { x: 0, y: 0, w: 0, h: 0 };
  let ultima = j.fase,
    rueda = Math.floor(j.frente / 1.087),
    pasajeroT = 0;
  let dedo: number | undefined,
    tecla: string | undefined,
    pulso = 0,
    clave = '';
  let previsto: Palanca = 0,
    inevitable = false;
  const conTimon = () => j.marcha && !pasajero;
  function soltar() {
    dedo = undefined;
    tecla = undefined;
    pulso = 0;
    if (!j.porPasos) j.mover(0);
    pintar = true;
  }
  function cerrar() {
    if (!abierto()) return;
    soltar();
    control.abort();
    audio.callar();
    modelo.destruir();
    libro?.classList.remove('cubierto');
    restaurar();
    if (origen.isConnected && !origen.hidden) origen.focus({ preventScroll: true });
  }
  function mensaje() {
    if (j.pausa) return t.quieto;
    if (j.fase === 'salida') return pasajero ? t.viaje : j.porPasos ? t.inicioPasos : t.inicio;
    if (j.fase === 'cruce') return t.carro;
    if (j.fase === 'paso') return t.paso;
    if (j.fase === 'pasada') return t.pasada;
    if (j.fase === 'alcance') return t.alcance;
    if (j.completado) return pasajero ? t.finViaje : t.final;
    if (j.llegada) return (j.fino && !pasajero ? t.preciso + ' ' : '') + t.llegada[j.etapa];
    if (pasajero) return t.historia[j.etapa];
    if (j.porPasos) return t.alumno + ' ' + t.guia + ' ' + accion[j.consejo + 1] + '.';
    if (j.hueco < 2.991) return t.mano;
    if (inevitable) return t.frena;
    if (j.distancia < 1.996 && j.velocidad < 0.411) return t.acerca;
    if (j.distancia < 4.219) return t.prepara;
    if (j.velocidad < 0.286) return t.salida;
    if (j.hueco < 3.413) return t.lento;
    return t.marcha;
  }
  function pitido() {
    if (j.pausa) return t.vuelta;
    switch (j.fase) {
      case 'salida':
        return t.comenzar;
      case 'paso':
        return t.cruzar;
      case 'cruce':
        return t.espera;
      case 'alcance':
        return t.rapido;
      case 'pasada':
        return t.repetirTramo;
      case 'fin':
        return t.volver;
      case 'anden':
        return t.continuar;
      default:
        return pasajero && j.porPasos ? t.pasoSiguiente : t.pitar;
    }
  }
  function actualizarPanel() {
    const nueva = ultima !== j.fase;
    if (nueva) {
      ultima = j.fase;
      pintar = medir = true;
      if (!j.marcha) soltar();
      if (j.llegada) {
        if (!pasajero) guardar(j.talon);
        if (!audio.sonar(j.completado ? 'fin' : 'sello')) sonido(j.completado && !pasajero);
      } else if (j.fase === 'paso') audio.sonar('sello');
      else if (j.fase === 'pasada' || j.fase === 'alcance') audio.sonar('aviso');
    }
    const eje = Math.floor(j.frente / 1.087);
    if (eje !== rueda) {
      if (j.marcha && j.velocidad > 0.144) audio.sonar(j.mando > 0 ? 'escape' : 'rueda');
      rueda = eje;
    }
    inevitable = j.marcha && j.velocidad > 0 && j.distancia <= j.frenada + 0.387 * j.velocidad + 0.21;
    previsto = j.porPasos ? j.consejo : inevitable || j.hueco < 2.995 ? -1 : j.velocidad < 0.29 ? 1 : 0;
    const texto = mensaje(),
      boton = pitido();
    const km = t.velocidad((3.6 * j.velocidad).toFixed(1).replace('.', ','));
    if (vel.textContent !== km) {
      vel.textContent = km;
      esfera.style.setProperty('--posicion', String(-66 + j.velocidad * 38.37) + 'deg');
    }
    const faltan = t.faltan(Math.max(0, Math.round(j.distancia)));
    if (dist.textContent !== faltan) dist.textContent = faltan;
    const claveNueva = [j.etapa, j.fase, j.pausa, j.porPasos, cabina, j.mando, previsto, boton, texto].join('|');
    if (clave === claveNueva) return;
    clave = claveNueva;
    pintar = true;
    const corregir = j.fase === 'pasada' || j.fase === 'alcance';
    panel.classList.toggle('corregir', corregir || (!pasajero && j.marcha && previsto === -1));
    panel.classList.toggle('anden', j.llegada);
    panel.classList.toggle('conducir', conTimon());
    panel.dataset.fase = j.fase;
    panel.dataset.etapa = String(j.etapa + 1);
    const total = Number(!!(j.sellos & 1)) + Number(!!(j.sellos & 2)) + Number(!!(j.sellos & 4));
    etapa.textContent = j.completado && !pasajero ? t.series(total) : t.tramo(j.etapa + 1);
    titulo.textContent = j.esperaCarro ? t.cruce : t.paradas[j.etapa];
    if (aviso.textContent !== texto) {
      aviso.textContent = texto;
      medir = true;
    }
    vista.textContent = cabina ? t.lateral : t.cabina;
    pasos.textContent = j.porPasos ? t.directo : t.pasos;
    pasos.setAttribute('aria-pressed', String(j.porPasos));
    pasos.hidden = j.completado || j.pausa;
    pausa.textContent = j.pausa ? t.vuelta : t.pausa;
    pausa.hidden = j.completado;
    esfera.hidden = !j.marcha;
    palanca.hidden = !conTimon();
    palos.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(!j.porPasos && j.mando === i - 1));
      b.classList.toggle('sugerido', previsto === i - 1 && (j.porPasos || previsto !== 0));
    });
    principal.textContent = boton;
    principal.hidden = j.pausa;
    principal.disabled = j.fase === 'cruce';
    otra.hidden = !j.completado && !(j.pausa && !j.llegada && j.fase !== 'salida');
    otra.textContent = j.completado ? t.otro : t.repetirTramo;
    atajos.textContent = pasajero ? t.teclasViaje : j.porPasos ? t.teclasPasos : t.comandos;
    if (nueva && !j.marcha && !principal.disabled) principal.focus({ preventScroll: true });
  }

  function pausar() {
    if (j.completado) return;
    soltar();
    audio.callar();
    j.detener(!j.pausa);
    actualizarPanel();
    (j.pausa ? pausa : principal).focus({ preventScroll: true });
  }
  function cambiarAyuda(estado: boolean) {
    if (j.completado) return;
    soltar();
    j.ayudar(estado);
    pasajeroT = 0;
    medir = true;
    actualizarPanel();
  }
  function repetir() {
    if (j.pausa) {
      if (otra.hidden) return;
      j.detener(false);
    }
    soltar();
    audio.callar();
    if (j.completado) j = new Tranvia(undefined, j.porPasos);
    else j.reintentar();
    pasajeroT = 0;
    actualizarPanel();
    principal.focus({ preventScroll: true });
  }
  function silbar() {
    if (!abierto() || j.pausa || j.fase === 'cruce') return;
    if (j.completado) {
      cerrar();
      return;
    }
    if (j.fase === 'pasada') {
      repetir();
      return;
    }
    if (pasajero && j.marcha && j.porPasos) {
      for (let i = 0; i < 60 && j.marcha; i++) j.mover(j.consejo);
    } else if (j.pitar()) {
      audio.sonar('silbato');
      pasajeroT = 0;
    }
    pintar = true;
    actualizarPanel();
  }
  function mirar() {
    cabina = !cabina;
    pintar = medir = true;
    actualizarPanel();
  }
  function conducir(v: Palanca) {
    if (!conTimon()) return;
    if (v < 0 && j.velocidad > 0.279 && j.mando !== -1) audio.sonar('freno');
    j.mover(v);
    pintar = true;
    actualizarPanel();
  }
  principal.onclick = silbar;
  otra.onclick = repetir;
  vista.onclick = mirar;
  pausa.onclick = pausar;
  salir.onclick = cerrar;
  pasos.onclick = () => cambiarAyuda(!j.porPasos);
  panel.oncancel = e => {
    e.preventDefault();
    cerrar();
  };
  for (const [i, b] of palos.entries()) {
    const valor = (i - 1) as Palanca;
    b.onpointerdown = e => {
      if (e.button !== 0 || dedo !== undefined || !conTimon()) return;
      e.preventDefault();
      tecla = undefined;
      pulso = 0;
      dedo = e.pointerId;
      b.setPointerCapture(dedo);
      conducir(valor);
    };
    b.onpointermove = e => {
      if (e.pointerId !== dedo || j.porPasos || !conTimon()) return;
      const r = palanca.getBoundingClientRect();
      if (!r.width) return;
      const posicion = (e.clientX - r.left) / r.width;
      const v = posicion < 1 / 3 ? -1 : posicion > 2 / 3 ? 1 : 0;
      if (j.mando !== v) conducir(v);
    };
    b.onpointerup =
      b.onlostpointercapture =
      b.onpointercancel =
        e => {
          if (e.pointerId === dedo) {
            soltar();
            actualizarPanel();
          }
        };
    b.onclick = e => {
      // Los lectores de pantalla activan el botón sin iniciar un puntero.
      if (e.detail || !conTimon() || dedo !== undefined) return;
      soltar();
      pulso = 0.719;
      conducir(valor);
    };
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!abierto() || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code;
      if (k in teclas) {
        e.preventDefault();
        if (e.repeat || !conTimon()) return;
        dedo = undefined;
        tecla = k;
        pulso = 0;
        conducir(teclas[k]);
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE') silbar();
      else if (k === 'KeyG') mirar();
      else if (k === 'KeyP') pausar();
      else if (k === 'KeyH' && !j.pausa) cambiarAyuda(!j.porPasos);
      else if (k === 'KeyR' && (!j.llegada || j.completado)) repetir();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    opts,
  );
  window.addEventListener(
    'keyup',
    e => {
      if (tecla === e.code) {
        soltar();
        actualizarPanel();
      }
    },
    opts,
  );
  function reajustar() {
    medir = pintar = true;
  }
  const observar = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(reajustar);
  observar?.observe(zona);
  control.signal.addEventListener('abort', () => observar?.disconnect());
  puerto.querySelector('canvas')?.addEventListener('webglcontextrestored', reajustar, opts);
  window.addEventListener(
    'resize',
    () => {
      soltar();
      reajustar();
    },
    opts,
  );
  reducido.addEventListener('change', () => cambiarAyuda(reducido.matches), opts);
  function reposo() {
    if (abierto() && !j.pausa) pausar();
  }
  window.addEventListener('blur', reposo, opts);
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) reposo();
    },
    opts,
  );
  actualizarPanel();
  const restaurar = mostrarDiorama(puerto, panel, principal);
  libro?.classList.add('cubierto');
  return {
    panel,
    cerrar,
    actualizar(dt: number, renderer: WebGLRenderer, w: number, h: number) {
      if (!abierto()) return;
      if (!j.pausa && !j.porPasos) {
        if (pasajero && j.marcha) {
          pasajeroT -= dt;
          if (pasajeroT <= 0) {
            j.mover(j.consejo);
            pasajeroT = 0.208;
          }
        } else if (pulso > 0 && (pulso -= dt) <= 0) soltar();
        j.actualizar(dt);
        actualizarPanel();
        pintar = true;
      }
      if (medir || ancho !== w || alto !== h) {
        ancho = Math.max(1, w);
        alto = Math.max(1, h);
        libre = ventanaDiorama(zona, ancho, alto);
        medir = false;
        pintar = true;
      }
      if (!pintar) return;
      modelo.presentar(j, ancho, alto, libre, cabina, reducido.matches);
      renderer.render(modelo.escena, modelo.camara);
      pintar = false;
    },
  };
}
