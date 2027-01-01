// mozy70 qpAdm and Academic Tools - motorlarin tarayici (WebAssembly) baglantisi. Copyright (C) 2026-2027 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
// ONEK: dates | admx | qpa | ams. Dosya numarasi no icin tanitici no+3'tur; okuma ve yazmayi isci.js karsilar
#include <stdint.h>
#include <stdlib.h>
#define B2(a,b) a##b
#define B1(a,b) B2(a,b)
#define F(x) B1(ONEK,x)
#define DISA(x) __attribute__((export_name(x)))
typedef void(*yolla_t)(void*,const char*,int64_t);
extern "C"{
void*F(_ac)(yolla_t,void*,int);int F(_dosya_ekle)(void*,int,int64_t,const char*,int);void F(_dosya_birak)(void*,int);void F(_iptal)(void*);void F(_komut)(void*,const char*);
__attribute__((import_module("mz"),import_name("yolla"))) void mz_yolla(const char*,int32_t);
static void*O=nullptr;
static void Y(void*,const char*j,int64_t n){mz_yolla(j,(int32_t)n);}
DISA("ac") void w_ac(){O=F(_ac)(Y,nullptr,1);}
DISA("ekle") int w_ekle(int fd,double boy,const char*ad){return F(_dosya_ekle)(O,fd,(int64_t)boy,ad,0);}
DISA("birak") void w_birak(int no){F(_dosya_birak)(O,no);}
DISA("iptal") void w_iptal(){F(_iptal)(O);}
DISA("komut") void w_komut(const char*j){F(_komut)(O,j);}
DISA("al") void*w_al(int n){return malloc((size_t)n);}
DISA("ver") void w_ver(void*p){free(p);}
}
