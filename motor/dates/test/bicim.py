# paketli EIGENSTRAT -> PLINK (bed/bim/fam, pedind), metin EIGENSTRAT, TGENO; kullanim: bicim.py girdi cikti [alelleri_karistir]
import numpy as np,sys,os
src,dst=sys.argv[1],sys.argv[2];kar=len(sys.argv)>3
ind=[l.split() for l in open(src+".ind") if l.strip()];snp=[l.split() for l in open(src+".snp") if l.strip()];n=len(ind);m=len(snp);rl=max(48,(n+3)//4)
raw=np.fromfile(src+".geno",np.uint8);metin=raw[:4].tobytes()!=b"GENO"
if metin:G=raw.reshape(m,n+1)[:,:n]-48;G=np.where(G==9,3,G).astype(np.uint8)
else:
    b=raw[rl:].reshape(m,rl);G=np.empty((m,n),np.uint8)
    for j in range(n):G[:,j]=(b[:,j//4]>>(6-2*(j%4)))&3
rng=np.random.default_rng(7)
if kar:
    A="ACGT"
    for r in snp:
        r[4:6]=[A[i] for i in rng.choice(4,2,replace=False)]
        if rng.random()<0.01:r[5]="N"
def sw(f):
    with open(f,"w") as o:
        for r in snp:o.write("%20s %3s %s %12s %s %s\n"%tuple(r[:6]))
def H(x):
    h=0
    for s in x:
        k=0
        for c in s.encode():k=(k*23+(c-256 if c>127 else c))&0xffffffff
        h=((h*17)&0xffffffff)^k
    return h
def iw(f):
    with open(f,"w") as o:
        for r in ind:o.write("%20s %s %10s\n"%tuple(r[:3]))
# eigenstrat
T=np.where(G==3,9,G).astype(np.uint8)+48
with open(dst+"_eig.geno","wb") as f:f.write(np.concatenate([T,np.full((m,1),10,np.uint8)],1).tobytes())
sw(dst+"_eig.snp");iw(dst+"_eig.ind")
# tgeno
rt=(m+3)//4;t=np.zeros((n,rt),np.uint8)
for j in range(n):
    g=np.zeros(rt*4,np.uint8);g[:m]=G[:,j];g=g.reshape(-1,4);t[j]=(g[:,0]<<6)|(g[:,1]<<4)|(g[:,2]<<2)|g[:,3]
h=("TGENO %7d %7d %x %x"%(n,m,H([r[0] for r in ind]),H([r[0] for r in snp]))).encode()
with open(dst+"_tg.geno","wb") as f:f.write(h+b"\0"*(48-len(h)));f.write(t.tobytes())
sw(dst+"_tg.snp");iw(dst+"_tg.ind")
# paketli (ayni alel karisimi)
h=("GENO %7d %7d %x %x"%(n,m,H([r[0] for r in ind]),H([r[0] for r in snp]))).encode();q=np.zeros((m,rl),np.uint8)
for j in range(n):q[:,j//4]|=G[:,j]<<(6-2*(j%4))
with open(dst+"_pk.geno","wb") as f:f.write(h+b"\0"*(rl-len(h)));f.write(q.tobytes())
sw(dst+"_pk.snp");iw(dst+"_pk.ind")
# plink: anc 2->0, 1->2, 0->3, 3->1
L=np.array([3,2,0,1],np.uint8);rb=(n+3)//4;p=np.zeros((m,rb),np.uint8)
for j in range(n):p[:,j//4]|=L[G[:,j]]<<(2*(j%4))
with open(dst+"_pl.bed","wb") as f:f.write(b"\x6c\x1b\x01");f.write(p.tobytes())
with open(dst+"_pl.bim","w") as f:
    for r in snp:f.write("%s\t%s\t%s\t%s\t%s\t%s\n"%(r[1],r[0],r[2],r[3],r[4],r[5]))
sx={"M":"1","F":"2"}
with open(dst+"_pl.fam","w") as f:
    for r in ind:f.write("%s %s 0 0 %s 1\n"%(r[2],r[0],sx.get(r[1],"0")))
with open(dst+"_pl.pedind","w") as f:
    for r in ind:f.write("F%s %s 0 0 %s %s\n"%(r[2][:2],r[0],sx.get(r[1],"0"),r[2]))
print(dst,n,m)
