// Mundo 3D do Short do golpe de calor (HUD neon): uma cena three.js só, tudo em função do quadro.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import fonte from "three/examples/fonts/helvetiker_bold.typeface.json";
import F from "./fala.json";
import { arco, back, BRANCO, CIANO, cl, comE, geo, holo, luz, mixn, NEON, Op, OURO, out, pontos, r, rng, V, VERM } from "./holo";

export { r, V };
export const W = 1080, H = 1920;
export const I = F.ini as Record<string, number>;
export const DUR = F.dur;
const lp = (x: string) => x.toLowerCase().replace(/[.,?!:]/g, "");
// quadro em que a palavra é dita
export const q = (p: string, desde = 0) => { const a = (F.fala as { w: string; f: number }[]).find((x) => x.f >= desde && lp(x.w) === p); if (!a) throw new Error("palavra não achada: " + p); return a.f; };
export const C = {
  gancho: 0, casa: q("pode") - 5, termo: q("é", q("direto")) - 5, corpo: q("são") - 5, cabeca: q("dor") - 5, tonto: q("tontura") - 5, enjoo: q("enjoo") - 5, pulso: q("pulso") - 5, visao: q("visão") - 5, confusao: q("confusão") - 7,
  risco: q("e", q("mental")) - 5, doenca: q("quem", q("gestantes")) - 7, remedios: q("alguns") - 5, litio: q("como") - 5, nunca: q("mas") - 5, alerta: q("acontecer", 1100) - 10, samu: q("ligue") - 5, socorro: q("enquanto") - 5, liquido: q("se", q("fresca")) - 5,
  agua: q("dia", q("líquido")) - 10, alcool: q("evite") - 5, sol: q("fuja") - 7, manda: q("manda") - 5, fim: I.siga - 5,
};
export type Cena = keyof typeof C;
export const cenaDe = (f: number) => (Object.keys(C) as Cena[]).filter((k) => C[k] <= f).pop()!;
export type Modelos = Record<"cerebro" | "cabeca" | "corpo", ArrayBuffer>;
// pontos dos 7 sinais no corpo (gancho)
export const SETE = [V(0, 1.12, 0.14), V(0.07, 1.86, 0.1), V(-0.09, 1.74, 0.1), V(0.03, 0.55, 0.14), V(0.13, 0.95, 0.14), V(0.08, 1.7, 0.12), V(-0.05, 1.9, 0.1)];
export const PESSOAS = { idoso: V(-1.3, 0, 0), crianca: V(0, 0, 0.5), gestante: V(1.3, 0, 0) };

// câmera de cada cena: alvo, distância, azimute inicial, giro por quadro, elevação
type Cam = [THREE.Vector3, number, number, number, number];
const CAM: Record<Cena, Cam> = {
  gancho: [V(0, 0.62, 0), 10.4, -0.35, 0.006, 0.04], casa: [V(0, 0.1, 0), 13.5, -0.62, 0.004, 0.16], termo: [V(0, 0.12, 0), 14, -0.35, 0.005, 0.04], corpo: [V(0, 0.55, 0), 10.2, 0.42, -0.006, 0.04],
  cabeca: [V(0, 0, 0), 10.6, -0.6, 0.012, 0.06], tonto: [V(0, 0.05, 0), 11.6, 0.4, -0.01, 0.16], enjoo: [V(0, 0.93, 0), 8.1, -0.35, 0.012, 0.04], pulso: [V(0.03, 0.93, 0), 8.1, 0.35, -0.012, 0.04], visao: [V(0, 0.1, 0), 11.6, -0.12, 0.006, 0.02], confusao: [V(0, 0.1, 0), 10.6, -1.1, 0.008, 0.14],
  risco: [V(0, 0.45, 0), 13.6, -0.18, 0.0022, 0.24], doenca: [V(0, 0.9, 0), 8.6, -0.3, 0.004, 0.04], remedios: [V(0, 0, 0), 11.5, -0.3, 0.005, 0.1], litio: [V(0, 0.1, 0), 12.4, -0.3, 0.004, 0.14], nunca: [V(0, 0, 0), 11, -0.35, 0.007, 0.08],
  alerta: [V(0, -0.2, 0), 12.6, -0.45, 0.004, 0.42], samu: [V(0, 0.1, 0), 13, -0.32, 0.007, 0.06], socorro: [V(0, 0.8, 0), 14.2, -0.35, 0.0025, 0.08], liquido: [V(0, 0, 0), 11.4, -0.3, 0.004, 0.1],
  agua: [V(0, 0, 0), 11.4, -0.35, 0.005, 0.12], alcool: [V(0, 0, 0), 11.6, 0.3, -0.006, 0.08], sol: [V(0, 0, 0), 12, -0.2, 0.004, 0.04], manda: [V(0, 0.3, 0), 13.2, -0.2, 0.004, 0.12], fim: [V(0, 0, 0), 9, 0.1, 0, 0.05],
};
const ESC = 175;
export const camera = (f: number) => {
  const c = cenaDe(f), ini = C[c], prox = Object.values(C).find((x) => x > f) ?? 9999, u = f - ini;
  const [alvo, d0, az0, vel, el] = CAM[c]; const cam = new THREE.PerspectiveCamera(35, W / H, 0.1, 200);
  const z = (1 + (ini === 0 ? 0 : 0.5 * (1 - out(f, ini, ini + 15)))) * (1 - 0.3 * Math.pow(cl((f - prox + 8) / 8), 2)); const d = d0 * z, az = az0 + vel * u;
  cam.position.set(alvo.x + d * Math.sin(az) * Math.cos(el), alvo.y + d * Math.sin(el), alvo.z + d * Math.cos(az) * Math.cos(el)); cam.lookAt(alvo);
  cam.setViewOffset(W, H, 0, c === "fim" ? 0 : c === "gancho" ? 60 : ESC, W, H); cam.updateMatrixWorld(); return cam;
};
export const tela = (f: number, p: THREE.Vector3) => { const v = p.clone().project(camera(f)); return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H }; };

export type Mundo = { render: (f: number) => void; dispose: () => void };
export const criar = (canvas: HTMLCanvasElement, M: Modelos): Mundo => {
  const rd = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  rd.setPixelRatio(1); rd.setSize(W, H, false); rd.outputColorSpace = THREE.LinearSRGBColorSpace; rd.toneMapping = THREE.NoToneMapping;
  const cena = new THREE.Scene(); cena.background = new THREE.Color("#031015");
  const G = {} as Record<Cena, THREE.Group>; (Object.keys(C) as Cena[]).forEach((n) => { G[n] = new THREE.Group(); cena.add(G[n]); });
  const font = new Font(fonte as never);
  const texto = (s: string, tam: number, prof: number) => { const g = new TextGeometry(s, { font, size: tam, depth: prof, curveSegments: 14, bevelEnabled: true, bevelThickness: tam * 0.035, bevelSize: tam * 0.025, bevelSegments: 5 } as never); g.center(); return comE(g); };
  const mat = (m: THREE.Mesh) => m.material as THREE.MeshBasicMaterial; const uni = (m: THREE.Mesh) => (m.material as THREE.ShaderMaterial).uniforms;
  const add = (g: THREE.Object3D, geom: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(geom, m); k.position.set(x, y, z); g.add(k); return k; };
  const h3 = (g: THREE.Object3D, geom: THREE.BufferGeometry, op: Op, x = 0, y = 0, z = 0) => add(g, comE(geom), holo(op), x, y, z);

  // ----- fundo: brilho (esquenta conforme a cena), estrelas e chão em grade -----
  const ceuM = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uC: { value: new THREE.Color("#0b3c44") } },
    vertexShader: `varying vec4 p; void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); p=gl_Position; }`,
    fragmentShader: `varying vec4 p; uniform vec3 uC; void main(){ vec2 s=p.xy/p.w; s.y-=.24; s.x*=.62; float g=exp(-dot(s,s)*3.1); gl_FragColor=vec4(mix(vec3(.010,.055,.075),uC,g),1.); }`,
  });
  const ceu = add(cena, new THREE.SphereGeometry(90, 32, 32), ceuM); ceu.renderOrder = -10;
  const R0 = rng(3), est = pontos(420, 0.011, CIANO); { const p = est.geometry.attributes.position.array as Float32Array, t = est.geometry.attributes.tam.array as Float32Array; for (let i = 0; i < 420; i++) { for (let j = 0; j < 3; j++) p[i * 3 + j] = (R0() - 0.5) * 26; t[i] = 0.4 + R0() * 1.3; } } cena.add(est);
  const chaoM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: CIANO.clone() }, uA: { value: 0.3 }, uT: { value: 0 } },
    vertexShader: `varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 v; uniform vec3 uC; uniform float uA,uT; void main(){ vec2 g=abs(fract(v)-.5); vec2 w=fwidth(v)*1.2; float l=max(smoothstep(.5-w.x,.5,g.x),smoothstep(.5-w.y,.5,g.y)); float d=length(v); float o=exp(-pow(d-uT,2.)*1.4); gl_FragColor=vec4(uC*(l*(.5+2.2*o))*uA*exp(-d*.17),1.); }`,
  });
  const chao = add(cena, new THREE.PlaneGeometry(60, 60), chaoM); chao.rotation.x = -Math.PI / 2;
  const CHAO: Partial<Record<Cena, number>> = { gancho: -1.98, casa: -1.72, termo: -2.3, corpo: -1.98, enjoo: -1.98, pulso: -1.98, doenca: -1.98, risco: -1.02, litio: -1.75, liquido: -1.65, agua: -1.65, alcool: -1.9, alerta: -0.75, samu: -1.5, socorro: -1.98, manda: -1.3, remedios: -2.2, nunca: -2.2, cabeca: -2.4, tonto: -2.4, confusao: -1.7 };

  const aneis = (g: THREE.Object3D, n: number, R: number, cor: THREE.Color, tubo = 0.012) => Array.from({ length: n }, () => add(g, new THREE.TorusGeometry(R, tubo, 8, 128), luz(cor)));
  const viga = (g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, raio: number, m: THREE.Material) => { const k = add(g, comE(new THREE.CylinderGeometry(raio, raio, a.distanceTo(b), 10)), m); k.position.copy(a).add(b).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return k; };
  const xis = (g: THREE.Object3D, t: number, x = 0, y = 0, z = 0) => { const k = new THREE.Group(); [1, -1].forEach((s) => { const m = h3(k, new THREE.BoxGeometry(t, t * 0.105, t * 0.105), { base: "#f02c48", rim: VERM, rimF: 1.5, spec: 0.9 }); m.rotation.z = (s * Math.PI) / 4; m.renderOrder = 20; (m.material as THREE.Material).depthTest = false; }); k.position.set(x, y, z); g.add(k); return k; };

  // ----- modelos anatômicos -----
  const gCab = geo(M.cabeca), gCer = geo(M.cerebro), gCor = geo(M.corpo);
  const vulto = (g: THREE.Object3D, gm: THREE.BufferGeometry, op: Op = {}) => {
    const h = new THREE.Group(), pre = new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true })); pre.renderOrder = 4;
    const m = new THREE.Mesh(gm, holo({ add: true, scan: 0.32, base: "#072a31", rimF: 1.0, rimP: 1.9, spec: 0.12, ...op })); m.renderOrder = 5; h.add(pre, m); g.add(h); return { h, m };
  };
  const FRIO = new THREE.Color("#072a31"), QUENTE = new THREE.Color("#5a1016");
  const esquenta = (m: THREE.Mesh, k: number) => { const u = uni(m); u.uBase.value.copy(FRIO).lerp(QUENTE, k); u.uRim.value.copy(CIANO).lerp(OURO, cl(k * 2)).lerp(VERM, cl(k * 2 - 1)); u.uRimF.value = 1 + 0.35 * k; };
  const ponto = (m: THREE.Mesh, i: number, p: THREE.Vector3, cor: THREE.Color, k: number) => { uni(m).uPt.value[i].set(p.x, p.y, p.z, k); uni(m).uPc.value[i].copy(cor); };
  // calor: partículas que sobem
  const calor = (g: THREE.Object3D, n: number, raio: number, y0: number, alt: number, seed: number, cor = VERM) => { const R = rng(seed), p = pontos(n, 0.03, cor), d = Array.from({ length: n }, () => ({ a: R() * 6.28, r: raio * Math.sqrt(R()), f: R(), v: 0.5 + R() })); p.renderOrder = 6; g.add(p); return (f: number, k: number) => { const P = p.geometry.attributes.position.array as Float32Array, T = p.geometry.attributes.tam.array as Float32Array; d.forEach((o, i) => { const w = (f * 0.011 * o.v + o.f) % 1; P[i * 3] = Math.cos(o.a) * o.r + 0.08 * Math.sin(f / 9 + i); P[i * 3 + 1] = y0 + w * alt; P[i * 3 + 2] = Math.sin(o.a) * o.r; T[i] = Math.sin(w * Math.PI) * k * (0.5 + o.f); }); p.geometry.attributes.position.needsUpdate = true; p.geometry.attributes.tam.needsUpdate = true; }; };
  const solTres = (g: THREE.Object3D, R: number) => { const s = new THREE.Group(); const nuc = h3(s, new THREE.SphereGeometry(R, 48, 32), { base: "#d99512", rim: OURO, rimF: 1.1, rimP: 1.5, spec: 0.5 }); const raios = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2, m = h3(s, new THREE.CapsuleGeometry(R * 0.09, R * (i % 2 ? 0.3 : 0.52), 6, 12), { base: "#d99512", rim: OURO, rimF: 1.2, spec: 0.6 }); m.position.set(Math.cos(a) * R * 1.62, Math.sin(a) * R * 1.62, 0); m.rotation.z = a - Math.PI / 2; return m; }); g.add(s); return { s, nuc, raios }; };

  // ----- 1. gancho e temperatura -----
  const c1 = vulto(G.gancho, gCor), luzes = pontos(7, 0.075, BRANCO); luzes.renderOrder = 8; (luzes.material as THREE.ShaderMaterial).depthTest = false; SETE.forEach((p, i) => { p.toArray(luzes.geometry.attributes.position.array as Float32Array, i * 3); VERM.toArray(luzes.geometry.attributes.cor.array as Float32Array, i * 3); }); G.gancho.add(luzes); const cal1 = calor(G.gancho, 260, 0.95, -1.6, 4.2, 5); const an1 = aneis(G.gancho, 3, 1.0, VERM, 0.008); an1.forEach((m) => (m.rotation.x = Math.PI / 2));
  const c2 = vulto(G.corpo, gCor), cal2 = calor(G.corpo, 420, 0.95, -1.6, 4.4, 9), an2 = aneis(G.corpo, 4, 0.95, VERM, 0.011); an2.forEach((m) => (m.rotation.x = Math.PI / 2));

  // ----- 2. casa quente sem sol -----
  const mViga = holo({ base: "#0f5a66", rim: CIANO, rimF: 1.2, rimP: 1.4, spec: 0.5 }), casa = new THREE.Group(); G.casa.add(casa); casa.position.y = -0.35;
  { const x = 1.45, z = 1.15, a = -1.35, b = 0.75, t = 1.95; const P4 = [V(-x, a, z), V(x, a, z), V(x, a, -z), V(-x, a, -z)], Q4 = P4.map((p) => V(p.x, b, p.z)); for (let i = 0; i < 4; i++) { viga(casa, P4[i], P4[(i + 1) % 4], 0.032, mViga); viga(casa, Q4[i], Q4[(i + 1) % 4], 0.032, mViga); viga(casa, P4[i], Q4[i], 0.032, mViga); } const f1 = V(0, t, z), f2 = V(0, t, -z); viga(casa, f1, f2, 0.032, mViga); [Q4[0], Q4[1]].forEach((p) => viga(casa, p, f1, 0.032, mViga)); [Q4[3], Q4[2]].forEach((p) => viga(casa, p, f2, 0.032, mViga)); [P4, Q4].flat().concat(f1, f2).forEach((p) => add(casa, comE(new THREE.SphereGeometry(0.05, 16, 12)), mViga, p.x, p.y, p.z)); }
  const mPar = new THREE.MeshBasicMaterial({ color: VERM.clone(), transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
  add(casa, new THREE.BoxGeometry(2.9, 2.1, 2.3), mPar, 0, -0.3, 0); { const s = new THREE.Shape(); s.moveTo(-1.45, 0.75); s.lineTo(1.45, 0.75); s.lineTo(0, 1.95); [1.15, -1.15].forEach((z) => add(casa, new THREE.ShapeGeometry(s), mPar, 0, 0, z)); }
  const pCasa = vulto(casa, gCor); pCasa.h.scale.setScalar(0.47); pCasa.h.position.set(0, -0.42, 0); const calCasa = calor(casa, 520, 1.15, -1.3, 2.7, 13);
  const solCasa = solTres(G.casa, 0.3); solCasa.s.position.set(1.55, 1.7, 0.2);

  // ----- 3. termômetro -----
  const term = new THREE.Group(); G.termo.add(term);
  const merc = h3(term, (() => { const g = new THREE.CylinderGeometry(0.17, 0.17, 1, 32); g.translate(0, 0.5, 0); return g; })(), { base: "#e0263f", rim: VERM, rimF: 1.2, spec: 0.8 }, 0, -1.35, 0); const bulbo = h3(term, new THREE.SphereGeometry(0.46, 48, 32), { base: "#e0263f", rim: VERM, rimF: 1.1, spec: 1 }, 0, -1.5, 0);
  const vidro = h3(term, new THREE.CapsuleGeometry(0.31, 2.9, 16, 48), { base: "#0a3a43", rim: CIANO, rimF: 1.3, rimP: 2.2, spec: 0.8, add: true }, 0, 0.2, 0); vidro.renderOrder = 6; const vid2 = h3(term, new THREE.SphereGeometry(0.62, 48, 32), { base: "#0a3a43", rim: CIANO, rimF: 1.2, rimP: 2.4, spec: 0.8, add: true }, 0, -1.5, 0); vid2.renderOrder = 6;
  const riscos = Array.from({ length: 15 }, (_, i) => add(term, new THREE.BoxGeometry(i % 5 === 0 ? 0.42 : 0.24, 0.035, 0.035), luz(CIANO), i % 5 === 0 ? 0.68 : 0.59, -0.85 + i * 0.17, 0)); const an3 = aneis(G.termo, 3, 1.35, VERM, 0.014), cal3 = calor(G.termo, 260, 1.3, -1.9, 4, 17);

  // ----- cabeças: dor, tontura e visão -----
  const cA = vulto(G.cabeca, gCab, { base: "#0a3a43", rimP: 2, spec: 0.16 }), dor = aneis(G.cabeca, 5, 1, VERM, 0.02), TESTA = V(0, 0.85, 0.75);
  const cB = vulto(G.tonto, gCab, { base: "#0a3a43", rimP: 2, spec: 0.16 }), giro = aneis(G.tonto, 3, 1.5, OURO, 0.014), bolas = Array.from({ length: 9 }, (_, i) => h3(G.tonto, new THREE.SphereGeometry(i % 3 ? 0.07 : 0.12, 20, 16), { base: "#d99512", rim: OURO, rimF: 1.2, spec: 0.8 }));
  const cV = vulto(G.visao, gCab, { base: "#0a3a43", rimP: 2, spec: 0.16 }), olhos = [-1, 1].map((s) => { const m = new THREE.Group(); aneis(m, 2, 1, NEON, 0.045).forEach((k, i) => k.scale.setScalar(i ? 0.1 : 0.2)); m.position.set(s * 0.33, 0.14, 0.98); G.visao.add(m); return m; });

  // ----- enjoo e pulso -----
  const c4 = vulto(G.enjoo, gCor), EST = V(0.05, 0.58, 0.12), enj = aneis(G.enjoo, 4, 1, NEON, 0.03);
  const c5 = vulto(G.pulso, gCor), cs = new THREE.Shape(); cs.moveTo(0, -0.95); cs.bezierCurveTo(-0.25, -0.65, -1, -0.2, -1, 0.35); cs.bezierCurveTo(-1, 0.85, -0.3, 1, 0, 0.5); cs.bezierCurveTo(0.3, 1, 1, 0.85, 1, 0.35); cs.bezierCurveTo(1, -0.2, 0.25, -0.65, 0, -0.95);
  const gHea = comE(new THREE.ExtrudeGeometry(cs, { depth: 0.45, bevelEnabled: true, bevelSize: 0.14, bevelThickness: 0.2, bevelSegments: 8, curveSegments: 30 })); gHea.center();
  const HEA = V(0.09, 0.98, 0.3), hea = add(G.pulso, gHea, holo({ base: "#d11f38", rim: VERM, rimF: 1.2, spec: 1 }), HEA.x, HEA.y, HEA.z); hea.renderOrder = 9; const anH = aneis(G.pulso, 4, 1, VERM, 0.02);

  // ----- confusão -----
  const mCer = holo({ base: "#0f5a66", rim: CIANO, rimF: 0.85, rimP: 2.6, sul: NEON, sulF: 0.34, spec: 0.55 }), cer = add(G.confusao, gCer, mCer); cer.scale.setScalar(1.08); const RG = [V(-0.62, 0.42, 0.42), V(-0.52, 0.72, -0.18), V(-0.62, 0.22, -0.62), V(-0.7, -0.22, 0.2), V(-0.36, 0.42, 0.95), V(-0.8, 0.22, -0.12)];
  const ints = [0, 1, 2, 3].map((i) => add(G.confusao, texto("?", 0.62, 0.16), holo({ base: i % 2 ? "#d99512" : "#e0263f", rim: i % 2 ? OURO : VERM, rimF: 1.2, spec: 0.9 })));

  // ----- quem corre mais risco: três pessoas num radar -----
  const gente = (g: THREE.Object3D, p: THREE.Vector3, s: number, y: number) => { const v = vulto(g, gCor); v.h.scale.setScalar(s); v.h.position.set(p.x, y + 1.98 * s, p.z); return v; };
  const bengala = (g: THREE.Object3D, x: number, y: number, z: number, s: number) => { const k = new THREE.Group(), m = holo({ base: "#d99512", rim: OURO, rimF: 1.1, spec: 0.6 }); viga(k, V(0, 0, 0), V(0, 1.75, 0), 0.05, m); const t = add(k, comE(new THREE.TorusGeometry(0.17, 0.05, 12, 24, Math.PI)), m, -0.17, 1.75, 0); void t; k.scale.setScalar(s); k.position.set(x, y, z); g.add(k); };
  const YR = -1.0, pI = gente(G.risco, PESSOAS.idoso, 0.62, YR), pC = gente(G.risco, PESSOAS.crianca, 0.38, YR), pG = gente(G.risco, PESSOAS.gestante, 0.6, YR); bengala(G.risco, PESSOAS.idoso.x + 0.5, YR, 0.25, 0.62); const barriga = h3(G.risco, new THREE.SphereGeometry(0.185, 32, 24), { base: "#0f7a5c", rim: NEON, rimF: 1.2, spec: 0.5, add: true }, PESSOAS.gestante.x, YR + 2.5 * 0.6, 0.12); barriga.renderOrder = 7;
  const plat = aneis(G.risco, 4, 1, CIANO, 0.012); plat.forEach((m, i) => { m.rotation.x = Math.PI / 2; m.position.y = YR; m.scale.setScalar(0.7 + i * 0.6); });
  const varre = add(G.risco, new THREE.CircleGeometry(2.6, 48, 0, 1.0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: `varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 v; void main(){ float a=atan(v.y,v.x); gl_FragColor=vec4(vec3(.26,1.,.63)*pow(clamp(a,0.,1.),2.)*.5,1.); }` }), 0, YR + 0.01, 0); varre.rotation.x = -Math.PI / 2;
  const alvos = Object.values(PESSOAS).map((p) => { const m = aneis(G.risco, 2, 0.5, OURO, 0.02); m.forEach((k) => { k.rotation.x = Math.PI / 2; k.position.set(p.x, YR + 0.03, p.z); }); return m; });
  // doenças
  const bs = new THREE.Shape(); bs.moveTo(0.25, 0.8); bs.bezierCurveTo(-0.2, 1.15, -0.85, 0.7, -0.85, 0); bs.bezierCurveTo(-0.85, -0.7, -0.2, -1.15, 0.25, -0.8); bs.bezierCurveTo(0.6, -0.5, 0, -0.35, 0, 0); bs.bezierCurveTo(0, 0.35, 0.6, 0.5, 0.25, 0.8);
  const gRim = comE(new THREE.ExtrudeGeometry(bs, { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.2, bevelSegments: 8, curveSegments: 24 })); gRim.center();
  const c6 = vulto(G.doenca, gCor), rin = [-1, 1].map((s) => { const k = add(G.doenca, gRim, holo({ base: "#d99512", rim: OURO, rimF: 1.1, spec: 0.6 }), s * 0.14, 0.48, 0.26); k.rotation.z = s < 0 ? 0 : Math.PI; k.renderOrder = 7; return k; }), hea2 = add(G.doenca, gHea, holo({ base: "#d11f38", rim: VERM, rimF: 1.2, spec: 1 }), 0.07, 1.0, 0.34); hea2.renderOrder = 7;

  // ----- remédios -----
  const capsula = (g: THREE.Object3D, R: number, L: number, a: string, ca: THREE.Color, b: string, cb: THREE.Color) => { const k = new THREE.Group(); const meia = (s: number, cor: string, rim: THREE.Color, rr: number) => { const pts = Array.from({ length: 17 }, (_, i) => new THREE.Vector2(Math.max(0.0001, Math.cos((i / 16) * Math.PI / 2) * rr), L / 2 + Math.sin((i / 16) * Math.PI / 2) * rr)); const m = h3(k, new THREE.LatheGeometry([new THREE.Vector2(rr, -0.05), ...pts], 48), { base: cor, rim, rimF: 0.9, spec: 0.9, lado: THREE.DoubleSide }); if (s < 0) m.rotation.x = Math.PI; return m; }; meia(1, a, ca, R * 1.04); meia(-1, b, cb, R); g.add(k); return k; };
  const pil = [["#138a63", NEON, "#c9e8e2", BRANCO], ["#167f93", CIANO, "#c9e8e2", BRANCO], ["#c08a1c", OURO, "#c9e8e2", BRANCO], ["#138a63", NEON, "#167f93", CIANO], ["#167f93", CIANO, "#c08a1c", OURO]].map((c) => capsula(G.remedios, 0.3, 0.85, c[0] as string, c[1] as THREE.Color, c[2] as string, c[3] as THREE.Color));
  const comp1 = [0, 1, 2].map((i) => h3(G.remedios, new THREE.CylinderGeometry(0.34, 0.34, 0.16, 48), { base: ["#c9e8e2", "#c08a1c", "#138a63"][i], rim: [BRANCO, OURO, NEON][i], rimF: 0.8, spec: 0.8 }));

  // ----- lítio: a água baixa e o remédio fica mais concentrado -----
  const copoG = (g: THREE.Object3D, R0c: number, R1c: number, h: number) => { const m = h3(g, new THREE.CylinderGeometry(R1c, R0c, h, 64, 1, true), { base: "#04161b", rim: CIANO, rimF: 0.55, rimP: 2.2, spec: 0.35, add: true, lado: THREE.DoubleSide }); m.renderOrder = 8; [[R0c, -h / 2], [R1c, h / 2]].forEach(([a, y]) => { const t = add(g, new THREE.TorusGeometry(a, 0.03, 10, 96), luz(CIANO, 0.9), 0, y, 0); t.rotation.x = Math.PI / 2; }); return m; };
  const aguaG = (g: THREE.Object3D, Ra: number, Rb: number, h: number) => { const gm = new THREE.CylinderGeometry(Rb, Ra, h, 64, 1); gm.translate(0, h / 2, 0); const m = h3(g, gm, { base: "#06344a", rim: CIANO, rimF: 0.4, rimP: 1.7, spec: 0.22, add: true }); m.position.y = -h / 2; m.renderOrder = 6; const s = add(g, new THREE.TorusGeometry(1, 0.025, 10, 96), luz(BRANCO, 0.8)); s.rotation.x = Math.PI / 2; return { m, s, nivel: (k: number) => { m.scale.y = Math.max(0.001, k); s.position.y = -h / 2 + h * k; s.scale.setScalar(mixn(Ra, Rb, k)); } }; };
  copoG(G.litio, 1.15, 1.15, 3.2); const tq = aguaG(G.litio, 1.1, 1.1, 3.1), NL = 170, RL = rng(41), li = pontos(NL, 0.075, OURO), liD = Array.from({ length: NL }, () => ({ a: RL() * 6.28, r: Math.sqrt(RL()) * 0.98, y: RL(), v: RL() })); li.renderOrder = 9; { const m = li.material as THREE.ShaderMaterial; m.blending = THREE.NormalBlending; m.depthTest = false; m.fragmentShader = "varying vec3 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(mix(vC,vec3(1.,.95,.7),exp(-d*d*9.)*.6),smoothstep(.8,.55,d)); }"; } G.litio.add(li); const an5 = aneis(G.litio, 3, 1.5, VERM, 0.016); an5.forEach((m) => (m.rotation.x = Math.PI / 2));
  const capN = capsula(G.nunca, 0.62, 1.7, "#138a63", NEON, "#c9e8e2", BRANCO), escudo = aneis(G.nunca, 4, 1.9, NEON, 0.02);

  // ----- alerta: pessoa caída -----
  const c7 = vulto(G.alerta, gCor); c7.h.rotation.set(-Math.PI / 2, 0, Math.PI / 2 - 0.25, "XYZ"); c7.h.scale.setScalar(0.82); c7.h.position.set(0, -0.5, 0); const an6 = aneis(G.alerta, 5, 1, VERM, 0.022); an6.forEach((m) => { m.rotation.x = Math.PI / 2; m.position.y = -0.73; });
  // ----- 192 -----
  const n192 = add(G.samu, texto("192", 1.32, 0.5), holo({ base: "#e0263f", rim: VERM, rimF: 1.1, rimP: 1.5, spec: 1.1 })), sir = new THREE.Group(); G.samu.add(sir); sir.position.y = 1.32; h3(sir, new THREE.SphereGeometry(0.42, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), { base: "#e0263f", rim: VERM, rimF: 1.4, spec: 1.1 }); h3(sir, new THREE.CylinderGeometry(0.5, 0.55, 0.16, 48), { base: "#0d3f4b", rimF: 0.9, spec: 0.5 }, 0, -0.08, 0);
  const mFac = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 1 } }, vertexShader: `varying float v; void main(){ v=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying float v; uniform float uA; void main(){ gl_FragColor=vec4(vec3(1.,.25,.34)*pow(v,2.2)*.42*uA,1.); }` });
  const fachos = [0, 1].map((i) => { const gm = new THREE.ConeGeometry(0.75, 3.4, 40, 1, true); gm.translate(0, -1.7, 0); gm.rotateZ(Math.PI / 2 + i * Math.PI); const m = add(sir, gm, mFac, 0, 0.15, 0); return m; }), an7 = aneis(G.samu, 4, 1, VERM, 0.016);

  // ----- primeiros cuidados: sombra, roupa e água -----
  const c8 = vulto(G.socorro, gCor), toldo = h3(G.socorro, new THREE.SphereGeometry(1.35, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2.6), { base: "#0f7a5c", rim: NEON, rimF: 1.1, rimP: 1.6, spec: 0.5, lado: THREE.DoubleSide }), cabo = h3(G.socorro, new THREE.CylinderGeometry(0.035, 0.035, 3.9, 12), { base: "#0f7a5c", rim: NEON, rimF: 1, spec: 0.5 }), solS = solTres(G.socorro, 0.27);
  const rs = new THREE.Shape(); ([[-0.3, -0.75], [0.3, -0.75], [0.31, 0.3], [0.62, 0.02], [0.82, 0.22], [0.42, 0.72], [0.16, 0.76], [0, 0.62], [-0.16, 0.76], [-0.42, 0.72], [-0.82, 0.22], [-0.62, 0.02], [-0.31, 0.3]] as [number, number][]).forEach(([x, y], i) => (i ? rs.lineTo(x, y) : rs.moveTo(x, y))); rs.closePath(); const gR = comE(new THREE.ExtrudeGeometry(rs, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 4 })); gR.center();
  const roupa = add(G.socorro, gR, holo({ base: "#a9801c", rim: OURO, rimF: 1.0, spec: 0.5 })); roupa.renderOrder = 9;
  const NG = 420, RG2 = rng(77), chuva = pontos(NG, 0.045, CIANO), chD = Array.from({ length: NG }, () => ({ x: (RG2() - 0.5) * 1.7, z: (RG2() - 0.5) * 1.1, f: RG2(), v: 0.7 + RG2() * 0.6 })); chuva.renderOrder = 9; G.socorro.add(chuva);

  // ----- copo proibido, copo cheio, bebida e sol -----
  copoG(G.liquido, 0.85, 1.12, 2.7); const l1 = aguaG(G.liquido, 0.81, 1.06, 2.6), x1 = xis(G.liquido, 3.1, 0, 0, 1.3);
  copoG(G.agua, 0.85, 1.12, 2.7); const l2 = aguaG(G.agua, 0.81, 1.06, 2.6), bol = pontos(70, 0.045, BRANCO), bD = Array.from({ length: 70 }, () => ({ a: RG2() * 6.28, r: RG2() * 0.75, f: RG2() })); bol.renderOrder = 7; G.agua.add(bol); const anA = aneis(G.agua, 3, 1.6, NEON, 0.014), fio = h3(G.agua, new THREE.CylinderGeometry(0.09, 0.09, 1, 20), { base: "#0d6f8f", rim: CIANO, rimF: 1.2, spec: 0.8 });
  const lat = (p: [number, number][]) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 56), gar = new THREE.Group(); G.alcool.add(gar);
  h3(gar, lat([[0.001, -1.6], [0.52, -1.6], [0.56, -1.52], [0.56, 0.35], [0.5, 0.62], [0.2, 0.95], [0.18, 1.6], [0.22, 1.62], [0.22, 1.75], [0.001, 1.75]]), { base: "#0f6b4d", rim: NEON, rimF: 0.9, spec: 1, lado: THREE.DoubleSide }, -0.62, 0, 0); h3(gar, new THREE.CylinderGeometry(0.575, 0.575, 0.8, 56, 1, true), { base: "#c9e8e2", rim: BRANCO, rimF: 0.4, spec: 0.3 }, -0.62, -0.55, 0);
  const tac = h3(gar, lat([[0.001, -1.6], [0.42, -1.6], [0.42, -1.55], [0.05, -1.48], [0.045, -0.55], [0.3, -0.35], [0.48, 0.1], [0.46, 0.7], [0.4, 1.0]]), { base: "#0a3a43", rim: CIANO, rimF: 1.3, rimP: 1.8, spec: 0.8, add: true, lado: THREE.DoubleSide }, 0.72, 0, 0.2); tac.renderOrder = 8; h3(gar, lat([[0.001, -0.5], [0.26, -0.33], [0.44, 0.08], [0.445, 0.3], [0.001, 0.3]]), { base: "#c08a1c", rim: OURO, rimF: 0.9, spec: 0.7 }, 0.72, 0, 0.2); const x2 = xis(G.alcool, 3.3, 0, 0, 1.4);
  const s1 = solTres(G.sol, 0.95), an8 = aneis(G.sol, 4, 1, OURO, 0.014), cal8 = calor(G.sol, 320, 1.9, -2.2, 4.4, 23, OURO);

  // ----- manda para quem mora com uma pessoa idosa -----
  const YM = -1.28, m1 = gente(G.manda, V(-1.05, 0, 0), 0.62, YM), m2 = gente(G.manda, V(1.05, 0, 0), 0.62, YM); bengala(G.manda, 1.55, YM, 0.25, 0.62); const lig = arco(V(-1.05, YM + 2.6, 0), V(1.05, YM + 2.6, 0), V(0, 1.5, 0), 0.03, NEON); G.manda.add(lig.mesh);
  const bal = new THREE.Shape(); bal.moveTo(-0.42, -0.26); bal.lineTo(-0.2, -0.26); bal.lineTo(-0.28, -0.5); bal.lineTo(0.02, -0.26); bal.lineTo(0.42, -0.26); bal.lineTo(0.42, 0.28); bal.lineTo(-0.42, 0.28); bal.closePath(); const balao = add(G.manda, comE(new THREE.ExtrudeGeometry(bal, { depth: 0.12, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.05, bevelSegments: 5 })), holo({ base: "#17a583", rim: NEON, rimF: 1.1, spec: 0.9 })); [-0.2, 0, 0.2].forEach((x) => add(balao, new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshBasicMaterial({ color: BRANCO }), x, 0.02, 0.2)); const an9 = aneis(G.manda, 4, 0.5, NEON, 0.016); an9.forEach((m, i) => { m.rotation.x = Math.PI / 2; m.position.set(i < 2 ? -1.05 : 1.05, YM + 0.03, 0); });

  const comp = new EffectComposer(rd, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1); const pass = new RenderPass(cena, camera(0)); comp.addPass(pass); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.65, 0.62));
  // visão estranha: imagem dobrada e ondulada
  const dupla = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uK: { value: 0 }, uT: { value: 0 } }, vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float uK,uT; void main(){ vec2 u=v; u.x+=sin(v.y*22.+uT*.16)*.010*uK; vec2 d=vec2(.062+.022*sin(uT*.11),.010*sin(uT*.17))*uK; vec3 a=texture2D(tDiffuse,u+d).rgb,b=texture2D(tDiffuse,u-d).rgb,c=texture2D(tDiffuse,v).rgb; gl_FragColor=vec4(mix(c,a*vec3(1.05,.45,.55)+b*vec3(.35,.95,1.05),min(1.,uK*1.5)),1.); }` }); comp.addPass(dupla);
  const FUNDO: Partial<Record<Cena, string>> = { casa: "#3a1a22", termo: "#4a1620", corpo: "#4a1620", cabeca: "#3a1520", pulso: "#3a1520", alerta: "#4a1420", samu: "#4a1420", liquido: "#40141f", alcool: "#33161f", sol: "#4a3410", agua: "#0b4a44", nunca: "#0b4a3c", manda: "#0b4a3c", tonto: "#3a2c12", remedios: "#0b3c44" };
  const corFria = new THREE.Color("#0b3c44"), tmp = new THREE.Color();

  const render = (f: number) => {
    const n = cenaDe(f), i0 = C[n], u = f - i0, cam = camera(f); (Object.keys(G) as Cena[]).forEach((k) => (G[k].visible = k === n)); const olha = (o: THREE.Object3D) => o.lookAt(cam.position);
    est.rotation.y = f * 0.0011; est.position.y = Math.sin(f / 90) * 0.3; chao.visible = CHAO[n] !== undefined; chao.position.y = CHAO[n] ?? -2; chaoM.uniforms.uT.value = (u * 0.09) % 12;
    let quente = FUNDO[n] ? out(f, i0, i0 + 14) : 0; if (n === "casa") quente *= r(f, q("dentro"), q("casa") + 8); if (n === "termo") quente *= r(f, q("perdendo"), q("controle") + 6); ceuM.uniforms.uC.value.copy(corFria).lerp(tmp.set(FUNDO[n] ?? "#0b3c44"), quente); chaoM.uniforms.uC.value.copy(CIANO).lerp(VERM, ["termo", "corpo", "cabeca", "pulso", "alerta", "samu", "liquido", "alcool"].includes(n) ? quente * 0.8 : 0);
    const pulsa = (arr: THREE.Mesh[], v: number, a: number, b: number, op: number, pos?: THREE.Vector3) => arr.forEach((m, i) => { const w = (u * v + i / arr.length) % 1; if (pos) { m.position.copy(pos); olha(m); } m.scale.setScalar(mixn(a, b, w)); mat(m).opacity = (1 - w) * op * cl(u / 6); });
    const sobe = (arr: THREE.Mesh[], y0: number, alt: number, op: number) => arr.forEach((m, i) => { const w = (f * 0.012 + i / arr.length) % 1; m.position.y = y0 + w * alt; mat(m).opacity = Math.sin(w * Math.PI) * op; });
    if (n === "gancho") { const k = r(f, 4, 60); esquenta(c1.m, 0.25 + 0.75 * k); uni(c1.m).uT.value = f; const t = luzes.geometry.attributes.tam.array as Float32Array; SETE.forEach((p, i) => { t[i] = i === 0 && f < 3 ? 1.2 : Math.max(0, back(f, 1 + i * 6, 11 + i * 6)) * (1.25 + 0.2 * Math.sin(f / 4 + i)); }); luzes.geometry.attributes.tam.needsUpdate = true; cal1(f, 0.4 + 0.6 * k); sobe(an1, -1.95, 4, 0.5); }
    if (n === "casa") { const k = r(f, q("dentro"), q("casa") + 12), S = q("sem", q("casa")); uni({ material: mViga } as never).uRim.value.copy(CIANO).lerp(VERM, k * 0.9); mViga.uniforms.uBase.value.set("#0f5a66").lerp(tmp.set("#7a1a26"), k); mPar.opacity = 0.05 * k * (1 + 0.25 * Math.sin(f / 6)); esquenta(pCasa.m, k); uni(pCasa.m).uT.value = f; calCasa(f, k); const e = back(f, i0 + 6, i0 + 18), fora = r(f, S, S + 12); solCasa.s.scale.setScalar(Math.max(0.001, e * (1 - fora))); solCasa.s.rotation.z = f * 0.02; solCasa.s.position.y = 1.7 - fora * 0.5; }
    if (n === "termo") { const P = q("perdendo"), T = q("temperatura", P), k = 0.38 + 0.52 * r(f, P - 4, T - 4) + 0.10 * r(f, T, T + 12); merc.scale.y = k * 3.0; const ag = r(f, P, T); term.rotation.z = Math.sin(f * 1.9) * 0.018 * ag; term.position.x = Math.sin(f * 2.3) * 0.03 * ag; riscos.forEach((m, i) => { const on = (i + 1) / 15 < (k * 3 - 0.45) / 2.55; mat(m).color.copy(on ? (i > 9 ? VERM : i > 5 ? OURO : NEON) : CIANO); mat(m).opacity = on ? 1 : 0.3; }); bulbo.scale.setScalar(1 + 0.05 * Math.sin(f / 4) * ag); cal3(f, ag); pulsa(an3, 0.02, 0.6, 1.5, 0.7 * ag, V(0, -0.1, -0.4)); }
    if (n === "corpo") { esquenta(c2.m, r(f, i0 + 6, q("muito", i0))); uni(c2.m).uT.value = f; cal2(f, 1); sobe(an2, -1.95, 4.1, 0.7); }
    if (n === "cabeca") { esquenta(cA.m, 0.35); uni(cA.m).uT.value = f; const b = 0.75 + 0.35 * Math.sin(f * 0.7); ponto(cA.m, 0, TESTA, VERM, 2.4 * b); ponto(cA.m, 1, V(-0.6, 0.6, 0.35), VERM, 1.6 * b); ponto(cA.m, 2, V(0.6, 0.6, 0.35), VERM, 1.6 * b); pulsa(dor, 0.04, 0.25, 1.9, 0.95, V(0, 0.55, 0.3)); cA.h.rotation.x = 0.12; }
    if (n === "tonto") { uni(cB.m).uT.value = f; uni(cB.m).uRim.value.copy(CIANO).lerp(OURO, 0.45); cB.h.rotation.set(0.1 * Math.sin(f / 7), 0, 0.2 * Math.sin(f / 9)); giro.forEach((m, i) => { m.position.y = 0.95 + i * 0.05; m.rotation.set(Math.PI / 2 + 0.22 * Math.sin(f / 8 + i), 0.22 * Math.cos(f / 8 + i), 0); m.scale.setScalar(0.85 + i * 0.1); mat(m).opacity = 0.6; }); bolas.forEach((m, i) => { const a = f * 0.16 + (i / 9) * 6.283, R = 1.42 + (i % 3) * 0.07; m.position.set(Math.cos(a) * R, 0.98 + 0.22 * Math.sin(a + f / 8), Math.sin(a) * R); }); }
    if (n === "enjoo") { uni(c4.m).uT.value = f; const b = 0.8 + 0.4 * Math.sin(f / 4); ponto(c4.m, 0, EST, NEON, 1.7 * b); ponto(c4.m, 1, V(0, 1.15, 0.1), NEON, 0.8 * r(f, i0 + 10, i0 + 24)); enj.forEach((m, i) => { const w = (u * 0.028 + i / 4) % 1; m.position.set(EST.x + 0.03 * Math.sin(f / 5 + i), EST.y, 0.32); olha(m); m.rotateZ(f * 0.1 + i); m.scale.set(mixn(0.08, 0.5, w), mixn(0.08, 0.38, w), 1); mat(m).opacity = (1 - w) * 0.95; m.renderOrder = 9; }); c4.h.rotation.x = 0.06 * Math.sin(f / 6); }
    if (n === "pulso") { esquenta(c5.m, 0.3); uni(c5.m).uT.value = f; const b = Math.pow(Math.abs(Math.sin(f * 0.36)), 6); hea.scale.setScalar(0.2 * (1 + 0.28 * b) * back(f, i0, i0 + 9)); hea.rotation.y = Math.sin(f / 16) * 0.3; ponto(c5.m, 0, V(0.09, 0.98, 0.1), VERM, 1.2 + b); pulsa(anH, 0.045, 0.2, 1.05, 0.9, HEA); }
    if (n === "visao") { uni(cV.m).uT.value = f; olhos.forEach((m, i) => { olha(m); const p = 1 + 0.25 * Math.sin(f / 4 + i * 2); m.scale.setScalar(p * Math.max(0.01, back(f, i0 + 3, i0 + 13))); }); }
    if (n === "confusao") { const p = r(f, i0, i0 + 20); mCer.uniforms.uRim.value.copy(CIANO).lerp(VERM, 0.5 * p); mCer.uniforms.uSul.value.copy(NEON).lerp(VERM, 0.5 + 0.5 * Math.sin(f / 5)); RG.forEach((g, i) => { mCer.uniforms.uPt.value[i].set(g.x, g.y, g.z, Math.max(0, Math.sin(f * 0.45 + i * 2.1)) * 1.1); mCer.uniforms.uPc.value[i].copy(i % 2 ? OURO : VERM); }); cer.rotation.z = 0.07 * Math.sin(f / 6); ints.forEach((m, i) => { const a = f * 0.035 + (i / 4) * 6.283; m.position.set(Math.cos(a) * 1.4, 0.85 + 0.22 * Math.sin(f / 9 + i * 1.7), Math.sin(a) * 1.55); olha(m); m.scale.setScalar(Math.max(0.01, back(f, i0 + 4 + i * 4, i0 + 14 + i * 4))); }); }
    if (n === "risco") { varre.rotation.z = -f * 0.06; const T = [q("idosos"), q("crianças"), q("gestantes")]; [pI, pC, pG].forEach((p, i) => { const k = r(f, T[i] - 4, T[i] + 6), m = uni(p.m); m.uT.value = f; m.uRim.value.copy(CIANO).lerp(OURO, k); m.uBase.value.copy(FRIO).lerp(tmp.set("#5a430c"), k); m.uRimF.value = 0.55 + 0.75 * k; alvos[i].forEach((a, j) => { const w = ((f - T[i]) * 0.025 + j * 0.5) % 1; a.visible = f > T[i]; a.scale.setScalar(0.4 + w * 1.1); mat(a).opacity = 1 - w; }); }); const kg = r(f, T[2] - 4, T[2] + 6); uni(barriga).uRim.value.copy(CIANO).lerp(NEON, kg); uni(barriga).uRimF.value = 0.5 + 0.9 * kg; }
    if (n === "doenca") { uni(c6.m).uT.value = f; const D = q("diabetes"), A = q("pressão"), R1 = q("rim"), H1 = q("rim") + 8; ponto(c6.m, 0, V(0.02, 0.62, 0.1), NEON, 1.5 * r(f, D - 3, D + 6)); ponto(c6.m, 1, V(-0.4, 1.0, 0.02), CIANO, 1.6 * r(f, A - 3, A + 6)); ponto(c6.m, 2, V(0.4, 1.0, 0.02), CIANO, 1.6 * r(f, A - 3, A + 6)); rin.forEach((m) => { const k = back(f, R1 - 4, R1 + 7); m.visible = f > R1 - 4; m.scale.setScalar(Math.max(0.001, 0.115 * k)); }); const b = Math.pow(Math.abs(Math.sin(f * 0.22)), 6), kh = back(f, H1 - 4, H1 + 7); hea2.visible = f > H1 - 4; hea2.scale.setScalar(Math.max(0.001, 0.12 * kh * (1 + 0.2 * b))); }
    if (n === "remedios") { pil.forEach((m, i) => { const a = (i / 5) * 6.283 + f * 0.018; m.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.35, 0.5 * Math.sin(a * 2)); m.rotation.set(f * 0.02 + i, 0, 0.7 + i * 1.3 + f * 0.012); m.scale.setScalar(Math.max(0.01, back(f, i0 + i * 3, i0 + 12 + i * 3))); }); comp1.forEach((m, i) => { const a = (i / 3) * 6.283 - f * 0.024; m.position.set(Math.cos(a) * 0.45, Math.sin(a) * 0.5, 0.7); m.rotation.set(1.1 + f * 0.02 + i, 0, i + f * 0.015); m.scale.setScalar(Math.max(0.01, back(f, i0 + 6 + i * 4, i0 + 18 + i * 4))); }); }
    if (n === "litio") { const M1 = q("mais", i0), D = q("desidratar"), k = 0.92 - 0.60 * r(f, M1, D + 14), pg = r(f, M1 + 8, D + 10); tq.nivel(k); uni(tq.m).uRim.value.copy(CIANO).lerp(VERM, pg * 0.85); uni(tq.m).uBase.value.set("#06344a").lerp(tmp.set("#4a0d18"), pg); const p = li.geometry.attributes.position.array as Float32Array, t = li.geometry.attributes.tam.array as Float32Array; liD.forEach((o, i) => { const a = o.a + f * 0.012 * (0.4 + o.v), y = o.y + 0.05 * Math.sin(f / 13 + i); p[i * 3] = Math.cos(a) * o.r; p[i * 3 + 1] = -1.5 + cl(y, 0.02, 0.97) * 3.1 * k; p[i * 3 + 2] = Math.sin(a) * o.r; t[i] = out(f, i0 + 4 + o.v * 14, i0 + 16 + o.v * 14) * (0.7 + 0.5 * o.v); }); li.geometry.attributes.position.needsUpdate = true; li.geometry.attributes.tam.needsUpdate = true; an5.forEach((m, i) => { const w = (f * 0.02 + i / 3) % 1; m.position.y = -1.55 + 3.1 * k * 0.5; m.scale.setScalar(0.85 + w * 0.5); mat(m).opacity = (1 - w) * 0.8 * pg; }); }
    if (n === "nunca") { capN.rotation.set(0.25, f * 0.03, 0.6); capN.scale.setScalar(Math.max(0.01, back(f, i0, i0 + 12))); escudo.forEach((m, i) => { m.rotation.set(i * 0.78 + f * 0.012, f * 0.02 + i, 0); mat(m).opacity = 0.75; m.scale.setScalar(Math.max(0.01, back(f, i0 + 4 + i * 3, i0 + 16 + i * 3))); }); }
    if (n === "alerta") { const X = q("convulsão"); esquenta(c7.m, 0.75 + 0.25 * Math.sin(f * 0.5)); uni(c7.m).uT.value = f; const s = f > X ? 0.035 : 0; c7.h.position.x = Math.sin(f * 2.4) * s; c7.h.position.z = Math.cos(f * 2.9) * s; an6.forEach((m, i) => { const w = (u * 0.02 + i / 5) % 1; m.scale.setScalar(0.5 + w * 2.6); mat(m).opacity = (1 - w) * 0.9; }); }
    if (n === "samu") { n192.scale.setScalar(Math.max(0.01, back(f, i0 + 3, i0 + 16)) * (1 + 0.025 * Math.sin(f / 4))); n192.position.y = -0.32; fachos.forEach((m) => (m.rotation.y = f * 0.2)); mFac.uniforms.uA.value = 1; pulsa(an7, 0.028, 0.6, 2.4, 0.7, V(0, 0, -0.6)); }
    if (n === "socorro") { const L = q("lugar"), RO = q("tire"), MO = q("molhe"), AG = q("água", MO); const fr = 0.45 * r(f, L, L + 24) + 0.15 * r(f, RO, RO + 20) + 0.4 * r(f, MO + 8, AG + 26); esquenta(c8.m, 1 - fr); uni(c8.m).uT.value = f; const e = back(f, L - 8, L + 10); toldo.position.set(0, 1.98 + (1 - e) * 1.2, 0); toldo.scale.setScalar(Math.max(0.001, e)); toldo.scale.y *= 0.6; toldo.visible = cabo.visible = f > L - 8; cabo.position.set(-0.95, 0.35 + (1 - e) * 1.6, -0.1); cabo.scale.set(1, 1, 1); solS.s.position.set(1.55, 2.45, 0); solS.s.rotation.z = f * 0.02; solS.s.scale.setScalar(Math.max(0.001, 1 - r(f, L + 4, L + 26))); const vai = r(f, RO + 2, RO + 34); roupa.position.set(vai * 1.9, 0.72 + Math.sin(vai * Math.PI) * 0.5, 0.24 + vai * 0.6); roupa.rotation.set(0, vai * 0.3, -vai * 0.55); uni(roupa).uA.value = 1 - r(f, RO + 22, RO + 36); roupa.scale.setScalar(0.98); roupa.visible = f < RO + 36;
      const ch = r(f, MO, MO + 10), p = chuva.geometry.attributes.position.array as Float32Array, t = chuva.geometry.attributes.tam.array as Float32Array; chD.forEach((o, i) => { const w = (f * 0.022 * o.v + o.f) % 1; p[i * 3] = o.x; p[i * 3 + 1] = 1.75 - w * w * 3.6; p[i * 3 + 2] = o.z; t[i] = ch * (0.6 + o.f * 0.8) * cl((1 - w) * 6); }); chuva.geometry.attributes.position.needsUpdate = true; chuva.geometry.attributes.tam.needsUpdate = true; }
    if (n === "liquido") { l1.nivel(0.78 + 0.01 * Math.sin(f / 5)); const X = q("não", i0); x1.visible = f > X - 2; x1.scale.setScalar(Math.max(0.01, back(f, X - 2, X + 9))); x1.position.copy(cam.position).normalize().multiplyScalar(1.6); olha(x1); }
    if (n === "agua") { const k = 0.08 + 0.84 * r(f, i0 + 8, q("sede", i0) + 8); l2.nivel(k); const cai = f < q("sede", i0) + 8; fio.visible = cai && u > 4; const y1 = -1.3 + 2.6 * k; fio.scale.y = 3.2 - y1; fio.position.y = (3.2 + y1) / 2; const p = bol.geometry.attributes.position.array as Float32Array, t = bol.geometry.attributes.tam.array as Float32Array; bD.forEach((o, i) => { const w = (f * 0.016 + o.f) % 1; p[i * 3] = Math.cos(o.a) * o.r; p[i * 3 + 1] = -1.25 + w * 2.55 * k; p[i * 3 + 2] = Math.sin(o.a) * o.r; t[i] = Math.sin(w * Math.PI) * (0.5 + o.f); }); bol.geometry.attributes.position.needsUpdate = true; bol.geometry.attributes.tam.needsUpdate = true; pulsa(anA, 0.018, 0.8, 1.5, 0.7, V(0, 0, -0.5)); }
    if (n === "alcool") { const X = q("álcool") + 4; gar.scale.setScalar(Math.max(0.01, back(f, i0, i0 + 11))); x2.visible = f > X; x2.scale.setScalar(Math.max(0.01, back(f, X, X + 9))); x2.position.copy(cam.position).normalize().multiplyScalar(1.7); olha(x2); }
    if (n === "sol") { const e = back(f, i0, i0 + 13); s1.s.scale.setScalar(Math.max(0.01, e) * (1 + 0.02 * Math.sin(f / 5))); s1.s.rotation.z = f * 0.012; s1.raios.forEach((m, i) => m.scale.setScalar(1 + 0.14 * Math.sin(f / 4 + i * 1.4))); pulsa(an8, 0.02, 1.4, 3.0, 0.7, V(0, 0, -0.8)); cal8(f, 1); }
    if (n === "manda") { const ID = q("idosa"); [m1, m2].forEach((p, i) => { const k = r(f, i ? ID - 8 : i0, i ? ID + 4 : i0 + 10), m = uni(p.m); m.uT.value = f; m.uRim.value.copy(CIANO).lerp(i ? OURO : NEON, k); m.uRimF.value = 0.8 + 0.4 * k; }); const k = r(f, q("quem", i0), ID); lig.u.uK.value = k; lig.u.uT.value = f * 0.05; lig.mesh.visible = k > 0.005; lig.curva.getPoint(k, balao.position); balao.position.y += 0.35; balao.lookAt(cam.position.x, balao.position.y, cam.position.z); balao.scale.setScalar(Math.max(0.01, back(f, i0 + 2, i0 + 14))); an9.forEach((m, i) => { const w = (f * 0.022 + (i % 2) * 0.5) % 1; m.scale.setScalar(0.5 + w); mat(m).opacity = (1 - w) * 0.85; mat(m).color.copy(i < 2 ? NEON : OURO); }); }
    dupla.enabled = n === "visao" || n === "confusao"; dupla.uniforms.uT.value = f; dupla.uniforms.uK.value = n === "visao" ? r(f, i0 + 4, q("estranha")) * (1 - 0.0 * u) : n === "confusao" ? 0.22 : 0;
    void vid2; void s1; pass.camera = cam; comp.render();
  };
  return { render, dispose: () => { comp.dispose(); rd.dispose(); rd.forceContextLoss(); } };
};
