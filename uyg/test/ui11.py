import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest11',8141,'/tmp/ss11')
T='Turkey_OttomanPeriod_Ottoman-2';L=['Turkmen','Turkey_Medieval_Byzantine','Iran_Hasanlu_IA'];R=['Mbuti','Morocco_Iberomaurusian','China_TianyuanCave_UP','Russia_PrimorskyKrai_AmurRiver_N','Russia_Malta_UP','Russia_Karelia_Mesolithic','Georgia_KotiasKlde_Mesolithic','Iran_GanjDareh_N','Turkey_N']
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def sec(f,i,L):
    f.locator('#gv button:has-text("Seç")').nth(i).click();W(.2)
    if L:f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();W(.2)
def koy(f,i,L):sec(f,i,L);f.locator('.pen .alt button').last.click();W(.2)
def bekle(fr,k,s=60):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    u.ek('zaman');raise SystemExit('ZAMAN: '+k)
gen=lambda fr:fr.evaluate("()=>[document.documentElement.scrollWidth,window.innerWidth]")
try:
    u.g.set_default_timeout(8000)
    u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html');fr.evaluate("()=>{MZS.S.par.ay='kapali'}")
    # sanal etiket: secim penceresinden, iki etiket -> tasima
    sec(f,1,['Iran_Hasanlu_IA','Iran_GanjDareh_N']);u.ek('secici');f.get_by_role('button',name='Sanal etiket yap').click();W(.3);u.g.locator('.ort input').fill('Iran birlesik');u.ek('sanal_sor');u.g.locator('.ort button.ana').click();W(1);u.ek('secici_sonra');f.locator('.pen .alt button').last.click();W(.4);u.ek('model_sanal')
    print('Left',fr.evaluate("()=>MZS.S.lf[0]"),u.g.evaluate("()=>({san:[...MZK.P.san],n:MZK.P.say[MZK.P.no.get('Iran_birlesik')],asil:MZK.P.no.has('Iran_Hasanlu_IA'),ind:MZK.indv&&MZK.indv._u,et:MZK.P.labels.length,pnl:document.getElementById('pnl').innerText})"))
    # tek tek bireyler -> alt kume
    sec(f,1,[]);f.locator('.pen input[type=search]').fill('Turkey_N');W(.4);f.locator('.pen .sat button').first.click();W(.3);f=u.g.frame_locator('iframe[src="qpadm.html"]')
    for i in range(3):f.locator('.pen').last.locator('.sat input').nth(i).click()
    u.ek('bireyler');f.locator('.pen').last.locator('.bs button').first.click();W(.2);f.locator('.pen input[type=search]').fill('');W(.4);u.ek('secili_bireyler')
    # Iran_birlesik secimden cikar, yalniz bireyler
    f.locator('.pen .sat',has_text='Iran_birlesik').first.locator('input').click();f.get_by_role('button',name='Sanal etiket yap').click();W(.3);u.ek('alt_kume');print('onerilen ad',u.g.locator('.ort input').input_value());u.g.locator('.ort button.ana').click();W(1);f.locator('.pen .alt button').last.click();W(.3)
    print('sanal',u.g.evaluate("()=>[MZK.SN.L,MZK.P.say[MZK.P.no.get('Turkey_N')]]"))
    koy(f,0,[T]);koy(f,1,['Turkmen','Iran_birlesik']);koy(f,2,R[:7]+['Turkey_N']);f.get_by_role('button',name='Çalıştır').click();W(1);u.ek('cakisma');print('cakisma penceresi:',f.locator('.ort').count() and f.locator('.ort').inner_text());f.locator('.ort button.ana').click();bekle(fr,"()=>MZS.S.kos.length>0&&!MZS.S.is");W(.4);u.ek('sanalli_sonuc');print(fr.evaluate("()=>{const k=MZS.S.kos[0];return [k.pops.map(p=>[p.n,p.i.length]),k.R.m0.w,k.R.m0.pop[0].p]}"))
    # panel penceresi, sanal sekmesi
    u.g.locator('#pnl').click();W(.3);u.g.locator('.pen .seg button').nth(2).click();W(.4);u.ek('sanal_liste');u.g.locator('.pen .sat').first.click();W(.4);u.ek('sanal_duzen');u.g.locator('.pen').last.locator('.bs button').click();W(.2);u.g.get_by_role('button',name='Dışa aktar').click();W(.2);u.g.locator('.ort button').nth(1).click();W(1);print(os.listdir(u.cal+'/indirilen'));print(open(glob.glob(u.cal+'/indirilen/*.ind')[0]).read()[:200]);u.geri()
    # setler
    f.get_by_role('button',name='Model',exact=True).click();W(.2);f.get_by_role('button',name='Setler').nth(1).click();W(.4);u.ek('setler');f.get_by_role('button',name='Bu listeyi kaydet').click();W(.3);f.locator('.pen').last.locator('input').first.fill('Sağ 8');u.ek('set_duzen');f.locator('.pen').last.locator('.alt button').click();W(.3);u.ek('setler2');print('setler',fr.evaluate("()=>MZS.SM.oku()"))
    fr.evaluate("()=>{const g=MZS.SM.coz('right\\tA\\tMbuti\\nright\\tA\\tYok_label\\nleft\\tB\\tTurkmen','left','x');const h=MZS.SM.coz('c(\"Mbuti\", \"Turkmen\")','left','x');console.log(JSON.stringify([g,h]))}");print(fr.evaluate("()=>[MZS.SM.coz('right\\tA\\tMbuti\\nright\\tA\\tYok_label\\nleft\\tB\\tTurkmen','left','x'),MZS.SM.coz('c(\"Mbuti\", \"Turkmen\")','left','x')]"))
    f.locator('.pen .kart').first.get_by_role('button',name='Yükle').click();W(.3);print('yuklendi',fr.evaluate("()=>MZS.S.rg.map(z=>z.n)"))
    # on tanimli
    f.get_by_role('button',name='Ön tanımlı modellere ekle').click();W(.3);u.ek('on_ad');f.locator('.ort button.ana').click();W(.3);f.get_by_role('button',name='Ön tanımlı',exact=True).click();W(.4);u.ek('on_liste');f.get_by_role('button',name='Yeni model').click();W(.4);u.ek('on_yeni',True);f.locator('.pen .bs button').first.click();f.locator('.sat .yay').first.click();W(.4);u.ek('on_duzen');f.locator('.pen .bs button').first.click();f.get_by_role('button',name='Kaydet (.qpAdm.txt)').click();W(1);d=glob.glob(u.cal+'/indirilen/*.qpAdm.txt');print(d);m=open(d[0]).read();print(m[:700]);print('okuma',fr.evaluate("(m)=>MZS.pdmOku(m,'x').map(q=>[q.ad,q.as,q.mm,q.blg,q.rows.length])",m))
    f.get_by_role('button',name='Panoya kopyala').click();W(.5);f.get_by_role('button',name='Panodan yapıştır').click();W(.6);f.locator('.sat button').first.click();W(.3);u.ek('on_menu');f.locator('.ort button').last.click();W(.3);print('model sayisi',fr.evaluate("()=>MZS.S.on.L.map(m=>m.ad)"));f.get_by_role('button',name='Seçilileri çalıştır').click();W(1)
    if f.locator('.ort').count():f.locator('.ort button.ana').click()
    bekle(fr,"()=>MZS.S.kos.length>1&&!MZS.S.is");print('on tanimli sonuc',fr.evaluate("()=>{const k=MZS.S.kos[0];return [k.ad,k.as,k.R.m0.w,k.pops.map(p=>[p.n,p.i.length])]}"))
    # yeniden acilis: kalicilik
    u.g.reload();W(3);fr=u.f('qpadm.html');W(1);print('yeniden acilis',fr.evaluate("()=>[MZS.S.on.L.length,MZS.S.kos.length,MZS.S.lf[0].map(z=>z.n)]"),u.g.evaluate("()=>[...MZK.P.san]"))
finally:u.son()
