#!/bin/bash
# junta fotos em uma folha: bash scripts/folha.sh saida.png colunas foto1 foto2 ...
o=$1; c=$2; shift 2; n=$#; a=(); f=""; l=""; i=0
for x in "$@"; do a+=(-i "$x"); f+="[$i]scale=360:640[a$i];"; l+="$(( (i%c)*360 ))_$(( (i/c)*640 ))|"; i=$((i+1)); done
for ((j=0;j<n;j++)); do f+="[a$j]"; done
ffmpeg -v error -y "${a[@]}" -filter_complex "${f}xstack=inputs=$n:layout=${l%|}:fill=black" -frames:v 1 "$o"
