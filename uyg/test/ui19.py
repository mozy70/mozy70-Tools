# logo: Hakkinda karti, koyu ve acik
import sys;sys.path.insert(0,'/home/claude/uyg/test')
from ortak_ui import *
u=Ui('/tmp/uitest19',8149,'/tmp/ss19')
W=lambda t:u.g.wait_for_timeout(int(t*1000))
try:
    u.g.set_default_timeout(8000);u.ac();u.geri();u.g.locator('#ayr').click();W(1);print(u.g.evaluate("()=>{const i=document.querySelector('img.logo');return [i.naturalWidth,i.clientWidth,i.clientHeight,i.complete]}"));u.g.locator('img.logo').scroll_into_view_if_needed();W(.3);u.ek('koyu');u.g.get_by_role('button',name='Açık',exact=True).click();W(.4);u.ek('acik');u.g.get_by_role('button',name='Lisans ve atıflar').click();W(.6);u.ek('lisans')
finally:u.son()
