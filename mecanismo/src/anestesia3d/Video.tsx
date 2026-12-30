// Como a anestesia geral desliga o seu cérebro: montagem (29/12/2026).
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { AM, Clip, Clipe, Etq, FPS, Frase, k, LH, LW, N, Txt, useT } from "./base";
import { Comeu, Contagem, DezMin, Dirigir, Eeg, Escada, Final, Gaba1, Gaba2, Gaba3, Inscreva, Lista, Metade, Monitor, Nap5, Palpebras, Quatro, Trilha, UmMl } from "./cenas";

export const FIM = 382;
export const DUR = FIM * FPS;

export const CLIPES: Clip[] = [
  { n: "01", a: 0, b: 5.4, z: [1.02, 1.16], o: "58% 45%" },
  { n: "22", a: 5.4, b: 10.3, z: [1.1, 1.18] },
  { n: "02", a: 10.3, b: 16.8, tr: "viagem" },
  { n: "03", a: 16.8, b: 19.9, z: [1.05, 1.15], o: "60% 60%" },
  { n: "11", a: 19.9, b: 21.9, tr: "viagem", z: [1.05, 1.3], o: "50% 30%" },
  { n: "12", a: 21.9, b: 24.4, ate: 2.4, foco: "some" },
  { n: "25", a: 24.4, b: 26.2, z: [1.1, 1.14] },
  { n: "04", a: 53.8, b: 60.5, z: [1.1, 1.2] },
  { n: "05", a: 60.5, b: 67.0, tr: "flash" },
  { n: "06", a: 67.0, b: 72.9 },
  { n: "05", a: 72.9, b: 79.0, z: [1.9, 2.05], o: "88% 72%" },
  { n: "06", a: 79.0, b: 83.2, de: 1, z: [1.35, 1.45], o: "55% 50%" },
  { n: "03", a: 83.2, b: 87.4, z: [1.4, 1.55], o: "62% 62%", tr: "flash" },
  { n: "07", a: 87.4, b: 91.6 },
  { n: "08", a: 91.6, b: 101.2, tr: "viagem" },
  { n: "09", a: 101.2, b: 105.0, tr: "viagem" },
  { n: "10", a: 105.0, b: 108.2, tr: "viagem", z: [1.02, 1.1] },
  { n: "11", a: 108.2, b: 113.6, tr: "viagem", z: [1.0, 1.1] },
  { n: "11", a: 113.6, b: 117.3, de: 1.5, z: [1.35, 1.45], o: "4% 30%" },
  { n: "12", a: 117.3, b: 125.6, ate: 2.6, z: [1.03, 1.1], foco: "some" },
  { n: "09", a: 125.6, b: 128.0, tr: "viagem", ate: 2.8 },
  { n: "10", a: 128.0, b: 131.1, tr: "viagem", z: [1.05, 1.15] },
  { n: "02", a: 131.1, b: 133.4, tr: "viagem", z: [1.1, 1.4] },
  { n: "13", a: 133.4, b: 141.6, ate: 2.5, tr: "viagem", z: [1.0, 1.12] },
  { n: "14", a: 150.2, b: 152.4, de: 2.2 },
  { n: "02", a: 162.6, b: 168.7, tr: "viagem", z: [1.0, 1.1] },
  { n: "15", a: 168.7, b: 173.9 },
  { n: "16", a: 173.9, b: 181.0, z: [1.06, 1.1] },
  { n: "17", a: 181.0, b: 186.1, z: [1.02, 1.08] },
  { n: "26", a: 195.9, b: 200.9, z: [1.05, 1.15] },
  { n: "18", a: 200.9, b: 208.4, tr: "viagem", z: [1.0, 1.08] },
  { n: "19", a: 208.4, b: 212.8, tr: "viagem", z: [1.0, 1.06] },
  { n: "20", a: 212.8, b: 219.8 },
  { n: "22", a: 219.8, b: 226.1, z: [1.1, 1.2] },
  { n: "11", a: 226.1, b: 231.7, z: [1.35, 1.5], o: "50% 85%" },
  { n: "21", a: 231.7, b: 238.4, z: [1.0, 1.08], o: "45% 60%" },
  { n: "20", a: 238.4, b: 245.6, blur: 8, z: [1.1, 1.2] },
  { n: "12", a: 248.0, b: 253.8, ate: 2.4, foco: "volta" },
  { n: "22", a: 272.9, b: 278.6, z: [1.16, 1.26], o: "40% 35%" },
  { n: "20", a: 278.6, b: 282.8, z: [1.2, 1.3], o: "35% 40%" },
  { n: "26", a: 282.8, b: 284.8, z: [1.1, 1.3] },
  { n: "23", a: 284.8, b: 295.6, z: [1.0, 1.12], o: "30% 45%" },
  { n: "24", a: 295.6, b: 301.2, ate: 0.7, z: [1.08, 1.3], o: "8% 50%", tr: "viagem" },
  { n: "24", a: 301.2, b: 307.2, de: 0.7, z: [1.3, 1.08], o: "8% 50%" },
  { n: "18", a: 316.3, b: 319.0, de: 1, tr: "viagem", z: [1.3, 1.4], o: "100% 60%" },
  { n: "19", a: 319.0, b: 320.3, ate: 2, z: [1.35, 1.38], o: "100% 45%" },
  { n: "11", a: 320.3, b: 322.2, z: [1.4, 1.48], o: "100% 80%" },
  { n: "25", a: 322.2, b: 325.7, ate: 4.2, z: [1.32, 1.4], o: "85% 45%" },
  { n: "15", a: 325.7, b: 338.2, blur: 7, z: [1.1, 1.25] },
  { n: "04", a: 338.2, b: 357.9, blur: 8, z: [1.12, 1.25] },
  { n: "01", a: 357.9, b: 362.8, z: [1.12, 1.02], o: "58% 45%" },
  { n: "26", a: 362.8, b: 367.2, z: [1.05, 1.18], tr: "viagem" },
];

// selo da recriação de 1846
const Selo: React.FC = () => {
  const t = useT();
  if (t < 60.7 || t > 83) return null;
  return <Txt x={1310} y={48} w={560} tam={30} peso={600} al="right" op={0.9 * k(t, 60.7, 61.2) * k(t, 82.6, 83, 1, 0)} st={{ textShadow: "0 2px 10px #000" }}>recriação feita com IA</Txt>;
};
// nome e papel de quem estava em Boston
const Nome: React.FC<{ a: number; b: number; nome: string; papel: string }> = ({ a, b, nome, papel }) => (
  <Frase a={a} b={b} partes={[[nome]]} sub={papel} y={845} tam={82} />
);
// 5 litros e 15 %
const Litros: React.FC = () => {
  const t = useT();
  if (t < 110.6 || t > 117.4) return null;
  const sai = k(t, 117.1, 117.4, 1, 0), t2 = k(t, 113.6, 113.9), pc = k(t, 113.9, 114.9);
  return (
    <AbsoluteFill style={{ opacity: sai }}>
      <AbsoluteFill style={{ background: "linear-gradient(to right, rgba(4,16,18,.88), transparent 50%)", opacity: k(t, 110.6, 111) }} />
      <div style={{ opacity: 1 - t2 }}>
        <Txt x={90} y={330} w={900} tam={160} al="left" cor={N} op={k(t, 111.1, 111.5)}>5 litros</Txt>
        <Txt x={96} y={530} w={760} tam={48} peso={600} al="left" op={k(t, 111.9, 112.3)}>de sangue por minuto</Txt>
      </div>
      <div style={{ opacity: t2 }}>
        <Txt x={90} y={330} w={760} tam={270} al="left" cor={N}>{Math.round(pc * 15)}%</Txt>
        <Txt x={100} y={640} w={620} tam={56} peso={600} al="left" op={k(t, 115.2, 115.6)}>vai direto para a sua cabeça</Txt>
      </div>
    </AbsoluteFill>
  );
};
// São Paulo: dois bairros acesos, ligação que não completa
const SaoPaulo: React.FC = () => {
  const t = useT();
  if (t < 175 || t > 181.2) return null;
  const p = k(t, 178.5, 179.5), corta = t > 179.8;
  return (
    <AbsoluteFill style={{ opacity: k(t, 180.9, 181.2, 1, 0) }}>
      <Etq a={175.1} b={181} x={520} y={420} px={520} py={690} txt="Mooca" sub="com luz" cor={AM} />
      <Etq a={176.9} b={181} x={1400} y={420} px={1400} py={690} txt="Pinheiros" sub="com luz" cor={AM} />
      <svg width={LW} height={LH} style={{ position: "absolute" }}>
        {p > 0 && <path d="M540 690 Q960 480 1380 690" fill="none" stroke={corta ? "#ff6b5e" : N} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={corta ? "0.38 0.24 0.38 1" : `${p * 0.62} 1`} />}
        {corta && <g transform={`translate(960 585) scale(${k(t, 179.8, 180.1, 0.3, 1)})`}><path d="M-42 -42 L42 42 M42 -42 L-42 42" stroke="#ff6b5e" strokeWidth={17} strokeLinecap="round" /></g>}
      </svg>
    </AbsoluteFill>
  );
};
// brilho que completa o cérebro no fim
const Brilho: React.FC = () => {
  const t = useT();
  if (t < 364.4 || t > 367.6) return null;
  const e = k(t, 364.6, 366.6);
  return <AbsoluteFill style={{ mixBlendMode: "screen", opacity: e * k(t, 367.2, 367.6, 1, 0), background: "radial-gradient(ellipse 620px 470px at 52% 46%, rgba(70,255,160,.62) 0%, rgba(40,220,130,.3) 55%, transparent 100%)" }} />;
};
const Moldura: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 75% at 50% 50%, transparent 62%, rgba(0,8,10,.42) 100%)", pointerEvents: "none" }} />;

export const VideoAnestesia: React.FC = () => (
  <AbsoluteFill style={{ background: "#071619" }}>
    <Audio src={staticFile("anestesia/mix.wav")} />
    {CLIPES.map((c, i) => <Clipe key={i} {...c} />)}
    <Moldura />
    <Palpebras a={21.9} b={24.45} />
    <Palpebras a={117.4} b={125.7} />
    <Palpebras a={248.0} b={253.7} abre />
    <Brilho />

    {/* gancho */}
    <Frase a={0.15} b={2.3} partes={[["Anestesia geral"], ["não é sono", N]]} tam={112} y={840} />
    <Frase a={2.4} b={5.3} partes={[["Se fosse, você"], ["acordaria no primeiro corte", AM]]} tam={76} y={870} />
    <Frase a={5.5} b={10.1} partes={[["É um"], ["coma provocado", N], ["por remédio"]]} y={870} />
    <Frase a={10.5} b={13.9} partes={[["O cérebro"], ["não fica apagado", N]]} y={870} />
    <Frase a={14.2} b={16.7} partes={[["As partes dele"], ["param de conversar", AM]]} y={870} />
    <Frase a={17.0} b={19.8} partes={[["Da"], ["veia do braço...", N]]} y={870} />
    <Frase a={20.0} b={21.8} partes={[["...até o"], ["cérebro", N]]} y={870} />
    <Frase a={24.5} b={26.1} partes={[["O que te faz"], ["acordar", N]]} y={870} />

    <Quatro a={26.2} b={53.6} />
    <Frase a={54.0} b={56.3} partes={[["Quantas vezes"], ["isso acontece", AM]]} y={870} />
    <Frase a={56.5} b={60.2} partes={[["E o que"], ["contar ao anestesista", N]]} y={870} />

    {/* 1846 */}
    <Selo />
    <Frase a={62.7} b={66.7} partes={[["16 de outubro de"], ["1846", AM]]} sub="Boston, Estados Unidos" y={820} tam={100} />
    <Nome a={67.6} b={72.6} nome="William Morton" papel="dentista, deu o éter ao paciente" />
    <Nome a={73.3} b={75.1} nome="Gilbert Abbott" papel="o paciente" />
    <Nome a={75.5} b={78.8} nome="John Warren" papel="cirurgião, tirou o tumor do pescoço" />
    <Frase a={79.2} b={82.8} partes={[["1ª demonstração pública"], ["com éter", AM]]} y={870} />
    <Frase a={83.4} b={87.2} partes={[["Hoje, o remédio vai"], ["na veia", N]]} y={870} />

    {/* viagem */}
    <Frase a={88.2} b={91.4} partes={[["Propofol", N]]} sub="parece leite" tam={170} y={740} />
    <Frase a={91.8} b={95.7} partes={[["Gotinhas de"], ["óleo de soja", AM]]} y={870} />
    <UmMl />
    <Trilha />
    <Litros />
    <Frase a={118.0} b={120.9} partes={[["Menos de"], ["1 minuto", N]]} tam={130} y={800} />
    <Contagem />
    <Inscreva />
    <Frase a={131.3} b={133.2} partes={[["A parte que"], ["desliga", N]]} tam={110} y={840} />

    {/* freio */}
    <Frase a={133.7} b={136.3} partes={[["Neurônios conversam por"], ["sinal elétrico", N]]} y={870} />
    <Frase a={137.6} b={141.3} partes={[["O freio natural:"], ["GABA", AM]]} tam={110} y={840} />
    <Gaba1 />
    <Frase a={150.4} b={152.1} partes={[["O neurônio"], ["se acalma", N]]} y={870} />
    <Gaba2 />
    <Frase a={164.7} b={168.4} partes={[["E a sua"], ["consciência?", N]]} tam={120} y={830} />
    <Frase a={168.9} b={170.9} partes={[["O seu cérebro é"], ["São Paulo", AM]]} y={870} />
    <Frase a={171.1} b={173.7} partes={[["Cada bairro"], ["fala com o outro", N]]} y={870} />
    <SaoPaulo />
    <Frase a={178.6} b={180.8} partes={[["A ligação"], ["não completa", "#ff6b5e"]]} y={870} lado="c" />
    <Frase a={181.2} b={182.9} partes={[["O som"], ["entra", N]]} y={870} />
    <Frase a={183.1} b={185.8} partes={[["Mas ninguém"], ["junta as peças", AM]]} y={870} />
    <Eeg />
    <Gaba3 />
    <Frase a={196.2} b={200.7} partes={[["Como a consciência some:"], ["ainda não se sabe", AM]]} tam={76} y={890} />

    {/* respiração e jejum */}
    <Etq a={203.2} b={208.2} x={1330} y={640} px={925} py={745} txt="Tronco cerebral" sub="cuida da respiração" cor={AM} />
    <Frase a={210.7} b={212.6} partes={[["A respiração"], ["pode parar", AM]]} y={870} />
    <Frase a={212.9} b={214.5} partes={[["Calma, isso é"], ["esperado", N]]} y={870} />
    <Frase a={216.4} b={219.6} partes={[["A equipe"], ["respira por você", N]]} y={870} />
    <Frase a={220.6} b={223.8} partes={[["Só com"], ["monitor e gente treinada", N]]} y={870} />
    <Frase a={224.1} b={226.0} partes={[["Fora dali, o risco é"], ["muito alto", "#ff6b5e"]]} y={870} />
    <Frase a={226.3} b={227.7} partes={[["E o"], ["jejum?", AM]]} tam={150} y={780} />
    <Frase a={228.4} b={231.5} partes={[["Tossir e engolir"], ["protegem o pulmão", N]]} y={870} />
    <Frase a={231.9} b={233.9} partes={[["Na anestesia,"], ["essa defesa some", AM]]} y={870} />
    <Frase a={234.4} b={238.2} partes={[["A comida pode"], ["subir e cair no pulmão", "#ff6b5e"]]} y={870} />
    <Comeu />

    {/* acordar no meio */}
    <Quatro a={245.5} b={247.8} volta />
    <Frase a={249.4} b={251.2} partes={[["Perceber algo"], ["no meio da cirurgia", AM]]} y={870} />
    <Nap5 />
    <Frase a={273.2} b={275.4} partes={[["É raro."], ["E a equipe vigia", N]]} y={870} />
    <Monitor />
    <Frase a={279.0} b={282.5} partes={[["Já aconteceu com você?"], ["Conta antes", N]]} y={870} />

    {/* a volta */}
    <Frase a={282.95} b={284.6} partes={[["O que te faz"], ["acordar?", N]]} tam={120} y={830} />
    <DezMin />
    <Frase a={288.0} b={291.2} partes={[["Cirurgia longa:"], ["pinga sem parar", N]]} tam={70} y={870} lado="d" />
    <Frase a={291.4} b={292.9} partes={[["ou troca por"], ["um gás", N]]} y={870} lado="d" />
    <Frase a={293.3} b={295.5} partes={[["Acabou?"], ["Fecha a torneira", AM]]} y={870} lado="d" />
    <Frase a={297.8} b={301.0} partes={[["Você acorda"], ["com remédio no corpo", AM]]} y={870} />
    <Frase a={301.5} b={304.8} partes={[["Saiu do cérebro, foi para"], ["músculo e gordura", N]]} tam={76} y={870} />
    <Frase a={305.0} b={307.0} partes={[["O fígado"], ["limpa o resto depois", N]]} y={870} />
    <Metade />
    <Escada />
    <Dirigir />
    <Lista />

    {/* fecho */}
    <Frase a={358.6} b={361.6} partes={[["“Você vai dormir”"]]} tam={110} y={840} />
    <Frase a={361.9} b={363.2} partes={[["Não é sono", N]]} tam={150} y={790} />
    <Frase a={363.5} b={366.8} partes={[["É a conversa que"], ["para e depois volta", N]]} y={870} />
    <Final fim={FIM} />
  </AbsoluteFill>
);
