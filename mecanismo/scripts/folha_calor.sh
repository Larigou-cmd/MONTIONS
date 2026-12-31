# junta as fotos em uma folha: folha_calor.sh <saida.jpg> <colunas> <quadros...>
cd "$(dirname "$0")/../out/calorHud"; o=$1; c=$2; shift 2; a=""; n=0; for q in "$@"; do a="$a -i $(printf %04d $q).jpg"; n=$((n+1)); done
r=$(( (n+c-1)/c )); ffmpeg -v error -y $a -filter_complex "$(for i in $(seq 0 $((n-1))); do echo -n "[$i]"; done)concat=n=$n:v=1,tile=${c}x$r" -frames:v 1 $o
