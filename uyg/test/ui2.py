import subprocess,time,json,os,shutil,sys,urllib.request,glob
from playwright.sync_api import sync_playwright
CAL='/tmp/uitest2';shutil.rmtree(CAL,ignore_errors=True);PORT=8124
sv=subprocess.Popen(['node','/home/claude/uyg/test/sahte.js',str(PORT),'/tmp/qp/a',CAL],stdout=subprocess.PIPE,stderr=open('/tmp/sahte2.err','w'));sv.stdout.readline()
def sec(L):urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/_sec'%PORT,data=json.dumps(L).encode()))
SS='/tmp/ss2/';shutil.rmtree(SS,ignore_errors=True);os.makedirs(SS)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='tr-TR');g=c.new_page();hat=[]
    g.on('console',lambda m:(m.type=='error' and hat.append(m.text)));g.on('pageerror',lambda e:hat.append('PAGEERROR '+str(e)))
    g.goto('http://127.0.0.1:%d/'%PORT);time.sleep(1)
    sec(['/tmp/qp/a/tgeno.geno','/tmp/qp/a/tgeno.snp','/tmp/qp/a/tgeno.ind']);g.get_by_text('Panel seç',exact=True).click();time.sleep(1)
    g.get_by_role('button',name='Kitlerim').click();sec(['/tmp/qp/kitham/23andme.txt','/tmp/qp/kitham/ancestry.txt','/tmp/qp/kitham/myheritage.txt']);g.get_by_role('button',name='Kit ekle').click();time.sleep(2.5);g.screenshot(path=SS+'01_kit.png',full_page=True)
    g.locator('.pen .bs button').first.click();time.sleep(1.5);g.screenshot(path=SS+'02_serit.png')
    g.locator('#alt button').nth(3).click();time.sleep(3);g.screenshot(path=SS+'03_dates.png');d=g.frame_locator('iframe[title="DATES"]');d.locator('#dts-t-model').click();time.sleep(.5);g.screenshot(path=SS+'04_dates_model.png')
    fr=[x for x in g.frames if 'dates.html' in x.url][0]
    fr.evaluate("()=>{const a=self.__dts,L=a.S.lab;a.mAddSrc('A','Yamnaya');a.mAddSrc('B','AnatoliaN');a.mAddT('Hedef1');a.mChanged()}");time.sleep(.5);g.screenshot(path=SS+'05_dates_model2.png');d.locator('#dts-m-run').click();time.sleep(6);g.screenshot(path=SS+'06_dates_son.png');d.locator('#dts-t-results').click();time.sleep(2);g.screenshot(path=SS+'07_dates_sonuc.png',full_page=False);print('DATES log',fr.evaluate("()=>self.__dts.S.log.slice(-12)"))
    g.locator('#alt button').nth(2).click();time.sleep(2.5);g.screenshot(path=SS+'08_admx.png');a=[x for x in g.frames if 'admixture.html' in x.url][0];print('ADMX log',a.evaluate("()=>self.MZS.S.log.slice(-6)"));a.evaluate("()=>MZS.sekme('model')");time.sleep(.5);g.screenshot(path=SS+'09_admx_model.png')
    g.locator('#alt button').nth(1).click();time.sleep(1);g.screenshot(path=SS+'10_ams.png')
    print('hatalar',hat);b.close()
finally:
    sv.kill();print(open('/tmp/sahte2.err').read()[:1500])
