import * as T from 'three';
import { grupo, nogal, tea, junco, cal, caoba, type TallerSalon } from '../../pena/madera';
const { PI, cos, sin } = Math;

/** Banco, tablado bajo, rombos y ventanuco de la fonda.
 * Los laterales se prolongan para pantallas muy alargadas. */
export function tablado(o: TallerSalon, g: T.Group) {
  const { cubo, cilindro, bola, aro, p, maceta, unir, azar } = o;
  const verde = '#186665',
    rojo = '#b4412a';
  const base = grupo(g);
  p('#673a32', 0, -0.249, 1.387, 42, 0.16, 17.509);
  for (let i = 0; i < 38; i++) {
    const c = ['#b9633e', '#d4854c', '#bb6d46', '#aa6240'][i % 4];
    p(c, (i - 18.5) * 0.436, -0.139, 2.112, 0.429, 0.113, 10.448);
  }
  // Tablas del escenario, incrustaciones de concha y alfombra.
  p(caoba, 0, -0.016, -0.921, 7.333, 0.128, 2.024);
  p(tea, 0, 0.048, -0.922, 7.417, 0.075, 2.103);
  p(junco, 0, 0.03, 0.142, 7.359, 0.046, 0.021);
  p('#983722', 0, 0.094, -0.434, 2.894, 0.015, 1.084);
  for (const x of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      p(i === 1 ? '#318682' : '#fff2bb', x * (1.201 + i * 0.09), 0.109, -0.434, 0.064, 0.013, 1.084);
  }
  p(verde, 0, 1.98, -2.159, 36, 13, 0.131);
  p('#f3cb92', 0, 3.856, -2.065, 42, 5.871, 0.099);
  p('#ffe4a8', 0, 0.966, -1.993, 27, 0.114, 0.14);
  p('#2e8778', 0, 0.817, -1.982, 29, 0.117, 0.127);
  p('#103f42', 0, 0.236, -1.957, 27, 0.141, 0.182);
  for (let j = 0; j < 52; j++) {
    const x = (j - 25.5) * 0.284;
    p('#135353', x, 0.541, -2.071, 0.009, 0.472, 0.054);
    p(j % 2 ? '#e58337' : junco, x, 0.84, -1.911, 0.071, 0.071, 0.012, cubo, 0, 0, PI / 4);
  }
  for (const s of [-1, 1]) {
    const x = s * 2.237;
    p(nogal, x, 1.611, -1.876, 0.183, 3.038, 0.251);
    p(tea, x, 1.682, -1.769, 0.143, 3.24, 0.083);
    for (const h of [0.26, 0.449, 2.697]) p('#773822', x, h, -1.841, 0.294, 0.105, 0.342);
    o.viga(nogal, [x, 2.439, -1.796], [x - s * 0.574, 2.975, -1.796], 0.136);
  }
  p(nogal, 0, 3.046, -1.813, 24, 0.202, 0.392);
  p(tea, 0, 2.911, -1.792, 24, 0.101, 0.462);
  // Postigo azul. El mar desciende hacia el oeste.
  const x = 0.775;
  p(nogal, x, 1.667, -1.976, 1.397, 1.334, 0.16);
  p('#6fc7de', x, 1.663, -1.882, 1.237, 1.146, 0.053);
  p('#297b8d', x, 1.28, -1.847, 1.237, 0.377, 0.027);
  p('#ffd987', x + 0.273, 1.69, -1.833, 0.248, 0.251, 0.033, cilindro, PI / 2);
  for (let i = 0; i < 12; i++)
    p('#9cd7cf', x + azar() * 0.94 - 0.463, 1.125 + azar() * 0.323, -1.827, 0.054 + azar() * 0.178, 0.027, 0.02);
  for (const s of [-1, 1]) {
    p('#217063', x + 0.859 * s, 1.679, -1.863, 0.377, 1.179, 0.093);
    for (const h of [1.223, 2.013]) p('#338c77', x + 0.86 * s, h, -1.802, 0.398, 0.081, 0.066);
  }
  p(tea, x, 1.019, -1.858, 1.557, 0.137, 0.263);
  // Cuatro azulejos y una planta de geranio junto al banco.
  for (const s of [-1, 1])
    for (const a of [-1, 1]) {
      const x = -1.118 + s * 0.261,
        y = 1.647 + a * 0.27;
      p('#e89b49', x, y, -1.952, 0.452, 0.458, 0.133);
      p(cal, x, y, -1.876, 0.37, 0.382, 0.041);
      p(verde, x, y, -1.849, 0.206, 0.206, 0.025, cubo, 0, 0, PI / 4);
      p('#f3ac3f', x, y, -1.818, 0.095, 0.089, 0.025, cilindro, PI / 2);
    }
  for (const x of [-1.888, 1.837]) {
    o.sombra(x, -1.242, 0.888, 0.838);
    p('#953a25', x, 0.366, -1.242, 0.621, 0.562, 0.619, maceta);
    p('#f37c31', x, 0.644, -1.242, 0.672, 0.109, 0.661, cilindro);
    p(junco, x, 0.551, -1.242, 0.577, 0.024, 0.588, cilindro);
    for (let j = 0; j < 14; j++) {
      const a = j * 2.394,
        r = 0.316 * azar(),
        u = x + 0.977 * r * sin(a),
        v = -1.242 + r * cos(a);
      p(
        j % 3 ? '#3e803c' : '#94ad39',
        u,
        0.713 + azar() * 0.146,
        v,
        0.301,
        0.415,
        0.238,
        bola,
        0.49 * sin(a),
        a,
        -0.74 * cos(a),
      );
      if (j % 2 === 0) {
        const h = 1.042 + 0.187 * azar();
        p('#539245', u, 0.873, v, 0.033, 0.42, 0.033, cilindro);
        for (let k = 0; k < 5; k++)
          p(
            j % 4 ? rojo : '#ee6033',
            u + 0.075 * sin(k * PI * 0.4),
            h + 0.082 * cos(k * PI * 0.4),
            v + 0.017,
            0.117,
            0.12,
            0.099,
            bola,
          );
        p(junco, u, h, v + 0.086, 0.097, 0.083, 0.061, bola);
      }
    }
  }
  // El cordón de las notas queda por delante del decorado.
  p('#542d25', 0, 2.085, -0.697, 2.951, 0.447, 0.104);
  p('#8c4b26', 0, 2.069, -0.62, 2.863, 0.415, 0.066);
  p('#422931', 0, 2.031, -0.577, 2.798, 0.336, 0.037);
  for (const x of [-1.466, 1.466]) p(junco, x, 2.08, -0.616, 0.066, 0.074, 0.044, cilindro, PI / 2);
  p('#52292d', 0, 2.169, -0.454, 7.027, 0.023, 0.023, cilindro, 0, 0, PI / 2);
  for (const s of [-1, 1]) {
    p('#be692c', s * 1.554, 2.168, -0.454, 0.129, 0.124, 0.048, aro);
  }
  unir(base);
  const olas = grupo(g, x, 1.292, -1.79);
  for (let i = 0; i < 8; i++) p('#cdf4eb', azar() * 0.784 - 0.392, azar() * 0.269 - 0.147, 0, 0.106, 0.017, 0.023);
  unir(olas);
  const paños = [rojo, '#bf8924', verde, '#fce5b5'].map((c, i) => {
    const x = i < 2 ? -1.492 - 0.338 * i : 1.494 + (i - 2) * 0.338;
    const tela = grupo(g, x, 2.169, -0.454);
    p(c, 0, -0.184, 0, 0.281, 0.387, 0.043);
    p(junco, 0, -0.253, 0.024, 0.256, 0.023, 0.021);
    p('#7d3b27', 0, 0.017, 0.031, 0.067, 0.109, 0.055);
    unir(tela);
    return tela;
  });
  const sol = new T.DirectionalLight('#ffdfaa', 2.182);
  sol.position.set(-3.594, 5.47, 3.818);
  const lateral = new T.DirectionalLight('#ffe699', 1.731);
  lateral.position.set(3.21, 2.41, -3.15);
  g.add(sol, lateral, new T.HemisphereLight('#fff0d4', '#ceb09c', 1.909));
  return (t: number, reducido: boolean) => {
    olas.position.x = x + (reducido ? 0 : 0.103 * sin(t * 1.873));
    for (const [i, tela] of paños.entries()) {
      tela.rotation.x = reducido ? 0 : -0.131 - 0.115 * sin(t * 2.337 - i);
      tela.rotation.z = reducido ? 0 : 0.051 * cos(t * 2.337 - i);
    }
  };
}
