#!/bin/bash
# Gera as cenas 2 a 5 em sequência; cada uma começa do último quadro da anterior.
cd "E:/Downloads/Videos/2 - Histórico de Busca/Episódios/caixa_nota_falsa" || exit 1
BASE="Vertical 9:16, detailed 16-bit pixel art, crisp square pixels, thick dark outlines, flat colors, same style as the start frame, no smoothing, no 3D, no text, no letters, no numbers, no logos. One continuous shot, no cuts."
C2="No people. The big banknote stays in the center; a big pixel camera pops in beside it and flashes white twice; a bright scan line moves slowly across the banknote from top to bottom."
C3="No people. The background turns dark purple; a big purple lamp pops in above the banknote and shines down; the paper of the banknote stays dark while tiny lilac threads inside it start to glow one by one."
C4="No people. A red beam sweeps across the banknote from left to right; two big gray rollers squeeze it; a red alarm light pops in at the top and starts blinking; the banknote turns reddish."
C5="Keep the character identical, mouth closed, no talking. A white paper form with a big red exclamation mark slides in; the banknote drops into a small metal safe box that slams shut and a padlock appears on it; the young Black man in the orange hoodie looks at the safe, then turns straight to the camera and shrugs with a confused face."

clipe () { # $1=num $2=start image $3=prompt
  url=$(higgsfield generate create kling_4_5_preview --start-image "$2" --prompt "$BASE $3" \
        --aspect_ratio 9:16 --duration 10 --resolution 480p --wait --wait-timeout 20m 2>&1 | grep -o 'https://[^ ]*\.mp4' | head -1)
  [ -z "$url" ] && { echo "FALHOU cena $1"; exit 1; }
  curl -s -o "cena$1.mp4" "$url"
  ffmpeg -v error -y -sseof -0.1 -i "cena$1.mp4" -frames:v 1 -update 1 "ultimo_quadro_cena$1.png"
  echo "OK cena $1 $url"
}
clipe 2 ultimo_quadro_cena1.png "$C2"
clipe 3 ultimo_quadro_cena2.png "$C3"
clipe 4 ultimo_quadro_cena3.png "$C4"

img=$(higgsfield generate create nano_banana_pro \
  --image ultimo_quadro_cena4.png --image "../personagem/folha_referencia_capuz_laranja_masculino.jpg" \
  --prompt "Vertical 9:16. Keep the first image exactly as it is (same 16-bit pixel art scene, same reddish banknote, same red alarm light). Add the character from the second image (young Black man, orange hoodie with the hood up, navy pants, white sneakers) redrawn in the same 16-bit pixel art style, crisp square pixels, thick dark outlines, standing at the bottom left, small in the frame, looking up at the banknote with a worried face. No text, no numbers, no logos." \
  --aspect_ratio 9:16 --resolution 2k --wait 2>&1 | grep -o 'https://[^ ]*\.png' | head -1)
[ -z "$img" ] && { echo "FALHOU imagem cena 5"; exit 1; }
curl -s -o inicio_cena5.png "$img"; echo "OK imagem cena 5 $img"
clipe 5 inicio_cena5.png "$C5"
higgsfield account status
