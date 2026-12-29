import sys,os;os.environ['DIL']='-';sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
# ilk acilis: telefon dili Turkce olsa da uygulama Ingilizce (ABD) acilir; Ayarlar'dan Turkce secilir ve kalir. Pil karti sistem ayarini acar
u=Ui('/tmp/uitest27',8167,'/tmp/ss27');W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(9000);u.ac();W(2);u.ek('ilk');m=u.g.evaluate("()=>[navigator.language,document.documentElement.lang,MZ_dil_,document.body.innerText.slice(0,400)]");print(m)
    b=u.g.locator('.ort');print('pil penceresi:',b.first.inner_text() if b.count() else None)
    if b.count():u.g.locator('.ort button').last.click();W(.5)
    if u.g.locator('.pen .bs button').count():u.geri()
    for i,ad in enumerate(('qpadm','ams','admixture','dates')):
        u.bol(i);W(1.5);f=u.f(ad+'.html');t=f.evaluate("()=>document.body.innerText");tr=[x for x in ('ş','ğ','ı','İ') if x in t];print(ad,f.evaluate("()=>document.documentElement.lang"),'Turkce harf:',tr,[l for l in t.split('\n') if any(x in l for x in 'şğıİ')][:3]);u.ek(ad)
        h=f.evaluate("()=>{const o=[];for(const s of [self.ADX_D&&ADX_D.en,self.DTS_I18N&&Object.fromEntries(Object.entries(DTS_I18N).map(([k,v])=>[k,v.en])),self.MZ_M&&Object.fromEntries(Object.entries(MZ_M).map(([k,v])=>[k,v[1]]))])if(s)for(const k in s)if(/\\b(cancelled|recognised|behaviour|colour|labelled|judgement|licence)\\b/i.test(String(s[k])))o.push(k);return o}");print('   Ingiliz yazimi kalan anahtarlar:',h)
    u.g.locator('#ayr').click();W(1);u.ek('ayar',True);print(u.g.locator('.pen .gv').first.inner_text()[:700]);u.g.get_by_role('button',name='Türkçe').click();W(1);u.ek('ayar_tr');print(u.g.locator('.pen .gv').first.inner_text()[:330]);u.g.reload();W(2);print('yeniden:',u.g.evaluate("()=>MZ_dil_"))
finally:u.son()
