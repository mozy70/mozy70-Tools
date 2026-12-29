// exp, log, sin, cos: her platformda ayni bit sonucu (sistem libm'ine baglanmaz).
// Kaynak: FreeBSD / fdlibm e_exp.c, e_log.c, k_sin.c, k_cos.c, e_rem_pio2.c.
// ====================================================
// Copyright (C) 1993, 2004 by Sun Microsystems, Inc. All rights reserved.
// Developed at SunSoft, a Sun Microsystems, Inc. business.
// Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice is preserved.
// ====================================================
#ifndef FDMAT_H
#define FDMAT_H
#include <stdint.h>
#include <string.h>
static inline uint64_t fd_bit(double x){uint64_t u;memcpy(&u,&x,8);return u;}
static inline double fd_cift(uint64_t u){double x;memcpy(&x,&u,8);return x;}
static inline int32_t fd_ust(double x){return (int32_t)(fd_bit(x)>>32);}
static inline uint32_t fd_alt(double x){return (uint32_t)fd_bit(x);}
static inline double fd_ustyaz(double x,int32_t h){return fd_cift(((uint64_t)(uint32_t)h<<32)|(fd_bit(x)&0xffffffffULL));}
static double fd_log(double x){
  const double ln2_hi=6.93147180369123816490e-01,ln2_lo=1.90821492927058770002e-10,two54=1.80143985094819840000e+16,Lg1=6.666666666666735130e-01,Lg2=3.999999999940941908e-01,Lg3=2.857142874366239149e-01,Lg4=2.222219843214978396e-01,Lg5=1.818357216161805012e-01,Lg6=1.531383769920937332e-01,Lg7=1.479819860511658591e-01;
  double hfsq,f,s,z,R,w,t1,t2,dk;int32_t k=0,hx=fd_ust(x),i,j;uint32_t lx=fd_alt(x);
  if(hx<0x00100000){if(((hx&0x7fffffff)|lx)==0)return -__builtin_inf();if(hx<0)return __builtin_nan("");k-=54;x*=two54;hx=fd_ust(x);}
  if(hx>=0x7ff00000)return x+x;
  k+=(hx>>20)-1023;hx&=0x000fffff;i=(hx+0x95f64)&0x100000;x=fd_ustyaz(x,hx|(i^0x3ff00000));k+=(i>>20);f=x-1.0;
  if((0x000fffff&(2+hx))<3){if(f==0){if(k==0)return 0;dk=(double)k;return dk*ln2_hi+dk*ln2_lo;}R=f*f*(0.5-0.33333333333333333*f);if(k==0)return f-R;dk=(double)k;return dk*ln2_hi-((R-dk*ln2_lo)-f);}
  s=f/(2.0+f);dk=(double)k;z=s*s;i=hx-0x6147a;w=z*z;j=0x6b851-hx;t1=w*(Lg2+w*(Lg4+w*Lg6));t2=z*(Lg1+w*(Lg3+w*(Lg5+w*Lg7)));i|=j;R=t2+t1;
  if(i>0){hfsq=0.5*f*f;if(k==0)return f-(hfsq-s*(hfsq+R));return dk*ln2_hi-((hfsq-(s*(hfsq+R)+dk*ln2_lo))-f);}
  if(k==0)return f-s*(f-R);return dk*ln2_hi-((s*(f-R)-dk*ln2_lo)-f);}
static double fd_exp(double x){
  const double o_th=7.09782712893383973096e+02,u_th=-7.45133219101941108420e+02,ln2HI=6.93147180369123816490e-01,ln2LO=1.90821492927058770002e-10,invln2=1.44269504088896338700e+00,P1=1.66666666666666019037e-01,P2=-2.77777777770155933842e-03,P3=6.61375632143793436117e-05,P4=-1.65339022054652515390e-06,P5=4.13813679705723846039e-08,twom1000=9.33263618503218878990e-302,E=2.718281828459045;
  double y,hi=0,lo=0,c,t,twopk;int32_t k=0,xsb;uint32_t hx=(uint32_t)fd_ust(x);xsb=(int32_t)((hx>>31)&1);hx&=0x7fffffff;
  if(hx>=0x40862E42){if(hx>=0x7ff00000){if(((hx&0xfffff)|fd_alt(x))!=0)return x+x;return xsb==0?x:0.0;}if(x>o_th)return __builtin_inf();if(x<u_th)return 0.0;}
  if(hx>0x3fd62e42){if(hx<0x3FF0A2B2){if(x==1.0)return E;hi=xsb?x+ln2HI:x-ln2HI;lo=xsb?-ln2LO:ln2LO;k=1-xsb-xsb;}else{k=(int32_t)(invln2*x+(xsb?-0.5:0.5));t=k;hi=x-t*ln2HI;lo=t*ln2LO;}x=hi-lo;}
  else if(hx<0x3e300000)return 1.0+x;else k=0;
  t=x*x;twopk=k>=-1021?fd_cift((uint64_t)(uint32_t)(0x3ff00000+(int32_t)((uint32_t)k<<20))<<32):fd_cift((uint64_t)(uint32_t)(0x3ff00000+(int32_t)((uint32_t)(k+1000)<<20))<<32);
  c=x-t*(P1+t*(P2+t*(P3+t*(P4+t*P5))));if(k==0)return 1.0-((x*c)/(c-2.0)-x);y=1.0-((lo-(x*c)/(2.0-c))-hi);
  if(k>=-1021){if(k==1024)return y*2.0*8.98846567431158e307;return y*twopk;}return y*twopk*twom1000;}
static double fd_ksin(double x,double y,int iy){const double S1=-1.66666666666666324348e-01,S2=8.33333333332248946124e-03,S3=-1.98412698298579493134e-04,S4=2.75573137070700676789e-06,S5=-2.50507602534068634195e-08,S6=1.58969099521155010221e-10;int32_t ix=fd_ust(x)&0x7fffffff;if(ix<0x3e400000)return x;double z=x*x,v=z*x,r=S2+z*(S3+z*(S4+z*(S5+z*S6)));if(iy==0)return x+v*(S1+z*r);return x-((z*(0.5*y-v*r)-y)-v*S1);}
static double fd_kcos(double x,double y){const double C1=4.16666666666666019037e-02,C2=-1.38888888888741095749e-03,C3=2.48015872894767294178e-05,C4=-2.75573143513906633035e-07,C5=2.08757232129817482790e-09,C6=-1.13596475577881948265e-11;double iz,z,r,qx,a;int32_t ix=fd_ust(x)&0x7fffffff;if(ix<0x3e400000)return 1.0;z=x*x;r=z*(C1+z*(C2+z*(C3+z*(C4+z*(C5+z*C6)))));if(ix<0x3FD33333)return 1.0-(0.5*z-(z*r-x*y));if(ix>0x3fe90000)qx=0.28125;else qx=fd_cift((uint64_t)(uint32_t)(ix-0x00200000)<<32);iz=0.5*z-qx;a=1.0-qx;return a-(iz-(z*r-x*y));}
// 0 <= x < 5 icin (donme carpanlari [0, pi) araliginda)
static int fd_kalan(double x,double*y){const double p1=1.57079632673412561417e+00,p1t=6.07710050650619224932e-11,p2=6.07710050630396597660e-11,p2t=2.02226624879595063154e-21,p3=2.02226624871116645580e-21,p3t=8.47842766036889956997e-32,iv=6.36619772367581382433e-01;int32_t ix=fd_ust(x)&0x7fffffff,j,i;double fn,r,w,t;int n;if(ix<=0x3fe921fb){y[0]=x;y[1]=0;return 0;}n=(int)(x*iv+0.5);fn=(double)n;r=x-fn*p1;w=fn*p1t;j=ix>>20;y[0]=r-w;i=j-((fd_ust(y[0])>>20)&0x7ff);if(i>16){t=r;w=fn*p2;r=t-w;w=fn*p2t-((t-r)-w);y[0]=r-w;i=j-((fd_ust(y[0])>>20)&0x7ff);if(i>49){t=r;w=fn*p3;r=t-w;w=fn*p3t-((t-r)-w);y[0]=r-w;}}y[1]=(r-y[0])-w;return n;}
static double fd_sin(double x){double y[2];int n=fd_kalan(x,y);switch(n&3){case 0:return fd_ksin(y[0],y[1],n!=0);case 1:return fd_kcos(y[0],y[1]);case 2:return -fd_ksin(y[0],y[1],1);default:return -fd_kcos(y[0],y[1]);}}
static double fd_cos(double x){double y[2];int n=fd_kalan(x,y);switch(n&3){case 0:return fd_kcos(y[0],y[1]);case 1:return -fd_ksin(y[0],y[1],1);case 2:return -fd_kcos(y[0],y[1]);default:return fd_ksin(y[0],y[1],1);}}
#endif
