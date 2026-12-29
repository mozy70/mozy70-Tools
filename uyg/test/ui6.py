import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
def durum(u):return urllib.request.urlopen('http://127.0.0.1:%d/_durum'%u.port).read().decode()
u=Ui('/tmp/uitest6',8131,'/tmp/ss6')
try:
    u.ac();u.panel('/tmp/qp/a/tgeno');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/anc_zip.zip','/tmp/qp/kitham/anc_gz.txt.gz','/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();time.sleep(4);u.ek('kitler');u.geri()
    import hashlib
    print('kit ozetleri:',[hashlib.md5(open(x,'rb').read()).hexdigest()[:8] for x in glob.glob(u.cal+'/ic/kit/*/*.kit')])
    f=u.g.frame_locator('iframe[src="qpadm.html"]')
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2);f.locator('.pen .alt button').click();time.sleep(.15)
    def kos(as_):
        f.get_by_role('button',name='Model',exact=True).click();time.sleep(.2);f.get_by_role('button',name='allsnps = TRUE' if as_ else 'allsnps = FALSE').click();f.get_by_role('button',name='Çalıştır').click();time.sleep(4)
    koy(0,['Hedef1','anc_zip']);koy(1,['Yamnaya','AnatoliaN','IranN']);koy(2,['Mbuti','Onge','WHG','EHG','Natufian','CHG','Han']);kos(False);kos(True)
    u.g.locator('#pnl').click();time.sleep(.3);u.g.get_by_role('button',name='Panel',exact=True).click();u.panel('/tmp/qp/a/plink',('bed','bim','fam'));time.sleep(2);u.ek('plinkpanel');u.geri();kos(False);kos(True)
    S=[json.load(open(x)) for x in sorted(glob.glob(u.cal+'/ic/qp/*.json'),key=os.path.getmtime)];print('kosu sayisi',len(S),[s['bic'] for s in S])
    def sayilar(x,o):
        if isinstance(x,dict):[sayilar(x[k],o) for k in sorted(x)]
        elif isinstance(x,list):[sayilar(y,o) for y in x]
        elif isinstance(x,(int,float)) and not isinstance(x,bool):o.append(x)
        return o
    for i in(0,1):
        a=sayilar(S[i]['R'],[]);b=sayilar(S[i+2]['R'],[]);print('TGENO = PLINK' if a==b else 'FARKLI',len(a),len(b))
    print('acik dosya:',durum(u))
    # iptal
    f.get_by_role('button',name='Rotasyon').click();time.sleep(.3);koy(0,['Hedef1']);koy(1,['Yamnaya','AnatoliaN','IranN','SlabGrave','WHG','CHG','EHG','Natufian','Onge']);koy(2,['Mbuti','Han']);f.locator('.gir').nth(1).fill('6') if f.locator('.gir').count()>1 else None;f.locator('.gir').nth(1).blur();f.get_by_role('button',name='allsnps = TRUE').click();u.ek('buyukrot');t=time.time();f.get_by_role('button',name='Rotasyonu başlat').click();time.sleep(1.0);u.ek('kosarken')
    z=f.get_by_role('button',name='İptal');print('iptal dugmesi',z.count());
    if z.count():z.first.click();time.sleep(1);u.ek('iptal');print('iptal sonrasi serit gizli:',u.g.locator('#isl').is_hidden())
    kos(False);u.ek('iptal_sonrasi_kosu')
    # is surerken sayfa yenilenirse
    f.get_by_role('button',name='Rotasyon').click();f.get_by_role('button',name='Rotasyonu başlat').click();time.sleep(.5);u.g.reload();time.sleep(4);u.ek('yenilendi');print('acik dosya:',durum(u))
finally:u.son()
