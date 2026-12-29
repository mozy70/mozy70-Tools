import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest9',8137,'/tmp/ss9')
try:
    u.g.set_viewport_size({'width':396,'height':860});u.ac();u.panel('/tmp/qp/uz/uz');u.g.get_by_role('button',name='Kitlerim').click();u.sec(['/tmp/qp/kitham/ancestry.txt']);u.g.get_by_role('button',name='Kit ekle').click();time.sleep(2);u.g.get_by_role('button',name='Panel',exact=True).click();print('panel karti:',u.g.locator('.pen .kart').first.inner_text().replace('\n',' | '));u.geri();f=u.g.frame_locator('iframe[src="qpadm.html"]');fr=u.f('qpadm.html')
    def koy(i,L):
        f.locator('button:has-text("Seç")').nth(i).click();time.sleep(.2);f.get_by_role('button',name='Listeden ekle').click();f.locator('.ort textarea').fill('\n'.join(L));f.locator('.ort button.ana').click();time.sleep(.2);f.locator('.pen .alt button').click();time.sleep(.15)
    koy(0,['Turkey_SoutheastTrabzon_modern.HO','Turkey_Kirklareli_LateOttoman.SG']);koy(1,['Russia_Samara_EBA_Yamnaya.AG','Turkey_Marmara_Barcin_N.AG']);koy(2,['Mbuti.DG','Onge.DG','Luxembourg_Mesolithic.DG','Russia_Karelia_HG.AG','Israel_Natufian.AG'])
    sek=lambda y:fr.evaluate("(y)=>{window.scrollTo(0,y);const r=document.querySelector('.sek').getBoundingClientRect();return [Math.round(window.scrollY),Math.round(r.top),Math.round(r.bottom)]}",y)
    print('dikey: kaydirma, sekme ust, alt',[sek(y) for y in(100,400,900,2000)]);u.g.set_viewport_size({'width':860,'height':396});time.sleep(.4);print('yatay',[sek(y) for y in(100,300,600,2000)])
    u.g.set_viewport_size({'width':396,'height':860});u.bol(2);time.sleep(1.5);a=u.f('admixture.html');A=u.g.frame_locator('iframe[src="admixture.html"]');a.evaluate("()=>MZS.sekme('model')");time.sleep(.5)
    for l,r in(('Turkey_SoutheastTrabzon_modern.HO','H'),('Russia_Samara_EBA_Yamnaya.AG','R'),('Turkey_Marmara_Barcin_N.AG','R')):A.locator('#adx-p-model tr',has=u.g.frame_locator('iframe[src="admixture.html"]').get_by_text(l,exact=True)).first.locator('button',has_text=r).first.click();time.sleep(.2)
    A.get_by_role('button',name='Çalıştır').first.click();time.sleep(4);a.evaluate("()=>MZS.sekme('results')");time.sleep(1)
    print('siralama dugmeleri',a.evaluate("()=>[...document.querySelectorAll('#adx-p-results button')].filter(b=>/Bask|Etikete/.test(b.textContent)).map(b=>[b.textContent,b.className,getComputedStyle(b).backgroundColor,getComputedStyle(b).color])"),a.evaluate("()=>MZS.S.rv&&MZS.S.rv.sort"))
finally:u.son()
