import * as T from 'three';
import { RUMBOS, suelo, type Charco } from '../../../sistemas/RayoDeLaCaleta';
import type { Relieve } from '../../../sistemas/VentanaDeLava';
import { concha } from '../conchas';
import { tallerDePiezas } from '../../piezas';
const { sin, cos, PI } = Math;

export function agua(raiz: T.Group, noche = false) {
  const hora = { value: 0 },
    opaco = { value: 1 };
  const m = new T.ShaderMaterial({
    transparent: noche,
    depthWrite: !noche,
    uniforms: {
      hora,
      opaco,
      fondo: { value: new T.Color(noche ? '#122945' : '#114767') },
      borde: { value: new T.Color(noche ? '#177e89' : '#10afa9') },
    },
    vertexShader: `varying vec3 sitio;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    sitio=p.xyz;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`,
    fragmentShader: `varying vec3 sitio;
  uniform vec3 fondo,borde;
  uniform float hora,opaco;
  void main(){
   vec2 q=sitio.xz-vec2(3.,1.);
   float t=hora*.59;
   float olas=sin(q.x*1.72+q.y*2.9-t)+.69*cos(q.x*3.1-q.y*.61-.78*t);
   float luz=1.-smoothstep(1.7,7.88,length(q)+olas*.322);
   float a=sin(q.x*2.22+cos(q.y*3.13+t)+olas*.31);
   float b=cos(q.y*2.89+sin(q.x*1.88-t)+olas*.39);
   float v=sin(q.y*8.81+a*.93+t)+cos(q.x*6.283+b*1.55-t*.73)+.72*sin(5.18*(q.x+q.y)+olas-t*1.1);
   float reflejo=(1.-smoothstep(.0,.188,abs(v+.21)))*(.28+.62*abs(b));
   float rizo=smoothstep(.945,.989,cos(q.y*21.31+olas+t*3.11))*smoothstep(.69,.961,a*.77+b*.42);
   vec3 mar=mix(fondo,borde,luz*(.675+a*.147+b*.147));
   gl_FragColor=vec4(mar+vec3(.173,.38,.31)*(luz*.43*reflejo+.853*rizo),opaco);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  });
  const mar = new T.Mesh(new T.PlaneGeometry(90, 90, 25, 25), m);
  mar.rotation.x = -PI / 2;
  raiz.add(mar);
  return (t: number, solidez = 1) => {
    hora.value = t;
    opaco.value = solidez;
    mar.position.set(3, -0.245 + 0.024 * sin(t * 1.852), 1.31);
  };
}

export function azar(semilla: number) {
  let n = semilla + 1;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

type P = [number, number, number];
/** El canto húmedo es casi negro. Sobre él queda una costra ocre,
 * con aristas truncadas para distinguir cada piedra al elegir el salto. */
function lajas(raiz: T.Group, c: Charco, sortear: () => number) {
  const v: number[] = [],
    tintes: number[] = [],
    color = new T.Color();
  function cara(t: string, k: number, ...p: P[]) {
    color.set(t).multiplyScalar(k);
    for (const a of p) {
      v.push(...a);
      tintes.push(color.r, color.g, color.b);
    }
  }
  const espumas: { x: number; z: number; d: number }[] = [];
  const firme = (x: number, z: number) => !!suelo(c, { x, z }) && suelo(c, { x, z }) !== '~';
  for (let z = 0; z < 5; z++)
    for (let x = 0; x < 7; x++) {
      if (!firme(x, z)) continue;
      const tono = ['#ca9460', '#d3a372', '#be8f68', '#e2b77f', '#d7a674'][(sortear() * 5) | 0];
      const base: P[] = [],
        labio: P[] = [],
        tapa: P[] = [];
      for (const { x: u, z: w } of RUMBOS) {
        const costa = !firme(x + u, z + w);
        const ancho = costa ? 0.412 + sortear() * 0.044 : 0.5;
        if (costa) espumas.push({ x: x + u * 0.536, z: z + w * 0.536, d: Math.atan2(u, w) });
        for (const signo of [-1, 1]) {
          const s = (0.301 + 0.105 * sortear()) * signo;
          const dx = u * ancho + w * s,
            dz = w * ancho - u * s;
          tapa.push([x + 0.865 * dx, 0, z + 0.865 * dz]);
          labio.push([x + dx, -0.051 - sortear() * 0.044, z + dz]);
          base.push([x + 1.084 * dx, -0.43, z + 1.084 * dz]);
        }
      }
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8,
          k = 0.874 + 0.193 * sortear();
        cara(tono, 0.947 + 0.057 * sortear(), [x, 0.002, z], tapa[i], tapa[j]);
        cara(tono, k * 0.82, tapa[i], labio[i], tapa[j], labio[i], labio[j], tapa[j]);
        cara(i % 2 ? '#694746' : '#70504c', k, labio[i], base[i], labio[j], base[i], base[j], labio[j]);
      }
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(tintes, 3));
  geo.computeVertexNormals();
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ roughness: 0.89, vertexColors: true }));
  m.receiveShadow = true;
  raiz.add(m);
  const espuma = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5),
    new T.MeshBasicMaterial({ color: '#d2ffea', transparent: true, opacity: 0.762, depthWrite: false }),
    espumas.length * 5,
  );
  espuma.frustumCulled = false;
  raiz.add(espuma);
  espuma.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const p = new T.Object3D();
  return (t: number) => {
    let n = 0;
    espumas.forEach(({ x, z, d }, i) => {
      const u = sin(t * 1.852 + i * 1.3);
      for (let j = 0; j < 5; j++) {
        const s = (j - 2) * 0.172 + 0.05 * sin(j * 4.17 + t);
        const k = sin(i * 1.87 + t * 3.1 + j * 0.82);
        const r = 0.035 + u * 0.053 + 0.034 * k;
        p.position.set(
          x + s * cos(d) + sin(d) * r,
          -0.219 + 0.023 * sin(t * 1.852) + 0.019 * k,
          z - s * sin(d) + cos(d) * r,
        );
        p.scale.set(0.117 + 0.098 * k, 0.032 + 0.02 * k, 0.048 + 0.024 * u);
        p.rotation.y = d;
        p.updateMatrix();
        espuma.setMatrixAt(n++, p.matrix);
      }
    });
    espuma.instanceMatrix.needsUpdate = true;
  };
}

export function riscos(raiz: T.Group, c: Charco, nivel: number, tipo: Relieve) {
  const r = azar(87 + nivel * 163),
    bano = lajas(raiz, c, r);
  const { pieza, reunir, bola } = tallerDePiezas();
  const lava = new T.IcosahedronGeometry(0.5, 1);
  const canto = ['#4b3b40', '#503d40', '#3a3440', '#6c4c48', '#594549', '#624a46'];
  function planta(x: number, y: number, z: number, k: number) {
    for (let i = 0; i < 8; i++) {
      const a = PI * 0.765 * i;
      pieza(
        ['#93ad56', '#567f50', '#c2ca60', '#407957'][i % 4],
        x + 0.16 * k * sin(a),
        y + k * (0.08 + i * 0.019),
        z + 0.16 * k * cos(a),
        k * 0.199,
        k * 0.129,
        k * 0.474,
        bola,
        -0.56 - i * 0.073,
        a,
      );
    }
    pieza('#cad36b', x, y + 0.175 * k, z, k * 0.226, k * 0.439, k * 0.227, bola);
  }
  function lapilli(x: number, y: number, z: number, n: number) {
    for (let i = 0; i < n; i++) {
      const k = 0.029 + r() ** 3 * 0.114;
      pieza(
        ['#ebbd79', '#735343', '#87604d', '#fff3bd'][i % 4],
        x + 0.326 * (2 * r() - 1),
        y,
        z + 0.336 * (2 * r() - 1),
        k,
        k * 0.37,
        k * (0.416 + r() * 0.33),
        bola,
        0,
        i * 3.92,
      );
    }
  }
  for (let z = 0; z < 5; z++)
    for (let x = 0; x < 7; x++) {
      if (c.suelo[z][x] === '~') continue;
      lapilli(x, 0.004, z, 4);
    }
  // Los callaos quedan entre la costra de arena y las almohadillas de lava.
  pieza('#543d3e', 3, 0.041, -2.157, 20.56, 0.84, 2.448);
  pieza('#462e32', 3, 0.411, -2.865, 20.38, 1.67, 1.732);
  for (let i = -6; i < 16; i++) {
    const x = i * 0.89;
    const cerca = x > -2.57 && x < 8.16;
    const masa = cerca ? lava : bola;
    pieza('#956246', x, 0.162, -1.89, 1.635, 1.677, 1.368, masa, 0.08 * r(), r() * 0.531, 0.068);
    pieza('#e1ad62', x, 0.777, -1.66, 1.638, 0.614, 1.268, masa, 0.06 * r(), r() * 0.32, 0.154);
    for (let j = 0; j < 4; j++) {
      const u = x + r() * 0.83;
      const k = 0.117 + r() * 0.25;
      pieza(canto[(6 * r()) | 0], u, 0.432 + r() * 0.333, -1.144, k, k * 0.73, k, bola, 0.2 * r(), r() * 5);
    }
    for (let k = 0; k < 4; k++) {
      const y = 1.179 + 0.53 * k + 0.152 * sin(x * 0.872 + k) - 0.243 * (Math.abs(x - c.concha) < 1 ? 1 : 0);
      const z = -1.935 - 0.557 * k;
      pieza(
        canto[(r() * 6) | 0],
        x + k * 0.216,
        y,
        z,
        1.611 + r() * 0.33,
        0.79 + r() * 0.318,
        1.41 + r() * 0.212,
        k < 2 ? masa : bola,
        -0.16 + r() * 0.235,
        -0.297 + r() * 0.72,
        -0.31 + r() * 0.37,
      );
      if (cerca && k === 1 && r() > 0.63) planta(x, y + 0.357, z + 0.477, 0.76 + r() * 0.46);
      if (cerca && k === 2 && r() > 0.68) planta(x + 0.28, y + 0.344, z + 0.549, 0.947);
    }
    if (!cerca) continue;
    for (let k = 0; k < 6; k++) {
      const a = 0.348 + 0.435 * r();
      pieza(
        canto[(r() * 6) | 0],
        x + 0.663 * r(),
        -0.173,
        -0.633 - r() * 0.424,
        a * 1.231,
        a * 0.926,
        a,
        k % 3 ? bola : lava,
        -0.206 * r(),
        r() * 2.2,
      );
    }
  }
  // Roques fuera del tablero. Los más altos quedan en los laterales.
  for (let i = 0; i < 53; i++) {
    const x = (i % 2 === 0 ? -1 : 1) * (0.48 + r() ** 2 * 5.734) + (i % 2 === 0 ? -0.889 : 6.42),
      z = r() * 8.69 - 0.487;
    if (z < 4.64 && x > -1.97 && x < 6.982) continue;
    const k = 0.27 + 0.875 * r() ** 1.4;
    pieza(
      canto[i % 6],
      x,
      -0.235,
      z,
      k * 1.134,
      k * (0.75 + 0.426 * r()),
      k,
      k > 0.658 ? lava : bola,
      0.36 * r(),
      i * 1.729,
      r() * 0.37,
    );
    if (k > 0.911 && r() > 0.58) planta(x, 0.205, z, 0.74);
  }
  for (let i = 0; i < 32; i++) {
    const x = i * 0.347 - 2.441,
      k = r();
    if (Math.abs(x - c.concha) < 1.026) continue;
    if (i % 5 === 0) {
      planta(x, 1.328, -1.608, k * 0.74 + 1);
      planta(x + 0.238, 1.244, -1.521, k * 0.72 + 0.49);
    }
    for (let j = 0; j < 2; j++) {
      const u = 0.073 + r() * 0.166;
      const a = sin(9.4 * k + i) * 0.121;
      pieza(
        ['#61423a', '#ecbf79', '#af7036', '#d88447'][i % 4],
        x + 0.213 * r(),
        0.828 + a,
        -1.044 + 0.044 * k,
        u * 0.88,
        u * 0.57,
        u * 0.52,
        bola,
        0,
        i,
        a,
      );
    }
    if (k > 0.74) planta(x, 0.134, -0.717, 0.53 + k * 0.277);
  }
  const nido = new T.Group();
  nido.position.set(c.concha, 0.799, -1.052);
  nido.rotation.x = -0.565;
  raiz.add(nido);
  reunir(raiz, false);
  // Corona de gravas de la roca en la que se conserva el fósil.
  for (let i = 0; i < 31; i++) {
    const a = (i * PI * 2) / 31;
    pieza(
      ['#c38d5e', '#f3d795', '#c19063', '#fff3ce'][i % 4],
      0.787 * cos(a),
      0.738 * sin(a),
      -0.021,
      0.088 + r() * 0.163,
      0.144 + r() * 0.153,
      0.176,
      i % 2 ? bola : lava,
      0,
      0.4,
      a,
    );
  }
  pieza('#80503a', 0, 0, -0.153, 1.562, 1.419, 0.579, lava);
  pieza('#543b37', 0, 0, -0.026, 1.359, 1.179, 0.283, lava);
  reunir(nido, false);
  const cal = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.845,
    emissive: '#ffbc44',
    emissiveIntensity: 0,
  });
  const piezaFosil = new T.Mesh(concha(tipo), cal);
  piezaFosil.scale.setScalar(tipo === 'erizo' ? 0.593 : 0.634);
  piezaFosil.position.z = 0.087;
  nido.add(piezaFosil);
  const aro = new T.Mesh(new T.TorusGeometry(0.735, 0.024, 6, 40), new T.MeshBasicMaterial({ color: '#ffdf80' }));
  aro.position.z = 0.088;
  nido.add(aro);
  return (t: number, destello: number, mirada: number) => {
    bano(t);
    cal.emissiveIntensity = 0.041 + 0.49 * destello * (1 - mirada);
    aro.scale.setScalar(1 + 0.02 * sin(t * 4.29));
    aro.material.color.set(destello > 0 ? '#ffffdd' : '#ffd655');
    aro.visible = mirada < 0.68;
  };
}
