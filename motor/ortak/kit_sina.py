# kit bireyleri: son 3 bireyi cikarilmis set + kit dosyalari ile tam setin sonuclari ayni olmali (uc motor, dort bicim)
import numpy as np,json,subprocess,sys,os
sys.argv=['x','/tmp/qp/bos','10','1','0'];exec(open('/home/claude/motor/qpadm/test/uret.py').read().rsplit('main(',1)[0])
D='/tmp/qp/a/';K='/tmp/qp/kit/';os.makedirs(K,exist_ok=True)
snp=[(x[0],x[1],float(x[2]),int(x[3]),x[4],x[5]) for x in(l.split() for l in open(D+'eigen.snp'))];ind=[tuple(l.split()) for l in open(D+'eigen.ind')]
G=np.frombuffer(open(D+'eigen.geno','rb').read(),np.uint8).reshape(len(snp),-1)[:,:-1]-48;G=np.where(G==9,3,G).astype(np.uint8);N=len(ind);k=3;M=len(snp)
for t in('packed','tgeno','plink','eigen'):yaz(K+t,G[:,:N-k],snp,ind[:N-k],t)
r=(M+3)//4
for i in range(k):
    P=np.zeros(r*4,np.uint8);P[:M]=G[:,N-k+i];open(K+'k%d.kit'%i,'wb').write((P[0::4]<<6|P[1::4]<<4|P[2::4]<<2|P[3::4]).tobytes())
def kos(cli,files,cmds,ip='2'):
    c=subprocess.run([cli,ip],input='\n'.join(['F\t'+f for f in files]+[json.dumps(x) for x in cmds])+'\n',capture_output=True,text=True);assert not c.returncode,c.stderr[:2000]
    return [x for x in map(json.loads,c.stdout.splitlines()) if x['t'] in('res','err','qm','bres')]
def ay(x):
    if isinstance(x,dict):return {k:ay(v) for k,v in x.items() if not(k.startswith('t_') or k in('secs','t','sec','name','files_name','times','geno_mb','bytes','mb','total_bytes'))}
    if isinstance(x,list):return [ay(v) for v in x]
    return x
def fark(a,b,y=''):
    if type(a)!=type(b):return y+' tur'
    if isinstance(a,dict):
        for q in a:
            if q not in b:return y+'/'+q+' yok'
            f=fark(a[q],b[q],y+'/'+q)
            if f:return f
        return ''
    if isinstance(a,list):
        if len(a)!=len(b):return y+' boy'
        for i,(p,q) in enumerate(zip(a,b)):
            f=fark(p,q,y+'[%d]'%i)
            if f:return f
        return ''
    return '' if a==b else '%s: %r / %r'%(y,a,b)
et=[x[2] for x in ind];lab=lambda *p:[i for i,e in enumerate(et) if e in p];sonlab=[x[2] for x in ind[N-k:]];print('kit bireyleri',ind[N-k:])
E={'packed':('.geno','.snp','.ind'),'tgeno':('.geno','.snp','.ind'),'eigen':('.geno','.snp','.ind'),'plink':('.bed','.bim','.fam')};kot=0
KT=[dict(f=3+i,id=x[0],sex=x[1],pop=x[2]) for i,x in enumerate(ind[N-k:])]
for t in E:
    A=[D+t+u for u in E[t]];B=[K+t+u for u in E[t]]+[K+'k%d.kit'%i for i in range(k)];fa=dict(geno=0,snp=1,ind=2);fb=dict(fa,kits=KT)
    pop=list(dict.fromkeys(et));pj=[dict(n=p,i=lab(p)) for p in pop];pn={p:i for i,p in enumerate(pop)};sag=['Mbuti','Onge','WHG','Natufian','CHG','Han'];kay=[p for p in sonlab if p not in sag][:1]+['AnatoliaN','Yamnaya'];kay=[p for p in dict.fromkeys(kay) if p not in('Hedef1',)]
    qp=lambda f:[dict(cmd='panel',id=1,files=f),dict(cmd='qpadm',id=2,files=f,pops=pj,models=[dict(k='1',t=pn['Hedef1'],l=[pn[x] for x in kay],r=[pn[x] for x in sag])],maxmiss=0.2),dict(cmd='qpadm',id=3,files=f,allsnps=True,pops=pj,models=[dict(k='1',t=pn['Hedef1'],l=[pn[x] for x in kay],r=[pn[x] for x in sag])])]
    lk='fam' if t=='plink' else 'ind';tid=[ind[i][0] for i in lab(sonlab[0])];ky=[p for p in('AnatoliaN','Yamnaya','Han') if p!=sonlab[0] and p not in sonlab][:1]+[sonlab[1] if sonlab[1]!=sonlab[0] else 'Mbuti']
    da=lambda f:[dict(cmd='labels',id=1,files=f,label_kind=lk,popmap=None),dict(cmd='prep',id=2,key='k',files=f,numchrom=22,nochrom=None,unit='auto',checkmap=True,snp_type='all',label_kind=lk,popmap=None,fst=True,fst_thr=0.005,srcA=ky[0],srcB=ky[1],target_ids=tid,tname='T'),dict(cmd='run',id=3,key='k',mode='both',samecoeffs=False,binsize='0.001',maxdis='1.0',qbin=10,loval='0.45',afffit=True,mesh_limit=1e8,files=False,keep_jk=False,fid='f')]
    rf=['Mbuti','Han','AnatoliaN'];tg=[i for i in lab(*sonlab) if et[i] not in rf][:8];co=lab(*rf)+tg;ro=[rf.index(et[i]) for i in lab(*rf)]+[-1]*len(tg)
    ad=lambda f:[dict(cmd='labels',id=1,files=f,label_kind=lk,popmap=None),dict(cmd='prep',id=2,key='k',files=f,label_kind=lk,popmap=None,cols=co,roles=ro,flt=dict(numchrom=22,geno=0.5,maf=0.02,ld=None,ploidy='auto',hetThr=0.01,block=dict(cM=5,Mb=5),refOnly=True),same=True),dict(cmd='run',id=3,key='k',mode='sup',K=3,o=dict(seeds=[1],refQ='pure',tol=1e-4,maxIter=5000))]
    for m,c,cl in(('qpAdm',qp,'qpadm/test/qpa_cli'),('DATES',da,'dates/test/dates_cli'),('ADMIXTURE',ad,'admixture/test/admx_cli')):
        a=kos('/home/claude/motor/'+cl,A,c(fa));b=kos('/home/claude/motor/'+cl,B,c(fb));h=[x.get('msg') for x in a+b if x['t']=='err'];a=ay(a);b=ay(b)
        for x in a+b:
            if isinstance(x.get('r'),dict):x['r'].pop('nind0',None);x['r'].pop('kind',None) if m=='qpAdm' else 0;[x['r'].pop(z,None) for z in('stats',)]
        f=fark(a,b);kot+=bool(f or h);print('%-10s %-8s %s %s ileti %d'%(m,t,'AYNI' if not f else 'FARK '+f,h or '',len(a)))
print('SONUC','TAMAM' if not kot else 'KALDI %d'%kot)
