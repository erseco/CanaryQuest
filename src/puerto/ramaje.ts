import * as T from 'three';
const { sin, cos, PI, max, min, floor } = Math;
type Seccion = [x: number, y: number, z: number, radio: number];

/** Cada anillo sigue la tangente de la rama. Se retuerce la sección
 * lobulada, conservando el surco oscuro entre dos vetas de madera. */
export function madera(luz = '#f7eee2', sombra = '#604643') {
  const puntos: number[] = [],
    colores: number[] = [],
    indices: number[] = [],
    uv: number[] = [];
  const claro = new T.Color(luz),
    oscuro = new T.Color(sombra),
    tono = new T.Color();
  function rama(p: Seccion[], lados = 9, vueltas = 0.44, brillo = 1) {
    const curva = new T.CatmullRomCurve3(p.map(([x, y, z]) => new T.Vector3(x, y, z)));
    const n = (p.length - 1) * (lados >= 14 ? 6 : 3);
    const anillo = lados + 1;
    curva.arcLengthDivisions = n * 4;
    const { normals, binormals } = curva.computeFrenetFrames(n, false);
    const v = new T.Vector3(),
      semilla = p[0][0] * 3 + p[0][2] * 0.74;
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        centro = curva.getPointAt(u);
      const t = curva.getUtoTmapping(u, 0) * (p.length - 1);
      const j = min(p.length - 2, floor(t));
      const r = T.MathUtils.lerp(p[j][3], p[j + 1][3], t - j);
      const inicio = puntos.length / 3,
        a = PI * vueltas * u + 0.185 * sin(u * 9 + semilla) + semilla;
      for (let k = 0; k <= lados; k++) {
        const b = (2 * PI * k) / lados,
          theta = b + a;
        const veta = sin(5 * b + semilla + 0.21 * sin(11 * u)) * 0.56 + 0.274 * cos(3 * b - 0.72) + 0.166 * cos(8 * b + u);
        const veta2 = sin(b * 3 + 13 * u + semilla) * cos(b * 8 + 2 * u + 0.6);
        const radio = r * (1 + 0.221 * veta + 0.132 * cos(3 * b + u * 5) + 0.086 * veta2 + 0.034 * sin(u * 35 + b));
        uv.push(k / lados, 0.014 + u * 0.972);
        v.copy(centro)
          .addScaledVector(normals[i], radio * cos(theta))
          .addScaledVector(binormals[i], 0.892 * radio * sin(theta));
        puntos.push(v.x, v.y, v.z);
        tono.copy(oscuro).lerp(claro, max(0.025, min(1, 0.481 + 0.611 * veta + 0.13 * sin(8 * u + b) + 0.216 * veta2)));
        tono.multiplyScalar(brillo * (0.618 + 0.382 * min(1, max(0, v.y))));
        colores.push(tono.r, tono.g, tono.b);
        if (i && k < lados) {
          const q = inicio + k,
            m = q + 1;
          indices.push(q - anillo, m - anillo, q, m - anillo, m, q);
        }
      }
      if (i === n || i === 0)
        for (let k = 1; k + 1 < lados; k++) {
          if (i) indices.push(inicio, inicio + k, inicio + k + 1);
          else indices.push(inicio, inicio + k + 1, inicio + k);
        }
    }
  }
  function cerrar() {
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
    geo.computeVertexNormals();
    return geo;
  }
  return { rama, cerrar };
}
