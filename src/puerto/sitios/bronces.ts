import * as T from 'three';
import { toqueDeBronce } from '../correo/campana';
import type { Taller } from '../maqueta';
import { tallerDePiezas } from '../piezas';
const { sin, cos } = Math;
type Eje = [x: number, y: number, z: number, escala: number, nota: number];

/** Una pareja de campanas puede compartir hueco en profundidad o
 * colgar de dos arcos contiguos. El punto de giro queda en el eje. */
export function dosBronces(t: Pick<Taller, 'escena' | 'audio'>, apoyos: [Eje, Eje]) {
  const { pieza, reunir, cubo, bola } = tallerDePiezas();
  const superficies: T.Mesh[] = [],
    recortables: T.MeshStandardMaterial[] = [];
  const cedro = '#704127',
    herraje = '#3e332a';
  const elipse = new T.IcosahedronGeometry(0.5, 1),
    torno = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  // Las dos campanas basculan sobre sus yugos. El badajo queda retrasado.
  const metal = new T.LatheGeometry(
    [
      [0.016, 0],
      [0.144, -0.041],
      [0.186, -0.135],
      [0.239, -0.419],
      [0.304, -0.489],
      [0.304, -0.548],
      [0.269, -0.548],
      [0.185, -0.406],
      [0.136, -0.143],
      [0.013, -0.103],
    ].map(([r, h]) => new T.Vector2(r, h)),
    16,
  );
  const campanas = apoyos.map(([x, y, z, escala, nota], i) => {
    const yugo = new T.Group(),
      badajo = new T.Group();
    yugo.position.set(x, y, z);
    yugo.scale.setScalar(escala);
    t.escena.add(yugo);
    pieza(cedro, 0, 0.067, 0, 0.321, 0.349, 0.236);
    pieza(herraje, 0, 0.145, 0, 0.351, 0.054, 0.246);
    pieza('#c28c4c', 0, -0.057, 0, 1, 1, 1, metal);
    pieza('#e7c171', 0, -0.534, 0, 0.617, 0.028, 0.617, torno);
    reunir(yugo, false);
    pieza('#66452b', 0, -0.313, 0, 0.043, 0.607, 0.043, torno);
    pieza('#674a30', 0, -0.642, 0, 0.156, 0.167, 0.163, elipse);
    reunir(badajo, false);
    yugo.add(badajo);
    yugo.traverse(o => {
      if (o instanceof T.Mesh) {
        o.userData.campana = i;
        superficies.push(o);
        if (o.material instanceof T.MeshStandardMaterial && !recortables.includes(o.material)) recortables.push(o.material);
      }
    });
    const cuerpo = yugo.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    const bronce = (cuerpo.material = cuerpo.material.clone());
    bronce.emissive.set('#ed992d');
    bronce.emissiveIntensity = 0;
    recortables.push(bronce);
    return { yugo, badajo, bronce, nota, angulo: 0, velocidad: 0, tiempo: 2, parar: undefined as (() => void) | undefined };
  });
  for (const g of [cubo, bola, elipse, torno, metal]) g.dispose();

  let activo = false;
  function repicar(i: 0 | 1) {
    const c = campanas[i];
    if (c.tiempo < 0.102) return;
    c.tiempo = 0;
    activo = true;
    c.parar?.();
    c.parar = toqueDeBronce(t.audio?.(), c.nota, 1.614);
    c.velocidad = (c.velocidad < 0 ? -1 : 1) * 3.79;
  }
  function callar() {
    activo = false;
    for (const c of campanas) {
      c.parar?.();
      c.parar = undefined;
      c.tiempo = 2;
      c.bronce.emissiveIntensity = c.angulo = c.velocidad = c.badajo.rotation.x = c.yugo.rotation.x = 0;
    }
  }
  function actualizar(dt: number, mira: boolean, reducir: boolean) {
    if (!activo) return;
    if (!mira) return callar();
    for (const [i, c] of campanas.entries()) {
      c.tiempo += dt;
      // Oscilador amortiguado con solución cerrada para conservar fase al pulsar
      // de nuevo. El contrapeso y el badajo se mueven en sentidos opuestos.
      const k = i === 0 ? 7.46 : 8.77,
        perdida = 1.782;
      const fase = k * dt,
        d = Math.exp(-perdida * dt);
      const b = (c.velocidad + perdida * c.angulo) / k,
        a = c.angulo;
      c.angulo = reducir ? 0 : d * (a * cos(fase) + b * sin(fase));
      c.velocidad = reducir ? 0 : d * k * (b * cos(fase) - a * sin(fase)) - perdida * c.angulo;
      c.bronce.emissiveIntensity = reducir
        ? c.tiempo < 0.314
          ? 0.491
          : 0
        : 0.685 * Math.max(0, 1 - c.tiempo / 0.393) ** 2;
      c.yugo.rotation.x = c.angulo;
      c.badajo.rotation.x = -1.195 * c.angulo;
    }
    if (campanas.every(c => c.tiempo > 3.858)) callar();
  }
  return { superficies, recortables, actualizar, repicar, callar };
}
