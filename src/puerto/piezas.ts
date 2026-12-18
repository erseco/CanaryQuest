import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Las piezas que se mueven juntas forman una sola malla con colores por vértice. */
export function tallerDePiezas() {
  const cubo = new T.BoxGeometry(), bola = new T.IcosahedronGeometry(0.5, 0);
  const piezas: T.BufferGeometry[] = [];
  const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 });
  function pieza(color: string, a: number, b: number, c: number, u: number, v: number, f: number,
    forma: T.BufferGeometry = cubo, rx = 0, ry = 0, rz = 0) {
    const g = forma.index ? forma.toNonIndexed() : forma.clone();
    g.scale(u, v, f).rotateX(rx).rotateY(ry).rotateZ(rz).translate(a, b, c);
    const tintes = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3);
    const tono = new T.Color(color);
    for (let i = 0; i < tintes.count; i++) tintes.setXYZ(i, tono.r, tono.g, tono.b);
    g.setAttribute('color', tintes);
    piezas.push(g);
  }
  function reunir(destino: T.Group, sombra = true) {
    if (!piezas.length) return;
    const m = new T.Mesh(mergeGeometries(piezas), material);
    m.castShadow = sombra;
    m.receiveShadow = true;
    destino.add(m);
    piezas.length = 0;
  }
  return { pieza, reunir, cubo, bola };
}

/** Las maquetas de actividad comparten piezas, pero no texturas ni mallas
 * con el paseo. Cada recurso compartido se libera una sola vez. */
export function desmontarPiezas(grupo: T.Object3D) {
  const geos = new Set<T.BufferGeometry>(), materiales = new Set<T.Material>();
  grupo.traverse(o => {
    if (o instanceof T.Mesh) {
      if (o instanceof T.InstancedMesh) o.dispose();
      geos.add(o.geometry);
      for (const m of [o.material].flat()) materiales.add(m);
    }
  });
  geos.forEach(g => g.dispose());
  materiales.forEach(m => m.dispose());
  grupo.clear();
}
