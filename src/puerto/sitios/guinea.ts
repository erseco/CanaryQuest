import * as T from 'three';
import { cascoTubo } from '../tubo/casco';
import { GUINEA } from '../../data/dialogos';
import type { Sitio, Taller } from '../maqueta';
import { casasDeGuinea } from './guinea-casas';
import { entradaGuinea } from './guinea-entrada';
import { lagartario } from './guinea-lagartario';
import { pobladoGuinea } from './guinea-patios';
import { BOCA } from './guinea-plano';
import { riscoGuinea } from './guinea-risco';

function bocaDelTubo(t: Taller) {
  const { pieza, formas: { esfera, caja, poste }, azar } = t;
  const { x, z } = BOCA;
  const negro = new T.MeshStandardMaterial({ color: '#231e2b' });
  const entrada = t.superficie(esfera, negro, x, 2.385, z - 1.314, 2.201, 2.224, 1.291, 1);
  for (let i = 0; i < 44; i++) {
    const a = i * Math.PI / 14.37;
    const r = 2.149 + Math.floor(i / 15) * 1.175;
    const b = Math.abs(Math.sin(a));
    const s = 0.921 + azar() * 0.636;
    pieza(esfera, ['#544651', '#786055', '#5a4a46'][i % 3],
      x + Math.cos(a) * r, 1.856 + b * 2.88, z - 1.384 * Math.floor(i / 15) - 1.179,
      s, 0.937 + azar() * 0.775, 1.117, 0.52, a, 0.71);
  }
  for (const l of [-1, 1]) {
    const px = x + 1.102 * l;
    pieza(poste, '#3a4445', px, 2.161, z + 0.012, 0.126, 1.163, 0.126);
    pieza(poste, '#bda777', px, 2.727, z - 0.63, 0.112, 1.497, 0.116, Math.PI / 2);
    t.ventanas.push([px, 2.347, z + 0.122, 0.276, 0.233, 0.135]);
  }
  const mesa = t.superficie(caja, new T.MeshStandardMaterial({ color: t.madera }),
    x + 1.932, 2.528, z + 0.054, 1.456, 0.141, 0.471, 1);
  const superficies = [entrada, mesa];
  for (const [i, dx] of [1.675, 2.246].entries()) {
    const { casco } = cascoTubo(i === 0, false);
    casco.position.set(x + dx, 2.541, z + 0.035);
    casco.rotation.y = i ? 0.101 : -0.164;
    casco.scale.setScalar(0.517);
    t.escena.add(casco);
    casco.traverse(o => {
      if (o instanceof T.Mesh) {
        o.userData.casco = true;
        superficies.push(o);
      }
    });
  }
  return { nombre: GUINEA.tubo.nombre, superficies };
}

export function trazarGuinea(t: Taller): Sitio {
  t.materiales.basalto.color.setRGB(0.172, 0.368, 0.549);
  t.materiales.adoquin.color.setRGB(0.612, 0.753, 0.862);
  t.materiales.cal.color.setRGB(1.358, 1.409, 1.512);
  riscoGuinea(t);
  const entrada = entradaGuinea(t), lagarto = lagartario(t);
  const puerta = casasDeGuinea(t);
  const hitos = [entrada.hito, bocaDelTubo(t), lagarto.hito, ...pobladoGuinea(t)];
  let reloj = -1;
  return {
    fachadas: [puerta], hitos, amarres: [], enSeco: [],
    recortables: [t.materiales.basalto, entrada.panel, ...entrada.telas],
    actualizar(_dt, tiempo, pos, _dialogo, _npc, reducir) {
      const t = reducir ? 0 : tiempo;
      if (t === reloj || pos.x < -31 && !reducir) return;
      entrada.ondear(t);
      lagarto.actualizar(t);
      reloj = t;
    },
  };
}
