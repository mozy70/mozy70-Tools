# gercek pencere (Xvfb), gercek dosya ve klasor secicileri: klasorden panel, kit, birlestirme, donusturme, iptal, yeniden acilista izin. Cikti yerel motorunkiyle bayt bayt karsilastirilir
import sys,shutil,subprocess,hashlib,random;sys.path.insert(0,'/home/claude/html/test')
from ortak import *;import pencere as Q
Q.baslat();A='/tmp/hs/s5';shutil.rmtree(A,ignore_errors=True);os.makedirs(A+'/cikti');os.makedirs(A+'/kit');SS=A+'/ss';os.makedirs(SS);PAN=os.environ.get('PAN','/tmp/w/p');PRO=A+'/prof';N=[0]
md=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()
def snp_kit(yol):
    r=random.Random(5);o=['#AncestryDNA raw data download','rsid\tchromosome\tposition\tallele1\tallele2']
    for i,l in enumerate(open(PAN+'/tgeno.snp')):
        x=l.split()
        if i%2 or int(x[1])>22:continue
        o.append('%s\t%s\t%s\t%s\t%s'%(x[0],x[1],x[3],x[4+r.randrange(2)],x[4+r.randrange(2)]))
    open(yol,'w').write('\n'.join(o)+'\n')
snp_kit(A+'/kit/AncestryDNA_deneme.txt')
class V:
    def __init__(s):
        s.p=sync_playwright().start();s.c=Q.profil(s.p,PRO);s.c.add_init_script("try{if(!localStorage.getItem('mz70t.mz_dil'))localStorage.setItem('mz70t.mz_dil','tr')}catch(e){}");s.g=s.c.pages[0];s.hat=[];s.g.on('pageerror',lambda e:s.hat.append(str(e)[:300]));s.g.on('console',lambda m:m.type=='error' and s.hat.append(m.text[:300]));s.g.set_default_timeout(15000);s.g.goto('file://'+H);s.W(1)
    def W(s,t):s.g.wait_for_timeout(int(t*1000))
    def ek(s,ad):N[0]+=1;Q.ekran('%s/%02d_%s.png'%(SS,N[0],ad))
    def f(s,k):return s.g.evaluate_handle("(k)=>MZK.cer[k]",k).as_element().content_frame()
    def bol(s,i,k):s.g.locator('#alt button').nth(i).click();s.W(.8);return s.f(k)
    def kapat(s):print('HATALAR',s.hat[:5]);s.c.close();s.p.stop()
u=V()
try:
    u.g.get_by_role('button',name='Klasör seç').click();Q.sec(PAN);u.W(1);u.ek('klasor_izin');u.W(.5)
    if u.g.locator('.ort').count()==0:Q.izin();u.W(1)
    u.ek('set_sor');L=u.g.locator('.ort button').all_inner_texts();print('klasordeki setler',L);u.g.locator('.ort button',has_text='tgeno').first.click();u.g.wait_for_function("()=>MZK.P||MZK.hata",timeout=30000);u.W(.5);kon('klasorden panel',u.g.evaluate("()=>MZK.P&&MZK.P.nind")==71)
    # kit
    u.g.get_by_role('button',name='Kitlerim').click();u.g.get_by_role('button',name='Kit ekle').click();Q.sec(A+'/kit/AncestryDNA_deneme.txt');u.g.wait_for_function("()=>MZ.kitler.length&&MZ.kitler[0].hazir",timeout=30000);u.W(1);u.ek('kit');print('kit',u.g.evaluate("()=>MZ.kitler.map(k=>({i:k.iid,s:k.st.called,m:k.st.matched,u:k.dosya}))"));kon('panelde 72 birey',u.g.evaluate("()=>MZK.P.nind")==72);u.g.keyboard.press('Escape')
    # kitle qpAdm
    f=u.f('qpadm');f.evaluate("()=>{MZS.S.par.ay='kapali'}")
    for i,m in enumerate(('AncestryDNA_deneme','Yamnaya,AnatoliaN,IranN','Mbuti,Onge,WHG,Natufian,CHG,Han,EHG')):
        f.locator('.arac').nth(i).get_by_role('button',name='Yapıştır').click();u.W(.4);f.locator('.pen textarea').fill(m);u.W(.3);f.locator('.pen .alt button').last.click();u.W(.2)
    f.get_by_role('button',name='Çalıştır').click();f.wait_for_function("()=>MZS.S.kos.length>0&&!MZS.S.is",timeout=30000);kon('kit hedefiyle qpAdm',f.evaluate("()=>MZS.S.kos[0].R.m0.w.length")==3)
    # birlestir
    a=u.bol(1,'ams');kon('TGENO\'ya ekle sekmesi yok',"TGENO'ya ekle" not in a.locator('.sek').inner_text());a.locator('.on input').first.check();a.locator('.gv input.gir').first.fill('birlesik');a.locator('.gv input.gir').first.press('Tab');a.get_by_role('button',name='Klasör seç').click();Q.sec(A+'/cikti');u.W(.7);u.ek('cikti_izin');Q.izin();u.W(1);u.ek('birlestir')
    a.get_by_role('button',name='Başlat').click();u.W(.6);u.ek('uyari');print(a.locator('.ort').inner_text());a.get_by_role('button',name='Yeni dosya yaz').click();a.wait_for_function("()=>!MZS.S.is&&MZS.S.son",timeout=60000);u.W(.6);u.ek('birlesti');print({x:os.path.getsize(A+'/cikti/'+x) for x in os.listdir(A+'/cikti')});kon('birlesik set 72 birey',len(open(A+'/cikti/birlesik.ind').readlines())==72)
    # yerel motor ayni isi yapar
    kt=u.g.evaluate("async()=>{const k=MZ.kitler[0],b=await MZW.FS.al(k.dosya.slice(4));return Array.from(new Uint8Array(await b.arrayBuffer()))}");open(A+'/k.kit','wb').write(bytes(kt));k=u.g.evaluate("()=>{const k=MZ.kitler[0];return {iid:k.iid,pop:k.pop,sex:k.sex}}")
    def yerel(fmt,ad,sel=None,kit=True):
        uz=['.bed','.bim','.fam'] if fmt=='plink' else ['.geno','.snp','.ind'];F=[PAN+'/tgeno.geno',PAN+'/tgeno.snp',PAN+'/tgeno.ind',A+'/k.kit'];O=[A+'/y_'+ad+x for x in uz]
        for x in O:open(x,'w').close()
        m=dict(cmd='write',id=1,files=dict(geno=0,snp=1,ind=2,kits=[dict(f=3,id=k['iid'],sex={1:'M',2:'F'}.get(k['sex'],'U'),pop=k['pop'])] if kit else []),label_kind='ind',sel=sel,sets=[],auto_only=False,fmt=fmt,out=dict(geno=4,snp=5,ind=6));c=subprocess.run(['/home/claude/motor/ams/test/ams_cli','2'],input='\n'.join(['F\t'+x for x in F]+['F\t'+x for x in O]+[json.dumps(m)])+'\n',capture_output=True,text=True);print('yerel',c.stdout[-200:].strip(),c.stderr[:200]);return [md(x) for x in O]
    kon('birlestirme yerel motorla bayt bayt ayni',yerel('tgeno','birlesik')==[md(A+'/cikti/birlesik'+x) for x in('.geno','.snp','.ind')])
    # donustur: PLINK
    a.get_by_role('button',name='Dönüştür').click();u.W(.3);a.locator('select.gir').first.select_option('plink');a.locator('.gv input.gir').first.fill('donusmus');a.locator('.gv input.gir').first.press('Tab');a.get_by_role('button',name='Başlat').click();u.W(.4);a.get_by_role('button',name='Yeni dosya yaz').click();a.wait_for_function("()=>!MZS.S.is&&MZS.S.son",timeout=60000);u.W(.4);kon('PLINK donusumu yerel motorla ayni',yerel('plink','donusmus',kit=False)==[md(A+'/cikti/donusmus'+x) for x in('.bed','.bim','.fam')])
    # ayni ad: uzerine yazilmaz
    a.get_by_role('button',name='Başlat').click();u.W(.4);a.get_by_role('button',name='Yeni dosya yaz').click();u.W(1);u.ek('var');kon('var olan dosyanin uzerine yazilmaz','Klasörde bu adda dosya var' in u.g.locator('#tst').inner_text())
    # yazilan seti panel yap
    a.get_by_role('button',name='Birleştir').click();u.kapat()
    # yeniden acilis: izin
    u=V();u.ek('yeniden');print('panel kutusu:',u.g.locator('#pnl').inner_text().replace('\n',' | '));kon('yeniden acilista izin istenir','Yeniden açmak için tıkla' in u.g.locator('#pnl').inner_text());u.g.locator('#pnl').click();u.W(1);u.ek('izin_sorusu');Q.xd('mousemove','868','192');u.W(.3);u.ek('izin_oncesi')
except Exception as e:
    print('HATA',str(e)[:900]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.kapat();ozet()
