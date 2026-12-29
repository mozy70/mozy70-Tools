# cikti klasoru bulutta (rw acilamiyor): secimde ve kosudan once uyari; sonra yerel klasorle PACKED -> TGENO
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest21',8153,'/tmp/ss21')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(8000);os.makedirs(u.cal+'/drive',exist_ok=True);os.makedirs(u.cal+'/cikti',exist_ok=True);[os.remove(u.cal+'/cikti/'+x) for x in os.listdir(u.cal+'/cikti')];open(u.cal+'/drive_sec','w').close()
    u.ac();u.panel('/tmp/qp/a/packed' if os.path.exists('/tmp/qp/a/packed.geno') else '/tmp/g2/g');W(.8);u.geri();u.bol(1);B=u.g.frame_locator('iframe[src="ams.html"]');b=u.f('ams.html');B.get_by_role('button',name='Dönüştür').click();W(.4);B.locator('input.gir').first.fill('V62_TGENO');B.get_by_role('button',name='Klasör seç').click();W(1);u.ek('secim_red');print('secimden sonra kayitli klasor',repr(u.g.evaluate("()=>localStorage.getItem('mz_ams_kl')")),os.listdir(u.cal+'/drive'))
    # v1.1'in onceki derlemesinden kalma bulut klasoru
    u.g.evaluate("(k)=>localStorage.setItem('mz_ams_kl',JSON.stringify({u:'content://f'+k+'/drive',ad:'acc=1;doc=encoded=L1pgmMytvVY0MfpqFhRUheISoBfdIQfgGrHz-9UQf9pbW59t4GbxuQ='}))",u.cal);u.g.reload();W(3);u.bol(1);b=u.f('ams.html');B.get_by_role('button',name='Dönüştür').click();W(.4);u.ek('eski_klasor');B.locator('input.gir').first.fill('V62_TGENO');B.locator('select.gir').first.select_option('tgeno');B.get_by_role('button',name='Başlat').click();W(1.5);u.ek('kosu_red');print('kosudan sonra',repr(u.g.evaluate("()=>localStorage.getItem('mz_ams_kl')")),os.listdir(u.cal+'/drive'))
    os.remove(u.cal+'/drive_sec');B.get_by_role('button',name='Klasör seç').click();W(.8);print('yerel klasorde artik',os.listdir(u.cal+'/cikti'));B.get_by_role('button',name='Başlat').click();W(6);u.ek('tamam');print({x:os.path.getsize(u.cal+'/cikti/'+x) for x in os.listdir(u.cal+'/cikti')},open(u.cal+'/cikti/V62_TGENO.geno','rb').read(24))
finally:u.son()
