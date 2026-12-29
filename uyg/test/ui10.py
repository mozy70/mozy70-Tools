import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest10',8140,'/tmp/ss10')
T='Turkey_OttomanPeriod_Ottoman-2';L=['Turkmen','Turkey_Medieval_Byzantine','Iran_Hasanlu_IA'];R=['Mbuti','Morocco_Iberomaurusian','China_TianyuanCave_UP','Russia_PrimorskyKrai_AmurRiver_N','Russia_Malta_UP','Russia_Karelia_Mesolithic','Georgia_KotiasKlde_Mesolithic','Iran_GanjDareh_N','Turkey_N']
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def koy(f,i,L):
    f.locator('#gv button:has-text("Seç")').nth(i).click();W(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();W(.2);f.locator('.pen .alt button').last.click();W(.2)
def bekle(fr,k,s=60):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    raise SystemExit('ZAMAN: '+k)
gen=lambda fr:fr.evaluate("()=>[document.documentElement.scrollWidth,window.innerWidth,[...document.querySelectorAll('*')].filter(e=>e.offsetParent&&e.getBoundingClientRect().right>window.innerWidth+1&&!e.closest('.sek')).slice(0,5).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right)+' '+e.textContent.slice(0,40))]")
try:
    u.g.set_default_timeout(8000)
    u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html')
    print('varsayilan allsnps',fr.evaluate("()=>MZS.S.par.as"));koy(f,0,[T]);koy(f,1,L);koy(f,2,R);u.ek('model')
    f.get_by_role('button',name='Çalıştır').click();W(1);bekle(fr,"()=>!!document.querySelector('.pen .alt')||MZS.S.kos.length>0");u.ek('ayni_birey')
    if f.locator('.pen .alt').count():f.get_by_role('button',name='Olduğu gibi devam et').click()
    bekle(fr,"()=>MZS.S.kos.length>0&&!MZS.S.is");W(.6);u.ek('tek_sonuc');print('tek',fr.evaluate("()=>{const k=MZS.S.kos[0],r=k.R.m0;return [r.w,r.se,r.snp,r.pop[0].p,k.sure,k.ayni.kalan.length]}"),gen(fr))
    for i in range(f.locator('summary').count()):f.locator('summary').nth(i).click()
    W(.3);u.ek('tek_ayrinti',True);fr.evaluate("()=>window.scrollTo(0,700)");W(.3);u.ek('tek_kaydir')
    for b in('PNG kopyala','PNG kaydet','Paylaş'):f.get_by_role('button',name=b).first.click();W(1.2)
    f.get_by_role('button',name='RAW').click();W(.5);f.get_by_role('button',name='Excel').click();W(.7)
    # cok hedef
    f.get_by_role('button',name='Model',exact=True).click();koy(f,0,['Georgian','Mongola']);f.get_by_role('button',name='Çalıştır').click();W(1.5);bekle(fr,"()=>!!document.querySelector('.pen .alt')||(MZS.S.kos.length>1&&!MZS.S.is)")
    if f.locator('.pen .alt').count():print('YENIDEN SORDU');u.ek('yeniden');f.get_by_role('button',name='Olduğu gibi devam et').click()
    bekle(fr,"()=>MZS.S.kos.length>1&&!MZS.S.is");W(.5);u.ek('coklu',True);print('coklu',gen(fr));f.get_by_role('button',name='PNG kaydet').first.click();W(1.5);f.locator('.sut.tik').first.click();W(.5);u.ek('coklu_ayrinti');f.locator('.pen .bs button').first.click()
    # rotasyon
    f.get_by_role('button',name='Rotasyon').click();W(.2);koy(f,0,[T]);koy(f,1,L+['Georgian','Mongola']);koy(f,2,R);f.get_by_role('button',name='Rotasyonu başlat').click();W(1.5);bekle(fr,"()=>!!document.querySelector('.pen .alt')||(MZS.S.kos.length>2&&!MZS.S.is)")
    if f.locator('.pen .alt').count():u.ek('rot_sor');f.get_by_role('button',name='Kopyaları çıkar ve devam et').click()
    bekle(fr,"()=>MZS.S.kos.length>2&&!MZS.S.is");W(.5);u.ek('rot',True);print('rot',gen(fr))
    f.get_by_text('Yalnız süzgeçten geçenleri göster').click();W(.3);f.get_by_role('button',name='PNG kaydet').first.click();W(2);u.ek('rot_hepsi')
    print(os.listdir(u.cal+'/indirilen'),os.listdir(u.cal+'/pano'),os.listdir(u.cal+'/paylas'))
finally:u.son()
