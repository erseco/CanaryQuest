import * as T from 'three';
import type { ElBajon } from '../../sistemas/ElBajon';
import { distancia, rumbo } from '../../sistemas/Crestas';
import { grupo } from '../pena/madera';
import { tallerDePiezas } from '../piezas';
const { cos, sin, PI, min, max } = Math;
const luna = '#fbffdb',
  turquesa = '#2aeddf',
  sombra = '#062940',
  miel = '#ffbe24';
function rueda(g: T.Group, puerto: boolean) {
  const { pieza: p, reunir } = tallerDePiezas();
  const aro = grupo(g);
  const anillo = new T.TorusGeometry(0.637, 0.068, 7, 40),
    varilla = new T.CylinderGeometry(0.5, 0.5, 1, 7);
  const flecha = new T.ConeGeometry(0.5, 1, 5);
  if (puerto) {
    p(miel, 0, 0, 0, 1, 1, 1, anillo);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI;
      p(i % 2 ? luna : '#ff671b', 0.638 * cos(a), 0.638 * sin(a), 0.002, 0.156, 0.246, 0.156, varilla, 0, 0, a);
    }
    for (let l = 0; l < 3; l++) {
      const a = (l * 2 * PI) / 3 + PI / 2;
      p(sombra, 0.46 * cos(a), 0.46 * sin(a), 0.032, 0.344, 0.341, 0.178, flecha, 0, 0, a + PI / 2);
      p(luna, 0.46 * cos(a), 0.46 * sin(a), 0.114, 0.213, 0.231, 0.148, flecha, 0, 0, a + PI / 2);
    }
  } else {
    for (let k = 0; k < 3; k++) {
      const subida = new T.TorusGeometry(0.55, 0.0555, 6, 16, 1.457);
      p(turquesa, 0, 0, 0, 1, 1, 1, subida, 0, 0, (k * 2 * PI) / 3);
      const a = (k * 2 * PI) / 3 + 1.484;
      p(luna, 0.55 * cos(a), 0.55 * sin(a), 0.036, 0.233, 0.251, 0.275, flecha, 0, 0, a);
      subida.dispose();
    }
    const eje = new T.OctahedronGeometry(0.237);
    p(miel, 0, 0, 0, 0.852, 1.4, 0.873, eje);
    p(luna, 0, 0.068, 0.168, 0.34, 0.482, 0.191, eje);
    eje.dispose();
  }
  reunir(aro, false);
  anillo.dispose();
  varilla.dispose();
  flecha.dispose();
  return aro;
}
function visor(g: T.Group) {
  const soporte = grupo(g);
  const luz = new T.MeshBasicMaterial({ color: luna, side: T.DoubleSide });
  const borde = new T.MeshBasicMaterial({ color: sombra, side: T.DoubleSide });
  const cierre = new T.Mesh(new T.RingGeometry(0.414, 0.476, 53), luz);
  const arco = new T.RingGeometry(0.401, 0.494, 9, 1, 0, PI * 0.285);
  const perfil = new T.RingGeometry(0.367, 0.529, 9, 1, -0.055, PI * 0.322);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.339;
    const esquina = new T.Mesh(arco, luz),
      sombra = new T.Mesh(perfil, borde);
    esquina.rotation.z = sombra.rotation.z = a;
    sombra.position.z = -0.026;
    soporte.add(esquina, sombra);
  }
  soporte.add(cierre);
  return (j: ElBajon, t: number) => {
    soporte.visible = j.amarrado && !j.hallazgo;
    if (!soporte.visible) return;
    const q = j.objetivo;
    soporte.position.set(q.x, q.y + 0.12, 2.426);
    cierre.visible = j.centrado;
    luz.color.set(j.ocupado ? turquesa : j.centrado ? '#97ffc8' : '#fff79d');
    soporte.scale.setScalar(j.centrado ? 0.818 : 1.034 + 0.058 * sin(t * 4.348));
  };
}
function mirar(g: T.Group) {
  const rayo = new T.Mesh(
    new T.PlaneGeometry(1, 1, 6, 3).translate(0.5, 0, 0),
    new T.ShaderMaterial({
      depthWrite: false,
      blending: T.AdditiveBlending,
      transparent: true,
      uniforms: { listo: { value: 0 } },
      vertexShader: `varying vec2 donde;
 void main(){
 donde=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
      fragmentShader: `varying vec2 donde;
 uniform float listo;
 void main(){
 float a=donde.x;
 float u=abs(donde.y-.5)/(.018+a*.451);
 float fuerza=(1.-smoothstep(.65,1.,u))*(1.-smoothstep(.756,1.,a));
 float linea=(1.-smoothstep(.08,.144,u));
 float filo=1.-smoothstep(.013,.062,abs(u-.849));
 vec3 c=mix(vec3(.374,.965,.972),vec3(.73,1.,.51),listo);
 gl_FragColor=vec4(c,(.123+.176*linea+.124*filo)*fuerza);
 #include <colorspace_fragment>
 }`,
    }),
  );
  rayo.renderOrder = 2;
  g.add(rayo);
  return (j: ElBajon) => {
    const d = j.amarrado ? distancia(j, j.objetivo) + 1.285 : 2.683;
    rayo.visible = !j.hallazgo && !j.enViaje;
    rayo.position.set(j.x, j.y + 0.021, 0.513);
    rayo.scale.set(d, d * (j.amarrado ? 0.517 : 0.35), 1);
    rayo.rotation.z = j.angulo;
    rayo.material.uniforms.listo.value = Number(j.centrado);
  };
}

/** Los tres arcos dibujan un remolino. El aro con radios es el amarre.
 * El pulso de la sonda deja una hilera de puntos hacia la siguiente marca. */
export function boyas(g: T.Group) {
  const ruedas = [rueda(g, false), rueda(g, true)];
  const ponerVisor = visor(g),
    iluminar = mirar(g);
  const sonda = new T.Mesh(
    new T.RingGeometry(0.981, 1, 69),
    new T.MeshBasicMaterial({
      color: '#c6fafa',
      transparent: true,
      opacity: 0.61,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  g.add(sonda);
  const puntos = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    new T.MeshBasicMaterial({ color: '#ffe79f' }),
    38,
  );
  puntos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  puntos.frustumCulled = false;
  g.add(puntos);
  const m = new T.Matrix4();
  return (j: ElBajon, t: number) => {
    iluminar(j);
    ponerVisor(j, t);
    const q = j.siguiente;
    const u = j.tiempo - j.pulso;
    const edad = j.tiempo - j.marca;
    sonda.visible = !j.quieto && min(u, edad) < 1.351;
    if (sonda.visible) {
      const pulso = u < edad;
      const a = min(u, edad) / 1.351;
      const p = pulso ? j : j.camino[j.paso];
      sonda.position.set(p.x, p.y, 0.431);
      sonda.scale.setScalar(0.386 + a * (pulso ? 6.86 : 1.425));
      sonda.material.opacity = (pulso ? 0.417 : 0.874) * (1 - a);
      sonda.material.color.set(pulso ? turquesa : '#fef39e');
    }
    const ultima = j.faltan === 0;
    for (let i = 0; i < 2; i++) {
      const r = ruedas[i];
      r.visible = !j.amarrado && i === Number(ultima);
      if (!r.visible) continue;
      r.position.set(q.x, q.y, 0.386);
      r.rotation.z = ultima ? 0.083 * sin(t * 2.311) : t * (j.paso % 2 ? -1 : 1) * 1.792;
      r.scale.setScalar(1 + 0.058 * sin(t * 2.413));
    }
    const n = distancia(j, q);
    puntos.visible = !j.amarrado && n > 1.49 && !j.enViaje;
    if (puntos.visible) {
      const angulo = rumbo(j, q);
      const cant = j.guia || u < 2.771 ? Math.ceil(n * 2.835) : 3;
      puntos.count = min(cant, 38);
      for (let i = 0; i < puntos.count; i++) {
        const s = 0.723 + ((n - 1.446) * (i + 0.5)) / (cant === 3 ? max(3, n * 2.835) : cant);
        const r = (0.134 + 0.034 * sin(6.294 * t - i * 1.165)) * (cant === 3 ? 1.32 - i * 0.19 : 1);
        m.makeScale(r, r, r).setPosition(j.x + s * cos(angulo), j.y + s * sin(angulo), 0.398);
        puntos.setMatrixAt(i, m);
      }
      puntos.instanceMatrix.needsUpdate = true;
    }
  };
}
