# uc dosya tek tek secilince: yeniden acilista izin; surukleyip birakma
import sys;sys.argv=['x'];src=open('/home/claude/html/test/s5.py').read();i=src.index("snp_kit(A+");j=src.index("class V:");k=src.index("u=V()\ntry:")
exec((src[:i]+src[j:k]).replace("/tmp/hs/s5","/tmp/hs/s8").replace("os.makedirs(A+'/kit');",""))
u=V()
try:
    u.g.get_by_role('button',name='Dosyaları seç').click();time.sleep(1.5);Q.xd('key','ctrl+l');time.sleep(.3);Q.xd('type','--delay','8','/tmp/uc/tgeno.geno');time.sleep(.5);u.ek('a');Q.xd('key','Escape');time.sleep(.3);u.ek('b')
    if not u.g.evaluate("()=>!!MZK.set"):
        # dizine gir, hepsini sec
        u.ek('c')
    Q.xd('key','Escape');u.W(.6)
    # surukle birak: gercek dosya yollariyla (tutamac verir)
    c=u.c.new_cdp_session(u.g);D=dict(items=[],files=['/tmp/uc/tgeno.geno','/tmp/uc/tgeno.snp','/tmp/uc/tgeno.ind'],dragOperationsMask=1)
    for t in('dragEnter','dragOver','drop'):c.send('Input.dispatchDragEvent',dict(type=t,x=1100,y=400,data=D));u.W(.3)
    u.g.wait_for_function("()=>MZK.P||MZK.hata",timeout=30000);kon('surukleyip birakinca panel acilir',u.g.evaluate("()=>MZK.P&&MZK.P.nind")==71);print(u.g.evaluate("()=>MZK.set.files.geno._u"));u.W(.6);u.ek('birakildi');u.kapat()
    u=V();kon('yeniden acilista izin istenir','Yeniden açmak için tıkla' in u.g.locator('#pnl').inner_text());u.g.locator('#pnl').click();u.W(1);u.ek('izin1');n=0
    while not u.g.evaluate("()=>!!MZK.P") and n<4:Q.izin();u.W(1.2);n+=1;u.ek('izin_sonra%d'%n)
    print('izin sorusu sayisi',n);kon('izinle panel acildi',u.g.evaluate("()=>MZK.P&&MZK.P.nind")==71)
except Exception as e:
    print('HATA',str(e)[:900]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.kapat();ozet()
