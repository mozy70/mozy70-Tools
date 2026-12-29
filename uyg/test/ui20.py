# hedefsiz on tanimli model
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest20',8150,'/tmp/ss20')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(8000);u.ac();u.panel('/tmp/qp/a/tgeno');W(.6);u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html')
    T=lambda:[x for x in u.g.locator('.tst').all_inner_texts()] if u.g.locator('.tst').count() else u.g.evaluate("()=>[...document.querySelectorAll('[class*=tost],[id*=tost]')].map(x=>x.innerText)")
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();W(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();W(.2);f.locator('.pen .alt button').click();W(.2)
    son=lambda:fr.evaluate("()=>{const k=MZS.S.kos[0];return [MZS.S.kos.length,k.ad,k.as,k.M.map(m=>[m.t,m.l.length,m.r.length,k.R[m.k].w])]}")
    def bek(n):
        for i in range(60):
            if fr.evaluate("()=>MZS.S.kos.length")>=n and not fr.evaluate("()=>!!MZS.S.is"):break
            W(.25)
        W(.3)
    koy(0,['Hedef1']);koy(1,['Yamnaya','AnatoliaN','IranN']);koy(2,['Mbuti','Onge','WHG','EHG','Natufian','CHG','Han']);f.get_by_role('button',name='Çalıştır').click();bek(1);r1=son();print('model sekmesi',r1)
    f.get_by_role('button',name='Model',exact=True).click();W(.3);f.get_by_role('button',name='Ön tanımlı modellere ekle').click();W(.4);u.ek('ekle');f.locator('.ort input[type=checkbox]').check();f.locator('.ort input.gir').fill('Neolithic_v66');f.locator('.ort button.ana').click();W(.4);print('hedefli',fr.evaluate("()=>MZS.S.on.L.map(m=>[m.ad,[...new Set(m.rows.map(x=>x.role))]])"))
    f.get_by_role('button',name='Ön tanımlı',exact=True).click();W(.4);f.locator('.sat .yay').first.click();W(.4);f.locator('.pen .cip button').first.click();W(.2);u.ek('duzenle');f.locator('.pen .alt button').click();W(.5);u.ek('liste');print('pencere kapandi',f.locator('.pen').count()==0,fr.evaluate("()=>MZS.S.on.L.map(m=>[m.ad,[...new Set(m.rows.map(x=>x.role))]])"))
    f.get_by_role('button',name='Seçilileri çalıştır').click();bek(2);r2=son();print('hedefsiz kosu',r2,'AYNI SAYILAR' if r1[3][0][3]==r2[3][0][3] else 'FARKLI');u.ek('sonuc')
    # hedef bos
    fr.evaluate("()=>{MZS.S.tg=[];MZS.sekme('on')}");W(.3);f.get_by_role('button',name='Seçilileri çalıştır').click();W(.6);u.ek('hedef_yok');print('bos hedefte kosu sayisi',son()[0])
    # kutudan iki hedef + cakisan hedef
    koy(0,['Hedef1','Hedef2','Yamnaya']);u.ek('hedef_kutusu');f.get_by_role('button',name='Seçilileri çalıştır').click();W(.5);u.ek('cakisma');bek(3);print('cok hedef',son())
    b=fr.evaluate("()=>MZS.S.P.id[MZS.S.P.uye[MZS.S.P.no.get('IranN')][0]]");fr.evaluate("(b)=>{MZS.S.tg=[{n:'tek',l:'tek',i:[b]}];MZS.sekme('on')}",b);W(.3);f.get_by_role('button',name='Seçilileri çalıştır').click();W(1.2);u.ek('birey_cakisma');print('birey cakismasinda kosu sayisi',son()[0])
    # aktarma hedefi silmez, dosya ve yeniden acilis
    fr.evaluate("()=>{MZS.S.tg=[{n:'Hedef2',l:'Hedef2',i:null}];MZS.sekme('on')}");W(.3);f.locator('.sat button[aria-label]').first.click();W(.3);f.get_by_role('button',name='Model sekmesine aktar').click();W(.3);print('aktarma',fr.evaluate("()=>[MZS.S.tg.map(z=>z.n),MZS.S.lf[0].length,MZS.S.rg.length]"));m=fr.evaluate("()=>MZS.PM.metin(MZS.S.on.L)");print('dosyada target satiri',sum('\ttarget\t' in x for x in m.split('\n')),'okuma',fr.evaluate("(m)=>MZS.pdmOku(m,'x').map(q=>[q.ad,q.rows.length,MZS.pdmCoz(q).hs,MZS.pdmCoz(q).kot])",m))
    f.get_by_role('button',name='Ön tanımlı modellere ekle').click();W(.3);f.locator('.ort button.ana').click();W(.3);print('isaretsiz ekleme',fr.evaluate("()=>MZS.S.on.L.map(m=>[m.ad,[...new Set(m.rows.map(x=>x.role))]])"))
    f.get_by_role('button',name='Ön tanımlı',exact=True).click();W(.3);f.get_by_role('button',name='Yeni model').click();W(.4);u.ek('yeni');f.locator('.pen input.gir').first.fill('Bos');f.locator('.pen .alt button').click();W(.4);u.ek('yeni_uyari');f.locator('.pen .bs button').first.click();u.g.reload();W(3);fr=u.f('qpadm.html');print('yeniden acilista',fr.evaluate("()=>MZS.S.on.L.map(m=>[m.ad,[...new Set(m.rows.map(x=>x.role))]])"))
finally:u.son()
