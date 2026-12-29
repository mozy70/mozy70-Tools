import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
shutil.rmtree('/tmp/qp/yaz',ignore_errors=True);os.makedirs('/tmp/qp/yaz')
for z in('geno','snp','ind'):shutil.copy('/tmp/qp/a/tgeno.'+z,'/tmp/qp/yaz/yaz.'+z)
import hashlib
mm=lambda:{z:hashlib.md5(open('/tmp/qp/yaz/yaz.'+z,'rb').read()).hexdigest() for z in('geno','snp','ind')}
u=Ui('/tmp/uitest5',8127,'/tmp/ss5')
try:
    u.ac();u.panel('/tmp/qp/yaz/yaz');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();time.sleep(2);u.geri()
    # ekle / geri al
    m0=mm();u.bol(1);A=u.g.frame_locator('iframe[src="ams.html"]');A.get_by_role('button',name="TGENO'ya ekle").click();time.sleep(.3);A.locator('.on input').first.check();A.locator('button.ana.gen').click();time.sleep(.3);u.ek('ekle_onay');A.locator('.ort button.ana').click();time.sleep(2.5);u.ek('eklendi');print('ekle sonrasi degisti:',{k:mm()[k]!=m0[k] for k in m0},open('/tmp/qp/yaz/yaz.ind').read().splitlines()[-1])
    A.get_by_role('button',name='geri al').click();time.sleep(.3);A.locator('.ort button.kotu').click();time.sleep(2);print('geri alindi, ilk haliyle ayni:',mm()==m0);u.ek('geri')
    # on tanimli model
    u.bol(0);f=u.g.frame_locator('iframe[src="qpadm.html"]')
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2);f.locator('.pen .alt button').click();time.sleep(.15)
    koy(0,['Hedef1']);koy(1,['Yamnaya','AnatoliaN']);f.get_by_role('button',name='Left seti ekle').click();time.sleep(.3);koy(2,['Yamnaya','AnatoliaN','IranN']);koy(3,['Mbuti','Onge','WHG','EHG','Natufian','CHG','Han']);u.ek('sirali')
    B=[b.inner_text() for b in f.locator('button:visible').all()];print(B)
    f.get_by_role('button',name='Çalıştır').click();time.sleep(3);u.ek('sirali_son')
    f.get_by_role('button',name='Model',exact=True).click()
    z=f.locator('button:has-text("dosya")').last;z.click();time.sleep(1);print(os.listdir(u.cal+'/indirilen'))
    y=[x for x in glob.glob(u.cal+'/indirilen/*') if 'qpAdm.txt' in x]
    if y:
        print(open(y[0]).read()[:600]);f.get_by_role('button',name='Ön tanımlı',exact=True).click();time.sleep(.3);f.locator('input[type=file]').set_input_files(y[0]);time.sleep(.6);u.ek('ontanimli');f.locator('button.ana').last.click();time.sleep(3);u.ek('ontanimli_son')
    f.get_by_role('button',name='Yardım').click();time.sleep(.3);u.ek('yardim')
    # dates
    u.bol(3);time.sleep(1.5);d=u.f('dates.html');d.evaluate("()=>{const a=self.__dts;a.mAddSrc('A','Yamnaya');a.mAddSrc('B','AnatoliaN');a.mAddT('Hedef1');a.mChanged()}");D=u.g.frame_locator('iframe[src="dates.html"]');D.locator('#dts-t-model').click();D.locator('#dts-m-run').click();time.sleep(4);D.locator('#dts-t-results').click();time.sleep(1);
    for k in range(0,4):
        d.evaluate("(y)=>window.scrollTo(0,y)",k*700);time.sleep(.4);u.ek('dates%d'%k)
    print([b.inner_text() for b in D.locator('#dts-p-results button:visible, [id*=results] button:visible').all()][:40]);print(d.evaluate("()=>self.__dts.S.log.slice(-4)"))
    for ad in('Excel','ZIP'):
        z=D.locator('button:visible',has_text=ad)
        if z.count():z.first.click();time.sleep(3)
    print(os.listdir(u.cal+'/indirilen'))
    # ayarlar, ingilizce, acik tema, yeniden acilis
    u.g.locator('#ayr').click();time.sleep(1);u.ek('ayarlar');u.g.get_by_role('button',name='English').click();time.sleep(.6);u.g.get_by_role('button',name='Light').click();time.sleep(.4);u.ek('ayar_en');u.geri();u.ek('dates_en');u.bol(0);u.ek('qpadm_en');u.bol(2);u.ek('admx_en')
    u.g.reload();time.sleep(3);u.ek('yeniden')
finally:u.son()
