#!/bin/bash
# Aplica o visual PS2 num clipe gerado (Flow ou Higgsfield).
# uso: ./filtro-ps2.sh entrada.mp4 saida.mp4
IN="$1"; OUT="$2"
ffmpeg -v error -i "$IN" -filter_complex \
"[0:v]fps=25,\
scale=256:452:flags=area,\
gblur=sigma=0.4,\
lutyuv=y='(floor(val/8))*8+4':u='(floor((val-128)/6))*6+128':v='(floor((val-128)/6))*6+128',\
scale=608:1072:flags=neighbor,\
geq=lum='if(lt(mod(Y\,3)\,1)\,lum(X\,Y)*0.85\,lum(X\,Y))':cb='cb(X,Y)':cr='cr(X,Y)',\
noise=alls=4:allf=t[v]" \
-map "[v]" -map 0:a -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy "$OUT" -y
