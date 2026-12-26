# Карты света → JPEG: по картинке на группу, направление, три маски
import numpy as np,json,sys,cv2
D=sys.argv[1];I=json.load(open(D+'/lm.json'));w,h,ng=I['w'],I['h'],I['ng'];S=ng*3+7
a=np.fromfile(D+'/o_lm.f32',np.float32).reshape(h,w,S);a=np.nan_to_num(a,nan=0.,posinf=0.,neginf=0.);files=[];mx=[];q=[cv2.IMWRITE_JPEG_QUALITY,93,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444];LO=-9.0;tot=0
for g in range(ng):
    c=a[...,g*3:g*3+3]
    if c.max()<.004: files.append(None);mx.append(0);continue
    hi=float(np.log2(max(.05,np.percentile(c,99.97)))+.4);x=np.clip((np.log2(np.maximum(c,2**LO))-LO)/(hi-LO),0,1);f=f'lm{g}.jpg';cv2.imwrite(D+'/'+f,(x*255+.5).astype(np.uint8)[...,::-1],q);files.append(f);mx.append(hi)
d=a[...,ng*3:ng*3+3];cv2.imwrite(D+'/dir.jpg',(np.clip(d*.5+.5,0,1)*255+.5).astype(np.uint8)[...,::-1],q);files.append('dir.jpg')
m=a[...,ng*3+3:ng*3+6];cv2.imwrite(D+'/msk.jpg',(np.clip(m,0,1)*255+.5).astype(np.uint8)[...,::-1],q);files.append('msk.jpg')
z=np.fromfile(D+'/o_zone.u8',np.uint8).reshape(h,w);cv2.imwrite(D+'/zone.png',z,[cv2.IMWRITE_PNG_COMPRESSION,9])
import os
json.dump(dict(files=files,hi=mx,lo=LO),open(D+'/lmout.json','w'));print('  карты света:',' '.join(f'{f}:{os.path.getsize(D+"/"+f)//1024}К' if f else '-' for f in files),'zone:%dК'%(os.path.getsize(D+'/zone.png')//1024))
