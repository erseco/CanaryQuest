import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { VIDRIO, COTA, PARADAS } from '../sitios/timanfaya-plano';
import type { Rincon } from '../../data/pueblos';

const { PI, sin, cos } = Math;

/** El disco con la rosa de los vientos recibe el frasco solo al acercar
 * la cámara. No se deja ningún objeto en el mirador. */
export function mirador(o: Obras) {
  const { t } = o,
    { x, z } = VIDRIO,
    nombre = PARADAS[3].nombre;
  const {
    pieza,
    formas: { caja },
  } = t;
  const pie = new T.CylinderGeometry(0.423, 0.316, 0.399, 24);
  o.tocar(nombre, '#996136', x - 0.176, COTA + 0.892, z, 1, 1, 1, pie);
  pie.dispose();
  const base = COTA + 1.116;
  const laton = new T.CylinderGeometry(0.435, 0.444, 0.049, 24);
  o.tocar(nombre, '#e1ab52', x - 0.176, base - 0.027, z, 1, 1, 1, laton);
  laton.dispose();
  for (let i = 0; i < 16; i++) {
    const a = (PI * i) / 8,
      r = i % 4 ? 0.352 : 0.312;
    pieza(caja, '#5c3228', x - 0.176 + r * sin(a), base + 0.006, z + r * cos(a), 0.024, 0.016, i % 4 ? 0.078 : 0.144, 0, a);
  }
  const perfil = [
    [0.001, 0],
    [0.151, 0],
    [0.21, 0.036],
    [0.237, 0.158],
    [0.212, 0.302],
    [0.139, 0.381],
    [0.096, 0.415],
    [0.094, 0.521],
    [0.131, 0.543],
    [0.126, 0.598],
    [0.075, 0.598],
    [0.063, 0.526],
    [0.063, 0.391],
    [0.167, 0.289],
    [0.194, 0.153],
    [0.141, 0.053],
    [0.001, 0.053],
  ];
  const cristal = new T.Mesh(
    new T.LatheGeometry(
      perfil.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
    new T.MeshStandardMaterial({
      color: '#beeefe',
      roughness: 0.141,
      metalness: 0.163,
      transparent: true,
      opacity: 0.162,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  // Dos destellos curvados se apoyan en la panza del cristal.
  const brillo = new T.MeshBasicMaterial({ color: '#ffffed', transparent: true, opacity: 0.872, depthWrite: false });
  const luces = new T.Group();
  for (const [giro, inicio, largo, ancho] of [
    [0.984, 0.127, 0.188, 0.011],
    [1.046, 0.331, 0.029, 0.012],
    [2.229, 0.131, 0.11, 0.006],
  ]) {
    const puntos = Array.from({ length: 9 }, (_, i) => {
      const h = inicio + (largo * i) / 8;
      const j = perfil.findIndex(p => p[1] >= h);
      const [radio, altura] = perfil[j - 1];
      const r = radio + 0.004 + ((perfil[j][0] - radio) * (h - altura)) / (perfil[j][1] - altura);
      return new T.Vector3(r * sin(giro), h, r * cos(giro));
    });
    luces.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(puntos), 10, ancho, 5), brillo));
  }
  const grupo = new T.Group();
  grupo.position.set(x - 0.176, base + 0.008, z);
  const cera = new T.Mesh(new T.CylinderGeometry(0.091, 0.077, 0.139, 12), new T.MeshStandardMaterial({ color: '#af612c' }));
  cera.position.y = 0.609;
  const cuello = new T.Mesh(new T.TorusGeometry(0.129, 0.009, 6, 24), brillo);
  cuello.position.y = 0.563;
  cuello.rotation.x = PI * 0.5;
  luces.add(cuello);
  const cinta = new T.Mesh(new T.TorusGeometry(0.11, 0.024, 7, 24), new T.MeshStandardMaterial({ color: '#eb9a36' }));
  cinta.rotation.x = PI * 0.5;
  cinta.position.y = 0.48;
  const esfera = new T.Mesh(
    new T.IcosahedronGeometry(0.176, 2),
    new T.MeshStandardMaterial({ color: '#307f94', emissive: '#27dffc', emissiveIntensity: 0.672 }),
  );
  esfera.position.y = 0.186;
  const luz = new T.MeshBasicMaterial({ color: '#fff896' });
  const reflejos = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), luz, 18);
  reflejos.frustumCulled = false;
  const alma = new T.Mesh(new T.OctahedronGeometry(0.051), luz);
  alma.position.set(0.162, 0.206, 0);
  alma.scale.set(0.756, 1.161, 0.746);
  grupo.add(luces, cristal, cera, cinta, esfera, reflejos, alma);
  t.escena.add(grupo);
  const a = new T.Color('#1ed7f7'),
    b = new T.Color('#ff3d0c'),
    c = new T.Color('#077f98'),
    d = new T.Color('#b51e0b');
  const matriz = new T.Matrix4();
  let tiempo = 0;
  grupo.visible = false;
  return (dt: number, s: number, reducir: boolean, detalle: Rincon['detalle'], segunda: boolean) => {
    grupo.visible = !!detalle?.reflejo;
    if (!grupo.visible) {
      tiempo = 0;
      return;
    }
    const entrega = detalle?.reflejo === 'entrega';
    tiempo = entrega ? (segunda ? tiempo + dt : 0) : 2;
    const f = reducir ? Number(!entrega || segunda) : T.MathUtils.smoothstep(tiempo, 0.09, 0.914);
    esfera.material.emissive.copy(a).lerp(b, f);
    esfera.material.color.copy(c).lerp(d, f);
    esfera.material.emissiveIntensity = 0.872 + 0.134 * sin(s * 4.74) + sin(PI * f) * 1.57;
    esfera.scale.y = 0.873 + 0.06 * sin(s * 3.1);
    alma.rotation.x = 0.635 + s;
    alma.position.z = -0.013 + 0.038 * cos(2.17 * s);
    grupo.rotation.y = -0.088 + 0.301 * f;
    grupo.position.y = base + 0.008 + sin(PI * f) * 0.183;
    for (let i = 0; i < 18; i++) {
      const t = (s * 0.381 + i * 0.3487) % 1;
      const giro = i * 43.61 + s * (0.774 + i * 0.06),
        m = 0.002 + 0.01 * sin(t * PI);
      const r = 0.33 + 0.24 * t + sin(f * PI) * 0.16;
      reflejos.setMatrixAt(i, matriz.makeScale(m, m * 1.713, m).setPosition(sin(giro) * r, 0.051 + 0.711 * t, r * cos(giro)));
    }
    reflejos.instanceMatrix.needsUpdate = true;
  };
}
