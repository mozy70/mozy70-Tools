import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
# F22: PNG'de oran tablosu her hedef sayisinda acilir; tablo eksiksiz, gorsel uretilir. 68 hedefli gercek kosu, sonra ayni kosunun satirlari cogaltilarak 340, 2.040 ve 10.200 hedef
from PIL import Image;Image.MAX_IMAGE_PIXELS=None
u=Ui('/tmp/uitest26',8166,'/tmp/ss26');W=lambda t:u.g.wait_for_timeout(int(t*1000))
def bekle(fr,k,s=90):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    u.ek('zaman');raise SystemExit('ZAMAN: '+k)
try:
    u.g.set_default_timeout(9000);u.ac();u.panel('/tmp/g2/g');W(1.5);u.geri();u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");a.evaluate("()=>MZS.sekme('model')");W(.6)
    for l,r in(('Turkey_N','H'),('Israel_Natufian','R'),('Iran_GanjDareh_N','R'),('Russia_Karelia_Mesolithic','R')):A.locator('#adx-p-model input[type=search]').first.fill(l);W(.3);A.locator('#adx-p-model tr',has=A.get_by_text(l,exact=True)).first.locator('button',has_text=r).first.click();W(.25)
    A.get_by_role('button',name='Çalıştır').first.click();k=A.get_by_role('button',name='Olduğu gibi devam et');k.first.wait_for(timeout=60000);k.first.click()
    bekle(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy",240);W(2);a.evaluate("()=>MZS.sekme('results')");W(1.5)
    for kat in(1,5,30,150):
        if kat>1:a.evaluate("k=>{const x=MZS.S.run.byK[0],h=x.rows.filter(r=>!r.ref);if(!self.ilk)self.ilk=h.slice();x.rows=x.rows.filter(r=>r.ref);for(let i=0;i<k;i++)self.ilk.forEach(r=>x.rows.push(Object.assign({},r,{id:r.id+(i?'_'+i:'')})));MZS.sekme('data');MZS.sekme('results')}",kat);W(3)
        c=A.locator('#adx-png-tab input');n=a.evaluate("()=>MZS.S.run.byK[0].rows.filter(r=>!r.ref).length");c.scroll_into_view_if_needed()
        assert c.is_enabled(),'kutu kapali'
        if not c.is_checked():c.check()
        if kat==1:u.ek('kutu')
        assert not a.evaluate("()=>/en çok 30|tablo PNG'ye en çok/.test(document.body.innerText)")
        once=set(os.listdir(u.cal+'/indirilen')) if os.path.isdir(u.cal+'/indirilen') else set();t=time.time();A.locator('#adx-png-down').click()
        for i in range(400):
            y=(set(os.listdir(u.cal+'/indirilen')) if os.path.isdir(u.cal+'/indirilen') else set())-once
            if y:break
            W(.1)
        sure=time.time()-t;W(1);f=u.cal+'/indirilen/'+list(y)[0];im=Image.open(f);im.load();print(n,'hedef:',im.size,round(os.path.getsize(f)/1e6,1),'MB',round(sure,1),'sn',a.evaluate("()=>MZS.S.log.filter(x=>/PNG table/.test(JSON.stringify(x))).slice(-1)"));os.system("cp '%s' /tmp/ss26/tablo_%d.png_"%(f,n));os.remove(f)
    y=a.evaluate("()=>[ADX_D.tr.h_results,ADX_D.en.h_results].map(s=>/30/.test(s.split('PNG')[1]||''))");print('Yardim metninde 30 siniri:',y)
finally:u.son()
