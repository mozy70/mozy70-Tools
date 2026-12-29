import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
# F21: on plan suresi (Android 15, dataSync 6 saat) is surerken dolarsa is kesilmez, bildirim cikar; uygulama ekrana gelince hizmet yeniden on plana gecer. Kisa iste etkisizdir
u=Ui('/tmp/uitest28',8168,'/tmp/ss28');W=lambda t:u.g.wait_for_timeout(int(t*1000));G=lambda y,d=None:urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8168'+y,data=d)).read()
def bekle(fr,k,s=120):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    raise SystemExit('ZAMAN: '+k)
E=lambda:open('/tmp/uitest28.err').read()
try:
    u.g.set_default_timeout(9000);u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('model')");W(.6)
    a.evaluate("()=>{MZS.S.mode='unsup';MZS.sekme('model')}");W(.5);A.locator('#adx-p-model input[type=search]').first.fill('Turkey_Medieval_Byzantine');W(.3);A.locator('#adx-p-model tr',has=A.get_by_text('Turkey_Medieval_Byzantine',exact=True)).first.locator('button').first.click();W(.4)
    a.evaluate("()=>{MZS.S.par.kmin='2';MZS.S.par.kmax='2';MZS.S.par.seeds='2'}");A.get_by_role('button',name='Çalıştır').first.click()
    for i in range(80):
        k=A.get_by_role('button',name='Olduğu gibi devam et')
        if k.count():k.first.click();break
        if a.evaluate("()=>MZS.S.busy==='run'"):break
        W(.25)
    bekle(a,"()=>MZS.S.busy==='run'");W(1.5);print('surerken:',a.evaluate("()=>MZS.S.busy"));n0=E().count('ANDROID on plan\n');G('/_sure');W(.8);e=E();print('on plandan cikti',e.count('on plandan cik'),'| sure bildirimi',e.count('bildirim no 2'),'| is suruyor',a.evaluate("()=>MZS.S.busy"))
    G('/_gonder',b'{"h":"on"}');W(1.2);print('yeniden on planda',E().count('ANDROID on plan\n')-n0,'| is suruyor',a.evaluate("()=>MZS.S.busy"));bekle(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy",240);print('kosu bitti',a.evaluate("()=>MZS.S.runs.length"))
    n1=E().count('ANDROID on plan\n');G('/_gonder',b'{"h":"on"}');W(1);print('is yokken on plana gecmez:',E().count('ANDROID on plan\n')==n1)
finally:u.son()
