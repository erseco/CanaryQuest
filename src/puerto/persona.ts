import * as T from 'three';
import type { Oficio } from '../sistemas/OficiosMogan';

export function persona(x: number, z: number, pastor: boolean, oficio?: Oficio | 'pescador') {
  const grupo = new T.Group(),
    camisa = oficio ? { lonja: '#eff6d3', barro: '#9e4441', red: '#38989b', pescador: '#df9448' }[oficio]
      : pastor ? '#c89860' : '#187d99';
  const poste = new T.CylinderGeometry(0.48, 0.55, 1, 9),
    esfera = new T.IcosahedronGeometry(1, 0),
    caja = new T.BoxGeometry();
  // Cadena de grupos: cadera (balanceo vertical) → tronco (inclinación al andar)
  // → cuerpo (origen restaurado) → pecho y cabeza (respiración).
  const pelvis = new T.Group(),
    tronco = new T.Group(),
    cuerpo = new T.Group(),
    pecho = new T.Group(),
    cabeza = new T.Group();
  grupo.add(pelvis);
  pelvis.add(tronco);
  // El tronco pivota en la cadera (y=0.49); `cuerpo` devuelve el origen local
  // para conservar las coordenadas originales de las piezas.
  tronco.position.set(0, 0.49, 0);
  tronco.add(cuerpo);
  cuerpo.position.set(0, -0.49, 0);
  cuerpo.add(pecho, cabeza);
  pecho.position.set(0, 0.69, 0);
  cabeza.position.set(0, 1.12, 0);
  const piernas: T.Group[] = [], // muslo: pivote en la cadera
    rodillas: T.Group[] = [], // espinilla + pie: pivote en la rodilla
    brazos: T.Group[] = [], // brazo: pivote en el hombro
    codos: T.Group[] = []; // antebrazo + mano: pivote en el codo
  function pieza(
    padre: T.Group,
    g: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    padre.add(m);
    return m;
  }
  for (const lado of [-1, 1]) {
    const dx = lado * 0.13;
    // Pierna: cadera (muslo) → rodilla (espinilla + pie).
    const pierna = new T.Group();
    pierna.position.set(dx, 0.49, 0);
    const rodilla = new T.Group();
    rodilla.position.set(0, -0.31, 0);
    pierna.add(rodilla);
    pelvis.add(pierna);
    piernas.push(pierna);
    rodillas.push(rodilla);
    pieza(pierna, poste, '#354357', 0, -0.155, 0, 0.19, 0.31, 0.19);
    pieza(rodilla, caja, '#51392a', 0, -0.08, 0.072, 0.16, 0.16, 0.29);
    pieza(rodilla, caja, '#2b2625', 0, -0.16, 0.083, 0.17, 0.04, 0.29);
    // Brazo: hombro (brazo) → codo (antebrazo + mano).
    const brazo = new T.Group();
    brazo.position.set(lado * 0.255, 0.89, 0);
    const codo = new T.Group();
    codo.position.set(lado * 0.027, -0.22, 0);
    brazo.add(codo);
    cuerpo.add(brazo);
    brazos.push(brazo);
    codos.push(codo);
    pieza(brazo, poste, camisa, lado * 0.027, -0.11, 0, 0.16, 0.22, 0.17, 0, 0, lado * 0.14);
    pieza(codo, poste, camisa, lado * 0.01, -0.065, 0, 0.15, 0.13, 0.16, 0, 0, lado * 0.14);
    pieza(codo, esfera, '#d5996a', lado * 0.023, -0.13, 0, 0.082, 0.092, 0.074);
  }
  // Tronco, cabeza y complementos: pecho y cabeza respiran; el resto va fijo al tronco.
  pieza(pecho, poste, camisa, 0, 0, 0, 0.49, 0.54, 0.37);
  pieza(cabeza, esfera, '#d5996a', 0, 0, 0, 0.22, 0.26, 0.21);
  pieza(cabeza, esfera, pastor ? '#d0a568' : '#513f33', 0, 0.2, -0.02, 0.23, 0.13, 0.22);
  if (oficio) {
    const tela = oficio === 'barro' ? '#f0cf91' : oficio === 'red' ? '#952f52' : '#18536c';
    pieza(pecho, caja, tela, 0, -0.04, 0.17, 0.36, 0.48, 0.065);
    pieza(pecho, caja, '#fff1be', 0, 0, 0.21, 0.36, 0.03, 0.02);
    pieza(cabeza, poste, tela, 0, 0.205, 0, 0.52, 0.24, 0.52);
    if (oficio === 'pescador') {
      pieza(cabeza, poste, tela, 0, 0.12, 0.13, 0.49, 0.045, 0.38);
      pieza(cabeza, esfera, '#af9e87', 0, -0.15, 0.09, 0.19, 0.14, 0.14);
    } else pieza(cabeza, esfera, tela, 0, 0.12, -0.21, 0.14, 0.12, 0.14);
    for (const lado of [-1, 1]) pieza(cabeza, esfera, '#342824', lado * 0.074, 0.04, 0.18, 0.025, 0.026, 0.025);
  } else if (pastor) {
    pieza(cabeza, poste, '#cfa667', 0, 0.2, 0, 0.68, 0.07, 0.65);
    pieza(cuerpo, poste, '#805c42', 0.32, 0.65, 0.1, 0.045, 1.3, 0.045);
  } else {
    // Mochila de lona con solapa, correas y hebillas visibles de frente.
    pieza(cuerpo, caja, '#a65c35', 0, 0.73, -0.23, 0.37, 0.41, 0.22);
    pieza(cuerpo, caja, '#d59151', 0, 0.91, -0.27, 0.38, 0.12, 0.22);
    pieza(cuerpo, caja, '#d59151', 0, 0.67, -0.352, 0.25, 0.17, 0.05);
    pieza(cuerpo, caja, '#f1d297', 0, 0.75, -0.385, 0.055, 0.05, 0.025);
    pieza(cuerpo, poste, '#ed974b', 0, 0.98, 0, 0.32, 0.075, 0.33);
    pieza(cuerpo, caja, '#ed974b', 0.045, 0.89, 0.19, 0.105, 0.17, 0.055);
    for (const lado of [-1, 1]) {
      pieza(cuerpo, caja, '#654332', lado * 0.135, 0.74, 0.16, 0.058, 0.39, 0.045);
      pieza(cuerpo, caja, '#ecc98c', lado * 0.135, 0.7, 0.19, 0.063, 0.052, 0.023);
      pieza(cuerpo, esfera, '#342824', lado * 0.073, 1.16, 0.185, 0.024, 0.025, 0.022);
    }
    pieza(cuerpo, esfera, '#de9f70', 0, 1.105, 0.197, 0.052, 0.046, 0.055);
  }
  grupo.position.set(x, 0, z);
  return Object.assign(grupo, {
    caminar(fase: number, amplitud: number) {
      const paso = Math.sin(fase) * amplitud;
      // Rodilla y codo se doblan hacia atrás un cuarto de ciclo después de su cadera/hombro;
      // el seno rectificado garantiza que la flexión sea solo en una dirección.
      const desfase = Math.PI / 2;
      const flexion = Math.max(0, Math.sin(fase + desfase)) * amplitud * 0.7;
      const flexionOpuesta = Math.max(0, Math.sin(fase + desfase + Math.PI)) * amplitud * 0.7;

      // Caderas y hombros: balanceo opuesto.
      piernas[0].rotation.x = brazos[1].rotation.x = paso;
      piernas[1].rotation.x = brazos[0].rotation.x = -paso;
      // Rodillas y codos: flexión alternada, solo hacia atrás.
      rodillas[0].rotation.x = codos[1].rotation.x = flexion;
      rodillas[1].rotation.x = codos[0].rotation.x = flexionOpuesta;

      // Balanceo vertical de la pelvis y ligera inclinación del tronco hacia delante.
      pelvis.position.y = Math.abs(Math.sin(fase)) * amplitud * 0.06;
      tronco.rotation.x = amplitud * 0.12;

      // Respiración sutil: visible en reposo (amplitud ≈ 0), imperceptible al andar.
      const respiracion = Math.sin(fase * 0.2) * 0.02;
      pecho.rotation.x = respiracion;
      cabeza.rotation.x = respiracion * 0.5;
    },
  });
}
