# gercek pencerede (Xvfb) Chrome: dosya / klasor secicileri xdotool ile
import subprocess,os,time
os.environ['DISPLAY']=':97'
def baslat():
    if not os.path.exists('/tmp/.X11-unix/X97'):
        subprocess.Popen(['Xvfb',':97','-screen','0','1440x960x24'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(1.5);subprocess.Popen(['openbox'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,start_new_session=True);time.sleep(1)
def xd(*a):return subprocess.run(['xdotool',*a],capture_output=True,text=True).stdout.strip()
def ekran(y):subprocess.run('import -window root %s 2>/dev/null || xwd -root -silent | convert xwd:- %s'%(y,y),shell=True)
def sec(yol,bekle=1.5):
    time.sleep(bekle);xd('key','ctrl+l');time.sleep(.3);xd('type','--delay','8',yol);time.sleep(.4);xd('key','Return');time.sleep(.8)
def profil(p,d,**k):return p.chromium.launch_persistent_context(d,channel='chromium',headless=False,args=['--no-first-run','--window-size=1440,940','--window-position=0,0'],no_viewport=True,locale='tr-TR',**k)
def izin():xd('key','Tab');time.sleep(.2);xd('key','Return');time.sleep(.6)
