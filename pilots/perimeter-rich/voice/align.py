import json, math
sil=[tuple(map(float,l.split())) for l in open('sil.txt')]
sc=json.load(open('lines.json'))
raw=[(si,t) for si,s in enumerate(sc) for t in s['lines']]
lines=[]; groups=[]
for si,t in raw:
    if lines and lines[-1][1].endswith(','):
        lines[-1]=(si,lines[-1][1]+' '+t); groups[-1].append(t)
    else:
        lines.append((si,t)); groups.append([t])
END=325.258
C=[(0.0,0.0)]+[s for s in sil if s[1]<END-0.01]+[(END,END)]
n=len(lines); m=len(C)
def units(t): return sum(c.isalnum() for c in t)+5*sum(t.count(p) for p in ',:')
U=[units(t) for _,t in lines]
voiced=END-sum(b-a for a,b in C[1:-1])
r=voiced/sum(U)
INF=1e18
dp=[[INF]*m for _ in range(n+1)]; bk=[[-1]*m for _ in range(n+1)]
dp[0][0]=0
for i in range(n):
    for j in range(m):
        if dp[i][j]>=INF: continue
        sk=0.0; skl=0.0
        for k in range(j+1,m):
            d=C[k][0]-C[j][1]-sk
            e=U[i]*r
            lg=math.log(max(d,0.05)/e)
            if lg>1.0: break
            c=dp[i][j]+lg*lg+4.0*skl
            if k<m-1: c-=1.0*min(C[k][1]-C[k][0],1.0)
            if c<dp[i+1][k]: dp[i+1][k]=c; bk[i+1][k]=j
            L=C[k][1]-C[k][0]; sk+=L; skl+=max(0,L-0.25)
k=m-1; cuts=[k]
for i in range(n,0,-1):
    k=bk[i][k]; cuts.append(k)
cuts=cuts[::-1]
out=[]
for i,(si,t) in enumerate(lines):
    a=C[cuts[i]][1]; b=C[cuts[i+1]][0]
    inner=[s for s in C[cuts[i]+1:cuts[i+1]]]
    out.append(dict(scene=si,text=t,a=round(a,3),b=round(b,3),inner=inner,gap_after=round(C[cuts[i+1]][1]-C[cuts[i+1]][0],3)))
    wpm=len(t.split())/(b-a)*60
    print(f"{si} {a:7.2f} {b:7.2f} {b-a:5.2f} exp {U[i]*r:5.2f} gap {out[-1]['gap_after']:.2f} in{len(inner)} wpm {wpm:4.0f} | {t}")
json.dump({'out':out,'groups':groups},open('align.json','w'),indent=1)
print('rate',r)
