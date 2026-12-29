import subprocess,time,json,os,shutil,urllib.request,glob
from playwright.sync_api import sync_playwright
class Ui:
    def __init__(s,cal,port,ss,sil=True,ctx=None):
        if sil:shutil.rmtree(cal,ignore_errors=True)
        s.cal=cal;s.port=port;s.ss=ss;shutil.rmtree(ss,ignore_errors=True);os.makedirs(ss)
        s.sv=subprocess.Popen((['/home/claude/uyg/test/jvm/kos.sh',str(port),'-',cal] if os.environ.get('JVM') else ['node','/home/claude/uyg/test/sahte.js',str(port),'-',cal]),stdout=subprocess.PIPE,stderr=open(cal.rstrip('/')+'.err','w'));s.sv.stdout.readline();s.p=sync_playwright().start();s.b=s.p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);s.c=s.b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,locale='tr-TR');os.environ.get('DIL','tr')!='-' and s.c.add_init_script("try{if(!localStorage.getItem('mz_dil'))localStorage.setItem('mz_dil','%s')}catch(e){}"%os.environ.get('DIL','tr'));s.g=s.c.new_page();s.hat=[];s.i=0
        s.g.on('console',lambda m:(m.type=='error' and s.hat.append(m.text)));s.g.on('pageerror',lambda e:s.hat.append('PAGEERROR '+str(e)+' '+str(getattr(e,'stack',''))[:300]))
    def sec(s,L):urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/_sec'%s.port,data=json.dumps(L).encode()))
    def ac(s):s.g.goto('http://127.0.0.1:%d/'%s.port);time.sleep(1)
    def panel(s,k,uz=('geno','snp','ind')):
        s.sec([k+'.'+x for x in uz]);s.g.get_by_text('Panel seç',exact=True).click();time.sleep(1.2)
    def geri(s):s.g.locator('.pen .bs button').first.click();time.sleep(.4)
    def bol(s,i):s.g.locator('#alt button').nth(i).click();time.sleep(1.2)
    def f(s,ad):
        for i in range(40):
            L=[x for x in s.g.frames if ad in x.url]
            if L:return L[0]
            s.g.wait_for_timeout(250)
        raise SystemExit('cerceve yok: '+ad+' '+str([x.url for x in s.g.frames]))
    def ek(s,ad,tam=False):s.i+=1;s.g.screenshot(path='%s/%02d_%s.png'%(s.ss,s.i,ad),full_page=tam)
    def son(s):
        print('SAYFA HATALARI:',s.hat);s.b.close();s.p.stop();s.sv.kill();e=open(s.cal.rstrip('/')+'.err').read();print('HIZMET:',e[:int(os.environ.get('KES','1500'))]) if e else None
        from PIL import Image
        F=sorted(glob.glob(s.ss+'/*.png'))
        for k in range(0,len(F),5):
            I=[Image.open(f).convert('RGB').resize((390,844)) for f in F[k:k+5]];w=Image.new('RGB',(400*len(I),844),'white')
            for i,x in enumerate(I):w.paste(x,(i*400,0))
            w.save('%s/t%d.jpg'%(s.ss,k//5))
        print([os.path.basename(x) for x in F])
