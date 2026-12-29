import numpy as np,json,subprocess,sys,os,hashlib,random
sys.argv=['x','/tmp/qp/bos','10','1','0'];exec(open('/home/claude/motor/qpadm/test/uret.py').read().rsplit('main(',1)[0])
CLI=os.environ.get('CLI','/home/claude/motor/ams/test/ams_cli');D='/tmp/qp/a/';W='/tmp/qp/ams/';os.makedirs(W,exist_ok=True);IP=os.environ.get('IP','3');kot=0
E={'packed':('.geno','.snp','.ind'),'tgeno':('.geno','.snp','.ind'),'eigenstrat':('.geno','.snp','.ind'),'plink':('.bed','.bim','.fam')};ONK=dict(packed='packed',tgeno='tgeno',eigenstrat='eigen',plink='plink')
def kos(files,cmds):
    c=subprocess.run([CLI,IP],input='\n'.join(['F\t'+f for f in files]+[json.dumps(x) for x in cmds])+'\n',capture_output=True,text=True)
    if c.returncode or c.stderr:print('CIKIS',c.returncode,c.stderr[:3000])
    return [x for x in map(json.loads,c.stdout.splitlines()) if x['t'] in('res','err')]
def sil(*f):
    for x in f:
        if os.path.exists(x):os.remove(x)
md=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()
def de(ad,k,ek=''):
    global kot
    if not k:kot+=1
    print('GECTI' if k else 'KALDI',ad,ek if not k else '')
tok=lambda f:[l.split() for l in open(f)]
snp=[(x[0],x[1],float(x[2]),int(x[3]),x[4],x[5]) for x in tok(D+'eigen.snp')];ind=[tuple(x) for x in tok(D+'eigen.ind')];G=np.frombuffer(open(D+'eigen.geno','rb').read(),np.uint8).reshape(len(snp),-1)[:,:-1]-48;G=np.where(G==9,3,G).astype(np.uint8);M,N=G.shape
def oku(on,t):
    if t=='plink':
        b=np.frombuffer(open(on+'.bed','rb').read()[3:],np.uint8);S=tok(on+'.bim');I=tok(on+'.fam');n=len(I);b=b.reshape(len(S),-1);g=np.zeros((len(S),b.shape[1]*4),np.uint8)
        for k in range(4):g[:,k::4]=np.array([2,3,1,0],np.uint8)[(b>>(2*k))&3]
        return g[:,:n],[(s[1],s[0],s[2],s[3],s[4],s[5]) for s in S],[(i[1],{'1':'M','2':'F'}.get(i[4],'U'),i[0]) for i in I]
    b=np.frombuffer(open(on+'.geno','rb').read(),np.uint8);S=tok(on+'.snp');I=[tuple(x) for x in tok(on+'.ind')];b=b.reshape(len(S),-1)[:,:-1]-48;return np.where(b==9,3,b).astype(np.uint8),[tuple(s) for s in S],I
# 1) donusumler: her bicimden her bicime; .geno / .bed bayt bayt ayni
for a in E:
    for b in E:
        A=[D+ONK[a]+u for u in E[a]];B=[W+'d_'+a+'_'+b+u for u in E[b]];sil(*B);r=kos(A+B,[dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2),out=dict(geno=3,snp=4,ind=5),fmt=b)])[0]
        ok=r['t']=='res' and md(B[0])==md(D+ONK[b]+E[b][0]) and [x[:2]+[float(x[2])]+x[3:] for x in tok(B[1])]==[x[:2]+[float(x[2])]+x[3:] for x in tok(D+ONK[b]+E[b][1])];de('donusum %s -> %s'%(a,b),ok,r)
# 2) birey secme (rastgele alt kume, sira korunur) ve otozom
rs=np.random.default_rng(5)
for a in E:
    for b in('packed','tgeno','plink','eigenstrat'):
        sec=sorted(rs.choice(N,37,replace=False).tolist());B=[W+'s_'+a+'_'+b+u for u in E[b]];sil(*B);r=kos([D+ONK[a]+u for u in E[a]]+B,[dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2),out=dict(geno=3,snp=4,ind=5),fmt=b,sel=sec,auto_only=True)])[0];oto=np.array([int(s[1])<=22 for s in snp]);yaz(W+'ref',G[oto][:,sec],[s for s in snp if int(s[1])<=22],[ind[i] for i in sec],dict(packed='packed',tgeno='tgeno',plink='plink',eigenstrat='eigen')[b]);de('secim %s -> %s'%(a,b),r['t']=='res' and md(B[0])==md(W+'ref'+E[b][0]),r)
# 3) set birlestirme: gelen set karisik sirali, alelleri kismen ters, bir kismi uyumsuz / ters iplikli, fazladan SNP'ler, bir kismi eksik, monomorf (0 alel); PLINK hakem
k=20;p=list(range(M));sel=[i for i in p if rs.random()<0.8];q=sel[:];sG=[];sS=[];uy=set();ip_={'A':'T','T':'A','C':'G','G':'C'};mono=set()
for i in q:
    s=snp[i];g=G[i,N-k:].copy();a1,a2=s[4],s[5];u=rs.random()
    if u<0.3:a1,a2=a2,a1;g=np.where(g==3,3,2-np.minimum(g,2)).astype(np.uint8)
    elif u<0.35:x=[z for z in 'ACGT' if z not in(a1,a2)];a2=x[0];uy.add(i)
    elif u<0.4 and {a1,a2} not in({'A','T'},{'C','G'}):a1,a2=ip_[a1],ip_[a2];uy.add(i)
    if i not in uy and not np.any((g==0)|(g==1)):a2='0' if a2 in(s[4],s[5]) else a2;mono.add(i)
    elif i not in uy and not np.any((g==2)|(g==1)):a1='0';mono.add(i)
    sS.append((s[0],s[1],s[2],s[3],a1,a2));sG.append(g)
for z in range(500):sS.append(('ek%d'%z,str(1+z%22),0.0,199000000+z,'A','G'));sG.append(rs.integers(0,3,k).astype(np.uint8))
o=sorted(range(len(sS)),key=lambda i:(int(sS[i][1]),sS[i][3]));sS=[sS[i] for i in o];sG=np.array([sG[i] for i in o]);ti=[('Y_'+x[0],x[1],x[2]) for x in ind[N-k:]]
for t in E:yaz(W+'base_'+ONK[t],G[:,:N-k],snp,ind[:N-k],ONK[t]);yaz(W+'gel_'+ONK[t],sG,sS,ti,ONK[t])
kar=rs.permutation(len(sS));yaz(W+'gelk_eigen',sG[kar],[sS[i] for i in kar],ti,'eigen');yaz(W+'gelk_tgeno',sG[kar],[sS[i] for i in kar],ti,'tgeno');yaz(W+'gelk_plink',sG[kar],[sS[i] for i in kar],ti,'plink')
ad=set(s[0] for s in snp);open(W+'cik.txt','w').write('\n'.join([snp[i][0] for i in uy]+['ek%d'%z for z in range(500)])+'\n');pl=lambda *a:subprocess.run(['plink1.9','--allow-no-sex','--keep-allele-order']+list(a),capture_output=True,text=True)
pl('--bfile',W+'gel_plink','--exclude',W+'cik.txt','--make-bed','--out',W+'gel2');r=pl('--bfile',W+'base_plink','--bmerge',W+'gel2','--indiv-sort','0','--make-bed','--out',W+'hakem');print(r.stdout.splitlines()[-3:])
HG,HS,HI=oku(W+'hakem','plink');pid={s[0]:i for i,s in enumerate(HS)};sr=[pid[s[0]] for s in snp]
for a in E:
    for g in('gel_'+ONK[a],'gelk_tgeno','gelk_plink','gelk_eigen'):
        ga='plink' if g.endswith('plink') else('packed' if g.endswith('packed') else 'tgeno')
        for b in('plink','tgeno') if g=='gel_'+ONK[a] else('plink',):
            B=[W+'m'+u for u in E[b]];sil(*B);r=kos([W+'base_'+ONK[a]+u for u in E[a]]+[W+g+u for u in E[ga]]+B,[dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2),sets=[dict(geno=3,snp=4,ind=5)],out=dict(geno=6,snp=7,ind=8),fmt=b)])[0]
            if b!='plink':
                C=[W+'mm'+u for u in E['plink']];sil(*C);kos(B+C,[dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2),out=dict(geno=3,snp=4,ind=5),fmt='plink')]);X=oku(W+'mm','plink')
            else:X=oku(W+'m','plink')
            fr=0;alel=0
            for i in range(M):
                h=HG[sr[i]];x=X[0][i];hs=HS[sr[i]]
                if (hs[4],hs[5])==(X[1][i][4],X[1][i][5]):fr+=int((h!=x).sum())
                elif (hs[5],hs[4])==(X[1][i][4],X[1][i][5]):fr+=int((np.where(h==3,3,2-np.minimum(h,2))!=x).sum())
                else:alel+=1
            de('birlestirme %s + %s -> %s (PLINK 1.9)'%(a,g,b),r['t']=='res' and fr==0 and alel==0 and [x[0] for x in X[2]]==[x[0] for x in HI],(fr,alel,r))
print({k:v for k,v in r['r'].items() if k!='secs'},'beklenen uyumsuz',len(uy))
# 4) kitle birlestirme, yerinde ekleme, geri alma
KT=[dict(f=3+i,id=x[0],sex=x[1],pop=x[2]) for i,x in enumerate(ind[N-3:])];K='/tmp/qp/kit/'
for a in E:
    for b in E:
        B=[W+'k'+u for u in E[b]];sil(*B);r=kos([K+ONK[a]+u for u in E[a]]+[K+'k%d.kit'%i for i in range(3)]+B,[dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2,kits=KT),out=dict(geno=6,snp=7,ind=8),fmt=b)])[0];de('kit ekleme %s -> %s'%(a,b),r['t']=='res' and md(B[0])==md(D+ONK[b]+E[b][0]),r)
import shutil
for u in E['tgeno']:shutil.copy(K+'tgeno'+u,W+'yer'+u)
es=[md(W+'yer'+u) for u in E['tgeno']];sil(W+'geri.json');Y=[W+'yer'+u for u in E['tgeno']]+[K+'k%d.kit'%i for i in range(3)]+[W+'geri.json'];r=kos(Y,[dict(cmd='append',id=1,files=dict(geno=0,snp=1,ind=2,kits=KT),undo=6)])[0];de('yerinde ekleme',r['t']=='res' and md(Y[0])==md(D+'tgeno.geno') and [tuple(x) for x in tok(Y[2])]==ind,r);r=kos(Y,[dict(cmd='append',id=1,files=dict(geno=0,snp=1,ind=2,kits=KT),undo=6)])[0];de('ayni kimlik reddi',r['t']=='err' and md(Y[0])==md(D+'tgeno.geno'),r);r=kos(Y,[dict(cmd='undo',id=1,files=dict(geno=0,snp=1,ind=2),undo=6)])[0];de('geri alma',r['t']=='res' and [md(W+'yer'+u) for u in E['tgeno']]==es,r)
print('SONUC','TAMAM' if not kot else 'KALDI %d'%kot)
