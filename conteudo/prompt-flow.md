# Como gerar os vídeos no Google Flow

## 1. Modo

Use **Ingredients to Video**. É o modo que aceita imagens de referência e é o que
segura a cara do personagem igual entre os clipes.

- Formato: **9:16 (vertical)**
- Depois de pronto, use o **upscale** pra 1080p
- Não dá pra usar imagens de referência junto com "primeiro e último quadro" no
  mesmo pedido. Escolha um dos dois; aqui a gente usa as referências.
- Cada clipe sai com uns 8 segundos. Um episódio de 30 s é feito de 4 clipes
  emendados depois.

## 2. As 3 imagens pra subir (sempre as mesmas, em todo clipe)

Limite de 3 referências, então use exatamente estas, na ordem:

1. `referencia/PERSONAGEM-OFICIAL.png` — o personagem (a mais importante)
2. `referencia/rosto-frontal-2.jpg` — o rosto real, pra travar a semelhança
3. `referencia/estampa-angel-invertida.jpg` — a estampa do peito

## 3. Bloco travado

Cole este bloco no começo de TODO prompt, sem mudar nada. É isso que mantém o
personagem igual de clipe pra clipe.

```
Low-poly PlayStation 2 era pre-rendered cutscene render from 2004: simplified
polygonal geometry with visible flat facets, slightly plastic skin shading,
low-resolution baked textures, hard specular highlights, stiff hair geometry,
slight video grain. Not photorealistic, not live action.

The character is the man in the reference images: a tall, slim young Brazilian
man, narrow shoulders, head in natural proportion to the body. Thick black
square-framed glasses he never takes off, short black hair shaved at the sides
with a low quiff, thin chin-strap beard with a soul patch under the lower lip,
a small silver hoop earring in his left ear. He wears a baggy oversized black
t-shirt with the white line-art winged skeleton angel holding two crossed
guitars printed large and centred on the chest, wide-leg black jeans, a long
silver wallet chain at the hip, a black bandana hanging from the back pocket,
a silver skull ring. No leather jacket.

No subtitles, no captions, no watermark, no on-screen text of any kind.
```

## 4. Os prompts do EP01 (um clipe por plano)

### Plano 1 — abertura (8 s)

```
[BLOCO TRAVADO]

Setting: the back yard of a working-class house in suburban Rio de Janeiro at
late afternoon. A white plastic table with a checked tablecloth, dirty plates,
thick glass tumblers, a half-empty bottle of cola, a plate with leftover
grilled meat. Behind it a brick barbecue with embers still glowing and a thin
line of smoke, a washing line with clothes, a bare cement wall. Empty plastic
chairs around the table. Nobody else is in frame at any point.

Shot: wide medium shot, camera at chest height, locked off, he sits at the end
of the table in the lower centre of the vertical frame, barbecue and wall
behind him. He sits with his elbows on the table, looking down at his plate,
and stays looking down.

Light: low orange late-afternoon light from the right, grazing his face and
leaving his left side in shadow; the embers add a warm glow behind him.

Audio: back yard ambience at the end of the day — embers crackling, plates and
cutlery far off, a dog barking blocks away, evening birds, a light breeze.
Nobody speaks.
```

### Plano 2 — a resposta (8 s)

```
[BLOCO TRAVADO]

Setting: the same back yard, same table, same barbecue, same light as before.

Shot: medium shot, camera at chest height, he is centred from the waist up and
the whole white chest artwork is readable in frame. He slowly lifts his head,
leans back in the chair opening his chest to the camera, and speaks, ending the
shot with his chin slightly raised, staring straight down the lens. The camera
pushes in slowly and continuously towards him.

Light: the same low orange light from the right, embers warm behind him.

He says, in Brazilian Portuguese, with his lips in sync: "Sou roqueiro."
Delivery: a low, slightly hoarse male voice, around 28 years old, Rio de
Janeiro accent, slow and quiet, unhurried, like someone who has answered this
many times. A small pause before the line.

Audio: the same back yard ambience, under the voice.
```

### Plano 3 — o deboche (8 s)

```
[BLOCO TRAVADO]

Setting: the same back yard, same light.

Shot: close-up of his face, whole head inside the frame with air above it,
camera at eye height, locked off. He breaks into a half-smirk at the corner of
his mouth, raises one eyebrow and holds the look into the lens until the end.
He does not speak.

Light: the same low orange light from the right, now tighter on his face, his
left side in deep shadow.

Audio: back yard ambience only. Nobody speaks.
```

## 5. Dicas

- **A fala vai sempre em português, entre aspas**, e o resto do prompt em
  inglês. O Veo entende melhor assim, e a fala sai com o sotaque certo.
- **Um plano por clipe.** Não peça dois cortes no mesmo pedido.
- **Se a cara sair diferente**, gere de novo o mesmo prompt sem mudar nada. É
  normal precisar de 2 ou 3 tentativas até a semelhança bater.
- **Guarde o melhor clipe de cada plano.** Depois eu emendo tudo, coloco a
  legenda queimada, a trilha e a cartela de produto no fim.
