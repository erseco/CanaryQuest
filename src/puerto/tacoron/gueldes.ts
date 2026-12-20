import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { TACORON } from '../../data/dialogos';
import { NIVEL_MAR } from '../oleaje';
import { ENTRADA } from '../../sistemas/Guincho';
import { rompiente } from '../azul/eco';
const { cos, sin, PI } = Math;

// Lomo verdoso, banda plateada a lo largo del costado y cola ahorquillada.
// La cabeza mira a +z y el batido crece de la cintura a la aleta caudal.
export function guelde() {
  const v: number[] = [],
    c: number[] = [];
  const color = new T.Color();
  function lado(tinte: string, ...p: number[][]) {
    color.set(tinte);
    for (const a of p) {
      v.push(...a);
      c.push(color.r, color.g, color.b);
    }
  }
  const escamas = ['#389896', '#d6ffff', '#e8fafa', '#abd4c7', '#abd4c7', '#e8fafa', '#d6ffff', '#389896'];
  let anterior: number[][] = [];
  for (const [z, r] of [
    [0.171, 0.003],
    [0.129, 0.024],
    [0.054, 0.031],
    [-0.046, 0.026],
    [-0.127, 0.009],
  ]) {
    const corte = escamas.map((_, j) => [sin((j * PI) / 4) * r * 0.763, cos((j * PI) / 4) * r, z]);
    if (anterior.length)
      for (let j = 0; j < 8; j++) {
        const u = (j + 1) % 8;
        lado(escamas[j], anterior[j], corte[j], corte[u], anterior[j], corte[u], anterior[u]);
      }
    anterior = corte;
  }
  for (const s of [-1, 1]) {
    lado(
      '#69b0b0',
      [0, 0.009 * s, -0.11],
      [0, 0.045 * s, -0.193],
      [0, 0, -0.157],
      [0, 0.009 * s, -0.11],
      [0, 0, -0.157],
      [0, 0, -0.11],
    );
    lado('#245761', [s * 0.019, 0.015, 0.122], [s * 0.022, 0.002, 0.107], [s * 0.018, 0.007, 0.132]);
    lado('#7fcac7', [s * 0.021, 0.003, 0.075], [s * 0.046, -0.016, 0.031], [s * 0.019, -0.012, 0.045]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export function gueldes(o: Obras) {
  const {
    t: {
      azar,
      escena,
      formas: { esfera },
      pieza,
    },
  } = o;
  // La arena y los cantos están por debajo de los dos últimos peldaños.
  o.bloque('#337f7d', -1.071, -2.628, 18.64, 20.738, 0.267, 13.214);
  const tonos = ['#23555d', '#377174', '#438a85', '#3c7976', '#42676d'];
  for (let i = 0; i < 364; i++) {
    const x = -9.56 + 17.793 * azar(),
      z = 12.88 + 11.67 * azar(),
      r = 0.16 + 0.72 * azar();
    pieza(esfera, tonos[i % 5], x, -2.432 + 0.059 * sin(z * 2.85 + x), z, r, 0.514 * r, 0.911 * r, 0.064, i);
  }
  const n = 43,
    reloj = { value: 0 },
    p = new T.Object3D();
  const g = guelde();
  g.setAttribute(
    'ritmo',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: n }, (_, i) => i * 2.391),
      1,
    ),
  );
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.379,
    metalness: 0.118,
    emissive: '#aacdd4',
    emissiveIntensity: 0.286,
  });
  m.onBeforeCompile = shader => {
    shader.uniforms.pulso = reloj;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
     uniform float pulso;
     attribute float ritmo;
   `,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     float amplitud = smoothstep(-.071,.19,-position.z);
     transformed.x += amplitud * .043 * sin(pulso * 16. + ritmo + position.z * 14.);
   `,
      );
  };
  const banco = new T.InstancedMesh(g, m, n);
  banco.instanceMatrix.setUsage(T.DynamicDrawUsage);
  banco.boundingSphere = new T.Sphere(new T.Vector3(2.551, -1.272, 18.723), 4.45);
  escena.add(banco);
  o.marcar(TACORON.banco.nombre, banco);
  const grupo = Array.from({ length: n }, (_, i) => ({
    a: i * 2.395,
    r: Math.sqrt((i + 0.56) / n),
    v: 0.804 + 0.311 * azar(),
    f: azar() * 0.45,
  }));
  const eco = rompiente(o.t.audio, [-11.46, -24.86], (x, z) => Math.abs(x) < 6.13 && Math.abs(z) < 5.592);
  const frentes = [
    [-11.46, 24.86],
    [-13.733, 23.285],
    [-8.336, 22.341],
    [15.992, 22.69],
    [19.722, 21.271],
    [21.98, 14.993],
  ];
  const espuma = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: '#e4ffff', emissive: '#22686c' }),
    frentes.length * 27,
  );
  espuma.instanceMatrix.setUsage(T.DynamicDrawUsage);
  espuma.boundingSphere = new T.Sphere(new T.Vector3(3.43, 0, 20.179), 22.27);
  escena.add(espuma);
  function actualizar(
    dt: number,
    t: number,
    x: number,
    z: number,
    reducir: boolean,
    noche: number,
    paso: { tiempo: number; t: number },
  ) {
    if (dt > 0) eco.actualizar(t, x, -z);
    else eco.callar();
    reloj.value = reducir ? 0 : paso.tiempo;
    m.emissiveIntensity = 0.39 - 0.33 * noche;
    for (let i = 0; i < n; i++) {
      const { a, r, v, f } = grupo[i];
      const u = reloj.value * (0.767 + 0.026 * sin(a)) + 0.412 + r * 0.465 * cos(a) + f;
      const d = 1.712 + r * 0.726 * sin(a),
        h = 0.82 + 0.729 * r * cos(a + 0.43);
      const cx = 2.31 + d * sin(u),
        cz = 18.558 + h * cos(u) + r * sin(a) * 0.292;
      let giro = Math.atan2(d * cos(u), -h * sin(u));
      // El banco se abre a ambos lados de la sombra. La dirección se
      // toma al llegar el ave para no cambiar de lado en plena huida.
      const k = paso.t + 0.136 - 0.187 * f;
      const suave = T.MathUtils.smoothstep;
      const fuga = suave(k, 0, 0.489) * (1 - suave(k, 0.55, 2.351));
      let dx = 0,
        dz = 0;
      if (fuga > 0) {
        const fase = u - k * (0.767 + 0.026 * sin(a));
        const ang = Math.atan2(
          2.31 + d * sin(fase) - ENTRADA.x,
          18.558 + h * cos(fase) + r * sin(a) * 0.292 - ENTRADA.z,
        );
        const salto = fuga * (0.637 + 0.943 * r);
        dx = salto * sin(ang) * (1 - 0.746 * suave(cx, 3.737, 4.611));
        dz = salto * cos(ang);
        const impulso = suave(k, 0, 0.18) * (1 - suave(k, 0.266, 0.714));
        const rumbo = Math.atan2(d * cos(fase), -h * sin(fase));
        const viraje = Math.atan2(sin(ang - rumbo), cos(ang - rumbo));
        giro += (viraje - Math.atan2(sin(giro - rumbo), cos(giro - rumbo))) * impulso;
      }
      const cambio = 0.54 * sin(u + 0.74) + 0.212 * cos(3 * u + a);
      p.position.set(
        cx + dx,
        -1.21 - 0.437 * fuga - 0.352 * r * f + 0.128 * sin(a + 1.236 * u) + 0.044 * cos(u * 3.743),
        cz + dz,
      );
      p.rotation.set(0.062 * sin(u + a), giro, cambio, 'YXZ');
      p.scale.setScalar(v);
      p.updateMatrix();
      banco.setMatrixAt(i, p.matrix);
    }
    banco.instanceMatrix.needsUpdate = true;
    espuma.visible = !reducir;
    if (reducir) return;
    espuma.material.emissiveIntensity = 0.371 - 0.257 * noche;
    let i = 0;
    for (const [x, z] of frentes) {
      const angulo = 1.81 * t + 0.87 * z - 0.71 * cos(0.31 * x) + 1.57;
      for (let j = 0; j < 27; j++) {
        const a = j * 2.392;
        const f = (angulo / (2 * PI) + 0.085 * sin(a) + 7) % 1;
        const r = (0.042 + 0.193 * f) * sin(PI * f);
        p.position.set(
          x + 1.523 * cos(a) + 0.575 * f * sin(j),
          NIVEL_MAR + 0.472 * 4 * f * (1 - f) + 0.097 * sin(2 * a),
          z + 0.759 * sin(j) + 0.833 * (1 - f),
        );
        p.scale.set(r * 1.426, r * 0.543, r * 0.986);
        p.rotation.set(0.227, a, 0.194);
        p.updateMatrix();
        espuma.setMatrixAt(i++, p.matrix);
      }
    }
    espuma.instanceMatrix.needsUpdate = true;
  }
  return { actualizar, callar: eco.callar };
}
