// DATES by mozy70 - C++ motorunun C arayuzu. Istekler ve yanitlar HTML surumundeki isci iletileriyle ayni JSON'dur.
#ifndef DATES_H
#define DATES_H
#include <stdint.h>
#ifdef __cplusplus
extern "C"{
#endif
typedef void(*dates_yolla_t)(void*u,const char*json,int64_t n);
void*dates_ac(dates_yolla_t f,void*u,int is_parcacigi);
void dates_kapat(void*o);
int dates_dosya_ekle(void*o,int fd,int64_t boy,const char*ad,int sahip);
void dates_dosya_birak(void*o,int no);
void dates_iptal(void*o);
void dates_komut(void*o,const char*json);
#ifdef __cplusplus
}
#endif
#endif
