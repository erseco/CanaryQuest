import * as T from 'three';
import { izquierda, type Extremo, type PartidaDomino, type Turno } from '../../sistemas/Domino';
import { desmontarPiezas } from '../piezas';
import { fichasMentidero } from './ficha';
import { tapete } from './tapete';

type Marco = { x: number; y: number; w: number; h: number };
type Pose = { x: number; z: number; y: number; giro: number; vuelta: number; talla: number };
type Juego = Pick<PartidaDomino, 'cadena' | 'tino' | 'viajero' | 'resultado'>;
type Disposicion = Map<number, Pose>;
const { sin, cos, PI } = Math;
const { lerp, smoothstep } = T.MathUtils;
const ANG = 0.329;
function fila(i: number, n: number) {
  if (n <= 4) return { x: (i - (n - 1) / 2) * 2.012, z: 0, giro: 0 };
  const k = i + Math.floor((12 - n) / 2);
  if (k === 3 || k === 8) return { x: k === 3 ? -4.537 : 4.537, z: k === 3 ? -0.809 : 0.809, giro: -PI / 2 };
  if (k > 3 && k < 8) return { x: (k - 5.5) * 2.012, z: 0, giro: 0 };
  return k < 3 ? { x: (1.5 - k) * 2.012, z: -1.618, giro: PI } : { x: (10.5 - k) * 2.012, z: 1.618, giro: PI };
}

function colocar(j: Juego): Disposicion {
  const m: Disposicion = new Map();
  j.cadena.forEach(({ id, a }, i) => {
    const { x, z, giro } = fila(i, j.cadena.length);
    m.set(id, { x, y: 0.22, z, giro: a === izquierda(id) ? giro : giro + PI, vuelta: 0, talla: 1 });
  });
  j.tino.forEach((id, i) =>
    m.set(id, {
      x: (i - (j.tino.length - 1) / 2) * 1.221,
      y: 0.197,
      z: -3.356,
      giro: -PI / 2,
      vuelta: j.resultado ? 0 : PI,
      talla: 0.767,
    }),
  );
  j.viajero.forEach((id, i) =>
    m.set(id, { x: (i - (j.viajero.length - 1) / 2) * 1.786, y: 0.231, z: 3.389, giro: -PI / 2, vuelta: 0, talla: 1.012 }),
  );
  return m;
}

export function escenaDomino(juego: PartidaDomino) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 49);
  camara.position.set(0, 21 * cos(ANG), 21 * sin(ANG));
  camara.lookAt(0, 0, 0);
  const sol = new T.DirectionalLight('#ffecd4', 2.264);
  sol.position.set(-5.21, 12.05, 5.651);
  sol.castShadow = true;
  sol.shadow.normalBias = 0.018;
  sol.shadow.bias = -0.00023;
  sol.shadow.radius = 1.79;
  Object.assign(sol.shadow.camera, { left: -8.353, right: 8.353, top: 8.353, bottom: -8.353, far: 32 });
  sol.shadow.mapSize.set(768, 768);
  escena.background = new T.Color('#69392d');
  const { mesa, foco, marcaSol, marcaLuna, indicio } = tapete();
  escena.add(
    sol,
    sol.target,
    camara,
    new T.HemisphereLight('#fff8dc', '#b5ddfb', 1.781),
    mesa,
    foco,
    marcaSol,
    marcaLuna,
    indicio,
  );
  const fichas = fichasMentidero();
  let fijas = colocar(juego);
  const piezas = new Map<number, T.Group>();
  for (const id of fijas.keys()) {
    const m = fichas.hacer(id);
    piezas.set(id, m);
    escena.add(m);
  }
  fichas.terminar();
  const brillos = Array.from({ length: 6 }, (_, i) => (i ? indicio.clone() : indicio));
  escena.add(...brillos.slice(1));
  let marco: Marco = { x: 0, y: 0, w: 0, h: 0 },
    escala = 0,
    tiempo = 0;
  let dedo: { x: number; y: number } | undefined;
  let viajes: { desde: Disposicion; hasta: Disposicion; turno: Turno; t: number; caida: boolean }[] = [];
  let levantando = 0,
    prendida: number | undefined;
  function mover(antes: PartidaDomino, turnos: Turno[], despues: PartidaDomino) {
    const mano = { viajero: [...antes.viajero], tino: [...antes.tino], cadena: [...antes.cadena] };
    let desde = colocar(antes);
    if (dedo && prendida !== undefined) {
      const o = piezas.get(prendida)!;
      const p = desde.get(prendida)!;
      p.x = o.position.x;
      p.z = o.position.z;
      p.y = o.position.y;
    }
    dedo = undefined;
    prendida = undefined;
    viajes = turnos.map((turno, k) => {
      if (turno.ficha) {
        const { quien, ficha, lado } = turno;
        mano[quien].splice(mano[quien].indexOf(ficha.id), 1);
        if (lado === 1) mano.cadena.push(ficha);
        else mano.cadena.unshift(ficha);
      }
      const hasta = colocar(k === turnos.length - 1 ? despues : mano);
      const anterior = desde;
      desde = hasta;
      return { desde: anterior, hasta, turno, t: 0, caida: false };
    });
    fijas = desde;
  }
  function punta(j: PartidaDomino, lado: Extremo) {
    const n = j.cadena.length;
    const { x, z, giro } = fila(lado === -1 ? 0 : n - 1, n);
    const dx = lado * cos(giro),
      dz = -lado * sin(giro);
    return { x: x + 1.56 * dx, z: z + 1.56 * dz, px: x + 0.483 * dx, pz: z + 0.483 * dz };
  }
  function render(
    j: PartidaDomino,
    dt: number,
    w: number,
    h: number,
    vista: Marco,
    quieto: boolean,
    seleccion: number,
    ayuda: Extremo | undefined,
  ) {
    marco = vista;
    escala = Math.max(0.001, Math.min(vista.w / 11.872, vista.h / 9.716));
    camara.left = -vista.x / escala;
    camara.right = (w - vista.x) / escala;
    camara.top = vista.y / escala;
    camara.bottom = (vista.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    if (!quieto) tiempo += dt;
    const salto = viajes[0];
    let caer: Turno | undefined;
    if (salto) {
      salto.t = quieto ? 1 : Math.min(1, salto.t + dt / (salto.turno.quien === 'tino' ? 0.71 : 0.474));
      if (salto.t >= 0.882 && !salto.caida) {
        caer = salto.turno;
        salto.caida = true;
      }
    }
    const progreso = salto ? smoothstep(salto.t, salto.turno.quien === 'tino' ? 0.176 : 0, 0.913) : 1;
    const vuelo = sin(PI * progreso);
    const elige = !salto && !j.resultado;
    if (prendida !== seleccion && elige) {
      prendida = seleccion;
      levantando = 0;
    }
    levantando = quieto ? 1 : Math.min(1, levantando + dt * 6.87);
    for (const [id, m] of piezas) {
      const a = salto?.desde.get(id) ?? fijas.get(id)!;
      const b = salto?.hasta.get(id) ?? a;
      const mano = elige && id === seleccion;
      const giro = b.giro - a.giro;
      const x = lerp(a.x, b.x, progreso),
        z = lerp(a.z, b.z, progreso);
      const altura = salto?.turno.ficha?.id === id ? 1.31 * vuelo : a.vuelta !== b.vuelta ? 0.71 * vuelo : 0.044 * vuelo;
      m.rotation.set(lerp(a.vuelta, b.vuelta, progreso), a.giro + Math.atan2(sin(giro), cos(giro)) * progreso, 0, 'YXZ');
      m.scale.setScalar(lerp(a.talla, b.talla, progreso));
      if (mano && dedo)
        m.position.set((dedo.x - vista.x) / escala, 1.15, ((dedo.y - vista.y) / escala + 1.15 * sin(ANG)) / cos(ANG));
      else m.position.set(x, lerp(a.y, b.y, progreso) + altura + (mano ? 0.216 * levantando : 0), z);
    }

    const pos = fijas.get(seleccion);
    foco.visible = elige && !!pos;
    if (foco.visible && pos) foco.position.set(pos.x, 0.115, pos.z);
    const sirven = elige ? j.opciones() : [];
    brillos.forEach((g, i) => {
      const id = j.viajero[i];
      g.visible = elige && sirven.some(op => op.id === id);
      if (g.visible) {
        g.position.set(fijas.get(id)!.x - 0.758, 0.169, 3.464);
        g.scale.setScalar(quieto ? 1 : 1 + 0.087 * sin(tiempo * 3.86 + i));
      }
    });
    for (const lado of [-1, 1] as const) {
      const g = lado === -1 ? marcaSol : marcaLuna;
      g.visible = elige;
      if (g.visible) {
        const { x, z } = punta(j, lado);
        g.position.set(x, 0.141, z);
        const vale = sirven.some(a => a.id === seleccion && a.lado === lado);
        const escala = ayuda === lado ? 1.393 : vale ? 1.087 : 0.865;
        g.scale.setScalar(escala * (quieto || !vale ? 1 : 1 + 0.077 * sin(tiempo * 4.44)));
      }
    }
    if (salto && salto.t >= 1) viajes.shift();
    return caer;
  }
  function enPantalla(x: number, y: number, z: number) {
    return { x: marco.x + escala * x, y: marco.y + escala * (z * cos(ANG) - y * sin(ANG)) };
  }
  function fichaEn(j: PartidaDomino, x: number, y: number) {
    if (!escala) return;
    let id: number | undefined,
      mejor = Infinity;
    for (const n of j.viajero) {
      const p = fijas.get(n)!;
      const punto = enPantalla(p.x, p.y, p.z);
      const dx = Math.abs(x - punto.x),
        dy = Math.abs(y - punto.y);
      if (dx < Math.max(22, 0.812 * escala) && dy < Math.max(22, 1.083 * escala) && dx < mejor) {
        mejor = dx;
        id = n;
      }
    }
    return id;
  }
  function ladoEn(j: PartidaDomino, x: number, y: number) {
    let id: Extremo | undefined,
      mejor = Infinity;
    for (const lado of [-1, 1] as const) {
      const a = punta(j, lado);
      for (const p of [enPantalla(a.x, 0.141, a.z), enPantalla(a.px, 0.385, a.pz)]) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < Math.max(22, escala * 0.613) && d < mejor) {
          id = lado;
          mejor = d;
        }
      }
    }
    return id;
  }
  return {
    escena,
    camara,
    mover,
    render,
    fichaEn,
    ladoEn,
    get moviendo() {
      return !!viajes.length;
    },
    get turno() {
      return viajes[0]?.turno;
    },
    arrastrar(x: number, y: number) {
      dedo = { x, y };
    },
    soltar() {
      dedo = undefined;
    },
    destruir() {
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
