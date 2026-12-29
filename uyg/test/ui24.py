# v1.1'den gecis ayarlari, acik tema ve Ingilizce, gercek panelde rotasyon ve FST gorselleri, ADMIXTURE ve DATES PNG dugmeleri, dort bolumde lisans karti
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest24',8156,'/tmp/ss24');W=lambda t:u.g.wait_for_timeout(int(t*1000));IND=u.cal+'/indirilen/'
def kon(ad,v):print(('GECTI ' if v else 'KALDI ')+ad);u.kal=getattr(u,'kal',0)+(0 if v else 1)
def son(k):return max([IND+x for x in os.listdir(IND) if x.endswith(k)],key=os.path.getmtime)
def bekle(fr,k,s=120):
    for i in range(s*4):
        if fr.evaluate(k):W(.4);return
        W(.25)
    raise SystemExit('ZAMAN '+k)
T='Turkey_OttomanPeriod_Ottoman-2';L=['Turkmen','Turkey_Medieval_Byzantine','Iran_Hasanlu_IA'];R=['Mbuti','Morocco_Iberomaurusian','China_TianyuanCave_UP','Russia_PrimorskyKrai_AmurRiver_N','Russia_Malta_UP','Russia_Karelia_Mesolithic','Georgia_KotiasKlde_Mesolithic','Iran_GanjDareh_N','Turkey_N']
try:
    u.g.set_default_timeout(10000);u.ac();u.g.evaluate("()=>{localStorage.setItem('mz_qp_v11','1');localStorage.removeItem('mz_qp_v12');localStorage.setItem('mz_qp_rot',JSON.stringify({tg:[],don:[],sab:[],mn:2,mx:3,pf:0.01,pn:0.05,eaf:true,suz:true}));localStorage.setItem('mz_qp_par',JSON.stringify({as:true,mm:0,blg:0.05,adj:true,oto:true,ay:'kapali',pn:true}))}");u.g.reload();W(1.5);fr=u.f('qpadm.html')
    kon('v1.1 ayarlari: suz kapandi, p siniri korundu, sure acik, panel adi korundu',fr.evaluate("()=>[MZS.S.rot.suz,MZS.S.rot.pf,MZS.S.par.sn,MZS.S.par.pn,MZS.S.par.ay]")==[False,0.01,True,True,'kapali'])
    fr.evaluate("()=>{MZS.S.rot.suz=true;localStorage.setItem('mz_qp_rot',JSON.stringify(MZS.S.rot))}");u.g.reload();W(1.5);fr=u.f('qpadm.html');kon('kullanicinin sonraki secimi korunur',fr.evaluate("()=>MZS.S.rot.suz")is True);fr.evaluate("()=>{MZS.S.rot.suz=false;MZS.S.rot.pf=0.05}")
    u.panel('/tmp/g2/g');W(1.5);u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]')
    def yap(i,m):
        fr.evaluate("(m)=>parent.MZ.panoMetin(m)",m);f.locator('.arac').nth(i).get_by_role('button',name='Yapıştır').click();W(.3);f.locator('.pen .alt button').last.click();W(.2)
    f.get_by_role('button',name='Rotasyon').click();W(.3);yap(0,T);yap(1,'\n'.join(L+['Georgian','Mongola']));yap(2,'\n'.join(R));f.get_by_role('button',name='Rotasyonu başlat').click();bekle(fr,"()=>MZS.S.kos.length>0&&!MZS.S.is");f.get_by_role('button',name='PNG kaydet').first.click();W(1.5);shutil.copy(son('.png'),'/tmp/ss24/_rot_gercek.png')
    f.get_by_role('button',name='f istatistikleri').click();W(.3);f.locator('select.gir').first.select_option('fst');W(.3);fr.evaluate("()=>{MZS.S.par.adj=false}");yap(0,'Georgian, Mongola');yap(1,'\n'.join(L+R));f.get_by_role('button',name='Çalıştır').click();bekle(fr,"()=>MZS.S.kos.length>1&&!MZS.S.is");W(.5);u.ek('fst_gercek');f.get_by_role('button',name='PNG kaydet').first.click();W(1.5);shutil.copy(son('.png'),'/tmp/ss24/_fst_gercek.png');kon('tasma yok',fr.evaluate("()=>document.documentElement.scrollWidth<=innerWidth"))
    # acik tema + Ingilizce
    u.g.evaluate("()=>document.querySelector('#ayr').click()");W(.5);u.g.get_by_role('button',name='Açık',exact=True).click();W(.3);u.g.get_by_role('button',name='English').click();W(.5);u.geri();fr.evaluate("()=>{MZS.S.bak=MZS.S.kos[1];MZS.sekme('son')}");W(.5);f.locator('.sut.sol').first.scroll_into_view_if_needed();W(.3);u.ek('acik_en');f.get_by_role('button',name='Save PNG').first.click();W(1.5);shutil.copy(son('.png'),'/tmp/ss24/_rot_en.png')
    fr.evaluate("()=>MZS.sekme('yar')");W(.3);f.locator('.lis').scroll_into_view_if_needed();W(.2);u.ek('yardim_en');kon('EN lisans','(b) The author attribution "qpAdm Studio by mozy70" must be' in f.locator('.lis').inner_text())
    fr.evaluate("()=>{MZS.S.bak=MZS.S.kos[0];MZS.sekme('model')}");W(.3);u.ek('model_en')
    # DATES
    u.bol(3);d=u.f('dates.html');bekle(d,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");D=u.g.frame_locator('iframe[src="dates.html"]');d.evaluate("()=>{const a=self.__dts;a.mAddSrc('A','Turkmen');a.mAddSrc('B','Turkey_Medieval_Byzantine');a.mAddT('Georgian');a.mChanged()}");D.locator('#dts-t-model').click();D.locator('#dts-m-run').click();bekle(d,"()=>!!MZS.S.m.run&&!MZS.S.m.busy");W(1);D.locator('#dts-r-png-fit').click();W(.4);b=u.g.locator('.ort button').first;b.click();o=[]
    for i in range(60):
        if not u.g.locator('.ort').count():break
        o.append(u.g.locator('.ort button').first.inner_text());W(.05)
    o=list(dict.fromkeys(o));print('DATES dugme',o);kon('DATES: durum yazisi, pencere kapanir',o[-2:]==['Copying…','Copied'] and not u.g.locator('.ort').count());kon('DATES panoda',len(os.listdir(u.cal+'/pano'))>0)
    d.evaluate("()=>MZS.sekme('help')");W(.4);x=D.locator('.dts-card',has=u.g.locator('nope')).count();h=D.locator('#dts-p-help');kon('DATES lisans karti','License and credits' in h.inner_text() and D.get_by_role('button',name='GNU GPL v3').count()==1);D.get_by_role('button',name='GNU GPL v3').scroll_into_view_if_needed();W(.2);u.ek('dates_lisans');D.get_by_role('button',name='GNU GPL v3').click();W(.6);kon('GPL penceresi','GNU GENERAL PUBLIC LICENSE' in u.g.locator('.pen pre').inner_text());u.geri()
    # ADMIXTURE
    u.bol(2);a=u.f('admixture.html');bekle(a,"()=>self.MZS&&MZS.S.check&&MZS.S.check.ok");A=u.g.frame_locator('iframe[src="admixture.html"]');a.evaluate("()=>MZS.sekme('help')");W(.4);a.evaluate("()=>document.querySelectorAll('details').forEach(d=>d.open=true)");h=a.evaluate("()=>document.getElementById('adx-help').innerText");kon('ADMIXTURE lisans karti','License and credits' in h and 'The source code of the application is provided together with the APK' in h and '"ADMIXTURE by mozy70" must be' in h);A.get_by_role('button',name='GNU GPL v3').scroll_into_view_if_needed();W(.2);u.ek('admx_lisans')
    a.evaluate("()=>MZS.sekme('model')");W(.4);print('ADMX model dugmeleri',[x for x in A.locator('button:visible').all_inner_texts()][:14])
    print('KALAN',u.kal)
finally:u.son()
