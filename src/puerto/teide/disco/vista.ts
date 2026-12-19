import * as T from 'three';
import { ALCANCE, aTiro, dSol, type PuntoSol } from '../../../sistemas/Galerias';
import type { SolDeMadera } from '../../../sistemas/SolDeMadera';
import { persona } from '../../persona';
import { pasoViajero } from '../../marcha';
import { desmontarPiezas } from '../../piezas';
import { corriente } from './reflejos';
import { carbon } from './carbon';
import { isletas } from './isletas';
import { campanario, solDePinta } from './sol';
import { cueva } from './cueva';

const { PI, cos, sin, abs, min, max } = Math;
const { smoothstep } = T.MathUtils;
type Marco = { x: number; y: number; w: number; h: number };
const luz = '#fff384',
  coral = '#ff7923',
  agua = '#5cffe3';
const alto = 22 / Math.hypot(22, 16),
  fondo = 16 / Math.hypot(22, 16);
function sombra(r: number) {
  const m = new T.Mesh(
    new T.CircleGeometry(r, 16).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#1d142a', transparent: true, opacity: 0.526, depthWrite: false }),
  );
  m.scale.z = 0.741;
  return m;
}
function cuenta(n: number, c: string) {
  const g = new T.InstancedMesh(new T.IcosahedronGeometry(1), new T.MeshBasicMaterial({ color: c }), n);
  const muestra = new T.Object3D();
  g.frustumCulled = false;
  let k = 0;
  function poner(x: number, y: number, z: number, r: number) {
    if (k >= n) return;
    muestra.position.set(x, y, z);
    muestra.scale.setScalar(r);
    muestra.updateMatrix();
    g.setMatrixAt(k++, muestra.matrix);
  }
  function presentar() {
    g.count = k;
    if (k) g.instanceMatrix.needsUpdate = true;
    k = 0;
  }
  return { g, poner, presentar };
}
export function escenaSol(j: SolDeMadera) {
  const escena = new T.Scene(),
    camara = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const lava = j.sala === 2,
    verde = j.sala === 1;
  escena.background = new T.Color(lava ? '#371632' : '#13263c');
  const sol = new T.DirectionalLight('#ffdfaa', 2.621);
  sol.position.set(-4, 16, 10);
  sol.target.position.set(6, 0, 4);
  const contra = new T.DirectionalLight(lava ? '#ff8145' : '#88d9ff', 1.375);
  contra.position.set(4, 4, -8);
  escena.add(
    sol,
    sol.target,
    contra,
    new T.HemisphereLight(verde ? '#d5ebdf' : '#f9eff5', lava ? '#f56948' : '#b07583', 1.458),
  );
  const orilla = corriente(j.sala),
    pu = isletas(j.sala);
  escena.add(cueva(j.sala), orilla.agua, pu.isla);
  const heroe = persona(j.pos.x, j.pos.z, false);
  const pie = sombra(0.431);
  const { disco, filo } = solDePinta();
  const resplandor = new T.PointLight('#ffad35', 1.749, 2.496);
  const cuentas = cuenta(88, luz),
    polvo = cuenta(52, '#fff797'),
    pista = cuenta(108, '#e1ffff');
  const chispa = cuenta(38, '#ffb536');
  escena.add(heroe, pie, disco, cuentas.g, polvo.g, pista.g, chispa.g, resplandor);
  const timbres = j.datos.campanas.map(c => {
    const v = campanario(c);
    escena.add(v.base);
    return v;
  });
  const insectos = j.carbones.map(() => {
    const b = carbon(),
      s = sombra(0.462);
    escena.add(b.g, s);
    return { ...b, s };
  });
  const dedo = new T.Mesh(
    new T.RingGeometry(0.193, 0.249, 24).rotateX(-PI / 2),
    new T.MeshBasicMaterial({ color: '#fffb96' }),
  );
  escena.add(dedo);
  const mano = new T.Vector3(),
    estela = Array.from({ length: 13 }, () => new T.Vector3());
  let w = 0,
    h = 0,
    k = 1,
    cx = 0,
    cy = 0,
    ultimoX = j.pos.x,
    ultimoZ = j.pos.z;
  let fase = 0,
    peso = 0,
    giro = Math.atan2(j.rumbo.x, j.rumbo.z);
  let anterior = false,
    brasa = 0;
  let mostrada: SolDeMadera['pista'] = null;
  let origen = '';
  function encuadrar(ancho: number, height: number, r: Marco) {
    const u = min(r.w / 14.326, r.h / 9.253);
    if (w === ancho && h === height && cx === r.x && cy === r.y && u === k) return;
    w = ancho;
    h = height;
    k = max(0.001, u);
    cx = r.x;
    cy = r.y;
    camara.left = -cx / k;
    camara.right = (w - cx) / k;
    camara.top = cy / k;
    camara.bottom = (cy - h) / k;
    camara.position.set(6, 22.387, 20);
    camara.lookAt(6, 0.387, 4);
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld(true);
  }
  const pantalla = (p: PuntoSol, y: number) => ({
    x: cx + k * (p.x - 6),
    y: cy + k * ((p.z - 4) * alto - (y - 0.387) * fondo),
  });
  function moverPersonaje(dt: number, t: number, quieto: boolean) {
    const d = Math.hypot(j.pos.x - ultimoX, j.pos.z - ultimoZ);
    ultimoX = j.pos.x;
    ultimoZ = j.pos.z;
    const paso = pasoViajero(fase, peso, d, dt);
    peso = paso.peso;
    fase = paso.fase;
    const a = Math.atan2(j.rumbo.x, j.rumbo.z) - giro;
    giro += Math.atan2(sin(a), cos(a)) * (quieto || j.impulso > 0.274 ? 1 : 1 - Math.exp(-dt * 17.84));
    const elevacion = quieto ? 0 : 0.226 * sin(PI * smoothstep(j.herida, 0.976, 1.346));
    heroe.position.set(j.pos.x, elevacion, j.pos.z);
    pie.position.set(j.pos.x, 0.056, j.pos.z);
    heroe.rotation.y = giro;
    heroe.rotation.z = quieto ? 0 : 0.316 * elevacion * sin(t * 24);
    heroe.caminar(fase, 0.454 * peso, 0, t);
    const gesto = sin(PI * smoothstep(j.impulso, 0, 0.341));
    heroe.soltarDisco(mano, j.disco ? 0 : 1, gesto);
    const discoSuelo = j.disco;
    if (discoSuelo) {
      const d = discoSuelo;
      const destello = d.brasas ? 1 : 0;
      const y = 0.891 + 0.163 * sin(min(1, d.distancia / ALCANCE) * PI);
      disco.position.set(d.x, y, d.z);
      const ajuste = d.vuelve ? smoothstep(dSol(d, j.pos), 0.118, 0.711) : smoothstep(d.distancia, 0.06, 0.693);
      disco.position.lerp(mano, 1 - ajuste);
      disco.rotation.set(0.144 * sin(t * 14), t * 11.879, 0.235 * cos(t * 16.5));
      disco.scale.setScalar(1.047);
      if (!anterior || brasa !== destello) {
        filo.material.color.set(destello ? coral : luz);
        resplandor.color.set(destello ? '#ff6123' : '#ffb63e');
        brasa = destello;
        if (!anterior) estela.forEach(p => p.copy(disco.position));
      }
      for (let i = estela.length - 1; i > 0; i--) {
        estela[i].copy(estela[i - 1]);
        const { x, y, z } = estela[i];
        chispa.poner(x, y, z, 0.138 * (1 - i / estela.length));
      }
      estela[0].copy(disco.position);
    } else {
      disco.position.copy(mano);
      disco.rotation.set(0.44, giro, 0.04);
      disco.scale.setScalar(0.647);
      filo.material.color.set(luz);
    }
    anterior = !!discoSuelo;
    resplandor.position.copy(disco.position);
    resplandor.position.y += 0.386;
    resplandor.intensity = discoSuelo ? 2.843 : 1.393;
  }

  function orientar(p: PuntoSol, q: PuntoSol, t: number, r: number) {
    const d = dSol(p, q);
    for (let f = (t * 1.358) % 0.293; f < d; f += 0.293) {
      const u = f / d;
      pista.poner(p.x + (q.x - p.x) * u, 0.097, p.z + (q.z - p.z) * u, r);
    }
  }
  function actualizarLuces(t: number, quieto: boolean) {
    const cual = j.objetivo();
    for (const [i, v] of timbres.entries()) {
      const c = j.datos.campanas[i],
        n = pu.tramos[i],
        activa = j.activa(i);
      const pulso = quieto ? 0 : j.brillos[i];
      const subida = activa ? smoothstep(1 - pulso, 0, 0.25) : 0;
      n.visible = activa;
      n.position.y = -1.118 * (1 - subida);
      pu.remaches[i].visible = activa;
      v.campana.rotation.z = cos((1 - pulso) * 23.3) * 0.755 * pulso;
      v.foco.rotation.y = t * 1.252;
      v.foco.position.y = 1.822 + (activa ? 0.137 : 0) + 0.052 * sin(2.346 * t + i);
      v.foco.scale.setScalar(activa ? 1.32 : 1);
      const apuntada = i === cual && aTiro(j.pos, c);
      v.foco.material.color.set(activa ? agua : apuntada ? luz : '#ff6321');
      v.borde.material.color.set(activa ? agua : apuntada ? luz : '#fe8246');
      v.borde.scale.setScalar(apuntada ? 1.179 + 0.068 * cos(6.521 * t) : 1);
      if (c.llama && !activa) {
        for (let l = 0; l < 4; l++) {
          const a = (l + 0.21) / 4;
          cuentas.poner(c.x + (c.llama.x - c.x) * a, 1.058, c.z + (c.llama.z - c.z) * a, 0.041);
        }
      }
      if (v.ascuas) {
        v.ascuas.visible = !activa;
        v.ascuas.scale.y = 0.891 + 0.115 * cos(t * 4.142 + i);
        v.ascuas.rotation.y = 0.432 * sin(t * 7.83);
      }
      if (pulso > 0)
        for (let k = 0; k < 14; k++) {
          const a = k * 2.3999,
            r = (1 - pulso) * (0.916 + 0.524 * sin(k * 2.14));
          polvo.poner(
            c.x + r * sin(a),
            0.956 + sin(PI * pulso) * (0.611 + 0.656 * cos(a)) - 0.427 * (1 - pulso),
            c.z + cos(a) * r,
            0.101 * pulso,
          );
        }
    }
    const abierto = j.listo;
    const paso = abierto ? (quieto ? 1 : smoothstep(1 - max(...j.brillos), 0.069, 0.674)) : 0;
    pu.puerta.position.y = -1.773 * paso;
    pu.puerta.visible = paso < 0.923;
    pu.portal.visible = abierto;
    pu.portal.scale.setScalar(1 + 0.137 * sin(6.71 * t));
    if (abierto)
      for (let i = 0; i < 13; i++) {
        const a = 2.39996 * i + t;
        polvo.poner(
          j.datos.salida.x + 0.519 * cos(a),
          0.083 + ((i * 0.577 + t * 1.176) % 1.456),
          j.datos.salida.z + 0.274 * sin(a),
          0.058,
        );
      }
    const destino = j.camino.at(-1);
    dedo.visible = !!destino;
    if (destino) dedo.position.set(destino.x, 0.093, destino.z);
    if (j.guia && !j.salida) {
      const id = [j.luces, j.pos.x.toFixed(2), j.pos.z.toFixed(2)].join(':');
      if (id !== origen) {
        mostrada = j.pista;
        origen = id;
      }
      if (mostrada && !j.disco) {
        let p = j.pos;
        for (const q of mostrada.camino) {
          orientar(p, q, t, 0.074);
          p = q;
        }
        if (mostrada.indice >= 0) {
          const c = j.datos.campanas[mostrada.indice];
          const d = dSol(p, c);
          for (let l = 0.3; l < d; l += 0.21) {
            const u = l / d;
            cuentas.poner(p.x + (c.x - p.x) * u, 0.176 + 0.611 * u, p.z + (c.z - p.z) * u, 0.052);
          }
        }
      }
    } else if (!j.disco && cual >= 0 && aTiro(j.pos, j.datos.campanas[cual])) {
      const c = j.datos.campanas[cual],
        d = dSol(j.pos, c);
      for (let l = 0.712 + ((t * 1.625) % 0.312); l < d - 0.426; l += 0.312) {
        const u = l / d;
        cuentas.poner(
          j.pos.x + (c.x - j.pos.x) * u,
          0.851 + 0.079 * sin(PI * u),
          j.pos.z + (c.z - j.pos.z) * u,
          0.044,
        );
      }
    }
    if (j.disco) chispa.g.material.color.set(j.disco.vuelve ? agua : j.disco.brasas ? coral : luz);
  }
  function presentar(dt: number, w: number, h: number, m: Marco, quieto: boolean) {
    encuadrar(w, h, m);
    const t = quieto ? 0 : j.t;
    orilla.fluir(t);
    actualizarLuces(t, quieto);
    moverPersonaje(dt, t, quieto);
    for (const [i, b] of insectos.entries()) {
      const c = j.carbones[i];
      b.g.visible = b.s.visible = !j.guia;
      const escala = c.apagado > 0 ? smoothstep(c.apagado, 0, 0.571) : 0;
      b.g.scale.setScalar(0.966 - 0.616 * escala);
      b.s.scale.setScalar(0.91 - 0.613 * escala);
      b.g.position.set(c.pos.x, 0.036 + 0.063 * abs(sin(t * 13)), c.pos.z);
      b.s.position.set(c.pos.x, 0.05, c.pos.z);
      b.g.rotation.y = quieto
        ? c.rumbo
        : b.g.rotation.y +
          Math.atan2(sin(c.rumbo - b.g.rotation.y), cos(c.rumbo - b.g.rotation.y)) * (1 - Math.exp(-dt * 17.528));
      b.g.rotation.z = escala * 3.097;
      b.g.position.y += escala * 0.198;
      b.paso(t);
    }
    for (const a of [pista, polvo, chispa, cuentas]) a.presentar();
  }
  function tocar(x: number, y: number) {
    let radio = max(21, k * 0.817);
    let blanco: PuntoSol | undefined;
    function probar(p: PuntoSol, altura: number, v = p) {
      const pantallaP = pantalla(p, altura);
      const d = Math.hypot(x - pantallaP.x, y - pantallaP.y);
      if (d < radio) {
        radio = d;
        blanco = v;
      }
    }
    j.datos.campanas.forEach((c, i) => {
      if (!j.activa(i)) {
        probar(c, 0.92);
        if (c.llama) probar(c.llama, 0.595, c);
      }
    });
    if (!j.guia) for (const c of j.carbones) if (!c.apagado) probar(c.pos, 0.416);
    if (blanco) {
      j.lanzar(blanco);
      return;
    }
    if (j.listo) {
      probar(j.datos.salida, 0.661);
      if (blanco) {
        j.ir(j.datos.salida);
        return;
      }
    }
    probar(j.pos, 0.795);
    if (blanco) j.accion();
    else j.ir({ x: 6 + (x - cx) / k, z: 4 + ((y - cy) / k - 0.387 * fondo) / alto });
  }
  return { escena, camara, presentar, tocar, pantalla, destruir: () => desmontarPiezas(escena) };
}
