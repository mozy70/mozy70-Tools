import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest8',8135,'/tmp/ss8')
try:
    u.ac();u.panel('/tmp/qp/uz/uz');u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]')
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2);f.locator('.pen .alt button').click();time.sleep(.15)
    koy(0,['Turkey_SoutheastTrabzon_modern.HO','Turkey_Kirklareli_LateOttoman.SG']);koy(1,['Russia_Samara_EBA_Yamnaya.AG','Turkey_Marmara_Barcin_N.AG','Iran_GanjDareh_N.AG','Mongolia_EIA_SlabGrave_1.AG']);koy(2,['Mbuti.DG','Onge.DG','Luxembourg_Mesolithic.DG','Russia_Karelia_HG.AG','Israel_Natufian.AG','Georgia_Kotias_Mesolithic.SG','Han.DG']);u.ek('model')
    f.get_by_role('button',name='Çalıştır').click();time.sleep(3);u.ek('ozet');fr=u.f('qpadm.html')
    ol=lambda:fr.evaluate("()=>[...document.querySelectorAll('table.tb')].filter(t=>t.offsetParent).map(t=>[t.scrollWidth,t.closest('.gv').clientWidth])")
    print('ozet tablo/kart genisligi',ol());f.locator('.sut.tik').first.click();time.sleep(.3)
    for i in range(f.locator('summary').count()):f.locator('summary').nth(i).click()
    time.sleep(.3);u.ek('ayrinti');print('ayrinti',ol());f.locator('.pen .bs button').first.click()
    f.get_by_role('button',name='Rotasyon').click();time.sleep(.3);koy(0,['Turkey_SoutheastTrabzon_modern.HO']);koy(1,['Russia_Samara_EBA_Yamnaya.AG','Turkey_Marmara_Barcin_N.AG','Iran_GanjDareh_N.AG','Mongolia_EIA_SlabGrave_1.AG','Georgia_Kotias_Mesolithic.SG']);koy(2,['Mbuti.DG','Onge.DG','Luxembourg_Mesolithic.DG','Russia_Karelia_HG.AG','Israel_Natufian.AG','Han.DG']);f.get_by_role('button',name='Rotasyonu başlat').click();time.sleep(3);fr.evaluate("()=>window.scrollTo(0,420)");time.sleep(.3);u.ek('rot');print('rotasyon',ol())
finally:u.son()
