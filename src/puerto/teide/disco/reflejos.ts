import * as T from 'three';
import { GALERIAS } from '../../../sistemas/Galerias';

/** Una única superficie. La franja pálida sigue la distancia a los
 * cantiles y a los plintos de las campanas, incluso con el reloj parado. */
export function corriente(sala: number, ribera?: (x: number, z: number) => number) {
  const s = GALERIAS[sala],
    horno = sala === 2;
  const g = new T.PlaneGeometry(32, 23, 152, 112).rotateX(-Math.PI / 2);
  g.translate(6, -0.373, 4);
  const pos = g.attributes.position;
  const orilla = new T.BufferAttribute(new Float32Array(pos.count), 1);
  for (let i = 0; i < pos.count; i++) {
    let d = 4;
    const x = pos.getX(i),
      z = pos.getZ(i);
    if (ribera) {
      orilla.setX(i, ribera(x - 6, z));
      continue;
    }
    for (const [a, b, c, h, l] of s.suelo) {
      if (l !== undefined) continue;
      const dx = Math.max(0, a - x - 0.471, x - c - 0.471),
        dz = Math.max(0, b - z - 0.471, z - h - 0.471);
      d = Math.min(d, Math.hypot(dx, dz));
    }
    for (const p of s.campanas) d = Math.min(d, Math.hypot(x - p.x, z - p.z) - 0.471);
    orilla.setX(i, d);
  }
  g.setAttribute('orilla', orilla);
  const paleta = [
    ['#103c68', '#168daa', '#55dace', '#c7fff2'],
    ['#142c46', '#266761', '#68b982', '#d0ffb3'],
    ['#391730', '#a12e21', '#ff671f', '#ffd24e'],
  ][sala];
  const tiempo = { value: 0 };
  const m = new T.ShaderMaterial({
    uniforms: {
      tiempo,
      fondo: { value: new T.Color(paleta[0]) },
      medio: { value: new T.Color(paleta[1]) },
      cresta: { value: new T.Color(paleta[2]) },
      borde: { value: new T.Color(paleta[3]) },
    },
    vertexShader: `attribute float orilla;
   uniform float tiempo;
   varying vec2 canal;
   varying float d;
   void main() {
    canal = position.xz;
    d = orilla;
    vec3 p = position;
    p.y += .028*sin(tiempo*1.72+canal.x*2.7+canal.y*.356)+.018*cos(tiempo*2.6-canal.y*3.47);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
    fragmentShader: `uniform float tiempo;
  uniform vec3 fondo,medio,cresta,borde;
  varying float d;
  varying vec2 canal;
  void main(){
   vec2 p=canal;
   float t=tiempo;
   p.x+=.162*sin(1.43*p.y+t*.424)+.109*cos(2.07*p.x-t*.472);
   p.y+=.23*sin(1.31*p.x-t*.65)+.076*sin(5.32*p.x+t);
   float luz=sin(p.x*3.57+p.y*1.64-t*.4)+cos(p.y*5.87-t*.74)+.472*cos(p.x*8.112-p.y*1.88);
   float ribera=d+.033*sin(t*2.7+4.*p.x+3.46*p.y);
   float onda=.437+.276*luz;
   vec3 color=mix(fondo,medio,.126+.86*smoothstep(-.185,1.,onda));
   color=mix(color,cresta,.56*(1.-smoothstep(.12,1.,ribera)));
   ${
     horno
       ? `
   float pulso=abs(luz+.461*sin(t*1.456+p.x));
   color=mix(color,cresta,.935*(1.-smoothstep(.051,.586,pulso)));
   color=mix(color,borde,.814*(1.-smoothstep(.06,.186,pulso)));
   `
       : `
   float rizo=abs(sin(5.82*p.y+.729*sin(3.2*p.x+t*.74)-t)+cos(4.87*p.x+1.41*p.y+t*.679));
   color=mix(color,cresta,.37*(1.-smoothstep(.011,.147,rizo)));
   color=mix(color,borde,.731*smoothstep(.949,1.141,onda));
   `
   }
   float espuma=(1.-smoothstep(.063,.141,ribera))+.42*(1.-smoothstep(.008,.04,abs(ribera-.253-.077*sin(t*1.6+p.x))));
   color=mix(color,borde,espuma*(.697+.222*cos(8.*p.y+4.*p.x)));
   float lejos=smoothstep(.82,1.18,length((canal-vec2(6.,4.))/vec2(9.,6.121)));
   gl_FragColor=vec4(mix(color,.274*fondo,lejos),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`,
  });
  const agua = new T.Mesh(g, m);
  return {
    agua,
    fluir(t: number) {
      tiempo.value = t * (horno ? 0.714 : 1);
    },
  };
}
