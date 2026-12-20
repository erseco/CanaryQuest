import * as T from 'three';
const { min, max, sin, cos, tan, PI, hypot } = Math;
const { clamp } = T.MathUtils;

// Una toma describe el ojo, el punto de interés y los dos semiejes que
// deben caber entre el título y el texto, tanto en vertical como apaisado.
type Toma = readonly [number, number, number, number, number, number, number, number];
export type Galeria = readonly (readonly [Toma, Toma])[];
export function camaraGaleria(pares: Galeria, giros: readonly number[]) {
  let arriba = 0,
    abajo = 0;
  let perro: T.Group | undefined, gato: T.Group | undefined;
  const esquina = new T.Vector3();
  function mascotas(can?: T.Group, felino?: T.Group) {
    perro = can;
    gato = felino;
  }
  function marco(cab: number, pie: number) {
    arriba = cab;
    abajo = pie;
  }
  function mirar(
    c: T.PerspectiveCamera,
    pos: T.Vector3,
    angulo: number,
    distancia: number,
    i: number,
    segunda: boolean,
    w: number,
    h: number,
  ) {
    const real = abajo > arriba + 24 && abajo <= h;
    const cab = real ? arriba : h * 0.114,
      pie = real ? abajo : h * (i >= 0 ? 0.644 : 0.786);
    const hueco = max(21, pie - cab - 16);
    let dx = 0,
      dy = (h - pie - cab) * 0.5;
    const focal = tan((c.fov * PI) / 360);
    let zoom: number;
    if (i < 0) {
      const radio = 6.273,
        a = angulo * 0.49;
      const x = pos.x * 0.72 + radio * sin(a),
        z = pos.z + radio * cos(a),
        y = pos.y + 5.918;
      c.position.set(x, y, z);
      c.lookAt(pos.x, pos.y + 0.909, pos.z - 0.299);
      const d = hypot(x - pos.x, z - pos.z + 0.299, y - pos.y - 0.909);
      zoom = ((focal * d * min((0.94 * w) / 2.368, hueco / 1.981)) / h) * clamp(28.5 / distancia, 0.719, 1.264);
      if (perro?.visible || gato?.visible) {
        // Al subir, el último acompañante queda más abajo y más cerca
        // de la cámara. Ajustar el encuadre con sus patas y sus orejas.
        c.updateMatrixWorld();
        let izq = 0,
          der = 0,
          alto = 0,
          bajo = 0;
        function incluir(p: T.Vector3, r: number, h: number) {
          for (let k = 0; k < 8; k++) {
            esquina
              .set(p.x + (k & 1 ? r : -r), p.y + (k & 2 ? h : -0.078), p.z + (k & 4 ? r : -r))
              .applyMatrix4(c.matrixWorldInverse);
            const x = -esquina.x / esquina.z,
              y = -esquina.y / esquina.z;
            izq = min(izq, x);
            der = max(der, x);
            bajo = min(bajo, y);
            alto = max(alto, y);
          }
        }
        incluir(pos, 0.437, 1.755);
        if (perro?.visible) incluir(perro.position, 0.636, 1.136);
        if (gato?.visible) incluir(gato.position, 0.574, 0.943);
        const ancho = w * 0.928,
          altoUtil = hueco * 0.961;
        const escala = min((zoom * h) / (2 * focal), ancho / (der - izq), altoUtil / (alto - bajo));
        // Conservar el centro habitual hasta llegar al margen útil.
        zoom = (escala * 2 * focal) / h;
        dx = clamp(0, der * escala - ancho / 2, izq * escala + ancho / 2);
        dy += clamp(0, -bajo * escala - altoUtil / 2, -alto * escala + altoUtil / 2);
      }
    } else {
      const [x, y, z, u, v, b, semi, alto] = pares[i][Number(segunda)];
      const a = angulo * (giros[i] ?? 0.427);
      c.position.set(u + (x - u) * cos(a) + (z - b) * sin(a), y, b + (z - b) * cos(a) - (x - u) * sin(a));
      c.lookAt(u, v, b);
      const d = hypot(x - u, y - v, z - b);
      zoom = ((focal * d * min((0.91 * w) / semi, (0.907 * hueco) / alto)) / h) * clamp(28.5 / distancia, 0.82, 1.15);
    }
    if (
      !c.view?.enabled ||
      c.view.fullWidth !== w ||
      c.view.fullHeight !== h ||
      c.view.offsetX !== dx ||
      c.view.offsetY !== dy ||
      c.zoom !== zoom
    ) {
      c.zoom = zoom;
      c.setViewOffset(w, h, dx, dy, w, h);
    }
  }
  return { mirar, marco, mascotas };
}
