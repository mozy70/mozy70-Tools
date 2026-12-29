// Adna Merge Studio by mozy70 - Android C++ motorunun C arayuzu (JSON istek / ileti)
#ifndef AMS_H
#define AMS_H
#include <stdint.h>
#ifdef __cplusplus
extern "C"{
#endif
typedef void(*ams_yolla_t)(void*u,const char*json,int64_t n);
void*ams_ac(ams_yolla_t f,void*u,int is_parcacigi);
void ams_kapat(void*o);
int ams_dosya_ekle(void*o,int fd,int64_t boy,const char*ad,int sahip);
void ams_dosya_birak(void*o,int no);
void ams_iptal(void*o);
void ams_komut(void*o,const char*json);
#ifdef __cplusplus
}
#endif
#endif
