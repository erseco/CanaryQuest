import * as T from 'three';
import { CHOQUE, SALTO, VUELTA, type Guayota } from '../../../sistemas/Guayota';
import { dSol, type PuntoSol } from '../../../sistemas/Galerias';
import { persona } from '../../persona';
import { pasoViajero } from '../../marcha';
import { desmontarPiezas } from '../../piezas';
import { solDePinta } from '../disco/sol';
import { cuenta, sombra } from '../disco/chispas';
import { bestia } from './bestia';
import { roseton, halo } from './roseton';
const { PI, cos, sin, max, min, hypot, atan2 } = Math;
const { smoothstep } = T.MathUtils;
type Marco = { x: number; y: number; w: number; h: number };
const Z = 1.392,
  frente = 22 / hypot(22, 16),
  alto = 16 / hypot(22, 16);
const miel = '#ffbe30',
  limon = '#fff78c',
  nieve = '#fffce3',
  cielo = '#9bfffb';
function esfera() {
  const luz = new T.Mesh(new T.IcosahedronGeometry(0.272, 2), new T.MeshBasicMaterial({ color: limon }));
  const iris = new T.Mesh(new T.TorusGeometry(0.341, 0.051, 7, 32), new T.MeshBasicMaterial({ color: '#ff8425' }));
  iris.rotation.x = -0.932;
  luz.add(iris);
  const borde = new T.Mesh(new T.RingGeometry(0.424, 0.444, 46), new T.MeshBasicMaterial({ color: nieve }));
  iris.add(borde);
  const foco = new T.PointLight('#ff5f21', 1.734, 2.38);
  luz.add(foco);
  return { luz, foco, iris };
}
export function corazon(j: Guayota) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  escena.background = new T.Color('#29142c');
  camara.position.set(0, 22, Z + 16);
  camara.lookAt(0, 0, Z);
  const sol = new T.DirectionalLight('#ffdfaa', 2.605);
  sol.position.set(-4, 12, 8);
  const contra = new T.DirectionalLight('#ff673b', 1.961);
  contra.position.set(4, 3, -8);
  const ambiental = new T.HemisphereLight('#fcefff', '#da6749', 1.392);
  const m = roseton(),
    q = bestia(),
    b = esfera(),
    heroe = persona(j.pos.x, j.pos.z, false),
    pie = sombra(0.421);
  const { disco, filo } = solDePinta(),
    escudo = halo(0.688, 0.054, limon);
  const humo = cuenta(84, '#ff912a'),
    oro = cuenta(146, miel),
    ruta = cuenta(74, nieve);
  const luzDisco = new T.PointLight('#ffc446', 1.45, 2.36);
  const blanco = halo(0.17, 0.067, nieve);
  escena.add(
    sol,
    contra,
    ambiental,
    m.g,
    q.g,
    b.luz,
    heroe,
    pie,
    disco,
    escudo,
    humo.g,
    oro.g,
    ruta.g,
    luzDisco,
    blanco,
  );
  const mano = new T.Vector3(),
    punto = new T.Vector3();
  let k = 1,
    cx = 0,
    cy = 0,
    ancho = 0,
    altoPantalla = 0;
  let fase = 0,
    peso = 0,
    giro = PI;
  const anterior = { ...j.pos };
  function encuadrar(w: number, h: number, m: Marco) {
    const u = max(0.001, min(m.w / 11.74, m.h / 11.62));
    if (ancho === w && altoPantalla === h && k === u && cx === m.x && cy === m.y) return;
    k = u;
    cx = m.x;
    cy = m.y;
    ancho = w;
    altoPantalla = h;
    camara.left = -cx / k;
    camara.right = (w - cx) / k;
    camara.top = cy / k;
    camara.bottom = (cy - h) / k;
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  const pantalla = (p: PuntoSol, y: number) => ({ x: cx + k * p.x, y: cy + k * ((p.z - Z) * frente - y * alto) });
  function tocar(x: number, y: number) {
    const f = pantalla(j.meta, 0.169),
      jugador = pantalla(j.pos, 0.661);
    if (hypot(x - f.x, y - f.y) < max(k * 1.23, 22)) {
      if (j.dentro) j.accion();
      else j.ir(j.meta);
    } else if (hypot(x - jugador.x, y - jugador.y) < max(k * 0.794, 16)) j.accion();
    else if (j.dentro && y < pantalla({ x: 0, z: 0.5 }, 0).y) j.accion();
    else j.ir({ x: (x - cx) / k, z: Z + ((y - cy) / k + 0.052 * alto) / frente });
  }
  function mover(t: number, dt: number, quieto: boolean) {
    const pos = j.enElTablero(quieto);
    const dx = pos.x - anterior.x,
      dz = pos.z - anterior.z;
    const d = dSol(anterior, pos),
      paso = pasoViajero(fase, peso, d, dt);
    anterior.x = pos.x;
    anterior.z = pos.z;
    peso = paso.peso;
    fase = paso.fase;
    const rumbo = j.fin ? (d > 0.001 ? atan2(dx, dz) : PI) : atan2(j.rumbo.x, j.rumbo.z);
    const a = rumbo - giro;
    giro += atan2(sin(a), cos(a)) * (quieto || j.escudo ? 1 : 1 - Math.exp(-dt * 17.84));
    const u = quieto ? 0 : 1 - j.salto / SALTO;
    const salto = 4 * u * (1 - u),
      golpe = quieto ? 0 : sin(PI * smoothstep(j.dolor, 0.405, 0.779));
    const alzar = quieto ? Number(j.escudo > 0) : j.escudo ? smoothstep(j.ventana + 0.048 - j.escudo, 0, 0.146) : 0;
    heroe.rotation.set(0.132 * golpe, giro, 0.289 * golpe, 'YXZ');
    heroe.position.set(pos.x, 0.067 + salto * 0.661 + 0.278 * golpe, pos.z);
    pie.position.set(pos.x, 0.12, pos.z);
    pie.scale.x = 1 - salto * 0.311;
    pie.scale.z = pie.scale.x * 0.755;
    heroe.caminar(fase, 0.435 * peso * (1 - salto), 0, t);
    if (salto) heroe.saltarConDisco(u);
    heroe.soltarDisco(mano, 1, alzar);
    const rebote = j.estado === 'rebote';
    const distancia = rebote ? smoothstep(j.choque, CHOQUE, VUELTA) : 0;
    if (rebote) {
      disco.position.copy(punto).lerp(mano, distancia);
      disco.position.y += sin(PI * distancia) * 1.551;
      disco.rotation.set(0.342, t * 13.9, 0.131);
      disco.scale.setScalar(1.195 - distancia * 0.427);
    } else {
      disco.position.copy(mano);
      disco.position.lerp(punto.set(pos.x, 1.694, pos.z), alzar);
      disco.rotation.set(0.363 + alzar * 0.141, giro + t * alzar * 7.148, 0);
      disco.scale.setScalar(0.739 + 0.959 * alzar);
    }
    filo.material.color.set(rebote ? cielo : limon);
    escudo.visible = j.protegida;
    escudo.position.copy(disco.position);
    escudo.position.y += 0.043;
    luzDisco.position.copy(disco.position);
    luzDisco.position.y += 0.316;
    luzDisco.intensity = 1.229 + alzar * 2.661;
    blanco.visible = !!j.destino;
    if (j.destino) blanco.position.set(j.destino.x, 0.205, j.destino.z);
    if ((j.guia || j.estado === 'entrada') && !j.dentro && !j.fin) {
      const d = dSol(j.pos, j.meta);
      for (let i = 0.47 + ((t * 1.051) % 0.301); i < d - 0.871; i += 0.301) {
        ruta.poner(j.pos.x + ((j.meta.x - j.pos.x) * i) / d, 0.241, j.pos.z + ((j.meta.z - j.pos.z) * i) / d, 0.073);
      }
    }
  }

  function fuego(t: number, labio: T.Vector3, amanecer: number, quieto: boolean) {
    const brasa = j.brasa;
    const vuelve = j.estado === 'rebote';
    const salida = j.estado === 'ataque' ? smoothstep(j.compas, j.intervalo - 2.612, j.intervalo - 1.715) : 0;
    const u = vuelve ? max(0, 1 - j.choque / CHOQUE) : j.vuelo;
    const r = j.fin ? amanecer * 3.47 : vuelve ? 1 - smoothstep(j.choque, CHOQUE, CHOQUE + 0.195) : salida;
    b.luz.visible = r > 0;
    b.luz.scale.setScalar(max(0.001, r));
    b.luz.material.color.set(vuelve ? cielo : limon);
    b.iris.material.color.set(vuelve ? '#26ebff' : '#ffaf26');
    b.iris.rotation.z = t * 1.214;
    b.foco.intensity = 2.859 * r;
    punto.set(brasa.x, brasa.y, brasa.z).lerp(labio, 1 - smoothstep(u, 0, 0.371));
    if (j.fin) punto.set(0, 0.433 + 1.605 * amanecer, -1.03);
    b.luz.position.copy(punto);
    if (j.fin || r > 0.002) {
      const n = j.fin ? 16 : 9;
      for (let i = 0; i < n; i++) {
        const a = (i * PI * 2) / n + t * 0.891;
        const k = i % 2 ? 0.466 : 0.568;
        oro.poner(
          punto.x + cos(a) * r * k,
          punto.y + sin(a) * r * k * alto,
          punto.z - sin(a) * r * k * frente,
          0.051 * r,
        );
        if (j.fin)
          oro.poner(
            cos(a) * r * (k + 0.095),
            punto.y + sin(a) * r * (k + 0.095) * alto,
            punto.z - sin(a) * r * (k + 0.095) * frente,
            0.118 * r * (i % 2 ? 0.27 : 0.64),
          );
      }
    }
    const pulso = vuelve && !quieto ? smoothstep(j.choque, CHOQUE, CHOQUE + 0.515) : 0;
    if (pulso > 0)
      for (let i = 0; i < 34; i++) {
        const a = i * 2.3999,
          r = (1.847 + 0.893 * cos(i * 4.174)) * pulso;
        oro.poner(
          labio.x + r * cos(a),
          labio.y + 0.732 * sin(PI * pulso) + 0.385 * sin(a) * r,
          labio.z + sin(a) * r,
          0.117 * (1 - pulso),
        );
      }
    for (let i = 0; i < 64; i++) {
      const lado = i % 2 ? 1 : -1,
        u = (i * 0.34924 + t * 0.357) % 1;
      const x = lado * (1.416 + 4.57 * (0.5 + 0.5 * cos(i * 51.344)) + 0.286 * sin(u * 3.7 + i));
      const y = -0.231 + u * 2.116;
      const z = -2.51 + sin(i * 25.1282) * 2.534 + sin(i * 2.114);
      humo.poner(x, y, z, 0.064 * (1 - u * u));
    }
    humo.g.material.color.set(j.fin ? nieve : '#ff982d');
  }
  function presentar(dt: number, w: number, h: number, margen: Marco, quieto: boolean) {
    encuadrar(w, h, margen);
    const t = quieto ? 0 : j.t;
    const amanecer = j.fin ? (quieto ? 1 : smoothstep(j.fiesta, 0.053, 1)) : 0;
    const soltar = j.fin ? (quieto ? 1 : smoothstep(j.fiesta, 0, 0.766)) : 0;
    m.presentar(j, t, quieto, amanecer);
    const boca = q.animar(j, t, quieto, soltar);
    contra.intensity = 1.961 - amanecer * 0.958;
    sol.intensity = 2.605 + 0.643 * amanecer;
    fuego(t, boca, amanecer, quieto);
    mover(t, dt, quieto);
    for (const a of [humo, oro, ruta]) a.presentar();
  }
  return { escena, camara, presentar, pantalla, tocar, destruir: () => desmontarPiezas(escena) };
}
