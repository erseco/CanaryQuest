import * as T from 'three';
import { PUERTA, RX, RZ } from '../../sistemas/Mazmorra';
import { tallerDePiezas } from '../piezas';
import { cuenta } from '../teide/disco/chispas';

const { sin, cos, PI, hypot } = Math;
const vuelta = PI * 2;

function colada() {
  // Dos capas de ruido a distinta velocidad hacen aflorar las placas de escoria.
  const material = new T.ShaderMaterial({
    uniforms: { tiempo: { value: 0 } },
    vertexShader: `
      varying vec2 suelo;
      void main() {
        suelo = position.xz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec2 suelo;
      uniform float tiempo;
      float azar(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float ruido(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(azar(i), azar(i+vec2(1,0)), f.x),
                   mix(azar(i+vec2(0,1)), azar(i+1.), f.x), f.y);
      }
      void main() {
        vec2 p = suelo + vec2(tiempo * .12, 0.);
        float n = ruido(p*1.6 + ruido(p*2.7-tiempo*.24))*.62
                + ruido(p*4. + tiempo*.18)*.25 + ruido(p*12.)*.13;
        float orilla = length(suelo/vec2(6.35,5.26));
        float luz = 1.-smoothstep(1.05,1.76,orilla);
        vec3 costra = vec3(.064,.009,.024);
        vec3 fuego = mix(vec3(.94,.028,.002), vec3(1.,.72,.085), smoothstep(.47,.79,n));
        vec3 color = mix(costra, fuego, smoothstep(.27,.49,n));
        gl_FragColor = vec4(mix(vec3(.012,.006,.02),color,luz),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mar = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-PI / 2), material);
  mar.position.y = -.54;
  return mar;
}

/** Losas de basalto: una sola malla con bisel claro y juntas oscuras. */
function pavimento(azar: () => number) {
  const puntos: number[] = [], colores: number[] = [];
  const tinte = new T.Color();
  function vertice(x: number, y: number, z: number, luz: number) {
    puntos.push(x, y, z);
    const borde = T.MathUtils.smoothstep(hypot(x / RX, z / RZ), .72, 1);
    colores.push(tinte.r * luz + borde * .22, tinte.g * luz + borde * .026, tinte.b * luz);
  }
  for (let fila = -7; fila <= 7; fila++) {
    for (let col = -7; col <= 7; col++) {
      const x = (col + (fila % 2) / 2) * 1.01, z = fila * .875;
      if (hypot(x / RX, z / RZ) > 1.01) continue;
      const gris = .91 + azar() * .24;
      tinte.set('#635768').multiplyScalar(gris);
      const alto = -.022 * azar();
      const p = (i: number, r: number, y: number, luz: number) =>
        vertice(x + sin(i * PI / 3) * r, y, z + cos(i * PI / 3) * r, luz);
      for (let i = 0; i < 6; i++) {
        const a = i + 1, brillo = .7 + .75 * azar();
        vertice(x, alto, z, 1.14);
        p(i, .54, alto, .91); p(a, .54, alto, .98);
        p(i, .54, alto, brillo); p(i, .584, -.061, .5); p(a, .584, -.061, .39);
        p(i, .54, alto, brillo); p(a, .584, -.061, .39); p(a, .54, alto, brillo);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(puntos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  return new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true }));
}

export function caverna(escena: T.Scene) {
  let semilla = 4805;
  const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647;
  const mar = colada();
  const suelo = new T.Group();
  const losas = pavimento(azar);
  escena.add(mar, suelo, losas);
  const { pieza, reunir, bola } = tallerDePiezas();
  const prisma = new T.CylinderGeometry(.49, .56, 1, 6);
  const punta = new T.ConeGeometry(.5, 1, 5);
  const base = new T.Mesh(new T.CylinderGeometry(1, 1, .95, 48), new T.MeshStandardMaterial({ color: '#302538' }));
  base.scale.set(RX + .16, 1, RZ + .16);
  base.position.y = -.54;
  escena.add(base);
  const tintes = ['#30293f', '#3e3247', '#4a3e56', '#29253a', '#57475d'];
  // Cortinas de columnas hexagonales, más bajas frente a la cámara.
  for (let i = 0; i < 310; i++) {
    const a = i * 2.4, r = 1.27 + azar() * 1.36;
    const x = sin(a) * r * RX, z = cos(a) * r * RZ;
    const ancho = .7 + azar() * 1.74;
    const h = Math.min(1, .38 + (r - 1.25) * .7) * (1.3 + azar() * 4.3) * (z > 2 ? .42 : 1);
    pieza(tintes[i % 5], x, h / 2 - 1, z, ancho, h, ancho, prisma, 0, a);
    pieza('#181522', x, h - 1, z, ancho * .87, .1, ancho * .87, prisma, 0, a);
  }
  for (let i = 0; i < 110; i++) {
    const a = i * vuelta / 110;
    const s = .25 + azar() * .56;
    pieza(tintes[i % 5], sin(a) * (RX + .15), -.22, cos(a) * (RZ + .15), s, s, s, bola, a);
  }
  // Anillos de latón y marcas radiales incrustadas en las losas.
  for (const r of [2.26, 2.42, 4.53, 4.6]) {
    const aro = new T.Mesh(new T.RingGeometry(r, r + .028, 80).rotateX(-PI / 2),
      new T.MeshBasicMaterial({ color: '#ca9561', transparent: true, opacity: .48, depthWrite: false }));
    aro.position.y = .007;
    escena.add(aro);
  }
  for (let i = 0; i < 24; i++) {
    const a = i * PI / 12;
    pieza('#b6895c', sin(a) * 4.3, .005, cos(a) * 4.3, .065, .012, i % 3 ? .15 : .37, undefined, 0, a);
    if (i % 3 === 0) pieza('#e8b471', sin(a) * 2.35, .012, cos(a) * 2.35, .22, .02, .22, undefined, 0, a + PI / 4);
  }
  // Arco de dovelas y dos braseros junto al umbral.
  const fondo = PUERTA.z - .68;
  for (let i = 0; i <= 10; i++) {
    const a = (i - 5) * PI / 11;
    pieza(tintes[i % 3 + 1], 1.49 * sin(a), 1.78 + 1.49 * cos(a), fondo, .43, .73, .92, undefined, 0, 0, -a);
    pieza('#d18c48', 1.22 * sin(a), 1.78 + 1.22 * cos(a), fondo + .49, .31, .088, .09, undefined, 0, 0, -a);
  }
  for (let i = 0; i < 3; i++)
    pieza('#493b49', 0, .05 + .1 * i, PUERTA.z - .48 * i, 3.28, .15, .55);
  const llama = cuenta(36, '#ffb339');
  const motas = cuenta(86, '#ffc259');
  escena.add(llama.g, motas.g);
  const gemas = new T.Group();
  for (const l of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      pieza(tintes[2], 1.49 * l, i * .48 - .32, fondo, .8, .455, .95);
      pieza('#ac7045', 1.49 * l, i * .48 - .09, fondo, .84, .047, .99);
    }
    for (const z of [-3.65, 2.98]) {
      const x = l * (z < 0 ? 4.8 : 5.38);
      pieza('#251e30', x, .18, z, .65, 1.23, .65, prisma);
      pieza('#cd7840', x, .84, z, .7, .24, .7, prisma);
      pieza('#ff9026', x, .98, z, .52, .12, .52, prisma);
      const fuego = new T.PointLight('#ff721e', 8, 5);
      fuego.position.set(x, 1.45, z);
      escena.add(fuego);
    }
  }
  reunir(suelo, false);
  for (const lado of [-1, 1]) {
    for (const [px, z] of [[6.5, -1.5], [3.7, -5.7], [5.4, 4.8]]) {
      for (let i = -2; i < 3; i++) {
        const h = 1.55 - .38 * Math.abs(i) + azar() * .54;
        const x = lado * (px + .32 * i);
        const a = i * -.29;
        pieza('#26abbf', x, h / 2 - .24, z, .46, h, .46, prisma, 0, 0, a);
        pieza('#a6fff5', x - sin(a) * h * .65, h * .5 - .24 + cos(a) * h * .65, z, .45, h * .33, .45, punta, 0, 0, a);
      }
    }
  }
  reunir(gemas, false);
  escena.add(gemas);
  // Cada cámara conserva el mismo límite de colisión, con su propio mosaico.
  const cristal = new T.Group(), caldera = new T.Group();
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6;
    pieza('#4baec5', sin(a) * 3.4, .024, cos(a) * 3.4, .39, .012, 1.99, bola, 0, a);
    pieza('#a2ecea', sin(a) * 3.4, .032, cos(a) * 3.4, .065, .012, 1.25, bola, 0, a);
  }
  reunir(cristal, false);
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8;
    for (let k = 0; k < 4; k++) {
      const r = 2.64 + k * .49;
      pieza('#ff8539', sin(a) * r, .018, cos(a) * r, .079, .02, .59, undefined, 0, a + (k % 2 ? .5 : -.5));
    }
    pieza('#e56129', sin(a) * 1.46, .019, cos(a) * 1.46, .32, .03, 1.41, bola, 0, a);
  }
  reunir(caldera, false);
  escena.add(cristal, caldera);
  const portal = new T.Mesh(new T.CircleGeometry(1.27, 40), new T.MeshBasicMaterial({ color: '#1e1127' }));
  portal.position.set(0, 1.12, fondo);
  portal.scale.y = 1.45;
  const reja = new T.Group();
  for (let i = -3; i <= 3; i++) pieza('#120f1c', i * .32, 1.5, fondo + .18, .11, 2.6, .12);
  for (const y of [.71, 2.24]) pieza('#905441', 0, y, fondo + .3, 2.19, .14, .14);
  reunir(reja, false);
  const sello = new T.Mesh(new T.OctahedronGeometry(.39), new T.MeshBasicMaterial({ color: '#ff691b' }));
  sello.position.set(0, 1.53, fondo + .51);
  escena.add(portal, reja, sello);
  const luz = new T.DirectionalLight('#fff0d6', 2.14);
  luz.position.set(-4, 10, 4);
  const contraluz = new T.DirectionalLight('#ff8256', 2.3);
  contraluz.position.set(1, 3, -6);
  const ambiente = new T.HemisphereLight('#cfccff', '#bd5260', 1.21);
  escena.add(luz, contraluz, ambiente);
  escena.background = new T.Color('#1b1020');
  escena.fog = new T.FogExp2('#1b1020', .012);
  return (t: number, abierta: boolean, sala: number) => {
    mar.material.uniforms.tiempo.value = t;
    reja.visible = !abierta;
    sello.rotation.y = t * 1.7;
    sello.material.color.set(abierta ? '#fffbd0' : '#ff7d21');
    portal.material.color.set(abierta ? '#14d4bb' : '#35132a');
    cristal.visible = sala === 1;
    caldera.visible = sala === 2;
    losas.material.color.set(['#ffffff', '#86bddb', '#c08387'][sala]);
    gemas.scale.y = [1, 1.8, .62][sala];
    ambiente.color.set(['#cfccff', '#79ddff', '#ff9c8b'][sala]);
    for (let i = 0; i < 36; i++) {
      const k = (i * .27 + t * 1.6) % 1;
      llama.poner((i % 2 ? 1 : -1) * (i % 4 < 2 ? 4.8 : 5.38) + sin(i * 3 + t * 4) * .13,
        1.03 + k * .57, i % 4 < 2 ? -3.65 : 2.98, .21 * (1 - k));
    }
    for (let i = 0; i < 86; i++) {
      const a = i * 1.187, u = (i * .618 + t * .19) % 1;
      motas.poner(sin(a) * (RX + 1.2) + u * .43, u * 3.8, cos(a) * (RZ + 1), .026 * (1 - u));
    }
    llama.presentar();
    motas.presentar();
  };
}
