// Peças 3D em estilo holograma (three.js), tiradas do Short da anestesia para reaproveitar em outros vídeos do HUD Neon.
import * as THREE from "three";
THREE.ColorManagement.enabled = false;
export const NEON = new THREE.Color("#42ffa1"), CIANO = new THREE.Color("#48dce8"), OURO = new THREE.Color("#f6c945"), VERM = new THREE.Color("#ff5268"), BRANCO = new THREE.Color("#f4fbf9");
export const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const r = (f: number, a: number, b: number) => { const u = cl((f - a) / (b - a)); return u * u * (3 - 2 * u); };
export const out = (f: number, a: number, b: number) => 1 - Math.pow(1 - cl((f - a) / (b - a)), 3);
export const back = (f: number, a: number, b: number) => { const u = cl((f - a) / (b - a)) - 1; return 1 + 2.6 * u * u * u + 1.6 * u * u; };
export const mixn = (a: number, b: number, k: number) => a + (b - a) * k;
export const rng = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const geo = (b: ArrayBuffer) => {
  const [nv, nt] = new Uint32Array(b, 0, 2); let o = 8;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12;
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12;
  g.setAttribute("extra", new THREE.BufferAttribute(new Float32Array(b, o, nv), 1)); o += nv * 4;
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, nt * 3), 1));
  return g;
};

// ---------- material holograma ----------
export const VS = `attribute float extra; varying vec3 vN,vP,vL; varying float vE;
#ifdef USE_INSTANCING
#define IM instanceMatrix
#else
#define IM mat4(1.0)
#endif
void main(){ vL=position; vE=extra; vec4 p=modelViewMatrix*IM*vec4(position,1.0); vP=p.xyz; vN=normalize(normalMatrix*mat3(IM)*normal); gl_Position=projectionMatrix*p; }`;
export const FS = `precision highp float; varying vec3 vN,vP,vL; varying float vE;
uniform vec3 uBase,uRim,uSul,uGlowC; uniform float uRimF,uRimP,uSulF,uSpec,uA,uT,uScan,uRev,uRevOn,uCorta; uniform vec4 uPt[6]; uniform vec3 uPc[6];
void main(){
  if(uCorta>.5 && gl_FrontFacing==false) discard;
  vec3 N=normalize(vN),V=normalize(-vP); if(dot(N,V)<0.) N=-N; float nv=clamp(dot(N,V),0.,1.);
  float fr=pow(1.-nv,uRimP); vec3 L=normalize(vec3(-.45,.75,.6)); float d=.5+.5*dot(N,L); d*=d;
  float sp=pow(max(dot(N,normalize(L+V)),0.),46.)*uSpec; float sp2=pow(max(dot(N,normalize(normalize(vec3(.9,-.1,.35))+V)),0.),24.)*uSpec*.5;
  vec3 c=uBase*(.10+1.05*d)*(1.-.62*vE*step(.01,uSulF))+uRim*fr*uRimF+uSul*vE*uSulF*(.35+.65*nv)+vec3(.8,1.,1.)*sp+uRim*sp2;
  float al=uA;
  for(int i=0;i<6;i++){ float k=exp(-dot(vL-uPt[i].xyz,vL-uPt[i].xyz)*19.); c+=uPc[i]*uPt[i].w*k*(.26+.75*vE); }
  c+=uRim*uScan*smoothstep(.93,1.,sin(vL.y*46.-uT*.12))*.5;
  if(uRevOn>.5){ float e=uRev-vL.y; if(e<0.) discard; c+=(uRim*1.6+.4)*exp(-e*22.); }
  gl_FragColor=vec4(c,al);
}`;
export type Op = { base?: string; rim?: THREE.Color; rimF?: number; rimP?: number; sul?: THREE.Color; sulF?: number; spec?: number; scan?: number; add?: boolean; lado?: THREE.Side };
export const holo = (o: Op = {}) => new THREE.ShaderMaterial({
  vertexShader: VS, fragmentShader: FS, transparent: true, side: o.lado ?? THREE.FrontSide, depthWrite: !o.add, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
  uniforms: {
    uBase: { value: new THREE.Color(o.base ?? "#0a4a55") }, uRim: { value: (o.rim ?? CIANO).clone() }, uSul: { value: (o.sul ?? NEON).clone() }, uGlowC: { value: NEON.clone() },
    uRimF: { value: o.rimF ?? 1 }, uRimP: { value: o.rimP ?? 2.4 }, uSulF: { value: o.sulF ?? 0 }, uSpec: { value: o.spec ?? 0.6 }, uA: { value: 1 }, uT: { value: 0 }, uScan: { value: o.scan ?? 0 }, uRev: { value: 0 }, uRevOn: { value: 0 }, uCorta: { value: 0 },
    uPt: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uPc: { value: Array.from({ length: 6 }, () => NEON.clone()) },
  },
});
export const luz = (cor: THREE.Color, op = 1) => new THREE.MeshBasicMaterial({ color: cor.clone(), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
export const comE = (g: THREE.BufferGeometry) => { g.setAttribute("extra", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };

// ---------- partículas ----------
export const pontos = (n: number, tam: number, cor: THREE.Color) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("cor", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("tam", new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  const c = g.attributes.cor.array as Float32Array; for (let i = 0; i < n; i++) cor.toArray(c, i * 3);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTam: { value: tam }, uA: { value: 1 } },
    vertexShader: `attribute vec3 cor; attribute float tam; varying vec3 vC; uniform float uTam; void main(){ vC=cor; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=min(90.,uTam*tam*3040./-p.z); gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vC; uniform float uA; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float a=exp(-d*d*5.)*.7+smoothstep(.42,.2,d)*.75; gl_FragColor=vec4(vC*a*uA,1.); }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; return p;
};
// arco entre dois pontos
export const arco = (a: THREE.Vector3, b: THREE.Vector3, alt: THREE.Vector3, raio: number, cor: THREE.Color) => {
  const curva = new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).add(alt), b);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: cor.clone() }, uK: { value: 0 }, uT: { value: 0 }, uQ: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float u; uniform vec3 uC; uniform float uK,uT,uQ,uA; void main(){ if(u>uK) discard; float falha=smoothstep(uQ*.5,uQ*.5-.06,abs(u-.5)); if(uQ>0. && falha>.5) discard; float p=pow(.5+.5*cos((u*2.-uT)*6.283),18.); gl_FragColor=vec4(uC*(.45+2.*p)*uA,1.); }`,
  });
  return { mesh: new THREE.Mesh(new THREE.TubeGeometry(curva, 60, raio, 8), m), curva, u: m.uniforms };
};
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
