# DATES toplu kosu kaydi + kayitli kosuda duyarlilik; ADMIXTURE ikili kip, karsilastirma, model listesi kaliciligi; kit + sanal etiket
import sys,re;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest17',8147,'/tmp/ss17')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
def bekle(fr,k,s=90):
    for i in range(s*4):
        if fr.evaluate(k):return True
        W(.25)
    u.ek('zaman');raise SystemExit('ZAMAN: '+k)
HD="()=>self.__dts&&self.__dts.S.check&&self.__dts.S.check.ok";HA="()=>self.MZS&&MZS.S.check&&MZS.S.check.ok"
try:
    u.g.set_default_timeout(8000);u.ac();u.panel('/tmp/qp/a/tgeno');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();W(2.5);u.geri()
    print('sanal ver',u.g.evaluate("async()=>{const h=MZK.SN.ham;const u=[];h.idno.forEach((i,k)=>{if(['Yamnaya','IranN'].includes(h.labels[h.pop[i]]))u.push(k)});const kit='ancestry.AN';u.push(kit);await MZK.sanalVer([{ad:'Bozkir_Iran',u:u.filter(x=>x!==kit),kop:true},{ad:'Benim_kit',u:[kit],kop:false}]);return [u.length,document.querySelector('#pnl').innerText]}"))
    u.bol(3);d=u.f('dates.html');bekle(d,HD);D=u.g.frame_locator('iframe[src="dates.html"]');print('dates etiket',d.evaluate("()=>self.__dts.S.labRows.map(r=>r.label+':'+r.n).join(' ')"))
    d.evaluate("()=>MZS.sekme('batch')");W(.5);u.ek('toplu0')
    for i,x in(('ct','Hedef1\nBenim_kit'),('ca','Bozkir_Iran\nYamnaya'),('cb','AnatoliaN')):D.locator('#dts-b-'+i).fill(x)
    D.locator('#dts-b-comb').click();W(.6);u.ek('toplu1',True);print('kuyruk',d.evaluate("()=>self.__dts.S.b.q.map(x=>[x.T.labs.join(),x.A.labs.join(),x.B.labs.join()])"));D.locator('#dts-b-run').click();W(.5);bekle(d,"()=>!self.__dts.S.b.busy&&self.__dts.S.b.q.some(x=>x.st==='ok')");W(3);u.ek('toplu2',True)
    q=d.evaluate("()=>self.__dts.S.b.q.map(x=>[x.st,x.r&&x.r.pool&&x.r.pool.mean,x.r&&x.r.kid,x.err])");print('toplu',q);print('dates kayit',len(os.listdir(u.cal+'/ic/dates')))
    d.evaluate("()=>MZS.sekme('results')");W(.6);u.ek('kayitlar',True);n=D.locator('.mz-ka').count();print('kayit satiri',n);D.locator('.mz-ka').nth(n-1).click();W(1);print('acilan',d.evaluate("()=>[self.__dts.S.rv&&self.__dts.S.rv.kid,self.__dts.S.rv&&self.__dts.S.rv.pool&&self.__dts.S.rv.pool.mean]"));D.locator('#dts-p-results button',has_text='Duyarlılık').first.click();W(1);bekle(d,"()=>!self.__dts.S.sbusy",120);W(1.5);print('duyarlilik',d.evaluate("()=>[!!self.__dts.S.rv.sens,JSON.stringify(self.__dts.S.rv.sens||null).slice(0,200),self.__dts.S.log.slice(-3)]"));u.ek('duyarlilik',True)
    u.g.reload();W(3.5);u.bol(3);d=u.f('dates.html');bekle(d,HD);d.evaluate("()=>MZS.sekme('results')");D=u.g.frame_locator('iframe[src="dates.html"]');W(.7);D.locator('.mz-ka').nth(n-1).click();print([(d.evaluate("()=>!!self.__dts.S.rv"),W(.5)) for i in range(8)]);u.ek('acilis');print('LOG',d.evaluate("()=>self.__dts.S.log.slice(-4)"),os.listdir(u.cal+'/ic/dates'));print('yeniden acilinca duyarlilik',d.evaluate("()=>!!self.__dts.S.rv.sens"));u.ek('yeniden')
    # ADMIXTURE: sanal etiket (kopya) referans, kit hedef, ikili kip
    u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,HA);a.evaluate("()=>MZS.sekme('model')");W(.6);print('admx etiket',a.evaluate("()=>MZS.S.lab.rows.map(r=>r.label+':'+r.n).join(' ')"))
    def rol(lab,r):
        A.locator('#adx-p-model input[type=search]').first.fill(lab);W(.3);A.locator('#adx-p-model tr',has=u.g.frame_locator('iframe[src="admixture.html"]').get_by_text(re.compile('^'+lab+'( ◆)?$'))).first.locator('button',has_text=r).first.click();W(.25)
    for l,r in(('Benim_kit','H'),('Hedef1','H'),('AnatoliaN','R'),('Bozkir_Iran','R')):rol(l,r)
    a.evaluate("()=>{MZS.S.par.dual=true}");A.locator('#adx-mdl summary').click();W(.3);A.locator('#adx-mdl-name').fill('Deneme modeli');A.locator('#adx-mdl-add').click();W(.6);u.ek('admx_model',True);print('model dosyasi',open(u.cal+'/ic/admx_modeller.txt').read()[:300])
    A.get_by_role('button',name='Çalıştır').first.click();W(1);bekle(a,"()=>MZS.S.runs.length>0&&!MZS.S.busy");W(2);a.evaluate("()=>MZS.sekme('results')");W(.8);u.ek('admx_sonuc',True);print('kosular',a.evaluate("()=>MZS.S.runs.map(r=>[r.id,r.kid,r.pair,r.pre.M,Array.from(r.byK[0].Q).slice(-2)])"))
    a.evaluate("()=>MZS.sekme('model')");W(.4);rol('WHG','R');A.get_by_role('button',name='Çalıştır').first.click();W(1);bekle(a,"()=>!MZS.S.busy");W(2);print('kosular',a.evaluate("()=>MZS.S.runs.map(r=>[r.id,r.kid,r.pair,r.pre.M,Array.from(r.byK[0].Q).slice(-3)])"))
    u.g.reload();W(3.5);u.bol(2);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');bekle(a,HA);W(1);print('modeller',a.evaluate("()=>MZS.S.models.map(m=>[m.name,m.groups.length])"));a.evaluate("()=>MZS.sekme('results')");W(.8);C=A.locator('#adx-runs input[type=checkbox]');print('isaret',C.count());C.nth(0).check();W(.8);A.locator('#adx-runs input[type=checkbox]').nth(1).check();W(1.2);u.ek('karsilastir',True);print(a.evaluate("()=>[MZS.S.cmpSel,document.querySelectorAll('#adx-p-results .adx-card').length]"))
finally:u.son()
