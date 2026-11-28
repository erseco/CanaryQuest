// Fauna ambiental procedural del puerto: unas gaviotas en órbita sobre el agua
// y un lagarto que toma el sol junto a la costa. Todo low-poly y muy sutil: pocas
// mallas, pocos polígonos y sin asignar objetos por fotograma (los vectores
// temporales se reutilizan). Los grupos viven bajo `exterior`, hijo de la escena,
// así que el `escena.traverse` de `destruir()` dispone sus geometrías y materiales.
import * as T from 'three';

/** Una gaviota en vuelo: órbita elíptica cerrada, balanceo vertical y aleteo. */
interface Gaviota {
  grupo: T.Group;
  alaIzquierda: T.Mesh;
  alaDerecha: T.Mesh;
  // Centro (XZ) y altura base de la órbita, con sus semiejes y balanceo.
  centroX: number;
  centroZ: number;
  altura: number;
  semiejeX: number;
  semiejeZ: number;
  balanceo: number;
  frecuenciaOrbita: number;
  faseOrbita: number;
  frecuenciaBalanceo: number;
  faseBalanceo: number;
  frecuenciaAleteo: number;
  faseAleteo: number;
  /** Punto al que mira cada frame: reutilizado, nunca reasignado. */
  objetivo: T.Vector3;
}

/**
 * Gaviota low-poly: cuerpo achatado, cabeza, cola y dos alas planas. El pico
 * apunta hacia +Z, de modo que `lookAt` (que orienta +Z de los objetos normales
 * hacia el objetivo) la deje volando mirando a la tangente de su trayectoria.
 */
function crearGaviota(pluma: T.MeshStandardMaterial, ala: T.MeshStandardMaterial) {
  const grupo = new T.Group();
  const cuerpo = new T.Mesh(new T.BoxGeometry(0.32, 0.14, 0.7), pluma);
  const cabeza = new T.Mesh(new T.BoxGeometry(0.15, 0.12, 0.16), pluma);
  cabeza.position.set(0, 0.02, 0.41);
  const cola = new T.Mesh(new T.BoxGeometry(0.18, 0.03, 0.34), pluma);
  cola.position.set(0, 0.03, -0.48);
  // Las alas se desplazan para que su borde interior quede en el hombro (eje de
  // giro): así la rotación en Z las levanta y las baja alrededor del cuerpo.
  const geoAlaIzq = new T.BoxGeometry(0.8, 0.022, 0.34);
  geoAlaIzq.translate(-0.4, 0, 0);
  const alaIzquierda = new T.Mesh(geoAlaIzq, ala);
  alaIzquierda.position.set(-0.14, 0.06, 0.05);
  const geoAlaDer = new T.BoxGeometry(0.8, 0.022, 0.34);
  geoAlaDer.translate(0.4, 0, 0);
  const alaDerecha = new T.Mesh(geoAlaDer, ala);
  alaDerecha.position.set(0.14, 0.06, 0.05);
  grupo.add(cuerpo, cabeza, cola, alaIzquierda, alaDerecha);
  return { grupo, alaIzquierda, alaDerecha };
}

/** Lagarto low-poly: cuerpo alargado, cabeza, cola y cuatro patas cortas. */
function crearLagarto(material: T.MeshStandardMaterial) {
  const grupo = new T.Group();
  const cuerpo = new T.Mesh(new T.BoxGeometry(0.22, 0.09, 0.5), material);
  cuerpo.position.y = 0.08;
  cuerpo.castShadow = true;
  const cabeza = new T.Mesh(new T.BoxGeometry(0.14, 0.09, 0.18), material);
  cabeza.position.set(0, 0.09, 0.32);
  cabeza.castShadow = true;
  const cola = new T.Mesh(new T.BoxGeometry(0.05, 0.03, 0.42), material);
  cola.position.set(0, 0.07, -0.44);
  cola.castShadow = true;
  const patas: T.Mesh[] = [];
  for (const [px, pz] of [
    [-0.09, 0.16],
    [0.09, 0.16],
    [-0.09, -0.16],
    [0.09, -0.16],
  ] as const) {
    const pata = new T.Mesh(new T.BoxGeometry(0.04, 0.12, 0.05), material);
    pata.position.set(px, 0.06, pz);
    pata.castShadow = true;
    patas.push(pata);
  }
  grupo.add(cuerpo, cabeza, cola, ...patas);
  return { grupo, cabeza, cola };
}

/**
 * Crea la fauna ambiental y devuelve su actualización por fotograma.
 * `conMar` activa las gaviotas (solo sobre el agua); `conPlaya` activa el
 * lagarto (solo donde hay una playa de arena plana, que es donde la posición
 * fija junto a la costa queda a ras de suelo).
 */
export function crearFauna(exterior: T.Object3D, conMar: boolean, conPlaya: boolean): { actualizar(dt: number, tiempo: number): void } {
  // Materiales compartidos por toda la fauna: pocos materiales, poca memoria.
  const pluma = new T.MeshStandardMaterial({ color: 0xf2f1ec, flatShading: true, roughness: 1 });
  const ala = new T.MeshStandardMaterial({ color: 0xc9c8c2, flatShading: true, roughness: 1 });
  const lagartoMate = new T.MeshStandardMaterial({ color: 0x6b7a4a, flatShading: true, roughness: 1 });

  const gaviotas: Gaviota[] = [];
  if (conMar) {
    // Cuatro órbitas sobre la dársena, cada una con su frecuencia y fase para que
    // no vuelen acompasadas. Alturas entre ~8 y ~18 unidades.
    const configuraciones = [
      { centroX: -4, centroZ: 7, altura: 11, semiejeX: 5, semiejeZ: 3.5, frecuenciaOrbita: 0.35, faseOrbita: 0.0, balanceo: 1.6, frecuenciaBalanceo: 1.1, faseBalanceo: 2.1, frecuenciaAleteo: 2.6, faseAleteo: 0.0 },
      { centroX: 5, centroZ: 8, altura: 9, semiejeX: 4.2, semiejeZ: 3.0, frecuenciaOrbita: 0.28, faseOrbita: 2.4, balanceo: 1.2, frecuenciaBalanceo: 1.4, faseBalanceo: 0.4, frecuenciaAleteo: 2.3, faseAleteo: 1.2 },
      { centroX: 1, centroZ: 9.5, altura: 16, semiejeX: 6.5, semiejeZ: 4.2, frecuenciaOrbita: 0.22, faseOrbita: 4.1, balanceo: 2.0, frecuenciaBalanceo: 0.9, faseBalanceo: 3.3, frecuenciaAleteo: 2.0, faseAleteo: 2.6 },
      { centroX: 8, centroZ: 7.5, altura: 14, semiejeX: 5.4, semiejeZ: 3.6, frecuenciaOrbita: 0.31, faseOrbita: 5.6, balanceo: 1.5, frecuenciaBalanceo: 1.2, faseBalanceo: 1.7, frecuenciaAleteo: 2.9, faseAleteo: 3.9 },
    ];
    for (const c of configuraciones) {
      const { grupo, alaIzquierda, alaDerecha } = crearGaviota(pluma, ala);
      exterior.add(grupo);
      gaviotas.push({ ...c, grupo, alaIzquierda, alaDerecha, objetivo: new T.Vector3() });
    }
  }

  // El lagarto corretea por un tramo corto de la arena junto a la costa. La base
  // queda a ras de suelo (y un pelo por encima para no luchar contra el plano).
  const { grupo: lagarto, cabeza, cola } = crearLagarto(lagartoMate);
  // Solo se muestra donde hay playa: en el resto la arena no existe y quedaría flotando.
  if (conPlaya) exterior.add(lagarto);
  const tramoInicio = -20.5,
    tramoFin = -17.5,
    zCosta = -0.5,
    alturaBase = 0.01;
  lagarto.position.set(tramoInicio, alturaBase, zCosta);
  let posicionX = tramoInicio,
    objetivoX = tramoInicio,
    rumbo = -Math.PI / 2,
    moviendo = false,
    reloj = 8 + Math.random() * 12;

  return {
    actualizar(dt: number, tiempo: number) {
      for (const ave of gaviotas) {
        const angulo = tiempo * ave.frecuenciaOrbita + ave.faseOrbita;
        const seno = Math.sin(angulo);
        const coseno = Math.cos(angulo);
        const x = ave.centroX + ave.semiejeX * coseno;
        const z = ave.centroZ + ave.semiejeZ * seno;
        const y = ave.altura + ave.balanceo * Math.sin(tiempo * ave.frecuenciaBalanceo + ave.faseBalanceo);
        ave.grupo.position.set(x, y, z);
        // Tangente de la trayectoria: el pico mira hacia donde vuela.
        const tx = -ave.semiejeX * seno;
        const tz = ave.semiejeZ * coseno;
        const ty = ave.balanceo * ave.frecuenciaBalanceo * Math.cos(tiempo * ave.frecuenciaBalanceo + ave.faseBalanceo);
        ave.objetivo.set(x + tx, y + ty, z + tz);
        ave.grupo.lookAt(ave.objetivo);
        // Aleteo en Z con signo opuesto en cada ala (suben y bajan a la vez).
        const aleteo = Math.sin(tiempo * ave.frecuenciaAleteo + ave.faseAleteo) * 0.55;
        ave.alaIzquierda.rotation.z = aleteo;
        ave.alaDerecha.rotation.z = -aleteo;
      }

      // Lagarto: la mayor parte del tiempo quieto, con un tic sutil de cabeza y
      // cola; cada ~8–20 s corretea un trecho corto por la arena y se detiene.
      cola.rotation.z = Math.sin(tiempo * 3.1) * 0.05;
      cabeza.rotation.y = Math.sin(tiempo * 2.3) * 0.06;
      if (!moviendo) {
        reloj -= dt;
        if (reloj <= 0) {
          objetivoX = tramoInicio + Math.random() * (tramoFin - tramoInicio);
          // Garantiza un trecho mínimo, para que no sea un paso en el sitio.
          if (Math.abs(objetivoX - posicionX) < 1)
            objetivoX = posicionX + (objetivoX >= posicionX ? 1 : -1) * (1 + Math.random() * 2);
          objetivoX = T.MathUtils.clamp(objetivoX, tramoInicio, tramoFin);
          moviendo = true;
        }
      } else {
        const anterior = posicionX;
        posicionX = T.MathUtils.damp(posicionX, objetivoX, 6, dt);
        // Rumbo hacia el sentido del desplazamiento (la calle va en X).
        if (Math.abs(posicionX - anterior) > 1e-4) rumbo = Math.atan2(posicionX - anterior, 0);
        if (Math.abs(posicionX - objetivoX) < 0.04) {
          posicionX = objetivoX;
          moviendo = false;
          reloj = 8 + Math.random() * 12;
        }
      }
      lagarto.rotation.y = T.MathUtils.damp(lagarto.rotation.y, rumbo, 10, dt);
      lagarto.position.x = posicionX;
      lagarto.position.y = alturaBase + (moviendo ? Math.sin(tiempo * 22) * 0.015 : Math.sin(tiempo * 3.1) * 0.004);
    },
  };
}
