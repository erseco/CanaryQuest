import * as T from 'three';
import { corriente } from '../../sistemas/Crestas';
import type { ElBajon } from '../../sistemas/ElBajon';
const { sin, cos } = Math;
const proyectar = `
 varying vec3 sitio;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  sitio=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
const fragmento = `
 varying vec3 sitio;
 uniform float t,d;
 void main(){
  vec2 p=sitio.xy;
  p.y+=1.36;
  float u=p.x*.51;
  float luz=clamp(.454+p.y*.069,0.,1.);
  float b=p.y+.094*sin(p.x*3.822+t)+.052*sin(p.x*7.432-t*.653);
  vec3 alto=vec3(.006,.492,.641);
  vec3 bajo=vec3(.0019,.013,.087);
  vec3 tono=mix(bajo,alto,luz*luz);
  float caida=clamp((5.1-p.y)*.093,0.,1.);
  // Los haces salen de una misma porción de la superficie.
  float a=(p.x+2.872-.356*(p.y-4.9))/(1.+caida*.77);
  float f=.5+.5*sin(a*2.581+.381*sin(a*4.12+.213*t)+sin(1.132*a-t*.25));
  float g=.5+.5*cos(a*7.27-.243*t+.645*sin(4.151*a+.652*t));
  float r=pow(f,4.)*(.54+.46*g)+.33*pow(g,3.);
  float centro=exp(-.027*a*a);
  tono+=vec3(.085,.496,.469)*centro*luz*(.38+r*.547);
  float reflejo=sin(4.349*p.x+1.316*sin(b*19.34+u*.247+t)+sin(3.2*p.x+t*.787));
  float ondas=sin(32.75*b+reflejo*3.+t*.73+sin(p.x*3.518));
  float borde=smoothstep(3.943,5.562,b);
  tono+=vec3(.443,.743,.584)*smoothstep(.72,1.,.51*ondas+.49*reflejo)*borde*(.18+centro);
  tono+=vec3(.371,.793,.729)*borde*(.1+.47*centro)*(.47+.25*ondas+.16*reflejo);
  tono*=1.-.55*smoothstep(5.2,12.1,abs(p.x))-.123*d;
  gl_FragColor=vec4(max(tono,vec3(.001)),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`;
// Burbujas de agua en dos planos. Se proyecta un anillo con dos brillos
// en lugar de superponer varias esferas transparentes.
function motas(g: T.Group) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
 varying vec2 uv0;
 void main(){
   uv0=uv;
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`,
    fragmentShader: `
 varying vec2 uv0;
 void main(){
  vec2 v=uv0-.5;
  float d=length(v);
  float luz=1.-smoothstep(.049,.139,length(v-vec2(-.152,.221)));
  float filo=smoothstep(.259,.393,d)*(1.-smoothstep(.383,.5,d));
  gl_FragColor=vec4(.626,.991,1.,luz+.49*filo+.15*(1.-smoothstep(.13,.5,d)));
  #include <colorspace_fragment>
 }`,
  });
  const marcas = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, 130);
  marcas.frustumCulled = false;
  marcas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const eje = new T.Object3D();
  marcas.renderOrder = 3;
  g.add(marcas);
  const brillo = new T.InstancedMesh(
    new T.OctahedronGeometry(0.5, 0),
    new T.MeshBasicMaterial({ color: '#acecdf', transparent: true, opacity: 0.615, depthWrite: false }),
    106,
  );
  brillo.frustumCulled = false;
  brillo.renderOrder = 1;
  brillo.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.add(brillo);
  let semilla = 3232393;
  const azar = () => (semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0) / 4294967296;
  const particulas = Array.from({ length: brillo.count }, () => ({
    x: -6.6 + azar() * 13.2,
    y: -5 + azar() * 10,
    z: -1.6 + azar() * 1.645,
  }));
  const antes = particulas.map(p => ({ ...p }));
  let previo = 0,
    actual = -1;
  function pasar(j: ElBajon, t: number) {
    const dt = Math.max(0, Math.min(0.1, t - previo));
    previo = t;
    if (j.zona !== actual || j.quieto) {
      for (let i = 0; i < particulas.length; i++) Object.assign(particulas[i], antes[i]);
    }
    actual = j.zona;
    for (let i = 0; i < particulas.length; i++) {
      const p = particulas[i];
      const v = corriente(j.zona, p.x, p.y, t);
      if (!j.quieto) {
        p.x += dt * v.x;
        p.y += dt * (v.y + 0.136);
        if (p.x > 6.61) p.x -= 13.22;
        if (p.x < -6.61) p.x += 13.22;
        if (p.y > 5.182) p.y -= 10.364;
        if (p.y < -5.182) p.y += 10.364;
      }
      eje.position.set(p.x, p.y, p.z);
      eje.rotation.z = Math.atan2(v.y + 0.136, v.x);
      eje.scale.set(0.044 + 0.135 * Math.min(1.964, Math.hypot(v.x, v.y)), 0.025, 0.025);
      eje.updateMatrix();
      brillo.setMatrixAt(i, eje.matrix);
    }
    brillo.instanceMatrix.needsUpdate = true;
    eje.rotation.z = 0;
    for (let k = 0; k < marcas.count; k++) {
      const fase = k * 1.4725,
        lado = (k % 3) - 1;
      let x = ((k * 59.75) % 18) - 9,
        y = ((k * 2.173 + t * (0.205 + 0.186 * (k % 5))) % 14) - 7;
      let z = -5.15 + (k % 7) * 0.935,
        d = 0.042 + (k % 4) * 0.0251;
      x += 0.19 * sin(fase + y * 2.38 + t * 0.682);
      if (k > 106) {
        const u = (t * 0.943 + fase) % 1;
        x = j.x - 0.38 * cos(j.angulo) - cos(j.angulo) * u * 1.158 + 0.134 * sin(t * 3.026 + fase) + u * lado * 0.21;
        y = j.y - 0.111 - sin(j.angulo) * 0.45 + u * 0.584 + lado * 0.112 + 0.23 * u * u;
        z = 0.119;
        d = j.amarrado || j.quieto ? 0 : u * (1 - u) * (0.205 + 0.156 * Math.min(2.5, Math.hypot(j.vx, j.vy)));
      }
      eje.position.set(x, y, z);
      eje.scale.setScalar(d);
      eje.updateMatrix();
      marcas.setMatrixAt(k, eje.matrix);
    }
    marcas.instanceMatrix.needsUpdate = true;
  }
  return pasar;
}
export function oceano(g: T.Group) {
  const uniforms = { t: { value: 0 }, d: { value: 0 } };
  const plano = new T.Mesh(
    new T.PlaneGeometry(88, 58, 14, 12),
    new T.ShaderMaterial({ uniforms, vertexShader: proyectar, fragmentShader: fragmento }),
  );
  plano.position.set(0, 0, -12);
  g.add(plano);
  const burbujas = motas(g);
  return (j: ElBajon, t: number) => {
    uniforms.t.value = t;
    uniforms.d.value = j.zona === 1 ? 0.371 : 0;
    burbujas(j, t);
  };
}
