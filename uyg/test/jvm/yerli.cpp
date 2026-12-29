#include <jni.h>
#include <fcntl.h>
#include <unistd.h>
#include <sys/socket.h>
#include <sys/stat.h>
extern "C"{
JNIEXPORT jint JNICALL Java_sahte_Yerli_ac(JNIEnv*v,jclass,jstring y,jboolean rw,jboolean c){const char*s=v->GetStringUTFChars(y,0);int f=open(s,(rw?O_RDWR:O_RDONLY)|(c?O_CREAT:0),0644);v->ReleaseStringUTFChars(y,s);return f;}
JNIEXPORT void JNICALL Java_sahte_Yerli_cift(JNIEnv*v,jclass,jintArray a){int s[2];socketpair(AF_UNIX,SOCK_STREAM,0,s);jint j[2]={s[0],s[1]};v->SetIntArrayRegion(a,0,2,j);}
JNIEXPORT jint JNICALL Java_sahte_Yerli_cogalt(JNIEnv*,jclass,jint f){return dup(f);}
JNIEXPORT jlong JNICALL Java_sahte_Yerli_boy(JNIEnv*,jclass,jint f){struct stat s;return fstat(f,&s)==0&&S_ISREG(s.st_mode)?s.st_size:-1;}
JNIEXPORT void JNICALL Java_sahte_Yerli_kapat(JNIEnv*,jclass,jint f){close(f);}
}
