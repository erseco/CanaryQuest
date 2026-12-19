import * as T from 'three';
import { casilla, vecino, RUMBOS, type PlanCarro, type Reparto, type Rumbo } from '../../sistemas/Reparto';
import { carroQuesos } from '../carroQuesos';
import { persona } from '../persona';
import { desmontarPiezas } from '../piezas';
import { marcas, loza } from './marcas';
import { plaza, xDe, zDe } from './plaza';

type Ventana = { x: number; y: number; w: number; h: number };
const { sin, cos, PI } = Math;
const { smoothstep } = T.MathUtils;
const ANG = 0.594,
  CENTRO = 0.312;
const giro = (d: Rumbo) => PI / 2 - (RUMBOS.indexOf(d) * PI) / 2;
const corto = (d: number) => Math.atan2(sin(d), cos(d));
const colocar = (o: T.Object3D, i: number, y = 0) => o.position.set(xDe(i), y, zDe(i));

/** La cámara ortográfica apunta al centro del área libre del diálogo.
 * Su inversa en el plano del suelo da exactamente la baldosa tocada. */
export function escenaReparto(j: Reparto) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  const normal = new T.Vector3(0, cos(ANG), sin(ANG));
  camara.position.copy(normal).multiplyScalar(23);
  camara.position.y += CENTRO;
  camara.lookAt(0, CENTRO, 0);
  const sol = new T.DirectionalLight('#ffefd6', 2.219);
  sol.position.set(-5.861, 10.253, 6.12);
  sol.castShadow = true;
  sol.shadow.normalBias = 0.013;
  sol.shadow.bias = -0.00022;
  sol.shadow.radius = 1.67;
  sol.shadow.mapSize.set(768, 768);
  Object.assign(sol.shadow.camera, { left: -6.368, right: 6.368, top: 6.537, bottom: -6.538, far: 28 });
  escena.background = new T.Color('#195255');
  const mesa = plaza(j),
    viajero = persona(0, 0, false),
    m = marcas(),
    visor = loza(j);
  viajero.scale.setScalar(0.663);
  visor.base.rotation.x = ANG;
  visor.base.position.copy(normal).multiplyScalar(7.5);
  visor.base.position.y += CENTRO;
  escena.add(camara, sol, sol.target, new T.HemisphereLight('#fff8e9', '#c9d8fa', 1.939), viajero, mesa, visor.base);
  const plantillas = new T.Group();
  plantillas.visible = false;
  plantillas.add(m.paso, m.flecha, m.lupa, m.otra);
  escena.add(plantillas, m.foco, m.acierto, m.chispas);
  const carros = j.plano.soles.map(([n], i) => {
    const carro = carroQuesos(n, ['#b63243', '#29559c', '#75507a'][i]);
    const lupa = m.lupa.clone(),
      otra = m.otra.clone();
    escena.add(carro.raiz, lupa, otra);
    carro.raiz.rotation.y = PI / 2;
    return { ...carro, lupa, otra };
  });
  const pistas = Array.from({ length: 36 }, () => m.paso.clone());
  const flechas = RUMBOS.map(() => m.flecha.clone());
  escena.add(...flechas, ...pistas);
  const pisada = new T.Mesh(
    new T.CircleGeometry(0.33, 24),
    new T.MeshBasicMaterial({ color: '#48241b', transparent: true, opacity: 0.253, depthWrite: false }),
  );
  pisada.rotation.x = -PI / 2;
  const sombras = carros.map(() => pisada.clone());
  escena.add(pisada, ...sombras);
  let vista: Ventana = { x: 0, y: 0, w: 0, h: 0 },
    escala = 0;
  let tiempo = 0,
    rumbo = PI / 2,
    rodadura = 0,
    vuelta = 0,
    final = 0;
  let paso: { t: number; empuje: boolean; r: number; c: number } | undefined;
  let ultimo = -1,
    ultimaCaja = -1;
  let libres: boolean[] = [];
  function marcar(plan: PlanCarro | undefined, fijo: boolean) {
    for (const p of pistas) p.visible = false;
    m.acierto.visible = false;
    m.foco.visible = j.carro !== undefined || plan?.caja !== undefined;
    if (m.foco.visible) {
      const n = j.elegida ?? plan!.caja!;
      const obj = carros[n].raiz;
      m.foco.position.set(obj.position.x, 0.034, obj.position.z);
      m.foco.scale.setScalar(fijo ? 1 : 1 + 0.052 * sin(tiempo * 3.93));
    }
    if (j.jugador !== ultimo || ultimaCaja !== (j.carro ?? -1)) {
      ultimo = j.jugador;
      ultimaCaja = j.carro ?? -1;
      libres = RUMBOS.map(d => !!j.prepararEmpuje(d));
    }
    flechas.forEach((f, i) => {
      const d = RUMBOS[i];
      f.visible = !!libres[i] && !paso && !j.entregado && plan?.empujar !== d;
      if (f.visible) {
        colocar(f, vecino(j.carro!, d), 0.021);
        f.rotation.y = giro(d);
      }
    });
    if (!plan || paso || j.entregado) return;
    let k = j.jugador;
    plan.camino.forEach((d, i) => {
      k = vecino(k, d);
      const o = pistas[i];
      if (!o) return;
      if (j.carro !== undefined && RUMBOS.some(d => vecino(j.carro!, d) === k)) return;
      o.visible = true;
      colocar(o, k, 0.04);
      o.scale.setScalar(fijo ? 1 : 1 + 0.195 * cos(tiempo * 5 - i * 1.14));
    });
    if (plan.empujar) {
      m.acierto.visible = true;
      colocar(m.acierto, vecino(j.carro!, plan.empujar), 0.072);
      m.acierto.rotation.y = giro(plan.empujar);
      m.acierto.scale.setScalar(fijo ? 1.187 : 1.168 + 0.087 * sin(tiempo * 3.669));
    }
  }

  function presentar(dt: number, w: number, h: number, ventana: Ventana, fijo: boolean, plan?: PlanCarro) {
    vista = ventana;
    escala = Math.max(0.001, Math.min(vista.w / 9.93, vista.h / 7.245));
    camara.left = -vista.x / escala;
    camara.right = (w - vista.x) / escala;
    camara.top = vista.y / escala;
    camara.bottom = (vista.y - h) / escala;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
    if (!fijo) tiempo += dt;
    const abierta = j.abierta !== undefined;
    visor.base.visible = abierta;
    const objetivo = j.vuelta ? 1 : 0;
    vuelta =
      !abierta || fijo ? objetivo : vuelta + Math.sign(objetivo - vuelta) * Math.min(Math.abs(objetivo - vuelta), dt / 0.435);
    if (abierta) {
      visor.base.scale.setScalar((Math.min(vista.w, vista.h) * 0.334) / escala);
      visor.quesos.forEach((q, i) => {
        q.visible = j.abierta === i;
        q.rotation.x = 0.215 + smoothstep(vuelta, 0, 1) * PI;
        q.position.y = 0.177 * sin(PI * vuelta);
      });
    }
    const mov = paso;
    let av = 0,
      estirar = 0,
      animo = 0,
      yaw = rumbo,
      giroRuedas = 0;
    if (mov) {
      mov.t = fijo ? 1 : Math.min(1, mov.t + dt / (mov.empuje ? 0.507 : 0.238));
      const t = mov.t;
      av = mov.empuje ? smoothstep(t, 0.23, 0.818) : smoothstep(t, 0, 1);
      const girar = smoothstep(t, 0, mov.empuje ? 0.227 : 0.476);
      yaw = mov.r + corto(rumbo - mov.r) * girar;
      estirar = mov.empuje ? smoothstep(t, 0, 0.233) * (1 - smoothstep(t, 0.814, 1)) : 0;
      animo = sin(t * PI);
      giroRuedas = mov.empuje ? av / 0.137 : 0;
      if (mov.empuje) {
        const c = carros[j.elegida!].raiz;
        c.rotation.y = mov.c + corto(rumbo - mov.c) * girar;
      }
    }
    const fx = sin(rumbo),
      fz = cos(rumbo);
    colocar(viajero, j.jugador);
    if (mov) {
      const offset = av - 1 + 0.262 * estirar;
      viajero.position.x += fx * offset;
      viajero.position.z += fz * offset;
    }
    viajero.rotation.y = yaw;
    viajero.caminar(av * 2 * PI, animo * 0.473, 0, tiempo);
    if (estirar > 0.015) viajero.sujetar(0.782, 0, 0.312, 0);
    if (j.entregado && !paso) viajero.senalar(1, 0.882);
    pisada.position.copy(viajero.position);
    pisada.position.y = 0.018;
    carros.forEach(({ raiz, cuerpo, ruedas, lupa, otra }, i) => {
      const elegida = j.elegida === i;
      colocar(raiz, j.cajas[i], 0.006);
      if (elegida) {
        if (mov?.empuje) {
          raiz.position.x += fx * (av - 1);
          raiz.position.z += fz * (av - 1);
        }
        cuerpo.rotation.x = mov?.empuje ? 0.037 * sin(PI * av * 4) : 0;
        for (const r of ruedas) r.rotation.x = rodadura + giroRuedas;
      }
      sombras[i].position.copy(raiz.position);
      sombras[i].position.y = 0.02;
      sombras[i].scale.setScalar(1.46);
      const fuera = j.otras.has(i);
      otra.visible = fuera;
      lupa.visible = !fuera && j.elegida === undefined;
      const icono = fuera ? otra : lupa;
      icono.rotation.x = ANG;
      colocar(icono, j.cajas[i], 0.786 + (fijo || fuera ? 0 : 0.05 * sin(tiempo * 3.48 + i)));
      icono.position.z += 0.284;
    });
    marcar(plan, fijo);
    m.chispas.visible = j.entregado && !paso;
    if (m.chispas.visible) {
      final = fijo ? 1 : Math.min(1, final + dt * 1.627);
      colocar(m.chispas, j.meta, final * 0.134);
      m.chispas.rotation.y = final * 1.264;
      m.chispas.scale.setScalar(0.351 + 0.7 * final);
    }
    if (mov && mov.t >= 1) {
      rodadura += giroRuedas;
      paso = undefined;
    }
  }
  function tocar(x: number, y: number) {
    if (!escala) return -1;
    const a = (x - vista.x) / escala,
      b = (y - vista.y) / escala;
    if (j.elegida === undefined) {
      for (const [k, i] of j.cajas.entries()) {
        if (j.otras.has(k)) continue;
        const u = a - xDe(i),
          v = b - (zDe(i) * cos(ANG) + CENTRO * sin(ANG));
        if (Math.abs(u) <= 0.464 && v >= -0.688 && v < 0.377) return i;
      }
    }
    return casilla(Math.round(a + 4), Math.round((b - CENTRO * sin(ANG)) / cos(ANG) + 3));
  }
  return {
    escena,
    camara,
    presentar,
    tocar,
    get moviendo() {
      return !!paso || vuelta !== (j.vuelta ? 1 : 0);
    },
    mover(d: Rumbo, empuje: boolean) {
      paso = { t: 0, empuje, r: rumbo, c: carros[j.elegida ?? 0].raiz.rotation.y };
      rumbo = giro(d);
    },
    orientar(d: Rumbo) {
      rumbo = giro(d);
    },
    destruir() {
      sol.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
