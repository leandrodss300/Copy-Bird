from pathlib import Path
import subprocess, numpy as np, base64, json
root=Path(__file__).resolve().parents[1]
profiles={}
sr=48000
fft=2048
hz=30
hop=sr//hz
win=np.blackman(fft)
freq=np.fft.rfftfreq(fft,1/sr)[:-1]
low=freq<150
mid=(freq>=150)&(freq<1500)
for file in sorted((root/"musicas").glob("fase[123].mp3")):
 data=subprocess.check_output(["ffmpeg","-v","error","-i",str(file),"-ac","1","-ar",str(sr),"-f","f32le","-"])
 pcm=np.frombuffer(data,dtype="<f4")
 padded=np.pad(pcm,(fft//2,fft//2))
 count=(len(pcm)+hop-1)//hop
 prev=np.zeros(fft//2)
 output=np.zeros((count,2),dtype=np.uint8)
 for start in range(0,count,256):
  idx=np.arange(start,min(start+256,count))*hop
  frames=padded[idx[:,None]+np.arange(fft)[None,:]]
  spec=np.abs(np.fft.rfft(frames*win,axis=1)[:,:-1])/fft
  for j,m in enumerate(spec,start):
   prev=.64*prev+.36*m
   db=20*np.log10(np.maximum(prev,1e-10))
   v=np.clip((db+100)*255/70,0,255)
   output[j,0]=round(v[low].mean()*.7+v[mid].mean()*.3)
   output[j,1]=round(v[:11][low[:11]].max())
 profiles[file.name]=base64.b64encode(output.tobytes()).decode()
 print(file.name, count, "samples", "max energy",output[:,0].max(),flush=True)
(root/"data/rhythm-data.js").write_text("/* Offline fallback: features from bundled MP3s, 30 samples/sec. */\nwindow.COPY_BIRD_RHYTHM = "+json.dumps({"hz":hz,"tracks":profiles},separators=(",",":"))+";\n",encoding="utf-8")
