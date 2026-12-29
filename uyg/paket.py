#!/usr/bin/env python3
# mozy70 qpAdm and Academic Tools - paketleme (derle.sh cagirir). NDK, Gradle ve bundletool kullanilmaz
#   paket.py apk <aapt2 ciktisi.apk> <classes.dex> <libmozy70.so> <hedef.apk>        kitaplik sikistirilmadan, 16 KB sinirina hizali
#   paket.py aab <aapt2 proto ciktisi.apk> <classes.dex> <libmozy70.so> <hedef.aab>  Google Play icin; imzasiz
#   paket.py denetle <dosya.apk | dosya.aab>
import sys,zipfile,struct,zlib
Z=(1980,1,1,0,0,0);SO="lib/arm64-v8a/libmozy70.so"
def girdi(ad,sik):
    g=zipfile.ZipInfo(ad,Z);g.compress_type=zipfile.ZIP_DEFLATED if sik else zipfile.ZIP_STORED;g.external_attr=0;g.create_system=0;return g
def yaz(z,ad,veri,sik,hiza=4):
    g=girdi(ad,sik)
    if not sik:
        # 0xd935: Android'in hizalama alani; apksigner imzalarken ayni hizayi korur. Veri baslangici <hiza> katina gelir
        b=z.fp.tell()+30+len(ad.encode());d=(hiza-(b+6)%hiza)%hiza;g.extra=struct.pack("<HHH",0xd935,2+d,hiza)+b"\0"*d
    z.writestr(g,veri)
def vi(n):
    o=b""
    while True:
        b=n&127;n>>=7;o+=bytes([b|(128 if n else 0)])
        if not n:return o
def al(no,v):
    if isinstance(v,int):return vi(no<<3)+vi(v)
    v=v.encode() if isinstance(v,str) else v;return vi(no<<3|2)+vi(len(v))+v
def apk(k,dex,so,h):
    a=zipfile.ZipFile(k)
    with zipfile.ZipFile(h,"w") as z:
        for n in sorted(a.namelist(),key=lambda n:(n!="AndroidManifest.xml",n)):yaz(z,n,a.read(n),n!="resources.arsc" and not n.endswith(".png"))
        yaz(z,"classes.dex",open(dex,"rb").read(),True);yaz(z,SO,open(so,"rb").read(),False,16384)
def aab(k,dex,so,h):
    # BundleConfig.pb: bundletool.version=2 (bicim surumu); optimizations=2 { uncompress_native_libraries=2 { enabled=1, alignment=2: 16K } }
    cfg=al(1,al(2,"1.18.3"))+al(2,al(2,al(1,1)+al(2,2)))
    # native.pb: directory=1 { path=1, targeting=2 { abi=1 { alias=1: ARM64_V8A(3) } } }
    nat=al(1,al(1,"lib/arm64-v8a")+al(2,al(1,al(1,3))))
    a=zipfile.ZipFile(k);D={"BundleConfig.pb":cfg,"base/native.pb":nat,"base/dex/classes.dex":open(dex,"rb").read(),"base/"+SO:open(so,"rb").read()}
    for n in a.namelist():D["base/manifest/AndroidManifest.xml" if n=="AndroidManifest.xml" else "base/"+n]=a.read(n)
    assert "base/resources.pb" in D
    with zipfile.ZipFile(h,"w") as z:
        for n in sorted(D,key=lambda n:(n!="BundleConfig.pb",n)):z.writestr(girdi(n,True),D[n])
def elf(b):
    assert b[:5]==b"\x7fELF\x02" and struct.unpack_from("<H",b,18)[0]==183,"arm64 ELF degil";po,=struct.unpack_from("<Q",b,32);es,n=struct.unpack_from("<HH",b,54);return min(struct.unpack_from("<Q",b,po+i*es+48)[0] for i in range(n) if struct.unpack_from("<I",b,po+i*es)[0]==1)
def denetle(h):
    z=zipfile.ZipFile(h);assert z.testzip() is None;L=z.namelist();assert len(L)==len(set(L)),"yinelenen girdi"
    if "BundleConfig.pb" in L:
        assert {"base/manifest/AndroidManifest.xml","base/resources.pb","base/native.pb","base/dex/classes.dex","base/"+SO}<=set(L);assert not[n for n in L if not n.startswith(("base/","BundleConfig.pb","META-INF/"))];b=z.read("base/"+SO);print("AAB: %d girdi, ELF hizasi %d"%(len(L),elf(b)));assert elf(b)>=16384;return
    g=z.getinfo(SO);f=open(h,"rb");f.seek(g.header_offset+26);a,e=struct.unpack("<HH",f.read(4));k=g.header_offset+30+a+e;print("APK: %d girdi, kitaplik konumu %% 16384 = %d, sikistirma %d, ELF hizasi %d"%(len(L),k%16384,g.compress_type,elf(z.read(SO))))
    assert k%16384==0 and g.compress_type==0 and elf(z.read(SO))>=16384;r=z.getinfo("resources.arsc");f.seek(r.header_offset+26);a,e=struct.unpack("<HH",f.read(4));assert r.compress_type==0 and (r.header_offset+30+a+e)%4==0,"resources.arsc"
if __name__=="__main__":{"apk":apk,"aab":aab,"denetle":denetle}[sys.argv[1]](*sys.argv[2:])
