import * as T from 'three';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import {
  PISOS,
  EJES,
  BOMBAS,
  GIRO,
  ZANJA,
  TAJOS,
  entreTajos,
  distancia,
  type Planta,
} from '../../../sistemas/PasosDeSal';
const { PI, cos, sin, ceil } = Math;
/** Los dos aros se cierran cuando se puede actuar y la estela solo
 * aparece en los saltos posibles o en los paseos del modo por pasos. */
export function senales(g: T.Group) {
  const borde = new T.MeshBasicMaterial({ color: '#482230', side: T.DoubleSide });
  const luz = new T.MeshBasicMaterial({ color: '#fff5ac', side: T.DoubleSide });
  const rastro = new T.InstancedMesh(new T.IcosahedronGeometry(0.5), luz, 64);
  rastro.instanceMatrix.setUsage(T.DynamicDrawUsage);
  rastro.frustumCulled = false;
  rastro.name = 'Estela de sal';
  g.add(rastro);
  const marca = new T.Group();
  g.add(marca);
  const circulo = new T.Mesh(new T.RingGeometry(0.906, 1, 42), luz);
  const sombra = new T.Mesh(new T.RingGeometry(0.868, 1.04, 42), borde);
  const flecha = new T.Group();
  marca.add(sombra, circulo, flecha);
  sombra.rotation.x = circulo.rotation.x = -PI / 2;
  circulo.position.y = 0.008;
  const punta = new T.Mesh(new T.ConeGeometry(0.288, 0.369, 5), luz);
  const perfil = new T.Mesh(new T.ConeGeometry(0.351, 0.443, 5), borde);
  punta.rotation.z = perfil.rotation.z = PI;
  punta.scale.z = perfil.scale.z = 0.266;
  perfil.position.z = -0.048;
  punta.position.z = 0.038;
  punta.position.y = 0.023;
  flecha.add(perfil, punta);
  const aro = new T.Mesh(new T.TorusGeometry(0.179, 0.034, 5, 16), luz);
  aro.position.y = 0.385;
  flecha.add(aro);
  const m = new T.Matrix4();
  function unir(a: Planta, b: Planta, y: number, h: number, t: number, vuelo = false) {
    const n = ceil(distancia(a, b) * 3.164);
    for (let i = 1; i < n && rastro.count < 64; i++) {
      const u = i / n,
        r = 0.142 + 0.039 * sin(i - t * 5.769);
      m.makeScale(r, r, r).setPosition(
        a.x + (b.x - a.x) * u,
        y + (h - y) * u + (vuelo ? 0.747 * sin(PI * u) : 0.114),
        a.z + (b.z - a.z) * u,
      );
      rastro.setMatrixAt(rastro.count++, m);
    }
  }
  return (j: AguaQueSube, t: number) => {
    marca.visible = false;
    rastro.count = 0;
    if (j.final || j.fase !== 'libre') return;
    const paso = j.sugerencia;
    function senal(x: number, y: number, z: number, r: number, listo = true, indicador = true) {
      marca.visible = true;
      marca.position.set(x, y + 0.044, z);
      flecha.visible = indicador && listo && !j.anda;
      flecha.rotation.x = -0.617;
      flecha.position.set(0, 0.633 + 0.089 * cos(t * 5.137), -r * 0.831);
      sombra.visible = listo;
      luz.color.set(listo ? '#fff79a' : '#d0eff7');
      const d = r * (1.025 + 0.047 * sin(t * 4.881));
      sombra.scale.setScalar(d);
      circulo.scale.setScalar(d);
      circulo.geometry.setDrawRange(0, listo ? 252 : 168);
    }
    if (j.cruce < 2) {
      const b = BOMBAS[j.cruce];
      if (paso.tipo === 'andar') {
        senal(b.x, b.y, b.z, 0.504, true, false);
        unir(j, b, b.y, b.y, t);
      } else if (paso.tipo === 'impulsar') {
        senal(b.x - 1.378, b.y + 0.648, b.z - 1.108, 0.566, j.aTiempo, false);
      } else if (paso.tipo === 'saltar') {
        const h = j.plataforma(j.indice + 1);
        const listo = j.conectado && !j.viaje;
        senal(h.x, h.y, h.z, j.indice % 3 === 2 ? 0.583 : 0.819, listo);
        if (listo) unir(j, h, j.y, h.y, t, true);
      }
    } else {
      const y = PISOS[2],
        q = TAJOS[j.cuece];
      if (paso.tipo === 'soplar') senal(q.x, y - 0.084, q.z, 0.842, false, false);
      if (paso.tipo === 'barrer') senal(q.x, y - 0.074, q.z, 0.911);
      if (paso.tipo === 'girar') senal(EJES[paso.k] + GIRO, y + 0.488, -ZANJA, 0.553);
      if (paso.tipo === 'andar') {
        if (paso.hasta.z === 0) senal(paso.hasta.x + GIRO, y + 0.488, -ZANJA, 0.553);
        else senal(q.x, y - 0.074, q.z, 0.911);
        if (j.guia) {
          let a: Planta = j;
          for (const b of entreTajos(j, paso.hasta)) {
            unir(a, b, y, y, t);
            a = b;
          }
        }
      }
    }
    if (rastro.count) rastro.instanceMatrix.needsUpdate = true;
  };
}
