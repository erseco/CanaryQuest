import * as T from 'three';
import { BORDE, RADIO, VUELO, type PescaEspigon } from '../../sistemas/PescaEspigon';
import type { persona } from '../persona';
import { tallerDePiezas } from '../piezas';

const AGUA = -0.84;
type Viajero = ReturnType<typeof persona>;

/** El lance ocupa el agua de la maqueta. No necesita otra escena ni otro contexto. */
export function aparejo(exterior: T.Group, viajero: Viajero, camara: T.PerspectiveCamera) {
  const grupo = new T.Group();
  grupo.name = 'Pesca en el espigón';
  exterior.add(grupo);
  const { pieza, bola, reunir } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.5, 1, 8);
  const boya = new T.Group(), pez = new T.Group(), cola = new T.Group(), corcho = new T.Group();
  grupo.add(boya, pez, corcho);
  boya.name = 'Boya';
  pez.name = 'Vieja';
  pieza('#fff5c3', 0, 0, 0, 0.188, 0.25, 0.188, bola);
  pieza('#e74124', 0, 0.08, 0, 0.2, 0.165, 0.2, bola);
  pieza('#3e3024', 0, 0.17, 0, 0.037, 0.22, 0.037, poste);
  pieza('#ffca48', 0, 0.27, 0, 0.083, 0.123, 0.083, bola);
  reunir(boya, false);
  pieza('#d58b39', 0, 0, 0, 0.063, 0.063, 0.53);
  pieza('#1d4a56', 0, 0, -0.215, 0.08, 0.08, 0.13);
  pieza('#364859', 0, -0.083, -0.067, 0.132, 0.13, 0.13, poste, 0, 0, Math.PI / 2);
  pieza('#efba55', -0.071, -0.083, -0.067, 0.079, 0.024, 0.079, poste, 0, 0, Math.PI / 2);
  reunir(corcho);
  const rojo = '#e05546';
  pieza(rojo, 0, 0, 0, 0.273, 0.292, 0.678, new T.IcosahedronGeometry(0.5, 1));
  pieza('#869490', 0, 0.098, 0.065, 0.252, 0.115, 0.242, bola);
  pieza('#ffbf43', 0, 0.061, -0.14, 0.226, 0.096, 0.137, bola);
  pieza('#ffedbf', 0, -0.022, 0.323, 0.094, 0.072, 0.073, bola);
  for (const lado of [-1, 1]) {
    pieza('#f3c23e', lado * 0.09, 0.054, 0.21, 0.058, 0.059, 0.059, bola);
    pieza('#152838', lado * 0.1, 0.061, 0.218, 0.041, 0.041, 0.041, bola);
    pieza('#879d9c', lado * 0.141, 0.018, 0.012, 0.14, 0.045, 0.203, bola, -0.14, -lado * 0.61);
  }
  reunir(pez, false);
  cola.position.z = -0.248;
  pieza(rojo, 0, 0, -0.117, 0.165, 0.156, 0.24, bola);
  pieza('#ce5237', 0, 0, -0.19, 0.254, 0.104, 0.16, bola);
  reunir(cola, false);
  pez.add(cola);

  // Lajas y algas junto al bajo, a ras de agua para que se lean entre los reflejos.
  const roca = new T.Group();
  for (const [x, z, r] of [[30.77, 9.41, 0.79], [30.9, 10.1, 0.51], [30.42, 9, 0.43],
    [28.58, 11.81, 0.67], [28.1, 11.49, 0.33], [29.73, 12.26, 0.37], [30.25, 12.34, 0.25]]) {
    pieza('#1c6668', x, AGUA, z, 2.4 * r, 0.035, 1.72 * r, bola);
    pieza('#376e67', x, AGUA, z, 1.98 * r, 0.107, 1.39 * r, bola);
    for (let j = 0; j < 5; j++) {
      const lado = Math.sin(j * 2.4);
      pieza(j % 2 ? '#579073' : '#3a8261', x + lado * r * 0.77, AGUA + 0.046, z + Math.cos(j) * r * 0.4,
        0.14, 0.086, 0.43, bola, 0.19, lado);
    }
  }
  reunir(roca, false);
  grupo.add(roca);
  const anillo = new T.RingGeometry(0.96, 1, 48);
  function aro(color: string) {
    const m = new T.Mesh(anillo, new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    grupo.add(m);
    return m;
  }
  const zona = aro('#fff7c5'), mira = aro('#ffbd51');
  const ondas = [aro('#ffffff'), aro('#d2fff5'), aro('#b8fff6')];
  const varilla = new T.BoxGeometry(1, 1, 1);
  function hilo(n: number, color: string) {
    const m = new T.InstancedMesh(varilla, new T.MeshBasicMaterial({ color }), n);
    m.frustumCulled = false;
    grupo.add(m);
    return m;
  }
  const cana = hilo(7, '#75512e'), sedal = hilo(14, '#fff4bd');
  const parte = new T.Object3D();
  const mano = new T.Vector3(), punta = new T.Vector3(), pos = new T.Vector3(), anterior = new T.Vector3();
  const rumbo = new T.Vector3(), blanco = new T.Vector3(), posAnterior = new T.Vector3();
  function tramo(malla: T.InstancedMesh, i: number, ancho: number) {
    parte.position.lerpVectors(anterior, pos, 0.5);
    parte.scale.set(ancho, ancho, anterior.distanceTo(pos) + 0.001);
    parte.lookAt(pos);
    parte.updateMatrix();
    malla.setMatrixAt(i, parte.matrix);
    anterior.copy(pos);
  }

  const ray = new T.Raycaster(), cursor = new T.Vector2(), plano = new T.Plane(new T.Vector3(0, 1, 0), -AGUA);
  const diana = new T.Vector3();
  return {
    apuntar(lance: PescaEspigon, px: number, py: number) {
      ray.setFromCamera(cursor.set(2 * px - 1, 1 - 2 * py), camara);
      if (ray.ray.intersectPlane(plano, diana)) lance.apuntar(diana.x, diana.z);
    },
    dibujar(lance: PescaEspigon, t: number, recogiendo: boolean, reducir: boolean) {
      // En vertical el sedal baja por la pantalla. En horizontal cruza de izquierda a derecha.
      const estrecho = camara.aspect < 0.96;
      if (estrecho) {
        const radio = Math.max(1.16, 0.54 / camara.aspect);
        camara.position.set(28 + 9.55 * radio, 9.15 * radio, 10.77);
        camara.lookAt(28.7, -0.21, 10.6);
      } else {
        const radio = Math.min(1.13, Math.max(0.965, 1.3 / camara.aspect));
        camara.position.set(28.5 + 2.85 * radio, 7.1 * radio, 10.6 + 8.6 * radio);
        camara.lookAt(28.48, -0.52, 10.85);
      }
      camara.updateMatrixWorld();
      const f = lance.fase;
      const apuntando = f === 'apuntar';
      const vuelo = f === 'lanzar' ? Math.min(1, lance.reloj / VUELO) : 1;
      const tiron = lance.tira && !reducir;
      const aire = reducir ? 0 : Math.sin(t * 3);
      const impulso = f === 'lanzar' && !reducir ? Math.sin(Math.PI * Math.min(1, vuelo * 2)) : 0;
      const izar = f === 'captura' ? T.MathUtils.smoothstep(lance.reloj, 0, 0.59) : 0;
      const evento = f === 'recoger' || f === 'captura';
      const cerca = f === 'esperar' ? T.MathUtils.smoothstep(lance.reloj, 0, 1.49) : 1;
      const oleaje = reducir ? 0 : 0.045 * aire;
      const vaiven = evento && !reducir ? Math.sin(t * (tiron ? 7 : 3.8)) * (tiron ? 0.46 : 0.21) * lance.fraccion : 0;
      blanco.set(
        BORDE.x + (lance.mira.x - BORDE.x) * lance.fraccion,
        AGUA + 0.075 + oleaje + 1.19 * izar,
        BORDE.z + (lance.mira.z - BORDE.z) * lance.fraccion + vaiven,
      );

      const objetivo = Math.atan2(blanco.x - viajero.position.x, blanco.z - viajero.position.z);
      viajero.rotation.y = objetivo;
      const tensar = lance.tension * 0.79 + impulso + izar * 0.8;
      viajero.pescar(mano, tensar, recogiendo && !reducir ? Math.sin(t * 14) : 0);
      rumbo.set(Math.sin(objetivo), 0, Math.cos(objetivo));
      const alzar = 0.38 + impulso * 1.2 + 0.58 * izar + 0.17 * lance.tension + 0.022 * aire;
      corcho.position.copy(mano);
      corcho.rotation.set(-alzar, objetivo, 0, 'YXZ');
      anterior.copy(mano);
      for (let i = 0; i < cana.count; i++) {
        const u = (i + 1) / cana.count;
        pos.copy(mano).addScaledVector(rumbo, Math.cos(alzar) * 1.92 * u);
        pos.y += Math.sin(alzar) * 1.92 * u - lance.tension * 0.91 * u * u;
        tramo(cana, i, 0.055 - 0.023 * u);
      }
      cana.instanceMatrix.needsUpdate = true;
      punta.copy(pos);
      const colgar = apuntando || f === 'fuera' || f === 'suelta';
      const recorrido = colgar ? 0 : T.MathUtils.smoothstep(vuelo, 0.24, 1);
      boya.position.lerpVectors(punta, blanco, recorrido);
      boya.position.y += (recorrido - 1) * 0.74 + Math.sin(recorrido * Math.PI) * 1.28;
      if (f === 'picada' || evento) boya.position.y -= 0.185;
      boya.rotation.z = evento ? 0.76 : 0.13 * aire;
      for (let i = 0; i < sedal.count; i++) {
        const u = (i + 1) / sedal.count;
        pos.lerpVectors(punta, boya.position, u);
        pos.y -= Math.sin(u * Math.PI) * (1 - lance.tension) * 0.23 * recorrido;
        tramo(sedal, i, 0.018);
      }
      sedal.material.color.set(lance.tension > 0.68 ? '#ff633e' : '#fff4bd');
      sedal.instanceMatrix.needsUpdate = true;

      zona.visible = mira.visible = apuntando;
      zona.scale.setScalar(RADIO);
      zona.position.set(lance.banco.x, AGUA + 0.112, lance.banco.z);
      zona.material.opacity = 0.6 + aire * 0.14;
      mira.scale.setScalar(0.32 + aire * 0.025);
      mira.position.set(lance.mira.x, AGUA + 0.147, lance.mira.z);
      mira.material.color.set(lance.cerca ? '#ffdc72' : '#ff8756');
      const nadar = f === 'apuntar' || f === 'lanzar' || f === 'fuera' || f === 'suelta';
      posAnterior.copy(pez.position);
      pez.position.set(lance.banco.x, AGUA + 0.147, lance.banco.z);
      if (!nadar) {
        pez.position.lerp(blanco, cerca);
        pez.position.y += 0.08 * cerca;
      }
      if (f === 'suelta') pez.position.lerpVectors(blanco, pez.position, T.MathUtils.smoothstep(lance.reloj, 0, 0.54));
      if (pez.position.distanceToSquared(posAnterior) > 0.000001) {
        const destino = Math.atan2(pez.position.x - posAnterior.x, pez.position.z - posAnterior.z);
        pez.rotation.y = evento ? -Math.PI / 2 + vaiven : destino;
      }
      pez.rotation.x = -1.08 * izar;
      pez.rotation.z = -0.54 * (1 - izar) + 0.1 * aire;
      cola.rotation.y = reducir ? 0 : Math.sin(t * (tiron ? 21 : 10)) * 0.49;
      for (let i = 0; i < ondas.length; i++) {
        const m = ondas[i];
        m.visible = i < lance.ondas && f !== 'captura';
        const k = reducir ? i / 3 : (t * (tiron ? 1.47 : 0.84) + i / 3) % 1;
        m.scale.setScalar(0.21 + k * (tiron ? 0.78 : 0.54));
        m.material.opacity = 1 - k * 0.89;
        m.position.set(blanco.x, AGUA + 0.13, blanco.z);
      }
    },
    destruir() {
      grupo.removeFromParent();
      const geometrias = new Set<T.BufferGeometry>(), materiales = new Set<T.Material>();
      grupo.traverse(o => {
        if (o instanceof T.InstancedMesh) o.dispose();
        if (o instanceof T.Mesh) {
          geometrias.add(o.geometry);
          materiales.add(o.material);
        }
      });
      geometrias.forEach(g => g.dispose());
      materiales.forEach(m => m.dispose());
    },
  };
}
