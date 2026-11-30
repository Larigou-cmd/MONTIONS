#!/bin/sh
# Trilha de fundo do Elixir (escolhida em 30/11/2026): "Crime Scene Investigation", Lilith Nyx (Jamendo, CC BY 3.0) — crédito na descrição.
# Uso: mixar_trilha.sh <render_cru.mp4> <saida.mp4>. A trilha fica ~12 dB abaixo da voz (volume 0.28) e abaixa sob a fala (sidechain ratio 6).
T="$(dirname "$0")/../../public/elixirCorpo/trilhas/crime_scene.mp3"
ffmpeg -v error -y -i "$1" -stream_loop 2 -i "$T" -filter_complex "[1:a]atrim=0:73.1,asetpts=N/SR/TB,loudnorm=I=-14,volume=0.28,afade=t=in:d=1.5,afade=t=out:st=70:d=3[m];[0:a]highpass=f=40,asplit[v1][v2];[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];[v2][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 "$2"
