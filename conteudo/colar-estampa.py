import cv2, numpy as np
from PIL import Image

SRC='/home/user/ll-original/conteudo/clipes/teste-ps2-beco-2.mp4'
OUT='comp2_raw.mp4'

# --- arte real: linhas pretas sobre branco -> alpha, engrossada ---
art=np.array(Image.open('/home/user/ll-original/public/produtos/camisa-guitar-hero-angel-branca.webp').convert('L').crop((345,375,695,695)))
a0=255-art
a0=np.clip((a0.astype(np.float32)-35)*(255/150),0,255).astype(np.uint8)
a0=cv2.dilate(a0,np.ones((3,3),np.uint8),iterations=1)   # engrossa o traço
ys,xs=np.where(a0>25)
a0=a0[ys.min():ys.max()+1, xs.min():xs.max()+1]          # corta margem vazia
AH,AW=a0.shape

cap=cv2.VideoCapture(SRC)
W=int(cap.get(3)); H=int(cap.get(4)); FPS=cap.get(5); N=int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
vw=cv2.VideoWriter(OUT, cv2.VideoWriter_fourcc(*'mp4v'), FPS, (W,H))

ema=None
for i in range(N):
    ok,f=cap.read()
    if not ok: break
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)
    y0,y1,x0,x1=int(H*0.20),int(H*0.85),int(W*0.08),int(W*0.92)

    # mascara generosa de TUDO que é claro no torso (pega asas e sobras)
    m=np.zeros((H,W),np.uint8)
    sub=g[y0:y1,x0:x1]
    m[y0:y1,x0:x1]=cv2.threshold(sub,105,255,cv2.THRESH_BINARY)[1]
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))

    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    cs=[c for c in cs if cv2.contourArea(c)>2500]
    box=None
    if cs:
        c=max(cs,key=cv2.contourArea)
        hull=cv2.convexHull(c)
        m2=np.zeros((H,W),np.uint8); cv2.drawContours(m2,[hull],-1,255,-1)
        m=cv2.dilate(m2,np.ones((17,17),np.uint8))
        x,y,bw,bh=cv2.boundingRect(hull); box=np.array([x,y,bw,bh],np.float32)
    if box is None:
        if ema is None: vw.write(f); continue
        box=ema
    ema = box if ema is None else 0.7*ema+0.3*box
    bx,by,bw,bh=[int(v) for v in ema]

    base=cv2.inpaint(f,m,12,cv2.INPAINT_TELEA)
    base=cv2.GaussianBlur(base,(0,0),1.1)*0+cv2.inpaint(f,m,12,cv2.INPAINT_NS)  # 2a passada

    # arte real, mesmo centro, escala pela altura da antiga
    sc=(bh*0.92)/AH
    nw,nh=max(2,int(AW*sc)),max(2,int(AH*sc))
    if nw>=W or nh>=H: vw.write(base); continue
    al=cv2.resize(a0,(nw,nh),interpolation=cv2.INTER_AREA).astype(np.float32)/255.0
    al=np.clip(al*1.35,0,1)
    al=cv2.GaussianBlur(al,(3,3),0)
    cxp,cyp=bx+bw//2, by+bh//2
    px=max(0,min(W-nw,cxp-nw//2)); py=max(0,min(H-nh,cyp-nh//2))
    reg=base[py:py+nh,px:px+nw].astype(np.float32)
    shade=cv2.cvtColor(reg.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
    s=np.clip(cv2.GaussianBlur(shade,(0,0),9)/38.0,0.5,1.3)[...,None]
    ink=np.clip(238*s,0,255)
    a3=al[...,None]
    base[py:py+nh,px:px+nw]=(reg*(1-a3)+ink*a3).astype(np.uint8)
    vw.write(base)

cap.release(); vw.release(); print('ok')
