import * as T from 'three';
import { grupo, PI, sin, cos, tallerGtc } from '../piezas';
export { grupo, PI, sin, cos };
export const verde = '#24636b',
  sombra = '#0b2233',
  hondo = '#101b30',
  hierro = '#314459',
  acero = '#90b4c9',
  cobre = '#a16139',
  oro = '#e5a749',
  claro = '#ffeac0',
  marfil = '#fff6db',
  menta = '#6effc7',
  tonos = ['#52efff', '#ffbc49', '#ff6276'];

export type Banco = ReturnType<typeof banco>;
export function banco() {
  const conjunto = tallerGtc();
  const { p, cubo } = conjunto;
  const rueda = new T.CylinderGeometry(1, 1, 1, 80).rotateX(PI / 2);
  const perno = new T.CylinderGeometry(1, 1, 1, 8).rotateX(PI / 2);
  const moldura = new T.TorusGeometry(1, 0.023, 7, 78);
  const arito = new T.TorusGeometry(1, 0.094, 7, 28);
  const bisel = new T.CylinderGeometry(0.962, 1, 1, 80).rotateX(PI / 2);
  function disco(color: string, r: number, z: number, alto: number, x = 0, y = 0, g: T.BufferGeometry = rueda) {
    p(color, x, y, z, r, r, alto, g);
  }
  function aro(color: string, r: number, z: number, x = 0, y = 0, g: T.BufferGeometry = moldura) {
    p(color, x, y, z, r, r, r, g);
  }
  function vuelta(
    color: string,
    desde: number,
    hasta: number,
    ancho: number,
    z: number,
    alto: number,
    n: number,
    inicio = 0,
  ) {
    for (let i = 0; i < n; i++) {
      const t = (2 * PI * i) / n + inicio;
      const r = (desde + hasta) * 0.5;
      p(color, r * cos(t), r * sin(t), z, hasta - desde, ancho, alto, cubo, 0, 0, t);
    }
  }
  function tornillo(x: number, y: number, z: number, a: number, d = 1) {
    disco(sombra, 0.032 * d, z, 0.014, x, y, perno);
    disco(acero, 0.022 * d, z + 0.009, 0.012, x, y, perno);
    p(hierro, x, y, z + 0.016, 0.033 * d, 0.006 * d, 0.004, cubo, 0, 0, a);
  }
  function cerrar() {
    for (const g of [rueda, perno, moldura, arito, bisel]) g.dispose();
    conjunto.cerrar();
  }
  return { ...conjunto, rueda, perno, moldura, arito, bisel, disco, aro, vuelta, tornillo, cerrar };
}

/** La lente y el cielo comparten la misma caída de luz. Las pinceladas
 * siguen de frente aunque se gire el objeto con el dedo. */
export function polvo(n: number, padre: T.Group, difuso = false) {
  const brillo = { value: 1 };
  const material = new T.ShaderMaterial({
    uniforms: { brillo },
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
    varying vec3 tono;
    varying vec2 uvLuz;
    varying float intensidad;
    void main() {
      tono=instanceColor;
      uvLuz=uv*2.-1.;
      intensidad=instanceMatrix[2][2];
      vec4 centro=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
      centro.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
      gl_Position=projectionMatrix*centro;
    }`,
    fragmentShader: `
    uniform float brillo;
    varying vec3 tono;
    varying vec2 uvLuz;
    varying float intensidad;
    void main(){
      float r2=dot(uvLuz,uvLuz);
      float a=max(0.,1.-r2);
      float luz=${difuso ? 'a*a*a' : 'a*a*(.133+1.241*exp(-19.*r2))'};
      gl_FragColor=vec4(tono,clamp(brillo*luz*intensidad,0.,1.));
      #include <colorspace_fragment>
    }`,
  });
  const luces = new T.InstancedMesh(new T.PlaneGeometry(), material, n);
  luces.frustumCulled = false;
  luces.count = 0;
  luces.renderOrder = 2;
  padre.add(luces);
  const m = new T.Matrix4(),
    c = new T.Color();
  function punto(x: number, y: number, z: number, d: number, color: string, potencia = 1, h = d) {
    m.makeScale(d, h, potencia).setPosition(x, y, z);
    luces.setColorAt(luces.count, c.set(color));
    luces.setMatrixAt(luces.count++, m);
  }
  function subir() {
    luces.instanceMatrix.needsUpdate = true;
    if (luces.instanceColor) luces.instanceColor.needsUpdate = true;
  }
  return { luces, punto, brillo, subir };
}
