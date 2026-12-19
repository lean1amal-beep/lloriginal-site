#!/bin/bash
# Aplica o visual PS2 num clipe gerado (Flow ou Higgsfield).
#   uso: ./filtro-ps2.sh entrada.mp4 saida.mp4 [forca]
# forca: 1 = leve, 2 = padrao, 3 = pesado. Sem nada, usa 2.
#
# Como funciona: derruba pra 270x480 (resolucao de console antigo), limita as
# cores, volta a ampliar 4x SEM suavizar (e isso que cria o serrilhado), poe
# scanline e grao. O audio passa intacto.
set -e
IN="$1"; OUT="$2"; F="${3:-2}"
case "$F" in
  1) BLUR=0.25; QY=6;  QC=4; SCAN=0.92; RUIDO=3 ;;
  3) BLUR=0.60; QY=12; QC=9; SCAN=0.74; RUIDO=7 ;;
  *) BLUR=0.40; QY=8;  QC=6; SCAN=0.85; RUIDO=4 ;;
esac
ffmpeg -v error -i "$IN" -filter_complex \
"[0:v]fps=25,\
scale=270:480:flags=area,setsar=1,\
gblur=sigma=$BLUR,\
lutyuv=y='(floor(val/$QY))*$QY+$((QY/2))':u='(floor((val-128)/$QC))*$QC+128':v='(floor((val-128)/$QC))*$QC+128',\
scale=1080:1920:flags=neighbor,\
geq=lum='if(lt(mod(Y\,4)\,1)\,lum(X\,Y)*$SCAN\,lum(X\,Y))':cb='cb(X,Y)':cr='cr(X,Y)',\
noise=alls=$RUIDO:allf=t[v]" \
-map "[v]" -map 0:a? -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy "$OUT" -y
