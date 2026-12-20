// Peças visuais copiadas do Grito do Ipiranga (investigação visual + dossiê pontilhado).
import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { JORNAL } from "../fonts";
import { cl, ease, P, MAQUINA } from "../etDossie/Video";
export const VERM = "#c8281e";
export const TINTA = "#1d1a16";
export const CREME = "#efe3c8";
export const PAINEL = "#1b1e21";
export const CINZA = "#98a1a9";
export const CLARO = "#e8eaec";
export const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
export const FOTO_OK = "saturate(1.02) contrast(1.04)";

// =====================================================================
// PEÇAS COMUNS
// =====================================================================
export const Credito: React.FC<{ texto: string; claro?: boolean }> = ({
  texto,
  claro,
}) => (
  <div
    style={{
      position: "absolute",
      left: 28,
      bottom: 18,
      fontFamily: SANS,
      fontSize: 17,
      color: claro ? "rgba(232,234,236,0.6)" : "rgba(29,26,22,0.6)",
      letterSpacing: 0.5,
    }}
  >
    {texto}
  </div>
);

// grão leve que nunca encobre as fotos
export const GraoLeve: React.FC<{ forca?: number }> = ({ forca = 0.05 }) => {
  const f = useCurrentFrame();
  const sx = Math.floor(random(`g${Math.floor(f / 2)}`) * 200);
  const sy = Math.floor(random(`h${Math.floor(f / 2)}`) * 200);
  return (
    <AbsoluteFill
      style={{
        opacity: forca,
        backgroundImage:
          "radial-gradient(rgba(0,0,0,0.9) 0.6px, transparent 1.1px), radial-gradient(rgba(255,255,255,0.8) 0.6px, transparent 1.1px)",
        backgroundSize: "5px 5px, 7px 7px",
        backgroundPosition: `${sx}px ${sy}px, ${sy}px ${sx}px`,
        pointerEvents: "none",
      }}
    />
  );
};

// =====================================================================
// ESTILO 1: INVESTIGAÇÃO VISUAL
// =====================================================================
export const Painel: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at 50% 40%, #23272b 0%, ${PAINEL} 60%, #121416 100%)`,
    }}
  />
);

export const Rotulo: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  cor?: string;
  tam?: number;
}> = ({ texto, t, x, y, cor = CINZA, tam = 22 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: SANS,
        fontSize: tam,
        letterSpacing: 3,
        color: cor,
        opacity: P(t, 0, 8),
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );

export const Chamada: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  w?: number;
  cor?: string;
  centro?: boolean;
}> = ({ texto, t, x, y, tam = 56, w = 1600, cor = CLARO, centro }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: centro ? 0 : x,
        right: centro ? 0 : undefined,
        width: centro ? undefined : w,
        top: y,
        textAlign: centro ? "center" : "left",
        fontFamily: SANS,
        fontWeight: 700,
        fontSize: tam,
        lineHeight: 1.15,
        color: cor,
        whiteSpace: "pre-line",
        opacity: P(t, 0, 10),
        transform: `translateY(${(1 - P(t, 0, 12)) * 14}px)`,
      }}
    >
      {texto}
    </div>
  );

// quadro de evidência (foto nítida com moldura fina)
export const Evidencia: React.FC<{
  src: string;
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom?: [number, number];
  foco?: [number, number];
  dur?: number;
  rotulo?: string;
}> = ({
  src,
  t,
  x,
  y,
  w,
  h,
  zoom = [1, 1.06],
  foco = [50, 50],
  dur = 300,
  rotulo,
}) => {
  if (t < 0) return null;
  const z = interpolate(t, [0, dur], zoom, cl);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          overflow: "hidden",
          opacity: P(t, 0, 10),
          outline: "1px solid rgba(232,234,236,0.25)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.5)",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${foco[0]}% ${foco[1]}%`,
            transform: `scale(${z})`,
            transformOrigin: `${foco[0]}% ${foco[1]}%`,
            filter: FOTO_OK,
          }}
        />
      </div>
      {rotulo ? <Rotulo texto={rotulo} t={t} x={x} y={y - 34} /> : null}
    </>
  );
};

// marca vermelha desenhada (elipse)
export const Circulo: React.FC<{
  t: number;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}> = ({ t, cx, cy, rx, ry }) => {
  const p = interpolate(t, [0, 18], [0, 1], { ...cl, easing: ease });
  if (t < 0) return null;
  const per = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2);
  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={VERM}
        strokeWidth={6}
        strokeDasharray={per}
        strokeDashoffset={per * (1 - p)}
        transform={`rotate(-8 ${cx} ${cy})`}
      />
    </svg>
  );
};

// etiqueta vermelha com fio (leitura presa a um ponto)
export const Leitura: React.FC<{
  t: number;
  x: number;
  y: number;
  texto: string;
  acima?: boolean;
}> = ({ t, x, y, texto, acima = true }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, ${acima ? "-100%" : "0"})`,
        display: "flex",
        flexDirection: acima ? "column" : "column-reverse",
        alignItems: "center",
        opacity: P(t, 0, 8),
      }}
    >
      <div
        style={{
          background: VERM,
          color: "#fff",
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: 2,
          padding: "8px 16px",
          whiteSpace: "nowrap",
        }}
      >
        {texto}
      </div>
      <div style={{ width: 3, height: 40 * P(t, 4, 12), background: VERM }} />
    </div>
  );

// coluna de fonte com citação e grifo vermelho
export const Fonte: React.FC<{
  t: number;
  x: number;
  y: number;
  w?: number;
  nome: string;
  frase: string;
  grifo?: number;
  destaque?: boolean;
}> = ({ t, x, y, w = 680, nome, frase, grifo = -1, destaque }) => {
  if (t < 0) return null;
  const g = grifo >= 0 ? interpolate(t - grifo, [0, 16], [0, 100], cl) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        borderLeft: `5px solid ${destaque ? VERM : "#5c646b"}`,
        paddingLeft: 24,
        opacity: P(t, 0, 10),
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 21,
          letterSpacing: 2.5,
          color: CINZA,
        }}
      >
        {nome}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 36,
          lineHeight: 1.3,
          color: CLARO,
          marginTop: 8,
        }}
      >
        <span
          style={{
            backgroundImage: `linear-gradient(rgba(200,40,30,0.65), rgba(200,40,30,0.65))`,
            backgroundSize: `${g}% 100%`,
            backgroundRepeat: "no-repeat",
          }}
        >
          {frase}
        </span>
      </div>
    </div>
  );
};

export const FimInv: React.FC<{ credito?: string }> = ({ credito }) => (
  <>
    <GraoLeve forca={0.05} />
    {credito ? <Credito texto={credito} claro /> : null}
  </>
);

// =====================================================================
// ESTILO 2: DOSSIÊ PONTILHADO
// =====================================================================
export const Pontos: React.FC<{
  cor?: string;
  passo?: number;
  ang?: number;
  r?: number;
  mascara?: string;
  op?: number;
}> = ({
  cor = "rgba(200,40,30,0.55)",
  passo = 22,
  ang = 15,
  r = 5,
  mascara = "radial-gradient(ellipse at center, transparent 48%, black 96%)",
  op = 1,
}) => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      opacity: op,
      maskImage: mascara,
      WebkitMaskImage: mascara,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: -400,
        backgroundImage: `radial-gradient(circle, ${cor} ${r}px, transparent ${r + 0.7}px)`,
        backgroundSize: `${passo}px ${passo}px`,
        transform: `rotate(${ang}deg)`,
      }}
    />
  </AbsoluteFill>
);

export const Papel: React.FC<{ pontos?: boolean }> = ({ pontos = true }) => (
  <>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 40% 35%, #f5ebd3 0%, ${CREME} 55%, #e2d2ae 100%)`,
      }}
    />
    {pontos ? <Pontos /> : null}
  </>
);

export const PapelPorCima: React.FC = () => (
  <>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(80,50,20,0.3) 100%), linear-gradient(90deg, rgba(0,0,0,0) 49.7%, rgba(80,50,20,0.1) 50%, rgba(0,0,0,0) 50.3%)",
        mixBlendMode: "multiply",
        pointerEvents: "none",
      }}
    />
    <GraoLeve forca={0.07} />
  </>
);

// manchete pesada com sombra vermelha desalinhada, entrando com corte
export const Manchete: React.FC<{
  texto: string;
  t: number;
  x?: number;
  y: number;
  tam?: number;
  centro?: boolean;
  cor?: string;
  sombra?: string;
}> = ({
  texto,
  t,
  x = 90,
  y,
  tam = 110,
  centro,
  cor = TINTA,
  sombra = VERM,
}) => {
  if (t < 0) return null;
  const p = P(t, 0, 16);
  const base: React.CSSProperties = {
    fontFamily: JORNAL,
    fontWeight: 900,
    fontSize: tam,
    lineHeight: 0.98,
    whiteSpace: "pre",
    textAlign: centro ? "center" : "left",
  };
  return (
    <div
      style={{
        position: "absolute",
        left: centro ? 0 : x,
        right: centro ? 0 : undefined,
        top: y,
      }}
    >
      <div
        style={{
          ...base,
          position: "absolute",
          left: 7,
          right: centro ? -7 : undefined,
          top: 6,
          color: sombra,
          opacity: 0.85 * p,
        }}
      >
        {texto}
      </div>
      <div
        style={{
          ...base,
          position: "relative",
          color: cor,
          clipPath: `inset(0 ${100 - p * 100}% 0 0)`,
        }}
      >
        {texto}
      </div>
    </div>
  );
};

export const Ficha: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
}> = ({ texto, t, x, y, tam = 28 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: tam,
        color: TINTA,
        letterSpacing: 2,
        opacity: P(t, 0, 8),
        whiteSpace: "nowrap",
      }}
    >
      {texto}
    </div>
  );

// legenda tipo "telop": caixa clara, borda preta, palavra-chave em amarelo
export const Telop: React.FC<{
  t: number;
  x: number;
  y: number;
  antes: string;
  chave?: string;
  depois?: string;
  tam?: number;
}> = ({ t, x, y, antes, chave, depois, tam = 42 }) =>
  t < 0 ? null : (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: MAQUINA,
        fontWeight: 700,
        fontSize: tam,
        color: TINTA,
        background: "#fff6df",
        border: `4px solid ${TINTA}`,
        boxShadow: `6px 6px 0 ${TINTA}`,
        padding: "12px 24px",
        opacity: P(t, 0, 6),
        transform: `translateX(${(1 - P(t, 0, 10)) * -40}px)`,
        whiteSpace: "nowrap",
      }}
    >
      {antes}
      {chave ? (
        <span style={{ background: "#f2c230", padding: "0 8px" }}>{chave}</span>
      ) : null}
      {depois}
    </div>
  );

// carimbo que bate (cresce, trava e treme o papel)
export const CarimboP: React.FC<{
  texto: string;
  t: number;
  x: number;
  y: number;
  tam?: number;
  rot?: number;
}> = ({ texto, t, x, y, tam = 90, rot = -8 }) => {
  if (t < 0) return null;
  const bate = interpolate(t, [0, 7], [2.1, 1], { ...cl, easing: ease });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${bate})`,
        border: `10px double ${VERM}`,
        borderRadius: 16,
        padding: "10px 36px",
        fontFamily: JORNAL,
        fontWeight: 900,
        fontSize: tam,
        color: VERM,
        opacity: 0.92 * P(t, 0, 3),
        letterSpacing: 3,
        whiteSpace: "nowrap",
        mixBlendMode: "multiply",
      }}
    >
      {texto}
    </div>
  );
};

// tremida do papel quando um carimbo bate
export const tremor = (t: number, batidas: number[]) => {
  for (const b of batidas) {
    const d = t - b;
    if (d >= 7 && d < 15) return Math.sin(d * 3.1) * 6 * (1 - (d - 7) / 8);
  }
  return 0;
};

// foto impressa: nítida, colorida, com moldura preta e sombra chapada
export const Impressa: React.FC<{
  src: string;
  t: number;
  x: number;
  y: number;
  w: number;
  h: number;
  rot?: number;
  zoom?: [number, number];
  foco?: [number, number];
  dur?: number;
}> = ({
  src,
  t,
  x,
  y,
  w,
  h,
  rot = 2,
  zoom = [1, 1.06],
  foco = [50, 50],
  dur = 300,
}) => {
  if (t < 0) return null;
  const z = interpolate(t, [0, dur], zoom, cl);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `rotate(${rot}deg) translateY(${(1 - P(t, 0, 14)) * 70}px)`,
        opacity: P(t, 0, 8),
        background: "#fff8e8",
        padding: 12,
        boxSizing: "border-box",
        border: `4px solid ${TINTA}`,
        boxShadow: `8px 10px 0 ${TINTA}`,
      }}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${foco[0]}% ${foco[1]}%`,
            transform: `scale(${z})`,
            transformOrigin: `${foco[0]}% ${foco[1]}%`,
            filter: FOTO_OK,
          }}
        />
      </div>
    </div>
  );
};

export const FimPap: React.FC<{ credito?: string }> = ({ credito }) => (
  <>
    <PapelPorCima />
    {credito ? <Credito texto={credito} /> : null}
  </>
);
export const Lupa: React.FC<{
  src: string;
  x0: number;
  y0: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  r: number;
  m?: number;
}> = ({ src, x0, y0, w, h, cx, cy, r, m = 2.5 }) => (
  <div
    style={{
      position: "absolute",
      left: cx - r,
      top: cy - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      overflow: "hidden",
      boxShadow: `8px 10px 0 ${TINTA}`,
      border: `8px solid ${TINTA}`,
      boxSizing: "border-box",
    }}
  >
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute",
        left: r - (cx - x0) * m,
        top: r - (cy - y0) * m,
        width: w * m,
        height: h * m,
        filter: FOTO_OK,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: "50%",
        background:
          "radial-gradient(circle at 34% 28%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 30%)",
      }}
    />
  </div>
);
