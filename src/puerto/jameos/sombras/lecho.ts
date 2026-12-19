import * as T from 'three';
import { tallerDePiezas } from '../../piezas';
import type { Poza } from '../../../sistemas/Grietas';
const { PI, cos, sin } = Math;

/** El lecho cambia en cada grieta. El anillo de escorias coincide
 * con el límite pisable y conserva la silueta de las rocas jugables. */
export function fondo(mapa: Poza, indice: number) {
  const base = new T.Group();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  let estado = 7941 + indice * 31;
  const azar = () => (estado = (Math.imul(1664525, estado) + 1013904223) >>> 0) / 4294967296;
  const guijarro = new T.DodecahedronGeometry(0.5);
  const tonos = ['#367876', '#2c5361', '#164857', '#156068', '#457572', '#324d61'];
  function piedra(x: number, z: number, r: number, h: number, borde = false) {
    // Polígono de lava erosionada con dos labios que conservan las
    // fracturas oscuras. El lado de abajo queda empotrado en el lecho.
    const ps: number[] = [],
      ns: number[] = [];
    const n = 8 + Math.floor(azar() * 3);
    const radios = Array.from({ length: n }, () => 0.852 + azar() * 0.125);
    const punta = azar();
    let anterior: number[][] = [];
    for (const [j, [k, y]] of [
      [0.98, -0.024],
      [1.043, 0.193],
      [0.88, 0.61],
      [0.878, 0.671],
      [0.657, 0.884],
      [0.259, 1],
      [0, 1.083],
    ].entries()) {
      const fila = radios.map((a, i) => {
        const b = (i / n) * 2 * PI + punta + 0.058 * j;
        const s = a * k * r;
        return [
          x + s * cos(b) + 0.083 * y * r,
          h * (y + 0.032 * sin(3 * i + punta) * (j ? 1 : 0)),
          z + s * sin(b) + 0.081 * y * r,
        ];
      });
      if (j)
        for (let i = 0; i < n; i++) {
          const l = (i + 1) % n;
          const c = new T.Color(
            borde
              ? ['#102d40', '#1a3947', '#233646', '#213f53', '#325468'][i % 5]
              : j === 3
                ? '#143b47'
                : tonos[(i + indice) % tonos.length],
          );
          c.multiplyScalar((0.469 + 0.362 * azar()) * (0.512 + 0.23 * j));
          const verts = [anterior[i], fila[i], fila[l], anterior[i], fila[l], anterior[l]];
          for (const punto of verts) {
            ps.push(...punto);
            ns.push(c.r, c.g, c.b);
          }
        }
      anterior = fila;
    }
    return [ps, ns];
  }
  // Penumbra de contacto. La luz cae en diagonal desde arriba de la poza.
  const sombras: number[] = [],
    colorSombra: number[] = [];
  function mancha(x: number, z: number, r: number) {
    const n = 19;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n,
        b = ((i + 1) * 2 * PI) / n;
      sombras.push(
        x,
        0.009,
        z,
        x + r * cos(b),
        0.009,
        z + 0.885 * r * sin(b),
        x + r * cos(a),
        0.009,
        z + 0.885 * r * sin(a),
      );
      colorSombra.push(0.001, 0.006, 0.019, 0.917, 0.002, 0.023, 0.052, 0, 0.002, 0.023, 0.052, 0);
    }
  }
  const caras: number[] = [],
    tintes: number[] = [];
  const rocas = (x: number, z: number, r: number, h: number, borde = false) => {
    const [a, b] = piedra(x, z, r, h, borde);
    caras.push(...a);
    tintes.push(...b);
    mancha(x + r * 0.201, z - r * 0.298, 1.81 * r);
  };
  for (const [x, z, r] of mapa.rocas) {
    rocas(x, z, r, r * 0.733 + 0.218);
    for (let i = 0; i < 17; i++) {
      const a = i * 2.39,
        l = r * (1.01 + 0.138 * azar());
      const s = 0.044 + azar() * 0.144;
      p(tonos[i % 6], x + l * sin(a), 0.024, z + l * cos(a), s, 0.128, s * 1.651, bola, 0, a, 0.347);
    }
  }
  for (const l of [-1, 1]) {
    for (let i = 0; i < 21; i++)
      rocas(-5.41 + i * 0.547, l * (4.242 + azar() * 0.137), 0.792 + azar() * 0.174, 0.479 + azar() * 0.471, true);
    for (let i = 0; i < 13; i++)
      rocas(l * (5.622 + 0.171 * azar()), -3.573 + i * 0.587, 0.741 + 0.225 * azar(), 0.628 + 0.267 * azar(), true);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(caras, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  g.computeVertexNormals();
  const penumbra = new T.BufferGeometry();
  penumbra.setAttribute('position', new T.Float32BufferAttribute(sombras, 3));
  penumbra.setAttribute('color', new T.Float32BufferAttribute(colorSombra, 4));
  const sombra = new T.Mesh(
    penumbra,
    new T.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false }),
  );
  sombra.renderOrder = -2;
  base.add(sombra);
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.845 });
  const lava = new T.Mesh(g, m);
  lava.receiveShadow = lava.castShadow = true;
  base.add(lava);
  for (let i = 0; i < 268; i++) {
    const x = (azar() - 0.5) * 10.06,
      z = (azar() - 0.5) * 7.481,
      s = 0.021 + azar() ** 3 * 0.114;
    p(i % 7 ? '#226271' : '#629f91', x, -0.011, z, s, s * 0.673, s * 1.553, i % 2 ? bola : guijarro, 0, i, 0.177);
  }
  // Hendidura bajo tres arcos de basalto, reconocible aun sin color.
  const { x, z } = mapa.salida;
  p('#0c2231', x, 0.027, z, 1.179, 0.092, 0.962, guijarro);
  for (let j = 0; j < 3; j++) {
    const r = 0.738 - 0.162 * j;
    for (let i = 0; i < 11; i++) {
      const a = PI * (i / 10);
      p(
        j === 2 ? '#123348' : j === 1 ? '#236865' : i % 2 ? '#7fb799' : '#448688',
        x + r * cos(a),
        0.095 + 0.877 * r * sin(a),
        z - 0.317 + j * 0.127 - r * 0.342 * sin(a),
        0.253,
        0.237,
        0.229,
        guijarro,
        0.1,
        0.036,
        a + PI / 2,
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    for (const l of [-1, 1])
      p('#baf8de', x + l * 0.109, 0.099, z + 0.219 + i * 0.117, 0.278, 0.046, 0.057, cubo, 0, -0.453 * l, 0.068);
  }
  reunir(base);
  guijarro.dispose();
  return base;
}

/** Dos valvas con estrías. El contorno de hoja y el eje de sílice
 * distinguen los grupos de diatomeas de la gravilla del fondo. */
export function diatomeas() {
  const raiz = new T.Group();
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const cristal = new T.IcosahedronGeometry(0.5, 1);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3 + 0.255,
      s = sin(a),
      c = cos(a);
    const x = s * 0.175,
      z = c * 0.175;
    p('#af5d1f', x, 0.046, z, 0.234, 0.099, 0.411, cristal, 0, a);
    p('#ffb932', x, 0.119, z, 0.201, 0.112, 0.389, cristal, 0, a);
    p('#fff6a0', x, 0.174, z, 0.042, 0.032, 0.323, bola, 0, a);
    for (const l of [-1, 1])
      for (let j = -2; j <= 2; j++) {
        const u = 0.053 * l,
          v = j * 0.05;
        p(
          '#ffec78',
          x + c * u + s * v,
          0.152 - 0.007 * Math.abs(j),
          z + c * v - s * u,
          0.067,
          0.017,
          0.021,
          cubo,
          0,
          a,
          l * 0.593,
        );
      }
  }
  p('#fff6b8', 0, 0.228, 0, 0.146, 0.146, 0.146, bola);
  reunir(raiz, false);
  cristal.dispose();
  return raiz;
}

/** Distorsión en el lecho, sin una lámina opaca entre el ojo y las antenas. */
export function lecho() {
  const tiempo = { value: 0 };
  const m = new T.ShaderMaterial({
    uniforms: { tiempo },
    vertexShader: `
 varying vec2 punto;
 void main(){
   punto=position.xz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec2 punto;
 uniform float tiempo;
 void main(){
   vec2 q=punto;
   float t=.574*tiempo;
   vec2 p=q*2.554+.407*vec2(sin(t+q.x+q.y*2.313),cos(.823*t+q.x*3.1-q.y*.929));
   float r=sin(p.x+sin(2.31*p.y+t))+cos(p.y+sin(.62*t+p.x));
   float f=1.-smoothstep(.0,.16,abs(r-.33));
   float borde=smoothstep(.45,1.14,max(abs(q.x/5.33),abs(q.y/3.767)));
   float halo=.5+.277*sin(3.819*q.x+2.6*q.y)+.183*cos(q.x*1.396+1.073*q.y);
   vec3 luz=mix(vec3(.006,.092,.146),vec3(.017,.336,.342),.41+.38*halo+.08*r);
   luz+=vec3(.04,.113,.113)*f*halo;
   gl_FragColor=vec4(mix(luz,vec3(.003,.026,.057),borde),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`,
  });
  const suelo = new T.Mesh(new T.PlaneGeometry(88, 88, 36, 36).rotateX(-PI / 2), m);
  return { tiempo, suelo };
}
