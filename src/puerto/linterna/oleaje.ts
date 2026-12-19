import * as T from 'three';
import { DESTELLO, type Linterna } from '../../sistemas/Linterna';

const { sin, cos, exp } = Math;

export function alturaOla(x: number, z: number, t: number) {
  return 0.051 * sin(1.381 * x + 1.736 * z + 1.828 * t)
    + 0.026 * cos(2.57 * z - 1.682 * t + sin(x * 1.716));
}

/** Un pulso suave por periodo. Los puntos en la boya conservan el
 * intervalo entre destellos aunque quien juega no perciba la luz. */
export function destello(t: number, periodo: number, quieto: boolean) {
  if (quieto) return 0.56;
  const edad = t % periodo;
  return exp(-4.37 * Math.min(edad, periodo - edad) ** 2);
}

export function oleaje(escena: T.Group) {
  const roques = Array.from({ length: 4 }, () => new T.Vector3());
  const boyas = Array.from({ length: 3 }, () => new T.Vector4());
  const barco = new T.Vector4();
  const uniforms = {
    tiempo: { value: 0 }, barco: { value: barco }, roques: { value: roques },
    boyas: { value: boyas }, giro: { value: 0 },
  };
  const superficie = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 mar;
      uniform float tiempo;
      void main() {
        vec3 p = position;
        p.y = .051 * sin(1.381 * p.x + 1.736 * p.z + 1.828 * tiempo)
            + .026 * cos(2.57 * p.z - 1.682 * tiempo + sin(p.x * 1.716));
        mar = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
      }
    `,
    fragmentShader: `
      varying vec3 mar;
      uniform float tiempo, giro;
      uniform vec3 roques[4];
      uniform vec4 boyas[3], barco;

      void main() {
        vec2 p = mar.xz;
        float t = tiempo;
        float fondo = 1.24*sin(1.48*p.x + .94*p.y - .77*t) + 1.6*cos(2.42*p.y - .49*t - p.x*.32);
        float rizo = sin(22.7*p.y + .84*sin(p.x*3.0 + t) - 2.45*t + fondo)
          + .52*cos(8.7*p.x - 7.*p.y + 3.0*t + 1.86*fondo);
        float ondas = sin(p.x*2.35 + t*.683 - 5.64*p.y) + cos(p.y*10.79 + t*.57 - fondo*2.74);
        float brillo = smoothstep(1.02, 1.63, rizo + .37*ondas) * (.476 + .368*sin(p.y*2.38 + fondo));
        float oleaje = .5 + mar.y * 6.;
        float orilla = 6.01+p.y+.29*cos(p.x*3.);
        for (int i=0; i<4; i++) {
          float d = length(roques[i].xy-p) - roques[i].z;
          orilla = min(orilla,d);
        }
        float agua = .28 + .51 * oleaje + .42 * (1.-smoothstep(.2,2.4,orilla));
        vec3 color = mix(vec3(.006,.026,.097),vec3(.012,.19,.245),agua);
        vec2 rumbo = vec2(sin(giro),cos(giro));
        float luz = abs(dot(p - vec2(0.,-7.), rumbo.yx*vec2(1.,-1.)));
        float haz = (1.-smoothstep(0., .41+.074*max(0.,p.y+6.), luz)) * max(0.,rumbo.y);
        color += vec3(.14,.143,.092)*haz*(.53+.47*oleaje);
        color += brillo*(.07+.19*oleaje+.31*haz)*vec3(.61,.883,.967);
        float espuma = orilla + .044*rizo - .081*sin(1.93*t+p.x*4.);
        color = mix(color,vec3(.461,.852,.869),.94*(1.-smoothstep(.014,.229,espuma)));
        color += vec3(.069,.18,.214) * (1.-smoothstep(.0,.092,abs(espuma-.35)));

        for (int i=0; i<3; i++) {
          vec2 b = p-boyas[i].xy;
          float d = length(b);
          float foco = boyas[i].z;
          float reflejo = max(0., 1.-abs(b.x+.082*rizo)/.29)*step(0.,b.y)*max(0.,1.-b.y*.56);
          color += vec3(.976,.549,.162) * (.109 + foco) * (max(0.,1.-d*1.12) * .51 + reflejo * (.5+.178*rizo));
          float aro = abs(d - .25 - boyas[i].w * .434);
          color += vec3(.524,.739,.715) * (1.-smoothstep(.0,.055,aro)) * max(0.,1.-boyas[i].w*.557);
        }

        vec2 local = p-barco.xy;
        vec2 proa = vec2(sin(barco.z),-cos(barco.z));
        float popa = -dot(local, proa);
        float lado = abs(dot(local,proa.yx*vec2(1.,-1.)));
        float estela = abs(lado-.28-.235*popa-.054*rizo);
        float burbuja = (1.-smoothstep(0.,.157,estela))*smoothstep(-.627,-.017,popa)
          *(1.-smoothstep(.46,2.8,popa)) * barco.w;
        float sombra = length(vec2(lado,.5*popa));
        color *= .53 + .47 * smoothstep(.184,.586,sombra);
        color += vec3(.564,.897,.893)*burbuja*(.72+.18*rizo);
        color = mix(vec3(.029,.024,.048),color,smoothstep(-7.44,-6.,p.y));
        gl_FragColor = vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
  const lienzo = new T.PlaneGeometry(52, 33, 138, 108);
  lienzo.rotateX(-Math.PI / 2);
  const mar = new T.Mesh(lienzo, superficie);
  escena.add(mar);
  return (j: Linterna, t: number) => {
    uniforms.tiempo.value = t;
    uniforms.giro.value = j.tranquilo ? -0.38 : ((j.tiempo / DESTELLO + 0.5) % 1 - 0.5) * Math.PI / 2;
    barco.set(j.x, j.z, j.rumbo, j.avance / 2.072);
    roques.forEach((v, i) => {
      const r = j.cala.roques[i];
      if (r) v.set(r.x, r.z, r.radio * 0.86);
      else v.set(110, 0, 0);
    });
    boyas.forEach((v, i) => {
      const b = j.cala.boyas[i];
      if (b) v.set(b.x, b.z, destello(j.tiempo, b.periodo, j.tranquilo), j.tranquilo ? 0.69 : j.tiempo % b.periodo);
      else v.set(110, 0, 0, 0);
    });
  };
}
