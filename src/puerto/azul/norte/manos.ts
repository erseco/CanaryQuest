import { ALKAID, DUBHE, GIRO, MERAK, proyectar, type PuntoCielo } from '../../../sistemas/CartaPolar';
import {
  CANDIDATAS,
  HORA_CARRO,
  divisionAguja,
  divisionMar,
  divisionRegla,
  type RumboNorte,
} from '../../../sistemas/RumboNorte';
import type { planetario } from './planetario';

const { hypot, atan2, abs, min, max } = Math;
const distancia = (a: PuntoCielo, b: PuntoCielo) => hypot(a.x - b.x, a.y - b.y);
const teclas: Record<string, number> = {
  ArrowLeft: -1,
  KeyA: -1,
  ArrowRight: 1,
  KeyD: 1,
  ArrowDown: -1,
  KeyS: -1,
  ArrowUp: 1,
  KeyW: 1,
};
type Vista = Pick<ReturnType<typeof planetario>, 'alCielo' | 'escala'>;

/** La estrella se elige al posar el dedo. Al soltar ya podría estar más
 * lejos, porque en la cuarta fase transcurren tres horas en pocos segundos. */
function buscar(j: RumboNorte, p: PuntoCielo, k: number) {
  let mejor = -1,
    menor = Infinity;
  for (const [i, n] of CANDIDATAS.entries()) {
    const d = distancia(p, proyectar(n, j.horas)) * k;
    if (d < menor) {
      menor = d;
      mejor = i;
    }
  }
  return menor <= max(24, k * 0.048) ? mejor : -1;
}

export function orientar(
  panel: HTMLDialogElement,
  campo: HTMLElement,
  signal: AbortSignal,
  atras: HTMLButtonElement,
  adelante: HTMLButtonElement,
  v: Vista,
  j: RumboNorte,
  actuar: () => void,
  pausa: () => void,
  ayuda: () => void,
  repetir: () => void,
  cerrar: () => void,
  presentar: () => void,
) {
  let inicio: PuntoCielo = { x: 0, y: 0 },
    primero = 0,
    dedo: number | undefined,
    elegida = -1;
  let anterior = 0,
    giro = 0,
    radio = 0,
    desvio = 0,
    recorrido = 0,
    porElAro = false;
  let code = '',
    mandando: HTMLElement | undefined,
    signo = 0,
    espera = 0;
  function soltar() {
    const id = dedo,
      nodo = mandando;
    dedo = mandando = undefined;
    code = '';
    signo = espera = 0;
    if (id !== undefined && nodo?.hasPointerCapture?.(id)) nodo.releasePointerCapture(id);
  }
  const capturar = (e: PointerEvent, n: HTMLElement) => {
    dedo = e.pointerId;
    mandando = n;
    n.setPointerCapture(dedo);
  };
  function mover(d: number) {
    j.mover(d);
    if (j.coincide) signo = 0;
    presentar();
  }
  function pulsar(d: number) {
    signo = d;
    espera = 0.329;
    mover(d);
  }

  for (const [b, d] of [
    [atras, -1],
    [adelante, 1],
  ] as const) {
    b.onpointerdown = e => {
      if (!panel.open || !j.libre || dedo !== undefined || code || e.button !== 0 || e.isPrimary === false) return;
      e.preventDefault();
      capturar(e, b);
      pulsar(d);
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        e => {
          if (dedo === e.pointerId) soltar();
        };
    b.onclick = e => {
      if (!e.detail && j.libre && panel.open) mover(d);
    };
  }
  window.addEventListener(
    'keydown',
    e => {
      if (!panel.open) return;
      const k = e.code;
      // Con el foco en el botón, Intro produce clics nativos incluso
      // cuando cambia la fase. Una sola pulsación confirma un solo paso.
      const activar = k === 'Enter' || k === 'NumpadEnter' || k === 'Space' || e.key === 'Enter' || e.key === ' ';
      if (activar && e.repeat) {
        e.preventDefault();
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (k in teclas) {
        e.preventDefault();
        if (j.libre && !e.repeat && !code && dedo === undefined) {
          code = k;
          pulsar(teclas[k]);
        }
        return;
      }
      if (
        k === 'Escape' ||
        k === 'KeyE' ||
        k === 'KeyR' ||
        k === 'KeyP' ||
        k === 'KeyH' ||
        (activar && !(e.target instanceof HTMLButtonElement))
      ) {
        e.preventDefault();
        if (e.repeat) return;
        soltar();
        if (k === 'Escape') cerrar();
        else if (k === 'KeyR') repetir();
        else if (k === 'KeyH') ayuda();
        else if (k === 'KeyP') pausa();
        else actuar();
      }
    },
    { signal },
  );
  window.addEventListener(
    'keyup',
    e => {
      if (code === e.code) soltar();
    },
    { signal },
  );

  campo.onpointerdown = e => {
    if (!panel.open || !j.libre || e.button !== 0 || dedo !== undefined || code || e.isPrimary === false) return;
    e.preventDefault();
    capturar(e, campo);
    inicio = v.alCielo(e.clientX, e.clientY);
    primero = j.valor;
    giro = 0;
    anterior = atan2(inicio.y, inicio.x);
    radio = hypot(inicio.x, inicio.y);
    desvio = recorrido = 0;
    porElAro = radio > 0.805 && radio < 1.09;
    elegida = j.fase === 3 ? buscar(j, inicio, v.escala()) : -1;
  };
  function deslizar(e: PointerEvent, fin = false) {
    if (e.pointerId !== dedo || mandando !== campo || !panel.open || !j.libre) return;
    const p = v.alCielo(e.clientX, e.clientY),
      k = v.escala(),
      d = distancia(inicio, p) * k;
    recorrido = max(recorrido, d);
    if (!fin && recorrido < 3) return;
    if (j.fin || j.fase === 0) {
      if (recorrido < 5 && fin) {
        if (j.fin) {
          j.ayuda();
          presentar();
          return;
        }
        let cerca = Infinity;
        for (let i = MERAK; i <= ALKAID; i++) cerca = min(cerca, distancia(p, proyectar(i, HORA_CARRO)) * k);
        if (cerca <= 22) j.ajustar(j.meta);
        else j.mover(p.x < 0 ? -1 : 1);
      } else {
        const a = atan2(p.y, p.x);
        giro += atan2(Math.sin(anterior - a), Math.cos(anterior - a));
        anterior = a;
        // Girar por el aro o arrastrar en horizontal. Cruzar el centro
        // en un arrastre nunca debe convertirse en media vuelta de golpe.
        desvio = max(desvio, abs(hypot(p.x, p.y) - radio));
        // Cerca del horizonte un tramo recto puede tener casi el
        // mismo radio. Reservar el giro para la corona y para quien
        // empiece a subir las estrellas del Carro con el dedo.
        if (radio > 0.46 && radio <= 0.805 && abs(p.y - inicio.y) > max(4 / k, abs(p.x - inicio.x) * 0.822))
          porElAro = true;
        const limite = max(0.058, 3.5 / k);
        const circular = porElAro ? min(1, max(0, ((limite - desvio) * 1.57) / limite)) : 0;
        const vueltas = giro * (j.fin ? 48 / Math.PI : 4 / GIRO);
        const recto = (inicio.x - p.x) * (j.fin ? 31 : 22);
        const n = primero + recto + (vueltas - recto) * circular;
        j.ajustar(!j.fin && abs(n - j.meta) < 0.98 ? j.meta : n, true);
      }
    } else if (j.fase === 1) {
      if (distancia(p, proyectar(MERAK, HORA_CARRO)) * k < 11) return;
      j.ajustar(distancia(p, proyectar(DUBHE, HORA_CARRO)) * k <= 22 ? j.meta : divisionAguja(p), true);
    } else if (j.fase === 2) j.ajustar(divisionRegla(p), true);
    else if (j.fase === 3) {
      const i = d <= 9 ? elegida : buscar(j, p, k);
      if (i >= 0) j.ajustar(i, true);
    } else if (j.fase === 4) j.ajustar(abs(p.x * k) <= min(16, k * 0.073) ? j.meta : divisionMar(p.x), true);
    presentar();
  }
  campo.onpointermove = e => deslizar(e);
  campo.onpointerup = e => {
    if (dedo !== e.pointerId) return;
    deslizar(e, true);
    soltar();
  };
  campo.onpointercancel = campo.onlostpointercapture = e => {
    if (dedo === e.pointerId) soltar();
  };
  return {
    soltar,
    actualizar(dt: number) {
      if (!signo || !j.libre) return;
      espera -= dt;
      if (espera <= 0) {
        espera += j.fase === 3 ? 0.24 : j.fin ? 0.064 : 0.098;
        mover(signo);
      }
    },
  };
}
