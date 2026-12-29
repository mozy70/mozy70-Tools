// ADMIXTURE by mozy70 - C++ motorunun C arayuzu. Istekler ve yanitlar HTML surumundeki isci iletileriyle ayni JSON'dur.
#ifndef ADMX_H
#define ADMX_H
#include <stdint.h>
#ifdef __cplusplus
extern "C"{
#endif
typedef void(*admx_yolla_t)(void*u,const char*json,int64_t n);
void*admx_ac(admx_yolla_t f,void*u,int is_parcacigi);
void admx_kapat(void*o);
int admx_dosya_ekle(void*o,int fd,int64_t boy,const char*ad,int sahip);
void admx_dosya_birak(void*o,int no);
void admx_iptal(void*o);
void admx_komut(void*o,const char*json);
#ifdef __cplusplus
}
#endif
#endif
