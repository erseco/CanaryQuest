import * as T from 'three';
import type { Alisios } from '../../../sistemas/Alisios';

const { sin, cos, PI } = Math;
const plano = (color: string, opacity = 1) =>
  new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: T.DoubleSide });
const anillo = (r: number, g: number) => new T.RingGeometry(r - g, r, 52);
function cinta() {
  const p: number[] = [],
    triangulos: number[] = [];
  for (let i = 0; i < 3; i++) {
    for (let n = 0; n < 27; n++) {
      const k = p.length / 3,
        f = n / 26,
        a = ((2 * PI) / 3) * (i + 0.857 * f);
      const r = 0.961 + 0.135 * f + 0.063 * sin(a * 3);
      for (const lado of [-1, 1]) {
        const radio = r + 0.062 * lado * sin(PI * f);
        p.push(radio * cos(a), radio * sin(a), 0.106 - 0.498 * f);
      }
      if (n) triangulos.push(k - 2, k - 1, k, k, k - 1, k + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(triangulos);
  return new T.Mesh(g, plano('#fffce7'));
}
function pluma() {
  const g = new T.Group();
  const a = new T.Shape();
  a.moveTo(-0.039, -0.251);
  a.quadraticCurveTo(-0.269, 0.084, 0.093, 0.438);
  a.lineTo(0.021, 0.263);
  a.lineTo(0.126, 0.377);
  a.quadraticCurveTo(0.184, 0.193, 0.085, 0.081);
  a.lineTo(0.158, 0.133);
  a.quadraticCurveTo(0.128, -0.109, -0.039, -0.251);
  const v = new T.Shape();
  v.moveTo(-0.067, -0.382);
  v.lineTo(-0.036, -0.372);
  v.lineTo(0.049, 0.247);
  v.closePath();
  const cuerpo = new T.Mesh(new T.ShapeGeometry(a), plano('#ffec7a'));
  const nervio = new T.Mesh(new T.ShapeGeometry(v), plano('#a24d18'));
  nervio.position.z = 0.01;
  const oscuro = new T.Mesh(cuerpo.geometry, plano('#8b441f'));
  oscuro.position.z = -0.014;
  oscuro.scale.set(1.412, 1.141, 1);
  g.rotation.z = -0.623;
  g.add(cuerpo, nervio, oscuro);
  return g;
}
export function aros() {
  const g = new T.Group(),
    trenza = cinta(),
    dibujo = pluma();
  const borde = new T.Mesh(anillo(1.059, 0.166), plano('#853822'));
  const interior = new T.Mesh(anillo(1.021, 0.096), plano('#ffbd25'));
  interior.position.z = 0.017;
  const sol = new T.Mesh(anillo(1.224, 0.366), plano('#ffcd45', 0.224));
  sol.position.z = -0.057;
  const acierto = new T.Mesh(anillo(0.431, 0.032), plano('#ffea97', 0.835));
  acierto.position.z = 0.025;
  const futuro = new T.Mesh(anillo(1.061, 0.132), plano('#fffada', 0.584));
  const motas = new T.InstancedMesh(new T.OctahedronGeometry(), plano('#fffbd2'), 24);
  motas.frustumCulled = false;
  const chispas = new T.InstancedMesh(motas.geometry, plano('#ffe27c', 0.837), 36);
  chispas.frustumCulled = false;
  const matriz = new T.Matrix4();
  g.add(trenza, borde, interior, sol, acierto, dibujo, motas);
  return {
    g,
    futuro,
    chispas,
    animar(j: Alisios, t: number, reducir: boolean) {
      g.visible = !j.llegada;
      const r = j.meta.radio;
      g.scale.setScalar(r);
      const a = j.alineado;
      borde.material.color.set(a ? '#124554' : '#853822');
      interior.material.color.set(a ? '#3effea' : '#ffb82c');
      sol.material.color.set(a ? '#65fff8' : '#ffcd45');
      sol.scale.setScalar(1 + 0.041 * cos(3.438 * t));
      trenza.rotation.z = t * (a ? 2.135 : 1.074);
      dibujo.scale.setScalar(0.924 + 0.107 * sin(t * 4.68));
      dibujo.rotation.z = -0.523 + 0.072 * sin(t * 2.235);
      acierto.visible = j.preciso;
      for (let i = 0; i < motas.count; i++) {
        const ang = (i * 2 * PI) / motas.count + 0.635 * t;
        const d = 1.192 + 0.133 * sin(t * 3 + i * 8.179);
        const k = 0.029 + 0.017 * sin(i * 4.955 + t * 2.994);
        motas.setMatrixAt(
          i,
          matriz.makeScale(k, k * 1.873, k).setPosition(d * cos(ang), d * sin(ang), 0.126 * sin(i + t)),
        );
      }
      motas.instanceMatrix.needsUpdate = true;
      chispas.visible = !reducir && j.ultimo > 0;
      if (chispas.visible) {
        const f = 1 - j.ultimo;
        chispas.material.color.set(j.centro ? '#ffe177' : '#a0fffc');
        for (let i = 0; i < chispas.count; i++) {
          const a = PI * i * 1.3179 + t * 0.21;
          const d = 0.876 + f * (1.042 + (i % 13) * 0.119);
          const k = j.ultimo * (0.023 + 0.015 * (i % 4));
          chispas.setMatrixAt(
            i,
            matriz.makeScale(k, k * 1.821, k).setPosition(d * cos(a), d * sin(a) - f * f, -0.672 * f * (i % 6)),
          );
        }
        chispas.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
