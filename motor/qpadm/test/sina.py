import json,subprocess,sys,os,math,hashlib,time
D=os.path.dirname(os.path.abspath(__file__));CLI=os.environ.get('CLI',D+'/qpa_cli');ON=os.environ.get('ON','').split()
R=['Mbuti','Onge','WHG','EHG','Natufian','CHG','Han'];SAG=['Mbuti','Onge','WHG','Natufian','CHG','Han','EHG']
def M(t,l,r):return dict(t=t,l=l,r=r)
def sen():
    S=[];ana=['Hedef1','Hedef2','Tek','Yamnaya','AnatoliaN','IranN','SlabGrave']+SAG
    mods=[M('Hedef1',['Yamnaya','AnatoliaN','IranN'],SAG),M('Hedef2',['Yamnaya','AnatoliaN','IranN','SlabGrave'],SAG),M('Hedef1',['Yamnaya','AnatoliaN'],SAG),M('Tek',['Yamnaya','AnatoliaN','IranN'],SAG),M('Hedef2',['Yamnaya'],SAG),M('Hedef1',['Yamnaya','AnatoliaN','IranN','SlabGrave','WHG'],['Mbuti','Han','Onge','EHG','Natufian','CHG']),M('Hedef1',['IranN','SlabGrave'],['Mbuti','Han','Onge'])]
    for p in('packed','tgeno','plink'):S.append(dict(ad='f2_'+p,cmd='qpadm',prefix=p,pops=ana,models=mods))
    S.append(dict(ad='f2_adjF',cmd='qpadm',prefix='packed',pops=ana,models=mods[:4],adj=False));S.append(dict(ad='f2_bl0.1',cmd='qpadm',prefix='packed',pops=ana,models=mods[:4],blgsize=0.1));S.append(dict(ad='f2_bl4e6',cmd='qpadm',prefix='packed',pops=ana,models=mods[:4],blgsize=4e6))
    for mm in(0.05,0.2,1):S.append(dict(ad='f2_mm%g'%mm,cmd='qpadm',prefix='packed',pops=ana,models=mods[:4],maxmiss=mm))
    for p in('packed','tgeno','plink'):S.append(dict(ad='as_'+p,cmd='qpadm',prefix=p,pops=ana,models=mods[:6 if p=='packed' else 2],allsnps=True))
    a,b=['Hedef1','Hedef2','WHG','Yamnaya'],['Mbuti','Han','AnatoliaN','CHG'];t=list(dict.fromkeys(a+b))
    S.append(dict(ad='f3',cmd='fstat',stat='f3',prefix='packed',pops=t,p1=['Mbuti'],p2=a,p3=['Han','AnatoliaN','CHG']));S.append(dict(ad='f3_mm',cmd='fstat',stat='f3',prefix='packed',pops=t,p1=['Mbuti'],p2=a,p3=['Han','AnatoliaN','CHG'],maxmiss=0.3))
    S.append(dict(ad='f3admix',cmd='fstat',stat='f3admix',prefix='packed',pops=t,p1=['Hedef1','Hedef2','Yamnaya','Han'],p2=['WHG','CHG'],p3=['AnatoliaN','Mbuti']))
    q=dict(p1=['Hedef1','Yamnaya'],p2=['Hedef2','WHG'],p3=['AnatoliaN','CHG'],p4=['Mbuti','Han'])
    for st in('f4','f4geno','d'):S.append(dict(ad=st,cmd='fstat',stat=st,prefix='tgeno' if st=='d' else 'packed',pops=t,**q))
    S.append(dict(ad='f4_ortak',cmd='fstat',stat='f4',prefix='packed',pops=t,p1=['Hedef1'],p2=['Hedef2','WHG'],p3=['Hedef1','WHG'],p4=['Mbuti']))
    dip=['Hedef1','Hedef2','Yamnaya','AnatoliaN','Han','Mbuti'];S.append(dict(ad='fst',cmd='fstat',stat='fst',prefix='packed',pops=dip,p1=dip[:3],p2=dip[3:]));S.append(dict(ad='fst_adjF',cmd='fstat',stat='fst',prefix='packed',pops=t+['Onge'],p1=a,p2=b+['Onge'],adj=False));S.append(dict(ad='fst_mm',cmd='fstat',stat='fst',prefix='packed',pops=t+['Onge'],p1=a,p2=b+['Onge'],adj=False,maxmiss=0.4));S.append(dict(ad='fst_adj',cmd='fstat',stat='fst',prefix='packed',pops=t,p1=a,p2=b))
    return S
UZ=dict(plink=('.bed','.bim','.fam'))
def kos(dz,S,ip=0):
    giris=[];no={};cev=[]
    for k,s in enumerate(S):
        f=[]
        for u in UZ.get(s['prefix'],('.geno','.snp','.ind')):
            y=dz+'/'+s['prefix']+u
            if y not in no:no[y]=len(no);giris.append('F\t'+y)
            f.append(no[y])
        et=[(x.split()[0] if s['prefix']=='plink' else x.split()[2]) for x in open(dz+'/'+s['prefix']+('.fam' if s['prefix']=='plink' else '.ind'))];pn={p:i for i,p in enumerate(s['pops'])}
        m=dict(cmd=s['cmd'],id=k+1,files=dict(geno=f[0],snp=f[1],ind=f[2]),pops=[dict(n=p,i=[i for i,e in enumerate(et) if e==p]) for p in s['pops']],maxmiss=s.get('maxmiss',0),blgsize=s.get('blgsize',0.05),adjust_pseudohaploid=s.get('adj',True),allsnps=s.get('allsnps',False))
        if 'models' in s:m['models']=[dict(k=str(i),t=pn[x['t']],l=[pn[y] for y in x['l']],r=[pn[y] for y in x['r']]) for i,x in enumerate(s['models'])]
        if 'stat' in s:
            m['stat']=s['stat']
            for a in('p1','p2','p3','p4'):
                if a in s:m[a]=[pn[y] for y in s[a]]
        giris.append(json.dumps(m))
    t=time.time();c=subprocess.run(ON+[CLI,str(ip)],input='\n'.join(giris)+'\n',capture_output=True,text=True)
    if c.returncode or c.stderr:print('CIKIS',c.returncode,c.stderr[:3000])
    print('motor suresi %.2f sn'%(time.time()-t));return [json.loads(x) for x in c.stdout.splitlines()]
def sy(x):
    if x is None or x in('NA','NaN','@NaN'):return float('nan')
    if isinstance(x,str):return float(x.replace('@',''))
    return float(x)
class K:
    def __init__(s):s.n=0;s.kotu=[];s.eb={}
    def es(s,yer,tur,a,b,esk=1e-6,mut=0):
        a,b=sy(a),sy(b);s.n+=1
        if a!=a and b!=b:return
        if a==b:return
        f=abs(a-b)/max(abs(a),abs(b),1e-300)
        if abs(a-b)<=mut:return
        if not f>s.eb.get(tur,(0,))[0]:pass
        else:s.eb[tur]=(f,yer,a,b)
        if not f<=esk:s.kotu.append((yer,tur,a,b,f))
def main():
    dz=sys.argv[1];S=sen()
    if len(sys.argv)>2:S=[s for s in S if any(s['ad'].startswith(x) for x in sys.argv[2].split(','))]
    on='/tmp/qp/onbellek';os.makedirs(on,exist_ok=True);H={};ek=[]
    for s in S:
        y=on+'/'+hashlib.md5((dz+json.dumps(s,sort_keys=True)).encode()).hexdigest()+'.json'
        if os.path.exists(y):H[s['ad']]=json.load(open(y))
        else:ek.append((s,y))
    if ek:
        json.dump([s for s,y in ek],open('/tmp/qp/s.json','w'));subprocess.run(['Rscript',D+'/hakem.R','/tmp/qp/s.json',dz,'/tmp/qp/h.json'],check=True,stderr=open('/tmp/qp/r.err','w'));r=json.load(open('/tmp/qp/h.json'))
        for s,y in ek:json.dump(r[s['ad']],open(y,'w'));H[s['ad']]=r[s['ad']]
    C=kos(dz,S,int(os.environ.get('IP','0')));k=K()
    for i,s in enumerate(S):
        ad=s['ad'];h=H[ad]['r'];res=[c for c in C if c.get('id')==i+1 and c['t'] in('res','err')][0];qm={x['k']:x for c in C if c['t']=='qm' and c['id']==i+1 for x in c['m']};b0=len(k.kotu)
        if isinstance(h,dict) and 'err' in h:print('%-10s hakem hatasi: %s | motor: %s'%(ad,h['err'][:90],res.get('msg','SONUC VAR')[:90]));continue
        if res['t']=='err':print(ad,'MOTOR HATASI',res['msg'],'| hakem sonuc verdi');k.kotu.append((ad,'hata',0,0,0));continue
        if s['cmd']=='qpadm':
            for q,m in enumerate(h):
                x=qm[str(q)];y='%s/%d'%(ad,q)
                if 'err' in m or 'err' in x:print(y,'hakem:',m.get('err'),'| motor:',x.get('err'));continue
                k.es(y,'rcond',m['rcond'],x['rcond'],1e-6)
                tek=lambda v:v if isinstance(v,list) else [v]
                for t in('w','se'):
                    for a,b in zip(tek(m[t]),x[t]):k.es(y,t,a,b,1e-6,1e-12 if len(x[t])==1 else 0)
                for r,row in enumerate(x['rank']):
                    for c,n in enumerate(('f4rank','dof','chisq','p','dofdiff','chisqdiff','p_nested')):k.es(y+' rank%d'%r,'rank_'+n,tek(m['rank'][n])[r],row[c])
                sol=s['models'][q]['l'];assert len(tek(m['pop']['pat']))==len(x['pop']),(y,m['pop']['pat'],[z['pat'] for z in x['pop']])
                for r,z in enumerate(x['pop']):
                    if tek(m['pop']['pat'])[r]!=z['pat']:k.kotu.append((y,'pat',0,0,0))
                    if bool(tek(m['pop']['feasible'])[r])!=z['feasible']:k.kotu.append((y,'feasible',0,0,0))
                    if (tek(m['pop']['best'])[r] is True)!=z['best']:k.kotu.append((y,'best',0,0,0))
                    for n in('wt','dof','chisq','p','f4rank','dofdiff','chisqdiff','p_nested'):k.es(y+' '+z['pat'],'pop_'+n,tek(m['pop'][n])[r],z.get(n))
                    for l,n in enumerate(sol):k.es(y+' '+z['pat'],'pop_w',tek(m['pop'][n])[r],z['w'][l])
        else:
            np_=2 if s['stat']=='fst' else(3 if s['stat'].startswith('f3') else 4);R_={tuple(s['pops'][a] for a in r[:np_]):r[np_:] for r in res['r']['rows']};say=len(h['pop1'])
            if say!=len(R_):k.kotu.append((ad,'satir',say,len(R_),0))
            for q in range(say):
                an=tuple(h['pop%d'%(a+1)][q] for a in range(np_));r=R_.get(an) or R_.get(an[::-1]);kol=('est','se') if np_==2 else ('est','se','z','p')
                for c,n in enumerate(kol):k.es(ad+' '+'/'.join(an),s['stat']+'_'+n,h[n][q],r[c],1e-6,1e-14 if n in('est','se') else 0)
                if 'n' in h:k.es(ad+' '+'/'.join(an),'n',h['n'][q],r[4])
        r=res['r'];print('%-10s hakem %.1f sn  SNP %s blok %s atilan %s  %s'%(ad,H[ad]['t'],r.get('nsnp'),r.get('nblock'),r.get('dropped_blocks'),'TAMAM' if len(k.kotu)==b0 else 'FARK %d'%(len(k.kotu)-b0)))
    print('karsilastirilan sayi:',k.n,' esik disi:',len(k.kotu));[print('  EB',t,'%.2e'%v[0],v[1],v[2],v[3]) for t,v in sorted(k.eb.items())];[print('  KOTU',x) for x in k.kotu[:40]]
if __name__=='__main__':main()
