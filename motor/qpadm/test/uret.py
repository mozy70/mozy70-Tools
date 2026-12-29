# yapay panel: suruklenme agaci + karisim, sozde-haploit ve diploit bireyler, eksik veri. PACKED, TGENO, PLINK ve metin EIGENSTRAT yazar
import numpy as np,sys,os
def ozet(ids):
    H=0
    for s in ids:
        h=0
        for c in s.encode():h=(h*23+c)&0xffffffff
        H=((H*17)&0xffffffff)^h
    return H
def yaz(on,G,snp,ind,tur):# G: M x N, 0/1/2/3
    M,N=G.shape
    if tur=='plink':
        with open(on+'.bim','w') as f:f.writelines('%s\t%s\t%g\t%d\t%s\t%s\n'%(s[1],s[0],s[2],s[3],s[4],s[5]) for s in snp)
        with open(on+'.fam','w') as f:f.writelines('%s %s 0 0 0 1\n'%(p,i) for i,x,p in ind)
        k=np.array([3,2,0,1],np.uint8)[G];r=(N+3)//4;P=np.zeros((M,r*4),np.uint8);P[:,:N]=k;B=P[:,0::4]|P[:,1::4]<<2|P[:,2::4]<<4|P[:,3::4]<<6;open(on+'.bed','wb').write(b'\x6c\x1b\x01'+B.tobytes());return
    with open(on+'.snp','w') as f:f.writelines('%s\t%s\t%g\t%d\t%s\t%s\n'%s for s in snp)
    with open(on+'.ind','w') as f:f.writelines('%s\t%s\t%s\n'%x for x in ind)
    hi,hs=ozet([x[0] for x in ind]),ozet([s[0] for s in snp])
    if tur=='eigen':
        T=np.array([48,49,50,57],np.uint8)[G];open(on+'.geno','wb').write(np.concatenate([T,np.full((M,1),10,np.uint8)],1).tobytes());return
    if tur=='packed':
        r=max(48,(N+3)//4);P=np.zeros((M,r*4),np.uint8);P[:,:N]=G;bas=b'GENO %7d %7d %x %x'%(N,M,hi,hs);bas=bas.ljust(r,b'\0')
    else:
        r=(M+3)//4;P=np.zeros((N,r*4),np.uint8);P[:,:M]=G.T;bas=(b'TGENO %7d %7d %x %x'%(N,M,hi,hs)).ljust(48,b'\0')
    B=P[:,0::4]<<6|P[:,1::4]<<4|P[:,2::4]<<2|P[:,3::4];open(on+'.geno','wb').write(bas+B.tobytes())
def main(dz,M,tohum,eksik):
    os.makedirs(dz,exist_ok=True);r=np.random.default_rng(tohum);anc=r.beta(0.8,0.8,M)
    def drift(p,F):a=np.clip(p,1e-4,1-1e-4)*(1-F)/F;b=(1-np.clip(p,1e-4,1-1e-4))*(1-F)/F;return r.beta(a,b)
    P={'Mbuti':drift(anc,.08)};ooa=drift(anc,.06);P['Han']=drift(ooa,.07);P['Onge']=drift(ooa,.1);we=drift(ooa,.05);P['WHG']=drift(we,.12);P['EHG']=drift(we*.6+P['Han']*.05+drift(we,.05)*.35,.08);bas_=drift(anc,.09);ne=drift(we*.6+bas_*.4,.03);P['Natufian']=drift(ne*.7+bas_*.3,.08);P['AnatoliaN']=drift(ne*.85+P['WHG']*.15,.03);P['CHG']=drift(we*.7+bas_*.3,.1);P['IranN']=drift(P['CHG']*.6+drift(we*.6+bas_*.4,.05)*.4,.07);P['Yamnaya']=drift(P['EHG']*.52+P['CHG']*.48,.02);P['SlabGrave']=drift(P['Han']*.8+drift(ooa,.08)*.2,.02)
    P['Hedef1']=drift(P['Yamnaya']*.35+P['AnatoliaN']*.45+P['IranN']*.2,.005);P['Hedef2']=drift(P['Yamnaya']*.25+P['AnatoliaN']*.35+P['IranN']*.3+P['SlabGrave']*.1,.005);P['Tek']=P['Hedef1']
    n=dict(Mbuti=6,Han=8,Onge=4,WHG=5,EHG=4,Natufian=5,AnatoliaN=9,CHG=2,IranN=5,Yamnaya=8,SlabGrave=6,Hedef1=5,Hedef2=3,Tek=1);G=[];ind=[];adlar=list(P)
    for k,a in enumerate(adlar):
        for i in range(n[a]):
            hap=(a in('WHG','EHG','CHG','IranN','Natufian','Tek') or (i%2 and a in('Yamnaya','AnatoliaN')));q=P[a]
            g=(r.random(M)<q)*2 if hap else (r.random(M)<q).astype(int)+(r.random(M)<q);m=r.random(M)<(r.uniform(0,eksik) if a not in('Mbuti','Han') else 0.002);g=g.astype(np.uint8);g[m]=3;G.append(g);ind.append(('%s_%d'%(a,i+1),'MF'[i%2],a))
    G=np.array(G).T;sira=r.permutation(G.shape[1]);G=G[:,sira];ind=[ind[i] for i in sira];L=np.array([249,243,198,191,181,171,159,146,141,135,135,133,115,107,102,90,83,80,59,64,48,51,155,59],float);nc=np.maximum(20,(M*L/L.sum()).astype(int));nc[0]+=M-nc.sum();snp=[]
    for c in range(24):
        pos=np.sort(r.choice(int(L[c]*1e6),nc[c],replace=False)+1);cm=pos*1.2e-8*(1+0.2*np.sin(pos/2e7))
        for p,x in zip(pos,cm):
            a=['AG','CT','AC','GT','CG','AT'][r.integers(6)];snp.append(('rs%d'%(len(snp)+1),str(c+1),round(float(x),6),int(p),a[0],a[1]))
    for t in('packed','tgeno','plink','eigen'):yaz(os.path.join(dz,t),G,snp,ind,t)
main(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]))
