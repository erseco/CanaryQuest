import * as T from 'three';
import { CUPULA } from '../../data/dialogos';
import { grupo, tallerGtc, grado } from './piezas';
import { EJE_GTC } from './pasarela';
import { galeria } from './sala';
import { camaraGtc } from './camara';
import { rodadura, horquilla } from './horquilla';
import { conjunto, luzDeEstrella } from './optica';
import { boveda } from './boveda';

const { smoothstep, lerp, clamp } = T.MathUtils;
/** La visita se hace en la galería. Dos posiciones simuladas permiten
 * comparar la elevación del tubo y el giro de las plataformas. */
export function posicionesGtc(t: number) {
  const a = smoothstep(t, 0, 0.977),
    b = smoothstep(t, 1.015, 2);
  return {
    azimut: grado * (-19.571 + 25.715 * a + 21.318 * b),
    elevacion: grado * (27.669 + 9.644 * a + 33.357 * b),
    apertura: smoothstep(t, 0.018, 0.981),
  };
}
export function montarGtc(sala: T.Group) {
  const o = tallerGtc();
  const nave = grupo(sala);
  nave.name = CUPULA.nombre;
  const centro = grupo(nave, EJE_GTC.x, EJE_GTC.y, EJE_GTC.z);
  const eje = grupo(centro),
    tubo = grupo(eje);
  const base = rodadura(o, centro);
  const { yugo, instrumentos } = horquilla(o, eje);
  const optica = conjunto(o, tubo);
  const luzEstelar = luzDeEstrella(o, tubo);
  const techo = boveda(o, centro);
  const salaAlta = galeria(o, nave);
  o.cerrar();
  const { mirar: ver, marco } = camaraGtc(eje, tubo, techo.giro);
  const lampara = new T.PointLight(0xffe6c6, 118, 29, 1.62);
  lampara.position.set(-5.96, 9.786, -4.427);
  const lateral = new T.PointLight(0xc0e5ff, 128, 26, 1.58);
  lateral.position.set(6.719, 7.237, -10.397);
  nave.add(lampara, lateral);
  const motivos = [
    [base, yugo],
    [optica.primario],
    [optica.secundario, salaAlta.atril],
    [optica.terciario, instrumentos],
    [techo.giro],
    [salaAlta.consola],
  ];
  const indices = new Map<T.Object3D, number>();
  const objetos: T.Object3D[] = [];
  for (const [i, grupos] of motivos.entries())
    for (const g of grupos) {
      g.name = CUPULA.piezas[i].nombre;
      indices.set(g, i);
      objetos.push(g);
    }
  const pie = new T.Vector3();
  function elegir(rayo: T.Raycaster) {
    // Solo lo que esté delante del suelo puede recibir el toque.
    // La peana y el anillo siguen visibles más abajo, dentro del foso.
    const r = rayo.ray;
    const d = r.direction.y < -0.00001 ? -r.origin.y / r.direction.y : Infinity;
    if (Number.isFinite(d)) r.at(d, pie);
    const limite = Number.isFinite(d) && Math.abs(pie.x) < 7.79 && pie.z >= -2.502 && pie.z <= 3.329 ? d : Infinity;
    for (const h of rayo.intersectObjects(objetos, true)) {
      if (h.distance >= limite) return -1;
      let o: T.Object3D | null = h.object;
      let indice = -1;
      while (o && o !== sala) {
        if (!o.visible) {
          indice = -1;
          break;
        }
        indice = indices.get(o) ?? indice;
        o = o.parent;
      }
      if (indice >= 0) return indice;
    }
    return -1;
  }
  let modo = 0,
    t = 0,
    reloj = 0,
    anterior = -1,
    quietud = false;
  const luz = () => modo;
  function cambiar() {
    modo = (modo + 1) % 3;
  }
  function encender(dt: number, _ahora: number, reducir: boolean) {
    if (dt > 0 && !reducir) reloj += dt;
    t = reducir ? modo : t + clamp(modo - t, -dt * 0.349, dt * 0.349);
    const p = posicionesGtc(t);
    if (anterior !== t) {
      anterior = t;
      eje.rotation.y = p.azimut;
      tubo.rotation.x = -p.elevacion;
      techo.animar(p.apertura, p.azimut);
      optica.brillar(t);
      lampara.intensity = lerp(119, 37, p.apertura);
      lateral.intensity = lerp(128, 177, p.apertura);
    }
    quietud = reducir;
    const aproximar = reducir ? modo * 0.5 : 0.5 - 0.5 * Math.cos(reloj * 1.482);
    for (const [i, m] of salaAlta.manchas.entries()) {
      const a = i * 2.0943951 + 0.568;
      m.position.x = 0.642 * (1 - aproximar) * Math.cos(a);
      m.position.y = 0.361 * (1 - aproximar) * Math.sin(a);
      m.scale.x = m.scale.y = 1 + 0.419 * aproximar;
    }
    return p.apertura;
  }
  function mirar(...args: Parameters<typeof ver>) {
    const i = args[4];
    techo.recortar(i < 0 || i === 5);
    luzEstelar.actualizar(reloj, quietud, i === 2 || i === 3);
    ver(...args);
  }
  encender(0, 0, false);
  return { luz, cambiar, encender, elegir, mirar, marco };
}
