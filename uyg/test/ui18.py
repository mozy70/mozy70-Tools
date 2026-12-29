# sanal etiket alma (.txt .fam .ind .anno), acik tema, yatay ekran, dar ekran
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
os.makedirs('/tmp/etk',exist_ok=True);EL=[x.split() for x in open('/tmp/qp/a/tgeno.ind')];open('/tmp/etk/a.txt','w').write(''.join('%s\tGrupT\n'%x[0] for x in EL[:3]));open('/tmp/etk/a.fam','w').write(''.join('GrupF %s 0 0 1 -9\n'%x[0] for x in EL[3:5]));open('/tmp/etk/a.ind','w').write(''.join('%s M GrupI\n'%x[0] for x in EL[10:13]));open('/tmp/etk/a.anno','w').write('Genetic ID\tGroup ID\n'+''.join('%s\tGrupA\n'%x[0] for x in EL[20:23]))
u=Ui('/tmp/uitest18',8148,'/tmp/ss18')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(8000);u.ac();u.panel('/tmp/qp/a/tgeno');u.g.get_by_role('button',name='Sanal etiketler',exact=True).click();W(.4)
    for z in('txt','fam','ind','anno'):
        u.g.locator('.pen input[type=file]').first.set_input_files('/tmp/etk/a.'+z);W(1);print(z,u.g.locator('.ort').inner_text().replace('\n',' | ') if u.g.locator('.ort').count() else 'SORU YOK '+str(u.g.locator('.tst').all_inner_texts()));u.g.locator('.ort button.ana').click();W(1.2)
    print(u.g.evaluate("()=>MZK.SN.L.map(g=>[g.ad,g.u.length,g.kop])"));u.ek('etiketler',True);u.geri()
    u.g.evaluate("()=>document.querySelector('#ayr').click()");W(.4);u.g.get_by_role('button',name='Açık',exact=True).click();W(.3);u.geri();u.g.locator('#pnl').click();W(.4);u.g.get_by_role('button',name='Sanal etiketler').first.click();W(.4);u.ek('acik');u.geri()
    f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html');f.locator('button:has-text("Seç")').nth(1).click();W(.5);u.ek('secici_acik');f.locator('.pen .alt button').click();W(.3)
    u.g.set_viewport_size({'width':844,'height':390});W(.5);u.ek('yatay');u.g.locator('#pnl').click();W(.4);u.ek('yatay_etiket');u.geri();u.g.set_viewport_size({'width':340,'height':700});W(.5);print('dar tasma',fr.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]"),u.g.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]"));u.ek('dar')
finally:u.son()
