#!/usr/bin/env python3
# Derlemeden once ve APK cikinca: ekrana ya da ciktiya giden eski surum numarasini arar. Bulursa hata koduyla biter.
#   python3 surum_denetimi.py <uygulama.apk | build/web klasoru> <beklenen surum, or. 1.2_test> [kaynak kok klasoru, icinde girdi/]
# Uygulamanin numarasi <beklenen surum> olmali. ADMIXTURE by mozy70 ve DATES by mozy70 kendi program surumunu gosterir (kullanici, 29.12.2026 09:23); o da girdi/ ile ayni olmali.
import re,sys,os,zipfile,glob
sys.stdout.reconfigure(encoding="utf-8");Y,S=sys.argv[1],sys.argv[2].lstrip("v");D={}
PR={"ADMIXTURE":"1.1_test","DATES":"1.1"};PB={"dates.html":"2026-12-19 01:45"}
if len(sys.argv)>3:
    G=sys.argv[3]+"/girdi/";oku=lambda p:open(p,encoding="utf-8").read();h=oku(glob.glob(G+"dates/program/DATES by mozy70 v*.html")[0])
    PR={"DATES":re.search(r'\bVER="([^"]*)"',h).group(1),"ADMIXTURE":re.search(r"ADMIXTURE by mozy70 v(\d+\.\d+(?:[_-]test\d*)?)",oku(G+"admx/motor/adx_isci.js")).group(1)};PB={"dates.html":re.search(r'\bBUILD="([^"]*)"',h).group(1)}
if os.path.isfile(Y):
    z=zipfile.ZipFile(Y)
    for n in z.namelist():
        if n.startswith("assets/web/"):D[n[11:]]=z.read(n)
else:
    for d,_,F in os.walk(Y):
        for f in F:D[os.path.relpath(os.path.join(d,f),Y).replace(os.sep,"/")]=open(os.path.join(d,f),"rb").read()
D={k:v.decode("utf-8") for k,v in D.items() if k.endswith((".html",".js",".txt",".css")) and k not in("plotly.js","gpl3.txt")}
if "index.html" not in D:sys.exit("Uygulama sayfalari bulunamadi: "+Y)
DOS={"admixture.html":"ADMIXTURE","dates.html":"DATES"}
AD=[(r'\b(VER)="(\d[^"]*)"',"program surumu (VER)"),(r'\b(SURUM)="(\d[^"]*)"',"uygulama surumu (SURUM)"),(r"(by mozy70|DATES|ADMIXTURE|qpAdm Studio|Adna Merge Studio|Academic Tools|mozy70 Tools)(?:</?span>|\s)*v?(\d+\.\d+(?:\.\d+)?(?:_test\d*)?)(?![\d.]*\d)","metin")]
def yorumsuz(s):
    s=re.sub(r"<!--.*?-->|/\*.*?\*/",lambda m:" "*len(m.group(0)),s,flags=re.S);return re.sub(r"(?m)(^[ \t]*|<script[^>]*>)//.*$",lambda m:m.group(1)+" "*(len(m.group(0))-len(m.group(1))),s)
def program(k,s,m):
    a=m.group(1)
    if a=="VER":return DOS.get(k)
    if a in PR:return a
    q=re.search(r"(ADMIXTURE|DATES)(?:</?\w+>|\s)*$",s[max(0,m.start()-25):m.start()]) if a=="by mozy70" else None
    return q.group(1) if q else None
kotu=0;say={};TAR=re.search(r'TARIH="([^"]*)"',D["index.html"]);TAR=TAR.group(1) if TAR else None
for k in sorted(D):
    s=yorumsuz(D[k]);gor=set()
    for q,ne in AD:
        for m in re.finditer(q,s):
            v=m.group(2);p=program(k,s,m)
            if m.start(2) in gor or v in("2.0.10","1.3.0","1.3"):continue
            if ne.startswith("program") and re.fullmatch(r"\d+\.\d+\.\d+",v):continue
            gor.add(m.start(2))
            if p and v==PR[p]:say[p]=say.get(p,0)+1;continue
            if not p and v==S:continue
            kotu+=1;print("ESKI  %-16s %-24s %-9s beklenen %-9s %s"%(k,ne,v,PR[p] if p else S,s[max(0,m.start()-50):m.end()+40].replace("\n"," ").strip()))
    # surumde "test" yoksa uygulama kendine test surumu diyemez; ADMIXTURE by mozy70'in kendi surum notu (h_relnote) o programa aittir
    if "test" not in S:
        for m in re.finditer(r"(?i)test (?:sürüm|version|release|build)",s):
            c=s[max(0,m.start()-60):m.end()+30]
            if not re.search(r"ADMIXTURE by mozy70 v\{0\} (?:bir|is a) ",c):kotu+=1;print("ESKI  %-16s test ibaresi              %s"%(k,c.replace("\n"," ")))
    m=re.search(r'\bBUILD="([^"]*)"',s)
    if m and m.group(1)!=PB.get(k,TAR):kotu+=1;print("ESKI  %-16s derleme saati %s, beklenen %s"%(k,m.group(1),PB.get(k,TAR)))
print("Uygulama",S,"|"," ".join("%s %s (%d yer)"%(p,PR[p],say.get(p,0)) for p in PR),"| eski kayit:",kotu);sys.exit(1 if kotu else 0)
