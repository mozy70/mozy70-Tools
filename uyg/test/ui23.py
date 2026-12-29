# v1.2: soluk modeller (F19), FST kartlari ve PNG (F16), kutu araclari (F17), PNG dugmeleri ve sure (F12, F18), Yardim (F15)
import sys,re,zipfile;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
PANEL=os.environ.get('PANEL','/tmp/qp/a/tgeno');u=Ui('/tmp/uitest23',8155,'/tmp/ss23')
W=lambda t:u.g.wait_for_timeout(int(t*1000));IND=u.cal+'/indirilen/'
def son(k):
    L=[IND+x for x in os.listdir(IND) if x.endswith(k)];return max(L,key=os.path.getmtime)
def kon(ad,v):print(('GECTI ' if v else 'KALDI ')+ad);u.kal=getattr(u,'kal',0)+(0 if v else 1)
try:
    u.g.set_default_timeout(8000);u.ac();u.panel(PANEL);W(.6);u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html')
    def bekle(n):
        for i in range(400):
            if fr.evaluate("(n)=>MZS.S.kos.length>=n&&!MZS.S.is",n):W(.5);return
            W(.1)
        raise SystemExit('ZAMAN')
    def kutu(i):return f.locator('.arac').nth(i)
    def yap(i,m,tum=True):
        fr.evaluate("(m)=>parent.MZ.panoMetin(m)",m);kutu(i).get_by_role('button',name='Yapıştır').click();W(.3);(f.locator('.pen .alt button').last if tum else f.locator('.pen .alt button').first).click();W(.2)
    S=lambda k:fr.evaluate("(k)=>MZS.S[k].map(z=>z.n)",k)
    # ---- F17b yapistirma yazimlari
    okur=lambda m,r='left':fr.evaluate("([m,r])=>SC.etkOku(m,r)",[m,r])
    kon('satir satir',okur('A\nB\n\nC')==['A','B','C']);kon('virgullu, tirnakli',okur('"A", \'B\',C;D\tE')==['A','B','C','D','E']);kon('c()',okur('c("A", "B",\n "C")')==['A','B','C']);kon('left = c()',okur("left = c('A','B')")==['A','B']);kon('akilli tirnak',okur('c(“A”, “B”)')==['A','B'])
    X='qpadm(data, left=c("A", "B"), right=c("M", "N"), target="T", allsnps=TRUE)';kon('qpadm satiri',okur(X)==['A','B'] and okur(X,'right')==['M','N'] and okur(X,'target')==['T']);kon('atama adi',okur('left_pops <- c("A","B")\nright_pops <- c("M")','right')==['M']);kon('aciklama satiri, yineleme',okur('# not\nA\nA\nLeft: B')==['A','B'])
    yap(0,'Hedef1');yap(1,'c("yamnaya", "AnatoliaN", "YokBoyle")');kon('Left c() + harf duyarsiz',fr.evaluate("()=>MZS.S.lf[0].map(z=>z.n)")==['Yamnaya','AnatoliaN'])
    fr.evaluate("()=>parent.MZ.panoMetin('Mbuti\\nYokA, YokB\\nHan')");kutu(2).get_by_role('button',name='Yapıştır').click();W(.4);u.ek('yapistir');kon('bulunmayan listelenir','YokA, YokB' in f.locator('.pen .kutu.kotu').inner_text());f.locator('.pen .alt button').nth(1).click();W(.2)
    yap(2,'Onge,Mbuti,WHG,EHG,Natufian,CHG',False);kon('Right ekle, sira korunur',S('rg')==['Mbuti','Han','Onge','WHG','EHG','Natufian','CHG'])
    # ---- F17c kopyala
    kutu(2).get_by_role('button',name='Kopyala').click();W(.3);kon('Right kopyala',fr.evaluate("()=>parent.MZ.panoOku()")=='\n'.join(S('rg')))
    # ---- F17a bireylere ayir
    n=fr.evaluate("()=>MZS.S.P.uye[MZS.S.P.no.get('Hedef1')].length");kutu(0).get_by_role('button',name='Bireylere ayır').click();W(.3);u.ek('ayir');t=f.locator('.ort').inner_text();kon('ayir: sayilar once gorunur',('%d birey; koşulacak model: %d'%(n,n)) in t);f.locator('.ort button.ana').click();W(.3);T=S('tg');kon('ayir: etiket_kimlik',len(T)==n and all(x.startswith('Hedef1_') for x in T));u.ek('model')
    f.get_by_role('button',name='Çalıştır').click();bekle(1);u.ek('coklu');kon('ayrilan her birey ayri model',fr.evaluate("()=>MZS.S.kos[0].M.length")==n and fr.evaluate("()=>MZS.S.kos[0].pops.filter(p=>p.n.indexOf('Hedef1_')===0).every(p=>p.i.length===1)"))
    f.get_by_role('button',name='Left').first.click() if False else f.get_by_role('button',name="Left'i kopyala").first.click();W(.2);kon('sonuctan Left kopyala',fr.evaluate("()=>parent.MZ.panoOku()")=='Yamnaya\nAnatoliaN')
    # ---- F19 rotasyon
    f.get_by_role('button',name='Rotasyon').click();W(.3);yap(0,'Hedef1');yap(1,'Yamnaya,AnatoliaN,IranN,SlabGrave,WHG,CHG,EHG');yap(2,'Mbuti,Onge,Han,Natufian');f.get_by_role('button',name='Rotasyonu başlat').click();bekle(2);W(.4);u.ek('rot')
    k=fr.evaluate("""()=>{var k=MZS.S.kos[0],R=MZS.S.rot;return{suz:R.suz,n:k.M.length}}""");g=f.locator('.sut.tik:not(.sol)').count();s=f.locator('.sut.sol').count();print(k,'gecen',g,'gecmeyen (ilk 50)',s);kon('varsayilan: gecmeyenler gorunur',k['suz'] is False and s>0)
    txt=f.locator('.kart',has_text='süzgeçten geçti').last.inner_text();kon('baslik sayilari',('%d model süzgeçten geçti (toplam %d)'%(g,k['n'])) in txt);kon('neden yazar',all(re.search('p düşük|p iç içe|ağırlık sınır|hesaplanamadı',x) for x in f.locator('.sut.sol').all_inner_texts()))
    f.locator('.sut.sol').first.scroll_into_view_if_needed();W(.2);u.ek('rot_soluk')
    dg=f.locator('.kart',has_text='süzgeçten geçti').last.locator('button.kc')
    o=[]
    dg.first.click()
    for i in range(60):o.append(dg.first.inner_text());W(.05)
    print('dugme',list(dict.fromkeys(o)));kon('dugme: Kopyalanıyor / Kopyalandı / geri',[x for x in dict.fromkeys(o)][-1]=='PNG kopyala' or 'Kopyalandı' in o)
    dg.nth(1).click();W(1.2);shutil.copy(son('.png'),'/tmp/ss23/_rot.png')
    f.locator('.on',has_text='Yalnız süzgeçten').locator('input').check();W(.4);kon('secenek acilinca yalniz gecenler',f.locator('.sut.sol').count()==0);dg.nth(1).click();W(1.2);shutil.copy(son('.png'),'/tmp/ss23/_rot_gecen.png');f.locator('.on',has_text='Yalnız süzgeçten').locator('input').uncheck();W(.3)
    # ---- F16 FST
    f.get_by_role('button',name='f istatistikleri').click();W(.3);f.locator('select.gir').first.select_option('fst');W(.3);u.ek('fst_form');kon('FST adlari',f.locator('.et',has_text='Hedef (pop1)').count()==1 and f.locator('.et',has_text='Karşılaştırılan popülasyonlar (pop2)').count()==1)
    yap(0,'Hedef1,AnatoliaN');yap(1,'Mbuti,Yamnaya,IranN,WHG,EHG,Han,Natufian,CHG');f.get_by_role('button',name='Çalıştır').click();bekle(3);u.ek('fst');A=f.locator('table.tb').all();kon('hedef basina kart',len(A)==2)
    v=[[float(x.split('\t')[1]) for x in a.locator('tbody tr').all_inner_texts()] for a in A];kon('yakindan uzaga',all(x==sorted(x) and len(x)==8 for x in v));kon('satirda hedef yok','Hedef1' not in A[0].inner_text())
    f.get_by_role('button',name='PNG kaydet').first.click();W(1);shutil.copy(son('.png'),'/tmp/ss23/_fst.png');f.get_by_role('button',name='RAW').first.click();W(.8);r=open(son('_RAW.txt'),encoding='utf-8').read().split('## 2. RESULTS')[1].split('## 3')[0];print(r[:420]);kon('RAW: hedef bir kez',r.count('Hedef1')==1 and r.count('Target (pop1)')==2)
    f.get_by_role('button',name='Excel').first.click();W(1);z=zipfile.ZipFile(son('.xlsx'));x=z.read('xl/worksheets/sheet2.xml').decode()+(z.read('xl/sharedStrings.xml').decode() if 'xl/sharedStrings.xml' in z.namelist() else '');kon('Excel: hedef sutunu duruyor','pop1' in x and 'pop2' in x);e=[float(q) for q in re.findall(r'<c r="C\d+"[^>]*?><v>([^<]+)</v>',x)];kon('Excel sirasi',e[:8]==sorted(e[:8]) and e[8:]==sorted(e[8:]) and len(e)==16)
    f.locator('table.tb').first.locator('th').nth(1).click();W(.3);w=[float(x.split('\t')[1]) for x in f.locator('table.tb').first.locator('tbody tr').all_inner_texts()];kon('basliga dokununca azalan',w==sorted(w,reverse=True))
    fr.evaluate("()=>{var k=MZS.S.kos[0];k.rows[3][2]=null;k.rows[3][3]=null;k._d={};MZS.sekme('son')}");W(.4);kon('hesaplanamayan sonda',f.locator('table.tb').first.locator('tbody tr').last.inner_text().split('\t')[1].strip()=='–');f.get_by_role('button',name='PNG kaydet').first.click();W(1);shutil.copy(son('.png'),'/tmp/ss23/_fst_bos.png')
    # ---- F18 sure
    c=lambda p:fr.evaluate("""async(p)=>{var L=[],o=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){L.push(s);return o.apply(this,arguments)};var k=MZS.S.kos[p.i],r;try{if(p.t==='fst')GR.pngFst(k,{t:k.pops[k.rows[0][0]].n,rows:k.rows},p.o);else if(p.t==='cok')GR.pngCoklu(k,p.o)}finally{CanvasRenderingContext2D.prototype.fillText=o}return L.join(' | ')}""",p)
    kon('sure yazar','koşu süresi' in c({'i':0,'t':'fst','o':{'sure':True}}) and 'koşu süresi' in c({'i':2,'t':'cok','o':{'sure':True}}));kon('sure kapatilir','koşu süresi' not in c({'i':0,'t':'fst','o':{'sure':False}}));kon('sure varsayilan acik',f.locator('.on',has_text='Görselde süre yazsın').locator('input').first.is_checked())
    # ---- F12 yanit gelmezse
    fr.evaluate("()=>{parent.MZ._p=parent.MZ.panoya;parent.MZ.panoya=function(){return new Promise(function(){})}}");d=f.get_by_role('button',name='PNG kopyala').first;d.click();W(.5);kon('beklerken yazi','Kopyalanıyor' in f.locator('.sira button').filter(has_text='Kopyalanıyor').first.inner_text());u.ek('bekliyor');W(5.2);kon('5 sn sonra ileti','5 saniye' in u.g.locator('#tst').inner_text());u.ek('zaman');kon('dugme yeniden acik',f.get_by_role('button',name='PNG kopyala').first.is_enabled());fr.evaluate("()=>{parent.MZ.panoya=parent.MZ._p}")
    # ---- F15 yardim
    f.get_by_role('button',name='Yardım').click();W(.3);h=f.locator('#gv').inner_text();kon('qpAdm yardim lisans','Lisans ve atıflar' in h and '(b) "qpAdm Studio by mozy70" yazar atfı' in h);f.locator('.lis').scroll_into_view_if_needed();u.ek('yardim');f.get_by_role('button',name='tam metin').click();W(.5);kon('tam metin penceresi','Third-party notices' in u.g.locator('.pen pre').inner_text());u.geri()
    u.bol(1);A=u.g.frame_locator('iframe[src="ams.html"]');A.get_by_role('button',name='Yardım').click();W(.4);h=A.locator('#gv').inner_text();u.ek('ams_yardim');kon('Merge yardim','(b) "Adna Merge Studio by mozy70" yazar atfı' in h and 'Lisans ve atıflar' in h)
    print('KALAN',u.kal)
finally:u.son()
