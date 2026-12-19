import * as T from 'three';
import { ORION, RADIO_CAMPO, RETICULO } from '../../sistemas/Buscador';

export const estrellas = Object.values(ORION);

/** El campo se desplaza en coordenadas ecuatoriales, también el polvo
 * y las estrellas débiles. La retícula queda en el plano del ocular. */
export function lente() {
  const pesos = [0.86, 0.75, 0.68, 1.21, 0.83, 1.24, 0.74, 0.57, 0.53];
  const uniformes = {
    centro: { value: new T.Vector2() },
    difusion: { value: 0 },
    tiempo: { value: 0 },
    campo: { value: RADIO_CAMPO },
    blancos: { value: estrellas.map(({ x, y }, i) => new T.Vector3(x, y, pesos[i])) },
    acierto: { value: 0 },
    fin: { value: 0 },
    pulso: { value: 0 },
    radio: { value: RETICULO / RADIO_CAMPO },
  };
  const material = new T.ShaderMaterial({
    uniforms: uniformes,
    vertexShader: `
   varying vec2 disco;
   void main(){
    disco=uv*2.-1.;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
    fragmentShader: `
  varying vec2 disco;
  uniform vec3 blancos[9];
  uniform vec2 centro;
  uniform float difusion,tiempo,campo,acierto,fin,pulso,radio;
  float azar(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float humo(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(azar(i),azar(i+vec2(1.,0.)),f.x),
              mix(azar(i+vec2(0.,1.)),azar(i+1.),f.x),f.y);
  }
  float via(vec2 p){
   vec2 i=floor(p);
   float luz=azar(i);
   vec2 v=fract(p)-.2-.6*vec2(azar(i+9.),azar(i-23.));
   float r=length(v);
   float ancho=.013+.026*luz*luz+.078*difusion;
   return (.23+.71*luz*luz)*exp(-r*r/(ancho*ancho))*(.89+.11*sin(tiempo*1.72+11.*luz));
  }
  void main(){
   float d=length(disco);
   if(d>1.) discard;
   vec2 p=disco*campo+centro;
   float luz=humo(.258*p)*.6+humo(.624*p)*.31+humo(1.947*p)*.09;
   vec3 tono=mix(vec3(.015,.041,.117),vec3(.101,.239,.417),luz*luz);
   tono+=vec3(.134,.035,.15)*smoothstep(.416,.758,luz);
   tono+=vec3(.674,.811,.94)*(via(p*1.873)+.617*via(p*3.18+13.8))*(1.-.91*difusion);
   vec2 b=p-blancos[8].xy;
   float r=length(b*vec2(.93,1.34));
   // Dos alas de gas y un núcleo brillante. El detalle se pierde al desenfocar.
   float a=atan(b.y,b.x+.00001);
   float filamento=humo(3.21*b+2.)+humo(b*7.9)*.39+humo(b*13.8)*.21;
   float ala=1.+.32*cos(3.*a-.91)+.17*sin(8.*a+r*2.);
   float mancha=exp(-r*(2.14-.69*difusion))*ala;
   tono+=vec3(.86,.194,.434)*mancha*(.77+mix(filamento,.5,difusion));
   tono+=vec3(.34,.81,.993)*exp(-r*3.79);
   for(int i=0;i<8;i++){
     vec3 estrella=blancos[i];
     vec2 v=(p-estrella.xy)*(.97/estrella.z);
     float n=length(v);
     float halo=.23+difusion*.69;
     float f=.078+difusion*.917;
     float t=.93+.07*sin(2.42*tiempo+float(i)*3.63);
     vec3 c=i==3?vec3(1.,.386,.111):mix(vec3(.371,.632,1.),vec3(.728,.833,1.),fract(float(i)*.497));
     float cola=exp(-min(abs(v.x),abs(v.y))*46.-n*3.47);
     float foco=exp(-n*n/(f*f));
     float anillo=exp(-abs(n-f*.92)*15.);
     tono+=c*(.82*exp(-n/halo)+.625*cola*(1.-difusion))*(1.-.39*difusion)*t;
     tono+=mix(vec3(1.),c,.56+difusion*.394)*foco*(1.71-1.355*difusion);
     tono+=c*.433*anillo*difusion;
   }
   tono*=1.-.245*smoothstep(.72,.986,d);
   // Pieza grabada, sin cruz sobre el astro centrado.
   float grosor=max(.0021,.56*fwidth(d));
   float radioC=radio*(1.+pulso*.553);
   float cruz=(1.-smoothstep(grosor*.55,grosor*1.65,min(abs(disco.x),abs(disco.y))))*step(radioC*1.24,d);
   float aro=1.-smoothstep(grosor,grosor*1.86,abs(d-radioC));
   vec3 hilo=mix(vec3(1.,.403,.315),vec3(.451,1.,.796),acierto);
   tono=mix(tono,hilo,(.67*cruz+.911*aro)*(1.-fin));
   tono+=vec3(.215,.47,.724)*smoothstep(.967,1.,d);
   tono+=vec3(.016,.047,.061)*smoothstep(.0,.47,disco.y)*max(0.,-.12-disco.x);
   gl_FragColor=vec4(tono,1.);
  }`,
  });
  const cristal = new T.Mesh(new T.PlaneGeometry(2, 2, 12, 12), material);
  return { cristal, uniformes };
}
