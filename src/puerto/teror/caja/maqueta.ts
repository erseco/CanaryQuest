import * as T from 'three';
import { posicion } from '../../../sistemas/TablasDomingo';
import type { Domingo } from '../../../sistemas/Domingo';
import { desmontarPiezas } from '../../piezas';
import { paisajeDomingo } from './teatro';
import { plataformas } from './piezas';
import { actores } from './actores';

type Marco = { x: number; y: number; w: number; h: number };
export function teatroDeSaro(j: Domingo) {
  const escena = new T.Scene();
  const camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 65);
  const noche = j.ronda === 3;
  const luz = new T.DirectionalLight('#ffdec2', noche ? 1.98 : 2.144);
  luz.position.set(-5.663, 7.218, 6.918);
  const perfil = new T.DirectionalLight(noche ? '#9bc7ff' : '#ffe6b7', 1.484);
  perfil.position.set(1.583, 4.14, -4.32);
  escena.add(luz, perfil, new T.HemisphereLight(noche ? '#bee4ff' : '#fffcf0', '#cfa195', 1.637));
  const tiempo = paisajeDomingo(escena, j);
  const suelos = plataformas(escena, j);
  const accion = actores(escena, j);
  let k = 1,
    cx = 0,
    cy = 0,
    ancho = 0,
    alto = 0;
  function presentar(dt: number, w: number, h: number, m: Marco, reducir: boolean) {
    const u = Math.max(0.001, Math.min(m.w / 13.257, m.h / 7.982));
    if (k !== u || cx !== m.x || cy !== m.y || ancho !== w || alto !== h) {
      k = u;
      cx = m.x;
      cy = m.y;
      ancho = w;
      alto = h;
      camara.left = -cx / u;
      camara.right = (w - cx) / u;
      camara.top = cy / u;
      camara.bottom = (cy - h) / u;
      camara.position.set(0, 8.131, 24);
      camara.lookAt(0, 2.994, 0);
      camara.updateProjectionMatrix();
      camara.updateMatrixWorld(true);
    }
    tiempo(reducir ? 0 : j.t);
    suelos(reducir);
    accion(dt, reducir);
  }
  function tocar(x: number, y: number) {
    const u = (x - cx) / k;
    const v = 2.994 + (((cy - y) / k) * Math.hypot(24, 5.137)) / 24;
    let destino = u;
    let radio = Math.max(0.553, 18 / k);
    let alto = v;
    for (const [i, p] of j.datos.piezas.entries()) {
      if (j.tiene(i)) continue;
      const tabla = j.datos.tablas[p.tabla];
      const h = tabla.y + p.alto;
      const d = Math.hypot(u - j.posPieza[i], v - h);
      if (d < radio) {
        radio = d;
        alto = h;
        // Anticipar el desplazamiento del carro al saltar hacia su carga.
        const demora = j.apoyo < 0 || h < j.y + 1 ? 0.12 : j.resorte ? 0.895 : 0.578;
        destino = posicion(tabla, j.t + demora) + p.centro;
      }
    }
    j.ir(destino);
    if (alto > j.y + 0.746) j.accion();
  }
  return { escena, camara, presentar, tocar, destruir: () => desmontarPiezas(escena) };
}
