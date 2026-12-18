import * as T from 'three';
import { type Camion, CESTOS, META, PISTA } from '../../sistemas/Camion';
import { desmontarPiezas, tallerDePiezas } from '../piezas';
import { camionDeLata, cesta, HUECOS } from './lata';
import { altura, angulo, carretera, CARRIL, centro, colocar, cuesta } from './pista';
import { paisaje } from './valle';

const { sin, cos, PI, atan2, max, min } = Math;
const { lerp, smoothstep } = T.MathUtils;
type Ventana = { x: number; y: number; w: number; h: number };

function indicaciones() {
  const marca = new T.Group(), punta = new T.Group(), bocina = new T.Group();
  const oro = new T.MeshBasicMaterial({ color: '#fff183', side: T.DoubleSide });
  const verde = new T.MeshBasicMaterial({ color: '#096164', side: T.DoubleSide });
  const aro = new T.Mesh(new T.RingGeometry(0.675, 0.776, 28), verde);
  const dentro = new T.Mesh(new T.RingGeometry(0.562, 0.68, 28), oro);
  aro.rotation.x = dentro.rotation.x = -PI / 2;
  marca.add(aro, dentro);
  for (const [i, tono] of [verde, oro].entries()) {
    const m = new T.Mesh(new T.ConeGeometry(i ? 0.284 : 0.387, i ? 0.361 : 0.547, 4), tono);
    m.rotation.x = PI;
    m.position.set(0, i ? 0.065 : 0, i * 0.232);
    punta.add(m);
  }
  for (let j = 0; j < 3; j++) {
    const m = new T.Mesh(new T.BoxGeometry(0.115, 0.417, 0.114), oro);
    m.rotation.z = (1 - j) * 0.753;
    m.position.set((j - 1) * 0.379, j === 1 ? 0.187 : 0, 0);
    bocina.add(m);
  }
  return { marca, punta, bocina };
}

function piedras(grupo: T.Group) {
  const { pieza, reunir, bola } = tallerDePiezas();
  for (const p of PISTA) if (p.tipo === 'piedra') {
    for (let j = 0; j < 5; j++) {
      const o = colocar(p.s + sin(j * 2.4) * 0.437, -p.lado * (CARRIL + 0.383 * cos(j * 2.4)), 0.101);
      const r = j ? 0.657 : 1.269;
      pieza(['#574555', '#77615b', '#4b4051'][j % 3], o.x, o.y, o.z, r, r * 1.22, r, bola, 0.39, j, 0.163);
    }
    const a = colocar(p.s, -p.lado * 1.739, 0.573);
    pieza('#713422', a.x, a.y, a.z, 0.084, 1.102, 0.081);
    pieza('#f75b36', a.x, a.y + 0.501, a.z, 0.508, 0.508, 0.086, undefined, 0, angulo(p.s), PI / 4);
    pieza('#fff5b4', a.x, a.y + 0.503, a.z, 0.273, 0.273, 0.151, undefined, 0, angulo(p.s), PI / 4);
  }
  reunir(grupo);
}

export function escenaCamion() {
  const escena = new T.Scene();
  const camara = new T.PerspectiveCamera(37, 1, 0.1, 64);
  escena.background = new T.Color('#51a6ba');
  escena.fog = new T.Fog('#f8dfaf', 24, 53);
  const sol = new T.DirectionalLight('#fff0d9', 2.88);
  sol.castShadow = true;
  sol.shadow.autoUpdate = false;
  sol.shadow.mapSize.set(768, 768);
  Object.assign(sol.shadow.camera, { left: -9.5, right: 9.5, top: 9.5, bottom: -9.5, far: 46 });
  sol.shadow.normalBias = 0.015;
  sol.shadow.radius = 1.41;
  const contra = new T.DirectionalLight('#ffe9bc', 0.91);
  contra.position.set(3.76, 5.18, -6.33);
  escena.add(sol, sol.target, contra, new T.HemisphereLight('#fff8e6', '#a8bedf', 1.947));
  let semilla = 1949;
  const azar = () => (semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0) / 4294967296;
  const campo = new T.Group();
  escena.add(campo);
  carretera(campo, azar);
  piedras(campo);
  const ambiente = paisaje(campo, azar);

  const { carro, chasis, ruedas } = camionDeLata();
  const amigo = camionDeLata(true);
  const bultos = CESTOS.map((_, i) => cesta(i));
  const { marca, punta, bocina } = indicaciones();
  const respuesta = bocina.clone();
  escena.add(carro, amigo.carro, marca, punta, bocina, respuesta, ...bultos);
  punta.name = 'Indicador';
  carro.name = 'Camión de lata';
  amigo.carro.name = 'Compañero';
  const polvo = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 0),
    new T.MeshStandardMaterial({ color: '#ffd9a1', transparent: true, opacity: 0.597, depthWrite: false }), 12);
  polvo.frustumCulled = false;
  escena.add(polvo);
  const humo = new T.Object3D();
  const posicion = new T.Vector3(), mirar = new T.Vector3(), destino = new T.Vector3();
  const cruces = PISTA.filter(p => p.tipo === 'cruce');
  let tiempo = 0, anterior = -1, estante = 0, ultimoGiro = 0;

  function pintar(j: Camion, dt: number, w: number, h: number, zona: Ventana) {
    const { s, lateral, velocidad, tranquilo, paso } = j;
    const fin = j.estado === 'fin';
    tiempo += tranquilo ? 0 : dt;
    const t = tranquilo ? 0 : tiempo;
    const terreno = colocar(s, CARRIL * lateral, 0.027);
    carro.position.copy(terreno);
    const volante = Math.atan(j.giro * 0.056);
    carro.rotation.set(cuesta(s), angulo(s) - volante * 0.43, 0, 'YXZ');
    chasis.rotation.z = tranquilo ? 0 : volante * 0.152 + velocidad * 0.003 * sin(s * 2.45);
    chasis.position.y = tranquilo ? 0 : velocidad * 0.0037 * sin(s * 7.571);
    ruedas.forEach((rueda, i) => {
      rueda.rotation.y = i < 2 ? -volante : 0;
      rueda.rotation.x = -s / 0.293;
    });
    humo.position.copy(terreno);
    carro.updateMatrixWorld(true);
    bultos.forEach((b, i) => {
      const p = CESTOS[i];
      const f = i >= j.carga ? 0 : i === j.carga - 1 && !tranquilo ? j.elevacion : 1;
      const escala = lerp(1.34, 0.743, f);
      const [x, z] = HUECOS[i];
      b.position.copy(colocar(p.s, p.lado * CARRIL, 0.095));
      if (f > 0) {
        destino.set(x, 0.535, z).applyMatrix4(chasis.matrixWorld);
        b.position.lerp(destino, smoothstep(f, 0, 1));
        b.position.y += 1.48 * sin(f * PI);
      }
      b.rotation.set(f * cuesta(s), lerp(angulo(p.s), carro.rotation.y, f), chasis.rotation.z * f, 'YXZ');
      b.scale.setScalar(escala);
      b.visible = f > 0 || p.s - s < 26;
    });

    const cruce = cruces.find(p => p.s - s >= -6 && p.s - s <= 22);
    amigo.carro.visible = !!cruce;
    respuesta.visible = false;
    if (cruce) {
      const v = cruce.s < s ? 1 : paso === cruce ? j.cedido : 0;
      const apartar = smoothstep(v, 0, 1);
      const lado = 3.175 * apartar;
      const avance = cruce.s + min(2.61, max(0, cruce.s - s - 5) * 0.29) - 0.223 * apartar;
      amigo.carro.position.copy(colocar(avance, lado, 0.044));
      amigo.carro.rotation.set(-cuesta(avance), angulo(avance) + PI + 0.914 * sin(v * PI), 0, 'YXZ');
      for (const rueda of amigo.ruedas) rueda.rotation.x = (avance - lado) / 0.293;
      respuesta.visible = v > 0 && v < 1;
      respuesta.position.copy(amigo.carro.position);
      respuesta.position.y += 1.77;
    }
    bocina.visible = j.silbido > 0;
    bocina.position.copy(terreno);
    bocina.position.y += 1.684 + (tranquilo ? 0 : 0.245 * sin(j.silbido * 19));
    const indicar = !fin && (paso.tipo !== 'cruce' || (!j.apartando && j.cedido === 0));
    marca.visible = indicar && paso.tipo !== 'cruce';
    punta.visible = indicar;
    marca.position.copy(colocar(paso.s, CARRIL * paso.lado, 0.062));
    marca.rotation.set(cuesta(paso.s), angulo(paso.s), 0, 'YXZ');
    punta.position.copy(paso.tipo === 'cruce' ? amigo.carro.position : marca.position);
    punta.position.y += (paso.tipo === 'cruce' ? 1.965 : paso.tipo === 'cesto' ? 1.544 : 0.609) + 0.096 * sin(t * 4.7);
    polvo.visible = !tranquilo && velocidad > 0.47;
    if (polvo.visible) {
      for (let i = 0; i < polvo.count; i++) {
        const f = (i / polvo.count + t * 1.44) % 1;
        humo.position.copy(colocar(s - 0.91 - 1.76 * f, lateral * CARRIL + (i % 2 ? 1 : -1) * (0.636 + 0.16 * f), 0.144 + 0.451 * f));
        humo.scale.setScalar(0.432 * sin(PI * f) * velocidad / 3.78);
        humo.rotation.set(i, t, i);
        humo.updateMatrix();
        polvo.setMatrixAt(i, humo.matrix);
      }
      polvo.instanceMatrix.needsUpdate = true;
    }
    ambiente(s, t);

    // La cámara apunta a la cuerda de la próxima curva. Los dos carriles
    // quedan dentro del hueco entre el rótulo y los botones también en vertical.
    const lejos = min(6.6, META + 1.3 - s);
    const giro = atan2(centro(s) - centro(s + lejos), lejos);
    const final = smoothstep(s, META - 5.6, META);
    const avanzar = lerp(3.16, 1.12, final);
    mirar.set(centro(s) - sin(giro) * avanzar, altura(s) + 0.351, -s - cos(giro) * avanzar);
    const alto = max(8.46 * h / zona.w, lerp(10.55, 7.386, final) * h / zona.h);
    const ang = lerp(giro * 0.84, -0.143, final), inclinacion = lerp(0.787, 0.539, final);
    const radio = 17.18;
    posicion.set(sin(ang) * cos(inclinacion), sin(inclinacion), cos(ang) * cos(inclinacion));
    camara.position.copy(mirar).addScaledVector(posicion, radio);
    camara.fov = 2 * Math.atan(0.5 * alto / radio) * 180 / PI;
    camara.setViewOffset(w, h, w / 2 - zona.x, h / 2 - zona.y - zona.h * 0.05 * (1 - final), w, h);
    camara.lookAt(mirar);
    camara.updateMatrixWorld();
    punta.quaternion.copy(camara.quaternion);
    if (anterior !== s || estante !== j.carga + j.elevacion + j.cedido || ultimoGiro !== lateral) {
      sol.position.copy(mirar).add(new T.Vector3(-7.8, 12.82, 5.46));
      sol.target.position.copy(mirar);
      sol.shadow.needsUpdate = true;
      anterior = s;
      estante = j.carga + j.elevacion + j.cedido;
      ultimoGiro = lateral;
    }
  }

  return {
    escena, camara, pintar,
    tocar(j: Camion, x: number, y: number, w: number, h: number) {
      const foco = j.paso.tipo === 'cruce' ? amigo.carro.position : marca.position;
      const px = posicion.copy(foco).project(camara);
      if (Math.hypot((px.x + 1) * w / 2 - x, (1 - px.y) * h / 2 - y) <= max(32, min(w, h) * 0.128))
        return j.paso.lado;
      return x < (posicion.copy(mirar).project(camara).x + 1) * w / 2 ? -1 : 1;
    },
    destruir() {
      sol.shadow.dispose();
      contra.shadow.dispose();
      desmontarPiezas(escena);
    },
  };
}
