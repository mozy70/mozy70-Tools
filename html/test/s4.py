# tarayicidaki motorlara giden butun komutlar kaydedilir, ayni komutlar yerel (x86) motorlara verilir; donen iletiler alan alan karsilastirilir
import sys,re,subprocess;sys.path.insert(0,'/home/claude/html/test')
from ortak import *
CLI={'dates':'/home/claude/motor/dates/test/dates_cli','admx':'/home/claude/motor/admixture/test/admx_cli','qpa':'/home/claude/motor/qpadm/test/qpa_cli','ams':'/home/claude/motor/ams/test/ams_cli'}
KAYDET="""()=>{window.__L=[];window.__G=[];const a=MZW.al,g=MZ.geldi,c=MZ.coz;MZW.al=o=>{if(o.h==="m")__L.push({e:o.e,w:o.w,j:JSON.parse(JSON.stringify(o.j))});return a(o)};MZ.coz=s=>{const m=c(s);if(m.t!=="prog")__G.push(s);return m}}"""
SURE=re.compile(r'^(t|t_\w+|secs|ms|times|sure|time|elapsed|dt|threads|engine|version|workers|secs_\w+|kapi)$')
def temiz(x,k0=''):
    if isinstance(x,dict):return {k:temiz(v,k) for k,v in x.items() if not(SURE.match(k) and (k!='t' or not isinstance(v,str)))}
    if isinstance(x,list):return [temiz(v) for v in x]
    return x
def fark(a,b,y=''):
    if isinstance(a,dict) and isinstance(b,dict):
        for k in set(a)|set(b):yield from fark(a.get(k),b.get(k),y+'.'+str(k))
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        for i,(p,q) in enumerate(zip(a,b)):yield from fark(p,q,y+'[%d]'%i)
    elif a!=b:yield y,a,b
def sayi(x):return sum(map(sayi,x.values())) if isinstance(x,dict) else sum(map(sayi,x)) if isinstance(x,list) else int(isinstance(x,(int,float)) and not isinstance(x,bool))
def karsila(u,yol):
    L=u.g.evaluate("()=>__L");G=[json.loads(x) for x in u.g.evaluate("()=>__G")];DOS=u.g.evaluate("()=>MZW.durum().dos.map(z=>({u:z.u,ad:z.ad,rw:z.rw}))");top=0;ok=True
    for e in CLI:
        K=[x for x in L if x['e']==e]
        if not K:continue
        giris=['F\t'+yol.get(z['ad'],'/dev/null') for z in DOS]+[json.dumps(x['j']) for x in K];c=subprocess.run([CLI[e],'2'],input='\n'.join(giris)+'\n',capture_output=True,text=True)
        N=[json.loads(x) for x in c.stdout.splitlines()];N=[x for x in N if x['t']!='prog'];ids=None
        W=[m for m in G if m.get('_e',e)==e];a=sorted([json.dumps(temiz(x),sort_keys=True) for x in N]);
        # tarayicidan gelenler motor ayrimi olmadan kaydedilir: yerelde bulunan her ileti tarayicida da aynen bulunmali
        b={};[b.__setitem__(json.dumps(temiz(x),sort_keys=True),1) for x in G];eksik=[x for x in a if x not in b];n=sum(sayi(temiz(x)) for x in N);top+=n
        ok&=kon('%s: %d komut, %d ileti, %d sayi, farkli %d'%(e,len(K),len(N),n,len(eksik)),not eksik and len(N)>0)
        for x in eksik[:2]:
            y=json.loads(x);z=[temiz(q) for q in G if q.get('id')==y.get('id') and q.get('t')==y.get('t')]
            if z:print('   ',list(fark(y,min(z,key=lambda q:len(list(fark(y,q)))))) [:4])
            else:print('   tarayicida yok',x[:200])
    return ok
if __name__=='__main__':
    def bek(f,k,sn=200):f.wait_for_function(k,timeout=sn*1000)
    u=Ui('/tmp/hs/s4')
    try:
        u.g.evaluate(KAYDET);u.panel('/tmp/g2/g');yol={x:'/tmp/g2/'+x for x in('g.geno','g.snp','g.ind')}
        d=u.bol(3,'dates');bek(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");d.evaluate("()=>{const a=self.__dts;a.mAddSrc('A','Turkey_N');a.mAddSrc('B','Iran_GanjDareh_N');a.mAddT('Turkey_Medieval_Byzantine');a.mChanged()}");d.locator('#dts-t-model').click();u.W(.4);d.locator('#dts-m-run').click();u.W(1);u.ek('dates_kosu');bek(d,"()=>self.__dts.S.m.run&&!self.__dts.S.m.busy");u.W(1);d.evaluate("()=>{const a=self.__dts;a.mAddT('Georgian');a.mAddT('Mongola');a.mChanged()}");d.locator('#dts-t-model').click();u.W(.4);d.locator('#dts-m-run').click();u.W(1.5);bek(d,"()=>!self.__dts.S.m.busy");u.W(1.5);u.ek('dates_son')
        a=u.bol(2,'admx');bek(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('model')");u.W(.6)
        for l,r in(('Turkey_Medieval_Byzantine','H'),('Israel_Natufian','R'),('Iran_GanjDareh_N','R'),('Russia_Karelia_Mesolithic','R')):
            a.locator('#adx-p-model input[type=search]').first.fill(l);u.W(.3);a.locator('#adx-p-model tr',has=a.get_by_text(l,exact=True)).first.locator('button',has_text=r).first.click();u.W(.25)
        u.ek('admx_model');t=time.time();a.get_by_role('button',name='Çalıştır').first.click();k=a.get_by_role('button',name='Olduğu gibi devam et')
        try:k.first.wait_for(timeout=40000);k.first.click()
        except Exception:pass
        u.W(3);u.ek('admx_kosu');bek(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy",300);print('34 hedefli ADMIXTURE sn',round(time.time()-t,1));u.W(1.5);a.evaluate("()=>MZS.sekme('results')");u.W(1.5);u.ek('admx_son');karsila(u,yol)
    except Exception as e:
        print('HATA',str(e)[:700]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
    u.son();ozet()
