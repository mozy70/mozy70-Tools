import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest3',8125,'/tmp/ss3')
try:
    u.ac();u.panel('/tmp/qp/a/tgeno');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();time.sleep(2);u.geri()
    u.bol(1);A=u.g.frame_locator('iframe[title="Merge Studio"]') if u.g.locator('iframe[title="Merge Studio"]').count() else None;print('ams title',[x.get_attribute('title') for x in u.g.locator('iframe').all()])
    A=u.g.frame_locator('iframe[src="ams.html"]')
    A.locator('.on input').first.check();u.sec(['/tmp/qp/b/plink.bed','/tmp/qp/b/plink.bim','/tmp/qp/b/plink.fam']) if os.path.exists('/tmp/qp/b/plink.bed') else None
    A.get_by_role('button',name='Set ekle').click();time.sleep(.5)
    A.locator('select').first.select_option('packed');A.locator('.gir').nth(1).fill('birlesik');A.get_by_role('button',name='Klasör seç').click();time.sleep(.5);A.locator('.gir').nth(1).fill('birlesik');A.locator('.gir').nth(1).blur();u.ek('birlestir',False)
    A.locator('button.ana.gen').last.click();time.sleep(4);u.ek('birlesti');A.get_by_role('button',name='panel').first.click() if A.get_by_role('button',name='panel').count() else None;time.sleep(1.5);u.ek('yenipanel')
    print(os.listdir(u.cal+'/cikti'))
    A.get_by_role('button',name='Dönüştür').click();time.sleep(.3);A.locator('select').first.select_option('plink');A.locator('.gir').nth(1).fill('donus');A.locator('.gir').nth(1).blur();u.ek('donustur');A.locator('button.ana.gen').last.click();time.sleep(4);u.ek('donustu')
    A.get_by_role('button',name='Çıkar / böl').click();time.sleep(.3);A.locator('button:has-text("Seç")').first.click();time.sleep(.3);u.ek('cik_sec');A.locator('.pen .sat input').nth(1).check();A.locator('.pen .sat input').nth(3).check();A.locator('.pen .alt button').click();A.get_by_role('button',name='Böl').last.click();A.locator('.gir').nth(1).fill('bolum');A.locator('.gir').nth(1).blur();u.ek('cikar');A.locator('button.ana.gen').last.click();time.sleep(5);u.ek('bolundu')
    print(sorted((x,os.path.getsize(u.cal+'/cikti/'+x)) for x in os.listdir(u.cal+'/cikti')))
    A.get_by_role('button',name="TGENO'ya ekle").click();time.sleep(.4);u.ek('ekle')
finally:u.son()
