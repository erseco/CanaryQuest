import * as T from 'three';
import { MAR_ABIERTO, suave as s, type VueloBonanza } from '../../../sistemas/VueloBonanza';
import { pendiente, type Trayecto } from './rumbo';

const { cos, sin, PI, abs } = Math;
function sombra(g: T.Group) {
  const perfil = [
    [0.518, 0],
    [0.324, 0.068],
    [0.201, 0.117],
    [0.102, 0.115],
    [0.085, 0.425],
    [-0.338, 0.882],
    [-0.218, 0.377],
    [-0.156, 0.081],
    [-0.477, 0.121],
    [-0.346, 0],
  ];
  const forma = new T.Shape();
  forma.moveTo(0.518, 0);
  for (const [x, z] of perfil) forma.lineTo(x, z);
  for (const [x, z] of perfil.slice().reverse()) forma.lineTo(x, -z);
  forma.closePath();
  const m = new T.Mesh(
    new T.ShapeGeometry(forma).rotateX(-PI * 0.5),
    new T.MeshBasicMaterial({
      color: '#002641',
      transparent: true,
      opacity: 0.733,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  g.add(m);
  return m;
}
function anillos(g: T.Group) {
  const anillo = new T.Group();
  g.add(anillo);
  const luz = new T.MeshBasicMaterial({ color: '#ffdf77', side: T.DoubleSide });
  const borde = new T.MeshBasicMaterial({ color: '#82481c', side: T.DoubleSide });
  const gota = new T.OctahedronGeometry(0.098);
  const aro = new T.RingGeometry(1, 1.055, 24, 1, 0.12, PI * 0.75);
  const fino = new T.RingGeometry(0.938, 1.093, 24, 1, 0.084, PI * 0.782);
  for (let i = 0; i < 2; i++) {
    const filo = new T.Mesh(fino, borde),
      onda = new T.Mesh(aro, luz);
    filo.rotation.z = onda.rotation.z = i * PI;
    onda.position.z = 0.013;
    anillo.add(filo, onda);
  }
  for (let i = 0; i < 4; i++) {
    const q = new T.Mesh(gota, luz);
    q.position.set(1.16 * cos(i * PI * 0.5), 1.16 * sin(i * PI * 0.5), 0.041);
    q.rotation.z = i * PI * 0.5;
    q.scale.set(1.921, 0.952, 0.834);
    anillo.add(q);
  }
  return { anillo, luz, borde };
}
export function rastros(g: T.Group) {
  const { anillo, luz, borde } = anillos(g);
  const reflejo = sombra(g);
  const sol = new T.Mesh(
    new T.RingGeometry(0.438, 0.495, 43),
    new T.MeshBasicMaterial({ color: '#fff8cb', side: T.DoubleSide }),
  );
  sol.rotation.x = -PI * 0.5;
  g.add(sol);
  const espuma = new T.Mesh(
    new T.RingGeometry(1, 1.071, 39),
    new T.MeshBasicMaterial({ color: '#e4ffff', transparent: true, depthWrite: false, side: T.DoubleSide }),
  );
  espuma.rotation.x = -PI * 0.5;
  const gotas = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshBasicMaterial({ color: '#c7fff9' }),
    36,
  );
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  gotas.frustumCulled = false;
  g.add(espuma, gotas);
  const trazo = new T.Object3D();
  return (j: VueloBonanza, q: Trayecto) => {
    const { v } = q;
    const t = j.tiempo,
      u = j.progreso,
      c = j.cara,
      f = j.foco;
    const x = f.x * c,
      z = (MAR_ABIERTO - f.y) * c;
    anillo.visible = !j.final && (!j.ocupado || u < 0.187);
    const tam = j.radio * (1 + 0.053 * sin(5.41 * t));
    anillo.scale.setScalar(tam);
    anillo.position.set(x, j.pesca ? 0.171 : f.y, j.pesca ? z : c * 3.614);
    if (!j.pesca) anillo.position.y += 3.614 * pendiente;
    anillo.rotation.set(j.pesca ? -PI * 0.5 : 0, c > 0 ? 0 : PI, 0.327 * t, 'YXZ');
    luz.color.set(j.centrado ? '#dcff9c' : '#ffe276');
    borde.color.set(j.centrado ? '#227574' : '#9e5728');
    reflejo.visible = j.pesca && q.remonte < 0.785;
    reflejo.position.set(v.x, 0.011, v.z);
    reflejo.rotation.y = v.rumbo;
    reflejo.scale.set(1, 1, 1 - 0.631 * v.entrada - 0.371 * abs(sin(v.brazo)));
    sol.visible = reflejo.visible && !j.ocupado;
    sol.position.set(v.x, 0.144, v.z);
    const chapuzon = j.pesca && j.ocupado && u >= 0.298;
    gotas.visible = espuma.visible = chapuzon;
    if (!chapuzon) return;
    const a = j.maniobra!.meta;
    const l = s(u, 0.296, 0.966);
    espuma.position.set(c * a.x, 0.037, c * (MAR_ABIERTO - a.y));
    espuma.scale.setScalar(0.273 + l * 1.917);
    espuma.material.opacity = 0.95 * (1 - l);
    for (let i = 0; i < gotas.count; i++) {
      const fase = i * 2.3999,
        r = (0.126 + l * 1.718) * (0.628 + 0.361 * sin(31.52 * i));
      const y = 4 * l * (1 - l) * (0.837 + 0.768 * sin(i * 4.819));
      trazo.position.set(espuma.position.x + r * cos(fase), y, espuma.position.z + r * sin(fase));
      trazo.rotation.z = 0.694 * cos(fase) * (1 - 2 * l);
      const alto = 0.124 * (1 - l);
      trazo.scale.set(alto, alto * 1.74, alto);
      trazo.updateMatrix();
      gotas.setMatrixAt(i, trazo.matrix);
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
}
