import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest12',8143,'/tmp/ss13',sil=False)
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def bekle(fr,k,s=90):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    u.ek('zaman');raise SystemExit('ZAMAN: '+k)
try:
    u.g.set_default_timeout(8000);u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('results')");W(.6);A.locator('.mz-ka').first.click();W(1)
    for ad in('Yeniden üretim','P_ref','ADMIXTURE dosyaları','Referans alel','P_fit'):
        t=time.time();n=len(os.listdir(u.cal+'/indirilen'));A.locator('#adx-p-results button',has_text=ad).first.click()
        for i in range(200):
            W(.25)
            if len(os.listdir(u.cal+'/indirilen'))>n:break
        print(ad,round(time.time()-t,1),'sn',a.evaluate("()=>MZS.S.log.slice(-2)"))
    print([(x,os.path.getsize(u.cal+'/indirilen/'+x)) for x in os.listdir(u.cal+'/indirilen')])
    # sanal etiket ADMIXTURE'dan
    a.evaluate("()=>MZS.sekme('data')");W(.6);A.locator('#adx-dinds input[type=checkbox]').nth(0).check();A.locator('#adx-dinds input[type=checkbox]').nth(1).check();A.locator('#adx-vl-in').fill('Deneme grubu');A.locator('#adx-vl-give').click();W(3);u.ek('admx_sanal',True);print('sanal',u.g.evaluate("()=>MZK.SN.L"),a.evaluate("()=>MZS.S.lab.rows.filter(r=>r.v).map(r=>[r.label,r.n,r.v])"));print(a.evaluate("()=>[MZS.S.run.id,MZS.S.lab.inds.slice(0,3)]"))
    u.bol(3);d=u.f('dates.html');bekle(d,"()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok");print('dates etiketleri',d.evaluate("()=>self.__dts.S.labRows.filter(r=>/Deneme/.test(r.label))"));u.ek('dates_veri')
    u.bol(1);W(1);B=u.g.frame_locator('iframe[src="ams.html"]');B.get_by_role('button',name='Dönüştür').click();W(.5);u.ek('ams_sanal',True);B.locator('input.gir').first.fill('sanalli');B.get_by_role('button',name='Klasör seç').click();W(.5);B.get_by_role('button',name='Başlat').click();W(9);u.ek('ams_son');print(os.listdir(u.cal+'/cikti'));os.system("cut -c1-80 %s/cikti/sanalli.ind | head -3;grep -c Deneme %s/cikti/sanalli.ind; cmp %s/cikti/sanalli.geno /tmp/g2/g.geno && echo GENO-AYNI"%((u.cal,)*3))
finally:u.son()
