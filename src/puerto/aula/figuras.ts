import * as T from 'three';
import type { Pueblo } from '../../data/pueblos';
import { nombreEnSala, type Compa, type Paso } from '../../sistemas/Aula';
import { girar, pasoViajero } from '../marcha';
import { alturaPaseo, transitable } from '../paseo';
import { persona } from '../persona';
import { desmontarPiezas } from '../piezas';
import { prepararRopa } from '../ropa';
import { pasosLibres } from '../zancada';

const huecos = [[1.45, 0], [-1.45, 0], [0, -1.84], [0, 1.84], [.84, -.59], [-.84, -.59], [.84, .59], [-.84, .59]];

export function figurasAula(root: HTMLElement, exterior: T.Group, pueblo: Pueblo) {
  const suelo = (x: number, z: number) => alturaPaseo(x, z, pueblo);
  const punto = new T.Vector3();
  function crear(paso: Paso) {
    const cuerpo = persona(paso.x, paso.z, false);
    const nombre = document.createElement('span');
    nombre.className = 'compa-aula';
    root.append(nombre);
    exterior.add(cuerpo);
    return {
      cuerpo, nombre, vestir: prepararRopa(cuerpo), pies: pasosLibres(cuerpo, suelo),
      x: paso.x, z: paso.z, giro: paso.giro, fase: 0, peso: 0, ropa: '',
    };
  }
  const figuras = new Map<number, ReturnType<typeof crear>>();
  function reunir(grupo: Compa[], yo: number) {
    const aqui = grupo.find(c => c.numero === yo)?.paso;
    const ocupados: { x: number; z: number }[] = aqui ? [aqui] : [];
    for (const [n, f] of figuras) {
      if (grupo.some(c => c.numero === n && c.paso)) continue;
      f.cuerpo.removeFromParent();
      desmontarPiezas(f.cuerpo);
      f.nombre.remove();
      figuras.delete(n);
    }
    for (const { numero, paso } of grupo) {
      if (!paso || numero === yo) continue;
      const f = figuras.get(numero) ?? crear(paso);
      const nombre = nombreEnSala(grupo, numero);
      if (f.nombre.textContent !== nombre) f.nombre.textContent = nombre;
      figuras.set(numero, f);
      // Quien usa el mismo destino termina en el mismo píxel. Solo se separan las figuras al dibujarlas.
      const libre = (x: number, z: number) => ocupados.every(o => Math.hypot(o.x - x, o.z - z) > 0.67);
      f.x = paso.x;
      f.z = paso.z;
      if (!libre(f.x, f.z)) for (const [dx, dz] of huecos) {
        const x = paso.x + dx, z = paso.z + dz;
        if (libre(x, z) && transitable(x, z, pueblo) && transitable(x - dx / 2, z - dz / 2, pueblo)) {
          f.x = x;
          f.z = z;
          break;
        }
      }
      ocupados.push(f);
      f.giro = paso.giro;
      const ropa = JSON.stringify(paso.ropa);
      if (ropa !== f.ropa) {
        f.vestir(paso.ropa);
        f.ropa = ropa;
      }
    }
  }
  function animar(dt: number, tiempo: number, camara: T.Camera, ver: boolean, reducir: boolean, ancho: number, alto: number) {
    if (!figuras.size) return;
    camara.updateMatrixWorld();
    const rotulos: { x: number; y: number; nombre: HTMLElement }[] = [];
    for (const f of figuras.values()) {
      f.cuerpo.visible = ver;
      if (!ver) { f.nombre.hidden = true; continue; }
      const pos = f.cuerpo.position;
      const distancia = Math.hypot(f.x - pos.x, f.z - pos.z);
      const k = distancia > 2 || distancia < .01 ? 1 : 1 - Math.exp(-19 * dt);
      const x = pos.x + (f.x - pos.x) * k, z = pos.z + (f.z - pos.z) * k;
      if (transitable(x, z, pueblo)) pos.set(x, suelo(x, z), z);
      else pos.set(f.x, suelo(f.x, f.z), f.z);
      f.cuerpo.rotation.y = girar(f.cuerpo.rotation.y, f.giro, dt);
      const paso = pasoViajero(f.fase, f.peso, distancia * k, dt);
      f.fase = paso.fase;
      f.peso = paso.peso;
      f.cuerpo.bracear(f.fase, f.peso, 0, reducir ? 0 : tiempo);
      f.pies(dt, f.fase, f.peso, reducir);
      punto.copy(pos).setY(pos.y + 2.12).project(camara);
      f.nombre.hidden = Math.abs(punto.z) > 1 || Math.abs(punto.x) > .95 || Math.abs(punto.y) > .96;
      if (f.nombre.hidden) continue;
      rotulos.push({ x: (punto.x + 1) * ancho / 2, y: (1 - punto.y) * alto / 2, nombre: f.nombre });
    }
    // En el extremo de un muelle pueden coincidir hasta tres etiquetas. Conservar su orden de izquierda a derecha.
    rotulos.sort((a, b) => a.x - b.x);
    const hueco = Math.min(104, ancho / 3);
    while (rotulos.length) {
      const fila = [rotulos.shift()!];
      for (const r of rotulos.slice()) {
        if (fila.some(a => r.x - a.x < hueco && Math.abs(r.y - a.y) < 27)) {
          fila.push(r);
          rotulos.splice(rotulos.indexOf(r), 1);
        }
      }
      const centro = (fila[0].x + fila.at(-1)!.x) / 2;
      const inicio = T.MathUtils.clamp(centro - fila.length * hueco / 2, 0, ancho - fila.length * hueco);
      fila.forEach(({ nombre, y }, i) => {
        nombre.style.left = (inicio + (i + .5) * hueco) + 'px';
        nombre.style.top = y + 'px';
      });
    }
  }
  return { reunir, animar };
}
