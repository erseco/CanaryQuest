import * as T from 'three';
import type { RespuestaFonda } from '../../../sistemas/RespuestaFonda';
import { grupo, junco, type TallerSalon } from '../../pena/madera';
const { PI, cos, sin, min, max } = Math;

/** El patrón cuelga en ocho medallones. El golpe se lee como punto
 * y la respiración como raya, también sin distinguir los colores. */
export function cordon(o: TallerSalon, g: T.Group) {
  const { p, cilindro, cubo, unir } = o;
  const raiz = grupo(g, 0, 2.035, -0.412);
  const cara = new T.CylinderGeometry(0.136, 0.136, 0.047, 24).rotateX(PI / 2);
  const punto = new T.CylinderGeometry(0.062, 0.062, 0.032, 20).rotateX(PI / 2);
  const raya = new T.BoxGeometry(0.152, 0.034, 0.033);
  const aro = new T.TorusGeometry(0.129, 0.012, 6, 24);
  const color = (c: string) => new T.MeshBasicMaterial({ color: c });
  const claro = color('#fff2cd'),
    oscuro = color('#162f3d'),
    toque = color('#ffbf43'),
    golpe = color('#9c4221'),
    espera = color('#214758'),
    bien = color('#17654e'),
    error = color('#ae3228');
  const piezas = Array.from({ length: 8 }, () => {
    const base = grupo(raiz),
      disco = grupo(base);
    const placa = new T.Mesh(cara, espera);
    const signo = new T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>(punto, claro);
    signo.position.z = 0.044;
    disco.add(placa, signo);
    const x = grupo(disco);
    for (const a of [-1, 1]) p('#fff5d4', 0, 0, 0.063, 0.149, 0.034, 0.033, cubo, 0, 0, (a * PI) / 4);
    unir(x);
    const v = grupo(disco);
    p('#fff5d4', -0.037, -0.014, 0.063, 0.086, 0.036, 0.03, cubo, 0, 0, -0.741);
    p('#fff5d4', 0.025, 0.006, 0.063, 0.144, 0.036, 0.031, cubo, 0, 0, 0.879);
    unir(v);
    // Clavija y presilla.
    p('#723e26', 0, 0.112, -0.031, 0.033, 0.112, 0.03);
    p(junco, 0, 0.132, 0.029, 0.035, 0.038, 0.043, cilindro, PI / 2);
    unir(base);
    return { placa, signo, base, x, v, disco };
  });
  const marco = new T.Mesh(aro, claro);
  marco.position.z = 0.055;
  raiz.add(marco);
  p('#ffb338', 0, 0.161, 0, 0.115, 0.115, 0.051, cubo, 0, 0, PI / 4);
  p('#fff8d5', 0, 0.162, 0.026, 0.057, 0.057, 0.024, cubo, 0, 0, PI / 4);
  const cursor = grupo(raiz);
  unir(cursor);
  const medal = (k: number, l: number) => (k - (l - 1) * 0.5) * min(0.406, 2.449 / (l - 1));
  function mostrar(j: RespuestaFonda) {
    const l = j.notas.length;
    const activo = (j.parte === 'eco' || j.parte === 'nela') && j.punto >= 0 && j.punto < l;
    for (const [i, { placa, signo, base, x, v, disco }] of piezas.entries()) {
      base.visible = i < l;
      if (i >= l) continue;
      base.position.x = medal(i, l);
      const m = j.marcas[i],
        si = m === 'bien' || m === 'aire',
        mal = m === 'sobra' || m === 'falta';
      const late = activo && i === j.punto;
      const suena = j.parte === 'nela' && i <= j.muestra;
      placa.material = si ? bien : mal ? error : late ? toque : suena ? bien : j.notas[i] ? golpe : espera;
      signo.material = late ? oscuro : claro;
      signo.geometry = j.notas[i] ? punto : raya;
      signo.visible = !(si || mal);
      v.visible = si;
      x.visible = mal;
      const avance = j.reducido || !late ? 0 : sin(PI * j.avance);
      disco.scale.setScalar(1 + avance * 0.103);
      disco.rotation.z = mal && !j.reducido ? 0.081 * sin(j.t * 7) : 0;
      disco.position.y = 0.018 * avance;
    }
    cursor.visible = marco.visible = activo;
    if (activo) {
      cursor.position.x = marco.position.x = medal(j.punto, l);
      cursor.position.z = 0.089;
      marco.scale.setScalar(j.reducido ? 1.09 : 1.074 + 0.103 * sin(PI * j.avance));
    }
  }
  // Las dos geometrías y todos los colores pueden quedar fuera de
  // la escena al cerrarla en mitad del ejemplo.
  return {
    mostrar,
    cerrar: () => {
      punto.dispose();
      raya.dispose();
      for (const m of [claro, oscuro, toque, golpe, espera, bien, error]) m.dispose();
    },
  };
}

/** Flores de papel que caen al rematar cada verso. */
export function flores(o: TallerSalon, g: T.Group) {
  const { p, unir, bola } = o;
  const fiesta = grupo(g);
  const flores = Array.from({ length: 7 }, (_, i) => {
    const flor = grupo(fiesta);
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3;
      p(i % 3 ? '#fb7435' : '#ffd072', 0.067 * cos(a), 0.067 * sin(a), 0, 0.072, 0.089, 0.055, bola, 0, 0, a);
    }
    p('#ffe788', 0, 0, 0.017, 0.089, 0.087, 0.063, bola);
    unir(flor);
    return flor;
  });
  return (t: number, reducido: boolean) => {
    fiesta.visible = t >= 0 && t < 1.84;
    if (!fiesta.visible) return;
    for (const [i, flor] of flores.entries()) {
      const u = reducido ? 0.77 : max(0, t - i * 0.046);
      const x = -1.194 + 0.387 * i;
      flor.position.set(x + 0.094 * sin(3 * u + i), 0.803 + (3.416 + 0.541 * cos(i * 4)) * u - 2.875 * u * u, 0.635);
      flor.scale.setScalar(min(1, u * 7, max(0, 1.56 - u) * 4));
      flor.rotation.set(0.419 * sin(i + u * 4), 0.724 * cos(i + u * 5), u * 2.569 + i);
    }
  };
}
