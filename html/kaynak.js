// gomulu kaynaklar: bolum sayfalari ve ortak dosyalar sayfanin icinde metin olarak durur, bolum acilinca birlestirilir. © 2026-2027 mozy70, GPL-3, ek kosullar 7(b), 7(c)
(function(root){"use strict";
// bolum sayfalari ust sayfanin ayar deposunu kullanir; kendi IndexedDB depolari onekle acilir
var ONEK='(function(w){var I=w.indexedDB,P="mz70t.";Object.defineProperty(w,"localStorage",{configurable:true,value:parent.__ls});Object.defineProperty(w,"indexedDB",{configurable:true,value:{open:function(a,v){return v===undefined?I.open(P+a):I.open(P+a,v)},deleteDatabase:function(a){return I.deleteDatabase(P+a)}}})})(self);';
var R={metin:function(ad){var e=document.getElementById("k:"+ad);if(!e)throw new Error("kaynak yok: "+ad);return e.textContent.replace(/\uE000/g,"<")},
resim:function(ad){return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(R.metin(ad))},
sayfa:function(ad){return R.metin(ad).replace(/<link rel="stylesheet" href="([^"]+)">/g,function(t,a){return"<style>"+R.metin(a)+"</style>"}).replace(/<script src="([^"]+)"><\/script>/g,function(t,a){return"<script>"+R.metin(a)+"\n</"+"script>"}).replace(/<meta charset="utf-8">/,function(t){return t+"<script>"+ONEK+'addEventListener("keydown",function(e){if(e.key==="Escape"&&self.OR&&self.OR.geri())e.preventDefault()});</'+"script>"})}};
root.MZR=R;
})(self);
