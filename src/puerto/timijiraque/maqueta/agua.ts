import * as T from 'three';
import type { AguaQueSube } from '../../../sistemas/AguaQueSube';
import { CODO, TAJOS, PISOS } from '../../../sistemas/PasosDeSal';
import { andenes } from './rocas';

// Las bandas claras siguen la dirección del viento. La sombra bajo cada
// balsa la sigue al subir el nivel sin una segunda cámara de reflejos.
const vertice = `
 varying vec3 sitio;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   sitio=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const fragmento = `
 varying vec3 sitio;
 uniform float t, nivel, empuje;
 uniform vec2 centro, medida;
 uniform vec4 balsas;
 uniform vec3 cima, fondo;
 void main(){
   vec2 p=sitio.xz;
   vec2 zonas=medida-abs(p-centro);
   float borde=min(zonas.x,zonas.y);
   float a=sin(dot(p,vec2(1.32,2.973))-.9*t);
   float b=sin(dot(p,vec2(.397,5.691))+.58*t+.91*a);
   float c=sin(.676*p.x-4.439*p.y+sin(1.387*p.x+t)+2.53*b);
   float brillo=smoothstep(.954,1.,c)*smoothstep(.47,1.,b)*smoothstep(-.4,.95,a);
   float corriente= .59+.157*a+.091*b+.052*c;
   vec3 luz=vec3(.811,.978,.921);
   #ifdef COSTA
     vec2 q=abs(p-vec2(10.21,0.))-vec2(11.589,4.918);
     float playa=length(max(q,vec2(0.)));
     float mar=1.-smoothstep(.647,9.52,playa);
     float frente=cos(4.619*playa+t*1.751+.75*a+.443*b);
     float ola=smoothstep(.45,1.,frente)*smoothstep(-.8,1.,b+a*.521);
     vec3 color=mix(fondo,cima,clamp(mar*corriente+.194*mar+.055*a+.057*b,.01,1.));
     color=mix(color,luz,clamp(.746*brillo+.673*ola*mar+.287*(1.-smoothstep(.157,.382,playa)),0.,1.));
   #else
     float d=min(length(p-balsas.xy),length(p-balsas.zw));
     float sello=smoothstep(.029,.877,borde);
     vec3 color=mix(fondo,cima,.36*corriente+.379*nivel+.24*sello);
     float aro=length(p-(centro+vec2(-1.6,-1.23)));
     float frente=cos(aro*14.-t*5.+.497*c);
     float ola=smoothstep(.797,.993,frente)*empuje*(1.-smoothstep(.4,2.2,aro));
     float piedra=(1.-smoothstep(.124,.244,borde+.058*c+.043*a))*(.4+.22*b);
     color=mix(color,luz,clamp(.55*brillo+.491*ola+piedra,0.,1.));
     color*=.709+.291*smoothstep(.68,.929,d);
   #endif
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;

function lamina(g: T.Group, x: number, z: number, w: number, d: number, alto: string, bajo: string, costa = false) {
  const u = {
    t: { value: 0 },
    nivel: { value: 0 },
    empuje: { value: 0 },
    centro: { value: new T.Vector2(x, z) },
    medida: { value: new T.Vector2(w * 0.5, d * 0.5) },
    balsas: { value: new T.Vector4(-92, -92, -92, -92) },
    cima: { value: new T.Color(alto) },
    fondo: { value: new T.Color(bajo) },
  };
  const geo = new T.PlaneGeometry(w, d, Math.ceil(w / 2), Math.ceil(d / 2));
  const mat = new T.ShaderMaterial({
    vertexShader: vertice,
    fragmentShader: (costa ? '#define COSTA\n' : '') + fragmento,
    uniforms: u,
  });
  const m = new T.Mesh(geo, mat);
  m.rotation.x = -Math.PI * 0.5;
  m.position.set(x, 0, z);
  g.add(m);
  return { m, u };
}
export function superficie(g: T.Group) {
  const mar = lamina(g, 10.031, 0, 66, 59, '#27ddbd', '#094a84', true);
  mar.m.position.y = -0.578;
  const vasos = [0, 1].map(n =>
    lamina(g, andenes[n] + CODO * 0.5, 0, CODO - 0.85, 8.29, n ? '#66f8d3' : '#52e9e9', n ? '#206f90' : '#034587'),
  );
  const sal = TAJOS.map(a => lamina(g, a.x, a.z, 2.186, 2.496, '#ffd898', '#c34326'));
  return (j: AguaQueSube, t: number) => {
    mar.u.t.value = t;
    for (const [k, { m, u }] of vasos.entries()) {
      m.position.y = j.nivel(k);
      u.t.value = t;
      u.nivel.value = (m.position.y - PISOS[k] + 0.119) / 0.792;
      u.empuje.value = j.cruce === k && j.fase === 'bomba' ? Math.sin(Math.PI * j.u) : 0;
      const a = j.plataforma(k * 3 + 1),
        b = j.plataforma(k * 3 + 2);
      u.balsas.value.set(a.x, a.z, b.x, b.z);
    }
    for (const [k, { m, u }] of sal.entries()) {
      const v = j.lluvias[k],
        c = j.cosecha[k];
      m.visible = v > 0.008 && c < 0.95;
      m.position.y = PISOS[2] - 0.503 + 0.334 * v * (1 - c);
      u.nivel.value = v * 0.537 + 0.463 * c;
      u.t.value = 0.413 * t;
    }
  };
}
