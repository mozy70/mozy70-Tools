// qpAdm Studio by mozy70 - Android C++ motorunun C arayuzu (JSON istek / ileti)
#ifndef QPADM_H
#define QPADM_H
#include <stdint.h>
#ifdef __cplusplus
extern "C"{
#endif
typedef void(*qpa_yolla_t)(void*u,const char*json,int64_t n);
void*qpa_ac(qpa_yolla_t f,void*u,int is_parcacigi);
void qpa_kapat(void*o);
int qpa_dosya_ekle(void*o,int fd,int64_t boy,const char*ad,int sahip);
void qpa_dosya_birak(void*o,int no);
void qpa_iptal(void*o);
void qpa_komut(void*o,const char*json);
#ifdef __cplusplus
}
#endif
#endif
