import * as T from 'three';
import { A_PUNTO, PEDIDOS, QUESO, AGUACATE, SECTORES, type Budare, type TurnoArepas } from '../../sistemas/Arepas';
import { desmontarPiezas } from '../piezas';
import { masa, ingredientes } from './masa';
import { tablaCocina } from './tabla';

type Marco = { x: number; y: number; w: number; h: number };
const { PI, cos, sin, hypot } = Math;
const { smoothstep } = T.MathUtils;
const ANG = 0.629;
const DURACION = { plancha: 0.472, voltear: 0.582, plato: 0.538, servir: 0.587, masa: 0.361, queso: 0.239, aguacate: 0.241 };
export type Gesto = keyof typeof DURACION;

export function escenaBudare() {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 49);
  camara.position.set(0, 21 * cos(ANG), 21 * sin(ANG));
  camara.lookAt(0, 0, 0);
  const sol = new T.DirectionalLight('#ffecd1', 2.313);
  sol.position.set(-6.081, 12.417, 5.206);
  sol.castShadow = true;
  sol.shadow.normalBias = 0.018;
  sol.shadow.bias = -0.000172;
  sol.shadow.radius = 1.849;
  Object.assign(sol.shadow.camera, { left: -7.388, right: 7.388, top: 7.388, bottom: -7.388, far: 32 });
  sol.shadow.mapSize.set(768, 768);
  escena.background = new T.Color('#824331');
  const cocina = tablaCocina();
  const { fondo, tabla, granos, budare, plato, cuencos, pala, vapor, bandeja } = cocina;
  const arepa = masa();
  const alzar = [ingredientes(QUESO), ingredientes(AGUACATE)];
  escena.add(
    sol,
    sol.target,
    camara,
    new T.HemisphereLight('#fff8e4', '#bacffe', 1.72),
    fondo,
    tabla,
    budare,
    plato,
    ...cuencos,
    pala,
    ...vapor,
    bandeja,
    arepa.grupo,
    ...alzar,
  );
  PEDIDOS.forEach((relleno, i) => {
    const a = masa();
    a.disponer(
      { sitio: 'plato', pedido: i, relleno, borde: 63, calor: [1.19, 1.228], sinPrisa: true, parejas: 0 },
      0,
      true,
      0.563,
      0,
      0,
      0,
    );
    a.grupo.scale.setScalar(0.741);
    a.grupo.position.set(i === 2 ? 0 : i === 0 ? -1.939 : 1.936, 0.319, i === 2 ? 1.74 : -1.271);
    a.grupo.rotation.y = (1 - i) * 0.202;
    bandeja.add(a.grupo);
  });
  let escala = 0,
    mar: Marco = { x: 0, y: 0, w: 0, h: 0 },
    reloj = 0,
    golpeteo = 0;
  let mov: { tipo: Gesto; antes: TurnoArepas; t: number } | undefined;
  let dedo: { tipo: number; x: number; y: number } | undefined;
  function mover(tipo: Gesto, antes: TurnoArepas) {
    mov = { tipo, antes, t: 0 };
    dedo = undefined;
  }
  function render(j: Budare, dt: number, w: number, h: number, m: Marco, quieto: boolean) {
    mar = m;
    escala = Math.max(0.001, Math.min(m.w / 9.752, m.h / 7.918));
    camara.left = -m.x / escala;
    camara.right = (w - m.x) / escala;
    camara.top = m.y / escala;
    camara.bottom = (m.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    if (!quieto) reloj += dt;
    if (mov) mov.t = quieto ? 1 : Math.min(1, mov.t + dt / DURACION[mov.tipo]);
    const f = mov?.t ?? 1,
      tipo = mov?.tipo;
    const arco = 4 * f * (1 - f);
    const servida = tipo === 'servir' && mov && f < 0.487;
    const t = servida ? mov!.antes : j.turno;
    const fin = t.pedido === PEDIDOS.length;
    const cocer = typeof t.sitio === 'number';
    const servir = t.sitio === 'plato';
    const voltear = tipo === 'voltear' && mov;
    const abre = tipo === 'plato' ? smoothstep(f, 0.529, 1) : 1;
    const presentar = tipo === 'servir' ? (servida ? 1 - smoothstep(f, 0, 0.487) : smoothstep(f, 0.487, 1)) : 1;
    const llegando = tipo === 'masa' ? smoothstep(f, 0, 1) : presentar;
    tabla.visible = !fin && t.sitio === 'tabla';
    plato.visible = servir;
    budare.visible = cocer;
    bandeja.visible = fin;
    const cambio = tipo === 'plancha' || tipo === 'plato';
    tabla.scale.setScalar(llegando);
    plato.scale.setScalar(presentar);
    bandeja.scale.setScalar(presentar);
    plato.position.x = tipo === 'plato' ? -9.282 * (1 - smoothstep(f, 0, 0.667)) : 0;
    budare.position.x = tipo === 'plancha' ? 9.282 * (1 - smoothstep(f, 0, 0.75)) : 0;
    for (const [i, g] of granos.entries()) {
      g.visible = !(t.borde & (1 << i));
      g.scale.setScalar(!quieto && i === j.siguiente ? 1 + 0.141 * sin(reloj * 6.817) : 1);
    }
    const a = arepa.grupo;
    a.visible = !fin;
    golpeteo = quieto ? 0 : Math.max(0, golpeteo - dt * 4.696);
    const golpe = sin(golpeteo * PI);
    const entrada = tipo === 'queso' ? QUESO : tipo === 'aguacate' ? AGUACATE : 0;
    const altura = fin
      ? 0
      : arepa.disponer(t, dt, quieto || tipo === 'servir', servir ? abre : 0, golpe, 1.286 * (1 - f), entrada);
    const angulo = voltear
      ? voltear.antes.sitio === 1
        ? 1 + smoothstep(f, 0.066, 0.99)
        : smoothstep(f, 0.066, 0.99)
      : tipo === 'plato' && mov?.antes.sitio === 1
        ? 1 - smoothstep(f, 0, 0.593)
        : t.sitio === 1
          ? 1
          : 0;
    a.rotation.x = -PI * angulo;
    a.rotation.y = servir ? -0.123 * abre : 0;
    a.rotation.z = voltear ? 0.173 * arco : 0;
    a.scale.setScalar(llegando);
    a.position.set(
      voltear ? -0.237 * arco : 0,
      altura + (voltear ? 2.319 * arco : cambio ? 2.172 * arco : 0) + 0.032,
      voltear ? 0.318 * arco : 0,
    );
    pala.visible = !!voltear;
    if (voltear) {
      const u = smoothstep(f, 0, 0.189) - smoothstep(f, 0.42, 0.86);
      pala.position.set(1.234 - 0.652 * u, 0.013 + 1.249 * arco * u, 5.51 - 4.287 * u);
      pala.rotation.set(0.416 * sin(PI * f), 0.312, 0.108 * arco);
    }
    for (const [i, g] of vapor.entries()) {
      const caliente = j.cociendo >= A_PUNTO;
      g.visible = cocer && (!mov || f === 1) && (caliente || (j.cociendo > 0.612 && i === 1));
      const v = quieto ? 0.5 : (reloj * 0.934 + i * 0.341) % 1;
      g.position.set((i - 1) * 1.259 + 0.107 * sin(PI * 2 * v), 0.568 + 1.012 * v, -1.167 - 0.477 * (i % 2));
      g.scale.setScalar((0.714 + 0.293 * sin(PI * v)) * (caliente ? 1 : 0.572));
      g.rotation.z = 0.174 * cos(v * PI * 2);
    }
    for (let i = 0; i < 2; i++) {
      const g = cuencos[i],
        id = i + 1;
      g.visible = servir && !servida && abre > 0.204;
      g.scale.setScalar(abre);
      g.children[1].visible = !(t.relleno & id) && dedo?.tipo !== id;
      const c = alzar[i];
      c.visible = !!dedo && dedo.tipo === id;
      if (c.visible && dedo) {
        const y = 2.442;
        c.position.set((dedo.x - m.x) / escala, y, ((dedo.y - m.y) / escala + y * sin(ANG)) / cos(ANG));
        c.rotation.y = 0.183;
        c.scale.setScalar(0.681);
      }
    }
    if (mov && f >= 1) mov = undefined;
  }
  function enMasa(x: number, y: number) {
    return !!escala && hypot(x - mar.x, (y - mar.y + 0.339 * escala) / cos(ANG)) <= Math.max(28, 2.528 * escala);
  }
  function sector(x: number, y: number) {
    const u = (x - mar.x) / escala,
      v = ((y - mar.y) / escala + 0.129) / cos(ANG);
    const r = hypot(u, v);
    return r < 0.401 || r > 3.67 ? -1 : (SECTORES + Math.round((Math.atan2(u, v) * SECTORES) / (PI * 2))) % SECTORES;
  }
  function cuenco(x: number, y: number) {
    for (const [i, g] of cuencos.entries()) {
      if (
        hypot(x - mar.x - g.position.x * escala, y - mar.y - (g.position.z * cos(ANG) - 0.245 * sin(ANG)) * escala) <
        Math.max(23, 1.411 * escala)
      )
        return i + 1;
    }
    return 0;
  }
  return {
    escena,
    camara,
    render,
    mover,
    enMasa,
    sector,
    cuenco,
    get moviendo() {
      return !!mov;
    },
    palmear() {
      golpeteo = 1;
    },
    arrastrar(tipo: number, x: number, y: number) {
      dedo = { tipo, x, y };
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
