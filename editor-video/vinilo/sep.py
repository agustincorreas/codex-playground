import sys,types,importlib.machinery
ta=types.ModuleType("torchaudio");ta.__spec__=importlib.machinery.ModuleSpec("torchaudio",None);sys.modules["torchaudio"]=ta
import torch,soundfile as sf
torch.set_num_threads(2)
from demucs.pretrained import get_model
from demucs.apply import apply_model
m=get_model("htdemucs");m.eval()
for v in sys.argv[1:]:
    x,sr=sf.read(f"dem/{v}.wav");x=torch.tensor(x.T,dtype=torch.float32)
    r=x.mean(0);mu,sd=r.mean(),r.std()
    with torch.no_grad(): o=apply_model(m,((x-mu)/sd)[None],shifts=0,overlap=0.25)[0]*sd+mu
    voc=o[m.sources.index("vocals")]
    sf.write(f"dem/{v}_voc.wav",voc.T.numpy(),sr,subtype="FLOAT")
    sf.write(f"dem/{v}_mus.wav",(x-voc).T.numpy(),sr,subtype="FLOAT"); print(v,"ok",flush=True)
