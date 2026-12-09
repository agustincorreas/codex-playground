"""Head positions of the two people (left = A, right = N) every 0.2 s of the source, in 1080x1920 coords -> analysis/faces.json"""
import cv2, json, subprocess, numpy as np, sys
W,H=1080,1920; STEP=0.2
det=cv2.FaceDetectorYN.create("models/yunet/yunet.onnx","",(W,H),0.5,0.3,50)
p=subprocess.Popen(["ffmpeg","-v","fatal","-i","dl/src/raw.mov","-vf",f"fps={1/STEP},scale={W}:{H}","-f","rawvideo","-pix_fmt","bgr24","-"],stdout=subprocess.PIPE)
out=[];k=0
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    fr=np.frombuffer(b,np.uint8).reshape(H,W,3)
    _,f=det.detect(fr); r={"t":round(k*STEP,2)}
    if f is not None:
        for x,y,w,h,*rest in f:
            if w<70: continue
            key="A" if x+w/2<600 else "N"
            if key not in r or w>r[key][2]: r[key]=[round(float(v),1) for v in (x,y,w,h)]
    out.append(r);k+=1
json.dump(out,open("analysis/faces.json","w"))
for key in "AN":
    v=np.array([r[key] for r in out if key in r]); print(key,len(v),"/",len(out),"median",np.median(v,0),"min",v.min(0),"max",v.max(0))
