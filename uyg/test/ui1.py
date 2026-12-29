import subprocess,time,json,os,shutil,sys,urllib.request
from playwright.sync_api import sync_playwright
CAL='/tmp/uitest';shutil.rmtree(CAL,ignore_errors=True);PORT=8123
sv=subprocess.Popen(['node','/home/claude/uyg/test/sahte.js',str(PORT),'/tmp/qp/a',CAL],stdout=subprocess.PIPE,stderr=open('/tmp/sahte.err','w'));sv.stdout.readline()
def sec(L):urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/_sec'%PORT,data=json.dumps(L).encode()))
SS='/tmp/ss/';os.makedirs(SS,exist_ok=True)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='tr-TR');g=c.new_page();hat=[]
    g.on('console',lambda m:(m.type=='error' and hat.append(m.text)));g.on('pageerror',lambda e:hat.append('PAGEERROR '+str(e)))
    g.goto('http://127.0.0.1:%d/'%PORT);time.sleep(1.2);g.screenshot(path=SS+'01_acilis.png')
    sec(['/tmp/qp/a/packed.geno','/tmp/qp/a/packed.snp','/tmp/qp/a/packed.ind']);g.get_by_text('Panel seç',exact=True).click();time.sleep(1.5);g.screenshot(path=SS+'02_panel.png')
    g.locator('.pen .bs button').first.click();time.sleep(.5);f=g.frame_locator('iframe[title="qpAdm Studio"]');g.screenshot(path=SS+'03_model.png')
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2)
        f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2)
        if i==0:g.screenshot(path=SS+'04_secici.png')
        f.locator('.pen .alt button').click();time.sleep(.15)
    koy(0,['Hedef1','Hedef2']);koy(1,['Yamnaya','AnatoliaN','IranN']);koy(2,['Mbuti','Onge','WHG','EHG','Natufian','CHG','Han']);g.screenshot(path=SS+'05_dolu.png',full_page=False)
    f.get_by_role('button',name='Çalıştır').click();time.sleep(3);g.screenshot(path=SS+'06_sonuc.png');f.locator('tr.tik').first.click();time.sleep(.3);f.locator('summary').first.click();time.sleep(.3);g.screenshot(path=SS+'07_ayrinti.png')
    f.locator('.pen .bs button').first.click();f.get_by_role('button',name='Excel').click();f.get_by_role('button',name='RAW').click();time.sleep(1);g.screenshot(path=SS+'08_kaydet.png')
    f.get_by_role('button',name='Rotasyon').click();time.sleep(.3);koy(0,['Hedef1']);koy(1,['Yamnaya','AnatoliaN','IranN','SlabGrave','WHG','CHG']);koy(2,['Mbuti','Onge','Han','Natufian','EHG']);g.screenshot(path=SS+'09_rot.png');f.get_by_role('button',name='Rotasyonu başlat').click();time.sleep(4);g.screenshot(path=SS+'10_rotson.png')
    f.get_by_role('button',name='f istatistikleri').click();time.sleep(.3);koy(0,['Mbuti']);koy(1,['Hedef1','WHG','Han']);koy(2,['Yamnaya','EHG','Onge']);f.get_by_role('button',name='Çalıştır').click();time.sleep(2.5);g.screenshot(path=SS+'11_fs.png')
    print('hatalar',hat);print(os.listdir(CAL+'/indirilen'));b.close()
finally:
    sv.kill();print(open('/tmp/sahte.err').read()[:1500])
