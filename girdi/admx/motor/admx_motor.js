// admx_motor.js (program: ADMIXTURE by mozy70 v1.0_test). Copyright (C) 2026 mozy70 - GNU GPL v3, ek kosullar 7(b), 7(c).
// Model ve yontem: Alexander, Novembre & Lange (2009) Genome Research 19:1655; Alexander & Lange (2011) BMC Bioinformatics 12:246.
// Genotip kodu: 0, 1, 2 = sayilan alelin kopya sayisi; 3 = eksik. G SNP-oncelikli (M x N).
(function(root){"use strict";
var LO=1e-5,HI=1-1e-5,VER="0.2.2",D_TOL=1e-4,D_KQ=1e-8,D_KP=1e-8,D_HET=0.01;
function rng(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function projRow(Q,o,K){var it,k,n,s,v,sc,again;for(k=0;k<K;k++){v=Q[o+k];if(!(v>LO))Q[o+k]=LO;}
  for(it=0;it<=K;it++){n=0;s=0;for(k=0;k<K;k++){v=Q[o+k];if(v<=LO)n++;else s+=v;}
    if(n===K){for(k=0;k<K;k++)Q[o+k]=1/K;return;}
    sc=(1-n*LO)/s;if(Math.abs(sc-1)<1e-15)return;again=false;for(k=0;k<K;k++){v=Q[o+k];if(v>LO){v*=sc;if(v<=LO){v=LO;again=true;}Q[o+k]=v;}}if(!again)return;}}
function clipF(F){for(var x=0;x<F.length;x++){var v=F[x];F[x]=!(v>LO)?LO:v>HI?HI:v;}}
// ---- psodo-haploid tespiti ----
// Gozlenen genotiplerinde heterozigot orani esigin (varsayilan %1) altinda kalan birey ploidi 1 sayilir (her SNP'de tek alel cekimi).
// Dayanak: admixtools 2 (adjust_pseudohaploid) ilk 1.000 SNP'de hic heterozigotu olmayan bireyi psodo-haploid sayar; burada butun SNP'ler ve oran esigi kullanilir.
function detectPloidy(G,N,M,thr){
  var het=new Float64Array(N),obs=new Float64Array(N),pl=new Uint8Array(N),j,i,g,go,nHap=0,nNone=0;thr=thr==null?D_HET:thr;
  for(j=0;j<M;j++){go=j*N;for(i=0;i<N;i++){g=G[go+i];if(g<3){obs[i]++;if(g===1)het[i]++;}}}
  for(i=0;i<N;i++){if(obs[i]===0){pl[i]=2;nNone++;}else if(het[i]/obs[i]<thr){pl[i]=1;nHap++;}else pl[i]=2;}
  return {ploidy:pl,het:het,obs:obs,nHap:nHap,nNone:nNone,thr:thr};
}
// ---- veri hazirligi: sabit (etiketli) bireyler SNP x bilesen alel sayimlarina iner ----
// o.ploidy: verilmezse "auto" (psodo-haploid tespiti); "diploid" ya da null: hepsi 2 (ADMIXTURE ile ayni); dizi: birey basina 1 ya da 2.
// o.refQ: "pure" (varsayilan): etiketli bireyin Q'su tam olarak kendi bileseni (1, 0, ...); katkisi alel sayimina iner.
//         "floor": ADMIXTURE 1.3.0 --supervised ile ayni: etiketli bireyin Q'su alt sinira kirpilmis (1-(K-1)*LO, LO, ...) ve sabit.
// o.refW: birey basina referans agirligi (bootstrap katlari; varsayilan 1). Paylasim: serbest bireyler butun bireylerse ve gecersiz kod yoksa GT = G (kopya yok).
function prepare(o){
  var G=o.G,N=o.N,M=o.M,K=o.K,fixed=o.fixed||null,pm=o.ploidy===undefined?"auto":o.ploidy,floor=o.refQ==="floor"&&!!fixed,pl=null,pinfo=null,i,j,t,r,g,p,cc,free=[],refIdx=[],refPop=[],refC=[],nref=new Float64Array(K),hetHap=0,bad=0,nfix=0;
  if(o.refQ!=null&&o.refQ!=="pure"&&o.refQ!=="floor")throw new Error("refQ pure ya da floor olmali");
  if(!(K>=2))throw new Error("K >= 2 olmali");if(G.length!==N*M)throw new Error("G boyutu N x M degil");
  if(pm==="auto"){pinfo=detectPloidy(G,N,M,o.hetThr);if(pinfo.nHap>0)pl=pinfo.ploidy;}
  else if(pm!=="diploid"&&pm!==null){pl=pm;if(pl.length!==N)throw new Error("ploidi dizisi N uzunlugunda degil");for(i=0;i<N;i++)if(pl[i]!==1&&pl[i]!==2)throw new Error("ploidi 1 ya da 2 olmali");}
  for(i=0;i<N;i++){if(fixed&&fixed[i]>=0){if(fixed[i]>=K)throw new Error("sabit bilesen numarasi K disinda");nref[fixed[i]]++;if(floor){free.push(i);nfix++;continue;}refIdx.push(i);refPop.push(fixed[i]);refC.push((pl?pl[i]/2:1)*(o.refW?o.refW[i]:1));}else free.push(i);}
  var T=free.length,nR=refIdx.length,share=T===N&&nR===0&&!o.noShare,GT=share?G:new Uint8Array(M*T),R1=new Float64Array(M*K),R0=new Float64Array(M*K),c=new Float64Array(T),nobs=new Float64Array(T),hap=new Uint8Array(T),qfix=floor?new Uint8Array(T):null,qpop=floor?new Int32Array(T).fill(-1):null,I1=floor?new Float64Array(M*K):null,I0=floor?new Float64Array(M*K):null;
  if(T-nfix===0)throw new Error("serbest birey yok");
  for(t=0;t<T;t++){c[t]=pl?pl[free[t]]/2:1;hap[t]=pl&&pl[free[t]]===1?1:0;if(floor&&fixed[free[t]]>=0){qfix[t]=1;qpop[t]=fixed[free[t]];}}
  for(j=0;j<M;j++){var go=j*N,fo=j*K,to=j*T;
    for(r=0;r<nR;r++){g=G[go+refIdx[r]];if(g===3)continue;if(g>3){bad++;continue;}cc=refC[r];p=refPop[r];if(g===1&&cc<1)hetHap++;R1[fo+p]+=cc*g;R0[fo+p]+=cc*(2-g);}
    for(t=0;t<T;t++){g=G[go+free[t]];if(g>3){bad++;g=3;if(share)throw new Error("gecersiz genotip kodu (0-3 disinda)");}if(!share)GT[to+t]=g;if(g!==3){nobs[t]++;if(g===1&&hap[t])hetHap++;if(floor&&qfix[t]){I1[fo+qpop[t]]+=c[t]*g;I0[fo+qpop[t]]+=c[t]*(2-g);}}}}
  return {K:K,M:M,T:T,N:N,free:free,GT:GT,R1:R1,R0:R0,c:c,hap:hap,nobs:nobs,nref:nref,hetHap:hetHap,bad:bad,G:G,refIdx:refIdx,refPop:refPop,refC:refC,shared:share,ploidy:pl,ploidyMode:pm===null?"diploid":typeof pm==="string"?pm:"verilen",ploidyInfo:pinfo,refQ:floor?"floor":"pure",qfix:qfix,qpop:qpop,I1:I1,I0:I0,nfix:nfix};
}
// ---- kucuk yogun cozuculer ve iki QP (etkin kume) ----
function mkQP(K){
  var n1=K+1,A=new Float64Array(n1*n1),b=new Float64Array(n1),x=new Float64Array(K),gd=new Float64Array(K),fix=new Uint8Array(K),W=new Int32Array(K);
  function solve(n){var c,r,k,piv,m,v,tmp;
    for(c=0;c<n;c++){piv=c;v=Math.abs(A[c*n1+c]);for(r=c+1;r<n;r++){m=Math.abs(A[r*n1+c]);if(m>v){v=m;piv=r;}}
      if(!(v>1e-300))return false;
      if(piv!==c){for(k=c;k<n;k++){tmp=A[c*n1+k];A[c*n1+k]=A[piv*n1+k];A[piv*n1+k]=tmp;}tmp=b[c];b[c]=b[piv];b[piv]=tmp;}
      for(r=c+1;r<n;r++){m=A[r*n1+c]/A[c*n1+c];if(m===0)continue;for(k=c;k<n;k++)A[r*n1+k]-=m*A[c*n1+k];b[r]-=m*b[c];}}
    for(c=n-1;c>=0;c--){v=b[c];for(k=c+1;k<n;k++)v-=A[c*n1+k]*b[k];b[c]=v/A[c*n1+c];}
    return true;}
  function symm(H,ho){var k,l,mx=0,v;for(k=0;k<K;k++){v=Math.abs(H[ho+k*K+k]);if(v>mx)mx=v;for(l=k+1;l<K;l++)H[ho+k*K+l]=H[ho+l*K+k];}v=1e-11*mx+1e-300;for(k=0;k<K;k++)H[ho+k*K+k]-=v;return mx;}
  // en buyukle g'(x-q)+0.5(x-q)'H(x-q); toplam x = 1, x >= LO. H negatif (yari) tanimli, alt ucgen dolu gelir.
  function simplex(g,go,H,ho,q,qo,out,oo){
    var k,l,r,cc,n,it,s,mu,alpha,hit,a,p,rel,worst,lam,tol,gmax=0,maxIt=12*K+30;
    symm(H,ho);
    for(k=0;k<K;k++){x[k]=q[qo+k];fix[k]=x[k]<=LO*(1+1e-9)?1:0;if(fix[k])x[k]=LO;a=Math.abs(g[go+k]);if(a>gmax)gmax=a;}
    tol=1e-11*gmax+1e-300;
    for(it=0;it<maxIt;it++){
      for(k=0;k<K;k++){s=g[go+k];for(l=0;l<K;l++)s+=H[ho+k*K+l]*(x[l]-q[qo+l]);gd[k]=s;}
      n=0;for(k=0;k<K;k++)if(!fix[k])W[n++]=k;
      if(n===0)break;
      if(n===1){mu=gd[W[0]];b[0]=0;}
      else{for(r=0;r<n;r++){for(cc=0;cc<n;cc++)A[r*n1+cc]=H[ho+W[r]*K+W[cc]];A[r*n1+n]=-1;b[r]=-gd[W[r]];}for(cc=0;cc<n;cc++)A[n*n1+cc]=1;A[n*n1+n]=0;b[n]=0;if(!solve(n+1))break;mu=b[n];}
      alpha=1;hit=-1;for(r=0;r<n;r++){p=b[r];if(p<0){k=W[r];a=(x[k]-LO)/(-p);if(a<alpha){alpha=a;hit=k;}}}
      for(r=0;r<n;r++)x[W[r]]+=alpha*b[r];
      if(hit>=0){x[hit]=LO;fix[hit]=1;continue;}
      worst=-tol;rel=-1;for(k=0;k<K;k++){if(!fix[k])continue;s=g[go+k];for(l=0;l<K;l++)s+=H[ho+k*K+l]*(x[l]-q[qo+l]);lam=mu-s;if(lam<worst){worst=lam;rel=k;}}
      if(rel<0)break;fix[rel]=0;}
    s=0;for(k=0;k<K;k++){if(!(x[k]>=LO))x[k]=LO;s+=x[k];}
    if(!(s>0)||s!==s){for(k=0;k<K;k++)out[oo+k]=q[qo+k];return;}
    for(k=0;k<K;k++)out[oo+k]=x[k];if(Math.abs(s-1)>1e-12)projRow(out,oo,K);
  }
  // en buyukle g'd+0.5d'Hd; LO <= f+d <= HI. Sonuc out = f+d.
  function box(g,H,f,out){
    var k,l,r,cc,n,it,s,alpha,hit,a,p,rel,worst,tol,gmax=0,maxIt=12*K+30,v;
    symm(H,0);
    for(k=0;k<K;k++){v=f[k];x[k]=v<LO?LO:v>HI?HI:v;a=Math.abs(g[k]);if(a>gmax)gmax=a;fix[k]=(x[k]<=LO&&g[k]<0)||(x[k]>=HI&&g[k]>0)?1:0;}
    tol=1e-11*gmax+1e-300;
    for(it=0;it<maxIt;it++){
      n=0;for(k=0;k<K;k++)if(!fix[k])W[n++]=k;
      if(n>0){
        for(r=0;r<n;r++){k=W[r];s=g[k];for(l=0;l<K;l++)s+=H[k*K+l]*(x[l]-f[l]);b[r]=-s;for(cc=0;cc<n;cc++)A[r*n1+cc]=H[k*K+W[cc]];}
        if(!solve(n))break;
        alpha=1;hit=-1;for(r=0;r<n;r++){p=b[r];k=W[r];if(p<0){a=(x[k]-LO)/(-p);if(a<alpha){alpha=a;hit=k;}}else if(p>0){a=(HI-x[k])/p;if(a<alpha){alpha=a;hit=k;}}}
        for(r=0;r<n;r++)x[W[r]]+=alpha*b[r];
        if(hit>=0){x[hit]=x[hit]<0.5?LO:HI;fix[hit]=1;continue;}}
      worst=tol;rel=-1;for(k=0;k<K;k++){if(!fix[k])continue;s=g[k];for(l=0;l<K;l++)s+=H[k*K+l]*(x[l]-f[l]);a=x[k]<0.5?s:-s;if(a>worst){worst=a;rel=k;}}
      if(rel<0)break;fix[rel]=0;}
    for(k=0;k<K;k++){v=x[k];out[k]=!(v>LO)?LO:v>HI?HI:v;}
  }
  return {simplex:simplex,box:box};
}
function mkWork(S){var T=S.T,K=S.K;return {gr:new Float64Array(T*K),hs:new Float64Array(T*K*K),l0:new Float64Array(T),l1:new Float64Array(T),Qn:new Float64Array(T*K),dq:new Float64Array(T),pr:new Float64Array(T),nw:new Float64Array(T),nk:new Float64Array(K),kq:Infinity,kf:Infinity,pend:new Uint8Array(T),tr:new Uint8Array(T),qp:mkQP(K),fj:new Float64Array(K),fn:new Float64Array(K),ft:new Float64Array(K),g:new Float64Array(K),H:new Float64Array(K*K)};}
// ---- Q blogu: bir gecis = butun etkin bireylerin gradyani, Hessian'i ve log-olabilirligi ----
// Log-olabilirlik terimleri carpim olarak biriktirilir, 16 SNP'de bir logaritmasi alinir (carpan >= LO^2, tasma yok).
function qPass(S,Q,F,w,act,gr,hs,ll,pr,nw){
  var K=S.K,M=S.M,T=S.T,GT=S.GT,KK=K*K,j,t,k,l,g,h,u,a,b,d1,d2,fo,to,qo,ho,wj,fk,x,fac;
  nw=nw||new Float64Array(T);gr.fill(0);hs.fill(0);ll.fill(0);pr.fill(1);nw.fill(0);
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj!==0){fo=j*K;to=j*T;
    for(t=0;t<T;t++){if(act&&!act[t])continue;g=GT[to+t];if(g===3)continue;qo=t*K;nw[t]+=wj;
      h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];u=1-h;
      if(g===2){a=2/h;d1=wj*a;d2=d1/h;fac=h*h;}else if(g===0){b=2/u;d1=-wj*b;d2=wj*b/u;fac=u*u;}else{a=1/h;b=1/u;d1=wj*(a-b);d2=wj*(a*a+b*b);fac=h*u;}
      if(wj===1)pr[t]*=fac;else ll[t]+=wj*Math.log(fac);
      ho=t*KK;for(k=0;k<K;k++){fk=F[fo+k];gr[qo+k]+=d1*fk;x=d2*fk;for(l=0;l<=k;l++)hs[ho+k*K+l]-=x*F[fo+l];}}}
    if((j&15)===15||j===M-1)for(t=0;t<T;t++){if(pr[t]!==1){ll[t]+=Math.log(pr[t]);pr[t]=1;}}}
}
function llPass(S,Q,F,w,act,ll,pr){
  var K=S.K,M=S.M,T=S.T,GT=S.GT,j,t,k,g,h,u,fo,to,qo,wj,fac;
  for(t=0;t<T;t++){if(!act||act[t])ll[t]=0;pr[t]=1;}
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj!==0){fo=j*K;to=j*T;
    for(t=0;t<T;t++){if(act&&!act[t])continue;g=GT[to+t];if(g===3)continue;qo=t*K;
      h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];u=1-h;fac=g===2?h*h:g===0?u*u:h*u;
      if(wj===1)pr[t]*=fac;else ll[t]+=wj*Math.log(fac);}}
    if((j&15)===15||j===M-1)for(t=0;t<T;t++){if(pr[t]!==1){ll[t]+=Math.log(pr[t]);pr[t]=1;}}}
}
// etkin her birey icin bir korumali Newton adimi; dl[t] = bireyin log-olabilirlik kazanci
// ws.kq: adimdan onceki noktada Q icin KKT kalintisi (kkt() ile ayni olcu), ayni gradyandan hesaplanir.
function qStep(S,Q,F,w,ws,act,dl){
  var T=S.T,K=S.K,t,k,qo,d,e,np=0,gr=ws.gr,hs=ws.hs,l0=ws.l0,l1=ws.l1,Qn=ws.Qn,pend=ws.pend,tr=ws.tr,nw=ws.nw,kq=0,sa,mu,v,r;
  qPass(S,Q,F,w,act,gr,hs,l0,ws.pr,nw);
  var qf=S.qfix;
  for(t=0;t<T;t++){if((act&&!act[t])||!(nw[t]>0)||(qf&&qf[t]))continue;qo=t*K;sa=0;mu=0;for(k=0;k<K;k++){v=Q[qo+k];if(v>LO*1.0001){sa+=v;mu+=v*gr[qo+k];}}if(!(sa>0))continue;mu/=sa;
    for(k=0;k<K;k++){r=(gr[qo+k]-mu)/(2*nw[t]);if(Q[qo+k]>LO*1.0001){if(Math.abs(r)>kq)kq=Math.abs(r);}else if(r>kq)kq=r;}}
  ws.kq=kq;
  for(t=0;t<T;t++){pend[t]=0;tr[t]=0;ws.dq[t]=0;if(dl)dl[t]=0;if((act&&!act[t])||S.nobs[t]===0||(qf&&qf[t]))continue;ws.qp.simplex(gr,t*K,hs,t*K*K,Q,t*K,Qn,t*K);pend[t]=1;np++;}
  while(np>0){llPass(S,Qn,F,w,pend,l1,ws.pr);
    for(t=0;t<T;t++){if(!pend[t])continue;qo=t*K;
      if(l1[t]>=l0[t]-1e-13*Math.abs(l0[t])){d=0;for(k=0;k<K;k++){e=Math.abs(Qn[qo+k]-Q[qo+k]);if(e>d)d=e;Q[qo+k]=Qn[qo+k];}ws.dq[t]=d;if(dl)dl[t]=l1[t]-l0[t];l0[t]=l1[t];pend[t]=0;np--;}
      else if(++tr[t]>40){pend[t]=0;np--;}
      else for(k=0;k<K;k++)Qn[qo+k]=0.5*(Qn[qo+k]+Q[qo+k]);}}
}
// ---- P blogu: SNP basina bir korumali Newton adimi; donus = (Q, yeni F) noktasindaki toplam log-olabilirlik ----
// ws.kf: P icin KKT kalintisi (frekans biriminde Fisher olcekli adim; kkt() ile ayni olcu), SNP adimindan once hesaplanir. Toplam Neumaier toplamasiyla.
function fPass(S,Q,F,w,ws){
  var K=S.K,M=S.M,T=S.T,GT=S.GT,R1=S.R1,R0=S.R0,c=S.c,hap=S.hap,fj=ws.fj,fn=ws.fn,ft=ws.ft,g=ws.g,H=ws.H,qp=ws.qp,nk=ws.nk,j,t,k,l,gg,h,u,a,b,ct,d1,d2,fo,to,qo,wj,qk,x,l0,l1,r1,r0,fk,step,tries,pr,cnt,n,v,y,z,kf=0,cmp=0,tot=0;
  function llj(f){var s=0,p2=1,n2=0,t2,k2,g2,h2,u2,q2;
    for(t2=0;t2<T;t2++){g2=GT[to+t2];if(g2===3)continue;q2=t2*K;h2=0;for(k2=0;k2<K;k2++)h2+=Q[q2+k2]*f[k2];u2=1-h2;
      p2*=hap[t2]?(g2===2?h2:g2===0?u2:Math.sqrt(h2*u2)):(g2===2?h2*h2:g2===0?u2*u2:h2*u2);if(++n2===16){s+=Math.log(p2);p2=1;n2=0;}}
    if(n2>0)s+=Math.log(p2);
    for(k2=0;k2<K;k2++){r1=R1[fo+k2];r0=R0[fo+k2];if(r1>0)s+=r1*Math.log(f[k2]);if(r0>0)s+=r0*Math.log(1-f[k2]);}return s;}
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj===0)continue;fo=j*K;to=j*T;
    for(k=0;k<K;k++){fj[k]=F[fo+k];g[k]=0;nk[k]=0;}H.fill(0);l0=0;pr=1;cnt=0;
    for(t=0;t<T;t++){gg=GT[to+t];if(gg===3)continue;qo=t*K;
      h=0;for(k=0;k<K;k++)h+=Q[qo+k]*fj[k];u=1-h;ct=c[t];
      if(gg===2){a=2/h;d1=ct*a;d2=d1/h;pr*=hap[t]?h:h*h;}else if(gg===0){b=2/u;d1=-ct*b;d2=ct*b/u;pr*=hap[t]?u:u*u;}else{a=1/h;b=1/u;d1=ct*(a-b);d2=ct*(a*a+b*b);pr*=hap[t]?Math.sqrt(h*u):h*u;}
      if(++cnt===16){l0+=Math.log(pr);pr=1;cnt=0;}
      for(k=0;k<K;k++){qk=Q[qo+k];g[k]+=d1*qk;nk[k]+=ct*qk;x=d2*qk;for(l=0;l<=k;l++)H[k*K+l]-=x*Q[qo+l];}}
    if(cnt>0)l0+=Math.log(pr);
    for(k=0;k<K;k++){r1=R1[fo+k];r0=R0[fo+k];fk=fj[k];if(r1>0){g[k]+=r1/fk;H[k*K+k]-=r1/(fk*fk);l0+=r1*Math.log(fk);}if(r0>0){g[k]-=r0/(1-fk);H[k*K+k]-=r0/((1-fk)*(1-fk));l0+=r0*Math.log(1-fk);}}
    for(k=0;k<K;k++){n=2*nk[k]+R1[fo+k]+R0[fo+k];if(!(n>0))continue;fk=fj[k];v=g[k]*fk*(1-fk)/n;if(fk<=LO*1.0001){if(v>kf)kf=v;}else if(fk>=1-LO*1.0001){if(-v>kf)kf=-v;}else{v=Math.abs(v);if(v>kf)kf=v;}}
    qp.box(g,H,fj,fn);
    for(k=0;k<K;k++)ft[k]=fn[k];step=1;l1=llj(ft);tries=0;
    while(!(l1>=l0-1e-13*Math.abs(l0))){if(++tries>40){for(k=0;k<K;k++)ft[k]=fj[k];l1=l0;break;}step*=0.5;for(k=0;k<K;k++)ft[k]=fj[k]+step*(fn[k]-fj[k]);l1=llj(ft);}
    for(k=0;k<K;k++)F[fo+k]=ft[k];y=wj*l1;z=tot+y;cmp+=Math.abs(tot)>=Math.abs(y)?(tot-z)+y:(y-z)+tot;tot=z;}
  ws.kf=kf;return tot+cmp;
}
function loglik(S,Q,F,w){
  var K=S.K,M=S.M,T=S.T,GT=S.GT,R1=S.R1,R0=S.R0,c=S.c,j,t,k,g,h,fo,to,qo,wj,s,y,z,cmp=0,tot=0,r1,r0;
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj===0)continue;fo=j*K;to=j*T;s=0;
    for(t=0;t<T;t++){g=GT[to+t];if(g===3)continue;qo=t*K;h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];s+=c[t]*(g===2?2*Math.log(h):g===0?2*Math.log(1-h):Math.log(h)+Math.log(1-h));}
    for(k=0;k<K;k++){r1=R1[fo+k];r0=R0[fo+k];if(r1>0)s+=r1*Math.log(F[fo+k]);if(r0>0)s+=r0*Math.log(1-F[fo+k]);}
    y=wj*s;z=tot+y;cmp+=Math.abs(tot)>=Math.abs(y)?(tot-z)+y:(y-z)+tot;tot=z;}
  return tot+cmp;
}
// ---- EM adimi (on isitma ve bagimsiz denetim yolu): (Q,F) yerinde guncellenir; donus = adimdan onceki log-olabilirlik ----
function em(S,Q,F,w,fixF){
  var K=S.K,M=S.M,T=S.T,GT=S.GT,R1=S.R1,R0=S.R0,c=S.c,A=new Float64Array(K),B=new Float64Array(K),acc=new Float64Array(T*K),nw=new Float64Array(T),j,t,k,g,h,a,b,fo,to,qo,wj,ct,q,f,ll=0,cmp=0,y,z,s,num,den,v,r1,r0;
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj===0)continue;fo=j*K;to=j*T;A.fill(0);B.fill(0);s=0;
    for(t=0;t<T;t++){g=GT[to+t];if(g===3)continue;qo=t*K;h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];
      a=g/h;b=(2-g)/(1-h);ct=c[t];nw[t]+=wj;s+=ct*(g===2?2*Math.log(h):g===0?2*Math.log(1-h):Math.log(h)+Math.log(1-h));
      for(k=0;k<K;k++){q=Q[qo+k];f=F[fo+k];A[k]+=ct*q*a;B[k]+=ct*q*b;acc[qo+k]+=wj*(f*a+(1-f)*b);}}
    for(k=0;k<K;k++){f=F[fo+k];r1=R1[fo+k];r0=R0[fo+k];if(r1>0)s+=r1*Math.log(f);if(r0>0)s+=r0*Math.log(1-f);
      if(!fixF){num=f*A[k]+r1;den=num+(1-f)*B[k]+r0;v=den>0?num/den:f;F[fo+k]=!(v>LO)?LO:v>HI?HI:v;}}
    y=wj*s;z=ll+y;cmp+=Math.abs(ll)>=Math.abs(y)?(ll-z)+y:(y-z)+ll;ll=z;}
  for(t=0;t<T;t++){if(!(nw[t]>0)||(S.qfix&&S.qfix[t]))continue;qo=t*K;for(k=0;k<K;k++)Q[qo+k]=Q[qo+k]*acc[qo+k]/(2*nw[t]);projRow(Q,qo,K);}
  return ll+cmp;
}
// ---- baslangic degerleri ----
function init(S,o){
  o=o||{};var r=rng(o.seed==null?1:o.seed),K=S.K,M=S.M,T=S.T,GT=S.GT,R1=S.R1,R0=S.R0,c=S.c,Q=new Float64Array(T*K),F=new Float64Array(M*K),sp=o.spread==null?0.1:o.spread,j,k,t,s,v,n,pb,a1,a0,g,fo,to;
  for(t=0;t<T;t++){if(S.qfix&&S.qfix[t]){for(k=0;k<K;k++)Q[t*K+k]=LO;Q[t*K+S.qpop[t]]=1-(K-1)*LO;continue;}s=0;for(k=0;k<K;k++){v=o.randomQ?-Math.log(1-r()):1;Q[t*K+k]=v;s+=v;}for(k=0;k<K;k++)Q[t*K+k]/=s;projRow(Q,t*K,K);}
  var I1=S.I1,I0=S.I0;
  for(j=0;j<M;j++){fo=j*K;to=j*T;a1=0;a0=0;for(t=0;t<T;t++){g=GT[to+t];if(g!==3){a1+=c[t]*g;a0+=c[t]*(2-g);}}for(k=0;k<K;k++){a1+=R1[fo+k];a0+=R0[fo+k];}
    pb=(a1+0.5)/(a1+a0+1);
    for(k=0;k<K;k++){a1=R1[fo+k]+(I1?I1[fo+k]:0);n=a1+R0[fo+k]+(I0?I0[fo+k]:0);v=n>0?(a1+0.5)/(n+1):o.initF==="uniform"?LO+(HI-LO)*r():pb+2*sp*(r()-0.5)*Math.sqrt(pb*(1-pb));F[fo+k]=!(v>LO)?LO:v>HI?HI:v;}}
  return {Q:Q,F:F};
}
// yalniz sabit bireylerden P (projeksiyon icin): sayim orani. mask[j] = 1: SNP'de en az bir bilesenin referans verisi yok.
function refFreq(S){var K=S.K,M=S.M,F=new Float64Array(M*K),mask=new Uint8Array(M),j,k,n,v,miss=0;
  var R1=S.I1||S.R1,R0=S.I0||S.R0;
  for(j=0;j<M;j++){for(k=0;k<K;k++){n=R1[j*K+k]+R0[j*K+k];if(n>0){v=R1[j*K+k]/n;F[j*K+k]=v<LO?LO:v>HI?HI:v;}else{F[j*K+k]=0.5;mask[j]=1;}}if(mask[j])miss++;}
  return {F:F,missing:miss,mask:mask};}
// disaridan verilen P (hesaplayici): sonlu olmayan ya da (0,1) disindaki deger iceren SNP'ler maskelenir, gerisi [LO, HI] araligina kirpilir (kopya uzerinde).
function givenFreq(S,Fin){var K=S.K,M=S.M,F=new Float64Array(M*K),mask=new Uint8Array(M),j,k,v,miss=0;if(Fin.length!==M*K)throw new Error("P boyutu M x K degil");
  for(j=0;j<M;j++){for(k=0;k<K;k++){v=Fin[j*K+k];if(!(v>=0&&v<=1)){mask[j]=1;v=0.5;}F[j*K+k]=v<LO?LO:v>HI?HI:v;}if(mask[j])miss++;}
  return {F:F,missing:miss,mask:mask};}
// ---- uyum ----
// Durma (ortak kestirim): ardisik iki kabul edilen nokta arasinda log-olabilirlik artisi < tol (ADMIXTURE olcutu, varsayilan 1e-4)
// VE adim basindaki Q KKT kalintisi < tolKQ VE adimdaki P KKT kalintisi < tolKP. Projeksiyon: birey basina Newton adimi < tolQ.
function fit(S,Q,F,o){
  o=o||{};var w=o.w||null,tol=o.tol==null?D_TOL:o.tol,tkq=o.tolKQ==null?D_KQ:o.tolKQ,tkp=o.tolKP==null?D_KP:o.tolKP,maxIter=o.maxIter||5000,ws=o.ws||mkWork(S),T=S.T,K=S.K,hist=[],it=0,ll=-Infinity,llp=-Infinity,conv=false,t,x,y,z,cmp,nQ=T*K,nF=S.M*K,dll=Infinity;
  if(o.fixF){
    var act=new Uint8Array(T).fill(1),dl=new Float64Array(T),li=new Float64Array(T),na=T,tq=o.tolQ==null?1e-9:o.tolQ;
    while(na>0&&it<maxIter){it++;qStep(S,Q,F,w,ws,act,dl);na=0;for(t=0;t<T;t++){if(!act[t])continue;li[t]=ws.l0[t];if(S.nobs[t]===0||!(dl[t]>0)||!(ws.dq[t]>tq))act[t]=0;else na++;}}
    ll=0;cmp=0;for(t=0;t<T;t++){y=S.c[t]*li[t];z=ll+y;cmp+=Math.abs(ll)>=Math.abs(y)?(ll-z)+y:(y-z)+ll;ll=z;}ll+=cmp;
    var lc=new Float64Array(T);for(t=0;t<T;t++)lc[t]=S.c[t]*li[t];return {ll:ll,iter:it,conv:na===0,hist:hist,llInd:lc};
  }
  function step(){qStep(S,Q,F,w,ws,null,null);return fPass(S,Q,F,w,ws);}
  function info(){return {kq:ws.kq,kf:ws.kf,dll:dll};}
  function done(a,b){dll=Math.abs(a-b);return dll<tol&&ws.kq<tkq&&ws.kf<tkp;}
  if(o.accel===false){
    for(it=1;it<=maxIter;it++){ll=step();hist.push(ll);var dn=done(ll,llp);if(o.onIter)o.onIter(it,ll,info());if(dn){conv=true;break;}llp=ll;}
    return {ll:ll,iter:Math.min(it,maxIter),conv:conv,hist:hist,kq:ws.kq,kf:ws.kf,dll:dll};
  }
  var Q0=new Float64Array(nQ),Q1=new Float64Array(nQ),Q2=new Float64Array(nQ),F0=new Float64Array(nF),F1=new Float64Array(nF),F2=new Float64Array(nF),ll1,ll2,ll3,rr,vv,rq,vq,r,v,aQ,aF,ext=0,rej=0,joint=o.accelMode!=="split",smax=o.stepMax0||4,dn,sk,sf,sd;
  var delay=o.accelDelay||0;
  while(it<maxIter&&it<delay){ll=step();it++;hist.push(ll);dn=done(ll,llp);if(o.onIter)o.onIter(it,ll,info());if(dn){conv=true;return {ll:ll,iter:it,conv:conv,hist:hist,ext:0,rej:0,kq:ws.kq,kf:ws.kf,dll:dll};}llp=ll;}
  while(it<maxIter){
    Q0.set(Q);F0.set(F);
    ll1=step();it++;hist.push(ll1);dn=done(ll1,llp);if(o.onIter)o.onIter(it,ll1,info());if(dn){conv=true;ll=ll1;break;}
    Q1.set(Q);F1.set(F);
    ll2=step();it++;hist.push(ll2);ll=ll2;dn=done(ll2,ll1);if(o.onIter)o.onIter(it,ll2,info());if(dn){conv=true;break;}
    if(it>=maxIter)break;
    sk=ws.kq;sf=ws.kf;sd=dll;
    rq=0;vq=0;for(x=0;x<nQ;x++){r=Q1[x]-Q0[x];v=Q[x]-2*Q1[x]+Q0[x];rq+=r*r;vq+=v*v;}
    rr=0;vv=0;for(x=0;x<nF;x++){r=F1[x]-F0[x];v=F[x]-2*F1[x]+F0[x];rr+=r*r;vv+=v*v;}
    if(joint){aQ=vq+vv>0?-Math.sqrt((rq+rr)/(vq+vv)):-1;if(!(aQ<-1))aQ=-1;if(aQ<=-smax){aQ=-smax;smax*=4;}aF=aQ;}
    else{aQ=vq>0?-Math.sqrt(rq/vq):-1;aF=vv>0?-Math.sqrt(rr/vv):-1;if(!(aQ<-1))aQ=-1;if(!(aF<-1))aF=-1;if(aQ<-64)aQ=-64;if(aF<-64)aF=-64;}
    if(aQ===-1&&aF===-1){llp=ll2;continue;}
    Q2.set(Q);F2.set(F);
    for(x=0;x<nQ;x++){r=Q1[x]-Q0[x];v=Q2[x]-2*Q1[x]+Q0[x];Q[x]=Q0[x]-2*aQ*r+aQ*aQ*v;}
    for(x=0;x<nF;x++){r=F1[x]-F0[x];v=F2[x]-2*F1[x]+F0[x];F[x]=F0[x]-2*aF*r+aF*aF*v;}
    for(t=0;t<T;t++)projRow(Q,t*K,K);clipF(F);
    ll3=step();it++;ext++;
    if(ll3>=ll2){hist.push(ll3);ll=ll3;llp=ll3;dn=done(ll3,ll2);if(o.onIter)o.onIter(it,ll3,info());if(dn){conv=true;break;}}
    else{Q.set(Q2);F.set(F2);rej++;ll=ll2;llp=ll2;ws.kq=sk;ws.kf=sf;dll=sd;if(joint&&smax>4)smax/=4;}
  }
  return {ll:ll,iter:it,conv:conv,hist:hist,ext:ext,rej:rej,kq:ws.kq,kf:ws.kf,dll:dll};
}
// ---- KKT kalintilari (yerel en buyuk icin birinci derece kosullar) ----
// q: EM orani (olcekli gradyan); etkin bilesenlerde ortak carpandan sapma, alt sinirdakilerde yalniz carpani asan kisim. f: frekans biriminde tahmini Newton adimi; sinirlarda yalniz iceri donuk kisim.
function kkt(S,Q,F,o){
  o=o||{};var w=o.w||null,fixF=!!o.fixF,K=S.K,M=S.M,T=S.T,GT=S.GT,R1=S.R1,R0=S.R0,c=S.c,rat=new Float64Array(T*K),nw=new Float64Array(T),gk=new Float64Array(K),nk=new Float64Array(K),j,t,k,g,h,a,b,fo,to,qo,wj,ct,f,q,d,n,v,r,sa,mu,mq=0,mf=0,r1,r0;
  for(j=0;j<M;j++){wj=w?w[j]:1;if(wj===0)continue;fo=j*K;to=j*T;gk.fill(0);nk.fill(0);
    for(t=0;t<T;t++){g=GT[to+t];if(g===3)continue;qo=t*K;h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];a=g/h;b=(2-g)/(1-h);nw[t]+=wj;ct=c[t];
      for(k=0;k<K;k++){f=F[fo+k];q=Q[qo+k];rat[qo+k]+=wj*(f*a+(1-f)*b);gk[k]+=ct*(a-b)*q;nk[k]+=2*ct*q;}}
    if(!fixF)for(k=0;k<K;k++){f=F[fo+k];r1=R1[fo+k];r0=R0[fo+k];d=gk[k]+r1/f-r0/(1-f);n=nk[k]+r1+r0;if(!(n>0))continue;v=d*f*(1-f)/n;
      if(f<=LO*1.0001){if(v>mf)mf=v;}else if(f>=1-LO*1.0001){if(-v>mf)mf=-v;}else if(Math.abs(v)>mf)mf=Math.abs(v);}}
  for(t=0;t<T;t++){if(!(nw[t]>0)||(S.qfix&&S.qfix[t]))continue;qo=t*K;sa=0;mu=0;for(k=0;k<K;k++)if(Q[qo+k]>LO*1.0001){sa+=Q[qo+k];mu+=Q[qo+k]*rat[qo+k]/(2*nw[t]);}if(!(sa>0))continue;mu/=sa;
    for(k=0;k<K;k++){r=rat[qo+k]/(2*nw[t])-mu;if(Q[qo+k]>LO*1.0001){if(Math.abs(r)>mq)mq=Math.abs(r);}else if(r>mq)mq=r;}}
  return {q:mq,f:mf};
}
// ---- bootstrap agirliklari: SNP'lerin (ya da SNP bloklarinin) yerine koyarak orneklenmesi ----
function bootWeights(M,rand,o){
  o=o||{};var w=new Float64Array(M),j,b,nb,bs=o.block||0,id=o.blockOf||null,cnt;
  if(id){nb=o.nBlocks;cnt=new Float64Array(nb);for(b=0;b<nb;b++)cnt[Math.floor(rand()*nb)]++;for(j=0;j<M;j++)w[j]=cnt[id[j]];return w;}
  if(bs>1){nb=Math.ceil(M/bs);cnt=new Float64Array(nb);for(b=0;b<nb;b++)cnt[Math.floor(rand()*nb)]++;for(j=0;j<M;j++)w[j]=cnt[Math.floor(j/bs)];return w;}
  for(j=0;j<M;j++)w[Math.floor(rand()*M)]++;return w;
}
// ---- ust duzey: tek cagri ile uc kip ----
// kip "sup": sabit etiketler + serbest hedefler birlikte; "proj": P verilir (o.F) ya da sabit bireylerden sayilir, yalniz Q; "unsup": hepsi serbest, cok baslangic.
function run(S,o){
  o=o||{};var mode=o.mode||"sup",st,res,best=null,runs=[],s,seeds=o.seeds||[o.seed==null?1:o.seed],k,j,t,rf,w=o.w||null,w2,empty=[];
  for(t=0;t<S.T;t++)if(S.nobs[t]===0)empty.push(t);
  if(mode==="proj"){rf=o.F?givenFreq(S,o.F):refFreq(S);
    if(rf.missing>0){w2=new Float64Array(S.M);for(j=0;j<S.M;j++)w2[j]=rf.mask[j]?0:(w?w[j]:1);w=w2;}
    st=init(S,{seed:seeds[0]});res=fit(S,st.Q,rf.F,{fixF:true,w:w,maxIter:o.maxIter,tolQ:o.tolQ});
    return {Q:st.Q,F:rf.F,ll:res.ll,iter:res.iter,conv:res.conv,dropped:rf.missing,w:w,empty:empty,llInd:res.llInd};}
  for(s=0;s<seeds.length;s++){
    st=init(S,{seed:seeds[s],randomQ:mode==="unsup",spread:o.spread,initF:o.initF!==undefined?o.initF:mode==="unsup"?"uniform":null});
    if(mode==="unsup"||o.prime)for(k=0;k<(o.prime==null?5:o.prime);k++)em(S,st.Q,st.F,w,false);
    res=fit(S,st.Q,st.F,{w:w,tol:o.tol,tolKQ:o.tolKQ,tolKP:o.tolKP,maxIter:o.maxIter,accel:o.accel,accelMode:o.accelMode,stepMax0:o.stepMax0,accelDelay:o.accelDelay,onIter:o.onIter});
    runs.push({seed:seeds[s],ll:res.ll,iter:res.iter,conv:res.conv,ext:res.ext,rej:res.rej,kq:res.kq,kf:res.kf,dll:res.dll});
    if(!best||res.ll>best.ll)best={Q:st.Q,F:st.F,ll:res.ll,iter:res.iter,conv:res.conv,seed:seeds[s],hist:res.hist,kq:res.kq,kf:res.kf,dll:res.dll};}
  best.runs=runs;best.empty=empty;best.w=w;return best;
}
// ---- capraz dogrulama (Alexander & Lange 2011; ADMIXTURE --cv) ----
// Gozlenen (birey x SNP) genotip girdileri v kumeye bolunur; her kume sirayla eksik sayilir, model kalan veride yeniden kestirilir,
// gizlenen genotip mu = n*h ile ongorulur (n = birey ploidisi, h = sum_k q_k f_k) ve binom sapma artiklarinin karesi ortalanir:
// d = y ln(y/mu) + (n-y) ln((n-y)/(n-mu)), 0 ln 0 = 0. Bu, ADMIXTURE 1.3.0'in yazdigi "CV error" olcegidir (olculdu: k2 K = 2, 3);
// binom sapma artiginin karesinin (2 d) yarisi. K secimi iki olcekte aynidir. Kume atamasi (tohum, SNP, birey) uclusunun karmasi ile belirlenir (bellek gerektirmez).
// Her kumede uyum tam veri cozumunden baslar (etiket degisimi olmaz) ve olagan durma kuralina kadar surer.
function foldOf(seed,j,t,v){var h=Math.imul(j+1,0x9E3779B1)^Math.imul(t+1,0x85EBCA77)^Math.imul(seed+1,0xC2B2AE3D);h=Math.imul(h^(h>>>16),0x85EBCA6B);h=Math.imul(h^(h>>>13),0xC2B2AE35);h^=h>>>16;return (h>>>0)%v;}
function cv(S,base,o){
  o=o||{};var v=o.folds||5,seed=o.seed==null?1:o.seed,M=S.M,T=S.T,K=S.K,GT=S.GT,GTf=new Uint8Array(GT.length),ws=mkWork(S),w=base.w||null,f,j,t,g,to,fo,qo,h,k,Q,F,S2,res,nobs,ct,y,nn,mu,d,fe,fc,fn,z,tot=0,cmp=0,n=0,folds=[];
  if(!(v>=2))throw new Error("kume sayisi >= 2 olmali");
  for(f=0;f<v;f++){nobs=new Float64Array(T);
    for(j=0;j<M;j++){to=j*T;for(t=0;t<T;t++){g=GT[to+t];if(g!==3&&(!w||w[j]!==0)&&foldOf(seed,j,t,v)===f)g=3;GTf[to+t]=g;if(g!==3)nobs[t]++;}}
    S2=Object.assign({},S,{GT:GTf,nobs:nobs});Q=Float64Array.from(base.Q);F=Float64Array.from(base.F);
    res=fit(S2,Q,F,{w:w,tol:o.tol,tolKQ:o.tolKQ,tolKP:o.tolKP,maxIter:o.maxIter,ws:ws});
    fe=0;fc=0;fn=0;
    for(j=0;j<M;j++){to=j*T;fo=j*K;for(t=0;t<T;t++){g=GT[to+t];if(g===3||GTf[to+t]!==3)continue;qo=t*K;h=0;for(k=0;k<K;k++)h+=Q[qo+k]*F[fo+k];
      ct=S.c[t];nn=2*ct;y=g*ct;mu=nn*h;d=(y>0?y*Math.log(y/mu):0)+(nn-y>0?(nn-y)*Math.log((nn-y)/(nn-mu)):0);
      z=fe+d;fc+=Math.abs(fe)>=Math.abs(d)?(fe-z)+d:(d-z)+fe;fe=z;fn++;}}
    fe+=fc;folds.push({error:fn>0?fe/fn:NaN,n:fn,conv:res.conv,iter:res.iter,ll:res.ll});
    z=tot+fe;cmp+=Math.abs(tot)>=Math.abs(fe)?(tot-z)+fe:(fe-z)+tot;tot=z;n+=fn;if(o.onFold)o.onFold(f+1,v);}
  return {error:(tot+cmp)/n,n:n,folds:folds,v:v,seed:seed};
}
// ---- bilesenler arasi FST: Hudson kestiricisi, oranlarin ortalamasi yerine ortalamalarin orani (Bhatia ve ark. 2013, Genome Res 23:1514) ----
// F_ab = sum_j (f_aj - f_bj)^2 / sum_j [f_aj (1 - f_bj) + f_bj (1 - f_aj)]; agirligi 0 olan SNP'ler disarida. Orneklem duzeltmesi yok (frekanslar kestirilen model parametresidir).
function fst(F,M,K,w){var X=new Float64Array(K*K),D=new Float64Array(K*K),out=new Float64Array(K*K),j,a,b,fa,fb,wj;
  for(j=0;j<M;j++){wj=w?w[j]:1;if(!(wj>0))continue;for(a=0;a<K;a++){fa=F[j*K+a];for(b=0;b<a;b++){fb=F[j*K+b];X[a*K+b]+=wj*(fa-fb)*(fa-fb);D[a*K+b]+=wj*(fa*(1-fb)+fb*(1-fa));}}}
  for(a=0;a<K;a++)for(b=0;b<a;b++){out[a*K+b]=out[b*K+a]=D[a*K+b]>0?X[a*K+b]/D[a*K+b]:0;}
  return out;}
// ---- belirsizlik ----
// boot(): SNP bootstrap'i. SNP'ler (o.blockOf / o.block verilirse bloklar) yerine koyarak orneklenir; her kopyada uyum en buyuk olabilirlik
// cozumunden baslar. Donus: ortalama, standart sapma, %2,5 ve %97,5 yuzdelikleri (T x K).
// 0.2.1: yakinsamayan kopyalar (ve silmeli jackknife'ta yakinsamayan gruplar) ozete katilmaz; gecerli sayi "valid" alaninda doner. Gecerli kopya 2'den azsa
// standart hata ve yuzdelikler tanimsizdir (NaN); hic gecerli kopya yoksa ortalama da NaN. Butun kopyalar yakinsadiginda sonuc 0.2.0 ile birebir aynidir.
// Jackknife'ta g gecerli grup varsa SE = sqrt((G - 1) / g * sum_gecerli (theta_i - theta_bar)^2): eksik terimler gecerli terimlerin ortalamasiyla doldurulmus sayilir.
// refJack(): referans bireyleri uzerinden jackknife (her referans ya da referans grubu sirayla cikarilir; R1/R0 yeniden sayilir, projeksiyonda P yeniden kurulur).
// Referanslarin yerine koyarak orneklenmesi (bootstrap) yinelenen bireyler yuzunden referans orneginde sifir sayimli aleller uretir ve Q'yu
// sistematik olarak kaydirir (k1'de olculdu: 0,98 -> 0,76); bu nedenle referans belirsizligi icin silmeli jackknife kullanilir.
// SE = sqrt((g - 1) / g * sum (theta_i - theta_bar)^2). Referans sayisi o.maxGroups'u (varsayilan 100) asarsa referanslar bilesen icinde karistirilip
// gruplara sirayla dagitilir (silmeli grup jackknife'i). Her bilesende en az 2 referans gerekir.
function refCounts(S,mult){var K=S.K,M=S.M,N=S.N,G=S.G,nR=S.refIdx.length,R1=new Float64Array(M*K),R0=new Float64Array(M*K),j,r,g,cc,p,go,fo;
  for(j=0;j<M;j++){go=j*N;fo=j*K;for(r=0;r<nR;r++){cc=S.refC[r]*mult[r];if(cc===0)continue;g=G[go+S.refIdx[r]];if(g>2)continue;p=S.refPop[r];R1[fo+p]+=cc*g;R0[fo+p]+=cc*(2-g);}}
  return {R1:R1,R0:R0};}
function boot(S,res,o){
  o=o||{};var B=o.B||100,r=rng(o.seed==null?1:o.seed),T=S.T,K=S.K,n=T*K,ws=mkWork(S),fixF=(o.mode||"sup")==="proj",b,x,j,w,Q,F,f,bad=0,v,all=new Float64Array(B*n),okb=new Uint8Array(B),nv=0,c;
  // o.resume (v0.2.2, K34 E4) = {n0, all (n0*n), ok (n0)}: ilk n0 kopya kayittan alinir; tohum dizisi ayni ilerletildigi icin sonuc kesintisiz kosuyla aynidir. onRep(b, B, Q, yakinsadi)
  var rs=o.resume||null,n0=rs?Math.min(rs.n0|0,B):0;
  for(b=0;b<B;b++){w=bootWeights(S.M,r,o);
    if(b<n0){for(x=0;x<n;x++)all[b*n+x]=rs.all[b*n+x];if(rs.ok[b]){okb[b]=1;nv++}else bad++;if(o.onRep)o.onRep(b+1,B,null,!!rs.ok[b]);continue}
    if(res.w)for(j=0;j<S.M;j++)w[j]*=res.w[j];
    Q=Float64Array.from(res.Q);F=fixF?res.F:Float64Array.from(res.F);
    f=fit(S,Q,F,{fixF:fixF,w:w,tol:o.tol,tolKQ:o.tolKQ,tolKP:o.tolKP,maxIter:o.maxIter,ws:ws});if(f.conv){okb[b]=1;nv++}else bad++;
    all.set(Q,b*n);if(o.onRep)o.onRep(b+1,B,Q,f.conv);}
  var mean=new Float64Array(n),se=new Float64Array(n),lo=new Float64Array(n),hi=new Float64Array(n),col=new Float64Array(nv);
  for(x=0;x<n;x++){var sm=0,sq=0;c=0;for(b=0;b<B;b++){if(!okb[b])continue;v=all[b*n+x];col[c++]=v;sm+=v;}
    if(nv===0){mean[x]=NaN;se[x]=NaN;lo[x]=NaN;hi[x]=NaN;continue;}
    mean[x]=sm/nv;for(b=0;b<nv;b++){v=col[b]-mean[x];sq+=v*v;}
    if(nv>1){se[x]=Math.sqrt(sq/(nv-1));col.sort();lo[x]=quant(col,0.025);hi[x]=quant(col,0.975);}else{se[x]=NaN;lo[x]=NaN;hi[x]=NaN;}}
  return {mean:mean,se:se,lo:lo,hi:hi,B:B,valid:nv,type:"snp",block:!!(o.blockOf||o.block>1),notConverged:bad};
}
function refJack(S,res,o){
  o=o||{};if(S.refQ==="floor")throw new Error("referans jackknife'i yalniz pure kipte");if(!S.refIdx||S.refIdx.length===0)throw new Error("referans jackknife'i icin referans birey yok");
  var nR=S.refIdx.length,K=S.K,T=S.T,n=T*K,fixF=(o.mode||"sup")==="proj",maxG=o.maxGroups||100,grp=new Int32Array(nR),G,r,k,i,g,by=[],cnt=new Int32Array(K),rand=rng(o.seed==null?1:o.seed),ws=mkWork(S),mult=new Float64Array(nR),all,Q,F,f,bad=0,w,j,rf,x,v;
  for(r=0;r<nR;r++){k=S.refPop[r];cnt[k]++;(by[k]||(by[k]=[])).push(r);}
  for(k=0;k<K;k++)if(cnt[k]<2)throw new Error("referans jackknife'i icin her bilesende en az 2 referans gerekir (bilesen "+(k+1)+": "+cnt[k]+")");
  if(nR<=maxG){G=nR;for(r=0;r<nR;r++)grp[r]=r;}
  else{G=maxG;var pos=0;for(k=0;k<K;k++){var L=by[k].slice();for(i=L.length-1;i>0;i--){j=Math.floor(rand()*(i+1));x=L[i];L[i]=L[j];L[j]=x;}for(i=0;i<L.length;i++){grp[L[i]]=pos%G;pos++;}}}
  all=new Float64Array(G*n);var okg=new Uint8Array(G),gv=0;
  for(g=0;g<G;g++){for(r=0;r<nR;r++)mult[r]=grp[r]===g?0:1;var rc=refCounts(S,mult),S2=Object.assign({},S,{R1:rc.R1,R0:rc.R0});
    Q=Float64Array.from(res.Q);w=res.w?Float64Array.from(res.w):null;
    if(fixF){rf=refFreq(S2);F=rf.F;if(rf.missing>0){if(!w)w=new Float64Array(S.M).fill(1);for(j=0;j<S.M;j++)if(rf.mask[j])w[j]=0;}}else F=Float64Array.from(res.F);
    f=fit(S2,Q,F,{fixF:fixF,w:w,tol:o.tol,tolKQ:o.tolKQ,tolKP:o.tolKP,maxIter:o.maxIter,ws:ws});if(f.conv){okg[g]=1;gv++}else bad++;all.set(Q,g*n);if(o.onRep)o.onRep(g+1,G);}
  var mean=new Float64Array(n),se=new Float64Array(n);
  for(x=0;x<n;x++){var sm=0,sq=0;for(g=0;g<G;g++)if(okg[g])sm+=all[g*n+x];if(gv===0){mean[x]=NaN;se[x]=NaN;continue;}mean[x]=sm/gv;for(g=0;g<G;g++)if(okg[g]){v=all[g*n+x]-mean[x];sq+=v*v;}se[x]=gv>1?Math.sqrt((G-1)/gv*sq):NaN;}
  var out={mean:mean,se:se,G:G,valid:gv,groups:nR>G,nRef:nR,type:"refjack",notConverged:bad};
  // o.keep (v0.2.2, K34 E1): dq[g*n + x] = cikarma g'deki Q - tam cozumun Q'su (yakinsamayan cikarmada NaN); grp[r] = S.refIdx[r] referansinin cikarma grubu
  if(o.keep){var dq=new Float32Array(G*n);for(g=0;g<G;g++)for(x=0;x<n;x++)dq[g*n+x]=okg[g]?all[g*n+x]-res.Q[x]:NaN;out.dq=dq;out.grp=Int32Array.from(grp)}
  return out;
}
// R type 7 yuzdeligi (dogrusal ara deger)
function quant(a,p){var n=a.length,h=(n-1)*p,l=Math.floor(h);return l+1<n?a[l]+(h-l)*(a[l+1]-a[l]):a[l];}
var API={refCounts:refCounts,refJack:refJack,quant:quant,cv:cv,fst:fst,_foldOf:foldOf,detectPloidy:detectPloidy,D_TOL:D_TOL,D_KQ:D_KQ,D_KP:D_KP,D_HET:D_HET,boot:boot,_mkQP:mkQP,_qPass:qPass,_llPass:llPass,_fPass:fPass,_qStep:qStep,VER:VER,LO:LO,HI:HI,rng:rng,prepare:prepare,init:init,refFreq:refFreq,givenFreq:givenFreq,fit:fit,run:run,em:em,loglik:loglik,kkt:kkt,bootWeights:bootWeights,mkWork:mkWork,projRow:projRow};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.ADMX=API;
})(typeof self!=="undefined"?self:this);
