import * as T from 'three';
import { ALTO_FOTO, ESPECIES, INMERSION, LENTES } from '../sistemas/Fotosub';
import { pezDeLaBocana } from './peces';
import { desmontarPiezas } from './piezas';

const { sin, cos, PI } = Math;
type Vista = { x: number; v: number; t: number; lente: number };

/** Misma luz para el fondo, la roca y los habitantes del arrecife. Las
 * ondulaciones se fijan en coordenadas del mundo, también en las instancias.
 * El reloj se detiene al volver al instante de una fotografía. */
function bajoElAgua(m: T.MeshStandardMaterial, reloj: { value: number }) {
  m.onBeforeCompile = shader => {
    shader.uniforms.tAgua = reloj;
    shader.vertexShader = 'varying vec3 vFondo;\n' + shader.vertexShader.replace(
      '#include <project_vertex>', `#include <project_vertex>
      vec4 local = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        local = instanceMatrix * local;
      #endif
      vFondo = (modelMatrix * local).xyz;`);
    shader.fragmentShader = 'uniform float tAgua;\nvarying vec3 vFondo;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
      vec2 p = (vFondo.xz + vFondo.y * vec2(-.37,.19)) * 3.84;
      vec2 u = p + .83 * sin(p.yx * 1.15 + vec2(tAgua*.66,-tAgua*.52))
                 + .51 * cos(p.yx * .71 - p * .61 + tAgua * .37);
      float ola = sin(u.x+tAgua*.35) + .77*sin(u.y-tAgua*.46) + .57*cos(dot(u,vec2(.73,.89)));
      float filigrana = 1.0 - smoothstep(.02,.36,abs(ola-.15));
      float azul = smoothstep(1.0,6.6,-vFondo.z);
      float luz = .93 + sin(p.x*.57+p.y*.34+tAgua*.48)*.055 + .32*filigrana;
      outgoingLight *= mix(vec3(.97,1.02,1.07),vec3(.11,.64,.78),azul) * luz;
      outgoingLight += vec3(.005,.067,.097) * (filigrana * .26 + azul * .72);
      float haz = smoothstep(.1,.98, sin(.63*p.x-.21*p.y+.19*tAgua));
      outgoingLight += vec3(.005,.15,.13) * haz * (.14 + azul);
      #include <opaque_fragment>`);
  };
}

/** Arco de lava, grandes bolos, algas entre las grietas y un claro de
 * arena con ondulaciones. No se repite el decorado al mover el visor. */
function arrecife(escena: T.Scene) {
  let n = 17057;
  const azar = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  const fondo = new T.PlaneGeometry(60, 60, 82, 88);
  fondo.rotateX(-PI / 2);
  const a = fondo.attributes.position;
  const rgb: number[] = [];
  const arena = new T.Color('#e6c88a'), lapilli = new T.Color('#43758a');
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), z = a.getZ(i);
    const r = Math.hypot(x * 0.924, (z - 2.4) * 1.28);
    const ondas = sin(3.21 * z - sin(1.81 * x)) + 0.47 * cos(4 * x + 1.77 * z);
    const peso = T.MathUtils.smoothstep(r, 1.9, 6);
    a.setY(i, -0.024 + ondas * 0.061 * peso);
    const c = arena.clone().lerp(lapilli, Math.min(1, peso * 0.87 + (1 + ondas) * 0.063 + azar() * 0.094));
    rgb.push(c.r, c.g, c.b);
  }
  fondo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
  fondo.computeVertexNormals();
  const fondoMarino = new T.Mesh(fondo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }));
  fondoMarino.receiveShadow = true;
  escena.add(fondoMarino);

  const roca = new T.IcosahedronGeometry(0.5, 0), palo = new T.CylinderGeometry(0.34, 0.5, 1, 6);
  const eje = new T.Object3D();
  const piezas = new Map<T.BufferGeometry, { matriz: T.Matrix4; tono: string }[]>();
  const trozo = (color: string, x: number, y: number, z: number, sx: number, sy: number, sz: number,
    rx = 0, ry = 0, rz = 0, geometria: T.BufferGeometry = roca) => {
    eje.position.set(x, y, z);
    eje.rotation.set(rx, ry, rz, 'ZYX');
    eje.scale.set(sx, sy, sz);
    eje.updateMatrix();
    if (!piezas.has(geometria)) piezas.set(geometria, []);
    piezas.get(geometria)!.push({ matriz: eje.matrix.clone(), tono: color });
  };
  const piedra = ['#50556c', '#384562', '#273c58', '#305b6f', '#506077', '#4b5574'];
  function bloque(x: number, y: number, z: number, d: number, h: number, f: number) {
    trozo(piedra[Math.floor(azar() * piedra.length)], x, y, z, d, h, f,
      azar() * 0.32 - 0.16, azar() * PI, azar() * 0.58 - 0.29);
  }
  for (let i = 0; i < 89; i++) {
    const x = (azar() - 0.5) * 36;
    bloque(x, -0.32, -7.5 - azar() * 5.2, 1.1 + azar() * 5.8, 2.9 + azar() * 5.6, 2.7 + azar() * 2.2);
  }
  for (let i = 0; i < 15; i++) {
    const u = PI * i / 14;
    const x = -3.08 + 2.69 * cos(u), y = 2.55 * sin(u), z = -2.91 + 0.18 * cos(4 * u);
    bloque(x, y, z, 1.6 + azar() * 0.7, 1.18 + azar() * 0.69, 1.69);
    bloque(x, y + 0.31, z + 0.37, 1.023, 0.91, 1.13);
  }
  for (let i = 0; i < 115; i++) {
    const x = azar() * 23 - 11.5, z = azar() * 14 - 4.3;
    if (Math.abs(x) < 5.98 && z < 5.61 && (x < 0 || z > -2.38)) continue;
    const d = 0.51 + azar() * 1.98;
    bloque(x, 0, z, d * 1.23, d * (z > 0 ? 0.9 : 1.48), d);
  }
  for (let j = 0; j < 375; j++) {
    const x = azar() * 15 - 7.5, z = azar() * 10 - 3.44;
    const r = Math.hypot(x, (z - 2.55) * 1.32);
    if (r < 2.1) continue;
    const d = (0.142 + azar() ** 3 * 1.21) * T.MathUtils.smoothstep(r, 1.94, 4.5);
    bloque(x, -0.024, z, d, d * 0.81, d * 0.98);
  }

  function ramas(x: number, y: number, z: number, h: number, color: string) {
    for (let i = 0; i < 9; i++) {
      const u = i * 2.4, r = azar() * 0.26 * h;
      const l = h * (0.43 + 0.53 * azar()), giro = sin(u) * 0.53;
      const a = x + cos(u) * r, b = z - sin(u) * r;
      trozo(color, a, y + l * 0.38, b, 0.105 * l, l, 0.122 * l, 0, u, giro, palo);
      for (let j = 0; j < 5; j++) {
        const lado = j % 2 ? 1 : -1;
        const avance = l * ((j - 1) * 0.122);
        const ds = -avance * sin(giro) - l * 0.094 * lado;
        trozo(j > 2 ? '#c1cb65' : color, a + ds * cos(u), y + 0.46 * l + avance * cos(giro),
          b - ds * sin(u), 0.118 * l, 0.311 * l, 0.093 * l, 0, u, giro + lado * 0.91);
      }
    }
  }
  function esponjas(x: number, y: number, z: number, h: number) {
    for (let i = 0; i < 7; i++) {
      const u = i * 2.4, r = azar() * h * 0.52, l = h * (0.44 + azar() * 0.6);
      const a = x + cos(u) * r, b = z + sin(u) * r, giro = sin(2 * u) * 0.21;
      trozo('#dc663e', a, y + l * 0.27, b, 0.371 * l, l * 1.15, 0.365 * l, 0, 0, giro, palo);
      const c = a - sin(giro) * l * 0.562, d = y + l * (0.27 + cos(giro) * 0.562);
      trozo('#ffba47', c, d, b, 0.302 * l, 0.094 * l, 0.303 * l, 0, 0, giro, palo);
      trozo('#712e3c', c, d + l * 0.049, b, 0.158 * l, 0.026 * l, 0.156 * l, 0, 0, giro, palo);
    }
  }
  for (const [x, y, z, h] of [
    [-5.42, 0.08, -1.23, 0.967], [-1.02, 0.18, -1.12, 1.11], [-0.73, 1.52, -2.35, 0.83],
    [-3.88, 2.93, -2.77, 0.91], [-3.41, 0.13, 3.27, 1.3], [2.83, 0.01, 3.99, 1.21],
    [4.6, 0.18, 2.84, 0.96], [1.31, 0.08, -1.61, 1.56], [5.46, 0.16, -2.078, 1.84],
    [4.45, 0.15, -1.79, 1.1], [3.58, 0.12, -1.15, 1.09], [2.05, 0.13, -2.08, 1.11],
  ]) {
    ramas(x, y, z, h, azar() > 0.6 ? '#3d9361' : '#73953d');
    esponjas(x + 0.418, y - 0.065, z + 0.38, 0.51 * h);
  }
  for (const [x, z, l] of [[-2.52, 1.93, 0.39], [1.81, 3.55, 0.223], [0.151, 0.41, 0.31]]) {
    for (let j = 0; j < 5; j++) {
      const u = j * PI * 0.4 + x;
      trozo('#f17041', x + l * cos(u) * 0.39, 0.029, z - l * sin(u) * 0.39,
        l * 1.06, 0.051, l * 0.37, 0, u);
    }
    trozo('#f6904c', x, 0.038, z, l * 0.62, 0.066, l * 0.62);
  }
  for (const [geometria, lista] of piezas) {
    const malla = new T.InstancedMesh(geometria, new T.MeshStandardMaterial({ roughness: 0.88 }), lista.length);
    const color = new T.Color();
    lista.forEach(({ matriz, tono }, i) => {
      malla.setMatrixAt(i, matriz);
      malla.setColorAt(i, color.set(tono));
    });
    malla.receiveShadow = malla.castShadow = true;
    escena.add(malla);
  }
}

function burbujas(escena: T.Scene) {
  const gotas = new T.InstancedMesh(new T.IcosahedronGeometry(0.5, 1),
    new T.MeshBasicMaterial({ color: '#bdf9ff', transparent: true, opacity: 0.41, depthWrite: false }), 51);
  gotas.frustumCulled = false;
  gotas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  escena.add(gotas);
  const eje = new T.Object3D();
  return (t: number) => {
    for (let i = 0; i < gotas.count; i++) {
      const col = i % 3, a = i * 0.649 + t;
      const y = ((i * 3.11 + t * (0.32 + (i % 5) * 0.042)) % 6) - 0.24;
      const d = (0.024 + 0.039 * (sin(i * 5.51) + 1)) * T.MathUtils.smoothstep(y, 0, 0.89);
      eje.position.set([-4.78, -0.432, 4.93][col] + sin(a) * 0.121 + 0.065 * y, y, -1.5 + cos(a) * 0.224);
      eje.scale.set(d, 1.16 * d, d);
      eje.updateMatrix();
      gotas.setMatrixAt(i, eje.matrix);
    }
    gotas.instanceMatrix.needsUpdate = true;
  };
}

export function escenaFotosub() {
  const escena = new T.Scene();
  escena.background = new T.Color('#137e9b');
  escena.fog = new T.Fog('#0a9eb2', 25.82, 32.9);
  const camara = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 90);
  camara.position.set(0, sin(INMERSION) * 26, cos(INMERSION) * 26);
  camara.lookAt(0, 0, 0);
  const sol = new T.DirectionalLight('#fff2d6', 2.69);
  sol.position.set(-4.33, 10.83, 3.47);
  sol.castShadow = true;
  sol.shadow.mapSize.set(512, 512);
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 6.28, bottom: -6.28, far: 35 });
  sol.shadow.normalBias = 0.018;
  sol.shadow.radius = 1.63;
  sol.shadow.autoUpdate = false;
  const contra = new T.DirectionalLight('#6bd7ff', 1.82);
  contra.position.set(1, 3, -9);
  escena.add(sol, contra, new T.HemisphereLight('#d5faff', '#adcace', 1.81));

  arrecife(escena);
  const reloj = { value: -1 }, subir = burbujas(escena);
  const peces = ESPECIES.map(pezDeLaBocana);
  for (const pez of peces) {
    pez.grupo.traverse(o => { if (o instanceof T.Mesh) o.castShadow = true; });
    escena.add(pez.grupo);
  }
  escena.traverse(o => {
    if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial) bajoElAgua(o.material, reloj);
  });

  function pintar(vista: Vista, w: number, h: number, centroY: number, marco: number) {
    const { x, v, t, lente } = vista;
    const escala = marco / LENTES[lente];
    camara.left = x - w / (2 * escala);
    camara.right = x + w / (2 * escala);
    camara.top = v + centroY / escala;
    camara.bottom = camara.top - h / escala;
    camara.updateProjectionMatrix();
    if (reloj.value !== t) {
      reloj.value = t;
      sol.shadow.needsUpdate = true;
      for (const pez of peces) pez.actualizar(t);
      subir(t);
    }
    return escala;
  }
  return {
    escena, camara, pintar,
    marco: (w: number, altoLibre: number) => Math.max(1, Math.min(0.74 * w, altoLibre * 0.82 / ALTO_FOTO)),
    destruir() { sol.shadow.dispose(); contra.shadow.dispose(); desmontarPiezas(escena); },
  };
}
