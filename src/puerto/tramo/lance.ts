import type * as T from 'three';
import { MOGAN } from '../../data/dialogos';
import { PescaEspigon } from '../../sistemas/PescaEspigon';
import type { persona } from '../persona';
import { aparejo } from './arteLance';
import './pesca.css';

const t = MOGAN.pesca;
export function abrirLance(
  cuerpo: HTMLElement, terminar: () => void, puerto: HTMLElement,
  exterior: T.Group, jugador: ReturnType<typeof persona>, camara: T.PerspectiveCamera,
  sonido: (fin: boolean) => void, reducir: boolean,
) {
  const panel = cuerpo.closest('dialog')!;
  const abort = new AbortController();
  const opts = { signal: abort.signal };
  const origen = jugador.position.clone(), giro = jugador.rotation.y;
  const posicion = camara.position.clone(), rotacion = camara.quaternion.clone();
  const arte = aparejo(exterior, jugador, camara);
  jugador.position.set(25.48, 0, 10.6);
  puerto.classList.add('pescando');
  panel.classList.add('lance');
  cuerpo.innerHTML = `<div class="pesca-agua" role="group" aria-label="${t.zona}"></div>
    <div class="pesca-opciones"><button></button><button></button></div>
    <div class="pesca-mandos"><div><p role="status"></p>
      <meter aria-label="${t.hilo}" min="0" max="1" low="0.55" high="0.7" optimum="0.2"></meter></div>
      <button class="aflojar">${t.aflojar}</button><button class="recoger" aria-keyshortcuts="Space E"></button></div>`;
  const [modo, pausa, aflojar, accion] = cuerpo.querySelectorAll('button');
  const aviso = cuerpo.querySelector('p')!, tension = cuerpo.querySelector('meter')!;
  const agua = cuerpo.querySelector<HTMLElement>('.pesca-agua')!;
  let lance = new PescaEspigon();
  let pausado = false, turnos = reducir, pulsado = false, terminado = false;
  let reloj = 0, dedo: number | undefined, tecla = '';
  const activo = () => panel.open && !terminado && !abort.signal.aborted;
  function parar() {
    tecla = '';
    pulsado = false;
    dedo = undefined;
  }
  function indicacion() {
    if (pausado) return t.pausa;
    switch (lance.fase) {
      case 'apuntar': return turnos ? t.accesible : t.apuntar;
      case 'lanzar': return t.lance;
      case 'esperar': return t.espera;
      case 'picada': return turnos ? t.turno : t.picada;
      case 'fuera': return t.fuera;
      case 'suelta': return t.suelta;
      case 'captura': return t.captura;
      case 'recoger':
        if (lance.tira) return turnos ? t.tira : t.soltar;
        if (lance.tension >= 0.65) return t.tenso;
        return turnos ? t.calmaTurno : t.calma;
    }
  }
  function dibujar() {
    const fase = lance.fase;
    const intento = fase === 'fuera' || fase === 'suelta';
    const pendiente = fase === 'esperar' || fase === 'lanzar';
    const mensaje = indicacion();
    if (aviso.textContent !== mensaje) aviso.textContent = mensaje;
    const boton = pausado ? t.seguir : intento ? t.repetir :
      fase === 'apuntar' ? MOGAN.botones.lanzar : MOGAN.botones.recoger;
    if (accion.textContent !== boton) accion.textContent = boton;
    const nombreModo = turnos ? t.normal : t.turnos;
    if (modo.textContent !== nombreModo) modo.textContent = nombreModo;
    pausa.hidden = pausado;
    if (!pausa.textContent) pausa.textContent = t.parar;
    aflojar.hidden = !turnos || pausado || fase !== 'recoger';
    tension.hidden = fase !== 'recoger';
    if (!tension.hidden) tension.value = lance.tension;
    const avisoTiron = lance.tira || lance.tension >= 0.65;
    cuerpo.classList.toggle('tiron', avisoTiron);
    accion.classList.toggle('pulsado', !turnos && pulsado);
    accion.disabled = !pausado && ((!turnos && pendiente) || fase === 'captura');
    arte.dibujar(lance, reducir ? 0 : reloj, pulsado && !pausado, reducir);
  }

  function suspender() {
    parar();
    if (!activo()) return;
    pausado = true;
    dibujar();
  }
  function actuar(cobrar: boolean) {
    if (!activo()) return;
    if (pausado) { pausado = false; parar(); }
    else if (lance.fase === 'fuera' || lance.fase === 'suelta') {
      lance = new PescaEspigon();
      parar();
    } else if (turnos) {
      lance.turno(cobrar);
      if (lance.fase === 'picada') sonido(false);
    } else if (lance.fase === 'apuntar') {
      lance.lanzar();
      parar();
    } else pulsado = cobrar && (lance.fase === 'picada' || lance.fase === 'recoger');
    dibujar();
  }

  modo.onclick = () => {
    if (!activo()) return;
    parar();
    turnos = !turnos;
    if (turnos && (lance.fase === 'esperar' || lance.fase === 'lanzar')) lance.turno(false);
    dibujar();
    accion.focus();
  };
  pausa.onclick = () => { suspender(); accion.focus(); };
  aflojar.onclick = () => actuar(false);
  // El clic de teclado o lector de pantalla también funciona sin mantener pulsado.
  accion.onclick = e => {
    if (e.detail !== 0 || !activo()) return;
    if (!pausado && (lance.fase === 'picada' || lance.fase === 'recoger')) turnos = true;
    actuar(true);
  };
  function apuntar(e: PointerEvent) {
    const rect = agua.getBoundingClientRect();
    if (rect.width && rect.height)
      arte.apuntar(lance, (e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  }
  for (const zona of [agua, accion]) {
    zona.onpointerdown = e => {
      if (e.button !== 0 || !activo() || dedo !== undefined || tecla) return;
      e.preventDefault();
      zona.setPointerCapture(e.pointerId);
      dedo = e.pointerId;
      if (zona === agua && !turnos && !pausado && lance.fase === 'apuntar') apuntar(e);
      else actuar(true);
    };
    zona.onpointermove = e => {
      if (e.pointerId === dedo && zona === agua && lance.fase === 'apuntar' && !turnos && !pausado) apuntar(e);
    };
    zona.onpointerup = e => {
      if (e.pointerId !== dedo) return;
      if (zona === agua && !turnos && !pausado && lance.fase === 'apuntar') {
        apuntar(e);
        actuar(true);
      }
      parar();
    };
    zona.onpointercancel = zona.onlostpointercapture = e => {
      if (e.pointerId === dedo) suspender();
    };
  }
  panel.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || !activo()) return;
    if (e.code.startsWith('Arrow') && !pausado && !turnos && lance.fase === 'apuntar') {
      e.preventDefault();
      const h = Number(e.code === 'ArrowRight') - Number(e.code === 'ArrowLeft');
      const v = Number(e.code === 'ArrowDown') - Number(e.code === 'ArrowUp');
      const vertical = camara.aspect < 0.96;
      lance.apuntar(lance.mira.x + (vertical ? v : h) * 0.23, lance.mira.z + (vertical ? -h : v) * 0.23);
      dibujar();
    }
    if (!['Space', 'KeyE', 'Enter'].includes(e.code)) return;
    if (e.code !== 'KeyE' && e.target instanceof HTMLButtonElement && e.target !== accion) return;
    e.preventDefault();
    if (e.repeat || dedo !== undefined || tecla) return;
    tecla = e.code;
    actuar(true);
  }, opts);
  panel.addEventListener('keyup', e => {
    if (e.code === tecla) { e.preventDefault(); parar(); }
  }, opts);
  window.addEventListener('blur', suspender, opts);
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspender(); }, opts);
  dibujar();
  accion.focus({ preventScroll: true });

  return {
    actualizar(dt: number) {
      if (!activo()) return;
      const antes = lance.fase;
      if (!pausado) {
        reloj += dt;
        if (!turnos || antes === 'captura') {
          lance.avanzar(dt, pulsado);
        }
        if (antes !== lance.fase) {
          if (lance.fase !== 'recoger') parar();
          if (lance.fase === 'picada') {
            sonido(false);
            if (document.activeElement === document.body || document.activeElement === panel)
              accion.focus({ preventScroll: true });
          }
        }
        if (lance.fase === 'captura' && (reducir || lance.reloj >= 0.86)) {
          terminado = true;
          sonido(true);
          terminar();
          return;
        }
      }
      dibujar();
    },
    cerrar() {
      if (abort.signal.aborted) return;
      parar();
      abort.abort();
      arte.destruir();
      jugador.position.copy(origen);
      jugador.rotation.y = giro;
      jugador.caminar(0, 0);
      camara.position.copy(posicion);
      camara.quaternion.copy(rotacion);
      camara.updateMatrixWorld();
      puerto.classList.remove('pescando');
      panel.classList.remove('lance');
      cuerpo.classList.remove('tiron');
      cuerpo.replaceChildren();
    },
  };
}
