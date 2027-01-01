// tek is parcacikli derleme: diskten acilan sayfada ortak bellek yoktur. pthread_create basarisiz doner, paralel() isi ayni parcacikta bitirir
#pragma once
typedef int pthread_t;typedef int pthread_mutex_t;
#define PTHREAD_MUTEX_INITIALIZER 0
static inline int pthread_mutex_init(pthread_mutex_t*,void*){return 0;}
static inline int pthread_mutex_destroy(pthread_mutex_t*){return 0;}
static inline int pthread_mutex_lock(pthread_mutex_t*){return 0;}
static inline int pthread_mutex_unlock(pthread_mutex_t*){return 0;}
static inline int pthread_create(pthread_t*,void*,void*(*)(void*),void*){return 1;}
static inline int pthread_join(pthread_t,void**){return 0;}
