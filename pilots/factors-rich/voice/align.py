# Aligns the take's sentences to its silences: picks, in order, one silence per sentence boundary
# so that each sentence's span fits its length in letters, preferring long silences.
import json, re, subprocess, sys, math
take, lines_json, out = sys.argv[1:4]
scenes = json.load(open(lines_json))
r = subprocess.run(['ffmpeg','-nostats','-i',take,'-af','silencedetect=noise=-45dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',r)]; en=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',r)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',take],capture_output=True,text=True).stdout)
sil=list(zip(st,en))
if sil and sil[0][0] < 0.05: lead=sil.pop(0)[1]
else: lead=0.0
if sil and sil[-1][1] > dur-0.05: tail=sil.pop()[0]
else: tail=dur
sents=[]  # (scene index, line index, text)
for si,s in enumerate(scenes):
  for li,l in enumerate(s['lines']):
    for t in re.findall(r'[^.!?]+[.!?]+', l['t']): sents.append((si,li,t.strip()))
def weight(t):
  w=re.sub(r'[^a-z ]','',t.lower()); return len(w.replace(' ',''))+ 2.0*len(w.split())
W=[weight(t) for _,_,t in sents]; N=len(sents); M=len(sil)
k=(tail-lead-sum(e-s for s,e in sil))/sum(W)
INF=1e18
# dp[i][j]: sentence i ends at silence j (j index into sil), i in 0..N-2
def cost(a,b,w):  # a: speech start, b: speech end
  d=b-a; 
  if d<=0.15: return INF
  return (math.log(d/(k*w)))**2*w/10
starts=[lead]+[e for s,e in sil]; ends=[s for s,e in sil]+[tail]
dp=[[INF]*(M+1) for _ in range(N)]; bk=[[-1]*(M+1) for _ in range(N)]
for j in range(M): dp[0][j]=cost(lead,sil[j][0],W[0]) - 3*(sil[j][1]-sil[j][0])
for i in range(1,N):
  for j in range(i,M+1):
    best=INF;bj=-1
    for p in range(i-1,j):
      if dp[i-1][p]>=INF: continue
      c=dp[i-1][p]+cost(sil[p][1], ends[j], W[i]) - (3*(sil[j][1]-sil[j][0]) if j<M else 0)
      if c<best: best,bj=c,p
    if i==N-1 and j!=M: best=INF
    dp[i][j]=best; bk[i][j]=bj
j=M; picks=[]
for i in range(N-1,0,-1):
  p=bk[i][j]; picks.append(p); j=p
picks=picks[::-1]
res=[]; a=lead
for i,(si,li,t) in enumerate(sents):
  b = sil[picks[i]][0] if i<N-1 else tail
  res.append({'scene':si,'line':li,'text':t,'a':round(a,3),'b':round(b,3)})
  if i<N-1: a=sil[picks[i]][1]
used=set(picks); unused=[round(e-s,2) for n,(s,e) in enumerate(sil) if n not in used]
usedd=sorted(round(sil[p][1]-sil[p][0],2) for p in picks)
print('k',round(k,4),'silences',M,'unused durs',sorted(unused),'shortest used',usedd[:8])
json.dump(res,open(out,'w'),indent=0)
