# admixtools 2.0.10 hakemi: senaryolar.json -> sonuc json (17 basamak)
suppressMessages({library(admixtools);library(jsonlite);library(dplyr)});a<-commandArgs(TRUE);S<-fromJSON(a[1],simplifyVector=FALSE);u<-function(x)unlist(x,use.names=FALSE)
`%||%`<-function(a,b)if(is.null(a))b else a;qa<-function(r)list(rcond=r$f4_var_rcond,w=r$weights$weight,se=r$weights$se,rank=as.data.frame(r$rankdrop),pop=as.data.frame(r$popdrop))
tut<-function(e)tryCatch(suppressWarnings(suppressMessages(e)),error=function(e)list(err=conditionMessage(e)))
O<-list();for(s in S){t0<-Sys.time();P<-paste0(a[2],"/",s$prefix);pp<-u(s$pops);mm<-s$maxmiss%||%0;bl<-s$blgsize%||%0.05;adj<-s$adj%||%TRUE;res<-tut({
  if(s$cmd=="qpadm"&&!isTRUE(s$allsnps)){d<-tempfile();sink("/dev/null");extract_f2(P,d,pops=pp,maxmiss=mm,blgsize=bl,adjust_pseudohaploid=adj,auto_only=TRUE,overwrite=TRUE,verbose=FALSE);f2<-f2_from_precomp(d,pops=pp,afprod=TRUE,verbose=FALSE);sink();lapply(s$models,function(m)tut(qa(qpadm(f2,left=u(m$l),right=u(m$r),target=m$t,verbose=FALSE))))}
  else if(s$cmd=="qpadm")lapply(s$models,function(m)tut(qa(qpadm(P,left=u(m$l),right=u(m$r),target=m$t,allsnps=TRUE,verbose=FALSE))))
  else{x<-switch(s$stat,f3={d<-tempfile();extract_f2(P,d,pops=pp,maxmiss=mm,blgsize=bl,adjust_pseudohaploid=adj,auto_only=TRUE,overwrite=TRUE,verbose=FALSE);f2<-f2_from_precomp(d,pops=pp,afprod=FALSE,apply_corr=TRUE,verbose=FALSE);qp3pop(f2,u(s$p1),u(s$p2),u(s$p3))},
    f3admix=qp3pop(P,u(s$p1),u(s$p2),u(s$p3),outgroupmode=FALSE),
    f4={d<-tempfile();extract_f2(P,d,pops=pp,maxmiss=mm,blgsize=bl,adjust_pseudohaploid=adj,auto_only=TRUE,overwrite=TRUE,verbose=FALSE);f2<-f2_from_precomp(d,pops=pp,afprod=TRUE,apply_corr=TRUE,verbose=FALSE);qpdstat(f2,u(s$p1),u(s$p2),u(s$p3),u(s$p4))},
    f4geno=qpdstat(P,u(s$p1),u(s$p2),u(s$p3),u(s$p4),f4mode=TRUE,verbose=FALSE),d=qpdstat(P,u(s$p1),u(s$p2),u(s$p3),u(s$p4),f4mode=FALSE,verbose=FALSE),
    fst=fst(P,pop1=u(s$p1),pop2=u(s$p2),adjust_pseudohaploid=adj,auto_only=TRUE,maxmiss=mm,blgsize=bl));as.data.frame(x)}});while(sink.number()>0)sink();O[[s$ad]]<-list(r=res,t=as.numeric(difftime(Sys.time(),t0,units="secs")))}
write_json(O,a[3],digits=I(17),auto_unbox=TRUE,na="string",dataframe="columns")
