import * as T from 'three';
import { barrancoDeAda } from './barrancoDeAda';
import { palomaTurque } from './turque';
import { tallerDePiezas } from './piezas';
import { EJERCICIOS, type VueloSilbo } from '../sistemas/Silbo';

function puerta(tono: number) {
  const arco = new T.Group(), semilla = new T.Group();
  const { pieza, bola, reunir } = tallerDePiezas();
  const oro = '#ffb229', borde = '#713912', reflejo = '#fff499';
  if (tono) {
    const aro = new T.TorusGeometry(1, 0.123, 7, 32);
    pieza(borde, 0, 0, -0.084, 1.052, 1.052, 1.1, aro);
    pieza(oro, 0, 0, 0, 1, 1, 1, aro);
    pieza(reflejo, 0, 0, 0.095, 0.972, 0.972, 0.44, aro);
    aro.dispose();
    for (const lado of [-1, 1]) {
      pieza('#297151', lado * 0.24, 1.19, 0, 0.31, 0.71, 0.24, bola, 0, 0, -lado * 1.03);
      pieza('#9ec445', lado * 0.14, 1.26, 0.04, 0.21, 0.49, 0.18, bola, 0, 0, -lado * 0.46);
      pieza('#e06722', lado * 0.138, -1.02, 0.06, 0.36, 0.39, 0.38, bola);
    }
    reunir(arco, false);
    for (let i = 0; i < tono; i++) {
      const x = (i - (tono - 1) / 2) * 0.36;
      pieza('#874015', x, -0.055, 0, 0.39, 0.62, 0.4, bola);
      pieza('#ffdc56', x, 0, 0.06, 0.344, 0.55, 0.39, bola);
      pieza('#ffface', x + 0.036, 0.058, 0.16, 0.18, 0.29, 0.2, bola);
    }
  } else {
    // La interrupción se reconoce por la forma, incluso sin color ni audio.
    for (const lado of [-1, 1]) {
      pieza('#123143', lado, 0, -0.07, 0.39, 2.3, 0.28);
      pieza('#123143', 0, lado, -0.07, 2.3, 0.39, 0.27);
      pieza('#6eeddd', lado, 0, 0.037, 0.24, 2.24, 0.26);
      pieza('#adfff0', 0, lado, 0.037, 2.24, 0.25, 0.26);
    }
    reunir(arco, false);
    for (const lado of [-1, 1]) {
      pieza('#123143', 0.23 * lado, 0, 0, 0.34, 1.14, 0.21);
      pieza('#c6fff4', 0.23 * lado, 0, 0.106, 0.24, 1, 0.14);
    }
  }
  reunir(semilla, false);
  arco.add(semilla);
  semilla.name = 'Semillas';
  return arco;
}

export function paisajeDelSilbo() {
  const escena = new T.Scene();
  escena.name = 'El cuaderno de Ada';
  const camara = new T.PerspectiveCamera(34, 1, 0.25, 110);
  camara.position.z = 5 / Math.tan(17 * Math.PI / 180);
  const fondo = barrancoDeAda(escena);
  const { cuerpo, posar } = palomaTurque();
  escena.add(cuerpo);
  const tipo = [0, 1, 2, 3].map(puerta);
  const marcos = EJERCICIOS.map(notas => notas.map(tono => {
    const arco = tipo[tono].clone();
    return { arco, semilla: arco.getObjectByName('Semillas')! };
  }));
  for (const fila of marcos) for (const p of fila) escena.add(p.arco);

  // Una cinta sigue los giros del cuerpo. Al cortarse el sonido desaparece.
  const camino = new T.BufferGeometry();
  const puntos = new T.BufferAttribute(new Float32Array(2 * 18 * 3), 3);
  const indices: number[] = [];
  for (let j = 0; j < 34; j += 2) indices.push(j, j + 1, j + 2, j + 1, j + 2, j + 3);
  camino.setAttribute('position', puntos);
  camino.setIndex(indices);
  const cinta = new T.Mesh(camino, new T.MeshBasicMaterial({ color: '#ffe987', side: T.DoubleSide }));
  cinta.frustumCulled = false;
  escena.add(cinta);
  const huella = new Float32Array(18);
  let ajuste = 2;
  let alto = 0, paso = 0, espacio = 0, centro = 0, radio = 0;
  let ultimo = 0, anterior = -1, t = 0, giro = 0, avance = 0, y = 0;
  const altura = (tono: number) => centro + (tono - 1.5) * espacio;
  const brillos = new T.Group();
  const luz = new T.MeshBasicMaterial({ color: '#fff7b2' });
  const gota = new T.OctahedronGeometry(0.081, 0);
  for (let i = 0; i < 10; i++) brillos.add(new T.Mesh(gota, luz));
  escena.add(brillos);
  let destello = 2;

  function medir(w: number, h: number, techo: number, pie: number) {
    const cambioVista = camara.aspect !== w / h || alto !== h;
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    alto = h;
    paso = Math.min(4.31, 4.65 * camara.aspect);
    espacio = Math.max(0.77, (h - techo - pie) * 2.5 / h);
    radio = Math.min(0.784, espacio * 0.448, paso * 0.38);
    centro = (pie - techo) * 5 / h;
    if (cambioVista) huella.fill(altura(ajuste));
  }

  function pintar(vuelo: VueloSilbo, dt: number, reducir: boolean, muestra: number) {
    if (!alto) return;
    const cambio = anterior !== vuelo.ronda;
    const parado = vuelo.fase !== 'vuelo' || vuelo.porTurnos;
    const guia = muestra >= 0;
    const nivel = guia ? vuelo.modelo[muestra] : vuelo.altura;
    const pos = guia ? muestra + 0.39 : vuelo.posicion;
    const saltar = reducir || cambio || Math.abs(pos - avance) > 1.52;
    const suave = saltar ? 1 : 1 - Math.exp(-dt * 19);
    if (!reducir && vuelo.fase !== 'pausa') t += dt;
    if (cambio || reducir || guia) destello = 2;
    else if (vuelo.pasados > ultimo) destello = 0;
    ultimo = vuelo.pasados;
    anterior = vuelo.ronda;
    ajuste = nivel;
    avance += (pos - avance) * suave;
    const vertical = altura(nivel);
    giro = saltar ? 0 : T.MathUtils.damp(giro, T.MathUtils.clamp((y - vertical) * 0.78, -0.53, 0.57), 14, dt);
    y += (vertical - y) * suave;
    const x = avance * paso;
    camara.position.x = x + camara.aspect * 2.67;
    fondo(t, camara.position.x);
    cuerpo.position.set(x, y + (reducir ? 0 : 0.043 * Math.sin(t * 3.8) - 0.016 * Math.sin(t * 23)), 0);
    cuerpo.rotation.set(giro, 1.29 + giro * 0.26, -0.16 + giro * 0.41);
    cuerpo.scale.setScalar(Math.min(paso * 0.74, 2.61 * radio));
    const golpe = reducir ? 0 : parado ? 0.44 : T.MathUtils.clamp(0.42 - giro * 1.42 + Math.sin(t * 3.5) * 0.53, 0, 1);
    posar(t, 1, golpe, Math.max(0, -giro) * 0.26, 0.06 * Math.sin(t * 2.1));
    if (saltar || nivel === 0) huella.fill(y);
    else for (let i = huella.length - 1; i > 0; i--) {
      huella[i] += (huella[i - 1] - huella[i]) * Math.min(1, 32 * dt);
    }
    huella[0] = y;
    cinta.visible = nivel > 0.48 && !reducir && vuelo.fase !== 'completo';
    if (cinta.visible) {
      for (let i = 0; i < huella.length; i++) {
        const d = i / huella.length;
        const u = x - radio * (0.32 + d * 2.6);
        const v = huella[i] + radio * (Math.sin(t * 7 - 5 * d) * 0.064 - 0.034);
        const l = radio * 0.1 * (1 - d);
        puntos.setXYZ(i * 2, u, v - l, -0.12);
        puntos.setXYZ(i * 2 + 1, u, v + l, -0.12);
      }
      puntos.needsUpdate = true;
    }
    for (const [j, fila] of marcos.entries()) {
      fila.forEach(({ arco, semilla }, i) => {
        arco.visible = j === vuelo.ronda && (guia || i >= vuelo.pasados);
        if (!arco.visible) return;
        const actual = i === (guia ? muestra : vuelo.pasados);
        const pulso = actual ? 1 + 0.048 * Math.sin(t * 5.2) : 0.83;
        arco.position.set((i + 1) * paso, altura(vuelo.modelo[i]), 0);
        arco.rotation.y = -0.57 + 0.09 * Math.sin(t * 1.7 + i);
        arco.scale.setScalar(radio * pulso);
        semilla.rotation.y = -arco.rotation.y;
        semilla.visible = (i + 1 - avance) * paso > radio * 0.51;
      });
    }
    brillos.visible = destello < 0.49 && ultimo > 0;
    if (brillos.visible) {
      const f = destello / 0.49;
      brillos.position.set(ultimo * paso, altura(vuelo.modelo[ultimo - 1]), 0.2);
      brillos.children.forEach((g, i) => {
        const a = i * Math.PI / 5 + f * 0.51;
        const r = radio * (0.52 + f * (1.31 + (i % 3) * 0.27));
        g.position.set(Math.sin(a) * r, Math.cos(a) * r - 0.38 * f * f, 0.21 * Math.sin(a * 2));
        g.scale.set(1 - f, (1 - f) * 1.9, 1 - f);
        g.rotation.z = -a;
      });
      destello += dt;
    }
  }
  return {
    escena, camara, medir, pintar,
    destruir() {
      const geos = new Set<T.BufferGeometry>(), materiales = new Set<T.Material>();
      escena.traverse(o => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          geos.add(o.geometry);
          for (const m of [o.material].flat()) materiales.add(m);
        }
      });
      geos.forEach(g => g.dispose());
      materiales.forEach(m => m.dispose());
      escena.clear();
    },
  };
}
