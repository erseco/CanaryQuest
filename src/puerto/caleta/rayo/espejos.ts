import * as T from 'three';
import { GIRO, type RayoDeLaCaleta, type Celda, type Charco } from '../../../sistemas/RayoDeLaCaleta';
import { tallerDePiezas } from '../../piezas';
const { sin, cos, PI } = Math;
const eje = new T.Vector3(0, 1, 0);

export function espejos(raiz: T.Group, c: Charco) {
  const { pieza, bola, reunir } = tallerDePiezas();
  const disco = new T.CylinderGeometry(0.5, 0.5, 1, 16);
  const oro = '#ffbe49',
    cobre = '#9b4c29',
    hierro = '#1f3543';
  const sombra = (x: number, z: number, r: number) =>
    pieza('#765546', x + 0.047, 0.009, z - 0.024, r, 0.012, r * 0.83, disco);
  const pie = (x: number, z: number) => {
    sombra(x, z, 0.834);
    pieza(hierro, x, 0.067, z, 0.713, 0.129, 0.713, disco);
    pieza(oro, x, 0.143, z, 0.622, 0.058, 0.622, disco);
    pieza(cobre, x, 0.165, z, 0.481, 0.083, 0.481, disco);
    pieza('#346e76', x, 0.221, z, 0.281, 0.197, 0.281, disco);
  };
  c.espejos.forEach(p => pie(p.x, p.z));
  pieza('#544148', -1, -0.324, c.sol, 0.97, 0.817, 1.134, bola, 0.09, 0.19, 0.207);
  pie(-1, c.sol);
  pieza(cobre, -1, 0.362, c.sol, 0.227, 0.698, 0.217, disco);
  reunir(raiz, false);
  const sol = new T.Group();
  sol.position.set(-1, 0.625, c.sol);
  sol.rotation.x = -0.831;
  raiz.add(sol);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    pieza(i % 2 ? oro : '#ed7836', cos(a) * 0.384, sin(a) * 0.384, 0, 0.261, 0.117, 0.156, bola, 0, 0, a);
  }
  pieza('#da6c24', 0, 0, 0, 0.721, 0.721, 0.306, bola);
  reunir(sol, false);
  const foco = new T.Mesh(new T.IcosahedronGeometry(0.283, 1), new T.MeshBasicMaterial({ color: '#fff29c' }));
  foco.position.z = 0.044;
  sol.add(foco);
  const ronda = c.espejos.map(p => {
    const placa = new T.Group();
    placa.position.set(p.x, 0, p.z);
    // Por el canto se ve la diagonal al mirar el reflejo desde arriba.
    pieza(hierro, 0, 0.568, 0, 1.029, 0.686, 0.114);
    pieza('#427c9a', 0, 0.555, 0, 0.908, 0.531, 0.128);
    pieza('#81eeed', 0, 0.631, 0, 0.837, 0.368, 0.143);
    for (const s of [-1, 1]) {
      pieza(oro, 0.468 * s, 0.569, 0, 0.079, 0.706, 0.167);
      pieza(oro, 0, 0.565 + s * 0.308, 0, 1.044, 0.082, 0.175);
      pieza('#eefffc', s * 0.136, 0.619, 0, 0.083, 0.425, 0.153, undefined, 0, 0, -0.483);
      pieza('#ffdd73', s * 0.469, 0.934, 0, 0.159, 0.178, 0.134, bola);
    }
    reunir(placa, false);
    const filo = new T.Mesh(new T.BoxGeometry(0.827, 0.062, 0.141), new T.MeshBasicMaterial({ color: '#b8fffd' }));
    filo.position.y = 0.932;
    placa.add(filo);
    raiz.add(placa);
    return { placa, filo };
  });
  const anillo = new T.Mesh(
    new T.TorusGeometry(0.511, 0.033, 6, 36),
    new T.MeshBasicMaterial({ color: '#ffffb2' }),
  );
  anillo.rotation.x = -PI / 2;
  raiz.add(anillo);
  const halo = new T.InstancedMesh(
    new T.CylinderGeometry(0.088, 0.088, 1, 6),
    new T.MeshBasicMaterial({ color: '#ff9b23', transparent: true, opacity: 0.598, depthWrite: false }),
    40,
  );
  const rayo = new T.InstancedMesh(
    new T.CylinderGeometry(0.033, 0.033, 1, 6),
    new T.MeshBasicMaterial({ color: '#fff790' }),
    40,
  );
  const guia = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.083, 0),
    new T.MeshBasicMaterial({ color: '#fffdcd' }),
    91,
  );
  const brillo = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.094, 0),
    new T.MeshBasicMaterial({ color: '#fffde5' }),
    68,
  );
  raiz.add(halo, rayo, brillo, guia);
  for (const o of [halo, rayo, brillo, guia]) {
    o.frustumCulled = false;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  const fin = new T.Mesh(new T.IcosahedronGeometry(0.14, 1), new T.MeshBasicMaterial({ color: '#fffab4' }));
  raiz.add(fin);
  const a = new T.Vector3(),
    b = new T.Vector3(),
    d = new T.Vector3(),
    m = new T.Object3D();
  const poner = (v: T.Vector3, p: Celda, llega: boolean) => v.set(p.x, llega ? 0.752 : 0.535, llega ? -0.887 : p.z);
  function pintar(j: RayoDeLaCaleta, t: number, enfoque: number) {
    const luz = j.luz,
      estado = j.estado;
    const target = j.guia ? j.luz.falta : j.cercano;
    const idx = j.girando >= 0 ? j.girando : target;
    anillo.visible = j.jugando && idx >= 0 && !j.resuelto;
    sol.rotation.z = t * 0.417;
    for (const [i, { placa, filo }] of ronda.entries()) {
      const s = estado & (1 << i) ? 1 : -1;
      const u = j.girando === i && !j.reducido ? T.MathUtils.smoothstep(GIRO - j.giro, 0, GIRO) : 0;
      placa.rotation.y = s * (0.25 - 0.5 * u) * PI;
      if (i === idx) anillo.position.set(placa.position.x, 0.049 + 0.021 * sin(t * 5), placa.position.z);
      const k = luz.espejos.indexOf(i);
      filo.material.color.set(k >= 0 && luz.rebotes[k] <= j.pulso ? '#fff690' : '#a0fffc');
    }
    anillo.scale.setScalar(1 + sin(t * 5) * 0.069);
    let n = 0,
      v = 0,
      g = 0;
    const longitud = luz.puntos.length - 1,
      limite = j.reducido ? (j.sombra < 0 ? longitud : j.sombra) : j.pulso;
    fin.visible = limite > 0 && enfoque < 0.54;
    for (let i = 0; i < longitud && i < limite && enfoque < 0.54; i++) {
      poner(a, luz.puntos[i], false);
      poner(b, luz.puntos[i + 1], luz.llega && i === longitud - 1);
      const u = Math.min(1, limite - i);
      b.lerpVectors(a, b, u);
      d.subVectors(b, a);
      m.position.lerpVectors(a, b, 0.5);
      m.scale.set(1, d.length() + 0.017, 1);
      m.quaternion.setFromUnitVectors(eje, d.normalize());
      m.updateMatrix();
      halo.setMatrixAt(n, m.matrix);
      rayo.setMatrixAt(n++, m.matrix);
      fin.position.copy(b);
      if (i + 1 <= limite) {
        m.scale.setScalar(0.52 + 0.172 * sin(i + t * 7.5));
        m.position.lerpVectors(a, b, (t * 2.813) % 1);
        m.updateMatrix();
        brillo.setMatrixAt(v++, m.matrix);
      }
    }
    if (!j.reducido && enfoque < 0.42) {
      const chorro = (p: Celda, h: number, u: number, s: number) => {
        if (u <= 0 || u >= 1) return;
        for (let i = 0; i < 13; i++) {
          const a = i * 2.399,
            k = s * (0.347 + 0.51 * Math.sin(1.979 * i) ** 2);
          const r = 0.139 + u * k;
          m.position.set(p.x + r * cos(a), h + 4 * k * u * (1 - u), p.z + r * sin(a));
          m.scale.setScalar((0.54 + 0.273 * cos(i)) * sin(PI * u));
          m.updateMatrix();
          brillo.setMatrixAt(v++, m.matrix);
        }
      };
      chorro(j.ultimaLaja, 0.039, 1 - j.aterrizaje / 0.364, 0.719);
      chorro({ x: c.concha, z: -0.714 }, 0.749, (j.resonancia + j.enfoque) / 0.765, 1.116);
      if (j.giro) chorro(c.espejos[j.girando], 0.721, 1 - j.giro / GIRO, 0.517);
    }
    fin.material.color.set(j.sombra >= 0 ? '#ff8e47' : '#fffde6');
    if (j.jugando && !j.giro) {
      const camino = j.enMarcha
        ? j.siguientePiedra
          ? [j.siguientePiedra, ...j.ruta]
          : j.ruta
        : j.guia || j.apartado
          ? j.plan
          : [];
      m.quaternion.identity();
      let previo = j.viajero;
      for (const p of camino) {
        const salto = Math.abs(p.x - previo.x) + Math.abs(p.z - previo.z) > 1;
        for (let i = 1; i <= 3 && g < guia.instanceMatrix.count; i++) {
          const u = i / 3;
          m.position.set(
            previo.x + (p.x - previo.x) * u,
            0.08 + (salto ? 0.214 * sin(u * PI) : 0),
            previo.z + (p.z - previo.z) * u,
          );
          m.scale.setScalar(i === 3 ? 1.32 : 0.687);
          m.updateMatrix();
          guia.setMatrixAt(g++, m.matrix);
        }
        previo = p;
      }
    }
    halo.count = rayo.count = n;
    guia.count = g;
    brillo.count = v;
    for (const o of [halo, rayo, brillo, guia]) o.instanceMatrix.needsUpdate = true;
  }
  return pintar;
}
