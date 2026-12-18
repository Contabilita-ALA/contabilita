function renderCointestato(){
  const a=S.anno, D=datiCoi(a), q=D.q, n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const mOra=new Date().getFullYear()===a?new Date().getMonth()+1:(new Date().getFullYear()>a?13:0);
  const sel=UI.coiMese===0?0:(+UI.coiMese||(mOra>=1&&mOra<=12?mOra:12));
  const vers={agnese:0,paolo:0,altri:0};D.L.forEach(c=>{if(+c.acc)vers[chiCoi(c)]+=+c.acc});
  const totAcc=D.L.reduce((t,c)=>t+(+c.acc||0),0), totAdd=D.L.reduce((t,c)=>t+(+c.add||0),0), cresc=D.fine-D.ini;
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const altri=D.L.filter(c=>+c.acc&&chiCoi(c)==='altri');
  const kpis=kpi('k-coi','cointestato','Saldo oggi',euro(D.saldoOggi),`tua metà <b>${euro(D.saldoOggi*q)}</b>`,`<span class="tq-d neutro">${dataIt(D.oggi).slice(0,5)}</span>`)
    +kpi('k-coi2','calendario','A fine anno',euro(D.fine),`tua metà <b>${euro(D.fine*q)}</b>`,`<span class="tq-d neutro" title="Saldo al 1° gennaio">dal 1/1: ${euro(D.ini).replace(/,\d\d$/,'')}</span>`)
    +kpi('k-vol','entrate','Versati nel '+a,euro(totAcc),`usciti <b>${euro(totAdd)}</b>`)
    +kpi('k-e','netto','Messi da parte nel '+a,euro(cresc),`tua metà <b>${euro(cresc*q)}</b>`,`<span class="tq-d ok" title="Crescita media del conto al mese">${euro(cresc/12).replace(/,\d\d$/,'')} al mese</span>`);
  // mese per mese
  const riga=x=>`<div class="r ${x.m===sel?'sel':''} ${x.m===mOra?'ora':''} ${x.m>mOra?'fut':''}" data-coi-mese="${x.m}" title="Clicca per vedere i movimenti di ${MESI[x.m-1]}"><span>${MESI[x.m-1]}</span><span class="n pos">${x.acc?n0(x.acc):'–'}</span><span class="n neg">${x.add?'− '+n0(x.add):'–'}</span><span class="n ${x.cr>=0?'pos':'neg'}">${x.cr>=0?'+':'−'} ${n0(Math.abs(x.cr))}</span><span class="n co-s">${n0(x.saldo)}</span><span class="n co-t">${n0(x.saldo*q)}</span></div>`;
  const tab=`<div class="co-tab"><div class="r h"><span></span><span class="n">versati</span><span class="n">usciti</span><span class="n">risparmio</span><span class="n">saldo a fine mese</span><span class="n">tua metà</span></div>
    <div class="r ini"><span>1° gennaio</span><span></span><span></span><span></span><span class="n co-s">${n0(D.ini)}</span><span class="n co-t">${n0(D.ini*q)}</span></div>
    ${D.mesi.slice(1).map(riga).join('')}
    <div class="r tot ${sel===0?'sel':''}" data-coi-mese="0" title="Clicca per vedere tutti i movimenti dell'anno"><span>Totale ${a}</span><span class="n pos">${n0(totAcc)}</span><span class="n neg">− ${n0(totAdd)}</span><span class="n ${cresc>=0?'pos':'neg'}">${cresc>=0?'+':'−'} ${n0(Math.abs(cresc))}</span><span class="n co-s">${n0(D.fine)}</span><span class="n co-t">${n0(D.fine*q)}</span></div></div>`;
  // movimenti del mese scelto
  const Lm=D.L.filter(c=>!sel||meseDi(c.data)===sel);
  const lista=Lm.length?Lm.map(c=>{const v=(+c.acc||0)-(+c.add||0), prv=!okCoi(c);
    return `<div class="co-mv ${prv?'prv':''}" data-coi-mod="${c.id}" title="Clicca per modificare"><button class="tg tg-ok ${prv?'':'on'}" data-coi-ok="${c.id}" title="${prv?'Prevista · clicca quando è fatta':'Fatta · clicca per segnarla come prevista'}">${prv?SVG_PREV:SVG_OK}</button><span class="co-d">${dataIt(c.data).slice(0,5)}</span><span class="co-o">${esc(nomeCoi(c.ogg||c.cat))}${nomeCoi(c.cat)!==nomeCoi(c.ogg)?`<small>${esc(nomeCoi(c.cat))}</small>`:''}</span><b class="${v>=0?'pos':'neg'}">${v>=0?'+ ':'− '}${euro(Math.abs(v))}</b></div>`}).join(''):`<p class="co-vuoto">Nessun movimento ${sel?'a '+MESI[sel-1]:'nel '+a}.</p>`;
  const tm=Lm.reduce((t,c)=>t+(+c.acc||0)-(+c.add||0),0);
  // dove vanno / da dove arrivano
  // proiezione dei prossimi anni: versamenti attuali, mutuo e canone attuali, bolli e spese extra come quest'anno
  const ult=re=>{const l=D.L.filter(c=>re.test((c.cat+' '+c.ogg).toUpperCase()));return l.length?l[l.length-1]:null};
  const mutuo=+((ult(/MUTUO/)||{}).add||0), canone=+((ult(/CANONE/)||{}).add||0);
  const bollo=D.L.filter(c=>/BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add||0),0);
  const extra0=D.L.filter(c=>+c.add&&!/MUTUO|CANONE|BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add),0);
  const vers0=+((ult(/BONIFICO PAOLO/)||{}).acc||0);
  const versP=UI.coiVers!=null?UI.coiVers:vers0, extra=UI.coiExtra!=null?UI.coiExtra:Math.round(extra0/10)*10;
  const annuo=versP*2*12-(mutuo+canone)*12-bollo-extra, anni=[a,a+1,a+2,a+3];
  const saldi=anni.map((y,k)=>D.fine+annuo*k), mxP=Math.max(...saldi,1);
  // grafico: saldo a fine di ogni mese, 2026 reale e poi stima mese per mese (stesso andamento del 2026 per bolli e spese extra)
  const bolM=Array(13).fill(0), extM=Array(13).fill(0);
  D.L.forEach(c=>{const u=(c.cat||'').toUpperCase();if(!+c.add)return;if(/BOLLO/.test(u))bolM[meseDi(c.data)]+=+c.add;else if(!/MUTUO|CANONE/.test(u))extM[meseDi(c.data)]+=+c.add});
  const fx=extra0>0?extra/extra0:0;
  const pts=[D.ini,...D.mesi.slice(1).map(x=>x.saldo)];
  for(let k=1;k<=3;k++)for(let m=1;m<=12;m++)pts.push(pts[pts.length-1]+versP*2-mutuo-canone-bolM[m]-(fx?extM[m]*fx:extra/12));
  const ob=UI.coiOb!=null?UI.coiOb:20000, iOb=pts.findIndex(s=>s>=ob);
  const quandoOb=iOb>0?MESI[(iOb-1)%12]+' '+(a+Math.floor((iOb-1)/12)):null;
  const passo=Math.max(...pts,ob)>30000?10000:5000, top=Math.ceil(Math.max(...pts,ob)*1.06/passo)*passo;
  const N=pts.length-1, X=i=>i/N*100, Y=s=>100-s/top*100, iOggi=mOra>=1&&mOra<=12?mOra-1+new Date().getDate()/31:(mOra>12?12:0);
  const P=(arr,f=1)=>arr.map(([i,s],k)=>(k?'L':'M')+X(i).toFixed(2)+','+Y(s*f).toFixed(2)).join('');
  const tutti=pts.map((s,i)=>[i,s]), reale=tutti.filter(([i])=>i<=Math.max(0,Math.min(12,mOra))), stima=tutti.filter(([i])=>i>=Math.max(0,Math.min(12,mOra)));
  const area=(f)=>P(tutti,f)+`L100,100L0,100Z`;
  const nomeI=i=>i?MESI[(i-1)%12]+' '+(a+Math.floor((i-1)/12)):'1° gennaio '+a;
  const righe=[];for(let s=passo;s<top;s+=passo)righe.push(s);
  const graf=`<div class="co-cv" title="Passa col mouse sul grafico per vedere i singoli mesi">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${righe.map(s=>`<line x1="0" x2="100" y1="${Y(s)}" y2="${Y(s)}" class="gy"/>`).join('')}
        ${[12,24,36].map(i=>`<line x1="${X(i)}" x2="${X(i)}" y1="0" y2="100" class="gx"/>`).join('')}
        <path d="${area(1)}" class="ar"/><path d="${area(q)}" class="ar2"/>
        <line x1="0" x2="100" y1="${Y(ob)}" y2="${Y(ob)}" class="ob"/>
        <path d="${P(reale)}" class="ln"/><path d="${P(stima)}" class="ln pr"/>
        <line x1="${X(iOggi)}" x2="${X(iOggi)}" y1="0" y2="100" class="og"/>
        ${pts.map((s,i)=>`<rect x="${X(i-0.5)}" y="0" width="${100/N}" height="100" class="hv"><title>${nomeI(i)}${i>Math.min(12,mOra)?' (stima)':''}: ${euro(s)} · tua metà ${euro(s*q)}</title></rect>`).join('')}
      </svg>
      ${righe.map(s=>`<span class="co-yl" style="top:${Y(s)}%">${n0(s/1000)}k</span>`).join('')}
      <span class="co-obl" style="top:${Y(ob)}%">obiettivo ${n0(ob)}${quandoOb?` · ci arrivate a <b>${quandoOb}</b>`:' · non entro il '+(a+3)}</span>
      <span class="co-ogl" style="left:${X(iOggi)}%">oggi</span>
      ${[12,24,36,48].map(i=>`<i class="co-dot ${i>12?'pr':''}" style="left:${X(i)}%;top:${Y(pts[i])}%"></i>`).join('')}
    </div>
    <div class="co-gl">${[12,24,36,48].map((i,k)=>`<span style="left:${X(i)}%" class="${k===3?'ult':''}"><b>${n0(pts[i])}</b><small>tua metà ${n0(pts[i]*q)}</small><em>fine ${a+k}${k?' · stima':''}</em></span>`).join('')}</div>
    <div class="co-leg"><span><i class="l"></i>reale</span><span><i class="l pr"></i>stima</span><span><i class="a"></i>conto intero</span><span><i class="a2"></i>tua metà</span><span><i class="o"></i>obiettivo</span></div>`;
  $('#main').innerHTML=`<div class="tq co">
    <div class="tq-testa"><h1>Conto cointestato ${a}</h1><span class="tq-conf">${esc(D.coi.nome||'')} · conto intero, la tua quota è ${Math.round(q*100)}% · le voci si aggiungono con + Movimento → Cointestato</span></div>
    <div class="tq-kpi">${kpis}</div>
    <div class="co-due">
      <div class="lo-sx"><section class="tq-p co-mm"><h3>${ico('anno')} Mese per mese<small>clicca un mese per vedere i suoi movimenti</small></h3>${tab}</section>${renderLO(a)}</div>
      <div class="co-dx">
        <section class="tq-p co-lista"><h3>${ico('calendario')} ${sel?'Movimenti di '+MESI[sel-1]:'Tutti i movimenti del '+a}<small>${sel?`<button class="co-tutto" data-coi-mese="0">tutto l'anno</button>`:''}${Lm.length} voci · <b class="${tm>=0?'pos':'neg'}">${tm>=0?'+ ':'− '}${euro(Math.abs(tm))}</b></small></h3><div class="co-mvs">${lista}</div></section>
        <section class="tq-p co-dove"><h3>${ico('netto')} I risparmi nei prossimi anni<small title="Rata mutuo ${euro(mutuo)} e canone ${euro(canone)} al mese, bolli ${euro(bollo)} all'anno come nel ${a}">mettete da parte circa <b class="pos">${euro(annuo).replace(/,\d\d$/,'')}</b> all'anno</small></h3>
          <div class="co-pp">versate <label>€<input data-coi-p="vers" inputmode="decimal" value="${numIt(versP).replace(/,00$/,'')}"></label> a testa al mese · spese extra <label>€<input data-coi-p="extra" inputmode="decimal" value="${numIt(extra).replace(/,00$/,'')}"></label> all'anno <span title="Nel ${a}: spese condominiali e acquisti">(nel ${a}: ${euro(extra0).replace(/,\d\d$/,'')})</span> · obiettivo <label>€<input data-coi-p="ob" inputmode="decimal" value="${numIt(ob).replace(/,00$/,'')}"></label>${UI.coiVers!=null||UI.coiExtra!=null||UI.coiOb!=null?' <button class="co-tutto" data-coi-p-reset title="Torna ai valori del '+a+'">↺</button>':''}</div>
          <div class="co-graf">${graf}</div></section>
      </div>
    </div>
  </div>`;
}
/* ---- Posso permettermelo? (12/11/2026) ---- */
function ppCalcola(imp,m0,nr){ // m0 = mese della (prima) spesa, nr = rate mensili
  const o=new Date(), a=o.getFullYear(), mOra=o.getMonth()+1, gOggi=o.getDate(), gMese=new Date(a,mOra,0).getDate();
  const rata=imp/nr, mesiR=[];for(let i=0;i<nr;i++)mesiR.push(m0+i);
  const dentro=mesiR.filter(m=>m<=12);
  const spM=m=>{const F=speseUni(a,[m],'fisse'),V=speseUni(a,[m],'variabili'),T=speseUni(a,[m],'tetto');return {f:F.pag+F.prv,v:V.pag+V.prv,vt:T.pag+T.prv,t:F.pag+F.prv+V.pag+V.prv}};
  const limM=m=>{const n=nettoTrim(a,Math.ceil(m/3)-1);return n==null?null:n/3+aggiuntiUni(a,[m])}; // Paolo 16/12: + soldi girati su Unicredit dagli altri conti
  const q=Math.ceil(m0/3), msQ=[q*3-2,q*3-1,q*3], stQ0=nettoTrim(a,q-1), stQ=stQ0==null?null:stQ0+aggiuntiUni(a,msQ);
  const spQ=msQ.reduce((s,m)=>s+spM(m).t,0), rateQ=dentro.filter(m=>msQ.includes(m)).length*rata;
  const restaQ=stQ==null?null:stQ-spQ, dopoQ=restaQ==null?null:restaQ-rateQ;
  const lim=limM(m0), sm=spM(m0), restaM=lim==null?null:lim-sm.t, dopoM=restaM==null?null:restaM-rata;
  // conto Unicredit: punto più basso da qui a fine anno, togliendo le rate dal loro mese in poi
  let minU=null,minK=null;try{const D=datiConti(a);for(let k=Math.max(m0,mOra);k<=12;k++){const giu=dentro.filter(m=>m<=k).length*rata, v=D.serie[k].uni-giu;if(minU==null||v<minU){minU=v;minK=k}}}catch(e){}
  // media delle variabili dei mesi chiusi (per dire se il mese è già "pesante")
  const chiusi=[];for(let m=1;m<mOra;m++)chiusi.push(m);
  const mediaV=chiusi.length?chiusi.reduce((s,m)=>s+speseUni(a,[m],'variabili').pag,0)/chiusi.length:null;
  let risp=null;try{const D=datiConti(a);risp={av:D.avChiusi,dep:D.oggi.dep,mese:D.mediaMese}}catch(e){}
  const giorniRest=m0===mOra?gMese-gOggi+1:new Date(a,m0,0).getDate();
  const stDopo=nettoTrim(a,q); // stipendio del trimestre dopo (netto di questo trimestre, se già si vede)
  const mNo=dopoM!=null&&dopoM<-0.5, qNo=dopoQ!=null&&dopoQ<-0.5, qGia=restaQ!=null&&restaQ<-0.5;
  let esito='si';
  if((minU!=null&&minU<-0.5)||(mNo&&qNo)) esito='no';
  else if(mNo||qNo||(stQ&&dopoQ!=null&&dopoQ<stQ*0.1)) esito='forse';
  const ppCat=($('#pp-cat')||{}).value, TV=ppCat&&bollaDi(ppCat)==='variabili'?tettoMese(a,m0):null;
  if(TV!=null&&sm.vt+rata>TV+0.5&&esito==='si') esito='forse';
  return {TV,dentroImp:dentro.length*rata,qGia,a,mOra,m0,q,msQ,nr,rata,imp,lim,sm,restaM,dopoM,stQ,spQ,restaQ,dopoQ,minU,minK,mediaV,risp,giorniRest,stDopo,esito,fuori:mesiR.length-dentro.length};
}
function ppTesto(R){
  const e0=v=>euro(Math.round(v)).replace(/,00$/,''), sg=v=>(v<-0.5?'− ':'')+e0(Math.abs(v)), M3=m=>MESI3[m-1], L=[], C=[];
  const st=v=>v<-0.5?'no':'ok';
  const riga=(ic,tit,sub,pr,dp,cl,nota)=>({ic,tit,sub,pr,dp,cl,nota});
  if(R.lim==null) return {tit:'Non riesco a dirlo',cl:'forse',L:[riga('calendario','Stipendio',M3(R.m0),null,'manca','forse','serve il netto del trimestre prima')],C:[]};
  L.push(riga('calendario','Mese',`${M3(R.m0)} · stipendio ${e0(R.lim)}`,sg(R.restaM),sg(R.dopoM),st(R.dopoM),R.dopoM<-0.5?'sfori':'resta'));
  if(R.dopoQ!=null) L.push(riga('anno','Trimestre',`${ROMANI[R.q-1]} · stipendio ${e0(R.stQ)}`,sg(R.restaQ),sg(R.dopoQ),R.dopoQ<-0.5?'no':R.stQ&&R.dopoQ<R.stQ*0.1?'forse':'ok',R.qGia?'già in rosso':R.dopoQ<-0.5?'sfori':'resta'));
  if(R.m0===R.mOra&&R.dopoM>0.5&&R.giorniRest>1) L.push(riga('oggi','Al giorno',`fino a fine ${M3(R.m0)}`,sg(R.restaM/R.giorniRest),sg(R.dopoM/R.giorniRest),'ok',R.giorniRest+' giorni'));
  if(R.TV!=null){const d=R.sm.vt+R.rata;L.push(riga('variabili','Variabili',`tetto ${e0(R.TV)}/mese`,e0(R.sm.vt),e0(d),d>R.TV+0.5?'no':d>R.TV*0.8?'forse':'ok',d>R.TV+0.5?'sopra il tetto':'sotto il tetto'))}
  else if(R.mediaV!=null&&R.sm.v+R.rata>R.mediaV*1.25) L.push(riga('variabili','Variabili',`media ${e0(R.mediaV)}/mese`,e0(R.sm.v),e0(R.sm.v+R.rata),'forse','sopra la media'));
  if(R.minU!=null) L.push(riga('conto','Unicredit',`punto più basso · fine ${M3(R.minK)}`,sg(R.minU+R.dentroImp),sg(R.minU),st(R.minU),R.minU<-0.5?'sotto zero':'ok'));
  if(R.fuori) L.push(riga('rate','Rate',`${R.fuori} nel ${R.a+1}`,null,'non contate','forse',''));
  if(R.esito!=='si'){
    const sforo=Math.max(R.dopoQ!=null?-R.dopoQ:0,R.dopoM!=null&&R.esito==='forse'?-R.dopoM:0,0);
    const mesiRestQ=R.msQ.filter(m=>m>=Math.max(R.m0,R.mOra)).length;
    if(sforo>0.5&&mesiRestQ>0) C.push({ic:'variabili',t:`Taglia le variabili`,v:`− ${e0(sforo/mesiRestQ)}/mese`,s:`fino a fine ${ROMANI[R.q-1]} trim`});
    if(R.nr===1){let n=0;for(let k=2;k<=12;k++){const S2=ppCalcola(R.imp,R.m0,k);if(S2.esito==='si'){n=k;break}}
      if(n) C.push({ic:'rate',t:'A rate',v:`${n} × ${e0(R.imp/n)}`,s:'ci staresti',b:`data-pp-rate="${n}"`});}
    const mq=R.q*3+1; if(mq<=12) C.push({ic:'calendario',t:'Aspetta',v:`dal 1° ${M3(mq)}`,s:R.stDopo!=null?`stipendio ≈ ${e0(R.stDopo/3)}/mese`:'trimestre nuovo',b:`data-pp-mese="${mq}"`});
    if(R.risp&&R.risp.av>0.5) C.push({ic:'salvadanaio',t:'Avanzi messi da parte',v:e0(R.risp.av),s:R.risp.av>=R.imp?'coprono tutto':'ne coprono una parte'});
    if(R.esito==='no'&&R.risp&&R.risp.dep>0.5&&R.risp.mese){const f=v=>v.toFixed(1).replace('.',',');C.push({ic:'deposito',t:'Dal deposito',v:`${f(R.risp.dep/R.risp.mese)} → ${f(Math.max(0,(R.risp.dep-R.imp)/R.risp.mese))} mesi`,s:'fondo di sicurezza'})}
  }
  const tit={si:'Sì, te lo puoi permettere',forse:'Sì, ma con attenzione',no:'Meglio di no, per ora'}[R.esito];
  return {tit,cl:R.esito,L,C};
}
/* ---- Posso permettermelo? versione semplice (proposta 26/11/2026) ----
   Una sola domanda: dopo questa spesa, lo stipendio del mese basta ancora?
   Stessi numeri della Home: Restano (stipendio − fisse − variabili, anche previste) e Budget delle variabili. */
function pp2(imp){
  const o=new Date(), a=o.getFullYear(), m=o.getMonth()+1;
  const R=ppCalcola(imp,m,1), TV=tettoMese(a,m);
  if(R.lim==null) return {esito:'forse',tit:'Non riesco a dirlo',m,a,R,TV,manca:true};
  const budPrima=TV!=null?TV-R.sm.vt:null, budDopo=budPrima!=null?budPrima-imp:null;
  const esito=R.dopoM<-0.5?'no':(budDopo!=null&&budDopo<-0.5?'forse':'si');
  let dopo=null;if(esito!=='si'&&m<12){const R2=ppCalcola(imp,m+1,1);if(R2.lim!=null)dopo={m:m+1,ok:R2.dopoM>=-0.5,resta:R2.dopoM}}
  const tit={si:'Sì',forse:'Sì, ma…',no:'No'}[esito];
  return {esito,tit,m,a,R,TV,budPrima,budDopo,dopo};
}
function ppMax(){const o=new Date(), a=o.getFullYear(), m=o.getMonth()+1, R=ppCalcola(0,m,1);if(R.lim==null)return null;
  const TV=tettoMese(a,m), bud=TV!=null?TV-R.sm.vt:null, v=bud!=null?Math.min(R.restaM,bud):R.restaM;
  return {v:Math.max(0,v),m,daBud:bud!=null&&bud<R.restaM};
}
function ppMaxTesto(X){if(!X)return null;const e0=v=>euro(Math.round(v)).replace(/,00$/,''), M=MESI[X.m-1].toLowerCase();
  return X.v<0.5?{v:e0(0),s:`a ${M} ${X.daBud?'il budget delle variabili è finito':'lo stipendio è già tutto speso'}`}:{v:e0(X.v),s:`senza sforare ${X.daBud?'il budget delle variabili':'lo stipendio'} di ${M}`};
}
function pp2Frase(X){const e0=v=>euro(Math.round(v)).replace(/,00$/,''), M=k=>MESI[k-1].toLowerCase();
  if(X.manca) return 'Manca lo stipendio del mese: serve il netto del trimestre prima.';
  if(X.esito==='si') return `Dopo la spesa ti restano ${e0(X.R.dopoM)} fino a fine ${M(X.m)}.`;
  if(X.esito==='forse') return `Lo stipendio basta, ma esci dal budget delle variabili di ${e0(-X.budDopo)}.`;
  const no=`Lo stipendio di ${M(X.m)} non basta: mancano ${e0(-X.R.dopoM)}.`;
  if(X.dopo&&X.dopo.ok) return no+` A ${M(X.dopo.m)} invece sì.`;
  return no+(X.dopo?` Neanche a ${M(X.dopo.m)}.`:'');
}
function pp2Righe(X){const e0=v=>(v<-0.5?'− ':'')+euro(Math.round(Math.abs(v))).replace(/,00$/,''), M=MESI[X.m-1].toLowerCase();
  if(X.manca) return [];
  const L=[{t:'Restano a '+M,s:'stipendio − spese del mese',p:X.R.restaM,d:X.R.dopoM}];
  if(X.TV!=null) L.push({t:'Budget variabili',s:'tetto di '+e0(X.TV),p:X.budPrima,d:X.budDopo});
  return L.map(r=>({...r,pt:e0(r.p),dt:e0(r.d),no:r.d<-0.5}));
}
// computer: finestra piccola, un solo campo
// Paolo 1/12/2026: un posto solo per le cose da aggiornare a mano: accantonamento sul Revolut e conto cointestato
// (più il saldo del deposito, che si aggiorna a inizio mese). Pulsante "Da fare" nella barra in alto.
function datiDaFare(){
  const o=new Date(), a=o.getFullYear(), oQ=Math.ceil((o.getMonth()+1)/3), oggi=oggiISO();
  const acc=[];
  const trim=[];for(let q=1;q<=4;q++)trim.push([a,q]);trim.unshift([a-1,4]);
  for(const [aa,qq] of trim){if(aa===a&&qq>oQ)continue;let T=null;try{T=datiTrim(aa,qq)}catch(e){}
    if(!T||T.a!==aa||T.q!==qq||T.accant<0.5)continue;const corso=aa===a&&qq===oQ, cop=corso?0:(T.coperto||0), res=T.accant-T.spostato-cop;
    if(corso)acc.push({st:'',a:aa,q:qq,tit:`${ROMANI[qq-1]} trim ${aa} · in corso`,sub:`dovuti finora ${euro(T.accant)}${T.spostato>0.5?', già spostati '+euro(T.spostato):''}: si spostano a inizio ${MESI[(qq*3)%12]}`,res});
    else if(cop>0.5&&res<0.5)acc.push({st:'ok',a:aa,q:qq,tit:`${ROMANI[qq-1]} trim ${aa}: coperto in altro modo`,sub:`${euro(cop)} non spostati da Unicredit${T.spostato>0.5?', già spostati '+euro(T.spostato):''}`,res:0,cop:true})
    else if(res>=0.5)acc.push({st:'no',a:aa,q:qq,tit:`${ROMANI[qq-1]} trim ${aa}: da spostare`,sub:`dovuti ${euro(T.accant)}${T.spostato>0.5?', già spostati '+euro(T.spostato):''}`,res,fare:true});
    else if(aa===a&&qq===oQ-1||(oQ===1&&aa===a-1))acc.push({st:'ok',a:aa,q:qq,tit:`${ROMANI[qq-1]} trim ${aa}: spostato`,sub:`${euro(T.spostato)} sul Revolut`,res:0})}
  const C=datiCoi(a), coiRit=C.L.filter(c=>!okCoi(c)&&c.data<=oggi), coiMese=C.L.filter(c=>meseDi(c.data)===o.getMonth()+1&&c.data>oggi);
  const dep=S.conti.find(c=>c.id==='DEPOSITO'), D=dep?infoDeposito(dep,a):null;
  const n=acc.filter(x=>x.fare).length+coiRit.length+(D&&D.daAgg?1:0);
  return {acc,C,coiRit,coiMese,dep,D,n};
}
function apriDaFare(){
  const X=datiDaFare(), r=(st,tit,sub,dx)=>`<div class="df-r ${st}"><span class="c">${st==='ok'?'✓':st==='no'?'!':'·'}</span><span><b>${tit}</b><small>${sub}</small></span>${dx||''}</div>`;
  const rev=S.conti.find(c=>c.tipo==='salvadanaio');
  let h=`<div class="df-sez"><h4>${ico('salvadanaio')}Accantonamento sul Revolut<span class="df-x">sul Revolut oggi ${euro(saldoContoAl(rev?rev.id:'REVOLUT',oggiISO()))}</span></h4>`
    +(X.acc.length?X.acc.map(x=>r(x.st,x.tit,x.sub,x.cop?`<button class="btn chiaro piccolo" data-df-cop-no="${x.a}-${x.q}" title="Torna a chiedere di spostarlo da Unicredit">annulla</button>`:x.fare?`<span class="df-2"><button class="btn chiaro piccolo" data-df-cop="${x.a}-${x.q}" data-df-cop-eur="${Math.round(x.res*100)/100}" title="Non lo sposti da Unicredit: è già coperto da altri soldi arrivati sul Revolut">coperto in altro modo</button><button class="btn piccolo" data-tb-acc="${Math.round(x.res*100)/100}" data-tb-per="${x.a}-${x.q}" title="Registra il giroconto Unicredit → Revolut">registra ${euro(x.res)}</button></span>`:`<span class="n">${x.res>=0.5?euro(x.res):''}</span>`)).join(''):r('ok','Niente da spostare','nessun accantonamento in sospeso'))+'</div>';
  const coi=X.C.coi, q=X.C.q;
  h+=`<div class="df-sez"><h4>${ico('cointestato')}${esc(coi.nome||'Conto cointestato')}<span class="df-x">saldo oggi ${euro(X.C.saldoOggi)} · tua metà ${euro(X.C.saldoOggi*q)}</span></h4>`
    +(X.coiRit.length?X.coiRit.map(c=>r('no',esc(nomeCoi(c.ogg)||nomeCoi(c.cat)),`${dataIt(c.data).slice(0,5)} · passata: è fatta?`,`<span class="n">${+c.acc?'+ '+euro(+c.acc):'− '+euro(+c.add)}</span><button class="btn chiaro piccolo" data-df-coi="${c.id}" title="Segna come fatta">✓ fatta</button>`)).join(''):r('ok','Voci passate tutte segnate',X.coiMese.length?`ancora ${X.coiMese.length} ${X.coiMese.length===1?'voce prevista':'voci previste'} entro fine mese`:'confronta il saldo con la banca'))
    +`<div class="df-az"><button class="btn chiaro piccolo" data-df-coi-nuova>+ voce del cointestato</button><button class="btn chiaro piccolo" data-df-pag="cointestato">apri la pagina →</button></div></div>`;
  if(X.dep&&X.D)h+=`<div class="df-sez"><h4>${ico('deposito')}${esc(X.dep.nome)}</h4>`+r(X.D.daAgg?'no':'ok',X.D.daAgg?`Aggiorna il saldo di ${MESI[new Date().getMonth()]}`:'Saldo aggiornato',X.D.ult?`ultimo aggiornamento ${dataIt(X.D.ult)}`:'mai aggiornato',`<button class="btn ${X.D.daAgg?'':'chiaro '}piccolo" data-dep-agg="${esc(X.dep.id)}">⟳ aggiorna</button>`)+'</div>';
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra df-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Da fare</h3>${h}<div class="azioni"><button class="btn" data-act="chiudi">Chiudi</button></div></div></div>`;
}
document.addEventListener('click',e=>{
  if(e.target.closest('[data-act="dafare"]')){e.preventDefault();e.stopPropagation();apriDaFare();return}
  const cp=e.target.closest('[data-df-cop]');if(cp){e.stopPropagation();modifica(()=>{S.accCoperti=S.accCoperti||{};S.accCoperti[cp.dataset.dfCop]=+cp.dataset.dfCopEur});apriDaFare();toast('Segnato come coperto in altro modo');return}
  const cn=e.target.closest('[data-df-cop-no]');if(cn){e.stopPropagation();modifica(()=>{if(S.accCoperti)delete S.accCoperti[cn.dataset.dfCopNo]});apriDaFare();return}
  const k=e.target.closest('[data-df-coi]');if(k){e.stopPropagation();const c=S.cointestato.find(x=>x.id===+k.dataset.dfCoi);if(c)modifica(()=>c.ok=true);apriDaFare();return}
  if(e.target.closest('[data-df-coi-nuova]')){e.stopPropagation();apriMovimento(null,'coi');return}
  const p=e.target.closest('[data-df-pag]');if(p){e.stopPropagation();chiudi();UI.pagina=p.dataset.dfPag;salvaUI();render();window.scrollTo(0,0);return}
},true);

function apriPosso(){
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra pp-fin pp2" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Posso permettermelo?</h3>
    <label class="pp2-campo"><span>Quanto costa</span><span class="pp2-in">€<input id="pp-imp" inputmode="decimal" placeholder="es. 350"></span></label>
    <input type="hidden" id="pp-mese" value="${new Date().getMonth()+1}"><input type="hidden" id="pp-nr" value="1"><input type="hidden" id="pp-cat" value="spese variabili"><input type="hidden" id="pp-det" value="">
    <div id="pp-ris" class="pp2-ris"></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-pp-segna disabled title="Aggiunge la spesa in Movimenti come prevista">Segna come spesa prevista</button></div>
  </div></div>`;
  $('#pp-imp').focus();ppAggiorna();
}
function ppAggiorna(){
  const el=$('#pp-ris');if(!el)return;const imp=parseNum($('#pp-imp').value), b=$('[data-pp-segna]');
  if(isNaN(imp)||imp<=0){const T=ppMaxTesto(ppMax());el.innerHTML=T?`<div class="pp2-max"><small>Questo mese puoi spendere fino a</small><b>${T.v}</b><span>${T.s}</span></div>`:'<p class="pp2-vuoto">Scrivi quanto costa: ti dico se ci sta nello stipendio di questo mese.</p>';if(b)b.disabled=true;return}
  const X=pp2(imp);
  el.innerHTML=`<div class="pp2-esito ${X.esito}"><b>${X.tit}</b><span>${pp2Frase(X)}</span></div>
    ${pp2Righe(X).map(r=>`<div class="pp2-r ${r.no?'no':''}"><span><b>${r.t}</b><small>${r.s}</small></span><span class="pp2-n"><s>${r.pt}</s><i>→</i><b>${r.dt}</b></span></div>`).join('')}`;
  if(b)b.disabled=false;
}
document.addEventListener('input',e=>{if(e.target.closest('.pp-fin'))ppAggiorna()});
document.addEventListener('change',e=>{if(e.target.closest('.pp-fin'))ppAggiorna()});
document.addEventListener('click',e=>{
  if(e.target.closest('[data-act="posso"]')){e.preventDefault();e.stopPropagation();apriPosso();return}
  const r=e.target.closest('[data-pp-rate]');if(r){e.stopPropagation();$('#pp-nr').value=r.dataset.ppRate;ppAggiorna();return}
  const mm=e.target.closest('[data-pp-mese]');if(mm){e.stopPropagation();$('#pp-mese').value=mm.dataset.ppMese;ppAggiorna();return}
  const s=e.target.closest('[data-pp-segna]');if(!s)return;e.stopPropagation();
  const imp=parseNum($('#pp-imp').value);if(isNaN(imp)||imp<=0)return;
  const m0=+$('#pp-mese').value, nr=+$('#pp-nr').value, cat=$('#pp-cat').value, det=($('#pp-det').value.trim()||'SPESA').toUpperCase(), o=new Date(), a=o.getFullYear(), mOra=o.getMonth()+1;
  const r2c=v=>Math.round(v*100)/100, rata=r2c(imp/nr);let n=0;
  modifica(()=>{for(let i=0;i<nr;i++){const m=m0+i;if(m>12)break;const g=m===mOra?o.getDate():1;
    S.movimenti.push({id:nuovoId(),data:`${a}-${String(m).padStart(2,'0')}-${String(g).padStart(2,'0')}`,det:nr>1?`${det} RATA ${i+1}/${nr}`:det,ok:false,eur:i===nr-1?r2c(imp-rata*(nr-1)):rata,cat,conto:'CONTO',nota:'',rip:false});n++}});
  chiudi();toast(n>1?`Aggiunte ${n} rate previste in Movimenti`:'Aggiunta in Movimenti come prevista',true);
},true);
/* ---- Conti e risparmi (12/11/2026) ---- */
function datiConti(a){
  const o=new Date(), mOra=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?12:0);
  const R=saldiMensili(a,true), P=saldiMensili(a,false), si=S.impostazioni.saldiIniziali[a]||{};
  const uni=S.conti.find(c=>c.tipo==='conto')||{id:'CONTO',nome:'Unicredit conto'};
  const carte=S.conti.filter(c=>c.tipo==='carta'&&(S.conti.some(x=>x.id===c.addebito)?c.addebito:uni.id)===uni.id);
  const rev=S.conti.find(c=>c.tipo==='salvadanaio'), dep=S.conti.find(c=>c.tipo==='deposito');
  const DC=datiCoi(a), q=DC.q;
  const uniV=r=>(r[uni.id]||0)-carte.reduce((s,c)=>s+(r[c.id]||0),0);
  const ini={uni:(+si[uni.id]||0)-carte.reduce((s,c)=>s+(+si[c.id]||0),0),rev:rev?+si[rev.id]||0:0,dep:dep?+si[dep.id]||0:0,coi:DC.ini*q};
  const val=(k,r)=>k===0?ini:{uni:uniV(r),rev:rev?r[rev.id]||0:0,dep:dep?r[dep.id]||0:0,coi:DC.mesi[k].saldo*q};
  // serie 0..12: fino al mese in corso i movimenti fatti, dopo anche i previsti
  const serie=[];for(let k=0;k<=12;k++)serie.push({k,stima:k>mOra,...val(k,k<=mOra?R[k]:P[k])});
  const oggi=mOra>=1?{...val(mOra,R[mOra]),coi:DC.saldoOggi*q}:ini, fine=val(12,P[12]);
  const tot=v=>v.uni+v.rev+v.dep+v.coi;
  // spese di tutti i giorni (fisse + variabili da Unicredit) per trimestre e media dei mesi chiusi
  const tutti=x=>{const b=bollaMov(x);return b==='fisse'||b==='variabili'};
  const speseMesi=(ms,soloOk)=>S.movimenti.filter(x=>annoDi(x.data)===a&&ms.includes(meseDi(x.data))&&!x.giro&&(!soloOk||x.ok)&&daUni(x)&&tutti(x)).reduce((s,x)=>s+x.eur,0);
  const chiusi=[];for(let m=1;m<Math.min(13,mOra);m++)chiusi.push(m);
  const mediaMese=chiusi.length?speseMesi(chiusi,true)/chiusi.length:null;
  // trimestri: stipendio (netto del trimestre prima) − spese = avanzo; messo sul deposito; risparmio del cointestato (tua metà)
  const qOra=mOra>=1?Math.ceil(mOra/3):0, depId=dep?dep.id:'DEPOSITO';
  const trimDi=x=>{const mm=(x.det||'').toUpperCase().match(/RISPARMIO\s+(IV|III|II|I)\s+TRIM(?:\S*)?(?:\s+(\d{4}))?/);if(!mm)return null;
    const qq=ROMANI.indexOf(mm[1])+1;let aa=mm[2]?+mm[2]:annoDi(x.data);if(!mm[2]&&qq*3-2>meseDi(x.data))aa--;return {a:aa,q:qq}};
  const giriDep=S.movimenti.filter(x=>x.giro&&x.verso===depId&&x.ok&&(annoDi(x.data)===a||annoDi(x.data)===a+1));
  const trim=[1,2,3,4].map(k=>{const ms=[k*3-2,k*3-1,k*3], fu=k>qOra, cor=k===qOra;
    const st=nettoTrim(a,k-1), sp=fu?null:speseMesi(ms,!cor) /* Paolo 19/11: il trimestre in corso sempre intero (spese pagate + previste), con incassato e con previsto */, av=st==null||fu?null:st+aggiuntiUni(a,ms)-sp;
    const messo=giriDep.filter(x=>{const t=trimDi(x);return t&&t.a===a&&t.q===k}).reduce((s,x)=>s+x.eur,0);
    const coi=(DC.mesi[k*3].saldo-(k===1?DC.ini:DC.mesi[k*3-3].saldo))*q;
    const int=S.movimenti.filter(x=>annoDi(x.data)===a&&ms.includes(meseDi(x.data))&&x.ok&&!x.giro&&x.cat==='interessi').reduce((s,x)=>s-x.eur,0);
    return {k,ms,fu,cor,st,sp,av,messo,coi,int}});
  const trChiusi=trim.filter(t=>!t.fu&&!t.cor&&t.av!=null);
  const avChiusi=trChiusi.reduce((s,t)=>s+t.av,0), messoTot=trim.reduce((s,t)=>s+t.messo,0), daSp=Math.max(0,avChiusi-messoTot);
  // prossime uscite dal Revolut (tasse e Inarcassa)
  const oggiS=oggiISO();
  const uscRev=rev?S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro&&!x.ok&&x.conto===rev.id&&x.eur>0).sort((x,y)=>x.data<y.data?-1:1):[];
  const versRev=rev?S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&!x.ok&&x.verso===rev.id).reduce((s,x)=>s+x.eur,0):0;
  let minRev=null;if(rev)for(let k=Math.max(1,mOra);k<=12;k++){const v=P[k][rev.id]||0;if(minRev==null||v<minRev.v)minRev={k,v}}
  const carteOra=mOra>=1?carte.reduce((s,c)=>s+(R[mOra][c.id]||0),0):0;
  const entrDep=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.ok&&x.verso===depId).reduce((s,x)=>s+x.eur,0);
  return {a,mOra,qOra,uni,carte,rev,dep,DC,q,ini,oggi,fine,serie,tot,mediaMese,chiusi,trim,avChiusi,messoTot,daSp,uscRev,versRev,minRev,carteOra,entrDep,oggiS};
}