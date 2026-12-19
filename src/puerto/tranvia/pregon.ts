import * as T from 'three';
import { ANDENES, FLORES, type Tranvia } from '../../sistemas/Tranvia';
import { persona } from '../persona';
import { tallerDePiezas } from '../piezas';

export function pregon(escena: T.Scene) {
  const m = T.MathUtils;
  const guarda = persona(0, 0, false, 'lonja');
  const { pieza: p, reunir, bola, cubo } = tallerDePiezas();
  const poste = new T.CylinderGeometry(0.5, 0.52, 1, 16);
  p('#273541', 0, 0.161, 0.269, 0.501, 0.063, 0.323, poste);
  p('#ffc046', 0, 0.212, 0.31, 0.089, 0.092, 0.057, bola);
  p('#eaaf43', 0, 0.199, 0, 0.667, 0.038, 0.658, poste);
  reunir(guarda.cabeza);
  guarda.scale.setScalar(1.134);
  escena.add(guarda);

  const carro = new T.Group();
  const florista = persona(0, -0.974, false, 'vecina');
  carro.add(florista);
  p('#8f522b', 0, 0.546, 0, 1.123, 0.191, 1.218);
  for (const s of [-1, 1]) {
    p('#a76d38', s * 0.296, 0.731, -0.639, 0.071, 0.061, 1.118);
    p('#ce8a46', 0.521 * s, 0.709, 0, 0.097, 0.261, 1.051);
    p('#ad6038', 0, 0.709, 0.539 * s, 1.129, 0.237, 0.106);
  }
  const ruedas: T.Group[] = [];
  for (const s of [-1, 1]) {
    const rueda = new T.Group();
    rueda.position.set(s * 0.604, 0.312, 0);
    p('#543624', 0, 0, 0, 0.593, 0.115, 0.593, poste, 0, 0, Math.PI / 2);
    p('#704931', 0.063 * s, 0, 0, 0.495, 0.038, 0.495, poste, 0, 0, Math.PI / 2);
    for (let k = 0; k < 4; k++) p('#d59654', 0.097 * s, 0, 0, 0.046, 0.53, 0.053, cubo, (k * Math.PI) / 4);
    p('#ffcb6e', 0.112 * s, 0, 0, 0.109, 0.106, 0.106, bola);
    reunir(rueda);
    ruedas.push(rueda);
    carro.add(rueda);
  }
  for (let i = 0; i < 32; i++) {
    const a = i * 2.381,
      r = 0.441 * Math.sqrt(i / 31),
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    const h = 1.171 - 0.671 * r + 0.09 * Math.sin(6.141 * i);
    p('#46813b', x, 0.786, z, 0.143, h - 0.329, 0.143, bola);
    p(['#d33735', '#ffc742', '#d13d64', '#f7f6d2'][i % 4], x, h, z, 0.282, 0.242, 0.241, bola);
    p('#efb632', x, h + 0.096, z, 0.079, 0.077, 0.081, bola);
  }
  reunir(carro);
  escena.add(carro);
  poste.dispose();

  const gente = ANDENES.map((x, i) => {
    const vecina = persona(x - 2.836, -3.69, false, (['barro', 'red', 'cafetero'] as const)[i]);
    vecina.position.y = 0.158;
    escena.add(vecina);
    return vecina;
  });

  return (j: Tranvia, quieto: boolean) => {
    const t = quieto ? 0 : j.tiempo;
    const aviso = 1 - m.smoothstep(j.hueco, 2.594, 3.549) * m.smoothstep(j.distancia, 1.83, 4.27);
    const cruzando = j.fase === 'cruce' && j.guia < FLORES + 4.38;
    const avance = cruzando ? 1 : j.marcha ? Math.min(1, j.ritmo / 1.82) : 0;
    const giro = cruzando ? 1 : avance * (1 - aviso);
    guarda.rotation.y = m.lerp(-1.455, Math.PI / 2, giro);
    guarda.position.set(j.guia, 0.034, 0.088);
    guarda.caminar(j.guia * 4.68, 0.37 * avance, 0, t);
    guarda.senalar(1, (1 - giro) * (0.907 + 0.085 * Math.sin(4.137 * t)));
    const z = -3.13 + 7.631 * m.smoothstep(j.pasoCarro, 0, 1);
    carro.position.set(FLORES + 2.494, 0.041 + 0.118 * m.smoothstep(Math.abs(z), 2.68, 3.664), z);
    carro.visible = Math.abs(j.frente - FLORES) < 29;
    florista.caminar(z * 5.387, j.fase === 'cruce' ? 0.417 : 0, 0, t);
    florista.sujetar(0.731, 0, 0.285, 0);
    for (const rueda of ruedas) rueda.rotation.x = (z + 3.13) / 0.296;
    for (const [i, vecina] of gente.entries()) {
      const d = ANDENES[i] - j.frente;
      vecina.visible = Math.abs(d) < 21;
      if (!vecina.visible) continue;
      vecina.rotation.y = m.clamp(-0.119 * d, -1.05, 1.05);
      vecina.caminar(0, 0, 0, t + i);
      if (Math.abs(d) < 3.55) vecina.senalar(-1, 0.872 + 0.131 * Math.sin(6.2 * t));
    }
  };
}
