# Мягкий тёмный контур вокруг спрайтов для обычной 2D-версии: python3 spr_post.py
import cv2,json,sys,numpy as np
from PIL import Image
SRC='/home/claude/w3d';OUT='/home/claude/cat-chaos/assets/sprites'
for id in (sys.argv[1:] or ['persik','barsik','stray','bublik','guard','rat']):
    im=cv2.imread(f'{SRC}/spr_{id}.png',-1).astype(np.float32);a=im[...,3]/255;rgb=im[...,:3]
    g={'guard':1.32,'barsik':1.12,'stray':1.06}.get(id,1.04);rgb=255*np.clip(rgb/255*g,0,1)**.94
    # лёгкая резкость внутри силуэта
    bl=cv2.GaussianBlur(rgb*a[...,None],(0,0),1.1)/np.maximum(cv2.GaussianBlur(a,(0,0),1.1),.02)[...,None];rgb=np.clip(rgb+(rgb-bl)*.55,0,255)
    o=np.clip(cv2.GaussianBlur(a,(0,0),1.9)*2.3,0,1)*.62;out=a+o*(1-a);col=np.array([22,12,20],np.float32)
    c=(rgb*a[...,None]+col*(o*(1-a))[...,None])/np.maximum(out,1e-3)[...,None]
    r=np.dstack([c,out*255]).clip(0,255).astype(np.uint8);Image.fromarray(cv2.cvtColor(r,cv2.COLOR_BGRA2RGBA)).save(f'{OUT}/{id}.webp',quality=88,method=6)
    import os;print(id,os.path.getsize(f'{OUT}/{id}.webp')>>10,'К')
