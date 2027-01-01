# HTML surumu sinamalari: dosya diskten acilir. Ui(girdi=True): secici yerine <input> yolu (basliksiz tarayici)
import os,time,glob,json
from playwright.sync_api import sync_playwright
H=glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../build/mozy70_Tools_HTML_v*.html')[0];H=os.path.abspath(H)
class Ui:
    def __init__(s,ss,dil='tr',gen=(1440,900),profil=None,girdi=True,chan='chromium'):
        s.ss=ss;os.makedirs(ss,exist_ok=True);s.i=0;s.hat=[];s.p=sync_playwright().start();kw=dict(channel=chan,viewport=dict(width=gen[0],height=gen[1]),locale='tr-TR',accept_downloads=True)
        if profil:s.b=None;s.c=s.p.chromium.launch_persistent_context(profil,**kw)
        else:s.b=s.p.chromium.launch(channel=chan);kw.pop('channel');s.c=s.b.new_context(**kw)
        s.c.grant_permissions(['clipboard-read','clipboard-write'])
        s.c.add_init_script(("delete window.showOpenFilePicker;delete window.showDirectoryPicker;" if girdi else "")+("try{if(!localStorage.getItem('mz70t.mz_dil'))localStorage.setItem('mz70t.mz_dil','%s')}catch(e){}"%dil if dil else ""))
        s.g=s.c.new_page();s.g.set_default_timeout(15000);s.g.on('console',lambda m:m.type=='error' and s.hat.append(m.text[:400]));s.g.on('pageerror',lambda e:s.hat.append('PAGEERROR '+str(e)[:400]));s.g.goto('file://'+H);s.g.wait_for_timeout(700)
    def W(s,t):s.g.wait_for_timeout(int(t*1000))
    def dosya(s,tikla,L):
        with s.g.expect_file_chooser() as f:tikla()
        f.value.set_files(L)
    def panel(s,k,uz=('geno','snp','ind'),bek=60):
        if not s.g.locator('.pen').count():s.g.locator('#pnl').click()
        s.dosya(lambda:s.g.get_by_role('button',name='Dosyaları seç').click(),[k+'.'+x for x in uz])
        s.g.wait_for_function("()=>MZK.P||MZK.hata",timeout=bek*1000);s.W(.3);s.g.keyboard.press('Escape');s.W(.2)
    def bol(s,i,ad):s.g.locator('#alt button').nth(i).click();s.W(.8);return s.f(ad)
    def f(s,ad):
        i={'qpadm':'qpadm','ams':'ams','admx':'admx','dates':'dates'}[ad];h=s.g.wait_for_selector('#gvd iframe >> nth=%d'%s.g.evaluate("(k)=>Array.from(document.querySelectorAll('#gvd iframe')).indexOf(MZK.cer[k])",i));return h.content_frame()
    def ek(s,ad):s.i+=1;y='%s/%02d_%s.png'%(s.ss,s.i,ad);s.g.screenshot(path=y);return y
    def son(s):print('SAYFA HATALARI:',s.hat[:8]);s.c.close();s.b and s.b.close();s.p.stop()
K=[0,0]
def kon(ad,v):K[0 if v else 1]+=1;print(('GECTI ' if v else 'KALDI ')+ad);return v
def ozet():print('SONUC gecen=%d kalan=%d'%tuple(K))
def yap(u,f,i,m,tum=True):
    u.g.evaluate("(m)=>MZ.panoMetin(m)",m);f.locator('.arac').nth(i).get_by_role('button',name='Yapıştır').click();u.W(.3);a=f.locator('.pen textarea')
    if a.input_value()!=m:a.fill(m)
    u.W(.3);(f.locator('.pen .alt button').last if tum else f.locator('.pen .alt button').first).click();u.W(.2)
