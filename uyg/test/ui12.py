import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest12',8142,'/tmp/ss12')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def bekle(fr,k,s=90):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    u.ek('zaman');raise SystemExit('ZAMAN: '+k)
def tablo(L):
    for x in L:print('  ',x)
try:
    u.g.set_default_timeout(8000)
    u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();u.bol(3);d=u.f('dates.html');bekle(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");D=u.g.frame_locator('iframe[src="dates.html"]');u.ek('dates_veri')
    d.evaluate("()=>{const a=self.__dts;a.mAddSrc('A','Turkmen');a.mAddSrc('B','Turkey_Medieval_Byzantine');a.mAddT('Georgian');a.mChanged()}");D.locator('#dts-t-model').click();D.locator('#dts-m-run').click();bekle(d,"()=>self.__dts.S.m.run&&!self.__dts.S.m.busy");W(4);u.ek('dates_sonuc')
    print('dates kayit',os.listdir(u.cal+'/ic/dates'),[os.path.getsize(u.cal+'/ic/dates/'+x) for x in os.listdir(u.cal+'/ic/dates')])
    raw0=d.evaluate("()=>{const r=self.__dts.S.m.run;return [r.pool&&r.pool.mean,r.pool&&r.pool.se,r.ids]}");print(raw0)
    D.locator('#dts-r-png-fit').click();W(.4);u.ek('png_sor');u.g.locator('.ort button').nth(0).click();W(2.5);D.locator('#dts-r-exraw').click();W(1);D.locator('#dts-r-exzip').click();W(4);L0=sorted(os.listdir(u.cal+'/indirilen'));print(L0,os.listdir(u.cal+'/pano'))
    # ADMIXTURE
    u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");u.ek('admx_veri');a.evaluate("()=>MZS.sekme('model')");W(.6)
    a.evaluate("()=>{const S=MZS.S;}")
    def rol(lab,r):
        A.locator('#adx-p-model input[type=search]').first.fill(lab);W(.3);A.locator('#adx-p-model tr',has=u.g.frame_locator('iframe[src="admixture.html"]').get_by_text(lab,exact=True)).first.locator('button',has_text=r).first.click();W(.25)
    for l,r in(('Greek_1','H'),('Greek','R'),('Polish','R'),('Albanian','R')):rol(l,r)
    u.ek('admx_model');A.get_by_role('button',name='Çalıştır').first.click();bekle(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy");W(2.5);a.evaluate("()=>MZS.sekme('results')");W(1);u.ek('admx_sonuc')
    print('Q',a.evaluate("()=>Array.from(MZS.S.run.byK[0].Q).slice(-3)"),'telefon 0.35025593283695 0.3110278143834104 0.3387162527796388','SNP',a.evaluate("()=>MZS.S.run.pre.M"),'sure',a.evaluate("()=>MZS.S.run.secs"))
    A.locator('#adx-p-results button',has_text='yeniden').first.click();W(5)
    print('admx kayit',[(x,os.path.getsize(u.cal+'/ic/admx/'+x)) for x in os.listdir(u.cal+'/ic/admx')]);L1=sorted(os.listdir(u.cal+'/indirilen'));print(L1)
    # uygulama kapandi, yeniden acildi
    os.system('mkdir -p %s/ilk && mv %s/indirilen/* %s/ilk/'%(u.cal,u.cal,u.cal));u.g.reload();W(4);u.bol(3);d=u.f('dates.html');bekle(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");D=u.g.frame_locator('iframe[src="dates.html"]');D.locator('#dts-t-results').click();W(.6);u.ek('dates_yeniden');D.locator('.mz-ka').first.click();W(1.5);u.ek('dates_acildi',True);D.locator('#dts-r-exraw').click();W(1);D.locator('#dts-r-exzip').click();W(4)
    u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('results')");W(.6);u.ek('admx_yeniden');A.locator('.mz-ka').first.click();W(1.5);u.ek('admx_acildi',True)
    A.locator('#adx-p-results button',has_text='yeniden').first.click();W(6);A.locator('#adx-p-results button',has_text='Excel').first.click();W(2);print('yeniden sonrasi',sorted(os.listdir(u.cal+'/indirilen')));print(a.evaluate("()=>MZS.S.log.slice(-4)"));u.ek('son')
finally:u.son()
