import * as T from 'three';
import { PINAR } from '../../data/dialogos';
import type { Rincon } from '../../data/pueblos';
import { serin } from '../serin';
import { LIBROS, PLAZA } from './pinar-plano';
import type { Obras } from './pinar-taller';
import { garganta, trino } from './trino';

const { PI, sin, cos, atan2, abs } = Math;
const { lerp, smoothstep } = T.MathUtils;
type Ave = ReturnType<typeof serin>;
type Posadero = readonly [x: number, altura: number, z: number, giro: number];
const pretil: Posadero = [0.207,1.762,12.148,-2.324];
const libros: Posadero = [LIBROS.x+0.138,2.617,LIBROS.z,-2.515];
const acera: Posadero = [-2.471,0.0125,2.781,2.516];
const tejado: Posadero = [-3.526,3.338,4.878,2.012];
const marquesina: Posadero = [4.402,3.338,4.878,0.764];
const esquina: Posadero = [3.936,0.0125,2.663,-2.657];
const paradas = [acera,tejado,marquesina,esquina,marquesina,tejado];

function giro(a: number, b: number, t: number) {
  return a + atan2(sin(b-a),cos(b-a))*t;
}

function posar(ave: Ave, p: Posadero, t: number, quieto: boolean, voz=0, salto=0) {
  const [x,y,z,a] = p;
  const picar = quieto || voz || p===libros || p===tejado || p===marquesina ? 0
    : Math.max(0,1-7.5*abs(t%3.56-0.252),1-8.7*abs(t%3.56-0.577));
  const mirar = quieto ? 0 : 0.367*sin(1.58*t)+0.146*sin(4.799*t);
  ave.raiz.position.set(x,PLAZA+y+salto,z);
  ave.sombraPie.visible=p===pretil || p[1]<0.1;
  ave.sombraPie.position.y=0.002-salto;
  ave.raiz.rotation.set(0,a,0);
  ave.postura(quieto ? 0 : t,0,picar,voz,mirar,0);
}

/** La trayectoria sube antes de cruzar el alero. El aleteo pierde
 * amplitud al frenar y la mirada se orienta hacia el nuevo apoyo. */
function volar(ave: Ave, a: Posadero, b: Posadero, u: number, t: number, curva: number) {
  const f = smoothstep(u,0,1);
  const x = lerp(a[0],b[0],f);
  const altura = a[1] < 0.1 || b[1] < 0.1 ? 1.666 : curva ? 1.123 : 1.839;
  const joroba = sin(PI*u);
  const y = lerp(a[1],b[1],f) + altura*joroba;
  const z = lerp(a[2],b[2],f) - curva*joroba;
  const abrir = smoothstep(u,0.025,0.163) * (1-smoothstep(u,0.796,0.956));
  const freno = abrir*smoothstep(u,0.616,0.793);
  const rumbo = atan2(b[0]-a[0],b[2]-a[2]-curva*PI*cos(PI*u));
  const yaw = giro(giro(a[3],rumbo,smoothstep(u,0,0.233)),b[3],smoothstep(u,0.74,1));
  ave.raiz.position.set(x,PLAZA+y,z);
  ave.sombraPie.visible=false;
  ave.raiz.rotation.set(-0.174*sin(PI*2*u),yaw,0.163*curva*joroba);
  ave.postura(t,abrir,0,0,0,freno);
}

export function canarios(o: Obras) {
  const aves = pareja(o.t.audio);
  const { cantor, vecino } = aves;
  const nombre = PINAR.ave.nombre;
  for (const ave of [cantor,vecino]) {
    o.t.escena.add(ave.raiz);
    for (const m of ave.superficies) o.marcar(nombre,m);
  }
  for (let i=0;i<9;i++) {
    const x = pretil[0]-0.121+0.055*sin(i*2.7), z = pretil[2]-0.093+0.029*cos(i*1.41);
    o.t.pieza(o.t.formas.esfera,i%3 ? '#986734' : '#f4c664',x,PLAZA+1.768,z,0.011,0.008,0.016,0,i);
  }

  return aves;
}

/** Dos ritmos independientes. Uno de los canarios responde a los
 * pasos. El otro guía la mirada hacia los libros al avanzar el texto. */
export function pareja(audio?: Obras['t']['audio']) {
  const cantor = serin(), vecino = serin(false);
  let aqui=0, espera=0, vuelo=0, tiempo=0;
  let primerPlano=false, observacion=0, avance=0, enTejado=false, regreso=0;
  let cantando: (() => void) | undefined;
  function callar() {
    cantando?.();
    cantando=undefined;
  }
  function cruzar(dt: number, pos: T.Vector3, quieto: boolean) {
    if (quieto) {
      aqui=1;
      espera=vuelo=0;
      posar(vecino,tejado,0,true);
      return;
    }
    const p = paradas[aqui], siguiente = (aqui+1)%paradas.length, q = paradas[siguiente];
    const lejos = (a: Posadero) => Math.hypot(pos.x-a[0],pos.z-a[2]) > 2.726;
    espera+=dt;
    // Si alguien ocupa la acera, esperar arriba. Nunca se posa encima del viajero.
    if (!vuelo && (espera > (p[1] < 1 ? 7.126 : 4.939) || (p[1] < 1 && !lejos(p)))) {
      if (q[1] > 1 || lejos(q)) vuelo=0.001;
    }
    if (!vuelo) {
      const saltito = p[1] < 1 ? 0.087*Math.sin(PI*smoothstep(espera%3.56,1.89,2.152)) : 0;
      posar(vecino,p,espera,false,0,saltito);
      return;
    }
    const largo = p[1] > 1 && q[1] > 1 ? 1.328 : 0.924;
    if (q[1] < 1 && !lejos(q)) {
      // Sube de nuevo por la misma curva si el jugador llegó durante la bajada.
      vuelo = Math.max(0,vuelo-dt/largo);
      if (!vuelo) espera=3.68;
    } else vuelo = Math.min(1,vuelo+dt/largo);
    volar(vecino,p,q,vuelo,tiempo,0);
    if (vuelo===1) {
      aqui=siguiente;
      espera=vuelo=0;
    }
  }

  function actualizar(dt: number, pos: T.Vector3, reducir: boolean, detalle?: Rincon['detalle'], reverso=false) {
    const cerca = detalle?.tema==='serin';
    if (cerca !== primerPlano) {
      callar();
      primerPlano=cerca;
      observacion=0;
      if (cerca) {
        avance=0;
        enTejado=false;
        regreso=0;
      }
    }
    if (!cerca && Math.hypot(pos.x,pos.z-5)>34) return;
    if (!reducir) tiempo+=dt;
    cruzar(dt,pos,reducir);
    if (cerca && !reverso) {
      if (observacion<1.064 && observacion+dt>=1.064) cantando=trino(audio?.());
      observacion+=dt;
      posar(cantor,pretil,observacion,reducir,reducir ? 0 : garganta(observacion-1.08));
    } else {
      if (cerca && reverso && !avance) callar();
      if (reducir) {
        enTejado=cerca && reverso;
        avance=enTejado ? 1 : 0;
        regreso=0;
      } else if ((cerca || avance>0) && !enTejado) {
        avance=Math.min(1,avance+dt/(cerca ? 1.987 : 1.067));
        if (avance===1) enTejado=true;
      }
      if (enTejado && !cerca && !reducir) {
        regreso+=dt;
        if (regreso>5.674) {
          avance=Math.max(0,avance-dt/1.056);
          if (!avance) {
            enTejado=false;
            regreso=0;
          }
        }
      }
      if (avance>0 && avance<1) {
        if (enTejado) volar(cantor,libros,pretil,1-avance,tiempo,1.132);
        else volar(cantor,pretil,libros,avance,cerca ? avance*0.924 : tiempo,1.132);
      } else posar(cantor,enTejado ? libros : pretil,tiempo,reducir);
    }
    if (cerca) {
      const {x,y,z} = cantor.raiz.position;
      Object.assign(detalle,{x,y,z});
    }
  }
  posar(cantor,pretil,0,true);
  posar(vecino,acera,0,true);
  return { actualizar, callar, cantor, vecino };
}
