// "Lisans ve atiflar" bolumu (F15): dort bolumde ayni baslik. Metinler onayli LISANS_METNI.md dosyasindan derlemede alinir (yap.py); yalniz 7(b)'de o bolumun adi yazar. © 2026 mozy70, GPL-3, ek kosullar 7(b), 7(c)
(function(root){"use strict";
var V=/*@LISANS@*/null;
function kart(b){var O=root.OR,el=O.el,k=O.kart(root.T("hak_b")),d=el("div","lis"),D=V[root.MZ_dil_==="en"?"en":"tr"],s=el("div","sira");V.ad[b]&&D.lis[b].forEach(function(p){d.appendChild(el("p",null,p))});d.appendChild(el("h4",null,D.izin_b));D.izin[b].forEach(function(p){d.appendChild(el("p",null,p))});if(V.atif[b]){d.appendChild(el("h4",null,D.atif_b));d.appendChild(el("p",null,D.atif_g));V.atif[b].forEach(function(p){d.appendChild(el("p",null,p))})}s.style.marginTop="12px";O.ek(s,O.dug(root.T("l_tam"),function(){parent.MZK.lisans()},"kc"),O.dug("GNU GPL v3",function(){parent.MZK.lisans("gpl3.txt")},"kc"));O.ek(k.gv,d,s);return k}
root.LIS={V:V,kart:kart};
})(self);
