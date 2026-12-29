import sys,os;os.environ['DIL']='en';sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
# Ayarlar > Gizlilik politikasi: metin onayli PRIVACY.md ile ayni, internetsiz acilir, dile uyar, baglanti dogru adrese gider
u=Ui('/tmp/uitest29',8169,'/tmp/ss29');W=lambda t:u.g.wait_for_timeout(int(t*1000));import re
try:
    u.g.set_default_timeout(9000);u.ac();W(1.5);b=u.g.locator('.ort')
    if b.count():u.g.locator('.ort button').last.click();W(.4)
    if u.g.locator('.pen .bs button').count():u.geri();W(.4)
    G=open('/home/claude/PRIVACY.md',encoding='utf-8').read().split('\n---\n');n=lambda s:re.sub(r'\s+',' ',re.sub(r'(?m)^(#+ |- |• )','',re.sub(r'(?m)^\[Türkçe metin.*$','',s)).replace('**','').replace('`','')).strip()
    for d,ad,web,i in(('en','Privacy policy','Open in the browser',0),('tr','Gizlilik politikası','Tarayıcıda aç',1)):
        u.g.locator('#ayr').click();W(.8)
        if d=='tr':u.g.get_by_role('button',name='Türkçe').click();W(.8)
        K=u.g.evaluate("()=>[...document.querySelectorAll('.pen .kart')].map(k=>[k.querySelector('.bas,h3,.et')?.textContent||k.textContent.slice(0,25),[...k.querySelectorAll('button')].map(b=>b.textContent),[...k.querySelectorAll('.roz')].map(b=>b.textContent)])");print(K);L=[b for x in K for b in x[1]];assert ('Share the log' if d=='en' else 'Kaydı paylaş') in L;assert sum(len(x[2]) for x in K)==1 and K[2][2]
        k=u.g.get_by_role('button',name=ad);k.scroll_into_view_if_needed();u.ek('kart_'+d);k.click();W(.8);x=u.g.locator('.pen pre').last.inner_text();h=u.g.get_by_role('link',name=web).last.get_attribute('href');u.ek('metin_'+d);t=n(G[i]);t=t.split(' ',2)[2];print(d,'ayni' if n(x)==t else 'FARKLI',len(x),h,'yatay tasma',u.g.evaluate("()=>document.documentElement.scrollWidth-innerWidth"));assert n(x)==t
        while u.g.locator(".pen").count():u.g.evaluate("()=>MZK.geri()");W(.4)
finally:u.son()
