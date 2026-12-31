// Mundo 3D do Short da anestesia (HUD neon): uma cena three.js só, tudo em função do quadro.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import fonte from "three/examples/fonts/helvetiker_bold.typeface.json";
import F from "./fala.json";

THREE.ColorManagement.enabled = false;
export const W = 1080, H = 1920;
export const I = F.ini as Record<string, number>;
export const DUR = F.dur;
// quadro em que a palavra é dita
const lp = (x: string) => x.toLowerCase().replace(/[.,?!]/g, "");
export const q = (p: string, desde = 0) => (F.fala as { w: string; f: number }[]).find((x) => x.f >= desde && lp(x.w) === p)!.f;
// cenas: início de cada uma
export const C = {
  conta: 0, lua: I.sono, acorda: q("se", I.sono) - 5, coma: q("é", q("corte")) - 6, cerebro: q("e", q("desfazer")) - 5,
  cidade: I.cidade - 5, som: q("o", q("completa")) - 6, volta: I.acordar - 4, corpo: I.surpresa - 3, raro: I.medo - 5, fim: I.siga - 5,
};
const NEON = new THREE.Color("#42ffa1"), CIANO = new THREE.Color("#48dce8"), OURO = new THREE.Color("#f6c945"), VERM = new THREE.Color("#ff5268"), BRANCO = new THREE.Color("#f4fbf9");
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const r = (f: number, a: number, b: number) => { const u = cl((f - a) / (b - a)); return u * u * (3 - 2 * u); };
const out = (f: number, a: number, b: number) => 1 - Math.pow(1 - cl((f - a) / (b - a)), 3);
const back = (f: number, a: number, b: number) => { const u = cl((f - a) / (b - a)) - 1; return 1 + 2.6 * u * u * u + 1.6 * u * u; };
const mixn = (a: number, b: number, k: number) => a + (b - a) * k;
const rng = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export type Modelos = Record<"cerebro" | "cabeca" | "corpo", ArrayBuffer>;
const geo = (b: ArrayBuffer) => {
  const [nv, nt] = new Uint32Array(b, 0, 2); let o = 8;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12;
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(b, o, nv * 3), 3)); o += nv * 12;
  g.setAttribute("extra", new THREE.BufferAttribute(new Float32Array(b, o, nv), 1)); o += nv * 4;
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, nt * 3), 1));
  return g;
};

// ---------- material holograma ----------
const VS = `attribute float extra; varying vec3 vN,vP,vL; varying float vE;
#ifdef USE_INSTANCING
#define IM instanceMatrix
#else
#define IM mat4(1.0)
#endif
void main(){ vL=position; vE=extra; vec4 p=modelViewMatrix*IM*vec4(position,1.0); vP=p.xyz; vN=normalize(normalMatrix*mat3(IM)*normal); gl_Position=projectionMatrix*p; }`;
const FS = `precision highp float; varying vec3 vN,vP,vL; varying float vE;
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
type Op = { base?: string; rim?: THREE.Color; rimF?: number; rimP?: number; sul?: THREE.Color; sulF?: number; spec?: number; scan?: number; add?: boolean; lado?: THREE.Side };
const holo = (o: Op = {}) => new THREE.ShaderMaterial({
  vertexShader: VS, fragmentShader: FS, transparent: true, side: o.lado ?? THREE.FrontSide, depthWrite: !o.add, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
  uniforms: {
    uBase: { value: new THREE.Color(o.base ?? "#0a4a55") }, uRim: { value: (o.rim ?? CIANO).clone() }, uSul: { value: (o.sul ?? NEON).clone() }, uGlowC: { value: NEON.clone() },
    uRimF: { value: o.rimF ?? 1 }, uRimP: { value: o.rimP ?? 2.4 }, uSulF: { value: o.sulF ?? 0 }, uSpec: { value: o.spec ?? 0.6 }, uA: { value: 1 }, uT: { value: 0 }, uScan: { value: o.scan ?? 0 }, uRev: { value: 0 }, uRevOn: { value: 0 }, uCorta: { value: 0 },
    uPt: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uPc: { value: Array.from({ length: 6 }, () => NEON.clone()) },
  },
});
const luz = (cor: THREE.Color, op = 1) => new THREE.MeshBasicMaterial({ color: cor.clone(), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false });
const comE = (g: THREE.BufferGeometry) => { g.setAttribute("extra", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); return g; };

// ---------- partículas ----------
const pontos = (n: number, tam: number, cor: THREE.Color) => {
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
const arco = (a: THREE.Vector3, b: THREE.Vector3, alt: THREE.Vector3, raio: number, cor: THREE.Color) => {
  const curva = new THREE.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).add(alt), b);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uC: { value: cor.clone() }, uK: { value: 0 }, uT: { value: 0 }, uQ: { value: 0 }, uA: { value: 1 } },
    vertexShader: `varying float u; void main(){ u=uv.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying float u; uniform vec3 uC; uniform float uK,uT,uQ,uA; void main(){ if(u>uK) discard; float falha=smoothstep(uQ*.5,uQ*.5-.06,abs(u-.5)); if(uQ>0. && falha>.5) discard; float p=pow(.5+.5*cos((u*2.-uT)*6.283),18.); gl_FragColor=vec4(uC*(.45+2.*p)*uA,1.); }`,
  });
  return { mesh: new THREE.Mesh(new THREE.TubeGeometry(curva, 60, raio, 8), m), curva, u: m.uniforms };
};

export type Mundo = { render: (f: number) => void; dispose: () => void };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const REG = [V(-0.62, 0.42, 0.42), V(-0.52, 0.72, -0.18), V(-0.62, 0.22, -0.62), V(-0.7, -0.22, 0.2), V(-0.36, 0.42, 0.95), V(-0.8, 0.22, -0.12)];
export const MOOCA = V(-1.25, 0, 1.2), PINH = V(1.25, 0, -1.1);
const ESC = 190; // sobe o centro do quadro para sobrar espaço para a legenda

// câmera de cada cena (usada também para prender as etiquetas)
export const camera = (f: number) => {
  const cam = new THREE.PerspectiveCamera(35, W / H, 0.1, 200);
  const orb = (alvo: THREE.Vector3, d: number, az: number, el: number) => { cam.position.set(alvo.x + d * Math.sin(az) * Math.cos(el), alvo.y + d * Math.sin(el), alvo.z + d * Math.cos(az) * Math.cos(el)); cam.lookAt(alvo); };
  const ini = [...Object.values(C)].filter((x) => x <= f).pop()!; const prox = Object.values(C).find((x) => x > f) ?? 9999;
  const z = (1 + (ini === 0 ? 0 : 0.55 * (1 - out(f, ini, ini + 16)))) * (1 - 0.35 * Math.pow(cl((f - prox + 9) / 9), 2)); // chega de longe e sai mergulhando
  const u = f - ini;
  if (f < C.lua) orb(V(0, 0, 0), 12.2, 0.05 * Math.sin(f / 30), 0.03);
  else if (f < C.acorda) orb(V(0, 0, 0), 11.6 * z, 0.35 - u * 0.006, 0.08);
  else if (f < C.coma) orb(V(0, -0.5, 0), 12.6 * z, -0.95 + 0.5 * r(f, q("acordaria"), q("corte")), 0.08);
  else if (f < C.cerebro) orb(V(0, 0, 0), 13 * z, -0.42 + u * 0.0045, 0.5);
  else if (f < C.cidade) orb(V(0, -0.1, 0), 9.6 * z, -1.35 + u * 0.0045, 0.14);
  else if (f < C.som) orb(V(0, 1.0, 0), mixn(17, 13.4, r(f, C.cidade + 40, q("mooca"))) * z, mixn(-1.15, 0.12, r(f, C.cidade, q("pinheiros"))) + 0.0012 * u, mixn(0.62, 0.72, r(f, q("com", q("telefone")), q("mooca"))));
  else if (f < C.volta) orb(V(0, -0.5, 0), 12.6 * z, mixn(-1.05, -1.42, r(f, C.som, C.volta)), 0.05);
  else if (f < C.corpo) orb(V(0, 0, 0), 12 * z, -0.5 + u * 0.02, 0.05);
  else if (f < C.raro) orb(V(0, mixn(0.95, 0, r(f, q("ele", C.corpo) - 6, q("músculo") - 8)), 0), mixn(7.4, 12, r(f, q("ele", C.corpo) - 6, q("músculo") - 8)) * z, 0.42 - u * 0.0032, 0.06);
  else if (f < C.fim) orb(V(0, 0, 0), mixn(15, 11, r(f, C.raro, C.fim)) * z, 0.3 - u * 0.003, 0.36);
  else orb(V(0, 0, 0), 9, 0.1, 0.05);
  cam.setViewOffset(W, H, 0, f >= C.fim ? 0 : f < C.lua ? 170 : ESC, W, H); cam.updateMatrixWorld(); return cam;
};
// posição na tela de um ponto do mundo
export const tela = (f: number, p: THREE.Vector3) => { const v = p.clone().project(camera(f)); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; };

export const criar = (canvas: HTMLCanvasElement, M: Modelos): Mundo => {
  const rd = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  rd.setPixelRatio(1); rd.setSize(W, H, false); rd.outputColorSpace = THREE.LinearSRGBColorSpace; rd.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(); cena.background = new THREE.Color("#031015");
  const G: Record<string, THREE.Group> = {}; Object.keys(C).forEach((n) => { G[n] = new THREE.Group(); cena.add(G[n]); });
  const font = new Font(fonte as never);
  const texto = (s: string, tam: number, prof: number) => { const g = new TextGeometry(s, { font, size: tam, depth: prof, curveSegments: 14, bevelEnabled: true, bevelThickness: tam * 0.035, bevelSize: tam * 0.025, bevelSegments: 5 } as never); g.center(); return comE(g); };

  // ----- fundo: brilho, estrelas e chão em grade -----
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uC: { value: new THREE.Color("#0b3c44") } },
    vertexShader: `varying vec4 p; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); p=gl_Position; }`,
    fragmentShader: `varying vec4 p; uniform vec3 uC; void main(){ vec2 s=p.xy/p.w; s.y-=.27; s.x*=.62; float g=exp(-dot(s,s)*3.1); gl_FragColor=vec4(mix(vec3(.010,.055,.075),uC,g),1.); }`,
  })); ceu.renderOrder = -10; cena.add(ceu);
  const R0 = rng(3), est = pontos(420, 0.011, CIANO); { const p = est.geometry.attributes.position.array as Float32Array, t = est.geometry.attributes.tam.array as Float32Array; for (let i = 0; i < 420; i++) { p[i * 3] = (R0() - 0.5) * 26; p[i * 3 + 1] = (R0() - 0.5) * 26; p[i * 3 + 2] = (R0() - 0.5) * 26; t[i] = 0.4 + R0() * 1.3; } } cena.add(est);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: CIANO.clone() }, uA: { value: 0.3 }, uT: { value: 0 } },
    vertexShader: `varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 v; uniform vec3 uC; uniform float uA,uT; void main(){ vec2 g=abs(fract(v)-.5); vec2 w=fwidth(v)*1.2; float l=max(smoothstep(.5-w.x,.5,g.x),smoothstep(.5-w.y,.5,g.y)); float d=length(v); float o=exp(-pow(d-uT,2.)*1.4); gl_FragColor=vec4(uC*(l*(.5+2.2*o))*uA*exp(-d*.17),1.); }`,
  })); chao.rotation.x = -Math.PI / 2; cena.add(chao);

  const aneis = (g: THREE.Group, n: number, R: number, cor: THREE.Color, tubo = 0.012) => Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, tubo, 8, 128), luz(cor)); g.add(m); return m; });

  // ----- 1. contagem: números de vidro caindo num túnel -----
  const tun = aneis(G.conta, 22, 2.35, CIANO, 0.014);
  const NUM = [10, 9, 8, 7, 6, 5, 4]; const PASSO = 15;
  const nums = NUM.map((n) => { const m = new THREE.Mesh(texto(String(n), 2.1, 0.6), holo({ base: "#17a583", rim: NEON, rimF: 1.3, rimP: 1.6, spec: 1 })); G.conta.add(m); return m; });

  // ----- 2. lua que se quebra -----
  const lua = new THREE.Shape(); lua.absarc(0, 0, 1.25, Math.PI * 0.32, Math.PI * 1.68, false); lua.absarc(0.62, 0, 1.03, Math.PI * 1.585, Math.PI * 0.415, true);
  const gLua = comE(new THREE.ExtrudeGeometry(lua, { depth: 0.34, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.13, bevelSegments: 8, curveSegments: 60 })); gLua.center();
  const mLua = new THREE.Mesh(gLua, holo({ base: "#c08a1c", rim: OURO, rimF: 0.8, spec: 0.9 })); G.lua.add(mLua);
  const zz = [0, 1, 2].map((i) => { const m = new THREE.Mesh(texto("Z", 0.42 + i * 0.13, 0.12), holo({ base: "#1c7f8c", rim: CIANO, rimF: 1.1, spec: 0.8 })); G.lua.add(m); return m; });
  const NC = 520, cacos = new THREE.InstancedMesh(comE(new THREE.TetrahedronGeometry(0.105)), holo({ base: "#c08a1c", rim: OURO, rimF: 1.3, spec: 1, lado: THREE.DoubleSide }), NC); cacos.frustumCulled = false; G.lua.add(cacos);
  const R1 = rng(11), cp: { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Vector3 }[] = [];
  while (cp.length < NC) { const x = (R1() - 0.5) * 2.6, y = (R1() - 0.5) * 2.6; if (x * x + y * y < 1.6 && (x - 0.62) ** 2 + y * y > 1.06) cp.push({ p: V(x + 0.42, y, (R1() - 0.5) * 0.5), v: V(x * 0.9 + (R1() - 0.5) * 1.6, y * 0.9 + (R1() - 0.3) * 1.7, (R1() - 0.4) * 3), r: V(R1() * 6, R1() * 6, R1() * 6) }); }

  // ----- cabeça (acorda / som) -----
  const gCab = geo(M.cabeca), gCer = geo(M.cerebro), gCor = geo(M.corpo);
  const fazCabeca = (g: THREE.Group, op: Op) => {
    const pre = new THREE.Mesh(gCab, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); pre.renderOrder = 4;
    const m = new THREE.Mesh(gCab, holo({ add: true, scan: 0.35, ...op })); m.renderOrder = 5; const h = new THREE.Group(); h.add(pre, m); g.add(h); return { h, m: m.material as THREE.ShaderMaterial, pre };
  };
  const cabA = fazCabeca(G.acorda, { base: "#0a3a43", rimF: 1.05, rimP: 2.0, spec: 0.16 }); const alarme = aneis(G.acorda, 4, 1.5, VERM, 0.02);

  // ----- 3. botão que controla o coma -----
  const base3 = new THREE.Mesh(comE(new THREE.CylinderGeometry(1.32, 1.42, 0.42, 96)), holo({ base: "#082c35", rimF: 0.6, spec: 0.4 }));
  const perf = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return new THREE.Vector2(Math.cos(a) * (i % 2 ? 0.92 : 0.99), Math.sin(a) * (i % 2 ? 0.92 : 0.99)); });
  const botao = new THREE.Group(), gB = comE(new THREE.ExtrudeGeometry(new THREE.Shape(perf), { depth: 0.62, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 4 })); gB.rotateX(-Math.PI / 2);
  botao.add(new THREE.Mesh(gB, holo({ base: "#0d3f4b", rimF: 0.75, spec: 0.45 }))); const risco = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.06, 0.8), new THREE.MeshBasicMaterial({ color: BRANCO })); risco.position.set(0, 0.73, -0.5); botao.add(risco); botao.position.y = 0.2; G.coma.add(base3, botao);
  const TK = 44, ticks = Array.from({ length: TK }, (_, i) => { const a = -2.35 + (4.7 * i) / (TK - 1), m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, i % 11 === 0 ? 0.46 : 0.3), luz(CIANO)); m.position.set(Math.sin(a) * 1.86, 0, -Math.cos(a) * 1.86); m.rotation.y = -a; G.coma.add(m); return m; });
  const halo3 = aneis(G.coma, 3, 2.25, NEON, 0.012); halo3.forEach((m) => (m.rotation.x = Math.PI / 2));

  // ----- 4. cérebro -----
  const mCer = holo({ base: "#0f5a66", rim: CIANO, rimF: 0.85, rimP: 2.6, sul: NEON, sulF: 0.34, spec: 0.55 }); const cer = new THREE.Mesh(gCer, mCer); cer.scale.setScalar(1.12); G.cerebro.add(cer);
  const PARES = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 1], [5, 2], [5, 3], [5, 0]];
  const arcC = PARES.map(([a, b]) => { const A = REG[a].clone().multiplyScalar(1.12), B = REG[b].clone().multiplyScalar(1.12), m = A.clone().add(B).multiplyScalar(0.5); const k = arco(A, B, V(m.x < 0 ? -0.85 : 0.85, m.y * 0.55, m.z * 0.3), 0.02, NEON); G.cerebro.add(k.mesh); return k; });
  const nos = pontos(6, 0.13, BRANCO); REG.forEach((p, i) => p.clone().multiplyScalar(1.16).toArray(nos.geometry.attributes.position.array as Float32Array, i * 3)); G.cerebro.add(nos);
  const orbC = aneis(G.cerebro, 3, 1.95, CIANO, 0.007); orbC.forEach((m, i) => m.rotation.set(Math.PI / 2 + (i - 1) * 0.24, (i - 1) * 0.3, 0));

  // ----- 5. cidade -----
  const R2 = rng(21), pred: { x: number; z: number; w: number; d: number; h: number }[] = [];
  for (let i = -15; i <= 15; i++) for (let j = -17; j <= 17; j++) { const x = i * 0.42 + (i % 4 === 0 ? 0.04 : 0), z = j * 0.42; const dist = Math.hypot(x, z * 0.8); if (dist > 6.4 || R2() < 0.08 || i % 5 === 0 || j % 6 === 0) continue; const perto = Math.min(Math.hypot(x - MOOCA.x, z - MOOCA.z), Math.hypot(x - PINH.x, z - PINH.z)); pred.push({ x, z, w: 0.24 + R2() * 0.1, d: 0.24 + R2() * 0.1, h: (0.25 + Math.pow(R2(), 2.4) * 1.7) * (1.15 - dist * 0.09) + Math.max(0, 0.9 - perto) * 0.9 }); }
  const gBox = new THREE.BoxGeometry(1, 1, 1); gBox.translate(0, 0.5, 0);
  const mPred = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uA: { value: new THREE.Vector3(MOOCA.x, MOOCA.z, 0) }, uB: { value: new THREE.Vector3(PINH.x, PINH.z, 0) }, uDim: { value: 1 } },
    vertexShader: `varying vec3 vW,vN,vO; varying float vS,vD,vK; uniform float uK; void main(){ vec3 o=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vS=fract(sin(dot(o.xz,vec2(12.98,78.2)))*43758.5); float k=smoothstep(0.,1.,clamp(uK*1.8-length(o.xz)*.12,0.,1.)); vec4 w=instanceMatrix*vec4(position,1.); w.y*=k; vK=k; vW=w.xyz; vO=o; vN=normal; vec4 p=modelViewMatrix*w; vD=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `varying vec3 vW,vN,vO; varying float vS,vD,vK; uniform vec3 uA,uB; uniform float uDim,uT;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5); }
    void main(){ if(vK<.02) discard; float topo=step(.5,vN.y); float lado=abs(vN.x)>.5?vW.z:vW.x; vec2 g=vec2(lado*26.,vW.y*22.); vec2 c=floor(g),f=fract(g); float j=step(.22,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.75); float on=step(.52,h(c+vS*91.+vN.xz*7.));
      float da=exp(-pow(length(vO.xz-uA.xy),2.)*1.1)*uA.z, db=exp(-pow(length(vO.xz-uB.xy),2.)*1.1)*uB.z; float lit=clamp(da+db,0.,1.);
      vec3 jan=mix(mix(vec3(.12,.55,.62),vec3(.95,.66,.24),step(.45,vS)),vec3(1.,.8,.32),lit); vec3 col=vec3(.012,.05,.065)+vec3(.02,.10,.12)*max(0.,dot(vN,normalize(vec3(-.4,.6,.7))));
      col+=jan*j*on*(1.-topo)*(1.15*uDim+1.3*lit); vec2 b=abs(fract(vec2(0.))-.5); float base=exp(-vW.y*7.); col+=vec3(.05,.45,.48)*base*.9*uDim; col+=vec3(1.,.72,.25)*lit*(base*.8+topo*.5+.10); col+=topo*vec3(.03,.19,.22)*uDim;
      col=mix(col,vec3(.012,.06,.08),smoothstep(12.,24.,vD)*.85); gl_FragColor=vec4(col,1.); }`,
  });
  const cid = new THREE.InstancedMesh(gBox, mPred, pred.length); cid.frustumCulled = false; { const m = new THREE.Matrix4(); pred.forEach((p, i) => cid.setMatrixAt(i, m.compose(V(p.x, 0, p.z), new THREE.Quaternion(), V(p.w, p.h, p.d)))); } G.cidade.add(cid);
  const feixe = [MOOCA, PINH].map((p) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 16, 1, true), luz(OURO, 0.8)); m.position.set(p.x, 0, p.z); G.cidade.add(m); return m; });
  const pes = [MOOCA, PINH].map((p) => aneis(G.cidade, 2, 1, OURO, 0.02).map((m) => { m.rotation.x = Math.PI / 2; m.position.set(p.x, 0.05, p.z); return m; }));
  const R3 = rng(5), arcS = Array.from({ length: 16 }, () => { const a = pred[Math.floor(R3() * pred.length)], b = pred[Math.floor(R3() * pred.length)], A = V(a.x, a.h, a.z), B = V(b.x, b.h, b.z), k = arco(A, B, V(0, Math.min(3, 1.2 + A.distanceTo(B) * 0.35), 0), 0.02, R3() > 0.4 ? NEON : CIANO); G.cidade.add(k.mesh); return k; });
  const TOPO = 1.5, liga = arco(V(MOOCA.x, TOPO, MOOCA.z), V(PINH.x, TOPO, PINH.z), V(0, 1.9, 0), 0.055, NEON); G.cidade.add(liga.mesh);
  const xis = new THREE.Group(); [1, -1].forEach((s) => { const m = new THREE.Mesh(comE(new THREE.BoxGeometry(1.5, 0.24, 0.24)), holo({ base: "#f02c48", rim: VERM, rimF: 1.5, spec: 0.9 })); m.rotation.z = (s * Math.PI) / 4; xis.add(m); }); xis.position.set(0, TOPO + 0.92, 0); G.cidade.add(xis);
  // partículas que saem do cérebro e viram a cidade
  const NP = 9000, morf = pontos(NP, 0.034, NEON), mA = new Float32Array(NP * 3), mB = new Float32Array(NP * 3), mR = new Float32Array(NP); { const p = gCer.attributes.position.array, n = gCer.attributes.position.count, R = rng(8); for (let i = 0; i < NP; i++) { const j = Math.floor(R() * n) * 3; mA[i * 3] = p[j] * 2.6; mA[i * 3 + 1] = p[j + 1] * 2.6 + 0.9; mA[i * 3 + 2] = p[j + 2] * 2.6; const b = pred[i % pred.length]; mB[i * 3] = b.x + (R() - 0.5) * b.w; mB[i * 3 + 1] = b.h * R(); mB[i * 3 + 2] = b.z + (R() - 0.5) * b.d; mR[i] = R(); } } G.cidade.add(morf);

  // ----- 6. som que entra e peças que não se juntam -----
  const cabS = fazCabeca(G.som, { base: "#062830", rimF: 0.9, rimP: 2.0, spec: 0.1 });
  const mCer2 = holo({ base: "#12707c", rimF: 0.8, sulF: 0.55, spec: 0.4 }); const cer2 = new THREE.Mesh(gCer, mCer2); cer2.scale.setScalar(0.66); cer2.position.set(0, 0.42, -0.1); cer2.renderOrder = 2; G.som.add(cer2);
  const ondas = aneis(G.som, 7, 1, NEON, 0.02);
  const peca = (lados: number[]) => { const s = new THREE.Shape(), a = 0.36, r0 = 0.105; const cantos: [number, number][] = [[-a, -a], [a, -a], [a, a], [-a, a]]; s.moveTo(-a, -a); for (let i = 0; i < 4; i++) { const p = cantos[i], n = cantos[(i + 1) % 4], dx = (n[0] - p[0]) / (2 * a), dy = (n[1] - p[1]) / (2 * a), nx = dy, ny = -dx, t = lados[i]; if (t) { for (let j = 0; j <= 16; j++) { const g = Math.PI * (1.22 - (1.44 * j) / 16); const u = Math.cos(g) * r0, w = (Math.sin(g) * r0 + r0 * 0.62) * t; s.lineTo((p[0] + n[0]) / 2 + dx * u + nx * w, (p[1] + n[1]) / 2 + dy * u + ny * w); } } s.lineTo(n[0], n[1]); } const g = comE(new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 3 })); g.translate(0, 0, -0.075); return g; };
  const pecas = [[0, 1, -1, 0], [0, 0, 1, -1], [1, -1, 0, 0], [-1, 0, 0, 1]].map((l, i) => { const m = new THREE.Mesh(peca(l), holo({ base: ["#138a63", "#167f93", "#a9801c", "#167f93"][i], rim: [NEON, CIANO, OURO, CIANO][i], rimF: 1.0, spec: 0.9 })); m.renderOrder = 8; G.som.add(m); return m; });
  const POSP = [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]];

  // ----- 7. interrogação -----
  const inter = new THREE.Mesh(texto("?", 2.7, 0.7), holo({ base: "#17a583", rim: NEON, rimF: 1.2, spec: 1.1 })); G.volta.add(inter); const orbV = aneis(G.volta, 5, 2.1, CIANO, 0.012);

  // ----- 8. corpo com o remédio -----
  const preB = new THREE.Mesh(gCor, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); preB.renderOrder = 4; const mCor = holo({ base: "#072a31", rimF: 1.0, rimP: 1.9, spec: 0.12, add: true, scan: 0.3 }); const corp = new THREE.Mesh(gCor, mCor); corp.renderOrder = 5;
  const cer3 = new THREE.Mesh(gCer, holo({ base: "#1a7f8c", rimF: 1.0, sulF: 0.5, spec: 0.3 })); cer3.scale.setScalar(0.165); cer3.position.set(0, 1.76, -0.01); cer3.renderOrder = 2;
  const ND = 900, rem = pontos(ND, 0.026, OURO); rem.renderOrder = 3; G.corpo.add(cer3, preB, corp, rem);
  const dA: THREE.Vector3[] = [], dB: THREE.Vector3[] = [], dR: number[] = []; { const R = rng(31), esf = () => { const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(Math.cbrt(R())); return v; }; for (let i = 0; i < ND; i++) { const a = esf(); dA.push(V(a.x * 0.15, 1.75 + a.y * 0.14, a.z * 0.17)); const e = esf(), s = R() > 0.5 ? 1 : -1, w = R(); dB.push(w < 0.34 ? V(s * (0.19 + e.x * 0.12), -0.42 + e.y * 0.42, e.z * 0.11) : w < 0.54 ? V(s * (0.52 + e.x * 0.07 - (e.y * 0.06)), 0.82 + e.y * 0.24, -0.03 + e.z * 0.07) : w < 0.7 ? V(s * 0.17 + e.x * 0.15, 0.95 + e.y * 0.13, 0.1 + e.z * 0.06) : V(e.x * 0.27, 0.2 + e.y * 0.2, 0.03 + e.z * 0.15)); dR.push(R()); } }
  const orbB = aneis(G.corpo, 3, 0.95, CIANO, 0.006); orbB.forEach((m) => (m.rotation.x = Math.PI / 2));

  // ----- 9. mar de pontos: um só aceso -----
  const LX = 120, LZ = 158, mar = pontos(LX * LZ, 0.034, CIANO); G.raro.add(mar); const AZ = 0.6, idU = 78 * LX + 62; const feixeR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 12, 1, true), luz(OURO, 0.9)); G.raro.add(feixeR); const orbR = aneis(G.raro, 3, 1, OURO, 0.012); orbR.forEach((m) => (m.rotation.x = Math.PI / 2));

  const cam0 = camera(0); const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(rd, rt); comp.setPixelRatio(1); const pass = new RenderPass(cena, cam0); comp.addPass(pass); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.65, 0.62); comp.addPass(bloom);
  const mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), eu = new THREE.Euler(), v0 = V(0, 0, 0), c0 = new THREE.Color();

  const render = (f: number) => {
    const nome = (Object.keys(C) as (keyof typeof C)[]).filter((k) => C[k] <= f).pop()!; Object.entries(G).forEach(([k, g]) => (g.visible = k === nome)); const u = f - C[nome];
    est.rotation.y = f * 0.0011; est.position.y = Math.sin(f / 90) * 0.3; chao.visible = nome !== "conta" && nome !== "fim" && nome !== "raro"; chao.position.y = { cidade: -0.01, corpo: -1.98, som: -2.5, acorda: -2.5, coma: -0.62, cerebro: -1.6 }[nome as string] ?? -2.1; (chao.material as THREE.ShaderMaterial).uniforms.uT.value = (u * 0.09) % 12; est.visible = nome !== "cidade" || f < C.cidade + 60;
    if (nome === "conta") {
      const apaga = r(f, q("quase"), q("termina") + 14);
      tun.forEach((m, i) => { const z = ((i * 1.5 + f * 0.11) % 33) - 27; m.position.z = z; m.rotation.z = i; const s = 1 + 0.05 * Math.sin(i + f / 9); m.scale.set(s, s, 1); (m.material as THREE.MeshBasicMaterial).opacity = cl((z + 27) / 14) * 0.85 * cl((7 - z) / 3) * (1 - 0.8 * apaga); });
      nums.forEach((m, i) => { const t = f - i * PASSO + (i === 0 ? 14 : 0); m.visible = t > 0 && t < PASSO + 16 + (i === 0 ? 14 : 0) + (i === 6 ? 30 : 0); const e = back(t, 0, 9), s = t - PASSO - (i === 0 ? 14 : 0); const vai = Math.max(0, s); m.scale.setScalar(Math.max(0.01, e)); m.position.set(0, 0, 1.0 - t * 0.02 - vai * vai * 0.075); m.rotation.set(0.12 * Math.sin(t / 8), 0.42 - t * 0.022, vai * 0.02); const mm = (m.material as THREE.ShaderMaterial).uniforms; mm.uA.value = (1 - r(vai, 3, 15)) * (1 - 0.13 * i); mm.uRimF.value = 1.35 - 0.12 * i; });
    }
    if (nome === "lua") {
      const X = q("sono") + 2, ok = f < X, e = back(f, C.lua, C.lua + 14), t = Math.max(0, f - X); mLua.visible = ok; cacos.visible = !ok; mLua.scale.setScalar(e); const trem = ok ? r(f, X - 9, X) * 0.05 : 0; mLua.position.x = Math.sin(f * 2.7) * trem; mLua.rotation.z = 0.35 + Math.sin(f * 3.1) * trem;
      zz.forEach((m, i) => { const k = back(f, C.lua + 8 + i * 7, C.lua + 20 + i * 7) * (1 - r(f, X, X + 8)); m.scale.setScalar(Math.max(0.001, k)); m.position.set(0.55 + i * 0.42, 0.55 + i * 0.52 + 0.08 * Math.sin(f / 9 + i), 0.4 + t * 0.2); m.rotation.set(0, -0.3, 0.12 * Math.sin(f / 11 + i)); });
      if (!ok) { cp.forEach((c, i) => { const a = 1 - Math.exp(-t * 0.1); v0.copy(c.p).applyAxisAngle(V(0, 0, 1), 0.35).addScaledVector(c.v, a * 1.9); v0.y -= t * t * 0.0016; eu.set(c.r.x + t * 0.15 * (c.v.x + 1), c.r.y + t * 0.12, c.r.z); const s = 1.15 * (1 - r(t, 14, 34)); cacos.setMatrixAt(i, mt.compose(v0, qt.setFromEuler(eu), V(s, s, s))); }); cacos.instanceMatrix.needsUpdate = true; }
    }
    if (nome === "acorda") {
      const A = q("acordaria"), K = q("corte"), up = back(f, A, A + 13), h = cabA.h; h.rotation.set(mixn(-1.25, 0, up), 0, 0); h.position.set(0, mixn(-0.9, 0, up), mixn(0.5, 0, up)); const al = r(f, K - 3, K + 3); const un = cabA.m.uniforms; un.uRim.value.copy(CIANO).lerp(VERM, al); un.uBase.value.set("#0a3a43").lerp(new THREE.Color("#4a0f1d"), al * 0.8); un.uT.value = f; un.uRimF.value = 1.1 + 0.8 * al * (0.5 + 0.5 * Math.sin(f * 0.9));
      alarme.forEach((m, i) => { const t = f - K - i * 6, k = cl(t / 24); m.visible = t > 0; m.position.set(0, 0.05, 0); m.lookAt(camera(f).position); m.scale.setScalar(0.7 + k * 1.5); (m.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.95; });
    }
    if (nome === "coma") {
      const P = q("provocado"), T = q("controla"), D = q("desfazer"); const n = r(f, P - 6, P + 26) * 0.92 - 0.14 * r(f, T, T + 10) + 0.09 * r(f, T + 12, T + 22); const niv = n * (1 - r(f, D - 4, D + 18)); const ok = r(f, D + 2, D + 18);
      botao.rotation.y = -(-2.35 + 4.7 * niv); const cor = c0.copy(CIANO).lerp(OURO, cl(niv * 1.2)).lerp(NEON, ok); ticks.forEach((m, i) => { const on = i / (TK - 1) <= niv + 0.001 || ok > i / TK; const mm = m.material as THREE.MeshBasicMaterial; mm.color.copy(on ? cor : CIANO); mm.opacity = on ? 0.8 : 0.16; m.scale.y = on ? 1.7 : 1; });
      halo3.forEach((m, i) => { const k = ((f * 0.02 + i / 3) % 1); m.position.y = -0.15 + k * 0.1; m.scale.setScalar(0.95 + k * 0.5); const mm = m.material as THREE.MeshBasicMaterial; mm.color.copy(cor); mm.opacity = (1 - k) * 0.6 * out(f, C.coma, C.coma + 12); }); ((botao.children[0] as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uRim.value.copy(cor);
    }
    if (nome === "cerebro") {
      const N0 = q("não", C.cerebro), PA = q("partes"), X = q("param") + 6; const un = mCer.uniforms; un.uRevOn.value = f < C.cerebro + 46 ? 1 : 0; un.uRev.value = mixn(-1.3, 1.05, r(f, C.cerebro + 2, C.cerebro + 44)); un.uSulF.value = mixn(0.2, 0.42, r(f, N0, N0 + 16)); cer.rotation.y = Math.sin(f / 60) * 0.05; const nt = nos.geometry.attributes.tam.array as Float32Array;
      REG.forEach((p, i) => { const k = back(f, N0 + i * 4, N0 + 12 + i * 4) * (0.85 + 0.15 * Math.sin(f / 5 + i * 2)); un.uPt.value[i].set(p.x, p.y, p.z, Math.max(0, k) * 0.95); un.uPc.value[i].copy([NEON, OURO, CIANO, OURO, NEON, CIANO][i]); nt[i] = Math.max(0, k); }); nos.geometry.attributes.tam.needsUpdate = true;
      arcC.forEach((k, i) => { k.u.uK.value = r(f, PA - 14 + i * 2, PA + 2 + i * 2); k.u.uT.value = f * 0.045 + i * 0.3; const c = r(f, X + i * 3, X + 5 + i * 3); k.u.uC.value.copy(NEON).lerp(VERM, c); k.u.uQ.value = c * (0.2 + r(f, X + 8 + i * 3, X + 26 + i * 3) * 0.9); k.u.uA.value = 1.15; k.mesh.visible = k.u.uK.value > 0; });
      orbC.forEach((m, i) => { m.rotation.z = f * 0.01 * (i + 1); (m.material as THREE.MeshBasicMaterial).opacity = 0.3 * out(f, C.cerebro + 20, C.cerebro + 50); });
    }
    if (nome === "cidade") {
      const SP = q("são"), M1 = q("mooca"), P1 = q("pinheiros"), L1 = q("ligação"), X = q("não", L1), AN = q("com", q("telefone")) + 4;
      mPred.uniforms.uK.value = r(f, SP - 22, SP + 26); mPred.uniforms.uA.value.z = back(f, M1, M1 + 10); mPred.uniforms.uB.value.z = back(f, P1, P1 + 10); mPred.uniforms.uDim.value = 1 - 0.45 * r(f, AN, AN + 24);
      const p = morf.geometry.attributes.position.array as Float32Array; morf.visible = f < SP + 46; if (morf.visible) { for (let i = 0; i < NP; i++) { const k = r(f, C.cidade + 14 + mR[i] * 16, SP - 4 + mR[i] * 16), g = Math.sin(k * Math.PI) * 0.9, a = i * 2.4 + f * 0.03; p[i * 3] = mixn(mA[i * 3], mB[i * 3], k) + Math.cos(a) * g; p[i * 3 + 1] = mixn(mA[i * 3 + 1], mB[i * 3 + 1], k) + g * 0.5; p[i * 3 + 2] = mixn(mA[i * 3 + 2], mB[i * 3 + 2], k) + Math.sin(a) * g; } morf.geometry.attributes.position.needsUpdate = true; (morf.material as THREE.ShaderMaterial).uniforms.uA.value = 0.85 * (1 - r(f, SP + 16, SP + 44)); }
      const F1 = q("cada") - 6; arcS.forEach((k, i) => { k.u.uK.value = r(f, F1 + i * 3, F1 + 16 + i * 3); k.u.uT.value = f * 0.04 + i * 0.37; k.u.uA.value = 0.9 * (1 - r(f, AN + i, AN + 14 + i)); k.mesh.visible = k.u.uK.value > 0 && k.u.uA.value > 0.01; });
      [M1, P1].forEach((t, i) => { const k = out(f, t, t + 14); feixe[i].visible = k > 0; feixe[i].scale.set(1, Math.max(0.01, k * TOPO), 1); feixe[i].position.y = (k * TOPO) / 2; pes[i].forEach((m, j) => { const w = ((f - t) * 0.022 + j * 0.5) % 1; m.visible = f > t; m.scale.setScalar(0.2 + w * 1.1); (m.material as THREE.MeshBasicMaterial).opacity = (1 - w) * 0.8; }); });
      const c = r(f, X, X + 5); liga.u.uK.value = r(f, L1 - 4, X + 1); liga.u.uT.value = f * 0.05; liga.mesh.visible = f > L1 - 4; liga.u.uC.value.copy(NEON).lerp(VERM, c); liga.u.uQ.value = c * 0.3; liga.u.uA.value = 1.1; const e = back(f, X, X + 9); xis.visible = f > X; xis.scale.setScalar(Math.max(0.01, e) * 0.68); xis.lookAt(camera(f).position); xis.position.y = TOPO + 0.92;
    }
    if (nome === "som") {
      const N1 = q("ninguém", C.som), J = q("junta"), PE = q("peças"); const un = cabS.m.uniforms; un.uT.value = f; const some = r(f, N1 - 8, N1 + 10); un.uRimF.value = 0.95 - 0.25 * some;
      ondas.forEach((m, i) => { const w = ((f - C.som) * 0.026 + i / 7) % 1; m.position.set(mixn(-3.4, -0.86, w), mixn(0.35, 0.0, w), mixn(0.55, -0.1, w)); m.lookAt(-0.8, 0, -0.1); m.scale.setScalar(mixn(1.05, 0.08, w)); m.renderOrder = 9; (m.material as THREE.MeshBasicMaterial).opacity = cl(w * 4) * 0.9 * (1 - 0.75 * some) * out(f, C.som, C.som + 10); });
      const chega = r(f, C.som + 20, C.som + 40) * (1 - some); mCer2.uniforms.uPt.value[0].set(-0.7, -0.2, 0.05, chega * 1.2);
      const base = camera(f), dir = base.position.clone().normalize(), junta = r(f, J - 4, PE - 2), solta = back(f, PE, PE + 16); pecas.forEach((m, i) => { const e = back(f, N1 - 4 + i * 3, N1 + 9 + i * 3); m.visible = f > N1 - 4 + i * 3; const ab = mixn(mixn(1.75, 1.13, junta), 1.8, solta) + 0.05 * Math.sin(f / 10 + i); const dirX = V(0, 1, 0).cross(dir).normalize(), up = V(0, 1, 0); m.position.copy(dir).multiplyScalar(1.9).addScaledVector(dirX, POSP[i][0] * ab).addScaledVector(up, POSP[i][1] * ab + 0.05); m.lookAt(base.position); m.rotateZ((1 - junta + solta * 0.8) * [0.35, -0.3, -0.4, 0.3][i]); m.rotateY(0.3 * Math.sin(f / 14 + i)); m.scale.setScalar(Math.max(0.01, e)); });
    }
    if (nome === "volta") { const e = back(f, C.volta, C.volta + 12); inter.scale.setScalar(Math.max(0.01, e)); inter.rotation.y = 0.5 - u * 0.03; orbV.forEach((m, i) => { m.rotation.set(i * 0.62 + f * 0.02, f * 0.03 + i, 0); (m.material as THREE.MeshBasicMaterial).opacity = 0.55; }); }
    if (nome === "corpo") {
      const S = q("ele", C.corpo), G1 = q("gordura"); mCor.uniforms.uT.value = f; mCor.uniforms.uRevOn.value = u < 40 ? 1 : 0; mCor.uniforms.uRev.value = mixn(2.05, 2.1, 0); if (u < 40) mCor.uniforms.uRev.value = mixn(0.2, 2.1, r(u, 0, 30)); const p = rem.geometry.attributes.position.array as Float32Array, tm = rem.geometry.attributes.tam.array as Float32Array;
      for (let i = 0; i < ND; i++) { const k = r(f, S + 6 + dR[i] * 34, S + 42 + dR[i] * (G1 - S - 36)), a = dA[i], b = dB[i], pes1 = Math.sin(k * Math.PI); const cx = mixn(a.x, b.x, r(k, 0.25, 1)), cz = mixn(a.z, b.z, k), j = 0.018; p[i * 3] = cx * (1 - pes1 * 0.25) + Math.sin(f / 9 + i) * j; p[i * 3 + 1] = mixn(a.y, b.y, k) + Math.cos(f / 11 + i * 1.7) * j; p[i * 3 + 2] = cz + Math.sin(f / 13 + i * 2.3) * j; tm[i] = out(f, C.corpo + 8 + dR[i] * 26, C.corpo + 24 + dR[i] * 26) * (0.6 + 0.6 * dR[i]) * (1 + 0.5 * k); }
      rem.geometry.attributes.position.needsUpdate = true; rem.geometry.attributes.tam.needsUpdate = true; const cu = (cer3.material as THREE.ShaderMaterial).uniforms; const livre = r(f, S + 30, S + 70); cu.uRim.value.copy(OURO).lerp(NEON, livre); cu.uSul.value.copy(OURO).lerp(NEON, livre); cu.uSulF.value = 0.45 + 0.6 * livre; orbB.forEach((m, i) => { const w = (f * 0.008 + i / 3) % 1; m.position.y = -1.95 + w * 4; (m.material as THREE.MeshBasicMaterial).opacity = 0.4 * Math.sin(w * Math.PI); });
    }
    if (nome === "raro") {
      const L = q("percebe"), p = mar.geometry.attributes.position.array as Float32Array, c = mar.geometry.attributes.cor.array as Float32Array, tm = mar.geometry.attributes.tam.array as Float32Array, on = r(f, L, L + 10), y = (x: number, z: number) => Math.sin(x * 0.7 + f * 0.05) * 0.16 + Math.cos(z * 0.55 - f * 0.04) * 0.18 - AZ; for (let j = 0; j < LZ; j++) for (let i = 0; i < LX; i++) { const n = j * LX + i, x = (i - LX / 2) * 0.135, z = (j - LZ / 2) * 0.135; p[n * 3] = x; p[n * 3 + 1] = y(x, z); p[n * 3 + 2] = z; const d = Math.hypot(x, z), b = 0.95 * Math.exp(-d * 0.1) + 0.9 * Math.exp(-Math.pow(d - u * 0.16, 2) * 1.2) * (1 - on * 0.6); c[n * 3] = 0.1 * b; c[n * 3 + 1] = 0.72 * b; c[n * 3 + 2] = 0.8 * b; tm[n] = 1; }
      const ux = p[idU * 3], uy = p[idU * 3 + 1], uz = p[idU * 3 + 2]; c[idU * 3] = mixn(0.05, 1.3, on); c[idU * 3 + 1] = mixn(0.3, 0.95, on); c[idU * 3 + 2] = mixn(0.3, 0.3, on); tm[idU] = 1 + on * 6; ["position", "cor", "tam"].forEach((n) => (mar.geometry.attributes[n].needsUpdate = true));
      const k = out(f, L, L + 20); feixeR.visible = k > 0; feixeR.position.set(ux, uy + k * 0.8, uz); feixeR.scale.set(1, Math.max(0.01, k * 1.6), 1); orbR.forEach((m, i) => { const w = ((f - L) * 0.018 + i / 3) % 1; m.visible = f > L; m.position.set(ux, uy + 0.03, uz); m.scale.setScalar(0.1 + w * 1.5); (m.material as THREE.MeshBasicMaterial).opacity = (1 - w) * 0.85; });
    }
    pass.camera = camera(f); comp.render();
  };
  return { render, dispose: () => { comp.dispose(); rd.dispose(); rd.forceContextLoss(); } };
};
export const RARO_ID = V((62 - 60) * 0.135, 1.0, (78 - 79) * 0.135);
