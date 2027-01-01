# 10,7 GB'lik panel: dosya dosya secim, qpAdm, donusturme (diske akitma), iptal; yeniden acilista uc dosyanin izni
import sys;sys.argv=['x'];src=open('/home/claude/html/test/s5.py').read();i=src.index("snp_kit(A+");j=src.index("class V:");k=src.index("u=V()\ntry:")
import re
exec((src[:i]+src[j:k]).replace("/tmp/hs/s5","/tmp/hs/s6").replace("os.makedirs(A+'/kit');",""))
def bellek():
    o=subprocess.run("ps -eo rss,args | grep '[t]ype=renderer' | awk '{print $1}' | sort -n | tail -1",shell=True,capture_output=True,text=True).stdout.strip();return int(o or 0)//1024
u=V()
try:
    u.g.get_by_role('button',name='Klasör seç').click();Q.sec('/tmp/buyuk');u.W(1);Q.izin();u.W(.5)
    t=time.time();u.g.wait_for_function("()=>MZK.P||MZK.hata",timeout=120000);print('panel sn',round(time.time()-t,1),u.g.evaluate("()=>MZK.hata||[MZK.P.nind,MZK.P.nsnp]"));u.W(.5);u.g.keyboard.press('Escape');u.ek('panel')
    f=u.f('qpadm');f.evaluate("()=>{MZS.S.par.ay='kapali'}")
    for i,m in enumerate(('Grup100','Grup1,Grup2,Grup101','Grup0,Grup3,Grup102,Grup103,Grup396,Grup397')):
        f.locator('.arac').nth(i).get_by_role('button',name='Yapıştır').click();u.W(.4);f.locator('.pen textarea').fill(m);u.W(.3);f.locator('.pen .alt button').last.click();u.W(.2)
    t=time.time();f.get_by_role('button',name='Çalıştır').click();f.wait_for_function("()=>MZS.S.kos.length>0&&!MZS.S.is||document.querySelector('.tst.kotu')",timeout=60000);print('qpAdm sn',round(time.time()-t,1),f.evaluate("()=>MZS.S.kos[0]&&Object.values(MZS.S.kos[0].R)[0].w"))
    a=u.bol(1,'ams');a.get_by_role('button',name='Dönüştür').click();u.W(.3);a.locator('.gv input.gir').first.fill('kopya');a.locator('.gv input.gir').first.press('Tab');a.get_by_role('button',name='Klasör seç').click();Q.sec(A+'/cikti');u.W(.7);Q.izin();u.W(1)
    # once iptal
    a.get_by_role('button',name='Başlat').click();u.W(.5);print(a.locator('.ort').inner_text().split('\n')[0]);a.get_by_role('button',name='Yeni dosya yaz').click();u.W(8);u.ek('yaziliyor');print('iptalden once',a.locator('#ilr').inner_text().replace('\n',' | '),'bellek MB',bellek(),os.listdir(A+'/cikti'));a.get_by_role('button',name='İptal').click();u.W(2.5);print('iptalden sonra',os.listdir(A+'/cikti'));kon('iptal: yarim dosya kalmaz',not os.listdir(A+'/cikti') and not a.evaluate("()=>!!MZS.S.is"))
    a.get_by_role('button',name='Başlat').click();u.W(.5);a.get_by_role('button',name='Yeni dosya yaz').click();t=time.time();mx=0
    while a.evaluate("()=>!!MZS.S.is") and time.time()-t<420:u.W(2);mx=max(mx,bellek())
    print('yazma sn',round(time.time()-t,1),'en yuksek bellek MB',mx,{x:os.path.getsize(A+'/cikti/'+x) for x in os.listdir(A+'/cikti')});u.W(.5);u.ek('yazildi');kon('10,7 GB kopya ayni',subprocess.run(['cmp','/tmp/buyuk/dev.geno',A+'/cikti/kopya.geno']).returncode==0)
except Exception as e:
    print('HATA',str(e)[:900]);u.ek('hata');print(u.g.evaluate("()=>JSON.stringify(JSON.parse(localStorage.getItem('mz_kayit')||'[]').slice(-8))"))
u.kapat();ozet()
