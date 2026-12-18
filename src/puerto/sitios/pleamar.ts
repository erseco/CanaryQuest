import * as T from 'three';
import { NIVEL_MAR } from '../oleaje';
import { pulsoMar, type Punto } from './vasos-plano';

/** Desborde escénico en un tramo del pretil. Primero asciende por el lado
 * del mar. Cuando alcanza el borde se abre en abanico y cae a la plataforma. */
export function pleamar(escena: T.Group, a: Punto, b: Punto, borde = 0.1) {
  const tramo = new T.Group();
  tramo.name = 'Pleamar';
  tramo.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
  tramo.rotation.y = Math.atan2(b[1] - a[1], a[0] - b[0]);
  escena.add(tramo);
  const celdas = 28, filas = 12;
  const ancho = Math.hypot(a[1] - b[1], a[0] - b[0]);
  const geo = new T.PlaneGeometry(1, 1, celdas, filas);
  const posicion = geo.attributes.position;
  const colores = new T.Float32BufferAttribute(new Float32Array(posicion.count * 3), 3);
  geo.setAttribute('color', colores);
  const agua = new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide,
  });
  const sabana = new T.Mesh(geo, agua);
  sabana.frustumCulled = false;
  sabana.renderOrder = 2;
  const brisa = new T.PointsMaterial({ size: 0.096, color: '#fcffff', transparent: true, depthWrite: false });
  const gotas = new T.BufferGeometry();
  const nube = new T.Float32BufferAttribute(new Float32Array(66 * 3), 3);
  gotas.setAttribute('position', nube);
  const spray = new T.Points(gotas, brisa);
  spray.frustumCulled = false;
  spray.renderOrder = 3;
  tramo.add(sabana, spray);
  tramo.visible = false;
  return (t: number, reducir: boolean, distancia: number) => {
    const fuerza = pulsoMar(t);
    tramo.visible = !reducir && distancia < 38 && fuerza > 0.01;
    if (!tramo.visible) return;
    agua.opacity = 0.83 * Math.min(1, fuerza * 3);
    const cima = NIVEL_MAR + (1.89 + borde) * fuerza;
    for (let i = 0; i <= celdas; i++) {
      const lado = i / celdas - 0.5;
      const filo = cima - fuerza * (3.53 * lado ** 2 + 0.115 * Math.sin(2.4 * i + t * 7.6));
      const salto = Math.max(0, filo - borde - 0.23);
      for (let j = 0; j <= filas; j++) {
        const f = j / filas;
        const x = lado * ancho * (0.77 + 0.22 * f) + 0.02 * Math.sin(i + f * 7 + t * 3);
        const y = f < 0.5 ? T.MathUtils.lerp(NIVEL_MAR - 0.09, filo, 4 * f * f)
          : T.MathUtils.lerp(filo, Math.min(filo, borde - 0.015), (f * 2 - 1) ** 2);
        const z = f < 0.5 ? 0.19 + 1.083 * (1 - 2 * f) : 0.19 - (2 * f - 1) * 1.32 * salto;
        const n = j * (celdas + 1) + i;
        posicion.setXYZ(n, x, y, z);
        const brillo = (0.5 + 0.5 * Math.sin(13 * lado + 6.7 * t + f * 13)) ** 4;
        const espuma = Math.min(1, 0.14 + 0.64 * Math.exp(-56 * (f - 0.52) ** 2) + brillo * 0.21 + 0.51 * f ** 7);
        colores.setXYZ(n, espuma, 0.69 + espuma * 0.31, 0.93);
      }
    }
    posicion.needsUpdate = colores.needsUpdate = true;
    const suficiente = T.MathUtils.clamp((cima - borde) * 1.3, 0, 1);
    spray.visible = suficiente > 0;
    brisa.opacity = suficiente;
    if (!spray.visible) return;
    for (let i = 0; i < nube.count; i++) {
      const f = (t * 1.58 + i * 0.618) % 1;
      const x = Math.sin(i * 5.2) * 1.64 + f * 0.41 * Math.cos(i * 7.4);
      const y = cima - x * x * 0.128 + f * (1 - f) * (1.75 + Math.sin(i)) - 0.92 * f * f;
      nube.setXYZ(i, x, y, 0.21 - f * (0.33 + 0.96 * suficiente));
    }
    nube.needsUpdate = true;
  };
}
