import * as T from 'three';
import { cubierta, hojas } from '../sitios/grantecan';
import { grupo, cos, sin, grado, rojo, humo, hondo, acero, niebla, tinta, blanco, senal, type TallerGtc } from './piezas';

/** Las mismas dos hojas que se ven al llegar a la explanada. Dentro
 * se trabaja en metros, en el exterior a tres metros por unidad. */
export function boveda(o: TallerGtc, centro: T.Group) {
  const { p, unir, cubo } = o;
  const giro = grupo(centro);
  const estructura = grupo(giro);
  estructura.scale.setScalar(3);
  const chapa = cubierta();
  // La pasarela ocupa el sector inferior inmediato a la puerta. Dejar
  // libre su vano en el forro, también al girar la parte alta.
  const pared = chapa.geometry.attributes.position,
    orden: number[] = [];
  for (let i = 0; i < pared.count; i += 3) {
    const borde = Math.max(pared.getZ(i), pared.getZ(i + 1), pared.getZ(i + 2));
    const bajo = Math.min(pared.getY(i), pared.getY(i + 1), pared.getY(i + 2));
    if (borde < 2.66 || bajo > -0.616) orden.push(i, i + 1, i + 2);
  }
  chapa.geometry.setIndex(orden);
  chapa.castShadow = false;
  chapa.material.side = T.BackSide;
  chapa.material.color.setHex(0x8997aa);
  estructura.add(chapa);
  const puertas = grupo(estructura);
  const { arriba, abajo, guias } = hojas(puertas);
  puertas.traverse(m => {
    m.castShadow = false;
  });
  const focos = grupo(giro);
  // Tapajuntas que recorren los dos cantos del arco superior.
  const remate = grupo(giro);
  for (const l of [-1, 1])
    for (let i = 0; i < 17; i++) {
      const a = grado * (43.5 + i * 4.11);
      p(humo, l * 6.568, 16.125 * sin(a), 16.125 * cos(a), 0.432, 1.322, 2.973, cubo, -a);
      p(acero, l * 6.531, 14.611 * sin(a), 14.611 * cos(a), 0.529, 1.151, 0.146, cubo, -a);
    }
  unir(remate);
  // Dos arcos vistos desde abajo y luces de servicio en los nervios.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 36; i++) {
      const a = grado * (2.5 + 5 * i);
      const x = 6.782 * s;
      const r = 14.529;
      p(humo, x, r * sin(a), r * cos(a), 0.466, 1.324, 0.29, cubo, -a);
      p(acero, x + s * 0.301, r * sin(a), r * cos(a), 0.156, 1.321, 0.236, cubo, -a);
      if (i % 3 === 0) p(senal, x, (r - 0.177) * sin(a), (r - 0.177) * cos(a), 0.446, 0.097, 0.14, cubo, -a);
      if (i % 3 === 1) p('#e5f7ff', x + s * 0.439, r * sin(a), r * cos(a), 0.182, 0.915, 0.118, cubo, -a);
    }
  }
  unir(focos);
  const franjas: T.Group[] = [];
  const aletas = new T.InstancedMesh(
    new T.BoxGeometry(3.783, 3.519, 0.094),
    new T.MeshStandardMaterial({ color: '#9aaebe', roughness: 0.565 }),
    16,
  );
  aletas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const bisagras: T.Matrix4[] = [];
  const soporte = new T.Object3D();
  for (const l of [-1, 1])
    for (const angulo of [0.672, 1.276, 1.869, 2.479]) {
      const a = angulo * l;
      const g = grupo(giro);
      g.rotation.y = a;
      franjas.push(g);
      for (const h of [-0.333, 0.058]) {
        const pieza = (r: number, w: number, alto: number, d: number, color: string, x = 0, dy = 0) => {
          p(color, x, r * sin(h) + dy * cos(h), r * cos(h) - dy * sin(h), w, alto, d, cubo, -h);
        };
        pieza(16.624, 4.313, 4.106, 0.151, humo);
        pieza(16.493, 3.868, 3.671, 0.14, tinta);
        for (const s of [-1, 1]) {
          pieza(16.314, 0.111, 4.114, 0.35, niebla, s * 2.013);
          pieza(16.263, 4.161, 0.127, 0.372, acero, 0, s * 1.958);
          pieza(16.022, 0.181, 0.227, 0.157, senal, s * 1.954, 1.871);
        }
        for (let i = 0; i < 5; i++) pieza(16.363, 3.819, 0.049, 0.051, hondo, 0, i * 0.611 - 1.22);
        soporte.rotation.set(-h, a, 0, 'YXZ');
        soporte.position.set(16.145 * cos(h) * sin(a), 16.145 * sin(h), 16.145 * cos(h) * cos(a));
        soporte.translateY(1.776);
        soporte.updateMatrix();
        bisagras.push(soporte.matrix.clone());
      }
      for (const y of [-7.714, -7.23, -6.774, -2.324, -1.885, -1.424]) {
        const z = Math.sqrt(16.434 ** 2 - y * y) - 0.348;
        p(acero, 0, y, z, 8.904, 0.112, 0.153);
      }
      p(rojo, 0, -8.262, 13.711, 8.612, 0.191, 0.631);
      for (let i = -5; i <= 5; i++) p(rojo, i * 0.818, -7.776, 13.362, 0.073, 0.96, 0.073);
      p(rojo, 0, -7.307, 13.362, 8.613, 0.066, 0.066);
      for (const s of [-1, 1]) {
        p(hondo, 3.635 * s, -1.69, 15.791, 0.157, 5.395, 0.272, cubo, 0.098);
        p(blanco, 3.635 * s, 0.411, 15.872, 0.217, 1.482, 0.303);
      }
      unir(g);
    }
  giro.add(aletas);
  // Puntos fijos en el cielo. El giro de la cúpula descubre otra
  // porción de cielo sin arrastrar las estrellas.
  const v: number[] = [];
  for (let i = 0; i < 788; i++) {
    const a = i * 2.39996323,
      y = i / 796,
      r = Math.sqrt(1 - y * y);
    v.push(34 * cos(a) * r, 34 * y, 34 * sin(a) * r);
  }
  const cielo = new T.BufferGeometry();
  cielo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  const estrellas = new T.Points(cielo, new T.PointsMaterial({ color: '#d2eaff', size: 0.105, sizeAttenuation: true }));
  centro.add(estrellas);
  const m = new T.Matrix4(),
    local = new T.Matrix4(),
    reposo = new T.Matrix4().makeTranslation(0, -1.776, 0);
  const sinHoja = new T.Matrix4().makeScale(0, 0, 0);
  let corte = false,
    ultima = -8;
  let anterior = -1;
  function animar(apertura: number, azimut: number) {
    giro.rotation.y = azimut;
    if (anterior === apertura) return;
    anterior = apertura;
    const suave = T.MathUtils.smoothstep;
    arriba.rotation.x = -80 * grado * suave(apertura, 0.079, 1);
    abajo.rotation.x = 21 * grado * suave(apertura, 0.232, 0.817);
    estrellas.visible = apertura > 0.027;
    local.makeRotationX(0.582 * suave(apertura, 0, 0.752)).multiply(reposo);
    ultima = -8;
  }
  function recortar(paseo: boolean) {
    if (ultima === giro.rotation.y && corte === paseo) return;
    ultima = giro.rotation.y;
    corte = paseo;
    // Retirar solo el paño que tapa la pasarela. La compuerta alta
    // sigue cerrando el casquete cuando aún es de día.
    focos.visible = guias.visible = abajo.visible = !paseo;
    for (const g of franjas) g.visible = !paseo || cos(g.rotation.y + giro.rotation.y) < 0.581;
    for (const [i, b] of bisagras.entries())
      aletas.setMatrixAt(i, franjas[i >> 1].visible ? m.multiplyMatrices(b, local) : sinHoja);
    aletas.instanceMatrix.needsUpdate = true;
    aletas.computeBoundingSphere();
  }
  return { animar, recortar, giro, arriba, abajo, aletas, franjas, puertas };
}
