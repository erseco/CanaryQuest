import * as T from 'three';
import { bocas, JUNTO, ABIERTO, type BancoDeGueldes } from '../../../sistemas/BancoDeGueldes';
import { guelde } from '../gueldes';
const { sin, cos, PI } = Math;
const rampa = T.MathUtils.smoothstep;

/** Un solo banco. Dos peces en cabeza y dos pequeñas filas a cada lado.
 * La orden llega a las colas después de pasar por los peces delanteros. */
export function cardumen(raiz: T.Group) {
  const n = 28,
    tiempo = { value: 0 },
    forma = guelde().scale(2.643, 2.54, 1.451);
  const colores = forma.getAttribute('color'),
    puntos = forma.getAttribute('position');
  for (let i = 0; i < colores.count; i++) {
    const plata = colores.getX(i);
    const dorsal = puntos.getY(i) > 0.023;
    if (colores.getY(i) < 0.137) continue;
    if (plata < 0.311) colores.setXYZ(i, dorsal ? 0.627 : 0.387, dorsal ? 0.874 : 0.709, 0.858);
    else colores.setXYZ(i, 1.234, 1.377, 1.436);
  }
  forma.setAttribute(
    'fase',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: n }, (_, i) => i * 2.347),
      1,
    ),
  );
  const m = new T.MeshStandardMaterial({
    roughness: 0.394,
    metalness: 0.073,
    side: T.DoubleSide,
    vertexColors: true,
    emissive: '#435567',
    emissiveIntensity: 0.518,
  });
  m.onBeforeCompile = shader => {
    shader.uniforms.pulso = tiempo;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
    uniform float pulso;
    attribute float fase;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    transformed.x+=.057*smoothstep(-.097,.231,-position.z)*sin(pulso*13.8+fase+13.831*position.z);`,
      );
  };
  const peces = new T.InstancedMesh(forma, m, n);
  const siluetas = new T.InstancedMesh(
    new T.CircleGeometry(1, 9).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#002039', transparent: true, opacity: 0.264, depthWrite: false }),
    n,
  );
  const brillos = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#d2fff7', transparent: true, opacity: 0.873, depthWrite: false }),
    58,
  );
  const anillos = new T.InstancedMesh(
    new T.RingGeometry(0.87, 1, 32).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.841, depthWrite: false, side: T.DoubleSide }),
    4,
  );
  const p = new T.Object3D();
  for (const a of [peces, siluetas, brillos, anillos]) {
    a.instanceMatrix.setUsage(T.DynamicDrawUsage);
    a.frustumCulled = false;
    raiz.add(a);
  }
  const perla = new T.Color('#fffaf2'),
    oro = new T.Color(2.173, 0.682, 0.097),
    luz = new T.Color('#ffdd71'),
    libre = new T.Color('#aaffdc');
  const nacar = new T.Color();
  function pintar(j: BancoDeGueldes) {
    const t = (tiempo.value = j.reducido ? 0 : j.t);
    let k = 0,
      b = 0,
      r = 0;
    const chispa = (x: number, y: number, z: number, rx: number, rz: number) => {
      p.position.set(x, y, z);
      p.rotation.set(0, 0, 0);
      p.scale.set(rx, rx, rz);
      p.updateMatrix();
      brillos.setMatrixAt(b++, p.matrix);
    };
    const circulo = (x: number, z: number, a: number, c: T.Color) => {
      p.position.set(x, 0.139, z);
      p.rotation.set(0, 0, 0);
      p.scale.setScalar(a);
      p.updateMatrix();
      anillos.setMatrixAt(r, p.matrix);
      anillos.setColorAt(r++, c);
    };
    const pez = (x: number, y: number, z: number, giro: number, escala: number, color: T.Color, roll: number) => {
      p.position.set(x, y, z);
      p.rotation.set(0.053, giro, roll, 'YXZ');
      p.scale.setScalar(escala);
      p.updateMatrix();
      peces.setMatrixAt(k, p.matrix);
      peces.setColorAt(k, color);
      p.position.set(x + 0.038, -0.549, z + 0.016);
      p.rotation.set(0, giro, 0);
      p.scale.set(0.114 * escala, 1, 0.279 * escala);
      p.updateMatrix();
      siluetas.setMatrixAt(k++, p.matrix);
    };
    const desplazamiento = Math.atan(j.vx * 0.271);
    const dispersar = 1 - rampa(j.t - j.sobresalto, 0, 0.352);
    const total = 5 + j.paso;
    for (let i = 0; i < total; i++)
      for (const signo of [-1, 1]) {
        const fila = i ? Math.floor((i - 1) / 2) + 1 : 0;
        const fase = i * 2.37 + 1.384 * signo;
        const frente = rampa(j.abrir ? j.a : 1 - j.a, 0.051 * fila, 1);
        const apertura = j.abrir ? frente : 1 - frente;
        const hueco = JUNTO + (ABIERTO - JUNTO) * apertura;
        const radio = i ? (i % 2 ? 0.163 : -0.097) : 0;
        const x = j.x + signo * (hueco + radio + sin(fase + t * 3.13) * 0.033);
        const z =
          -j.s - 0.527 + fila * 0.256 + (i && i % 2 ? 0.129 : 0) + 0.057 * sin(t * 3.616 + fase) + 0.14 * dispersar;
        const curva = signo * 0.682 * sin(j.a * PI) * (j.abrir ? -1 : 1);
        const giro = PI - desplazamiento - curva + 0.147 * sin(t * 3.661 + fase);
        const roll = signo * (0.31 + 0.383 * sin(3.128 * t + fase)) - 0.344 * desplazamiento;
        // La última pareja se incorpora por la estela al despejar el bajón.
        const incorporacion = j.paso && i === total - 1 && !j.reducido ? rampa(j.t - j.ultimo, 0, 0.37) : 1;
        const brillo = 0.943 + 0.212 * sin(t * 2.943 + fase);
        pez(
          x,
          0.183 + 0.057 * sin(t * 2.45 + fase),
          z,
          giro,
          i ? (0.884 + 0.078 * sin(fase)) * (0.056 + 0.944 * incorporacion) : 1.402,
          i ? nacar.copy(perla).multiplyScalar(brillo) : oro,
          roll,
        );
        if (!i && !j.reducido)
          for (let f = 0; f < 7; f++) {
            const u = (f / 7 + t * 1.436) % 1;
            const a = 0.047 * (1 - u);
            chispa(
              x + 0.049 * sin(u * 13.47) - u * 0.213 * desplazamiento,
              0.169,
              z + 0.314 + u * 0.891,
              a,
              a * 1.951,
            );
          }
      }
    if (j.faltan) {
      const c = j.siguiente;
      const paso = bocas(c);
      for (const x of paso) {
        const t0 = t * 2.83 + x;
        const listo = j.orden === 'bien' && Math.abs(j.x - c.x) <= j.margen;
        const f = 1 - rampa(-j.distancia, -0.283, 0.53);
        if (f > 0) {
          circulo(x, -c.s, (0.458 + 0.031 * sin(t0)) * f, listo ? libre : luz);
          pez(x, 0.212, -c.s, PI + 0.343 * sin(t0), 1.523 * f, oro, 0.286 + 0.251 * sin(t0));
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * 2 * PI + t * 0.63;
            const d = (0.573 + 0.042 * cos(t0 + i)) * f;
            const v = 0.024 + 0.017 * sin(a * 3.193);
            chispa(x + d * cos(a), 0.173, -c.s + d * sin(a), v * f, v * f);
          }
        }
      }
    }
    const u = (j.t - j.ultimo) / 0.661;
    if (u >= 0 && u < 1 && !j.reducido) {
      const c = j.canales[j.paso - 1];
      if (c) for (const x of bocas(c)) circulo(x, -c.s, 0.39 + 0.925 * u, libre);
    }
    peces.count = siluetas.count = k;
    brillos.count = b;
    anillos.count = r;
    for (const a of [peces, siluetas, brillos, anillos]) {
      a.instanceMatrix.needsUpdate = true;
      if (a.instanceColor) a.instanceColor.needsUpdate = true;
    }
  }
  return { peces, pintar };
}
