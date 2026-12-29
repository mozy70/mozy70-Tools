import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest7',8133,'/tmp/ss7')
def bekle(s,az=60):
    t=time.time()
    while time.time()-t<az:
        if s():return time.time()-t
        u.g.wait_for_timeout(100)
    return -1
try:
    u.ac();u.sec(['/tmp/buyuk/v66.'+x for x in('geno','snp','ind')]);u.g.get_by_text('Panel seç',exact=True).click();print('panel okuma sn: %.1f'%bekle(lambda:'birey' in u.g.locator('#pnl').inner_text() and 'kunuyor' not in u.g.locator('#pnl').inner_text()));u.ek('panel');u.g.locator('.pen .bs button').first.click()
    f=u.g.frame_locator('iframe[src="qpadm.html"]');t=time.time();f.locator('button:has-text("Seç")').nth(0).click();f.locator('.pen .sat').first.wait_for();print('secici acilis sn: %.2f'%(time.time()-t));f.locator('.pen input').first.fill('Pop0003');u.g.wait_for_timeout(500);u.ek('secici');f.locator('.pen .alt button').click()
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2);f.locator('.pen .alt button').click();time.sleep(.15)
    P=['Pop%04d_%s'%(i,['N','BA','IA','Med','o1'][i%5]) for i in range(12)]
    koy(0,P[:1]);koy(1,P[1:3]);koy(2,P[3:9])
    for a in('allsnps = FALSE','allsnps = TRUE'):
        f.get_by_role('button',name='Model',exact=True).click();f.get_by_role('button',name=a).click();f.get_by_role('button',name='Çalıştır').click();u.g.wait_for_timeout(300);print(a,'kosu sn: %.1f'%bekle(lambda:u.g.locator('#isl').is_hidden(),120));u.g.wait_for_timeout(400);u.ek('sonuc')
    for i,ad in((2,'admixture.html'),(3,'dates.html')):
        u.g.locator('#alt button').nth(i).click();fr=u.f(ad);t=time.time();u.g.wait_for_timeout(500);print(ad,'veri sekmesi sn: %.1f'%bekle(lambda:fr.evaluate("()=>{var S=self.MZS&&self.MZS.S;return !!(S&&S.lab&&S.check)}"),90));u.ek(ad[:5])
finally:u.son()
