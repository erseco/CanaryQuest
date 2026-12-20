import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
const { sin, cos, PI } = Math;

// Por debajo de las losas se ven las idas y vueltas de los pececillos.
// La cola abre y cierra su barrido al acelerar en los extremos.
export function orillaViva(raiz: T.Group) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const guelde = new T.Group();
  pieza('#156980', 0, 0, 0, 0.543, 0.164, 0.156, bola);
  pieza('#719e98', 0.041, 0.033, 0, 0.451, 0.114, 0.138, bola);
  pieza('#9bdbc0', 0.079, 0.066, 0.029, 0.319, 0.035, 0.038, bola);
  for (const s of [-1, 1]) {
    pieza('#376e76', 0.015, -0.005, s * 0.092, 0.118, 0.049, 0.107, bola, 0, s * 0.457);
    pieza('#043746', 0.147, 0.05, s * 0.041, 0.034, 0.034, 0.044, bola);
  }
  reunir(guelde, false);
  const grupo = guelde.children[0] as T.Mesh;
  const peces = new T.InstancedMesh(grupo.geometry, grupo.material, 8);
  guelde.remove(grupo);
  const colas = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5),
    new T.MeshStandardMaterial({ color: '#206a85' }),
    8,
  );
  raiz.add(peces, colas);
  const punto = new T.Object3D(),
    aleta = new T.Vector3(0.148, 0.053, 0.141);
  for (const m of [peces, colas]) {
    m.frustumCulled = false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  // Un cangrejo en la laja de la orilla alterna los apoyos de las patas.
  const cuerpo = new T.Group(),
    patas = [new T.Group(), new T.Group()];
  for (let i = 0; i < 5; i++) {
    pieza(
      i % 2 ? '#362e38' : '#4a3840',
      6.934 + cos(i * 2.35) * 0.291,
      -0.161,
      4.114 + sin(i * 2.35) * 0.274,
      0.663,
      0.514,
      0.658,
      bola,
      0,
      i,
    );
  }
  pieza('#70514a', 6.928, -0.148, 4.166, 1.116, 0.554, 0.845, new T.IcosahedronGeometry(0.5, 1));
  reunir(raiz, false);
  pieza('#ed5629', 0, 0.068, 0, 0.268, 0.108, 0.188, bola);
  pieza('#ffb64c', 0, 0.103, -0.026, 0.218, 0.074, 0.11, bola);
  for (const s of [-1, 1]) {
    pieza('#321f24', s * 0.06, 0.134, 0.075, 0.05, 0.058, 0.043, bola);
    pieza('#e93825', s * 0.149, 0.084, 0.093, 0.162, 0.076, 0.085, bola, 0, s * 0.518);
    pieza('#ffd467', s * 0.153, 0.118, 0.118, 0.058, 0.038, 0.061, bola);
  }
  reunir(cuerpo, false);
  for (const [i, p] of patas.entries()) {
    for (const s of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const a = 2 * k + (s < 0 ? 1 - i : i);
        const z = 0.056 - 0.044 * a;
        pieza('#f15d31', s * 0.148, 0.072, z, 0.172, 0.037, 0.026, bola, 0, 0.212 * s * (a - 1), s * 0.21);
        pieza('#ee7135', s * 0.231, 0.048, z, 0.097, 0.022, 0.026, bola, 0, 0.14 * s * (a - 1), -s * 1.034);
      }
    reunir(p, false);
    cuerpo.add(p);
  }
  raiz.add(cuerpo);
  return (t: number) => {
    for (let i = 0; i < 8; i++) {
      const k = i % 4,
        a = t * (i < 4 ? 0.342 : 0.454) + 0.087 * k + i * 0.014,
        f = t * 8.15 + i * 3.67;
      const z =
        i < 4 ? 5.172 + 0.21 * k + 0.506 * sin(a) + 0.082 * cos(f * 0.54) : 1.633 + 3.831 * sin(a) + 0.286 * k;
      const x = i < 4 ? 3.108 + 6.314 * cos(a) + 0.236 * k : -1.78 - 0.38 * k - 0.79 * cos(a);
      const v = i < 4 ? Math.atan2(-0.506 * cos(a), -6.314 * sin(a)) : Math.atan2(-3.831 * cos(a), 0.79 * sin(a));
      const b = v + 0.128 * sin(f);
      punto.position.set(x, -0.139 + 0.014 * sin(f), z);
      punto.rotation.set(0, b, 0);
      punto.scale.setScalar(0.68 + k * 0.084);
      punto.updateMatrix();
      peces.setMatrixAt(i, punto.matrix);
      punto.position.x -= cos(b) * punto.scale.x * 0.281;
      punto.position.z += sin(b) * punto.scale.x * 0.281;
      punto.scale.multiply(aleta);
      punto.rotation.y = b + 0.67 * sin(f - 0.617);
      punto.updateMatrix();
      colas.setMatrixAt(i, punto.matrix);
    }
    peces.instanceMatrix.needsUpdate = colas.instanceMatrix.needsUpdate = true;
    const u = t * 1.34,
      q = Math.min(1, Math.max(-1, 1.68 * sin(u)));
    cuerpo.position.set(6.928 + 0.234 * q, 0.126 + 0.009 * sin(u * 7.7), 4.161 + 0.031 * cos(2 * u));
    cuerpo.rotation.y = 0.225 * q;
    for (let i = 0; i < 2; i++) {
      const peso = 1 - q * q,
        s = 7.1 * u + i * PI;
      patas[i].position.set(0.042 * peso * cos(s), 0.038 * peso * Math.max(0, sin(s)), 0);
    }
  };
}
