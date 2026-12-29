// mozy70 qpAdm and Academic Tools - dort motorun JNI baglantisi. Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c)
#include <jni.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <pthread.h>
#include "../../motor/dates/dates.h"
#include "../../motor/admixture/admx.h"
#include "../../motor/qpadm/qpadm.h"
#include "../../motor/ams/ams.h"
// motor numarasi: 0 dates, 1 admx, 2 qpa, 3 ams
static const char*const AD[4]={"dates","admx","qpa","ams"};
struct Ileti{Ileti*s;int64_t n;char v[1];};
static pthread_mutex_t KL=PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t KS=PTHREAD_COND_INITIALIZER;
static Ileti*BAS=nullptr,*SON=nullptr;
struct Motor{void*o;int e;long long g,w;};
static Motor M[4];
// motorun iletisi kuyruga: {"g":nesil,"e":motor,"w":isci,"m":ileti}. Motorun is parcaciklarindan cagrilabilir
static void yolla(void*u,const char*j,int64_t n){Motor*m=(Motor*)u;char b[96];int k=snprintf(b,sizeof b,"{\"g\":%lld,\"e\":\"%s\",\"w\":%lld,\"m\":",m->g,AD[m->e],m->w);Ileti*i=(Ileti*)malloc(sizeof(Ileti)+(size_t)(n+k+2));if(!i)return;i->s=nullptr;i->n=n+k+1;memcpy(i->v,b,(size_t)k);memcpy(i->v+k,j,(size_t)n);i->v[k+n]='}';pthread_mutex_lock(&KL);if(SON)SON->s=i;else BAS=i;SON=i;pthread_cond_signal(&KS);pthread_mutex_unlock(&KL);}
extern "C"{
JNIEXPORT void JNICALL Java_com_mozy70_tools_Motor_basla(JNIEnv*,jclass,jint ip){for(int e=0;e<4;e++)M[e].e=e;M[0].o=dates_ac(yolla,&M[0],ip);M[1].o=admx_ac(yolla,&M[1],ip);M[2].o=qpa_ac(yolla,&M[2],ip);M[3].o=ams_ac(yolla,&M[3],ip);}
// siradaki ileti; yoksa bekler
JNIEXPORT jbyteArray JNICALL Java_com_mozy70_tools_Motor_al(JNIEnv*v,jclass){pthread_mutex_lock(&KL);while(!BAS)pthread_cond_wait(&KS,&KL);Ileti*i=BAS;BAS=i->s;if(!BAS)SON=nullptr;pthread_mutex_unlock(&KL);jbyteArray a=v->NewByteArray((jsize)i->n);if(a)v->SetByteArrayRegion(a,0,(jsize)i->n,(const jbyte*)i->v);free(i);return a;}
JNIEXPORT void JNICALL Java_com_mozy70_tools_Motor_ekle(JNIEnv*v,jclass,jint e,jint fd,jlong boy,jbyteArray a){jsize n=v->GetArrayLength(a);char*s=(char*)malloc((size_t)n+1);if(!s)return;v->GetByteArrayRegion(a,0,n,(jbyte*)s);s[n]=0;switch(e){case 0:dates_dosya_ekle(M[0].o,fd,boy,s,0);break;case 1:admx_dosya_ekle(M[1].o,fd,boy,s,0);break;case 2:qpa_dosya_ekle(M[2].o,fd,boy,s,0);break;default:ams_dosya_ekle(M[3].o,fd,boy,s,0);}free(s);}
JNIEXPORT void JNICALL Java_com_mozy70_tools_Motor_birak(JNIEnv*,jclass,jint e,jint no){switch(e){case 0:dates_dosya_birak(M[0].o,no);break;case 1:admx_dosya_birak(M[1].o,no);break;case 2:qpa_dosya_birak(M[2].o,no);break;default:ams_dosya_birak(M[3].o,no);}}
JNIEXPORT void JNICALL Java_com_mozy70_tools_Motor_komut(JNIEnv*v,jclass,jint e,jlong g,jlong w,jbyteArray j){jsize n=v->GetArrayLength(j);char*s=(char*)malloc((size_t)n+1);if(!s)return;v->GetByteArrayRegion(j,0,n,(jbyte*)s);s[n]=0;M[e].g=g;M[e].w=w;switch(e){case 0:dates_komut(M[0].o,s);break;case 1:admx_komut(M[1].o,s);break;case 2:qpa_komut(M[2].o,s);break;default:ams_komut(M[3].o,s);}free(s);}
JNIEXPORT void JNICALL Java_com_mozy70_tools_Motor_iptal(JNIEnv*,jclass,jint e){switch(e){case 0:dates_iptal(M[0].o);break;case 1:admx_iptal(M[1].o);break;case 2:qpa_iptal(M[2].o);break;default:ams_iptal(M[3].o);}}
}
