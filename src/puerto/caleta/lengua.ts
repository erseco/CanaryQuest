import * as T from 'three';
import { NIVEL_MAR } from '../oleaje';
import { pulsoMar } from '../sitios/vasos-plano';
import { PUNTA, SUMERGIDO } from './poniente-plano';
const { sin, cos, min, max, abs } = Math;
const { lerp, smoothstep } = T.MathUtils;
// Avance sobre los escalones inferior y central. La misma ola llega
// algo más tarde al muro de las piscinas, más lejos de la punta.
export function resaca(escena: T.Group) {
  const tramo = new T.Group();
  escena.add(tramo);
  const cols = 23,
    filas = 15,
    geo = new T.PlaneGeometry(1, 1, cols, filas);
  const posicion = geo.getAttribute('position');
  const luz = new T.Float32BufferAttribute(new Float32Array(posicion.count * 4), 4);
  geo.setAttribute('color', luz);
  const agua = new T.MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
  });
  const lamina = new T.Mesh(geo, agua);
  lamina.renderOrder = 3;
  lamina.frustumCulled = false;
  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.043, 0),
    new T.MeshBasicMaterial({ color: '#fffbed', transparent: true, depthWrite: false }),
    39,
  );
  gotas.renderOrder = 4;
  gotas.frustumCulled = false;
  const m = new T.Matrix4();
  tramo.add(lamina, gotas);
  tramo.visible = false;
  const [inicio, l, r, h] = PUNTA[2],
    [fin, l1, r1, y1] = SUMERGIDO;
  const centro = (z: number) => lerp((l + r) * 0.5, (l1 + r1) * 0.5, (z - inicio) / (fin - inicio));
  return (t: number, reducir: boolean, distancia: number) => {
    const golpe = pulsoMar(t + 0.318);
    tramo.visible = !reducir && distancia < 29 && golpe > 0.006;
    if (!tramo.visible) return;
    const filo = fin + 0.126 - golpe * 1.873;
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols) * 2 - 1;
      const punta = filo + 0.321 * u * u + 0.183 * sin(u * 4.793 + t * 5.237) + 0.047 * cos(u * 18.78 + t * 3.14);
      for (let j = 0; j <= filas; j++) {
        const a = j / filas,
          k = j * (cols + 1) + i;
        const z = lerp(punta, fin + 2.013, a),
          x = centro(z) + u * (1.027 + 0.816 * a);
        const borde = 1 - smoothstep(abs(u), 0.668, 1);
        const cresta = 0.5 + 0.5 * cos(a * 13.527 + sin(7 * u + 3.46 * t) + t * 5);
        const suelo = lerp(h, y1, (z - inicio) / (fin - inicio));
        const y =
          max(NIVEL_MAR + 0.032, lerp(NIVEL_MAR, suelo + 0.011, borde)) +
          0.094 * cresta * golpe +
          0.091 * golpe * (1 - a) ** 2 -
          0.134 * a ** 4;
        posicion.setXYZ(k, x, y, z);
        const brillo = min(1, 0.273 + 0.727 * (1 - a) ** 6 + 0.491 * cresta ** 3);
        luz.setXYZW(
          k,
          brillo,
          0.768 + 0.221 * brillo,
          0.922 + 0.078 * brillo,
          min(1, golpe * 4) * (1 - u ** 6) * (1 - a * a) * (0.312 + 0.62 * brillo),
        );
      }
    }
    posicion.needsUpdate = luz.needsUpdate = true;
    gotas.visible = golpe > 0.194;
    if (!gotas.visible) return;
    gotas.material.opacity = smoothstep(golpe, 0.194, 0.489);
    for (let i = 0; i < gotas.count; i++) {
      const u = (t * 1.716 + i * 0.618) % 1;
      const lado = 0.72 * cos(i * 2.293);
      const z = filo + 0.337 + lado * lado * 0.411 - u * 0.513;
      const y = max(NIVEL_MAR, lerp(h, y1, (z - inicio) / (fin - inicio)));
      const a = sin(u * 3.14159) * (0.52 + 0.439 * sin(i));
      m.makeScale(a, a * (0.77 + 1.062 * abs(1 - 2 * u)), a);
      m.setPosition(centro(z) + lado * (1 + 0.566 * u), y + golpe * (2.27 + 0.948 * cos(i * 1.524)) * u * (1 - u), z);
      gotas.setMatrixAt(i, m);
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
}
