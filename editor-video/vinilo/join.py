import numpy as np,soundfile as sf,librosa
for v,D,(a0,a1),bs in(("B",160,(170.2,171.45),[189.97]),("A",228,(250.5,253.9),np.arange(274.60,274.75,.03))):
    m,sr=sf.read(f"dem/{v}_mus.wav");m=m.mean(1);H=480
    M=np.log(librosa.feature.melspectrogram(y=m.astype("f4"),sr=sr,n_fft=2048,hop_length=H,n_mels=64)+1e-4);C=lambda t:int(round((t-D)*sr/H));r=[]
    f=lambda t:(lambda A:A-A.mean(1,keepdims=True))(M[:,C(t)-120:C(t)+40])
    for b in bs:
        B=f(b)
        for a in np.arange(a0,a1,.01): A=f(a);r.append((round(float((A*B).sum()/np.sqrt((A*A).sum()*(B*B).sum())),3),round(a,2),round(float(b),2)))
    r.sort(reverse=True);print(v,r[:8])
