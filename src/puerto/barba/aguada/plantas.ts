import * as T from 'three';
import type { Aguadas } from '../../../sistemas/Aguadas';
import { columna, fila } from '../../../sistemas/Surcos';
import type { Atuendo } from '../../../sistemas/Viajero';
import { persona } from '../../persona';
import { prepararRopa } from '../../ropa';
import { mato } from '../mato';
import { copias, eje, suelo } from './tablado';

const { cos, sin, PI } = Math;
export function macetas(grupo: T.Group, estilo: Atuendo) {
  const viajero = persona(0, 0, false);
  prepararRopa(viajero)(estilo);
  viajero.scale.setScalar(0.637);
  grupo.add(viajero);
  const disco = new T.CylinderGeometry(0.5, 0.45, 1, 16),
    aro = new T.TorusGeometry(0.446, 0.069, 6, 16);
  const tiestos = copias(grupo, 16, ({ pieza, bola }) => {
    pieza('#975135', 0, 0.055, 0, 0.922, 0.143, 0.922, disco);
    pieza('#ffdba3', 0, 0.134, 0, 1.016, 1.016, 1.016, aro, -PI / 2);
    pieza('#d57839', 0, 0.163, 0, 0.862, 0.58, 0.862, aro, -PI / 2);
    pieza('#663c36', 0, 0.126, 0, 0.791, 0.04, 0.791, disco);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.39;
      pieza(
        i % 3 ? '#a56b48' : '#eaa455',
        cos(a) * (0.13 + 0.02 * i),
        0.156,
        sin(a) * (0.13 + 0.02 * i),
        0.128,
        0.07,
        0.092,
        bola,
        0,
        a,
      );
    }
    pieza('#f7c579', 0, 0.162, 0, 0.24, 0.029, 0.065);
    pieza('#f7c579', 0, 0.162, 0, 0.065, 0.028, 0.24);
  });
  const matos = copias(grupo, 16, mato);
  disco.dispose();
  aro.dispose();
  const foco = new T.Group();
  const aros = [new T.MeshBasicMaterial({ color: '#3f302e' }), new T.MeshBasicMaterial({ color: '#fff267' })];
  for (let i = 0; i < 2; i++) {
    const ge = new T.TorusGeometry(0.634, i ? 0.043 : 0.079, 7, 32),
      m = new T.Mesh(ge, aros[i]);
    m.position.y = i * 0.053;
    m.rotation.x = -PI / 2;
    foco.add(m);
  }
  const estrella = new T.Mesh(
    new T.OctahedronGeometry(0.168),
    new T.MeshStandardMaterial({ color: '#ffdd44', emissive: '#b77005' }),
  );
  estrella.name = 'Pista';
  estrella.scale.y = 1.47;
  foco.add(estrella);
  grupo.add(foco);
  const mancha = new T.Mesh(
    new T.CircleGeometry(0.291, 16),
    new T.MeshBasicMaterial({ color: '#6e2d18', opacity: 0.28, transparent: true, depthWrite: false }),
  );
  mancha.rotation.x = -PI / 2;
  grupo.add(mancha);
  let ronda = -1;
  function mostrar(j: Aguadas) {
    if (j.ronda !== ronda) {
      ronda = j.ronda;
      for (const i of j.plano.macetas) tiestos.poner(eje(columna(i)), suelo, eje(fila(i)));
      tiestos.listar();
    }
    for (const i of j.plano.macetas) {
      const u = j.brotes[i];
      if (!u) continue;
      const k = u + 0.231 * sin(PI * u);
      matos.poner(
        eje(columna(i)),
        suelo + 0.142,
        eje(fila(i)),
        i * 3.97 + 0.16 * (1 - k),
        k,
        k * (1 + 0.238 * sin(PI * u)),
        0.053 * sin(3.81 * j.t + i) - 0.042,
      );
    }
    matos.listar();
    viajero.position.set(eje(j.x) + 0.581, suelo, eje(j.z) + 0.541);
    mancha.position.copy(viajero.position);
    mancha.position.y += 0.014;
    viajero.rotation.y = j.giro;
    viajero.caminar(j.paso, j.andando ? 0.483 : 0, 0, j.t);
    if (j.mano > 0) viajero.plantar(sin(PI * j.mano));
    if (j.lluvia > 0 && j.lluvia < 0.643 && !j.reducida) {
      const u = j.lluvia / 0.643;
      viajero.position.y += 1.17 * u * (1 - u);
      viajero.saltarConDisco(u);
    }
    foco.visible = !j.completa;
    foco.position.set(eje(columna(j.foco)), suelo + 0.082, eje(fila(j.foco)));
    aros[1].color.set(j.guiada ? '#72ffff' : '#ffff80');
    estrella.visible = j.guiada || j.andando;
    estrella.position.y = (j.matos.includes(j.foco) ? 1.46 : 0.793) + sin(j.t * 4) * 0.058;
    estrella.rotation.y = 1 + 0.8 * j.t;
  }
  return { mostrar, estrella };
}
