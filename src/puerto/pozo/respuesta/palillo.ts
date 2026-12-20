import * as T from 'three';
import type { Timbre } from '../../../sistemas/ToqueDelPozo';
import { grupo, caoba, nogal, tea, junco, type TallerSalon } from '../../pena/madera';
import { PARCHE, tambor } from '../tambor';
const { PI, cos, sin, min, max, hypot } = Math;

/** El punto tocado modifica el ataque. Con teclado se asigna
 * un punto de la piel a cada uno de los tres timbres. */
export function palillo(o: TallerSalon, g: T.Group) {
  const { p, cilindro, taza, aro, unir } = o;
  const { caja, parche, piel } = tambor(o, g);
  const golpe = piel.material.clone();
  golpe.emissive.set('#ff9237');
  piel.material = golpe;
  // Dos círculos pintados. El aro blanco se cierra hacia el central.
  const plantilla = grupo(parche);
  p('#9c5330', 0, 0.003, 0, 0.53, 0.53, 0.144, aro, PI / 2);
  p('#ba6837', 0, 0.005, 0, 0.243, 0.243, 0.193, aro, PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    p('#b96b35', 0.225 * cos(a), 0.004, 0.225 * sin(a), 0.023, 0.008, 0.021, cilindro);
  }
  unir(plantilla);
  const aviso = new T.Mesh(
    new T.RingGeometry(0.408, 0.5, 39),
    new T.MeshBasicMaterial({ color: '#fffab3', side: T.DoubleSide }),
  );
  aviso.rotation.x = -PI / 2;
  aviso.position.y = 0.016;
  parche.add(aviso);
  const palo = grupo(caja);
  const largo = 0.494;
  p(nogal, 0, largo / 2, 0, 0.03, largo + 0.092, 0.032, cilindro);
  p(tea, 0, -0.013, 0, 0.046, 0.169, 0.049, cilindro);
  p('#f3b041', 0, 0.094, 0, 0.044, 0.024, 0.044, cilindro);
  p(caoba, 0, largo - 0.06, 0, 0.038, 0.071, 0.036, cilindro);
  p('#aa582c', 0, largo, 0, 0.081, 0.081, 0.081, taza);
  p(junco, 0, largo - 0.029, 0, 0.066, 0.029, 0.064, cilindro);
  p('#e68445', 0.016, 0.005, -0.026, 0.155, 0.132, 0.146, taza);
  for (let k = 0; k < 3; k++) p('#e79451', -0.011, -0.042 + k * 0.044, 0.025, 0.089, 0.057, 0.086, taza);
  p('#ffad65', -0.044, 0.014, -0.012, 0.051, 0.101, 0.063, taza, 0, 0, 0.334);
  // La muñeca asoma por la bocamanga de la camisa. El antebrazo
  // acompaña al palo hacia la esquina inferior derecha del encuadre.
  o.viga('#c86a3b', [0.051, -0.017, -0.021], [0.129, -0.108, -0.011], 0.122, 0.107, cilindro);
  o.viga('#f9c447', [0.07, -0.04, -0.017], [0.099, -0.078, -0.013], 0.15, 0.145, cilindro);
  unir(palo);
  const manga = grupo(caja),
    puño = grupo(caja);
  const tela = new T.CylinderGeometry(0.535, 0.493, 1, 12, 6);
  p('#24625c', 0, 0.5, 0, 0.191, 1, 0.196, tela);
  tela.dispose();
  unir(manga);
  p('#419882', 0, 0.051, 0, 0.213, 0.093, 0.216, cilindro);
  p('#ffd279', 0, 0.011, 0, 0.199, 0.019, 0.204, cilindro);
  unir(puño);
  const codo = new T.Vector3(),
    direccion = new T.Vector3();
  const d = new T.Vector3(),
    eje = new T.Vector3(0, 0, 1),
    y = new T.Vector3(0, 1, 0);
  const punto = new T.Vector3();
  let punteria = false;
  function apuntar(local?: T.Vector3): Timbre | undefined {
    punteria = !!local;
    if (!local) return;
    const r = hypot(local.x, local.z);
    punto.set(local.x, 0, local.z).multiplyScalar(min(1, 0.234 / max(0.001, r)));
    return r < 0.115 ? 'grave' : r < 0.217 ? 'abierto' : 'seco';
  }
  function colocar(timbre: Timbre, f: number, radio: number, aire: boolean, quieto: boolean, activo: boolean) {
    if (!punteria)
      punto.set(
        timbre === 'grave' ? -0.013 : timbre === 'abierto' ? -0.136 : -0.204,
        0,
        timbre === 'grave' ? 0.014 : 0.083,
      );
    const alzar = quieto ? 1 : 1 - f;
    d.set(-0.913, -0.242, -0.267).normalize();
    palo.position.set(punto.x, PARCHE + 0.041, punto.z).addScaledVector(d, -largo);
    palo.position.y += 0.057 * alzar;
    d.applyAxisAngle(eje, -0.649 * alzar);
    palo.quaternion.setFromUnitVectors(y, d);
    puño.position.set(0.086, -0.071, -0.011).applyQuaternion(palo.quaternion).add(palo.position);
    manga.position.copy(puño.position);
    codo.set(1.678, 0.186, 1.941);
    direccion.subVectors(codo, manga.position);
    manga.scale.y = direccion.length();
    manga.quaternion.setFromUnitVectors(y, direccion.normalize());
    puño.quaternion.copy(manga.quaternion);
    golpe.emissiveIntensity = f * 1.152;
    aviso.visible = radio > 0;
    aviso.scale.setScalar(quieto ? 0.388 : radio);
    aviso.material.color.setHex(aire ? 0x326072 : activo ? 0xffffa7 : 0x9a462c);
  }
  colocar('grave', 0, 0, false, false, false);
  return { caja, parche, palo, piel, apuntar, colocar };
}
