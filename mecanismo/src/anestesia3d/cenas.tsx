// Cenas em código da anestesia geral.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, Loop, random } from "remotion";
import { AM, B, Cena, F0, Fundo, k, LH, lin, LW, mola, N, SANS, SERIF, Txt, useT, vai, VM } from "./base";

// ---------- 1. quatro efeitos (volta no 4:05 com o número 1 piscando) ----------
const EFEITOS = [
  { v: "02", t: 32.0, l1: "Sem consciência" },
  { v: "26", t: 34.7, l1: "Sem memória" },
  { v: "14", t: 37.8, l1: "Sem reagir à dor" },
  { v: "19", t: 41.5, l1: "Músculos parados" },
];
export const Quatro: React.FC<{ a: number; b: number; volta?: boolean }> = ({ a, b, volta }) => (
  <Cena a={a} b={b} fundo>
    {(t) => {
      const foco1 = volta ? k(t, a + 0.6, a + 1.1) : k(t, 50.8, 51.3);
      return EFEITOS.map((e, i) => {
        const w = 850, h = 440, x = 90 + (i % 2) * 890, y = 80 + Math.floor(i / 2) * 480;
        const on = volta ? 1 : k(t, e.t, e.t + 0.4);
        const ent = k(t, a + 0.1 + i * 0.12, a + 0.6 + i * 0.12);
        const ap = i === 0 ? 0 : foco1 * 0.78;
        const pisca = i === 0 ? foco1 * (0.5 + 0.5 * Math.sin(t * 7)) : 0;
        const cor = i === 0 && foco1 > 0.5 ? AM : N;
        const pulo = volta ? 1 : 1 + 0.035 * Math.max(0, 1 - Math.abs(t - e.t - 0.25) / 0.25);
        const mix = volta ? 0 : k(t, 44.9 + i * 0.35, 45.2 + i * 0.35) * k(t, 50.5, 50.8, 1, 0);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 28, overflow: "hidden", opacity: ent * (1 - ap), transform: `translateY(${(1 - ent) * 60}px) scale(${pulo})`, background: "#071619", outline: `${4 + pisca * 6}px solid ${on > 0.3 ? cor : "#1d4043"}`, boxShadow: on > 0.3 ? `0 0 ${30 + pisca * 60}px ${cor}55` : "none" }}>
            <Loop durationInFrames={145} layout="none">
              <OffthreadVideo muted src={staticFile(`anestesia/v/${e.v}.mp4`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `saturate(${on}) brightness(${0.22 + 0.6 * on})` }} />
            </Loop>
            <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(4,16,18,.92) 4%, rgba(4,16,18,.35) 45%, transparent 70%)" }} />
            <Txt x={34} y={h - 176} w={160} tam={140} al="left" cor={on > 0.3 ? cor : "#4d7374"}>{i + 1}</Txt>
            <Txt x={150} y={h - 104} w={680} tam={60} al="left" op={on}>{e.l1}</Txt>
            {mix > 0 && <div style={{ position: "absolute", right: 26, top: 26, opacity: mix, transform: `scale(${0.6 + 0.4 * mix})`, background: B, color: F0, borderRadius: 40, padding: "10px 26px", fontFamily: SANS, fontWeight: 800, fontSize: 36 }}>remédio {["A", "B", "C", "D"][i]}</div>}
          </div>
        );
      });
    }}
  </Cena>
);

// ---------- 2. 1 ml: 10 mg de remédio e 100 mg de óleo ----------
export const UmMl: React.FC = () => (
  <Cena a={95.9} b={101.0}>
    {(t) => (
      <>
        <AbsoluteFill style={{ background: "rgba(7,24,28,.78)" }} />
        <Txt x={0} y={120} w={LW} tam={76}>Em cada <span style={{ color: N }}>1 ml</span></Txt>
        {[{ q: 1, at: 97.2, n: "10 mg", l: "de propofol", c: "#ffffff", x: 180 }, { q: 10, at: 99.4, n: "100 mg", l: "de óleo de soja", c: "#ffd98a", x: 1000 }].map((g) => (
          <React.Fragment key={g.n}>
            {Array.from({ length: g.q }, (_, i) => {
              const e = k(t, g.at + i * 0.05, g.at + 0.35 + i * 0.05, 0, 1, mola);
              const col = g.q === 1 ? 2 : i % 5, lin2 = g.q === 1 ? 0.5 : Math.floor(i / 5);
              return <div key={i} style={{ position: "absolute", left: g.x + 90 + col * 118, top: 330 + lin2 * 118, width: 100, height: 100, borderRadius: "50%", transform: `scale(${e})`, background: `radial-gradient(circle at 34% 30%, #fff, ${g.c} 60%, #b98f45)`, boxShadow: `0 0 34px ${g.c}66` }} />;
            })}
            <Txt x={g.x} y={630} w={760} tam={130} op={k(t, g.at, g.at + 0.4)} cor={g.q === 1 ? B : AM}>{g.n}</Txt>
            <Txt x={g.x} y={785} w={760} tam={52} peso={600} op={k(t, g.at + 0.3, g.at + 0.7)}>{g.l}</Txt>
          </React.Fragment>
        ))}
      </>
    )}
  </Cena>
);

// ---------- 3. trilha da viagem ----------
const PARADAS: [number, string][] = [[101.5, "Veia"], [103.6, "Coração (direito)"], [105.4, "Pulmão"], [106.9, "Coração (esquerdo)"], [108.8, "Cérebro"]];
export const Trilha: React.FC = () => (
  <Cena a={101.2} b={110.0}>
    {(t) => {
      const X = (i: number) => 230 + i * 365;
      let p = 0;
      PARADAS.forEach(([at], i) => { if (i > 0) p += k(t, PARADAS[i - 1][0] + 0.3, at, 0, 1, vai); });
      return (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(4,16,18,.92) 0%, rgba(4,16,18,.6) 20%, transparent 38%)" }} />
          <svg width={LW} height={LH} style={{ position: "absolute" }}>
            <line x1={X(0)} y1={905} x2={X(4)} y2={905} stroke="#ffffff44" strokeWidth={8} strokeLinecap="round" />
            <line x1={X(0)} y1={905} x2={X(p)} y2={905} stroke={N} strokeWidth={8} strokeLinecap="round" />
            {PARADAS.map(([at], i) => <circle key={i} cx={X(i)} cy={905} r={i <= p + 0.02 ? 20 * k(t, at, at + 0.3, 0.6, 1, mola) : 13} fill={i <= p + 0.02 ? N : "#5e8583"} />)}
            <circle cx={X(p)} cy={905} r={17} fill="#fff" />
            <circle cx={X(p)} cy={905} r={34} fill="#fff" opacity={0.22} />
          </svg>
          {PARADAS.map(([at, l], i) => <Txt key={i} x={X(i) - 180} y={948} w={360} tam={36} cor={t > at ? B : "#8fb0ab"}>{l}</Txt>)}
        </>
      );
    }}
  </Cena>
);

// ---------- 4. contagem e olhos fechando ----------
export const Palpebras: React.FC<{ a: number; b: number; abre?: boolean }> = ({ a, b, abre }) => {
  const t = useT();
  if (t < a || t > b) return null;
  const pisca = Math.max(0, 1 - Math.abs(t - (a + (b - a) * 0.45)) / 0.35) * 0.55;
  const f = abre ? Math.max(k(t, a, a + 1.4, 1, 0.12, vai), pisca) : Math.max(k(t, b - 2.6, b - 0.2, 0, 1, vai), pisca);
  const ry = Math.max(0, 1 - f) * 980; // abertura do olho: elipse que fecha no meio
  return (
    <AbsoluteFill style={{ opacity: k(t, a, a + 0.2), background: ry < 4 ? "#020809" : `radial-gradient(ellipse ${1300 + (1 - f) * 900}px ${ry}px at 50% 52%, rgba(2,8,9,0) 62%, rgba(2,8,9,.75) 82%, #020809 100%)` }} />
  );
};
export const Contagem: React.FC = () => (
  <Cena a={121.3} b={125.2}>
    {(t) => {
      const i = Math.min(6, Math.floor((t - 121.9) / 0.52));
      if (i < 0) return null;
      const u = (t - 121.9 - i * 0.52) / 0.52;
      return <Txt x={0} y={330} w={LW} tam={380} op={Math.max(0, (1 - i * 0.13) * (i === 6 ? 1 - u : 1))} st={{ transform: `scale(${k(u, 0, 0.5, 1.25, 1)})`, filter: `blur(${i * 2.4}px)`, textShadow: "0 0 60px rgba(0,0,0,.6)" }}>{10 - i}</Txt>;
    }}
  </Cena>
);

// ---------- 5. inscreva-se ----------
export const Inscreva: React.FC = () => (
  <Cena a={126.8} b={130.9}>
    {(t) => {
      const clic = 129.2, ok = t > clic;
      const e = k(t, 126.9, 127.4, 0, 1, mola);
      const cx = k(t, 127.8, 128.9, 1500, 1090, vai), cy = k(t, 127.8, 128.9, 1100, 905, vai);
      return (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(4,16,18,.8), transparent 40%)" }} />
          <div style={{ position: "absolute", left: LW / 2 - 260, top: 820, width: 520, height: 130, borderRadius: 65, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${e * (1 - 0.1 * Math.max(0, 1 - Math.abs(t - clic) / 0.12))})`, background: ok ? "#e9f3ee" : N, color: F0, fontFamily: SANS, fontWeight: 800, fontSize: 58, boxShadow: `0 14px 60px ${N}55` }}>{ok ? "Inscrito ✓" : "Inscreva-se"}</div>
          <svg width={70} height={90} viewBox="0 0 24 30" style={{ position: "absolute", left: cx, top: cy, opacity: k(t, 127.8, 128) }}><path d="M2 1 L2 23 L8 18 L12 28 L16 26 L12 16.5 L20 16 Z" fill="#fff" stroke="#0b1f24" strokeWidth={1.6} /></svg>
        </>
      );
    }}
  </Cena>
);

// ---------- 6. portão do GABA ----------
const Lipidios: React.FC = () => (
  <g>
    {Array.from({ length: 49 }, (_, i) => {
      const x = i * 40 + 0; if (x > 800 && x < 1120) return null;
      return [0, 1].map((l) => {
        const y = l ? 640 : 470, d = l ? -1 : 1;
        return <g key={`${i}${l}`}><path d={`M${x - 7} ${y + d * 16} q -5 ${d * 28} 0 ${d * 58} M${x + 7} ${y + d * 16} q 5 ${d * 28} 0 ${d * 58}`} stroke="#2f7a67" strokeWidth={5} fill="none" /><circle cx={x} cy={y} r={17} fill="url(#cab)" /></g>;
      });
    })}
  </g>
);
// abre: 0..1; ions a partir de tIon (fluxo por segundo em ritmo)
const Portao: React.FC<{ t: number; abre: number; gaba: number; prop: number; tIon: number; fim: number; ritmo: number }> = ({ t, abre, gaba, prop, tIon, fim, ritmo }) => {
  const g = abre * 46;
  return (
    <svg width={LW} height={LH} style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="cab" cx="35%" cy="30%"><stop offset="0" stopColor="#9ff0cf" /><stop offset="1" stopColor="#2b8f76" /></radialGradient>
        <linearGradient id="can" x1="0" x2="1"><stop offset="0" stopColor="#1c5f7a" /><stop offset=".5" stopColor="#58c1d8" /><stop offset="1" stopColor="#1c5f7a" /></linearGradient>
        <radialGradient id="ion" cx="35%" cy="30%"><stop offset="0" stopColor="#f4ffd0" /><stop offset="1" stopColor="#a8d43a" /></radialGradient>
        <radialGradient id="leite" cx="35%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e2ddcb" /></radialGradient>
      </defs>
      <rect x={0} y={655} width={LW} height={425} fill="#0f4d45" opacity={0.28} />
      <Lipidios />
      {/* íons esperando fora */}
      {Array.from({ length: 16 }, (_, i) => {
        const x = 480 + random(`ix${i}`) * 960, y = 235 + random(`iy${i}`) * 150;
        return <g key={i} transform={`translate(${x + Math.sin(t * 1.3 + i) * 16} ${y + Math.cos(t * 1.1 + i * 2) * 12})`}><circle r={24} fill="url(#ion)" /><text textAnchor="middle" y={9} fontFamily={SANS} fontWeight={800} fontSize={24} fill="#23360a">Cl⁻</text></g>;
      })}
      {/* íons entrando */}
      {Array.from({ length: 40 }, (_, i) => {
        const t0 = tIon + i / ritmo; const u = (t - t0) / 1.5;
        if (t0 > fim || u < 0 || u > 1) return null;
        const y = 390 + u * 560, x = 960 + Math.sin(i * 2.4) * (u < 0.55 ? 8 + (0.55 - u) * 60 : (u - 0.55) * 460);
        return <g key={`f${i}`} opacity={Math.min(1, u * 8, (1 - u) * 5)} transform={`translate(${x} ${y})`}><circle r={24} fill="url(#ion)" /><text textAnchor="middle" y={9} fontFamily={SANS} fontWeight={800} fontSize={24} fill="#23360a">Cl⁻</text></g>;
      })}
      {/* canal: duas metades */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${960 + d * (52 + g)} 0) rotate(${d * abre * 3} 0 560)`}>
          <path d={d < 0 ? "M-78 415 Q-60 395 0 412 Q42 425 40 480 L30 555 L40 640 Q40 690 0 700 Q-60 712 -78 690 Z" : "M78 415 Q60 395 0 412 Q-42 425 -40 480 L-30 555 L-40 640 Q-40 690 0 700 Q60 712 78 690 Z"} fill="url(#can)" stroke="#9be6f2" strokeWidth={3} />
        </g>
      ))}
      {/* GABA encosta na esquerda */}
      {gaba > 0 && <g transform={`translate(${500 + gaba * 316 - g} ${210 + gaba * 210})`}><rect x={-78} y={-36} width={156} height={72} rx={36} fill={AM} /><text textAnchor="middle" y={13} fontFamily={SANS} fontWeight={800} fontSize={38} fill="#3a2500">GABA</text></g>}
      {/* propofol gruda na direita, em outro ponto */}
      {prop > 0 && <g transform={`translate(${1560 - prop * 420 + g} ${230 + prop * 320})`}><rect x={-40} y={-40} width={256} height={80} rx={40} fill="url(#leite)" style={{ filter: "drop-shadow(0 0 22px #ffffffaa)" }} /><text x={88} textAnchor="middle" y={14} fontFamily={SANS} fontWeight={800} fontSize={42} fill="#143">propofol</text></g>}
    </svg>
  );
};
const Lados = () => (<><Txt x={70} y={385} w={420} tam={34} peso={600} al="left" cor="#a9cfc4">fora do neurônio</Txt><Txt x={70} y={985} w={420} tam={34} peso={600} al="left" cor="#a9cfc4">dentro do neurônio</Txt><Txt x={1430} y={985} w={420} tam={30} peso={500} al="right" cor="#8fb0ab">esquema simplificado</Txt></>);
export const Gaba1: React.FC = () => (
  <Cena a={141.5} b={150.25} fundo>
    {(t) => (
      <>
        <AbsoluteFill style={{ transform: `scale(${k(t, 141.5, 150.4, 1.12, 1, vai)})` }}>
          <Portao t={t} gaba={k(t, 144.9, 145.7, 0, 1, vai) * k(t, 144.9, 144.95)} abre={k(t, 146.4, 147.0, 0, 1, vai)} prop={0} tIon={147.3} fim={150} ritmo={3.2} />
        </AbsoluteFill>
        <Lados />
        <Txt x={0} y={70} w={LW} tam={80}>
          {t < 145 ? <>Na parede do neurônio, um <span style={{ color: "#7fd8ea" }}>portão</span></> : t < 147.4 ? <>O <span style={{ color: AM }}>GABA</span> encosta e o portão abre</> : <>Entra <span style={{ color: "#cdf05a" }}>cloreto</span>, com carga negativa</>}
        </Txt>
      </>
    )}
  </Cena>
);
export const Gaba2: React.FC = () => (
  <Cena a={152.25} b={162.6} fundo>
    {(t) => {
      const tempo = k(t, 156.2, 158.0, 0, 1, vai);
      return (
        <>
          <Portao t={t} gaba={1} abre={1 - 0.75 * k(t, 152.3, 152.8) + 0.95 * k(t, 153.6, 154.1, 0, 1, vai)} prop={k(t, 152.6, 153.6, 0, 1, vai)} tIon={154.6} fim={162} ritmo={t > 0 ? 4.6 : 1} />
          <Lados />
          <Txt x={0} y={70} w={LW} tam={80}>
            {t < 155.9 ? <>O <span style={{ color: N }}>propofol</span> gruda em outro ponto</> : t < 160.2 ? <>E segura o portão <span style={{ color: N }}>aberto por mais tempo</span></> : <>É pisar no freio <span style={{ color: N }}>e não tirar o pé</span></>}
          </Txt>
          {t > 155.9 && (
            <div style={{ opacity: k(t, 156, 156.4) }}>
              <Txt x={90} y={760} w={560} tam={34} peso={600} al="left">Portão aberto só com GABA</Txt>
              <div style={{ position: "absolute", left: 90, top: 810, height: 26, borderRadius: 13, width: 150, background: AM }} />
              <Txt x={90} y={860} w={560} tam={34} peso={600} al="left">Com propofol</Txt>
              <div style={{ position: "absolute", left: 90, top: 910, height: 26, borderRadius: 13, width: 150 + tempo * 300 + k(t, 160.3, 162.3) * 160, background: N }} />
            </div>
          )}
        </>
      );
    }}
  </Cena>
);
export const Gaba3: React.FC = () => (
  <Cena a={192.5} b={195.9} fundo>
    {(t) => (<><Portao t={t} gaba={1} abre={1} prop={1} tIon={190} fim={200} ritmo={3} /><Txt x={0} y={70} w={LW} tam={80}>Em qual portão ele age: <span style={{ color: N }}>já se sabe ✓</span></Txt></>)}
  </Cena>
);

// ---------- 7. eletroencefalograma ----------
export const Eeg: React.FC = () => (
  <Cena a={185.95} b={192.5} fundo>
    {(t) => {
      const W0 = 1240, X0 = 560;
      const onda = (modo: number, prog: number) => {
        let d = "";
        for (let x = 0; x <= W0 * prog; x += 4) {
          const u = x / W0 * 6 + t * 0.6;
          const y = modo ? Math.sin(u * 5.2) * 92 + Math.sin(u * 11.7 + 1) * 24 : Math.sin(u * 47) * 13 + Math.sin(u * 83 + 2) * 10 + Math.sin(u * 29) * 9;
          d += `${x ? "L" : "M"}${X0 + x} ${(modo ? 800 : 440) + y}`;
        }
        return d;
      };
      const ps = [k(t, 186.4, 188.2, 0.001, 1, lin), k(t, 188.9, 190.9, 0.001, 1, lin)];
      return (
        <>
          <svg width={LW} height={LH} style={{ position: "absolute" }}>
            {Array.from({ length: 33 }, (_, i) => <line key={i} x1={X0 + i * 40} x2={X0 + i * 40} y1={300} y2={960} stroke={N} opacity={0.09} />)}
            {Array.from({ length: 17 }, (_, i) => <line key={i} x1={X0} x2={X0 + 1280} y1={300 + i * 41} y2={300 + i * 41} stroke={N} opacity={0.09} />)}
            <path d={onda(0, ps[0])} fill="none" stroke={B} strokeWidth={5} strokeLinejoin="round" />
            {ps[1] > 0.01 && <path d={onda(1, ps[1])} fill="none" stroke={N} strokeWidth={7} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 12px ${N})` }} />}
          </svg>
          <Txt x={0} y={90} w={LW} tam={84}>{t < 188.7 ? "Eletroencefalograma" : <>Ondas <span style={{ color: N }}>grandes e lentas</span></>}</Txt>
          <Txt x={110} y={410} w={420} tam={48} al="left" op={k(t, 186.4, 186.8)}>Acordado</Txt>
          <Txt x={110} y={770} w={420} tam={48} al="left" cor={N} op={k(t, 188.9, 189.3)}>Com anestesia</Txt>
          <Txt x={110} y={1000} w={900} tam={30} peso={500} al="left" cor="#8fb0ab">desenho ilustrativo das ondas</Txt>
        </>
      );
    }}
  </Cena>
);

// ---------- 8. comeu sem querer ----------
export const Comeu: React.FC = () => (
  <Cena a={238.45} b={245.4}>
    {(t) => (
      <>
        <AbsoluteFill style={{ background: "rgba(7,24,28,.76)" }} />
        <Txt x={0} y={190} w={LW} tam={104} op={k(t, 238.5, 238.8)}>Comeu sem querer?</Txt>
        <Txt x={0} y={325} w={LW} tam={104} cor={N} op={k(t, 239.6, 239.9)}>Conta para a equipe</Txt>
        {[["Comida", 243.9], ["Água", 244.6]].map(([l, at], i) => (
          <div key={i} style={{ position: "absolute", left: 420 + i * 560, top: 560, width: 520, height: 300, borderRadius: 30, background: "#12363a", opacity: k(t, 241.0 + i * 0.25, 241.4 + i * 0.25), transform: `translateY(${k(t, 241 + i * 0.25, 241.5 + i * 0.25, 50, 0)}px)`, outline: `4px solid ${t > (at as number) ? N : "#2a5a5c"}` }}>
            <Txt x={0} y={42} w={520} tam={60}>{l}</Txt>
            <Txt x={30} y={140} w={460} tam={40} peso={600} cor="#cfe6dc">quantas horas de jejum? A equipe te diz</Txt>
          </div>
        ))}
      </>
    )}
  </Cena>
);

// ---------- 9. NAP5 ----------
export const Nap5: React.FC = () => (
  <Cena a={253.6} b={272.95} fundo>
    {(t) => {
      const n = Math.round(k(t, 257.8, 259.6) * 3000000);
      const p1 = k(t, 260.9, 261.0, 1, 0), p2 = k(t, 260.9, 261.2) * k(t, 264.3, 264.6, 1, 0), p3 = k(t, 264.5, 264.8);
      const cel = 8.6, gw = 190 * cel, gh = 100 * cel, gx = (LW - gw) / 2, gy = 190;
      const px = gx + 131.5 * cel, py = gy + 43.5 * cel;
      const zm = k(t, 261.1, 262.4, 9, 1, vai);
      return (
        <>
          {p1 > 0 && (
            <div style={{ opacity: p1 }}>
              <Txt x={0} y={215} w={LW} tam={58} peso={600} cor="#cfe6dc" op={k(t, 254, 254.4)}>Reino Unido e Irlanda</Txt>
              <Txt x={0} y={300} w={LW} tam={150} cor={N} op={k(t, 256.4, 256.8)}>NAP5</Txt>
              <Txt x={0} y={500} w={LW} tam={220} op={k(t, 257.8, 258.1)}>{n.toLocaleString("pt-BR")}</Txt>
              <Txt x={0} y={765} w={LW} tam={58} peso={600} op={k(t, 259.4, 259.8)}>perto de 3 milhões de anestesias gerais</Txt>
            </div>
          )}
          {p2 > 0 && (
            <div style={{ opacity: p2 }}>
              <AbsoluteFill style={{ transform: `scale(${zm})`, transformOrigin: `${px}px ${py}px` }}>
                <div style={{ position: "absolute", left: gx, top: gy, width: gw, height: gh, backgroundImage: "radial-gradient(circle, #6fb3a2 2.3px, transparent 2.9px)", backgroundSize: `${cel}px ${cel}px` }} />
                <div style={{ position: "absolute", left: px - 11, top: py - 11, width: 22, height: 22, borderRadius: "50%", background: AM, boxShadow: `0 0 30px 10px ${AM}aa` }} />
              </AbsoluteFill>
              <AbsoluteFill style={{ background: `linear-gradient(to bottom, ${F0} 11%, ${F0}00 19%)` }} />
              <Txt x={0} y={52} w={LW} tam={92}><span style={{ color: AM }}>1 relato</span> a cada {t > 262.9 ? "19 mil" : "..."}</Txt>
            </div>
          )}
          {p3 > 0 && (
            <div style={{ opacity: p3 }}>
              {[{ l: "Com o remédio que paralisa o músculo", v: "1 a cada 8 mil", sz: 160, at: 264.8, av: 266.5, x: 90, c: AM }, { l: "Sem ele", v: "1 a cada 136 mil", sz: 660, at: 268.5, av: 269.4, x: 990, c: N }].map((g) => (
                <React.Fragment key={g.v}>
                  <Txt x={g.x} y={70} w={840} tam={42} peso={600} op={k(t, g.at, g.at + 0.4)}>{g.l}</Txt>
                  <Txt x={g.x} y={130} w={840} tam={92} cor={g.c} op={k(t, g.av, g.av + 0.4)}>{g.v}</Txt>
                  <div style={{ position: "absolute", left: g.x + 420 - g.sz / 2, top: 960 - g.sz, width: g.sz, height: g.sz, borderRadius: 14, background: "#24595a", transformOrigin: "50% 100%", transform: `scale(${k(t, g.av, g.av + 0.7, 0, 1, vai)})` }}>
                    <div style={{ position: "absolute", left: "50%", top: "50%", width: 18, height: 18, margin: -9, borderRadius: "50%", background: "#fff", boxShadow: "0 0 24px 8px #ffffff99" }} />
                  </div>
                </React.Fragment>
              ))}
              <Txt x={0} y={992} w={LW} tam={34} peso={600} cor="#a9cfc4" op={k(t, 267, 267.4)}>quadrado = anestesias · ponto = 1 relato</Txt>
            </div>
          )}
        </>
      );
    }}
  </Cena>
);

// ---------- 10. monitor ----------
export const Monitor: React.FC = () => (
  <Cena a={275.6} b={278.5}>
    {(t) => (
      <>
        <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(4,16,18,.9), transparent 48%)" }} />
        {[["Batimento", 276.0, N], ["Pressão", 276.9, AM], ["Oxigênio", 277.6, "#7fd8ea"]].map(([l, at, c], i) => {
          const e = k(t, at as number, (at as number) + 0.35, 0, 1, mola);
          return (
            <div key={i} style={{ position: "absolute", left: 120 + i * 570, top: 770, width: 540, height: 210, borderRadius: 24, background: "rgba(5,20,23,.94)", opacity: Math.min(1, e), transform: `scale(${0.8 + 0.2 * e})` }}>
              <Txt x={34} y={22} w={470} tam={46} al="left" cor={c as string}>{l as string}</Txt>
              <svg width={480} height={110} style={{ position: "absolute", left: 30, top: 88 }}>
                <path d={Array.from({ length: 121 }, (_, q) => { const u = q / 40 + t * 0.9, m = u % 1; const y = i === 0 ? (m > 0.42 && m < 0.46 ? -44 : m >= 0.46 && m < 0.5 ? 22 : Math.exp(-(((m - 0.72) / 0.06) ** 2)) * -12) : i === 1 ? -Math.exp(-(((m - 0.3) / 0.12) ** 2)) * 42 - Math.exp(-(((m - 0.58) / 0.08) ** 2)) * 16 : -Math.abs(Math.sin(u * Math.PI)) * 34; return `${q ? "L" : "M"}${q * 4} ${66 + y}`; }).join("")} fill="none" stroke={c as string} strokeWidth={5} strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
      </>
    )}
  </Cena>
);

// ---------- 11. dez minutos ----------
export const DezMin: React.FC = () => (
  <Cena a={284.7} b={287.6}>
    {(t) => {
      const p = k(t, 285.1, 287.2, 0, 1, vai), R = 210, C = 2 * Math.PI * R;
      return (
        <>
          <AbsoluteFill style={{ background: "rgba(7,24,28,.45)" }} />
          <svg width={520} height={520} style={{ position: "absolute", left: 1080, top: 230 }}><circle cx={260} cy={260} r={R} fill="rgba(6,24,27,.85)" stroke="#2a5a5c" strokeWidth={26} /><circle cx={260} cy={260} r={R} fill="none" stroke={N} strokeWidth={26} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 260 260)" /></svg>
          <Txt x={1080} y={375} w={520} tam={170}>{Math.round(p * 10)}</Txt>
          <Txt x={1080} y={560} w={520} tam={44} peso={600}>minutos</Txt>
          <Txt x={890} y={800} w={900} tam={52} op={k(t, 285.2, 285.6)}>uma dose dura uns 10 minutos</Txt>
        </>
      );
    }}
  </Cena>
);

// ---------- 12. queda pela metade ----------
export const Metade: React.FC = () => (
  <Cena a={307.15} b={316.1} fundo>
    {(t) => {
      const X = (m: number) => 420 + (m + 30) * 13.2, Y = (v: number) => 900 - v * 560;
      const pl = k(t, 308.0, 310.4, 0, 1, lin), q = k(t, 312.6, 315.2, 0, 1, vai);
      const fim = 38 * q; let d = `M${X(-30)} ${Y(1)} L${X(-30 + 30 * pl)} ${Y(1)}`;
      for (let m = 1; m <= fim; m += 1) d += ` L${X(m)} ${Y(Math.pow(0.5, m / 38))}`;
      const px = X(q > 0 ? fim : -30 + 30 * pl), py = Y(q > 0 ? Math.pow(0.5, fim / 38) : 1);
      return (
        <>
          <Txt x={0} y={80} w={LW} tam={88}>{t < 312.4 ? <>Mesmo depois de <span style={{ color: N }}>8 horas</span> pingando</> : <>Cai pela <span style={{ color: N }}>metade</span> em menos de 40 min</>}</Txt>
          <svg width={LW} height={LH} style={{ position: "absolute" }}>
            <line x1={X(-30)} x2={X(62)} y1={Y(0)} y2={Y(0)} stroke="#5e8583" strokeWidth={4} />
            <line x1={X(-30)} x2={X(-30)} y1={Y(1.1)} y2={Y(0)} stroke="#5e8583" strokeWidth={4} />
            <line x1={X(0)} x2={X(0)} y1={Y(1.1)} y2={Y(0)} stroke={AM} strokeWidth={4} strokeDasharray="12 12" opacity={k(t, 311, 311.4)} />
            <line x1={X(-30)} x2={X(62)} y1={Y(0.5)} y2={Y(0.5)} stroke="#fff" strokeWidth={3} strokeDasharray="10 14" opacity={0.5 * k(t, 313.4, 313.8)} />
            <path d={`${d} L${px} ${Y(0)} L${X(-30)} ${Y(0)} Z`} fill={N} opacity={0.16} />
            <path d={d} fill="none" stroke={N} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={px} cy={py} r={17} fill="#fff" />
          </svg>
          <Txt x={40} y={Y(1) - 24} w={350} tam={38} peso={600} al="right">remédio no sangue</Txt>
          <Txt x={40} y={Y(0.5) - 24} w={350} tam={38} al="right" op={k(t, 313.4, 313.8)} cor={N}>metade</Txt>
          <Txt x={X(0) - 200} y={920} w={400} tam={38} peso={600} cor={AM} op={k(t, 311, 311.4)}>parou de pingar</Txt>
          <Txt x={X(38) - 200} y={920} w={400} tam={38} op={k(t, 315, 315.3)}>menos de 40 min</Txt>
          <Txt x={0} y={1002} w={LW} tam={30} peso={500} cor="#8fb0ab">estimativa por modelo, após até 8 horas de infusão</Txt>
        </>
      );
    }}
  </Cena>
);

// ---------- 13. a volta começa por baixo ----------
export const Escada: React.FC = () => (
  <Cena a={316.5} b={325.4}>
    {(t) => (
      <>
        <AbsoluteFill style={{ background: "linear-gradient(to left, rgba(4,16,18,.92) 0%, rgba(4,16,18,.7) 30%, transparent 52%)" }} />
        {[["Respira", 319.2], ["Tosse e engole", 320.5], ["Abre o olho", 323.4], ["Fala o nome", 324.3]].map(([l, at], i) => {
          const on = k(t, at as number, (at as number) + 0.35, 0, 1, mola), y = 800 - i * 190;
          const base = k(t, 316.7 + i * 0.15, 317.1 + i * 0.15);
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{ position: "absolute", left: 1336, top: y + 112, width: 8, height: 78, background: on > 0.5 ? N : "#33595a", opacity: base }} />}
              <div style={{ position: "absolute", left: 1285, top: y, width: 110, height: 110, borderRadius: "50%", background: on > 0.3 ? N : "#17383b", transform: `scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(t - (at as number) - 0.2) / 0.25)})`, opacity: base }}><Txt x={0} y={20} w={110} tam={60} cor={on > 0.3 ? F0 : "#8fb0ab"}>{i + 1}</Txt></div>
              <Txt x={1425} y={y + 23} w={480} tam={54} al="left" op={Math.min(1, on)}>{l as string}</Txt>
            </React.Fragment>
          );
        })}
      </>
    )}
  </Cena>
);

// ---------- 14. nada de dirigir ----------
export const Dirigir: React.FC = () => (
  <Cena a={325.6} b={337.9}>
    {(t) => (
      <>
        <AbsoluteFill style={{ background: "rgba(7,24,28,.8)" }} />
        <svg width={520} height={300} viewBox="0 0 260 150" style={{ position: "absolute", left: LW / 2 - 260 - k(t, 329, 329.6, 0, 560, vai), top: 380, opacity: k(t, 326.2, 326.6) }}>
          <path d="M20 95 Q22 72 52 68 L84 38 Q92 30 106 30 H156 Q168 30 178 40 L202 66 Q238 70 240 95 V108 H20 Z" fill="#dfe9e4" />
          <path d="M96 42 H126 V66 H72 Z M134 42 H156 Q162 42 168 48 L184 66 H134 Z" fill="#24595a" />
          <circle cx={72} cy={108} r={20} fill="#0b1f24" stroke="#dfe9e4" strokeWidth={8} /><circle cx={190} cy={108} r={20} fill="#0b1f24" stroke="#dfe9e4" strokeWidth={8} />
          <circle cx={130} cy={76} r={66} fill="none" stroke={VM} strokeWidth={10} strokeDasharray={415} strokeDashoffset={415 * k(t, 328.0, 328.5, 1, 0)} />
          <line x1={84} y1={30} x2={84 + 92 * k(t, 328.3, 328.6)} y2={30 + 92 * k(t, 328.3, 328.6)} stroke={VM} strokeWidth={t > 328.3 ? 10 : 0} />
        </svg>
        <Txt x={0} y={120} w={LW} tam={96}>{t < 335.6 ? <>Nada de <span style={{ color: VM }}>dirigir</span></> : <>Pergunta qual é <span style={{ color: N }}>o seu tempo</span></>}</Txt>
        {[{ n: 24, l: "Inglaterra: a orientação mais comum", at: 331.6, x: 800, c: N }, { n: 48, l: "alguns hospitais", at: 334.0, x: 1330, c: AM }].map((g) => (
          <div key={g.n} style={{ opacity: k(t, g.at, g.at + 0.4), transform: `translateY(${k(t, g.at, g.at + 0.5, 50, 0)}px)` }}>
            <Txt x={g.x} y={390} w={500} tam={230} cor={g.c}>{g.n}</Txt>
            <Txt x={g.x} y={640} w={500} tam={60}>horas</Txt>
            <Txt x={g.x + 40} y={730} w={420} tam={38} peso={600} cor="#cfe6dc">{g.l}</Txt>
          </div>
        ))}
      </>
    )}
  </Cena>
);

// ---------- 15. lista para o anestesista ----------
export const Lista: React.FC = () => (
  <Cena a={338.2} b={357.8}>
    {(t) => {
      const itens: [string, string, number][] = [["Todo remédio que você toma", "até chá e suplemento", 342.0], ["A sua alergia", "", 345.5], ["Se você fuma ou bebe", "", 346.8], ["Problema com anestesia", "em você ou na sua família", 349.0]];
      const al = k(t, 352.7, 353.1);
      return (
        <>
          <AbsoluteFill style={{ background: "rgba(7,24,28,.72)" }} />
          <div style={{ position: "absolute", left: 330, top: 70, width: 1260, height: 940, borderRadius: 18, background: "#f6f3e8", transform: `translateY(${k(t, 338.2, 338.9, 900, 0)}px) rotate(${k(t, 338.2, 339.2, -4, -0.6)}deg) scale(${1 - 0.06 * al})`, boxShadow: "0 40px 120px rgba(0,0,0,.6)", filter: al > 0.02 ? `brightness(${1 - 0.86 * al}) blur(${al * 5}px)` : undefined }}>
            <Txt x={80} y={62} w={1100} tam={78} al="left" cor="#11403a">Contar ao anestesista</Txt>
            <div style={{ position: "absolute", left: 80, top: 172, height: 8, borderRadius: 4, width: k(t, 339.4, 340.6, 0, 1100, vai), background: "#1fa866" }} />
            {itens.map(([l, sub, at], i) => {
              const e = k(t, at, at + 0.4), c = k(t, at + 0.35, at + 0.7), y = 226 + i * 172;
              return (
                <React.Fragment key={i}>
                  <svg width={90} height={90} style={{ position: "absolute", left: 80, top: y + 6, opacity: 0.25 + 0.75 * e }}><rect x={5} y={5} width={76} height={76} rx={14} fill="none" stroke="#1a6b5c" strokeWidth={6} /><path d="M20 44 L38 62 L70 22" fill="none" stroke="#1fa866" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={90} strokeDashoffset={90 * (1 - c)} opacity={c > 0 ? 1 : 0} /></svg>
                  <Txt x={210} y={sub ? y - 6 : y + 14} w={1000} tam={62} al="left" cor="#14302d" op={e}>{l}</Txt>
                  {sub && <Txt x={210} y={y + 68} w={1000} tam={42} peso={600} al="left" cor="#1a7a5c" op={k(t, at + (i ? 0.4 : 1.4), at + (i ? 0.8 : 1.8))}>{sub}</Txt>}
                </React.Fragment>
              );
            })}
          </div>
          {al > 0 && (
            <div style={{ opacity: al }}>
              <Txt x={160} y={350} w={1600} tam={104}><span style={{ color: VM }}>Não pare</span> nenhum remédio por conta própria</Txt>
              <Txt x={160} y={650} w={1600} tam={68} cor={N} op={k(t, 355.7, 356.1)}>Pergunte qual fica e qual sai</Txt>
            </div>
          )}
        </>
      );
    }}
  </Cena>
);

// ---------- 16. final igual à imagem dela: Me siga à esquerda, aviso à direita ----------
export const Final: React.FC<{ fim: number }> = ({ fim }) => {
  const t = useT();
  if (t < 366.9) return null;
  const e = k(t, 366.9, 367.4), m = k(t, 367.1, 367.8, 0.7, 1, mola);
  const cartao = k(t, 371.4, 371.9) * k(t, 376.1, 376.4, 1, 0);
  const desl = k(t, 371.1, 371.7, 480, 0, vai);
  return (
    <AbsoluteFill style={{ opacity: e }}>
      <Fundo />
      <div style={{ position: "absolute", left: desl, top: 0, width: 960, height: LH, opacity: k(t, 376.0, 376.35, 1, 0) }}>
        <Img src={staticFile("anlodipinoNovo/logo.jpg")} style={{ position: "absolute", left: 300, top: 150, width: 360, height: 360, borderRadius: "50%", border: `7px solid ${N}`, boxSizing: "border-box", boxShadow: `0 0 ${60 + 14 * Math.sin(t * 3)}px ${N}88`, transform: `scale(${m})` }} />
        <Txt x={0} y={560} w={960} tam={112} op={k(t, 367.2, 367.6)}>ME SIGA</Txt>
        <Txt x={130} y={710} w={700} tam={44} peso={700} op={k(t, 367.7, 368.1)} st={{ lineHeight: 1.3 }}>para mais dicas de farmacologia e curiosidades sobre a área</Txt>
      </div>
      {cartao > 0 && (
        <div style={{ opacity: cartao }}>
          <Txt x={960} y={205} w={860} tam={54}>A viagem do paracetamol</Txt>
          <div style={{ position: "absolute", left: 990, top: 300, width: 800, height: 450, borderRadius: 24, background: "#0a1b1f", border: `5px solid ${N}`, boxSizing: "border-box", boxShadow: `0 0 50px ${N}44` }}>
            <svg width={790} height={440}><circle cx={395} cy={220} r={74} fill={N} transform={`translate(395 220) scale(${1 + 0.06 * Math.sin(t * 5)}) translate(-395 -220)`} /><path d="M372 180 L430 220 L372 260 Z" fill={F0} /></svg>
          </div>
          <Txt x={960} y={780} w={860} tam={44} peso={600} cor="#cfe6dc">da boca até o xixi</Txt>
        </div>
      )}
      {["Consulte um", "profissional de saúde", "para orientações."].map((l, i) => {
        const at = 376.3 + i * 0.25, q = k(t, at, at + 0.45);
        return <div key={i} style={{ position: "absolute", left: 0, width: LW, top: 350 + i * 128, textAlign: "center", fontFamily: SERIF, fontWeight: i === 1 ? 600 : 400, fontSize: i === 1 ? 104 : 90, color: i === 1 ? N : B, opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>{l}</div>;
      })}
      <AbsoluteFill style={{ background: "#000", opacity: k(t, fim - 0.5, fim, 0, 1, lin) }} />
    </AbsoluteFill>
  );
};
