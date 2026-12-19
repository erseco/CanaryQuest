import * as T from 'three';
import type { Obras } from '../sitios/pinar-taller';
import { JAMEOS } from '../../data/dialogos';

/** El reflejo se proyecta hacia el lucernario desde el ojo. No hace falta
 * duplicar la escena ni el búfer de profundidad en cada fotograma. */
export function aguaJameos(o: Obras) {
  const { t } = o;
  const instante = { value: 0 },
    oscuridad = { value: 0 };
  const vertice = `
 varying vec3 mundo;
 varying vec2 coord;
 void main(){
  coord=uv;
  vec4 p=modelMatrix*vec4(position,1.);
  mundo=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
  const final = `
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
  function agua(g: T.BufferGeometry, azul: boolean) {
    const m = new T.ShaderMaterial({
      uniforms: { instante, oscuridad },
      defines: azul ? { JARDIN: 1 } : {},
      transparent: !azul,
      depthWrite: azul,
      vertexShader: vertice,
      fragmentShader:
        `
 varying vec3 mundo;
 varying vec2 coord;
 uniform float instante;
 uniform float oscuridad;
 void main(){
  vec2 p=mundo.xz;
  float t=instante;
  vec3 ojo=normalize(cameraPosition-mundo);
  vec2 ola=vec2(sin(p.y*5.2+t*.87)+.33*sin(dot(p,vec2(4.,2.3))-1.91*t),
    cos(3.2*p.x-1.6*p.y+.72*t)+.59*cos(14.1*p.y+p.x*1.35-t*1.218));
  vec3 r=reflect(-ojo,normalize(vec3(.015*ola.x,1.,.017*ola.y)));
  vec2 q=1.92*p+.19*ola;
  float encaje=sin(q.x*3.1+q.y*2.7+.66*t)+sin(q.x*2.45-q.y*4.-t)+cos(q.x*.68+q.y*4.2+t*.69);
  float hilo=1.-smoothstep(.0,.158,abs(encaje-.795));
  float brillo=pow(max(0.,dot(r,normalize(vec3(-.48,.834,.137)))),135.);
  #ifdef JARDIN
   float orilla=smoothstep(.70,1.,coord.x);
   float luz=clamp(.19+coord.x*.28+.032*ola.y+.237*orilla+.041*encaje,.0,1.);
   vec3 color=mix(vec3(.003,.166,.354),vec3(.048,.904,1.117),luz);
   color+=vec3(.27,.355,.34)*(hilo*.498+orilla*.664)+brillo*.74;
   gl_FragColor=vec4(color*(1.-oscuridad*.55),1.);
  #else
   vec2 lucero=(p+r.xz*7.58/max(.02,r.y)-vec2(.55,-2.05))*vec2(.822,.689);
   float lejos=smoothstep(1.48,2.58,length(cameraPosition-mundo));
   float clave=(1.-smoothstep(.61,1.21,length(lucero)+.067*ola.x))*lejos;
   float halo=(1.-smoothstep(.28,4.87,length(lucero)))*lejos;
   float superficie=1.-smoothstep(.09,3.83,length(p-vec2(1.13,-1.31)));
   float boca=smoothstep(5.,13.4,abs(p.x+ola.y*.153+4.64*r.x));
   float fresco=pow(1.-clamp(ojo.y,0.,1.),3.);
   float mancha=.244*superficie+.566*boca+.225*hilo+ola.y*.043+.026*sin(coord.x*44.);
   vec3 color=mix(vec3(.002,.083,.162),vec3(.018,.751,.836),mancha);
   color+=vec3(.64,.935,1.)*(.17*fresco+.143*halo+clave*1.145+.063*encaje*halo);
   color+=vec3(.92,.677,.236)*pow(boca,3.)*fresco;
   float alfa=clamp(.285+.28*fresco+.075*boca+.213*superficie+clave*.71,.16,.962);
   gl_FragColor=vec4(color*(1.-oscuridad*.611),alfa);
  #endif
  ` + final,
    });
    const malla = new T.Mesh(g, m);
    t.escena.add(malla);
    return o.marcar(JAMEOS.paradas[azul ? 4 : 1].nombre, malla);
  }
  const lago = agua(new T.PlaneGeometry(28.321, 12.328, 18, 8).rotateX(-Math.PI / 2), false);
  lago.position.set(0, -0.213, -3.981);
  lago.renderOrder = 1;
  // Haz inclinado. El extremo inferior se disuelve antes de tocar el lago.
  const rayo = new T.CylinderGeometry(0.946, 1.596, 7.47, 20, 3, true);
  const p = rayo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      f = y / 7.47 + 0.5;
    p.setXYZ(i, p.getX(i) + 1.14 - f * 0.586, y + 3.516, p.getZ(i) - 1.31 - f * 0.708);
  }
  const haz = new T.Mesh(
    rayo,
    new T.ShaderMaterial({
      uniforms: { instante, oscuridad },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: vertice,
      fragmentShader:
        `
varying vec3 mundo; varying vec2 coord; uniform float instante; uniform float oscuridad;
void main(){
 float pulsos=.864+.106*sin(coord.x*37.699+instante*.618)+.13*sin(coord.x*87.96-instante*.412);
 float a=smoothstep(.0,.31,coord.y)*(.061+.146*coord.y)*pulsos;
 gl_FragColor=vec4(.743,.883,.902,a*(1.-oscuridad*.889)*smoothstep(1.,3.,length(cameraPosition-mundo)));
` + final,
    }),
  );
  haz.renderOrder = 2;
  t.escena.add(haz);
  const fondo = t.materiales.basalto.clone();
  fondo.color.set('#388889');
  fondo.emissive.set('#0c4d5b');
  const g = new T.PlaneGeometry(28.448, 12.559, 15, 7);
  t.superficie(g, fondo, 0, -0.873, -3.955, 1, 1, 1, 2.264, -Math.PI / 2);
  g.dispose();
  return {
    piscina: (g: T.BufferGeometry) => agua(g, true),
    actualizar(segundos: number, noche: number) {
      instante.value = segundos;
      oscuridad.value = noche;
    },
  };
}
