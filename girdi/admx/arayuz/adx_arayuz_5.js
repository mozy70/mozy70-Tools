// ---------------------------------------------------------------- Sonuclar: on isleme
// Denetimsiz kosularda ardisik K'larin bilesenleri Q sutunlarinin korelasyonuna gore acgozlu eslenir (renk ve sira tutarliligi); permutasyon disa aktarimda P'ye de uygulanir.
function corr(Q1,K1,Q2,K2,T,a,b){var i,x,y,sx=0,sy=0,sxx=0,syy=0,sxy=0;for(i=0;i<T;i++){x=Q1[i*K1+a];y=Q2[i*K2+b];sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y}var vx=T*sxx-sx*sx,vy=T*syy-sy*sy;return vx>0&&vy>0?(T*sxy-sx*sy)/Math.sqrt(vx*vy):0}
function permute(x,K,perm){var T=x.length/K,o=new Float64Array(x.length),i,k;for(i=0;i<T;i++)for(k=0;k<K;k++)o[i*K+k]=x[i*K+perm[k]];return o}
function permMat(m,K,perm){var o=new Float64Array(K*K),a,b;for(a=0;a<K;a++)for(b=0;b<K;b++)o[a*K+b]=m[perm[a]*K+perm[b]];return o}
function prepRun(run){var r=run.r,pre=run.pre,L=S.lab,items=r.byK.slice().sort(function(a,b){return a.K-b.K}),prev=null,i,j,k;
  items.forEach(function(x){var K=x.K,perm=[],T=x.Q.length/K,used={},cand=[],a,b;x.T=T;
    if(prev&&run.mode==="unsup"){for(a=0;a<prev.K;a++)for(b=0;b<K;b++)cand.push([corr(prev.Q,prev.K,x.Q,K,T,a,b),a,b]);cand.sort(function(p,q){return q[0]-p[0]});var at={},ub={};cand.forEach(function(c){if(at[c[1]]!=null||ub[c[2]])return;at[c[1]]=c[2];ub[c[2]]=1});
      for(a=0;a<prev.K;a++)if(at[a]!=null)perm.push(at[a]);for(b=0;b<K;b++)if(!ub[b])perm.push(b)}
    else for(k=0;k<K;k++)perm.push(k);
    x.perm=perm;x.Q=permute(x.Q,K,perm);x.fst=permMat(x.fst,K,perm);if(x.fstRaw)x.fstRaw=permMat(x.fstRaw,K,perm);if(x.boot){["mean","se","lo","hi"].forEach(function(f){x.boot[f]=permute(x.boot[f],K,perm)})}if(x.jack){["mean","se"].forEach(function(f){x.jack[f]=permute(x.jack[f],K,perm)})}
    x.names=run.mode==="unsup"?perm.map(function(_,k){return"C"+(k+1)}):run.names.slice();
    if(x.runs){var best=-Infinity;x.runs.forEach(function(q){if(q.ll>best)best=q.ll});x.near=x.runs.filter(function(q){return q.ll>=best-0.1}).length}
    // satirlar
    x.rows=[];for(i=0;i<T;i++){var si=x.free[i],li=pre.cols[si],role=pre.roles[si];x.rows.push({t:i,si:si,id:L.id[li],pop:L.pop[li],ref:role>=0,role:role,snps:pre.nobs[si],pl:pre.ploidy[si]})}
    prev=x});
  run.inds=[];for(i=0;i<pre.N;i++)run.inds.push({id:L.id[pre.cols[i]],pop:L.pop[pre.cols[i]]});
  run.byK=items;if(run.mode==="unsup"){var bk=null;items.forEach(function(x){if(x.cv&&(!bk||x.cv.error<bk.cv.error))bk=x});run.cvBest=bk?bk.K:null}}
function curItem(){var run=S.run,i;if(!run)return null;for(i=0;i<run.byK.length;i++)if(run.byK[i].K===S.rk)return run.byK[i];return run.byK[0]}
// standart hata (K34 D1): istenen yontemin degeri tanimsizsa (gecerli kopya 2'den az) sifir yazilmaz; iki yontem istenip biri tanimsizsa oteki kendi isaretiyle (B / J) gosterilir.
// Donus: null (hicbiri istenmedi) ya da {v: deger ya da NaN, s: "" | "B" | "J"}
function seOf(x,t,k){var K=x.K,i=t*K+k,a=x.boot?+x.boot.se[i]:NaN,b=x.jack?+x.jack.se[i]:NaN,av=a===a,bv=b===b;if(!x.boot&&!x.jack)return null;if(x.boot&&x.jack){if(av&&bv)return{v:Math.sqrt(a*a+b*b),s:""};if(av)return{v:a,s:"B"};if(bv)return{v:b,s:"J"};return{v:NaN,s:""}}return{v:av?a:(bv?b:NaN),s:""}}
function shownRows(x){var rows=x.rows.filter(function(r){return S.rv.refs||!r.ref||S.run.mode==="unsup"});return rows}
// gorunum sirasi: etiket (ilk gorulus sirasi korunur; alfabetik secenek), etiket icinde baskin bilesen ve onun payi
function orderRows(x,rows){var K=x.K,Q=x.Q,grp={},order=[],out=[];rows.forEach(function(r){if(!grp[r.pop]){grp[r.pop]=[];order.push(r.pop)}grp[r.pop].push(r)});
  if(S.rv.sort==="alpha")order.sort();
  else{var gm={};order.forEach(function(g){var m=new Float64Array(K);grp[g].forEach(function(r){for(var k=0;k<K;k++)m[k]+=Q[r.t*K+k]/grp[g].length});var bk=0;for(var k=1;k<K;k++)if(m[k]>m[bk])bk=k;gm[g]=[bk,m[bk]]});order.sort(function(a,b){return gm[a][0]-gm[b][0]||gm[b][1]-gm[a][1]})}
  order.forEach(function(g){var L=grp[g].slice();L.sort(function(a,b){var ka=0,kb=0,k;for(k=1;k<K;k++){if(Q[a.t*K+k]>Q[a.t*K+ka])ka=k;if(Q[b.t*K+k]>Q[b.t*K+kb])kb=k}return ka-kb||Q[b.t*K+kb]-Q[a.t*K+ka]});out.push.apply(out,L)});
  return{rows:out,groups:order.map(function(g){return{g:g,n:grp[g].length}})}}
// ---------------------------------------------------------------- Sonuclar: cizim
function renderResults(){var h=clr($("adx-results")),run=S.run,x,st,head,K;if(S.runs.length)h.appendChild(runsCard());var mcc=cmpModelCard();if(mcc)h.appendChild(mcc);
  if(!run){h.appendChild(card(null,el("div","adx-muted",t("r_none"))));return}
  x=curItem();K=x.K;
  head=el("div","adx-card");var hb=el("div","adx-card-b");head.appendChild(hb);h.appendChild(head);
  var rc=el("div","adx-hint",t("runs_cur",fi(run.id),whenTxt(run.when),run.set.prefix));rc.id="adx-run-cur";hb.appendChild(rc);hb.appendChild(el("div","adx-big",t("mode_"+run.mode)+(run.mode==="sup"?" · "+(x.each?t("r_each"):t("r_joint")):"")+(run.mode==="proj"?" · "+(run.pSrc==="calc"?t("p_src_calc"):t("p_src_ref")):"")+" · K = "+K));
  st=el("div","adx-stats");add(st,stat("adx-b-blue",t("r_inds"),fi(shownRows(x).length),run.mode==="unsup"||run.pSrc==="calc"&&run.mode==="proj"?null:t("r_refs",fi(run.pre.roles.filter(function(z){return z>=0}).length))),stat("adx-b-green",t("r_snps"),fi(x.usedSnps),t("pre_of",fi(run.pre.counts.auto))),stat("adx-b-amber",t("r_ll"),x.each?"–":fn(x.ll,3),x.each?t("r_ll_each"):null),stat(x.conv?"adx-b-green":"adx-b-red",t("r_conv"),x.conv?t("yes"):t("no"),t("r_iter",fi(x.iter))));hb.appendChild(st);
  if(!x.conv){hb.appendChild(box("err",t("r_notconv")));if(run.mode==="unsup"&&x.runs&&x.runs.length>1)hb.appendChild(box("warn",x.bestConv?t("r_notconv_best",fi(x.bestConv.seed),fn(x.bestConv.ll,3),fn(x.ll-x.bestConv.ll,3)):t("r_notconv_none")))}
  if(run.mode==="sup"&&!x.each){hb.appendChild(box("warn",t("p_joint_warn")));var ir=infoRatio(run.pre);if(ir!=null&&ir>1)hb.appendChild(box("warn",t("pre_info_warn",fn(ir,1))))}
  if(run.mode==="proj")hb.appendChild(box("warn",t("proj_bias_warn")));if(x.empty&&x.empty.length)hb.appendChild(box("warn",t("r_empty",fi(x.empty.length))));
  if(run.byK.length>1){var sw=el("div","adx-hflex");sw.style.marginTop="10px";sw.appendChild(el("span","adx-lbl",t("r_pick_k")));sw.appendChild(seg(run.byK.map(function(z){return[z.K,"K="+z.K+(run.cvBest===z.K?" ★":"")]}),S.rk,function(k){S.rk=k;renderResults()}));hb.appendChild(sw)}
  hb.appendChild(kv([[t("r_kkt"),"Q "+fe(x.kq)+(run.mode==="proj"?"":" · P "+fe(x.kf))],x.runs&&x.runs.length>1?[t("r_seeds"),t("r_seeds_v",fi(x.near),fi(x.runs.length))]:null,x.cv?[t("r_cv"),x.cv.error.toFixed(5)+" ("+t("r_cv_folds",x.cv.v)+")"]:null,x.boot?[t(run.mode==="proj"?"r_boot_cond":"r_boot"),t("r_boot_v",fi(x.boot.B),x.boot.block?t("r_boot_block",fi(run.pre.blocks.n),run.pre.blocks.basis):t("r_boot_snp"),fi(x.boot.notConverged))]:null,x.jack?[t("r_jack"),t("r_jack_v",fi(x.jack.G),x.jack.groups?t("r_jack_grp"):t("r_jack_one"),fi(x.jack.notConverged))]:null,x.calc?[t("calc_matched"),fi(x.calc.matched)+" / "+fi(run.pre.M)]:null,[t("r_time"),fn(x.secs,1)+" s"]]));
  resExtra(x,hb);
  // bilesen adlari
  var nm=el("div","adx-chips");x.names.forEach(function(n,k){var s=el("span","adx-chip"),sw2=el("span","adx-sw"),i=el("input","adx-input");sw2.style.background=PAL[k%PAL.length];i.value=n;i.style.width="9em";i.style.minHeight="24px";i.style.padding="1px 6px";i.addEventListener("change",function(){x.names[k]=i.value.trim()||("C"+(k+1));renderResults()});add(s,sw2,i);nm.appendChild(s)});
  hb.appendChild(el("div","adx-lbl",t("r_names")));hb.appendChild(nm);
  // grafik
  var pc=card(t("r_plot")),ctl=el("div","adx-hflex");ctl.appendChild(seg([["dominant",t("r_sort_dom")],["alpha",t("r_sort_alpha")]],S.rv.sort==="alpha"?"alpha":"dominant",function(v){S.rv.sort=v;renderResults()}));
  if(run.mode!=="unsup"&&x.rows.some(function(r){return r.ref})){var l=el("label","adx-check"),cb=el("input");cb.type="checkbox";cb.checked=S.rv.refs;cb.addEventListener("change",function(){S.rv.refs=cb.checked;renderResults()});add(l,cb,el("span",null,t("r_show_refs")));ctl.appendChild(l)}
  ctl.appendChild(rvCheck(t("r_show_ids"),"ids"));var pb=btn(t("r_png"),"adx-small adx-plain",function(){exportPng(x,"down")},"down");pb.id="adx-png-down";ctl.appendChild(pb);var pb2=btn(t("r_png_copy"),"adx-small adx-plain",function(){exportPng(x,"copy")});pb2.id="adx-png-copy";ctl.appendChild(pb2);ctl.appendChild(rvCheck(t("r_png_prof"),"pngProf",true));var tst=tabState(x),tck=rvCheck(t("r_png_tab"),"pngTab",true);tck.id="adx-png-tab";if(!tst.ok)tck.querySelector("input").disabled=true;ctl.appendChild(tck);if(!tst.ok)ctl.appendChild(el("span","adx-hint adx-png-why",t(run.mode==="unsup"?"r_png_tab_many_u":"r_png_tab_many",fi(tst.n),fi(TAB_MAX))));pc.body.appendChild(ctl);var ps=el("div","adx-plotscroll"),pd=el("div","adx-plot");pd.id="adx-plot-q";ps.appendChild(pd);pc.body.appendChild(ps);if(S.rv.ids!==false&&shownRows(x).length>IDS_MAX)pc.body.appendChild(el("p","adx-hint",t("r_ids_many",fi(IDS_MAX))));h.appendChild(pc);var pcx=pairCard(x);if(pcx)h.appendChild(pcx);
  setTimeout(function(){drawBar(pd,x)},0);
  // tablolar
  h.appendChild(indCard(x));h.appendChild(grpCard(x));h.appendChild(fstCard(x));
  if(run.mode==="unsup"&&run.byK.some(function(z){return z.cv}))h.appendChild(cvCard(run));
  if(x.runs&&x.runs.length>1)h.appendChild(seedCard(x));if(x.starts&&x.nStarts>1)h.appendChild(startsCard(x));
  var cvc=run.mode!=="unsup"?covCard(x):null;if(cvc)h.appendChild(cvc);var rsc=sensCard(x);if(rsc)h.appendChild(rsc);
  h.appendChild(exportCard(x))}
function indCard(x){var seP=false,seU=false,c=card(t("r_ind_title")),K=x.K,cols=[{key:"id",title:t("col_id")},{key:"pop",title:t("col_label")},{key:"snps",title:t("col_snps"),num:true},{key:"plx",title:t("col_ploidy")}],rows,k,hasSE=!!(x.boot||x.jack);
  for(k=0;k<K;k++)(function(k){cols.push({key:"q"+k,title:x.names[k],num:true,fmt:function(v,r){if(v!==v)return"–";var s=fn(v*100,1),e=r["s"+k];if(hasSE&&e){s+=" ± "+(e.v===e.v?fn(e.v*100,1):"–");if(e.s)s+=" ("+e.s+")"}return s}})})(k);
  var pjU=S.run.mode==="proj"&&!!x.usedT;if(pjU)cols.splice(3,0,{key:"snpu",title:t("col_snps_used"),num:true,tip:t("col_snps_used_tip")});
  if(x.llInd)cols.push({key:"lli",title:t("col_lli"),num:true,fmt:function(v){return fn(v,1)}});
  rows=shownRows(x).map(function(r){var o={id:r.id,pop:r.pop,snps:r.snps,plx:r.pl===1?t("pl_hap"):t("pl_dip")};for(var k=0;k<K;k++){var e=seOf(x,r.t,k);o["q"+k]=x.Q[r.t*K+k];o["s"+k]=e;if(e&&x.Q[r.t*K+k]===x.Q[r.t*K+k]){if(e.s)seP=true;if(e.v!==e.v)seU=true}}if(pjU)o.snpu=x.usedT[r.t];if(x.llInd)o.lli=x.llInd[r.t];return o});
  var w=el("div");c.body.appendChild(w);tableView(w,"rind"+x.K,cols,rows,{pageSize:15});
  if(hasSE)c.body.appendChild(el("p","adx-hint",S.run.mode==="proj"&&x.boot?t(x.jack?"r_se_both_cond":"r_se_cond"):(x.boot&&x.jack?t("r_se_both"):(x.boot?t("r_se_boot"):t("r_se_jack")))));if(seP)c.body.appendChild(el("p","adx-hint",t("r_se_part")));if(seU)c.body.appendChild(el("p","adx-hint",t("r_se_undef")));return c}
function grpStats(x){var K=x.K,g={},order=[];shownRows(x).forEach(function(r){if(x.Q[r.t*K]!==x.Q[r.t*K])return;if(!g[r.pop]){g[r.pop]={n:0,s:new Float64Array(K),q:new Float64Array(K)};order.push(r.pop)}var G=g[r.pop];G.n++;for(var k=0;k<K;k++){var v=x.Q[r.t*K+k];G.s[k]+=v;G.q[k]+=v*v}});
  return order.map(function(p){var G=g[p],o={pop:p,n:G.n,m:[],sd:[]};for(var k=0;k<K;k++){var m=G.s[k]/G.n;o.m.push(m);o.sd.push(G.n>1?Math.sqrt(Math.max(0,(G.q[k]-G.n*m*m)/(G.n-1))):NaN)}return o})}
function grpCard(x){var c=card(t("r_grp_title")),K=x.K,cols=[{key:"pop",title:t("col_label")},{key:"n",title:t("col_n"),num:true}],k;for(k=0;k<K;k++)(function(k){cols.push({key:"m"+k,title:x.names[k],num:true,fmt:function(v,r){return fn(v*100,1)+(r["d"+k]===r["d"+k]?" ("+fn(r["d"+k]*100,1)+")":"")}})})(k);
  var rows=grpStats(x).map(function(g){var o={pop:g.pop,n:g.n};for(var k=0;k<K;k++){o["m"+k]=g.m[k];o["d"+k]=g.sd[k]}return o});var w=el("div");c.body.appendChild(w);tableView(w,"rgrp"+x.K,cols,rows,{pageSize:15});c.body.appendChild(el("p","adx-hint",t("r_grp_hint")+(x.empty&&x.empty.length?" "+t("r_grp_skip"):"")));return c}
function fstCard(x){var c=card(t(S.run.mode==="sup"||(S.run.mode==="proj"&&S.run.pSrc!=="calc")?"r_fst_title_ref":"r_fst_title")),K=x.K,tb=el("table","adx-tbl adx-matrix"),tr=el("tr"),a,b;tr.appendChild(el("th",null,""));for(b=0;b<K;b++)tr.appendChild(el("th",null,x.names[b]));tb.appendChild(tr);
  for(a=0;a<K;a++){tr=el("tr");tr.appendChild(el("th",null,x.names[a]));for(b=0;b<K;b++)tr.appendChild(el("td",null,a===b?"–":x.fst[a*K+b].toFixed(3)));tb.appendChild(tr)}
  var w=el("div","adx-tblwrap");w.appendChild(tb);c.body.appendChild(w);c.body.appendChild(el("p","adx-hint",x.fstKind==="hudson"?t("r_fst_hint_h"):t("r_fst_hint")+(x.each?" "+t("r_fst_ref"):"")));return c}
function cvCard(run){var c=card(t("r_cv_title")),rows=run.byK.filter(function(z){return z.cv}).map(function(z){return{K:z.K,e:z.cv.error,ll:z.ll,near:z.runs?z.near+" / "+z.runs.length:"–"}}),w=el("div");c.body.appendChild(w);
  tableView(w,"rcv",[{key:"K",title:"K",num:true},{key:"e",title:t("r_cv_err"),num:true,fmt:function(v){return v.toFixed(5)}},{key:"ll",title:t("r_ll"),num:true,fmt:function(v){return fn(v,2)}},{key:"near",title:t("r_seeds")}],rows,{noSearch:true,sort:"K",dir:1,pageSize:40});
  if(self.Plotly&&rows.length>1){var d=el("div","adx-plot adx-plot-s");c.body.appendChild(d);var dark=S.theme==="dark",fg=dark?"#e2e8f0":"#0f172a";setTimeout(function(){Plotly.react(d,[{type:"scatter",mode:"lines+markers",x:rows.map(function(r){return r.K}),y:rows.map(function(r){return r.e}),marker:{color:"#6366f1",size:8},line:{color:"#6366f1"},hovertemplate:"K=%{x}<br>CV %{y:.5f}<extra></extra>"}],{paper_bgcolor:"rgba(0,0,0,0)",plot_bgcolor:"rgba(0,0,0,0)",font:{color:fg},margin:{l:70,r:10,t:10,b:45},xaxis:{title:{text:"K"},dtick:1,gridcolor:dark?"#334155":"#e2e8f0"},yaxis:{title:{text:t("r_cv_err")},gridcolor:dark?"#334155":"#e2e8f0"}},{displaylogo:false,responsive:true})},0)}
  c.body.appendChild(el("p","adx-hint",t("r_cv_hint")));return c}
function seedCard(x){var c=card(t("r_seed_title")),best=-Infinity,w=el("div");x.runs.forEach(function(q){if(q.ll>best)best=q.ll});c.body.appendChild(w);
  tableView(w,"rseed"+x.K,[{key:"seed",title:t("col_seed"),num:true},{key:"ll",title:t("r_ll"),num:true,fmt:function(v){return fn(v,3)}},{key:"d",title:t("col_dbest"),num:true,fmt:function(v){return fn(v,3)}},{key:"iter",title:t("col_iter"),num:true},{key:"cv",title:t("r_conv")}],x.runs.map(function(q){return{seed:q.seed,ll:q.ll,d:q.ll-best,iter:q.iter,cv:q.conv?t("yes"):t("no")}}),{noSearch:true,sort:"ll",dir:-1,pageSize:20});
  c.body.appendChild(el("p","adx-hint",t("r_seed_hint")));return c}
