#!/usr/bin/env python3
# Test verisi ureteci: ornek paketli .geno dosyalarindan turetilmis setler.
# Kimlikler degismez (baslik ozetleri ayni kalir); yalniz genotipler ve etiketler degisir.
import numpy as np, os, shutil
SRC_A="/home/claude/ext/dates4010/example/data/family_10gen_23_packed"
SRC_B="/home/claude/ext/dates4010/example/data/family_10gen_23_packed"
OUT="/home/claude/motor/dates/test/veri"
os.makedirs(OUT,exist_ok=True)
def read_ind(p):
    return [l.split() for l in open(p+".ind") if l.strip()]
def write_ind(p,rows):
    with open(p+".ind","w") as f:
        for r in rows: f.write("%20s %s %10s\n"%(r[0],r[1],r[2]))
def read_geno(p,nind):
    raw=np.fromfile(p+".geno",dtype=np.uint8)
    rlen=max(48,(nind*2+7)//8)
    nsnp=raw.size//rlen-1
    hdr=raw[:rlen].copy()
    body=raw[rlen:].reshape(nsnp,rlen)
    G=np.empty((nsnp,nind),dtype=np.uint8)
    for j in range(nind):
        G[:,j]=(body[:,j//4]>>(6-2*(j%4)))&3
    return hdr,G,rlen
def write_geno(p,hdr,G,rlen):
    nsnp,nind=G.shape
    body=np.zeros((nsnp,rlen),dtype=np.uint8)
    for j in range(nind):
        body[:,j//4]|=(G[:,j].astype(np.uint8)<<(6-2*(j%4)))
    # kullanilmayan bitler: orijinal dosyada 0; eksik kodu 3 yalniz var olan bireylerde
    with open(p+".geno","wb") as f:
        f.write(hdr.tobytes()); f.write(body.tobytes())
def pseudo_haploid(G,cols,rng):
    for j in cols:
        g=G[:,j]; het=(g==1)
        G[het,j]=np.where(rng.random(het.sum())<0.5,0,2)
def mask(G,j,rate,rng):
    m=rng.random(G.shape[0])<rate
    G[m,j]=3
def make(name,src,geno_fn=None,relabel=None):
    rows=read_ind(src); nind=len(rows)
    hdr,G,rlen=read_geno(src,nind)
    if geno_fn: geno_fn(G,rows)
    if relabel:
        for r in rows:
            if r[0] in relabel: r[2]=relabel[r[0]]
    p=os.path.join(OUT,name)
    write_geno(p,hdr,G,rlen); write_ind(p,rows)
    if not os.path.exists(p+".snp"): os.symlink(src+".snp",p+".snp")
    cnt={}
    for r in rows: cnt[r[2]]=cnt.get(r[2],0)+1
    print(name,dict(sorted(cnt.items())))
rowsA=read_ind(SRC_A)
ids=lambda lab:[r[0] for r in rowsA if r[2]==lab]
idx=lambda lab:[i for i,r in enumerate(rowsA) if r[2]==lab]
T=ids("Simulation"); FR=ids("French"); YO=ids("Yoruba")
tI=idx("Simulation"); frI=idx("French"); yoI=idx("Yoruba")
# A0: ornek veri + etiket cesitlemeleri (genotip ayni)
rel={T[3]:"One"}
rel.update({i:"FrenchA" for i in FR[:14]}); rel.update({i:"FrenchB" for i in FR[14:]})
rel.update({i:"YorubaA" for i in YO[:10]}); rel.update({i:"YorubaB" for i in YO[10:]})
make("A0_labels",SRC_A,relabel=rel)
rel={i:"Fr2" for i in FR[:2]}; rel.update({i:"Yo2" for i in YO[:2]})
rel.update({i:"FrTarget" for i in FR[21:]}); rel.update({i:"FrRef" for i in FR[2:21]})
make("A0_small_neg",SRC_A,relabel=rel)
# A1: hedefler sozde-haploid
def f1(G,rows):
    rng=np.random.default_rng(101); pseudo_haploid(G,tI,rng)
make("A1_ph_targets",SRC_A,geno_fn=f1,relabel={T[3]:"OnePH"})
# A2: herkes sozde-haploid
def f2(G,rows):
    rng=np.random.default_rng(102); pseudo_haploid(G,range(G.shape[1]),rng)
make("A2_ph_all",SRC_A,geno_fn=f2)
# A3: dusuk kapsam: hedefler sozde-haploid + bireye ozgu eksik orani
RATES=[0.0,0.5,0.8,0.9,0.95,0.99,0.999,0.9999,0.0,0.0]
def f3(G,rows):
    rng=np.random.default_rng(103); pseudo_haploid(G,tI,rng)
    for k,j in enumerate(tI): mask(G,j,RATES[k],rng)
rel={T[3]:"LC90",T[5]:"LC99",T[6]:"LC999",T[7]:"LC9999",T[8]:"Rest",T[9]:"Rest"}
rel.update({T[0]:"LCmix",T[1]:"LCmix",T[2]:"LCmix",T[4]:"LCmix"})
make("A3_lowcov",SRC_A,geno_fn=f3,relabel=rel)
# A3b: ayni genotip, <100 SNP'li birey havuzun icinde
rel={t:"LCpool" for t in T}
make("A3b_lowcov_pool",SRC_A,geno_fn=f3,relabel=rel)
# A4: kaynaklarda farkli eksik oranlari (diploid)
def f4(G,rows):
    rng=np.random.default_rng(104)
    for j in frI: mask(G,j,0.30,rng)
    for j in yoI: mask(G,j,0.60,rng)
make("A4_src_missing",SRC_A,geno_fn=f4)
# A5: "antik" senaryo: herkes sozde-haploid; French %50, Yoruba %70, hedefler %60 eksik
def f5(G,rows):
    rng=np.random.default_rng(105); pseudo_haploid(G,range(G.shape[1]),rng)
    for j in frI: mask(G,j,0.50,rng)
    for j in yoI: mask(G,j,0.70,rng)
    for j in tI: mask(G,j,0.60,rng)
make("A5_ancient_like",SRC_A,geno_fn=f5,relabel={T[3]:"OneAnc"})
# B0: v753 ornek verisi (22 kromozom), degismeden
make("B0_v753",SRC_B)
# A0_one: tek diploid hedef, kaynaklar tam
make("A0_one",SRC_A,relabel={T[3]:"One"})
