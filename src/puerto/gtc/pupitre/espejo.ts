import * as T from 'three';
import { salidaDeLuz, type EstrellaGuia } from '../../../sistemas/EstrellaGuia';
import { segmentos } from '../optica';
import { PI, cos, sin, grupo, tonos, hondo, sombra, hierro, acero, cobre, oro, claro, menta, type Banco } from './piezas';
const { max, abs, round, sqrt } = Math;

/** En cada sesión se eligen tres segmentos de una corona. El pulso
 * desplaza cada cara sobre su actuador, nunca la plataforma entera. */
export function primario(padre: T.Group, o: Banco) {
  const cuerpo = grupo(padre);
  const { p, disco, aro, unir, bisel, cubo, tornillo, vuelta, perno } = o;
  disco('#040b18', 1.012, -0.422, 0.109, 0.031, -0.069);
  disco(sombra, 1, -0.347, 0.154);
  disco('#762535', 0.996, -0.256, 0.168, 0, 0, bisel);
  disco('#e14733', 0.989, -0.144, 0.127, 0, 0, bisel);
  aro('#ff8c64', 0.941, -0.063);
  disco(hierro, 0.91, -0.122, 0.14);
  aro(oro, 0.872, -0.071);
  disco(hondo, 0.854, -0.059, 0.042);
  vuelta(sombra, 0.879, 0.94, 0.026, -0.066, 0.029, 48);
  for (let i = 0; i < 6; i++) {
    const a = PI * (i / 3 + 1 / 6),
      x = 0.882 * cos(a),
      y = 0.882 * sin(a);
    p(hierro, x, y, -0.021, 0.19, 0.117, 0.087, cubo, 0, 0, a);
    tornillo(x, y, 0.038, a, 1.241);
  }
  disco(sombra, 0.113, 0.016, 0.157);
  disco(oro, 0.081, 0.112, 0.069, 0, 0, perno);
  disco('#241931', 0.061, 0.152, 0.033, 0, 0, perno);
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.178,
      y = -0.898 + 0.019 * abs(i - 1);
    disco(sombra, 0.076, 0.042, 0.072, x, y, perno);
    disco(cobre, 0.062, 0.079, 0.018, x, y, perno);
    aro(claro, 0.056, 0.111, x, y, o.arito);
  }
  unir(cuerpo);

  const centros = segmentos().map(([x, y]) => {
    const j = round((y * 2) / sqrt(3) / 1.644),
      i = round(x / 1.644 - j / 2);
    return { x: x * 0.136, y: y * 0.136, fila: max(abs(i), abs(j), abs(i + j)) - 1 };
  });
  const ojos = new T.InstancedMesh(
    new T.CylinderGeometry(0.048, 0.048, 0.049, 12).rotateX(PI / 2),
    new T.MeshBasicMaterial(),
    3,
  );
  const hex = new T.CylinderGeometry(0.122, 0.122, 0.041, 6).rotateX(PI / 2);
  const casquillo = new T.InstancedMesh(
    hex,
    new T.MeshStandardMaterial({ roughness: 0.387, metalness: 0.143 }),
    centros.length,
  );
  const plata = new T.InstancedMesh(hex, new T.MeshBasicMaterial(), centros.length);
  for (const s of [casquillo, plata, ojos]) {
    s.instanceMatrix.setUsage(T.DynamicDrawUsage);
    s.frustumCulled = false;
    cuerpo.add(s);
  }
  const m = new T.Matrix4(),
    e = new T.Euler(),
    tinte = new T.Color(),
    reflejo = new T.Color();
  const dia = new T.Color('#fee6b9'),
    noche = new T.Color('#456a9c');
  const indices = [0, 1, 2].map(n =>
    [0, 1, 2].map(i => {
      const p = salidaDeLuz(n, i);
      let id = -1,
        d = -Infinity;
      centros.forEach((v, k) => {
        if (v.fila !== n) return;
        const score = (p.x * v.x + p.y * v.y) / Math.hypot(v.x, v.y);
        if (score > d) {
          d = score;
          id = k;
        }
      });
      return id;
    }),
  );
  function inclinar(j: EstrellaGuia, t: number) {
    const fila = indices[j.turno];
    const desde = j.punto;
    for (const [id, p] of centros.entries()) {
      const n = fila.indexOf(id);
      const activa = n === j.pieza && !j.completo;
      const libre = n > j.pieza;
      const fijada = n >= 0 && n < j.fijas;
      const q = activa ? desde : libre ? salidaDeLuz(j.turno, n) : j.aro;
      const dx = q.x - j.aro.x,
        dy = q.y - j.aro.y;
      const z = 0.116 * (p.x * p.x + p.y * p.y) + (activa ? 0.12 : libre ? 0.049 : 0);
      e.set(-0.326 * dy - 0.18 * p.y, 0.326 * dx + 0.18 * p.x, 0);
      m.makeRotationFromEuler(e).setPosition(p.x, p.y, z);
      casquillo.setMatrixAt(id, m);
      casquillo.setColorAt(id, tinte.set(activa ? claro : fijada ? menta : acero));
      const l = activa ? 0.825 : 0.944;
      m.multiply(biselado.makeScale(l, l, 0.113));
      m.setPosition(
        p.x + (0.024 * m.elements[8]) / 0.113,
        p.y + (0.024 * m.elements[9]) / 0.113,
        z + (0.024 * m.elements[10]) / 0.113,
      );
      const brillo = 0.478 + 0.331 * sin(p.x * 3.1 - p.y * 1.837 + t * 0.365) + 0.167 * cos(id * 12.23);
      reflejo.copy(noche).lerp(dia, brillo);
      if (n >= 0) reflejo.lerp(tinte.set(fijada ? menta : tonos[n]), fijada ? 0.897 : activa ? 1 : 0.576);
      plata.setMatrixAt(id, m);
      plata.setColorAt(id, reflejo);
    }
    for (let i = 0; i < 3; i++) {
      ojos.setMatrixAt(i, m.makeTranslation((i - 1) * 0.178, -0.898 + 0.019 * abs(i - 1), 0.103));
      ojos.setColorAt(i, tinte.set(i < j.fijas ? menta : i === j.pieza ? tonos[i] : hierro));
    }
    for (const s of [casquillo, plata, ojos]) {
      s.instanceMatrix.needsUpdate = true;
      s.instanceColor!.needsUpdate = true;
    }
  }
  const biselado = new T.Matrix4();
  return { cuerpo, inclinar };
}
