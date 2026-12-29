import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest4',8126,'/tmp/ss4')
try:
    u.ac();u.panel('/tmp/qp/a/tgeno');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();time.sleep(2);u.geri()
    u.bol(2);time.sleep(1.5);u.ek('adx_veri');A=u.g.frame_locator('iframe[src="admixture.html"]');fr=u.f('admixture.html');fr.evaluate("()=>MZS.sekme('model')");time.sleep(.6)
    def rol(lab,r):
        A.locator('#adx-p-model input[type=search]').first.fill(lab);time.sleep(.3)
        A.locator('#adx-p-model tr',has=u.g.frame_locator('iframe[src="admixture.html"]').get_by_text(lab,exact=True)).first.locator('button',has_text=r).first.click();time.sleep(.25)
    print([b.inner_text() for b in A.locator('#adx-p-model tbody tr').first.locator('button').all()], A.locator('#adx-p-model tbody tr').count())
    u.ek('adx_model0',True)
    for l,r in (('Hedef1','H'),('ancestry','H'),('Yamnaya','R'),('AnatoliaN','R'),('IranN','R')):
        try:rol(l,r)
        except Exception as e:print('ROL',l,str(e)[:200])
    u.ek('adx_model');A.get_by_role('button',name='Çalıştır').first.click();time.sleep(8);u.ek('adx_kosu');fr.evaluate("()=>MZS.sekme('results')");time.sleep(1.5);u.ek('adx_sonuc');print('SONUC',fr.evaluate("()=>MZS.S.log.slice(-14)"));H=fr.evaluate("()=>document.documentElement.scrollWidth");print('genislik',H)
    for k in range(1,4):
        fr.evaluate("(y)=>window.scrollTo(0,y)",k*650);time.sleep(.4);u.ek('adx_sonuc%d'%k)
    B=[b.inner_text() for b in A.locator('#adx-p-results button').all()];print(B)
    for ad in ('Excel','ZIP','PNG'):
        z=A.locator('#adx-p-results button:visible',has_text=ad)
        if z.count():
            try:z.first.click();time.sleep(3)
            except Exception as e:print('TIK',ad,str(e)[:200])
    print(os.listdir(u.cal+'/indirilen') if os.path.exists(u.cal+'/indirilen') else 'indirilen yok')
finally:u.son()
