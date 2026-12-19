import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, sin } = Math;

/** Proyección de los cuatro huecos de arco. El parteluz y el travesaño
 * dejan una sombra en el terrazo. Al caer la tarde el rayo cruza la nave. */
function ventanas() {
  const grupo = new T.Group();
  const manchas: T.BufferGeometry[] = [];
  function rect(x: number, z: number, a: number, d: number) {
    const g = new T.PlaneGeometry(a, d).rotateX(-PI / 2).translate(x, 0.024, z);
    manchas.push(g.toNonIndexed());
    g.dispose();
  }
  for (let i = 0; i < 4; i++) {
    const z = -6.951 + i * 2.945;
    for (const lado of [-1, 1]) {
      rect(-0.686, z + 0.328 * lado, 1.311, 0.502);
      for (let k = 0; k < 8; k++) {
        const u = (k + 0.5) / 8;
        const ancho = 0.732 * Math.sqrt(1 - u * u);
        rect(ancho / 2 + 0.065, z + (0.084 + u * 0.512) * lado, ancho, 0.066);
      }
    }
  }
  const material = new T.MeshBasicMaterial({
    color: '#fff4b7',
    transparent: true,
    opacity: 0.553,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const huellas = new T.Mesh(mergeGeometries(manchas), material);
  manchas.forEach(g => g.dispose());
  grupo.add(huellas);
  return { grupo, material };
}

export function velas(sala: T.Group, mechas: T.Vector3[]) {
  const llama = new T.IcosahedronGeometry(0.5, 1);
  const fuego = new T.MeshBasicMaterial({ color: '#ff9f21' });
  const corazon = new T.MeshBasicMaterial({ color: '#fffbe5' });
  const mecheros = mechas.map(p => {
    const f = new T.Group();
    f.position.copy(p);
    const a = new T.Mesh(llama, fuego),
      b = new T.Mesh(llama, corazon);
    a.scale.set(0.11, 0.266, 0.109);
    a.position.y = 0.068;
    b.scale.set(0.081, 0.171, 0.087);
    b.position.set(0, 0.034, 0.041);
    f.add(a, b);
    sala.add(f);
    return f;
  });
  const sol = ventanas();
  sala.add(sol.grupo);
  const altar = new T.PointLight(0xffaf55, 2, 8.5, 1.79);
  altar.position.set(-0.244, 2.52, -4.328);
  sala.add(altar);
  let tono = 0,
    destino = 0;
  function luz() {
    return destino;
  }
  function cambiar() {
    destino = (destino + 1) % 3;
  }
  function encender(dt: number, t: number, quietud: boolean) {
    tono = quietud ? destino : T.MathUtils.damp(tono, destino, 4.118, dt);
    const atardecer = Math.min(1, tono),
      noche = Math.max(0, tono - 1);
    const solDeTarde = sin(PI * atardecer);
    sol.material.color.setRGB(1, 0.857 - 0.529 * atardecer, 0.485 - 0.337 * atardecer);
    sol.material.opacity = (0.28 + 0.122 * atardecer + 0.041 * solDeTarde) * (1 - noche);
    sol.grupo.visible = sol.material.opacity > 0.005;
    sol.grupo.position.set(-3.157 + 3.546 * atardecer, 0, -0.789 + 1.353 * atardecer);
    sol.grupo.scale.x = 1.293 + 0.532 * atardecer;
    sol.grupo.rotation.y = 0.114 - 0.494 * atardecer;
    for (const [i, f] of mecheros.entries()) {
      const fase = quietud ? 0 : t * 8.145 + i * 3;
      f.scale.y = 0.975 + 0.122 * sin(fase) + 0.055 * sin(fase * 2.5);
      f.rotation.z = 0.203 * sin(fase * 0.632);
    }
    const violeta = quietud ? 0 : 0.146 * sin(t * 9.237) + 0.168 * sin(t * 5.168);
    altar.intensity = (1.143 + atardecer * 2.76 + noche * 6.8) * (1 + 0.162 * violeta);
    return tono;
  }
  return { luz, cambiar, encender };
}
