# once ui12.py kosulur (kayitli ADMIXTURE kosusu gerekir)
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
# ADMIXTURE PNG dugmeleri: ui12'nin calisma klasorundeki kayitli kosuyla
u=Ui('/tmp/uitest12',8157,'/tmp/ss25',sil=False);W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(10000);u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();u.bol(2);a=u.f('admixture.html');W(3);a.evaluate("()=>MZS.sekme('results')");W(1);A=u.g.frame_locator('iframe[src="admixture.html"]');A.locator('.mz-ka').first.click();W(2.5)
    for i in('copy','down','share'):
        b=A.locator('#adx-png-'+i);b.scroll_into_view_if_needed();b.click();o=[]
        for q in range(70):o.append(b.inner_text());W(.05)
        print(i,list(dict.fromkeys(o)),b.is_enabled())
        W(1.5)
    print(sorted(os.listdir(u.cal+'/pano'))[-2:],sorted(os.listdir(u.cal+'/paylas'))[-2:],a.evaluate("()=>MZS.S.log.slice(-3)"));u.ek('admx_png')
finally:u.son()
