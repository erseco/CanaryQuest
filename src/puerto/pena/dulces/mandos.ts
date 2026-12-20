import { diferencia, type Quesadillas } from '../../../sistemas/Quesadillas';
import type { cocina } from './maqueta';
const teclas: Record<string, number> = {
  ArrowLeft: -1,
  KeyA: -1,
  ArrowDown: -1,
  KeyS: -1,
  ArrowRight: 1,
  KeyD: 1,
  ArrowUp: 1,
  KeyW: 1,
};

export function mandos(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  actual: () => Quesadillas,
  mesa: () => Pick<ReturnType<typeof cocina>, 'apuntar'>,
  girar: (x: number, y: number) => void,
  accion: () => void,
  pausar: () => void,
  ayudar: () => void,
  reintentar: () => void,
  cerrar: () => void,
  recordar: () => void,
) {
  const pulsadas = new Set<string>();
  let dedo: { id: number; x: number; y: number; angulo: number; radio: number; distancia: number } | undefined;
  let breve: { tiempo: number; signo: number } | undefined;
  const sentido = () => Math.sign([...pulsadas].reduce((r, k) => r + teclas[k], 0));
  function soltar() {
    const id = dedo?.id;
    dedo = breve = undefined;
    if (id !== undefined && campo.hasPointerCapture?.(id)) campo.releasePointerCapture?.(id);
    pulsadas.clear();
    actual().soltar();
  }
  // La última fracción de vuelta puede llegar en keyup o pointerup
  // y el jugador puede salir antes de que se dibuje el siguiente cuadro.
  function girarUtensilio(j: Quesadillas, delta: number) {
    const antes = j.hechos;
    j.girar(delta);
    if (j.hechos > antes) recordar();
  }
  function mover(e: PointerEvent) {
    const j = actual();
    if (!dedo || e.pointerId !== dedo.id || j.pausa) return;
    const q = mesa().apuntar(e.clientX, e.clientY);
    const dx = e.clientX - dedo.x,
      dy = e.clientY - dedo.y;
    dedo.distancia += Math.hypot(dx, dy);
    if (j.fin) girar(dx * 0.013, dy * 0.007);
    else if (dedo.radio > 0.113 && q.r > 0.113) girarUtensilio(j, diferencia(q.a - dedo.angulo));
    dedo.x = e.clientX;
    dedo.y = e.clientY;
    dedo.angulo = q.a;
    dedo.radio = q.r;
  }
  campo.onpointerdown = e => {
    const j = actual();
    if (!panel.open || dedo || e.button !== 0 || j.pausa || j.movimiento) return;
    e.preventDefault();
    soltar();
    if (!j.fin && (j.guia || j.completo)) {
      accion();
      return;
    }
    const q = mesa().apuntar(e.clientX, e.clientY);
    dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, angulo: q.a, radio: q.r, distancia: 0 };
    campo.setPointerCapture(e.pointerId);
  };
  campo.onpointermove = mover;
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (e.pointerId === dedo?.id) soltar();
  };
  campo.onpointerup = e => {
    if (e.pointerId !== dedo?.id) return;
    mover(e);
    const corta = dedo.distancia < 7,
      angulo = dedo.angulo,
      r = dedo.radio;
    dedo = undefined;
    if (!corta) return;
    if (actual().fin) girar(-Math.PI / 6, 0);
    else actual().tocar(angulo, r);
  };
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.code,
        j = actual();
      if (teclas[k]) {
        e.preventDefault();
        if (e.repeat || j.pausa || (!j.fin && (!j.libre || j.guia))) return;
        if (dedo) soltar();
        if (j.fin && j.reducido) {
          girar(teclas[k] * 0.345, 0);
          return;
        }
        breve = pulsadas.size ? undefined : { tiempo: j.t, signo: teclas[k] };
        pulsadas.add(k);
        j.dirigir(sentido());
        return;
      }
      if (e.repeat) return;
      if (k === 'KeyE' || (k === 'Space' && !(e.target instanceof HTMLButtonElement))) accion();
      else if (k === 'KeyH') ayudar();
      else if (k === 'KeyR') reintentar();
      else if (k === 'KeyP') pausar();
      else if (k === 'Escape') cerrar();
      else return;
      e.preventDefault();
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (!pulsadas.delete(e.code)) return;
      const j = actual();
      j.dirigir(sentido());
      if (!pulsadas.size && breve && j.t - breve.tiempo < 0.07) {
        if (j.fin) girar(0.183 * breve.signo, 0);
        else girarUtensilio(j, (j.etapa ? 0.145 : 0.324) * breve.signo);
      }
      breve = undefined;
    },
    { signal },
  );
  function rotar(dt: number) {
    const j = actual();
    if (j.fin && !j.reducido && !j.pausa && pulsadas.size) girar(sentido() * dt * 1.651, 0);
  }
  return { soltar, rotar };
}
