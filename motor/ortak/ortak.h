// mozy70 ortak cekirdek: dizi, metin, JSON, dosya okuyucu, is parcacigi. C++ standart kitapligina bagli degildir (yalniz C kitapligi ve pthread).
// Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
#ifndef ORTAK_H
#define ORTAK_H
#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <stdarg.h>
#include <pthread.h>
#include <unistd.h>
#include <time.h>
#define YOK __builtin_nan("")
#define SONSUZ __builtin_inf()
static inline bool yokmu(double x){return x!=x;}
static inline bool sonlu(double x){return __builtin_isfinite(x);}
[[noreturn]] static inline void bellek_bitti(){fputs("bellek yetersiz\n",stderr);abort();}
static inline double saat(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec+t.tv_nsec*1e-9;}
struct YerT{};inline void*operator new(size_t,void*p,YerT)noexcept{return p;}inline void operator delete(void*,void*,YerT)noexcept{}
template<class T> static T*yeni(){void*p=calloc(1,sizeof(T));if(!p)bellek_bitti();return new(p,YerT()) T();}
template<class T> static void birak(T*&p){if(p){p->~T();free((void*)p);p=nullptr;}}
// ---- dizi: ogeler bit kopyasiyla tasinabilir; basit turler sifirlanir, digerleri varsayilan kurucuyla kurulur
template<class T> struct Dz{
  T*v;int64_t n,k;
  Dz():v(nullptr),n(0),k(0){}
  explicit Dz(int64_t m):v(nullptr),n(0),k(0){boyut(m);}
  ~Dz(){temizle();}
  Dz(const Dz&)=delete;Dz&operator=(const Dz&)=delete;
  Dz(Dz&&o):v(o.v),n(o.n),k(o.k){o.v=nullptr;o.n=o.k=0;}
  Dz&operator=(Dz&&o){if(this!=&o){temizle();v=o.v;n=o.n;k=o.k;o.v=nullptr;o.n=o.k=0;}return*this;}
  void yik(int64_t a,int64_t b){for(int64_t i=a;i<b;i++)v[i].~T();}
  void temizle(){yik(0,n);free(v);v=nullptr;n=k=0;}
  void ayir(int64_t m){if(m<=k)return;if constexpr(sizeof(size_t)<8){if((uint64_t)m>0xFFFF0000ULL/sizeof(T))bellek_bitti();}T*y=(T*)realloc((void*)v,(size_t)m*sizeof(T));if(!y)bellek_bitti();v=y;k=m;}
  void kur(int64_t a,int64_t b){if constexpr(__is_trivially_constructible(T))memset((void*)(v+a),0,(size_t)(b-a)*sizeof(T));else for(int64_t i=a;i<b;i++)new((void*)(v+i),YerT()) T();}
  void boyut(int64_t m){if(m>n){ayir(m);kur(n,m);}else yik(m,n);n=m;}
  void doldur(T x){for(int64_t i=0;i<n;i++)v[i]=x;}
  void ekle(T x){if(n==k)ayir(k?k*2:8);kur(n,n+1);v[n]=(T&&)x;n++;}
  void kopyala(const Dz&o){temizle();boyut(o.n);if(o.n)memcpy((void*)v,(const void*)o.v,(size_t)o.n*sizeof(T));}
  void sikistir(){if(n<k&&n>0){T*y=(T*)realloc((void*)v,(size_t)n*sizeof(T));if(y){v=y;k=n;}}}
  T&operator[](int64_t i){return v[i];}
  const T&operator[](int64_t i)const{return v[i];}
};
// ---- metin: her zaman NUL ile biter
struct Yz{
  Dz<char> d;
  Yz(){}
  Yz(const char*s){ekle(s);}
  Yz(Yz&&o):d((Dz<char>&&)o.d){}
  Yz&operator=(Yz&&o){d=(Dz<char>&&)o.d;return*this;}
  int64_t n()const{return d.n?d.n-1:0;}
  const char*c()const{return d.n?d.v:"";}
  bool bos()const{return n()==0;}
  void yer(int64_t m){int64_t g=n()+m+1;if(g>d.k)d.ayir(g>2*d.k?g:2*d.k);}
  void ekle(const char*s,int64_t m){yer(m);int64_t a=n();if(m)memcpy(d.v+a,s,(size_t)m);d.v[a+m]=0;d.n=a+m+1;}
  void ekle(const char*s){ekle(s,(int64_t)strlen(s));}
  void ekle(const Yz&s){ekle(s.c(),s.n());}
  void kr(char c){ekle(&c,1);}
  void sil(){d.temizle();}
  void bosalt(){if(d.k){d.v[0]=0;d.n=1;}}
  __attribute__((format(printf,2,3))) void yaz(const char*f,...){va_list a;va_start(a,f);va_list b;va_copy(b,a);char t[256];int m=vsnprintf(t,sizeof t,f,a);va_end(a);if(m<(int)sizeof t)ekle(t,m);else{yer(m+1);int64_t e=n();vsnprintf(d.v+e,(size_t)m+1,f,b);d.n=e+m+1;}va_end(b);}
  bool esit(const char*s)const{return strcmp(c(),s)==0;}
};
static inline Yz kopya(const Yz&s){Yz r;r.ekle(s);return r;}
struct Hata{Yz m;__attribute__((format(printf,2,3))) bool ver(const char*f,...){va_list a;va_start(a,f);char t[1024];int k=vsnprintf(t,sizeof t,f,a);va_end(a);m.sil();if(k<(int)sizeof t)m.ekle(t);else{va_start(a,f);Dz<char> b(k+1);vsnprintf(b.v,(size_t)k+1,f,a);va_end(a);m.ekle(b.v);}return false;}bool var()const{return !m.bos();}};
#define DENE(x) do{if(!(x))return false;}while(0)
// ---- metin dizisi: tek havuzda, sirali
struct YzDz{Dz<char> t;Dz<int64_t> o;int64_t n()const{return o.n;}const char*operator[](int64_t i)const{return t.v+o[i];}int64_t boy(int64_t i)const{return (i+1<o.n?o[i+1]:t.n)-o[i]-1;}void ekle(const char*s,int64_t m){o.ekle(t.n);if(t.n+m+1>t.k)t.ayir(t.n+m+1>2*t.k?t.n+m+1:2*t.k);if(m)memcpy(t.v+t.n,s,(size_t)m);t.v[t.n+m]=0;t.n+=m+1;}void ekle(const char*s){ekle(s,(int64_t)strlen(s));}};
// ---- metin -> ilk sira; YzDz uzerinde acik adresli sozluk
struct Sozluk{const YzDz*y;Dz<int32_t> t;uint64_t ms;Sozluk():y(nullptr),ms(0){}
  static uint64_t oz(const char*s){uint64_t h=1469598103934665603ULL;for(;*s;s++){h^=(unsigned char)*s;h*=1099511628211ULL;}return h^(h>>29);}
  // her sira icin ilk gorulme; cift: yinelenen kimliklerin ilk sirasi isaretlenir
  void kur(const YzDz&a,Dz<uint8_t>*cift){y=&a;int64_t c=16;while(c<a.n()*2)c*=2;t.boyut(c);t.doldur(-1);ms=(uint64_t)c-1;if(cift)cift->boyut(a.n());for(int64_t i=0;i<a.n();i++){uint64_t h=oz(a[i])&ms;for(;;){int32_t j=t[(int64_t)h];if(j<0){t[(int64_t)h]=(int32_t)i;break;}if(strcmp(a[j],a[i])==0){if(cift)(*cift)[j]=1;break;}h=(h+1)&ms;}}}
  int64_t bul(const char*s)const{if(!y)return -1;uint64_t h=oz(s)&ms;for(;;){int32_t j=t[(int64_t)h];if(j<0)return -1;if(strcmp((*y)[j],s)==0)return j;h=(h+1)&ms;}}
  int64_t farkli()const{int64_t c=0;for(int64_t i=0;i<t.n;i++)if(t[i]>=0)c++;return c;}};
// ---- sayi bicimi: JavaScript String(x) ile ayni (en kisa geri donusen yazim)
static inline void js_sayi(Yz&o,double x){if(x!=x){o.ekle("NaN");return;}if(!sonlu(x)){o.ekle(x>0?"Infinity":"-Infinity");return;}if(x==0){o.kr('0');return;}char b[40];int p;for(p=15;p<=17;p++){snprintf(b,sizeof b,"%.*e",p-1,x);if(p==17||strtod(b,nullptr)==x)break;}
  char dg[24];int nd=0,i=0;bool ek=b[0]=='-';if(ek)i=1;for(;b[i]&&b[i]!='e';i++)if(b[i]>='0'&&b[i]<='9')dg[nd++]=b[i];int e=0;{const char*q=b+i+1;bool en=*q=='-';if(*q=='-'||*q=='+')q++;while(*q)e=e*10+(*q++-'0');if(en)e=-e;}while(nd>1&&dg[nd-1]=='0')nd--;if(ek)o.kr('-');int k=e+1;
  if(k>=nd&&k<=21){o.ekle(dg,nd);for(i=nd;i<k;i++)o.kr('0');}else if(k>0&&k<=21){o.ekle(dg,k);o.kr('.');o.ekle(dg+k,nd-k);}else if(k>-6&&k<=0){o.ekle("0.");for(i=k;i<0;i++)o.kr('0');o.ekle(dg,nd);}else{o.kr(dg[0]);if(nd>1){o.kr('.');o.ekle(dg+1,nd-1);}o.yaz("e%c%d",e<0?'-':'+',e<0?-e:e);}}
// ---- JSON yazimi. Sayi olmayan degerler "@NaN", "@Inf", "@-Inf" metniyle yazilir (sayfa tarafinda sayiya cevrilir)
static inline void js_d(Yz&o,double x){if(x!=x)o.ekle("\"@NaN\"");else if(!sonlu(x))o.ekle(x>0?"\"@Inf\"":"\"@-Inf\"");else js_sayi(o,x);}
static inline void js_m(Yz&o,const char*s){o.kr('"');const unsigned char*p=(const unsigned char*)s;while(*p){unsigned c=*p;if(c=='"'||c=='\\'){o.kr('\\');o.kr((char)c);p++;}else if(c<0x20){o.yaz("\\u%04x",c);p++;}else if(c<0x80){const unsigned char*q=p;while(*q>=0x20&&*q<0x80&&*q!='"'&&*q!='\\')q++;o.ekle((const char*)p,q-p);p=q;}
    else{int L=c>=0xC2&&c<=0xDF?2:(c>=0xE0&&c<=0xEF?3:(c>=0xF0&&c<=0xF4?4:0)),g=L?1:0;if(L){unsigned lo=c==0xE0?0xA0:(c==0xF0?0x90:0x80),hi=c==0xED?0x9F:(c==0xF4?0x8F:0xBF);if(p[1]>=lo&&p[1]<=hi){g=2;while(g<L&&p[g]>=0x80&&p[g]<=0xBF)g++;}}if(L&&g==L){o.ekle((const char*)p,L);p+=L;}else{o.ekle("\xEF\xBF\xBD");p+=g?g:1;}}}o.kr('"');}
// nesne / dizi yazici
struct Jy{Yz o;bool v;Jy():v(false){}
  void ay(){if(v)o.kr(',');v=true;}
  void ac(char c){o.kr(c);v=false;}
  void kapa(char c){o.kr(c);v=true;}
  void an(const char*k){ay();js_m(o,k);o.kr(':');v=false;}
  Jy&no(const char*k){an(k);ac('{');return*this;}
  Jy&dz(const char*k){an(k);ac('[');return*this;}
  void d(double x){ay();js_d(o,x);}
  void i(int64_t x){ay();o.yaz("%lld",(long long)x);}
  void m(const char*x){ay();js_m(o,x);}
  void bo(){ay();o.ekle("null");}
  void b(bool x){ay();o.ekle(x?"true":"false");}
  void d(const char*k,double x){an(k);d(x);}
  void i(const char*k,int64_t x){an(k);i(x);}
  void m(const char*k,const char*x){an(k);m(x);}
  void b(const char*k,bool x){an(k);b(x);}
  void bo(const char*k){an(k);bo();}
  void dd(const char*k,const double*x,int64_t n){dz(k);for(int64_t q=0;q<n;q++)d(x[q]);kapa(']');}
  void dd(const char*k,const Dz<double>&x){dd(k,x.v,x.n);}
  void ham(const char*k,const char*x){an(k);ay();o.ekle(x);}
};
// ---- JSON okuma
struct Js{enum{BOS=0,MANTIK,SAYI,METIN,DIZI,NESNE};int t;double s;Yz m;Dz<Js> c;Dz<Yz> a;
  Js():t(0),s(0){}
  Js(Js&&o):t(o.t),s(o.s),m((Yz&&)o.m),c((Dz<Js>&&)o.c),a((Dz<Yz>&&)o.a){o.t=0;}
  Js&operator=(Js&&o){t=o.t;s=o.s;m=(Yz&&)o.m;c=(Dz<Js>&&)o.c;a=(Dz<Yz>&&)o.a;o.t=0;return*this;}
  const Js*al(const char*k)const{if(t!=NESNE)return nullptr;for(int64_t i=0;i<a.n;i++)if(a[i].esit(k))return c[i].t==BOS?nullptr:&c.v[i];return nullptr;}
  bool var(const char*k)const{return al(k)!=nullptr;}
  double sayi(const char*k,double y)const{const Js*x=al(k);if(!x)return y;if(x->t==SAYI||x->t==MANTIK)return x->s;if(x->t==METIN){char*e;double v=strtod(x->m.c(),&e);return *e||e==x->m.c()?YOK:v;}return YOK;}
  bool mantik(const char*k,bool y)const{const Js*x=al(k);if(!x)return y;if(x->t==METIN)return !x->m.bos();return x->t==DIZI||x->t==NESNE||(x->s!=0&&x->s==x->s);}
  const char*metin(const char*k,const char*y)const{const Js*x=al(k);return x&&x->t==METIN?x->m.c():y;}};
struct JsOku{const char*p;bool h;JsOku(const char*s):p(s),h(false){}
  void bs(){while(*p==' '||*p=='\n'||*p=='\t'||*p=='\r')p++;}
  static void u8(Yz&o,unsigned c){if(c<0x80)o.kr((char)c);else if(c<0x800){o.kr((char)(0xC0|c>>6));o.kr((char)(0x80|(c&63)));}else if(c<0x10000){o.kr((char)(0xE0|c>>12));o.kr((char)(0x80|((c>>6)&63)));o.kr((char)(0x80|(c&63)));}else{o.kr((char)(0xF0|c>>18));o.kr((char)(0x80|((c>>12)&63)));o.kr((char)(0x80|((c>>6)&63)));o.kr((char)(0x80|(c&63)));}}
  unsigned on6(){unsigned c=0;for(int i=0;i<4;i++){char k=*p;int d=k>='0'&&k<='9'?k-'0':(k>='a'&&k<='f'?k-'a'+10:(k>='A'&&k<='F'?k-'A'+10:-1));if(d<0){h=true;return 0;}c=c*16+(unsigned)d;p++;}return c;}
  void mt(Yz&o){p++;o.ekle("");while(*p&&*p!='"'){if(*p=='\\'){p++;switch(*p){case 'n':o.kr('\n');p++;break;case 't':o.kr('\t');p++;break;case 'r':o.kr('\r');p++;break;case 'b':o.kr('\b');p++;break;case 'f':o.kr('\f');p++;break;case 'u':{p++;unsigned c=on6();if(h)return;if(c>=0xD800&&c<0xDC00&&p[0]=='\\'&&p[1]=='u'){p+=2;unsigned d=on6();if(h)return;c=0x10000+((c-0xD800)<<10)+(d-0xDC00);}u8(o,c);break;}case 0:h=true;return;default:o.kr(*p);p++;}}else{const char*q=p;while(*q&&*q!='"'&&*q!='\\')q++;o.ekle(p,q-p);p=q;}}if(*p!='"'){h=true;return;}p++;}
  Js deger(int der=0){Js r;bs();if(der>60){h=true;return r;}if(*p=='{'){r.t=Js::NESNE;p++;bs();if(*p=='}'){p++;return r;}for(;;){bs();if(*p!='"'){h=true;return r;}Yz k;mt(k);bs();if(h||*p!=':'){h=true;return r;}p++;Js d=deger(der+1);if(h)return r;r.a.ekle((Yz&&)k);r.c.ekle((Js&&)d);bs();if(*p==','){p++;continue;}if(*p=='}'){p++;return r;}h=true;return r;}}
    if(*p=='['){r.t=Js::DIZI;p++;bs();if(*p==']'){p++;return r;}for(;;){Js d=deger(der+1);if(h)return r;r.c.ekle((Js&&)d);bs();if(*p==','){p++;continue;}if(*p==']'){p++;return r;}h=true;return r;}}
    if(*p=='"'){r.t=Js::METIN;mt(r.m);return r;}if(!strncmp(p,"true",4)){r.t=Js::MANTIK;r.s=1;p+=4;return r;}if(!strncmp(p,"false",5)){r.t=Js::MANTIK;p+=5;return r;}if(!strncmp(p,"null",4)){p+=4;return r;}char*e;r.s=strtod(p,&e);if(e==p){h=true;return r;}r.t=Js::SAYI;p=e;return r;}};
// ---- dosya: tanitici uzerinden konumlu okuma
struct Dosya{int fd;int64_t boy;Yz ad;bool acik;Dosya():fd(-1),boy(0),acik(false){}Dosya(Dosya&&o):fd(o.fd),boy(o.boy),ad((Yz&&)o.ad),acik(o.acik){o.fd=-1;o.acik=false;}Dosya&operator=(Dosya&&o){fd=o.fd;boy=o.boy;ad=(Yz&&)o.ad;acik=o.acik;o.fd=-1;o.acik=false;return*this;}
  int64_t oku(int64_t of,void*h,int64_t n)const{int64_t g=0;if(of>=boy)return 0;if(n>boy-of)n=boy-of;while(g<n){int64_t k=n-g;if(k>1<<30)k=1<<30;ssize_t r=pread(fd,(char*)h+g,(size_t)k,(off_t)(of+g));if(r<=0)break;g+=r;}return g;}
  bool biter(const char*u)const{int64_t a=ad.n(),b=(int64_t)strlen(u);if(a<b)return false;for(int64_t i=0;i<b;i++){char c=ad.c()[a-b+i];if(c>='A'&&c<='Z')c+=32;if(c!=u[i])return false;}return true;}};
// ---- satir akisi: 8 MB'lik parcalar; f(satir,uzunluk) -> false durdurur. Dosya basindaki BOM atlanir.
template<class F,class P> static bool satirlar(const Dosya&d,F&&f,P&&ilerle){const int64_t CH=8388608;Dz<char> b;int64_t of=0,dolu=0;bool ilk=true;while(of<d.boy){b.ayir(dolu+CH+1);int64_t r=d.oku(of,b.v+dolu,CH);if(r<=0)break;of+=r;int64_t p=0,e=dolu+r;if(ilk){ilk=false;if(e>=3&&!memcmp(b.v,"\xEF\xBB\xBF",3))p=3;}for(;;){char*q=(char*)memchr(b.v+p,'\n',(size_t)(e-p));if(!q)break;if(!f(b.v+p,(int64_t)(q-b.v)-p))return false;p=(int64_t)(q-b.v)+1;}dolu=e-p;if(dolu&&p)memmove(b.v,b.v+p,(size_t)dolu);if(!ilerle(of,d.boy))return false;}if(dolu&&!f(b.v,dolu))return false;return true;}
struct Alan{const char*p;int64_t n;};
static inline void alanlar(const char*s,int64_t n,Dz<Alan>&o){o.n=0;int64_t i=0;while(i<n){char c=s[i];if(c==' '||c=='\t'||c=='\r'||c=='\n'){i++;continue;}int64_t j=i+1;while(j<n){c=s[j];if(c==' '||c=='\t'||c=='\r'||c=='\n')break;j++;}Alan a;a.p=s+i;a.n=j-i;if(o.n==o.k)o.ayir(o.k?o.k*2:16);o.v[o.n++]=a;i=j;}}
// R read.table(quote="", comment.char="", fill=TRUE): sutun sayisi ilk bes dolu satirdan; kisa satir bos alanla tamamlanir, uzun satir yeni satira tasar
struct Tablo{int64_t ns;bool bas;Dz<Yz> ilk;Dz<Alan> al,sr;Tablo():ns(0),bas(true){}
  template<class E> bool satir(E&e){if(al.n==ns)return e(al.v);for(int64_t i=0;i<al.n;i+=ns){sr.n=0;sr.ayir(ns);for(int64_t j=0;j<ns;j++){Alan a;if(i+j<al.n)a=al[i+j];else{a.p="";a.n=0;}sr.v[j]=a;}sr.n=ns;if(!e(sr.v))return false;}return true;}
  template<class E> bool ver(const char*s,int64_t n,E&&e){alanlar(s,n,al);if(!al.n)return true;if(!bas)return satir(e);if(al.n>ns)ns=al.n;Yz y;y.ekle(s,n);ilk.ekle((Yz&&)y);return ilk.n<5||bitir(e);}
  template<class E> bool bitir(E&&e){if(!bas)return true;bas=false;for(int64_t i=0;i<ilk.n;i++){alanlar(ilk[i].c(),ilk[i].n(),al);if(!satir(e))return false;}ilk.temizle();return true;}};
// ---- is parcacigi: 0..n-1 isleri; sonuc is basina ayri yere yazildigi icin sira ve sayidan bagimsizdir
struct ParIs{void(*f)(void*,int64_t,int);void*u;int64_t n;int64_t sr;int no;};
static inline void*par_isci(void*p){ParIs*q=(ParIs*)p;int no=__atomic_fetch_add(&q->no,1,__ATOMIC_RELAXED);for(;;){int64_t i=__atomic_fetch_add(&q->sr,1,__ATOMIC_RELAXED);if(i>=q->n)return nullptr;q->f(q->u,i,no);}}
template<class F> struct ParKopru{static void c(void*u,int64_t i,int no){(*(const F*)u)(i,no);}};
template<class F> static void paralel(int ip,int64_t n,const F&f){if(ip>64)ip=64;if(ip>n)ip=(int)n;if(ip<=1){for(int64_t i=0;i<n;i++)f(i,0);return;}ParIs q;q.f=ParKopru<F>::c;q.u=(void*)&f;q.n=n;q.sr=0;q.no=0;pthread_t t[64];bool a[64];for(int i=1;i<ip;i++)a[i]=pthread_create(&t[i],nullptr,par_isci,&q)==0;par_isci(&q);for(int i=1;i<ip;i++)if(a[i])pthread_join(t[i],nullptr);}
#endif
