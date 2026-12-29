// Sinama arabirimi: ilk arguman is parcacigi sayisi; standart girdide "F<sekme>yol" satirlari dosya ekler, digerleri JSON komutudur. Iletiler standart ciktiya satir satir yazilir.
#include "../ams.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <fcntl.h>
#include <sys/stat.h>
static void yaz(void*,const char*s,int64_t n){fwrite(s,1,(size_t)n,stdout);fputc('\n',stdout);}
int main(int c,char**a){void*o=ams_ac(yaz,nullptr,c>1?atoi(a[1]):0);char*l=nullptr;size_t k=0;ssize_t n;while((n=getline(&l,&k,stdin))>0){while(n&&(l[n-1]=='\n'||l[n-1]=='\r'))l[--n]=0;if(!n)continue;if(l[0]=='F'&&l[1]=='\t'){int fd=open(l+2,O_RDWR|O_CREAT,0644);struct stat s;if(fd<0||fstat(fd,&s)){fprintf(stderr,"acilamadi: %s\n",l+2);return 1;}const char*b=strrchr(l+2,'/');ams_dosya_ekle(o,fd,s.st_size,b?b+1:l+2,1);}else{ams_komut(o,l);fflush(stdout);}}free(l);ams_kapat(o);return 0;}
