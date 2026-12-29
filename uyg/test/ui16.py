# yardim sayfalari TR + EN, lisans penceresi
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest16',8146,'/tmp/ss16')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def bekle(fr,k,s=90):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    raise SystemExit('ZAMAN: '+k)
O={}
try:
    u.g.set_default_timeout(8000);u.ac();u.panel('/tmp/g2/g');W(1);u.geri()
    for i,ad,g in((3,'dates.html','dts'),(2,'admixture.html','adx')):
        u.bol(i);f=u.f(ad);bekle(f,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok")
        for dil in('tr','en'):
            u.g.evaluate("(d)=>MZK.dilSec?MZK.dilSec(d):0",dil);f.evaluate("(d)=>MZS.dil(d)",dil);W(.5);f.evaluate("()=>MZS.sekme('help')");W(.7);f.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)");W(.3)
            O[g+'_'+dil]=f.evaluate("(g)=>(document.getElementById(g==='dts'?'dts-p-help':'adx-p-help')||document.querySelector('.adx-page:not([hidden])')).innerText",g);u.ek(g+'_'+dil)
finally:u.son()
for k,v in O.items():open('/tmp/ss16/'+k+'.txt','w').write(v);print(k,len(v))
