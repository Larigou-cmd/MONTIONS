import {
  VideoCaixaNota,
  CapaCaixaNota,
  DURACAO_CAIXA,
} from "./caixaNota/Video";
import { BuscaOverlay, DURACAO_BUSCA_OVERLAY } from "./buscaOverlay/Overlay";
import { PrecosSupermercado, DURACAO_PRECOS } from "./buscaOverlay/Precos";
import {
  VideoBombaGasolina,
  CapaBombaGasolina,
  DURACAO_BOMBA,
} from "./bombaGasolina/Video";
import {
  VideoNiveisSono,
  CapaNiveisSono,
  DURACAO_SONO,
} from "./niveisSono/Video";
import {
  VideoDorCabecaHud,
  CapaDorCabecaHud,
  DURATION_DOR_CABECA_HUD,
} from "./dorCabecaHud/Video";
import {
  VideoLaxanteHud,
  CapaLaxanteHud,
  DURATION_LAXANTE,
} from "./laxanteHud/Video";
import {
  VideoHidroSolHud,
  CapaHidroSolHud,
  DURATION_HIDRO_SOL,
} from "./hidroSolHud/Video";
import {
  VideoCarroCalorHud,
  CapaCarroCalorHud,
  DURATION_CARRO_CALOR,
} from "./carroCalorHud/Video";
import {
  VideoLosartanaAineHud,
  CapaLosartanaAineHud,
  DURATION_LOSARTANA_AINE_HUD,
} from "./losartanaAineHud/Video";
import {
  VideoBrasilAntes1500,
  CapaBrasilAntes1500,
  DURACAO_BRASIL1500,
} from "./brasilAntes1500/Video";
import {
  VideoBrasilAntes1500B,
  CapaBrasilAntes1500B,
  DURACAO_BRASIL1500B,
} from "./brasilAntes1500B/Video";
import {
  VideoGritoIpiranga,
  CapaGritoIpiranga,
  DURACAO_GRITO,
} from "./gritoIpiranga/Video";
import {
  AmostraMesaDeLuz,
  AmostraInvestigacao,
  AmostraPontilhado,
} from "./gritoIpiranga/Amostras";
import {
  VideoRevoltaVacina,
  CapaRevoltaVacina,
  DURACAO_VACINA,
} from "./revoltaVacina/Video";
import { CapaMeiaVida } from "./papelMeiaVida/Capa";
import {
  VideoMeiaVidaCompleto,
  DURATION_MEIAVIDA_COMPLETO,
} from "./papelMeiaVida/Completo";
import {
  VideoPapelMeiaVida,
  DURATION_PAPEL_MEIAVIDA,
} from "./papelMeiaVida/Video";
import { CapaTalidomida } from "./talidomida/Capa";
import { VideoTalidomida, DURATION_TALIDOMIDA } from "./talidomida/Video";
import { CapaDissulfiramPixel } from "./dissulfiramPixel/Capa";
import {
  VideoDissulfiramPixel,
  DURATION_DISSULFIRAM_PIXEL,
} from "./dissulfiramPixel/Video";
import {
  VideoAcatisia,
  VideoAcatisiaVids,
  VideoAcatisiaEleven,
  DURATION_ACATISIA,
} from "./acatisiaFlow/Video";
import { CapaAcatisia } from "./acatisiaFlow/Capa";
import {
  VideoMetforminaB12,
  CapaMetforminaB12,
  DURATION_METFORMINA_B12,
} from "./metforminaB12/Video";
import {
  VideoElixirCorpo,
  CapaElixirCorpo,
  DURATION_ELIXIR_CORPO,
} from "./elixirCorpo/Video";
import { VideoCriancaB4, DURATION_CRIANCA_B4 } from "./criancaB4/Video";
import {
  VideoCodeinaPrevia,
  VideoCodeina,
  CapaCodeina,
  DURATION_CODEINA_PREVIA,
} from "./codeinaMolecula/Video";
import {
  CodeinaEstilo,
  DURATION_CODEINA_ESTILO,
} from "./codeinaMolecula/Estilo";
import {
  VideoCanetaVoltou,
  DURATION_CANETA_VOLTOU,
  CapaCanetaVoltou,
} from "./canetaVoltou/Video";
import { Modelo10Demo, DURATION_MODELO10_DEMO } from "./modelo10/Demo";
import { VideoMedula, DURATION_MEDULA, CapaMedula } from "./medulaFlow/Video";
import { VideoPedagio, DURATION_PEDAGIO } from "./pedagio/Video";
import { VideoPalmeiras, DURATION_PALMEIRAS } from "./palmeiras/Video";
import {
  VideoPalmeirasToluca,
  CapaPalmeirasToluca,
  DURACAO_PALMEIRAS_TOLUCA,
} from "./palmeirasToluca/Video";
import {
  VideoOndansetronaPrevia,
  DURATION_ONDANSETRONA_PREVIA,
  VideoOndansetrona,
  DURATION_ONDANSETRONA,
  CapaOndansetrona,
} from "./ondansetronaFlow/Video";
import {
  TesteFarmaciaPeeps,
  DURATION_PEEPS,
} from "./toonflow/TesteFarmaciaPeeps";
import {
  TesteFarmaciaRough,
  DURATION_TOON_ROUGH,
} from "./toonflow/TesteFarmaciaRough";
import {
  TesteFarmaciaToon,
  DURATION_TOON_TESTE,
} from "./toonflow/TesteFarmacia";
import {
  EstiloEtiquetasDemo,
  DURATION_ETIQUETAS_DEMO,
} from "./estiloEtiquetas/Demo";
import {
  VideoInsulinaAplicacao,
  CapaInsulinaAplicacao,
  DURATION_INSULINA as DURATION_INS_APLIC,
} from "./insulinaAplicacao/Video";
import React from "react";
import {
  VideoLei8080 as VideoLei8080Verde,
  DURATION as DURATION_LEI8080V,
} from "./lei8080Verde/Video";
import { CapaLei8080Ep2Verde } from "./lei8080Verde/CapaEp2";
import { CapaLei8080Ep3Verde } from "./lei8080Verde/CapaEp3";
import { CapaLei8080Ep4Verde } from "./lei8080Verde/CapaEp4";
import { CapaLei8080Ep5Verde } from "./lei8080Verde/CapaEp5";
import { CapaLei8080Ep6Verde } from "./lei8080Verde/CapaEp6";
import {
  VideoLei8080Ep5,
  DURATION as DURATION_LEI8080E5,
} from "./lei8080Ep5/Video";
import {
  VideoLei8080Ep6,
  DURATION as DURATION_LEI8080E6,
} from "./lei8080Ep6/Video";
import {
  VideoLei8080Ep2,
  DURATION as DURATION_LEI8080E2,
} from "./lei8080Ep2/Video";
import {
  VideoLei8080Ep3,
  DURATION as DURATION_LEI8080E3,
} from "./lei8080Ep3/Video";
import {
  VideoLei8080Ep4,
  DURATION as DURATION_LEI8080E4,
} from "./lei8080Ep4/Video";
import { CapaLei8080Ep1Verde } from "./lei8080Verde/Capa";
import {
  VideoRosuvastatina,
  CapaRosuvastatina,
  DURATION_ROSUVA,
} from "./rosuvastatina/Video";
import {
  VideoGravidezPixel,
  DURATION_GRAVIDEZ_PIXEL,
} from "./gravidezPixel/Video";
import { Composition } from "remotion";
import { DURATION, FPS } from "./config";
import { Video } from "./Video";
import { VideoIBP } from "./ibp/Video";
import { DURATION as DURATION_IBP } from "./ibp/config";
import { VideoAAS } from "./aas/Video";
import { VideoSema } from "./sema/Video";
import { DURATION as DURATION_SEMA } from "./sema/config";
import { VideoSema2, DURATION as DURATION_SEMA2 } from "./sema2/Video";
import { VideoSemaIBP, DURATION as DURATION_SEMA_IBP } from "./semaIbp/Video";
import { VideoDipirona } from "./dipirona/Video";
import { DURATION as DURATION_DIP } from "./dipirona/config";
import { DURATION as DURATION_AAS } from "./aas/config";
import { VideoAmoxi, DURATION as DURATION_AMOXI } from "./amoxi/Video";
import { VideoForxiga, DURATION as DURATION_FORXIGA } from "./forxiga/Video";
import { VideoSinva, DURATION as DURATION_SINVA } from "./sinva/Video";
import {
  VideoSinvaNoite,
  DURATION as DURATION_SINVA_NOITE,
} from "./sinvaNoite/Video";
import { VideoTosse, DURATION as DURATION_TOSSE } from "./tosse/Video";
import { VideoTosse2, DURATION as DURATION_TOSSE2 } from "./tosse2/Video";
import { CapaTosse2 } from "./tosse2/Capa";
import { VideoJejum, DURATION as DURATION_JEJUM } from "./jejum/Video";
import { CapaJejum } from "./jejum/Capa";
import {
  PinJejum,
  PinTosse,
  PinSinvaNoite,
  PinSinvaDor,
  PinAmoxi,
} from "./pins/Pins";
import {
  VideoMetformina,
  DURATION as DURATION_METFORMINA,
} from "./metformina/Video";
import { CapaMetformina } from "./metformina/Capa";
import {
  VideoNoticiaBotox,
  DURATION as DURATION_NOTICIA_BOTOX,
} from "./noticiaBotox/Video";
import { CapaNoticiaBotox } from "./noticiaBotox/Capa";
import {
  NoticiaBotoxExplicadora,
  CapaNoticiaBotoxExplicadora,
} from "./noticiaBotox/Explicadora";

import {
  VideoMetforminaMec,
  CapaMetforminaMec,
  DURATION as DURATION_METFORMINA_MEC,
} from "./metforminaMec/Video";

import {
  VideoLosartana,
  CapaLosartana,
  DURATION as DURATION_LOSARTANA,
} from "./losartana/Video";

import {
  VideoAmoxiPreparo,
  CapaAmoxiPreparo,
  DURATION as DURATION_AMOXI_PREPARO,
} from "./amoxiPreparo/Video";

import {
  VideoInsulina,
  CapaInsulina,
  DURATION as DURATION_INSULINA,
} from "./insulina/Video";

import {
  VideoSarampo,
  CapaSarampo,
  DURATION as DURATION_SARAMPO,
} from "./sarampo/Video";

import { VideoSarampoVox, CapaSarampoVox } from "./sarampo/Vox";

import { VideoPilula, DURATION as DURATION_PILULA } from "./pilula/Video";
import { CapaPilula } from "./pilula/Capa";
import { OrigemCaptopril, DURATION_CAPTOPRIL } from "./origens/Captopril";
import { CapaCaptopril } from "./origens/CapaCaptopril";
import { OrigemAspirina, DURATION_ASPIRINA } from "./origens/Aspirina";
import { CapaAspirina } from "./origens/CapaAspirina";
import {
  VideoPrednisona,
  CapaPrednisona,
  DURATION_PREDNISONA,
} from "./prednisona/Video";
import { CapaPenicilina } from "./origens/CapaPenicilina";
import { VideoVencido, DURATION_VENCIDO } from "./vencido/Video";
import { CapaVencido } from "./vencido/Capa";
import { VideoGlobulo, DURATION_GLOBULO } from "./globulo/Video";
import { CapaGlobulo } from "./globulo/Capa";
import { VideoFumaca, DURATION_FUMACA } from "./fumaca/Video";
import { CapaFumaca } from "./fumaca/Capa";
import { VideoAlcool, DURATION_ALCOOL } from "./alcool/Video";
import { CapaAlcool } from "./alcool/Capa";
import { VideoNasal, DURATION_NASAL } from "./nasal/Video";
import { VideoAntibiotico, DURATION_ANTIBIOTICO } from "./antibiotico/Video";
import { CapaNasal } from "./nasal/Capa";
import { CapaAntibiotico } from "./antibiotico/Capa";
import { VideoFebre, CapaFebre, DURATION_FEBRE } from "./febre/Video";
import { VideoPartir, CapaPartir, DURATION_PARTIR } from "./partir/Video";
import { VideoXixi, CapaXixi, DURATION_XIXI } from "./xixi/Video";
import {
  VideoVitaminaC,
  CapaVitaminaC,
  DURATION_VITAMINAC,
} from "./vitaminac/Video";
import {
  VideoOmeprazol,
  CapaOmeprazol,
  DURATION_OMEPRAZOL,
} from "./omeprazol/Video";
import {
  VideoAnticoncepcional,
  CapaAnticoncepcional,
  DURATION_ANTICONCEPCIONAL,
} from "./anticoncepcional/Video";
import {
  VideoAnlodipinoNovo,
  CapaAnlodipinoNovo,
  DURATION_ANLODIPINO_NOVO,
} from "./anlodipinoNovo/Video";
import {
  VideoTirzepAlimentos,
  CapaTirzepAlimentos,
  DURATION_TIRZEP,
} from "./tirzepAlimentos/Video";
import {
  VideoPenicilinaVids,
  CapaPenicilinaVids,
  DURATION_PENICILINA_VIDS,
} from "./penicilinaVids/Video";
import {
  VideoPressaoParar,
  CapaPressaoParar,
  DURATION_PRESSAO,
} from "./pressaoParar/Video";
import { VideoFps, CapaFps, DURATION_FPS } from "./fps/Video";
import { VideoRessaca, CapaRessaca, DURATION_RESSACA } from "./ressaca/Video";
import {
  VideoDengueElNino,
  CapaDengueElNino,
  DURATION_DENGUE_ELNINO,
} from "./dengueElNino/Video";
import {
  VideoAdrenalina,
  CapaAdrenalina,
  DURATION_ADRENALINA,
} from "./adrenalina/Video";
import {
  VideoIbuprofeno,
  DURATION_IBUPROFENO,
  CapaIbuprofeno,
} from "./ibuprofeno/Video";
import { VideoColirio, DURATION_COLIRIO, CapaColirio } from "./colirio/Video";
import {
  VideoInsulinaFlow,
  CapaInsulinaFlow,
  DURATION_INSULINA_FLOW,
} from "./insulinaFlow/Video";
import {
  VideoMetforminaOrigem,
  CapaMetforminaOrigem,
  DURATION_METFORMINA_ORIGEM,
} from "./metforminaOrigem/Video";
import {
  VideoVarfarinaOrigem,
  CapaVarfarinaOrigem,
  DURATION_VARFARINA_ORIGEM,
} from "./varfarinaOrigem/Video";
import { VideoCafeina, CapaCafeina, DURATION_CAFEINA } from "./cafeina/Video";
import {
  VideoCafeinaFlow,
  CapaCafeinaFlow,
  DURATION_CAFEINA_FLOW,
} from "./cafeinaFlow/Video";
import {
  VideoSonoAlmocoFlow,
  CapaSonoAlmocoFlow,
  DURATION_SONO_ALMOCO_FLOW,
} from "./sonoAlmocoFlow/Video";
import {
  VideoCanetaProteinaFlow,
  CapaCanetaProteinaFlow,
  DURATION_CANETA_PROTEINA_FLOW,
} from "./canetaProteinaFlow/Video";
import {
  VideoNovembroAzul,
  CapaNovembroAzul,
  DURATION_NOVEMBRO_AZUL,
} from "./novembroAzul/Video";
import {
  VideoVacinaFlow,
  CapaVacinaFlow,
  DURATION_VACINA_FLOW,
} from "./vacinaFlow/Video";
import {
  VideoLevotiroxina,
  CapaLevotiroxina,
  DURATION_LEVO,
} from "./levotiroxina/Video";
import {
  VideoAlopurinol,
  CapaAlopurinol,
  DURATION_ALOP,
} from "./alopurinol/Video";
import {
  VideoRemAlcool,
  CapaRemAlcool,
  DURATION_REMALCOOL,
} from "./remalcool/Video";
import { VideoAntialergico, DURATION_ANTIALERGICO } from "./antialergico/Video";
import { CapaAntialergico } from "./antialergico/Capa";
import { VideoAnlodipino, DURATION_ANLODIPINO } from "./anlodipino/Video";
import { CapaAnlodipino } from "./anlodipino/Capa";
import { VideoInteracoes, DURATION_INTERACOES } from "./interacoes/Video";
import { CapaInteracoes } from "./interacoes/Capa";
import { FarmaEstilo } from "./farmaexe/Estilo";
import { FarmaComercial, DURATION_FARMA } from "./farmaexe/Comercial";
import { CapaFarma } from "./farmaexe/Capa";
import { FarmaCarrossel } from "./farmaexe/Carrossel";
import {
  CarrosselGlobulo,
  CarrosselFumaca,
  CarrosselVencido,
  CarrosselGenericos,
  CarrosselAlcool,
  ALCOOL,
  CarrosselNasal,
  NASAL,
  CarrosselAntialergico,
  ANTIALERGICO,
  CarrosselAnlodipino,
  ANLODIPINO,
  GLOBULO,
  FUMACA,
  VENCIDO,
  GENERICOS,
} from "./carrosseis/Carrosseis";
import { VideoCaibra, DURATION_CAIBRA } from "./caibra/Video";
import { VideoCaibraOpenArt } from "./caibra/VideoOpenArt";
import { CapaCaibra } from "./caibra/Capa";
import { VideoGlicose, DURATION_GLICOSE } from "./glicose/Video";
import { CapaGlicose } from "./glicose/Capa";
import { VideoRim, DURATION_RIM } from "./rim/Video";
import { CapaRim } from "./rim/Capa";
import { VideoLei8080, DURATION as DURATION_LEI8080 } from "./lei8080/Video";
import { CapaLei8080Ep1 } from "./lei8080/Capa";

import {
  VideoAntidotos,
  CapaAntidotos,
  DURATION as DURATION_ANTIDOTOS,
} from "./antidotos/Video";

import {
  VideoFalciforme,
  CapaFalciforme,
  DURATION as DURATION_FALCIFORME,
} from "./falciforme/Video";

import {
  VideoSemaComprimido,
  CapaSemaComprimido,
  DURATION as DURATION_SEMA_COMPRIMIDO,
} from "./semaComprimido/Video";

import {
  SemaM1,
  SemaM2,
  SemaM3,
  SemaM4,
  SemaM6,
  SemaM8,
  DURATION as DURATION_SEMA_MODELOS,
} from "./semaModelos/Modelos";

import { VideoSemaFichas } from "./semaModelos/Fichas";

import { VideoSemaFichasEscuro } from "./semaModelos/FichasEscuro";

import { VideoSemaPainel3D, CapaSemaPainel3D } from "./semaModelos/Painel3D";

import {
  VideoMounjaroLotes,
  CapaMounjaroLotes,
  DURATION as DUR_MOUNJARO_LOTES,
} from "./mounjaroLotes/Video";
import {
  VideoTirzepatidaParaguai,
  CapaTirzepatidaParaguai,
  DURATION as DUR_TIRZ_PY,
} from "./tirzepatidaParaguai/Video";
import {
  VideoCaminhoRemedio,
  DURATION as DUR_CAMINHO,
} from "./caminhoRemedio/Video";
import { AvatarHistorico } from "./hqTeste/Avatar";
import {
  VideoVampiro007,
  DURATION as DUR_VAMPIRO007,
} from "./vampiro007/Video";
import { VideoDossie007, DURATION as DUR_DOSSIE007 } from "./dossie007/Video";
import {
  VideoCanudos,
  CapaCanudos,
  DURACAO_CANUDOS,
} from "./canudosDossie/Video";
import {
  VideoEtDossie,
  CapaEtDossie,
  DURACAO_ET_DOSSIE,
} from "./etDossie/Video";
import {
  VideoDossie007Completo,
  DURATION_COMPLETO as DUR_DOSSIE_COMPLETO,
  CapaDossie007,
} from "./dossie007/Completo";
import { VoxNvidiaTeste, DURACAO_VOX } from "./voxNvidia/Teste";
import { VideoVoxNvidia, DURACAO_VOX_COMPLETO } from "./voxNvidia/Completo";
import { VideoNeymarTigrinha, DURACAO_NEYMAR } from "./voxNeymar/Video";
import { VideoDolarAtaque, DURACAO_DOLAR } from "./voxDolar/Video";
import {
  VideoNvidiaVolta,
  CapaNvidiaVolta,
  DURACAO_NVIDIA_VOLTA,
} from "./voxNvidiaVolta/Video";
import {
  VideoWhatsappSom,
  CapaWhatsappSom,
  DURACAO_WHATSAPP_SOM,
} from "./voxWhatsappSom/Video";
import {
  VideoTrabuco,
  CapaTrabuco,
  DURACAO_TRABUCO,
} from "./trabucoFazenda/Video";
import { VideoGarra, CapaGarra, DURACAO_GARRA } from "./maquinaGarra/Video";
import {
  VideoDistritosJV,
  CapaDistritosJV,
  DURACAO_DISTRITOS,
} from "./distritosJV/Video";
import { VideoBope, CapaBope, DURACAO_BOPE } from "./bopeNiveis/Video";
import {
  VideoIlhaCobras,
  CapaIlhaCobras,
  DURACAO_ILHA,
} from "./ilhaCobras/Video";
import {
  VideoSupermercado,
  CapaSupermercado,
  DURACAO_SUPER,
} from "./supermercado/Video";
import {
  VideoFechadura,
  CapaFechadura,
  DURACAO_FECHADURA,
} from "./fechadura/Video";
import {
  VideoElevador,
  CapaElevador,
  DURACAO_ELEVADOR,
} from "./elevador/Video";
import {
  VideoMicroondas,
  CapaMicroondas,
  DURACAO_MICROONDAS,
} from "./microondas/Video";
import {
  VideoAlckmin,
  CapaAlckmin,
  DURACAO_ALCKMIN,
} from "./alckminSeguranca/Video";
import {
  VideoBrasileirao,
  CapaBrasileirao,
  DURACAO_BRASILEIRAO,
} from "./brasileirao2026/Video";
import {
  VideoCopaBrasil,
  CapaCopaBrasil,
  DURACAO_COPA_BRASIL,
} from "./copaBrasil2026/Video";
import {
  VideoPanemShort,
  CapaPanemShort,
  DURACAO_PANEM_SHORT,
} from "./panemShort/Video";
import { VideoEscada, CapaEscada, DURACAO_ESCADA } from "./escadaRolante/Video";
import {
  VideoVarginha,
  CapaVarginha,
  DURACAO_VARGINHA,
} from "./voxVarginha/Video";
import {
  VideoOuroPreto,
  CapaOuroPreto,
  DURACAO_OURO_PRETO,
} from "./voxOuroPreto/Video";
import {
  VideoSensorGlicose,
  CapaSensorGlicose,
  DUR_SENSOR,
  FPS_SENSOR,
} from "./sensorGlicose/Video";
import {
  VideoNoticiaGlp1,
  CapaNoticiaGlp1,
  DURATION as DUR_NOTICIA_GLP1,
} from "./noticiaGlp1/Video";
import {
  VideoNoticiaGlp1Vox,
  CapaNoticiaGlp1Vox,
  DUR_GLP1_VOX,
  FPS_GLP1_VOX,
} from "./noticiaGlp1Vox/Video";
import {
  VideoRdcShort,
  CapaRdcShort,
  DURATION_RDC_SHORT,
} from "./rdcShort/Video";
import {
  VideoBonecoCodigo,
  DURATION_BONECO_CODIGO,
} from "./bonecoCodigo/Video";
import { VideoHqTeste, DURATION as DUR_HQ_TESTE } from "./hqTeste/Video";
import {
  VideoMaioridadeModelo,
  DURACAO_MAIORIDADE_MODELO,
} from "./maioridadeModelo/Video";
import { VideoMaioridade, CapaMaioridade } from "./maioridade/Video";
import { VideoMpoxFinal, CapaMpox, DURATION_MPOX } from "./mpoxFinal/Video";
import { VideoOrgaosReveillon, CapaOrgaosReveillon, DURATION_ORGAOS } from "./orgaosReveillon/Video";
import { VideoCeiaEstomago, CapaCeiaEstomago, DURATION_CEIA, FPS_CEIA } from "./ceiaEstomago/Video";
import { DUR as DUR_MAIORIDADE } from "./maioridade/tempos";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="CapaMeiaVida"
      component={CapaMeiaVida}
      durationInFrames={60}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MeiaVidaPapel"
      component={VideoMeiaVidaCompleto}
      durationInFrames={DURATION_MEIAVIDA_COMPLETO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PapelMeiaVida"
      component={VideoPapelMeiaVida}
      durationInFrames={DURATION_PAPEL_MEIAVIDA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Video"
      component={Video}
      durationInFrames={DURATION}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Dipirona"
      component={VideoDipirona}
      durationInFrames={DURATION_DIP}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Semaglutida"
      component={VideoSema}
      durationInFrames={DURATION_SEMA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Semaglutida2"
      component={VideoSema2}
      durationInFrames={DURATION_SEMA2}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Modelo4SemPersonagem"
      component={VideoSema2}
      durationInFrames={DURATION_SEMA2}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ semPersonagem: true }}
    />
    <Composition
      id="SemaglutidaIBP"
      component={VideoSemaIBP}
      durationInFrames={DURATION_SEMA_IBP}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AAS"
      component={VideoAAS}
      durationInFrames={DURATION_AAS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Amoxi"
      component={VideoAmoxi}
      durationInFrames={DURATION_AMOXI}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Forxiga"
      component={VideoForxiga}
      durationInFrames={DURATION_FORXIGA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Sinvastatina"
      component={VideoSinva}
      durationInFrames={DURATION_SINVA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SinvaNoite"
      component={VideoSinvaNoite}
      durationInFrames={DURATION_SINVA_NOITE}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Tosse"
      component={VideoTosse}
      durationInFrames={DURATION_TOSSE}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Tosse2"
      component={VideoTosse2}
      durationInFrames={DURATION_TOSSE2}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Tosse2Capa"
      component={CapaTosse2}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Jejum"
      component={VideoJejum}
      durationInFrames={DURATION_JEJUM}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="JejumCapa"
      component={CapaJejum}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Metformina"
      component={VideoMetformina}
      durationInFrames={DURATION_METFORMINA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaCapa"
      component={CapaMetformina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaBotox"
      component={VideoNoticiaBotox}
      durationInFrames={DURATION_NOTICIA_BOTOX}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaBotoxExplicadora"
      component={NoticiaBotoxExplicadora}
      durationInFrames={DURATION_NOTICIA_BOTOX}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaBotoxExplicadoraCapa"
      component={CapaNoticiaBotoxExplicadora}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaBotoxCapa"
      component={CapaNoticiaBotox}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PinJejum"
      component={PinJejum}
      durationInFrames={1}
      fps={FPS}
      width={1000}
      height={1500}
    />
    <Composition
      id="PinTosse"
      component={PinTosse}
      durationInFrames={1}
      fps={FPS}
      width={1000}
      height={1500}
    />
    <Composition
      id="PinSinvaNoite"
      component={PinSinvaNoite}
      durationInFrames={1}
      fps={FPS}
      width={1000}
      height={1500}
    />
    <Composition
      id="PinSinvaDor"
      component={PinSinvaDor}
      durationInFrames={1}
      fps={FPS}
      width={1000}
      height={1500}
    />
    <Composition
      id="PinAmoxi"
      component={PinAmoxi}
      durationInFrames={1}
      fps={FPS}
      width={1000}
      height={1500}
    />
    <Composition
      id="IBP"
      component={VideoIBP}
      durationInFrames={DURATION_IBP}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaMecanismo"
      component={VideoMetforminaMec}
      durationInFrames={DURATION_METFORMINA_MEC}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaMecanismoCapa"
      component={CapaMetforminaMec}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Losartana"
      component={VideoLosartana}
      durationInFrames={DURATION_LOSARTANA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="LosartanaCapa"
      component={CapaLosartana}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AmoxiPreparo"
      component={VideoAmoxiPreparo}
      durationInFrames={DURATION_AMOXI_PREPARO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AmoxiPreparoCapa"
      component={CapaAmoxiPreparo}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Insulina"
      component={VideoInsulina}
      durationInFrames={DURATION_INSULINA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="InsulinaCapa"
      component={CapaInsulina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Sarampo"
      component={VideoSarampo}
      durationInFrames={DURATION_SARAMPO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SarampoCapa"
      component={CapaSarampo}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SarampoVox"
      component={VideoSarampoVox}
      durationInFrames={DURATION_SARAMPO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SarampoVoxCapa"
      component={CapaSarampoVox}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Pilula"
      component={VideoPilula}
      durationInFrames={DURATION_PILULA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PilulaCapa"
      component={CapaPilula}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OrigemCaptopril"
      component={OrigemCaptopril}
      durationInFrames={DURATION_CAPTOPRIL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CarrosselAnlodipino"
      component={CarrosselAnlodipino}
      durationInFrames={ANLODIPINO.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="CarrosselAntialergico"
      component={CarrosselAntialergico}
      durationInFrames={ANTIALERGICO.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="AnlodipinoCapa"
      component={CapaAnlodipino}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AntialergicoCapa"
      component={CapaAntialergico}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CarrosselNasal"
      component={CarrosselNasal}
      durationInFrames={NASAL.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="NasalCapa"
      component={CapaNasal}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RemAlcool"
      component={VideoRemAlcool}
      durationInFrames={DURATION_REMALCOOL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RemAlcoolCapa"
      component={CapaRemAlcool}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Alopurinol"
      component={VideoAlopurinol}
      durationInFrames={DURATION_ALOP}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AlopurinolSem3D"
      component={VideoAlopurinol}
      durationInFrames={DURATION_ALOP}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{ sem3D: true }}
    />
    <Composition
      id="AlopurinolCapa"
      component={CapaAlopurinol}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PenicilinaVids"
      component={VideoPenicilinaVids}
      durationInFrames={DURATION_PENICILINA_VIDS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PenicilinaVidsCapa"
      component={CapaPenicilinaVids}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PressaoParar"
      component={VideoPressaoParar}
      durationInFrames={DURATION_PRESSAO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AdrenalinaCapa"
      component={CapaAdrenalina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Colirio"
      component={VideoColirio}
      durationInFrames={DURATION_COLIRIO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Ibuprofeno"
      component={VideoIbuprofeno}
      durationInFrames={DURATION_IBUPROFENO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Adrenalina"
      component={VideoAdrenalina}
      durationInFrames={DURATION_ADRENALINA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Ressaca"
      component={VideoRessaca}
      durationInFrames={DURATION_RESSACA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RessacaCapa"
      component={CapaRessaca}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PressaoPararCapa"
      component={CapaPressaoParar}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Cafeina"
      component={VideoCafeina}
      durationInFrames={DURATION_CAFEINA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CafeinaCapa"
      component={CapaCafeina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CafeinaFlow"
      component={VideoCafeinaFlow}
      durationInFrames={DURATION_CAFEINA_FLOW}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CafeinaFlowCapa"
      component={CapaCafeinaFlow}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SonoAlmocoFlow"
      component={VideoSonoAlmocoFlow}
      durationInFrames={DURATION_SONO_ALMOCO_FLOW}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SonoAlmocoFlowCapa"
      component={CapaSonoAlmocoFlow}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CanetaProteinaFlow"
      component={VideoCanetaProteinaFlow}
      durationInFrames={DURATION_CANETA_PROTEINA_FLOW}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CanetaProteinaFlowCapa"
      component={CapaCanetaProteinaFlow}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NovembroAzul"
      component={VideoNovembroAzul}
      durationInFrames={DURATION_NOVEMBRO_AZUL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="NovembroAzulCapa"
      component={CapaNovembroAzul}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VarfarinaOrigem"
      component={VideoVarfarinaOrigem}
      durationInFrames={DURATION_VARFARINA_ORIGEM}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VarfarinaOrigemCapa"
      component={CapaVarfarinaOrigem}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaOrigem"
      component={VideoMetforminaOrigem}
      durationInFrames={DURATION_METFORMINA_ORIGEM}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaOrigemCapa"
      component={CapaMetforminaOrigem}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="InsulinaFlow"
      component={VideoInsulinaFlow}
      durationInFrames={DURATION_INSULINA_FLOW}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="InsulinaFlowCapa"
      component={CapaInsulinaFlow}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VacinaFlow"
      component={VideoVacinaFlow}
      durationInFrames={DURATION_VACINA_FLOW}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VacinaFlowCapa"
      component={CapaVacinaFlow}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Levotiroxina"
      component={VideoLevotiroxina}
      durationInFrames={DURATION_LEVO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="LevotiroxinaCapa"
      component={CapaLevotiroxina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="TirzepAlimentos"
      component={VideoTirzepAlimentos}
      durationInFrames={DURATION_TIRZEP}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="TirzepAlimentosCapa"
      component={CapaTirzepAlimentos}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="BonecoCodigo"
      component={VideoBonecoCodigo}
      durationInFrames={DURATION_BONECO_CODIGO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RdcShort"
      component={VideoRdcShort}
      durationInFrames={DURATION_RDC_SHORT}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RdcShortCapa"
      component={CapaRdcShort}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CanetaVoltouCapa"
      component={CapaCanetaVoltou}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CanetaVoltou"
      component={VideoCanetaVoltou}
      durationInFrames={DURATION_CANETA_VOLTOU}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Modelo10Demo"
      component={Modelo10Demo}
      durationInFrames={DURATION_MODELO10_DEMO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="EstiloEtiquetasDemo"
      component={EstiloEtiquetasDemo}
      durationInFrames={DURATION_ETIQUETAS_DEMO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="TesteFarmaciaRough"
      component={TesteFarmaciaRough}
      durationInFrames={DURATION_TOON_ROUGH}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TesteFarmaciaPeeps"
      component={TesteFarmaciaPeeps}
      durationInFrames={DURATION_PEEPS}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaOndansetrona"
      component={CapaOndansetrona}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CodeinaEstilo"
      component={CodeinaEstilo}
      durationInFrames={DURATION_CODEINA_ESTILO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CodeinaPrevia"
      component={VideoCodeinaPrevia}
      durationInFrames={DURATION_CODEINA_PREVIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Codeina"
      component={VideoCodeina}
      durationInFrames={DURATION_CODEINA_PREVIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaCodeina"
      component={CapaCodeina}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MetforminaB12"
      component={VideoMetforminaB12}
      durationInFrames={DURATION_METFORMINA_B12}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaMetforminaB12"
      component={CapaMetforminaB12}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ElixirCorpo"
      component={VideoElixirCorpo}
      durationInFrames={DURATION_ELIXIR_CORPO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaElixirCorpo"
      component={CapaElixirCorpo}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CriancaB4"
      component={VideoCriancaB4}
      durationInFrames={DURATION_CRIANCA_B4}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Acatisia"
      component={VideoAcatisia}
      durationInFrames={DURATION_ACATISIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="AcatisiaVids"
      component={VideoAcatisiaVids}
      durationInFrames={DURATION_ACATISIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaDissulfiramPixel"
      component={CapaDissulfiramPixel}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DissulfiramPixel"
      component={VideoDissulfiramPixel}
      durationInFrames={DURATION_DISSULFIRAM_PIXEL}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="AcatisiaEleven"
      component={VideoAcatisiaEleven}
      durationInFrames={DURATION_ACATISIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaAcatisia"
      component={CapaAcatisia}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaMedula"
      component={CapaMedula}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PalmeirasToluca"
      component={VideoPalmeirasToluca}
      durationInFrames={DURACAO_PALMEIRAS_TOLUCA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: true }}
    />
    <Composition
      id="CapaPalmeirasToluca"
      component={CapaPalmeirasToluca}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Palmeiras"
      component={VideoPalmeiras}
      durationInFrames={DURATION_PALMEIRAS}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Pedagio"
      component={VideoPedagio}
      durationInFrames={DURATION_PEDAGIO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Medula"
      component={VideoMedula}
      durationInFrames={DURATION_MEDULA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Ondansetrona"
      component={VideoOndansetrona}
      durationInFrames={DURATION_ONDANSETRONA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OndansetronaPrevia"
      component={VideoOndansetronaPrevia}
      durationInFrames={DURATION_ONDANSETRONA_PREVIA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TesteFarmaciaToon"
      component={TesteFarmaciaToon}
      durationInFrames={DURATION_TOON_TESTE}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="InsulinaAplicacao"
      component={VideoInsulinaAplicacao}
      durationInFrames={DURATION_INS_APLIC}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="InsulinaAplicacaoCapa"
      component={CapaInsulinaAplicacao}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AnlodipinoNovo"
      component={VideoAnlodipinoNovo}
      durationInFrames={DURATION_ANLODIPINO_NOVO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AnlodipinoNovoCapa"
      component={CapaAnlodipinoNovo}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Anticoncepcional"
      component={VideoAnticoncepcional}
      durationInFrames={DURATION_ANTICONCEPCIONAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AnticoncepcionalCapa"
      component={CapaAnticoncepcional}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Omeprazol"
      component={VideoOmeprazol}
      durationInFrames={DURATION_OMEPRAZOL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OmeprazolCapa"
      component={CapaOmeprazol}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VitaminaC"
      component={VideoVitaminaC}
      durationInFrames={DURATION_VITAMINAC}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VitaminaCCapa"
      component={CapaVitaminaC}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Xixi"
      component={VideoXixi}
      durationInFrames={DURATION_XIXI}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="XixiCapa"
      component={CapaXixi}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Partir"
      component={VideoPartir}
      durationInFrames={DURATION_PARTIR}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PartirCapa"
      component={CapaPartir}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Febre"
      component={VideoFebre}
      durationInFrames={DURATION_FEBRE}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FebreCapa"
      component={CapaFebre}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AntibioticoCapa"
      component={CapaAntibiotico}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CarrosselAlcool"
      component={CarrosselAlcool}
      durationInFrames={ALCOOL.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="CarrosselGlobulo"
      component={CarrosselGlobulo}
      durationInFrames={GLOBULO.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="CarrosselFumaca"
      component={CarrosselFumaca}
      durationInFrames={FUMACA.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="CarrosselVencido"
      component={CarrosselVencido}
      durationInFrames={VENCIDO.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="CarrosselGenericos"
      component={CarrosselGenericos}
      durationInFrames={GENERICOS.length}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="FarmaCarrossel"
      component={FarmaCarrossel}
      durationInFrames={5}
      fps={FPS}
      width={1080}
      height={1350}
    />
    <Composition
      id="FarmaCapa"
      component={CapaFarma}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FarmaComercial"
      component={FarmaComercial}
      durationInFrames={DURATION_FARMA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FarmaEstilo"
      component={FarmaEstilo}
      durationInFrames={3}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FumacaCapa"
      component={CapaFumaca}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Interacoes"
      component={VideoInteracoes}
      durationInFrames={DURATION_INTERACOES}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="InteracoesCapa"
      component={CapaInteracoes}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Anlodipino"
      component={VideoAnlodipino}
      durationInFrames={DURATION_ANLODIPINO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Antialergico"
      component={VideoAntialergico}
      durationInFrames={DURATION_ANTIALERGICO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Nasal"
      component={VideoNasal}
      durationInFrames={DURATION_NASAL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Antibiotico"
      component={VideoAntibiotico}
      durationInFrames={DURATION_ANTIBIOTICO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AlcoolCapa"
      component={CapaAlcool}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Alcool"
      component={VideoAlcool}
      durationInFrames={DURATION_ALCOOL}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Fumaca"
      component={VideoFumaca}
      durationInFrames={DURATION_FUMACA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="GlobuloCapa"
      component={CapaGlobulo}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Globulo"
      component={VideoGlobulo}
      durationInFrames={DURATION_GLOBULO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Vencido"
      component={VideoVencido}
      durationInFrames={DURATION_VENCIDO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="VencidoCapa"
      component={CapaVencido}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OrigemAspirina"
      component={OrigemAspirina}
      durationInFrames={DURATION_ASPIRINA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OrigemPenicilinaCapa"
      component={CapaPenicilina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Prednisona"
      component={VideoPrednisona}
      durationInFrames={DURATION_PREDNISONA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="PrednisonaCapa"
      component={CapaPrednisona}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OrigemAspirinaCapa"
      component={CapaAspirina}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="OrigemCaptoprilCapa"
      component={CapaCaptopril}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Caibra"
      component={VideoCaibra}
      durationInFrames={DURATION_CAIBRA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CaibraOpenArt"
      component={VideoCaibraOpenArt}
      durationInFrames={DURATION_CAIBRA}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="CaibraCapa"
      component={CapaCaibra}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Glicose"
      component={VideoGlicose}
      durationInFrames={DURATION_GLICOSE}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="GlicoseCapa"
      component={CapaGlicose}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Rim"
      component={VideoRim}
      durationInFrames={DURATION_RIM}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="RimCapa"
      component={CapaRim}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Lei8080Ep1"
      component={VideoLei8080}
      durationInFrames={DURATION_LEI8080}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep1Verde"
      component={VideoLei8080Verde}
      durationInFrames={DURATION_LEI8080V}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep1VerdeCapa"
      component={CapaLei8080Ep1Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Lei8080Ep2"
      component={VideoLei8080Ep2}
      durationInFrames={DURATION_LEI8080E2}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep6"
      component={VideoLei8080Ep6}
      durationInFrames={DURATION_LEI8080E6}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep5"
      component={VideoLei8080Ep5}
      durationInFrames={DURATION_LEI8080E5}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep4"
      component={VideoLei8080Ep4}
      durationInFrames={DURATION_LEI8080E4}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep3"
      component={VideoLei8080Ep3}
      durationInFrames={DURATION_LEI8080E3}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="TalidomidaCapa"
      component={CapaTalidomida}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Talidomida"
      component={VideoTalidomida}
      durationInFrames={DURATION_TALIDOMIDA}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="Lei8080Ep6Capa"
      component={CapaLei8080Ep6Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition id="OrgaosReveillon" component={VideoOrgaosReveillon} durationInFrames={DURATION_ORGAOS} fps={30} width={1080} height={1920} />
    <Composition id="OrgaosReveillonCapa" component={CapaOrgaosReveillon} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition
      id="CeiaEstomago"
      component={VideoCeiaEstomago}
      durationInFrames={DURATION_CEIA}
      fps={FPS_CEIA}
      width={1080}
      height={1920}
    />
    <Composition
      id="CeiaEstomagoCapa"
      component={CapaCeiaEstomago}
      durationInFrames={1}
      fps={FPS_CEIA}
      width={1080}
      height={1920}
    />
    <Composition
      id="MpoxFinal"
      component={VideoMpoxFinal}
      durationInFrames={DURATION_MPOX}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MpoxCapa"
      component={CapaMpox}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Lei8080Ep5Capa"
      component={CapaLei8080Ep5Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Lei8080Ep4Capa"
      component={CapaLei8080Ep4Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Lei8080Ep3Capa"
      component={CapaLei8080Ep3Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Lei8080Ep2Capa"
      component={CapaLei8080Ep2Verde}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Lei8080Ep1Capa"
      component={CapaLei8080Ep1}
      durationInFrames={1}
      fps={FPS}
      width={1280}
      height={720}
    />
    <Composition
      id="Antidotos"
      component={VideoAntidotos}
      durationInFrames={DURATION_ANTIDOTOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="AntidotosCapa"
      component={CapaAntidotos}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="Falciforme"
      component={VideoFalciforme}
      durationInFrames={DURATION_FALCIFORME}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FalciformeCapa"
      component={CapaFalciforme}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="FalciformeCapa34"
      component={CapaFalciforme}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1440}
    />
    <Composition
      id="SemaComprimido"
      component={VideoSemaComprimido}
      durationInFrames={DURATION_SEMA_COMPRIMIDO}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaComprimidoCapa"
      component={CapaSemaComprimido}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM1"
      component={SemaM1}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM2"
      component={SemaM2}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM3"
      component={SemaM3}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM4"
      component={SemaM4}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM6"
      component={SemaM6}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaM8"
      component={SemaM8}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaFichas"
      component={VideoSemaFichas}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaFichasEscuro"
      component={VideoSemaFichasEscuro}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaPainel3D"
      component={VideoSemaPainel3D}
      durationInFrames={DURATION_SEMA_MODELOS}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaPainel3DCapa"
      component={CapaSemaPainel3D}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SemaPainel3DCapa34"
      component={CapaSemaPainel3D}
      durationInFrames={1}
      fps={FPS}
      width={1080}
      height={1440}
    />
    <Composition
      id="MounjaroLotes"
      component={VideoMounjaroLotes}
      durationInFrames={DUR_MOUNJARO_LOTES}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MounjaroLotesCapa"
      component={CapaMounjaroLotes}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MounjaroLotesCapa34"
      component={CapaMounjaroLotes}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1440}
    />
    <Composition
      id="TirzepatidaParaguai"
      component={VideoTirzepatidaParaguai}
      durationInFrames={DUR_TIRZ_PY}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="TirzepatidaParaguaiCapa"
      component={CapaTirzepatidaParaguai}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Fps"
      component={VideoFps}
      durationInFrames={DURATION_FPS}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="FpsCapa"
      component={CapaFps}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DengueElNino"
      component={VideoDengueElNino}
      durationInFrames={DURATION_DENGUE_ELNINO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="IbuprofenoCapa"
      component={CapaIbuprofeno}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="ColirioCapa"
      component={CapaColirio}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DengueElNinoCapa"
      component={CapaDengueElNino}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CaminhoRemedio"
      component={VideoCaminhoRemedio}
      durationInFrames={DUR_CAMINHO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="HqTeste"
      component={VideoHqTeste}
      durationInFrames={DUR_HQ_TESTE}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="HistoricoAvatar"
      component={AvatarHistorico}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1080}
    />
    <Composition
      id="Vampiro007"
      component={VideoVampiro007}
      durationInFrames={DUR_VAMPIRO007}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Dossie007"
      component={VideoDossie007}
      durationInFrames={DUR_DOSSIE007}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Canudos"
      component={VideoCanudos}
      durationInFrames={DURACAO_CANUDOS}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="CanudosCapa"
      component={CapaCanudos}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="BrasilAntes1500B"
      component={VideoBrasilAntes1500B}
      durationInFrames={DURACAO_BRASIL1500B}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="BrasilAntes1500BCapa"
      component={CapaBrasilAntes1500B}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="GritoIpiranga"
      component={VideoGritoIpiranga}
      durationInFrames={DURACAO_GRITO}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="AmostraMesaDeLuz"
      component={AmostraMesaDeLuz}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="AmostraInvestigacao"
      component={AmostraInvestigacao}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="AmostraPontilhado"
      component={AmostraPontilhado}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="GritoIpirangaCapa"
      component={CapaGritoIpiranga}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="RevoltaVacina"
      component={VideoRevoltaVacina}
      durationInFrames={DURACAO_VACINA}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="RevoltaVacinaCapa"
      component={CapaRevoltaVacina}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="EtDossie"
      component={VideoEtDossie}
      durationInFrames={DURACAO_ET_DOSSIE}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="EtDossieCapa"
      component={CapaEtDossie}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="Dossie007Completo"
      component={VideoDossie007Completo}
      durationInFrames={DUR_DOSSIE_COMPLETO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Dossie007Capa"
      component={CapaDossie007}
      durationInFrames={120}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="VoxNvidiaTeste"
      component={VoxNvidiaTeste}
      durationInFrames={DURACAO_VOX}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="VoxNvidia"
      component={VideoVoxNvidia}
      durationInFrames={DURACAO_VOX_COMPLETO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="NeymarTigrinha"
      component={VideoNeymarTigrinha}
      durationInFrames={DURACAO_NEYMAR}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="OuroPreto"
      component={VideoOuroPreto}
      durationInFrames={DURACAO_OURO_PRETO}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaOuroPreto"
      component={CapaOuroPreto}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="EtVarginha"
      component={VideoVarginha}
      durationInFrames={DURACAO_VARGINHA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaEtVarginha"
      component={CapaVarginha}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="NvidiaVolta"
      component={VideoNvidiaVolta}
      durationInFrames={DURACAO_NVIDIA_VOLTA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaNvidiaVolta"
      component={CapaNvidiaVolta}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="WhatsappSom"
      component={VideoWhatsappSom}
      durationInFrames={DURACAO_WHATSAPP_SOM}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaWhatsappSom"
      component={CapaWhatsappSom}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Trabuco"
      component={VideoTrabuco}
      durationInFrames={DURACAO_TRABUCO}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaTrabuco"
      component={CapaTrabuco}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Garra"
      component={VideoGarra}
      durationInFrames={DURACAO_GARRA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaGarra"
      component={CapaGarra}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PrecosSupermercado"
      component={PrecosSupermercado}
      durationInFrames={DURACAO_PRECOS}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="BuscaOverlay"
      component={BuscaOverlay}
      durationInFrames={DURACAO_BUSCA_OVERLAY}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ texto: "por que o supermercado não tem relógio" }}
    />
    <Composition
      id="BombaGasolina"
      component={VideoBombaGasolina}
      durationInFrames={DURACAO_BOMBA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaBombaGasolina"
      component={CapaBombaGasolina}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CaixaNota"
      component={VideoCaixaNota}
      durationInFrames={DURACAO_CAIXA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaCaixaNota"
      component={CapaCaixaNota}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="NiveisSono"
      component={VideoNiveisSono}
      durationInFrames={DURACAO_SONO}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaNiveisSono"
      component={CapaNiveisSono}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Supermercado10"
      component={VideoSupermercado}
      durationInFrames={DURACAO_SUPER}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaSupermercado10"
      component={CapaSupermercado}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="IlhaCobras"
      component={VideoIlhaCobras}
      durationInFrames={DURACAO_ILHA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaIlhaCobras"
      component={CapaIlhaCobras}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BopeNiveis"
      component={VideoBope}
      durationInFrames={DURACAO_BOPE}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaBope"
      component={CapaBope}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="DistritosJV"
      component={VideoDistritosJV}
      durationInFrames={DURACAO_DISTRITOS}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaDistritosJV"
      component={CapaDistritosJV}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="Fechadura"
      component={VideoFechadura}
      durationInFrames={DURACAO_FECHADURA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaFechadura"
      component={CapaFechadura}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Elevador"
      component={VideoElevador}
      durationInFrames={DURACAO_ELEVADOR}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaElevador"
      component={CapaElevador}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Microondas"
      component={VideoMicroondas}
      durationInFrames={DURACAO_MICROONDAS}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaMicroondas"
      component={CapaMicroondas}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Alckmin"
      component={VideoAlckmin}
      durationInFrames={DURACAO_ALCKMIN}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaAlckmin"
      component={CapaAlckmin}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Brasileirao2026"
      component={VideoBrasileirao}
      durationInFrames={DURACAO_BRASILEIRAO}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaBrasileirao2026"
      component={CapaBrasileirao}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CopaBrasil2026"
      component={VideoCopaBrasil}
      durationInFrames={DURACAO_COPA_BRASIL}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: true }}
    />
    <Composition
      id="CapaCopaBrasil2026"
      component={CapaCopaBrasil}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="PanemShort"
      component={VideoPanemShort}
      durationInFrames={DURACAO_PANEM_SHORT}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaPanemShort"
      component={CapaPanemShort}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="EscadaRolante"
      component={VideoEscada}
      durationInFrames={DURACAO_ESCADA}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaEscadaRolante"
      component={CapaEscada}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DolarAtaque"
      component={VideoDolarAtaque}
      durationInFrames={DURACAO_DOLAR}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="SensorGlicose"
      component={VideoSensorGlicose}
      durationInFrames={DUR_SENSOR}
      fps={FPS_SENSOR}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaSensorGlicose"
      component={CapaSensorGlicose}
      durationInFrames={1}
      fps={24}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaGlp1"
      component={VideoNoticiaGlp1}
      durationInFrames={DUR_NOTICIA_GLP1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaNoticiaGlp1"
      component={CapaNoticiaGlp1}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="NoticiaGlp1Vox"
      component={VideoNoticiaGlp1Vox}
      durationInFrames={DUR_GLP1_VOX}
      fps={FPS_GLP1_VOX}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaNoticiaGlp1Vox"
      component={CapaNoticiaGlp1Vox}
      durationInFrames={1}
      fps={24}
      width={1080}
      height={1920}
    />
    <Composition
      id="GravidezPixel"
      component={VideoGravidezPixel}
      durationInFrames={DURATION_GRAVIDEZ_PIXEL}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Rosuvastatina"
      component={VideoRosuvastatina}
      durationInFrames={DURATION_ROSUVA}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="RosuvastatinaCapa"
      component={CapaRosuvastatina}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="MaioridadeModelo"
      component={VideoMaioridadeModelo}
      durationInFrames={DURACAO_MAIORIDADE_MODELO}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="Maioridade"
      component={VideoMaioridade}
      durationInFrames={DUR_MAIORIDADE}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ semAudio: false }}
    />
    <Composition
      id="CapaMaioridade"
      component={CapaMaioridade}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="BrasilAntes1500"
      component={VideoBrasilAntes1500}
      durationInFrames={DURACAO_BRASIL1500}
      fps={30}
      width={1920}
      height={1080}
    />
    <Composition
      id="BrasilAntes1500Capa"
      component={CapaBrasilAntes1500}
      durationInFrames={1}
      fps={30}
      width={1280}
      height={720}
    />
    <Composition
      id="LosartanaAineHud"
      component={VideoLosartanaAineHud}
      durationInFrames={DURATION_LOSARTANA_AINE_HUD}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaLosartanaAineHud"
      component={CapaLosartanaAineHud}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="DorCabecaHud"
      component={VideoDorCabecaHud}
      durationInFrames={DURATION_DOR_CABECA_HUD}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaDorCabecaHud"
      component={CapaDorCabecaHud}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="LaxanteHud"
      component={VideoLaxanteHud}
      durationInFrames={DURATION_LAXANTE}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaLaxanteHud"
      component={CapaLaxanteHud}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="HidroSolHud"
      component={VideoHidroSolHud}
      durationInFrames={DURATION_HIDRO_SOL}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaHidroSolHud"
      component={CapaHidroSolHud}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CarroCalorHud"
      component={VideoCarroCalorHud}
      durationInFrames={DURATION_CARRO_CALOR}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="CapaCarroCalorHud"
      component={CapaCarroCalorHud}
      durationInFrames={1}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);
