import * as T from 'three';
import { grupo, nogal, tea, cal, caoba, junco, type TallerSalon } from '../pena/madera';
const { PI, cos, sin } = Math;

/** El postigo abre hacia fuera. La caseta de la punta se levanta a
 * la derecha y el agua sigue detrás cuando se mira desde un lado. */
export function postigo(o: TallerSalon, g: T.Group) {
  const { p, bola, cubo, cilindro, unir, azar } = o;
  const ventana = grupo(g);
  const mar = grupo(g);
  const z = -7.567;
  p('#ece1c7', 0, 0.415, z, 3.664, 0.861, 0.223);
  p('#357570', 0, 0.312, z + 0.129, 3.624, 0.652, 0.083);
  p('#be7b4c', 0, 0.726, z + 0.125, 3.652, 0.192, 0.117);
  p(nogal, 0, 0.883, z + 0.096, 3.833, 0.167, 0.569);
  p(tea, 0, 0.977, z + 0.103, 3.896, 0.047, 0.618);
  p('#ffebb9', 0, 2.994, z, 3.554, 0.679, 0.225);
  p(nogal, 0, 2.699, z + 0.069, 3.675, 0.113, 0.349);
  for (const s of [-1, 1]) {
    p('#394f48', 1.607 * s, 1.81, z, 0.171, 1.724, 0.272);
    p('#388375', 1.628 * s, 1.828, z + 0.173, 0.262, 1.691, 0.119);
    p('#245951', 1.469 * s, 1.817, z + 0.185, 0.045, 1.656, 0.153);
    for (const a of [1.046, 2.577]) p('#b9833a', 1.623 * s, a, z + 0.265, 0.329, 0.096, 0.114);
  }
  // Quinqué sobre una bandeja de esmalte. La mecha y el cristal
  // se montan por separado para que reflejen la hora elegida.
  const x = 0.987,
    b = z + 0.256;
  p('#1d4445', x, 1.029, b, 0.483, 0.044, 0.384, cilindro);
  p('#de7723', x, 1.11, b, 0.264, 0.17, 0.248, cilindro);
  p('#82402c', x, 1.19, b, 0.187, 0.052, 0.186, cilindro);
  p(caoba, x, 1.562, b, 0.218, 0.065, 0.222, cilindro);
  for (const s of [-1, 1]) p('#896246', x + s * 0.119, 1.377, b, 0.023, 0.404, 0.027);
  p('#b57744', x, 1.624, b, 0.124, 0.088, 0.128, cilindro);
  p('#ab873e', x, 1.708, b, 0.125, 0.131, 0.098, o.aro);
  unir(ventana);
  const lumbre = new T.MeshStandardMaterial({ color: '#fff4c2', emissive: '#ff912e', roughness: 0.43 });
  const vidrio = new T.Mesh(new T.SphereGeometry(0.119, 12, 8), lumbre);
  vidrio.scale.y = 1.539;
  vidrio.position.set(x, 1.369, b);
  ventana.add(vidrio);
  const luz = new T.PointLight(0xff9a38, 0, 3.127, 1.438);
  luz.position.set(x, 1.431, b + 0.391);
  ventana.add(luz);
  const raya = new T.Mesh(
    new T.PlaneGeometry(1.863, 0.073),
    new T.MeshBasicMaterial({ color: '#ffdc81', transparent: true, opacity: 0, depthWrite: false }),
  );
  raya.rotation.x = -PI / 2;
  raya.position.set(0.131, 1.003, -7.247);
  ventana.add(raya);
  const hojas = [-1, 1].map(s => {
    const hoja = grupo(ventana, s * 1.488, 1.827, z - 0.152);
    const centro = -s * 0.723;
    for (let j = 0; j < 7; j++) {
      const a = -(j + 0.5) * 0.205 * s;
      p(j % 2 ? '#296556' : '#286054', a, 0, 0, 0.199, 1.611, 0.083);
    }
    for (const alto of [-0.701, 0.675, 0.037]) {
      p('#368370', centro, alto, 0.062, 1.427, 0.118, 0.098);
      for (const a of [-0.484, 0.476]) p('#eab864', centro + a, alto, 0.127, 0.045, 0.045, 0.019, cilindro, PI / 2);
    }
    p('#60a277', -s * 1.337, 0, 0.055, 0.157, 1.613, 0.091);
    p(nogal, -s * 1.329, -0.116, 0.143, 0.073, 0.105, 0.106);
    p(junco, -s * 1.329, -0.13, 0.216, 0.128, 0.097, 0.097, bola);
    unir(hoja);
    return hoja;
  });
  // Perspectiva de la orilla más allá de la ventana.
  const horizonte = new T.Mesh(
    new T.PlaneGeometry(106, 25),
    new T.MeshBasicMaterial({ color: '#85caf1', fog: false }),
  );
  horizonte.position.set(0, 12.763, -34.336);
  mar.add(horizonte);
  const oceano = new T.Mesh(
    new T.PlaneGeometry(112, 29),
    new T.MeshStandardMaterial({ color: '#328ba1', emissive: '#0b5564', roughness: 0.573 }),
  );
  oceano.rotation.x = -PI / 2;
  oceano.position.set(0, 0.309, -21.996);
  mar.add(oceano);
  const punta = grupo(mar, -3.524, 0, 0);
  for (let i = 0; i < 57; i++) {
    const k = i * 0.381,
      x = 3.741 + azar() * 4.436;
    p(
      i % 3 ? '#44393c' : '#77604f',
      x,
      0.23 + 0.218 * azar(),
      -16.164 + cos(k) * 1.458,
      2.911,
      0.916 + azar() * 0.621,
      1.66,
      bola,
      0.381,
      i,
      0.146,
    );
  }
  p('#665247', 5.216, 0.974, -16.568, 3.013, 1.519, 1.267);
  p(cal, 5.165, 2.117, -16.599, 2.463, 1.161, 1.178);
  p('#c27b4f', 5.153, 2.73, -16.577, 2.578, 0.099, 1.278);
  p(cal, 5.996, 2.911, -16.721, 0.199, 0.427, 0.201);
  p('#458683', 4.977, 1.988, -15.986, 0.447, 0.947, 0.113);
  for (const a of [4.243, 5.851]) p('#284750', a, 2.167, -15.985, 0.366, 0.397, 0.101);
  p('#e9cc96', 5.181, 1.602, -15.86, 2.994, 0.076, 0.697);
  for (const a of [4.191, 5.863]) p('#66b9c3', a, 2.235, -15.914, 0.283, 0.139, 0.029);
  for (let i = 0; i < 17; i++) {
    const a = 2.612 + i * 0.437;
    p('#c1eeec', a, 0.414, -14.296 + 0.223 * sin(a * 7), 0.517 + azar() * 0.314, 0.153, 0.319, bola);
  }
  unir(punta);
  for (let j = 0; j < 28; j++) {
    const x = -1.379 + 0.717 * j;
    p(
      j % 3 ? '#40333d' : '#7a5444',
      x + 2.318,
      0.452,
      -24.334,
      2.967,
      2.568 + j * 0.264,
      3.327,
      bola,
      -0.143,
      0.357,
      0.272,
    );
  }
  unir(mar);
  const solBajo = new T.Mesh(new T.SphereGeometry(0.894, 20, 13), new T.MeshBasicMaterial({ color: '#ffeb9c' }));
  solBajo.position.set(-5.362, 5.033, -29.326);
  mar.add(solBajo);
  const nubes = grupo(mar);
  for (let i = 0; i < 7; i++) {
    p('#fff4d8', -7.821 + i * 0.826, 3.98 + sin(i) * 0.367, -23.44, 2.173, 0.613 + azar() * 0.51, 1.473, bola);
    p('#fff1ed', 0.347 + i * 0.733, 4.817 + cos(i * 0.87) * 0.291, -26.551, 1.87, 0.371 + azar() * 0.457, 1.297, bola);
  }
  const nube = unir(nubes);
  const olas: T.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ola = grupo(mar);
    for (let j = 0; j < 47; j++) {
      p(
        j % 3 ? '#a1f2eb' : '#60ced0',
        azar() * 19.473 - 9.735,
        0.356 + i * 0.016,
        -9.821 - azar() * 19.518,
        0.287 + azar() * 1.849,
        0.038,
        0.071,
        cubo,
        0,
        0.055 * azar(),
      );
    }
    olas.push(unir(ola));
  }
  const disco = new T.Color('#ffe89b'),
    luna = new T.Color('#fff5d4');
  const dia = new T.Color('#83d6ff'),
    sol = new T.Color('#ff9a68'),
    noche = new T.Color('#132344');
  return {
    ventana,
    actualizar(t: number, hora: number, quieto: boolean) {
      const f = Math.min(1, hora),
        n = Math.max(0, hora - 1);
      lumbre.emissiveIntensity = 0.126 + 0.658 * f + 1.718 * n;
      raya.material.opacity = 0.151 * f + 0.642 * n;
      solBajo.position.y = 6.489 - 5.01 * f + 4.398 * n;
      solBajo.material.color.copy(disco).lerp(luna, n);
      solBajo.scale.setScalar(1 - 0.276 * n);
      nube.position.x = quieto ? 0 : 0.911 * sin(t * 0.126);
      luz.intensity = 0.105 + 0.329 * f + 0.818 * n;
      horizonte.material.color.copy(dia).lerp(sol, f).lerp(noche, n);
      oceano.material.emissiveIntensity = 0.812 - 0.343 * f - 0.412 * n;
      for (const [i, hoja] of hojas.entries()) {
        const s = i ? 1 : -1;
        const angulo = quieto ? 0 : 0.156 * sin(t * 0.838 + i * 2.39) + 0.106 * sin(t * 1.672 + i * 0.742);
        hoja.rotation.y = -s * (i ? 1.901 + angulo : 1.404 + angulo);
      }
      for (const [i, ola] of olas.entries()) {
        const a = 0.883 * t + 2.094 * i;
        ola.position.x = quieto ? 0 : 0.273 * sin(a);
        ola.position.z = quieto ? 0 : -0.281 * cos(a);
        ola.scale.x = quieto ? 1 : 1 + 0.018 * cos(a);
      }
    },
  };
}
