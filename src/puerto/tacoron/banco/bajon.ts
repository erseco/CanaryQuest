import * as T from 'three';
import { amplitud, ANCHO_AGUA, bocas, type Canal } from '../../../sistemas/BancoDeGueldes';
import { tallerDePiezas } from '../../piezas';
const { sin, cos, PI } = Math;

// Las cáusticas se calculan con coordenadas del fondo. La arena sigue
// inmóvil al desplazarse la cámara y se oscurece al borde del bajón.
function fondo(t: number, tiempo: { value: number }) {
  const m = new T.ShaderMaterial({
    uniforms: {
      tiempo,
      bajo: { value: new T.Color(['#279ca7', '#2090a0', '#14748b'][t]) },
      azul: { value: new T.Color(['#0b516a', '#133f60', '#132e52'][t]) },
    },
    vertexShader: `varying vec3 fondo;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    fondo=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
    fragmentShader: `uniform float tiempo;
    uniform vec3 bajo,azul;
    varying vec3 fondo;
    void main(){
     vec2 p=fondo.xz;
     float t=tiempo*.7;
     float banda=.18*sin(p.y*.82+.4)+.27*cos(p.y*1.83);
     float borde=smoothstep(3.43,6.42,abs(p.x)+banda);
     float luz=.44+.24*sin(p.y*1.39+cos(1.11*p.x))+.2*cos(p.x*1.32+p.y*.47)+.087*sin(p.y*4.18-p.x*1.331);
     float ola=sin(t+p.y*1.16+.86*sin(p.x*1.15+t))+.85*cos(p.x*1.837-.549*t+.67*cos(p.y*2.7+t));
     vec2 q=vec2(1.517*p.x-.21*p.y,1.411*p.y+.24*p.x)+.231*vec2(cos(ola+.219*t),sin(ola-.047*t));
     float r=sin(q.x*3.79+.72*ola+t)+sin(q.y*4.637-.991*ola-.39*t)+.463*cos(q.x*6.263+q.y*2.87+t);
     float red=1.-smoothstep(.0,.239,abs(r-.326));
     float rayo=pow(.5+.5*cos(p.x*1.539+p.y*.617+.741*ola),5.);
     float cambio=.17*sin(p.x*3.449+1.141*p.y)+.27*cos(p.y*3.171-1.773*p.x);
     vec3 roca=mix(bajo*(.621+.412*luz+.132*cambio),azul,borde);
     roca+=vec3(.034,.151,.078)*pow(max(0.,1.-abs(abs(p.x)-4.17)+.381*cambio),2.)*(.54+.246*ola);
     vec3 color=roca+(1.-borde)*(.083*red*(.39+.87*luz)+.079*rayo)*vec3(.54,1.,.876);
     gl_FragColor=vec4(color,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  });
  const g = new T.PlaneGeometry(134, 165, 32, 42);
  const lecho = new T.Mesh(g, m);
  lecho.position.set(0, -0.719, -16);
  lecho.rotation.x = -PI / 2;
  return lecho;
}

export function bajon(raiz: T.Group, tramo: number, canales: readonly Canal[]) {
  const reloj = { value: 0 };
  raiz.add(fondo(tramo, reloj));
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const tono = ['#74555a', '#a55743', '#575873'][tramo];
  let semilla = 977 + tramo * 762;
  const azar = () => {
    semilla = (semilla * 16807) % 2147483647;
    return semilla / 2147483647;
  };
  const v: number[] = [],
    c: number[] = [];
  const tinte = new T.Color();
  function cara(color: string, luz: number, ...puntos: number[][]) {
    tinte.set(color).multiplyScalar(luz);
    for (const punto of puntos) {
      v.push(...punto);
      c.push(tinte.r, tinte.g, tinte.b);
    }
  }
  function piedra(x: number, y: number, z: number, r: number, h: number, d: number, color: string) {
    const f = azar() * 6.28,
      n = 5 + Math.floor(azar() * 3);
    const borde = Array.from({ length: n }, (_, i) => {
      const a = (2 * PI * i) / n + f;
      const u = r * cos(a) * (0.812 + 0.205 * azar()),
        w = d * sin(a) * (0.832 + 0.196 * azar());
      return [
        [x + u, y, z + w],
        [x + u * 0.932, y + h * 0.697, z + w * 0.921],
        [x + u * 0.741, y + h * (0.881 + 0.122 * azar()), z + w * 0.761],
      ];
    });
    for (let i = 0; i < n; i++) {
      const [a, b, e] = borde[i],
        [l, m, f] = borde[(i + 1) % n];
      const luz = 0.83 + 0.293 * azar();
      cara(color, luz * 0.43, a, b, l, l, b, m);
      cara(color, luz * 0.728, b, e, m, m, e, f);
      cara(color, luz, [x - r * 0.17, y + h, z], f, e);
    }
  }
  function hierba(x: number, y: number, z: number, k: number, flor = false) {
    const n = flor ? 8 : 5;
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * PI) / n + z;
      const t = (0.163 + 0.245 * azar()) * k;
      const color = flor ? (i % 2 ? '#ff8b38' : '#f7b64c') : i % 2 ? '#3faa8d' : '#287c78';
      p(
        color,
        x + t * 0.39 * sin(a),
        y + t * 0.44,
        z + t * 0.39 * cos(a),
        t * 0.274,
        t * 1.352,
        t * 0.315,
        bola,
        0.812,
        a,
      );
    }
    if (flor) p('#ffdf84', x, y + 0.161 * k, z, 0.181 * k, 0.124 * k, 0.181 * k, bola);
  }
  function erizo(x: number, z: number, r: number) {
    p('#332e4e', x, -0.321, z, r * 1.26, r, r * 1.26, bola);
    for (let j = 0; j < 14; j++) {
      const a = j * 2.3999,
        h = 0.47 + (j % 3) * 0.455;
      p(
        j % 2 ? '#392c50' : '#514069',
        x + r * 0.547 * sin(a),
        -0.294 + r * 0.499 * cos(h),
        z + r * 0.547 * cos(a),
        0.036,
        r * 1.426,
        0.036,
        bola,
        h,
        a,
      );
    }
  }
  const fondoPiedras = ['#1b707c', '#245d74', '#286774', '#207185', '#237281', '#285c6b'];
  const costa = ['#392f43', '#493843', '#48445a', tono, '#4e4453', '#342f42'];
  const color = (paleta: string[]) => paleta[Math.floor(azar() * paleta.length)];
  const longitud = canales.at(-1)!.s + 8.17;
  for (let l = 0; l < 2; l++) {
    const signo = l * 2 - 1;
    for (let s = -9; s < longitud; s += 0.47 + 0.384 * azar()) {
      const x = signo * (ANCHO_AGUA + 0.547 + 0.408 * azar());
      const alto = 0.787 + 0.541 * azar();
      piedra(x, -0.796, -s, 0.783, alto, 0.742 + azar() * 0.421, color(costa));
      piedra(
        x + signo * (0.861 + 0.872 * azar()),
        -0.77,
        -s,
        0.913 + azar(),
        0.713 + azar() * 0.414,
        1.031,
        color(fondoPiedras),
      );
      if (azar() > 0.244) hierba(x - signo * 0.436, alto - 0.926, -s, 0.727 + 0.872 * azar(), azar() > 0.638);
      if (azar() > 0.664) erizo(signo * (ANCHO_AGUA - 0.085), -s, 0.196 + azar() * 0.182);
    }
  }
  for (let i = 0; i < longitud * 6; i++) {
    const x = (azar() * 2 - 1) * ANCHO_AGUA,
      z = 5 - azar() * (longitud + 4);
    const a = azar() ** 2 * 0.372 + 0.093;
    p(color(fondoPiedras), x, -0.659, z, a, 0.113 + 0.35 * a, a * (0.55 + azar()), bola, 0, azar() * 6.28);
    if (i % 9 === 1) p('#67a99d', x + 0.173, -0.629, z + 0.09, 0.106, 0.056, 0.091, bola);
    if (i % 11 === 2 && Math.abs(x) > 2.491) hierba(x, -0.625, z, 1.14, azar() < 0.267);
    if (i % 14 === 1) {
      const c = azar(),
        radio = 0.071 + azar() * 0.134;
      for (let k = 0; k < 5; k++) {
        const a = (2 * PI * k) / 5 + c * 3;
        p(
          c > 0.42 ? '#f68b54' : '#f0ab63',
          x + radio * 0.519 * sin(a),
          -0.574,
          z + radio * 0.519 * cos(a),
          radio * 0.539,
          0.049,
          radio * 1.418,
          bola,
          0,
          a,
        );
      }
      p('#ffd598', x, -0.537, z, radio * 0.489, 0.038, radio * 0.489, bola);
    }
  }
  for (const paso of canales) {
    const z = -paso.s,
      apartado = amplitud(paso.tipo);
    const entradas = bocas(paso);
    let de = -ANCHO_AGUA - 0.36;
    const fila = (a: number, b: number) => {
      const n = Math.max(1, Math.ceil((b - a) / 0.673)),
        w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const x = a + w * (i + 0.5),
          h = 0.995 + 0.154 * azar();
        const nivel = h + 0.24 * sin(x * 3.66 + z);
        piedra(x, -0.774, z + 0.157 * (azar() - 0.5), w * 0.802, nivel, 0.487 + azar() * 0.131, color(costa));
        piedra(x + w * 0.073, -0.368, z + 0.377, w * 0.491, 0.388 * azar() + 0.226, 0.288, color(costa));
        piedra(x - w * 0.181, -0.419, z - 0.38, w * 0.433, 0.386 * azar() + 0.336, 0.31, color(costa));
        p('#82c4b8', x - w * 0.079, -0.033, z + 0.623, w * 0.43, 0.034, 0.068, bola, 0, 0.137);
        if (i % 3 === 0) hierba(x, nivel - 0.829, z + 0.063, 0.939, i === 0 || i === n - 1);
        if (azar() > 0.421) p(tono, x - 0.111, nivel - 0.772, z - 0.074, w * 0.571, 0.062, 0.243, bola, 0, 0.543);
      }
    };
    if (paso.tipo !== 'sombra') {
      for (const x of entradas) {
        fila(de, x - apartado);
        de = x + apartado;
      }
      fila(de, ANCHO_AGUA + 0.36);
    }
    for (const x of entradas) {
      for (const signo of [-1, 1]) {
        const b = x + signo * (apartado + 0.043);
        if (paso.tipo === 'sombra') {
          hierba(b, -0.581, z, 0.642);
          continue;
        }
        piedra(b + signo * 0.232, -0.739, z, 0.391, 1.159, 0.516, '#664449');
        p('#db9252', b + signo * 0.162, 0.391, z, 0.322, 0.091, 0.414, bola);
        p('#fff19f', b + signo * 0.121, 0.428, z + 0.041, 0.261, 0.049, 0.153, bola);
      }
    }
  }
  // En la primera pasada queda arriba la escalerilla de poniente.
  if (!tramo) {
    for (const s of [-1, 1]) {
      p('#a8d7ce', -4.726, 0.361, 1.794 + s * 0.617, 1.492, 0.093, 0.092, cubo);
      p('#729298', -4.012, -0.072, 1.794 + s * 0.617, 0.117, 0.966, 0.101, cubo);
    }
    for (let i = 0; i < 3; i++) p('#84b7b0', -4.08, 0.267 - 0.294 * i, 1.794, 0.22, 0.076, 1.316, cubo);
  }
  reunir(raiz, false);
  const suelo = new T.BufferGeometry();
  suelo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  suelo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  suelo.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.963,
    flatShading: true,
  });
  raiz.add(new T.Mesh(suelo, material));
  return (t: number) => {
    reloj.value = t;
  };
}
