#include "../../ortak/fdmat.h"
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
static double ulp(double a,double b){if(a==b)return 0;double e=fabs(b)*2.220446049250313e-16;return fabs(a-b)/(e>0?e:5e-324);}
int main(){double m[4]={0,0,0,0};srand48(1);for(int i=0;i<5000000;i++){double u=drand48(),x=u*3.141592653589793;double a[4]={fd_log(exp(40*(u-0.5))),fd_exp(60*(u-0.5)),fd_sin(x),fd_cos(x)},b[4]={log(exp(40*(u-0.5))),exp(60*(u-0.5)),sin(x),cos(x)};for(int k=0;k<4;k++){double d=ulp(a[k],b[k]);if(k==0&&fabs(b[0])<1e-3)continue;if(d>m[k])m[k]=d;}}
for(int n=65536;n<=1048576;n*=2)for(int k=0;k<n/2;k++){double x=2*M_PI*k/n,d=ulp(fd_cos(x),cos(x)),e=ulp(fd_sin(x),sin(x));if(d>m[3])m[3]=d;if(e>m[2])m[2]=e;}printf("en buyuk fark (epsilon): log %.2f exp %.2f sin %.2f cos %.2f\n",m[0],m[1],m[2],m[3]);}
