function renderAnnuario(){
  const oggi=new Date().getFullYear(), F=S.fiscale||{}, C=crescitaMinimi(oggi), va=acVaSel(oggi);
  let va27=0;try{va27=datiPrevisione(oggi,pvVaX(oggi+1)).va||0}catch(e){}
  C.daPrev=va27>0.5;
  FIS_OVR={va:{[oggi]:va,[oggi+1]:C.daPrev?va27:va},min:F[oggi+1]&&(F[oggi+1].o||{}).stima?{[oggi+1]:1+C.g}:{}};
  try{return renderAnnuario0(C)}finally{FIS_OVR=null}
}
function renderAnnuario0(CM){
  const oggi=new Date().getFullYear();
  const AA=Object.keys(S.fiscale||{}).map(Number).filter(y=>y<=oggi).sort((x,y)=>x-y).map(y=>fiscoAnno(y)).filter(Z=>Z&&Z.va>0.5);
  const Z27=AA.some(Z=>Z.a===oggi)?fiscoAnno(oggi+1):null;
  if(!AA.length){$('#main').innerHTML='<h1>Annuario contributi</h1><p>Non ci sono ancora anni con il volume d\'affari.</p>';return}
  const pc=v=>numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')+'%';
  const n2=v=>numIt(Math.round(v*100)/100);
  const tasse=Z=>Z.saldo+Z.imposta, tot=Z=>Z.inarcassa+Z.imposta;
  // per cassa: nell'anno si pagano i minimi dell'anno, il conguaglio e le tasse dell'anno prima (o le rate del conguaglio di due anni prima)
  const FA=y=>fiscoAnno(y);
  const cassa=Z=>{const P1=FA(Z.a-1),P2=FA(Z.a-2);return Z.minimi+(P1&&P1.va>0.5?(P1.rate>1?0:P1.cong)+P1.saldo+P1.imposta:0)+(P2&&P2.va>0.5&&P2.rate>1?P2.cong+P2.intCong:0)};
  const chiusi=AA.filter(Z=>Z.a<oggi), corr=AA.find(Z=>Z.a===oggi), P=AA.find(Z=>Z.a===oggi-1);
  const sum=(L,f)=>L.reduce((x,Z)=>x+f(Z),0);
  const primo=AA[0].a, ultimoC=chiusi.length?chiusi[chiusi.length-1].a:primo, vaC=sum(chiusi,Z=>Z.va), totC=sum(chiusi,tot);
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  // prossimo pagamento: dai movimenti previsti (Inarcassa e tasse) da oggi in poi
  const oggiIso=new Date().toISOString().slice(0,10);
  const prev=S.movimenti.filter(m=>!m.ok&&['inarcassa','tasse stato'].includes(m.cat)&&m.data>=oggiIso).sort((x,y)=>x.data<y.data?-1:1);
  const dP=prev.length?prev[0].data:null, gP=prev.filter(m=>m.data===dP), impP=gP.reduce((x,m)=>x+Math.abs(m.eur),0);
  const restoAnno=prev.filter(m=>annoDi(m.data)===oggi).reduce((x,m)=>x+Math.abs(m.eur),0);
  // l'anno dopo, per scadenza (come nel Riepilogo fiscale)
  let dopo=null;
  if(corr){const d=corr.d,vaP=d.vaPrev!=null?+d.vaPrev:corr.va,Y=fiscoAnno(oggi,0,vaP),N=fiscoAnno(oggi+1)||corr,n=N.d;
    dopo=[['giugno',Y.saldo+Y.imposta/2+(+n.s1||0)+(+n.i1||0)+(+n.m1||0)],['settembre',(+n.s2||0)+(+n.i2||0)+(+n.m2||0)],['novembre',Y.imposta/2],['dicembre',Y.rate>1?0:Y.congS+Y.congI]];}
  const totDopo=dopo?dopo.reduce((x,v)=>x+v[1],0):0, magg=dopo?dopo.reduce((m,v)=>v[1]>m[1]?v:m):null;
  const kpis=kpi('k-s','calendario','Prossimo pagamento',dP?euro(impP):'—',dP?`<span class="fi-prev" title="${esc(gP.map(m=>(m.ogg||m.det||'')+' '+euro(Math.abs(m.eur))).join(' · '))}"><b>${dataIt(dP)}</b> · ${[...new Set(gP.map(m=>m.cat==='inarcassa'?'Inarcassa':'F24'))].join(' e ')}${gP.length>1?' ('+gP.length+' voci)':''}</span>`:'nessun pagamento previsto in Movimenti',restoAnno>impP+0.5?`<span class="tq-d neutro">entro il ${oggi} ${euro(restoAnno)}</span>`:'')
    +kpi('k-a','fiscali','Nel '+(oggi+1)+' paghi',dopo?euro(totDopo):'—',dopo?`<span class="fi-prev">il mese più pesante è ${magg[0]}: <b>${euro(magg[1])}</b></span>`:'')
    +kpi(corr&&P&&tot(corr)>tot(P)?'k-s':'k-e','anno',corr&&P?`${oggi} rispetto al ${oggi-1}`:'Rispetto all\'anno prima',corr&&P?(tot(corr)>=tot(P)?'+ ':'− ')+euro(Math.abs(tot(corr)-tot(P))):'—',corr&&P?`<span class="fi-prev">${[corr.d.aI!==P.d.aI?`imposta ${pc(P.d.aI)} → <b>${pc(corr.d.aI)}</b>`:'',corr.d.aS!==P.d.aS?`soggettivo ${pc(P.d.aS)} → <b>${pc(corr.d.aS)}</b>`:''].filter(Boolean).join(' · ')||'stesse aliquote'}</span>`:'',corr&&P&&tot(P)?`<span class="tq-d ${tot(corr)>tot(P)?'no':'ok'}">${tot(corr)>=tot(P)?'+':''}${Math.round((tot(corr)/tot(P)-1)*100)}%</span>`:'')
    +kpi('k-net','netto','Peso sul fatturato '+oggi,corr?pc(Math.round(tot(corr)/corr.va*1000)/1000):'—',`<span class="fi-prev">media ${primo}–${ultimoC}: <b>${pc(vaC?Math.round(totC/vaC*1000)/1000:0)}</b></span>`,corr?'<span class="tq-d neutro">previsto</span>':'');
  // tabella: righe x anni
  const righe=[
    ['',"Volume d'affari",Z=>Z.va],
    ['','Reddito professionale',Z=>Z.red,{nota:'78%'}],
    ['h','Inarcassa'],
    ['','Aliquota soggettivo',Z=>Z.d.aS,{pc:1,esatta:1}],
    ['','Soggettivo minimi',Z=>Z.sm,{q:'sogg'}],
    ['','Soggettivo conguaglio',Z=>Z.congS,{q:'sogg'}],
    ['','Integrativo minimi',Z=>Z.im,{q:'integr'}],
    ['','Integrativo conguaglio',Z=>Z.congI,{q:'integr'}],
    ['','Maternità',Z=>Z.mt,{q:'mat'}],
    ['','Totale contributi',Z=>Z.contributi,{forte:1}],
    ...(AA.some(Z=>Z.rate>1)?[['','Interessi rateizzazione',Z=>Z.intCong,{nota:'conguaglio a rate',vuoto:1}]]:[]),
    ['sub','Totale Inarcassa',Z=>Z.inarcassa,{k:'#e9e2d4'}],
    ['h','Stato · dichiarazione dei redditi'],
    ['','Contributi versati',Z=>Z.lm035,{cod:'LM035'}],
    ['','Reddito netto',Z=>Z.lm036,{cod:'LM036'}],
    ['','Aliquota imposta',Z=>Z.d.aI,{pc:1,esatta:1}],
    ['ev','Imposta sostitutiva',Z=>Z.imposta,{cod:'LM039',k:FIS_COL.imposta}],
    ['','Acconti versati',Z=>Z.acconti,{cod:'LM045'}],
    ['ev','Imposta a debito / credito',Z=>Z.saldo,{cod:'LM046',k:FIS_COL.saldo,segno:1}],
    ['','F24 giugno (anno dopo)',Z=>Z.saldo+Z.imposta/2],
    ['','F24 novembre (anno dopo)',Z=>Z.imposta/2],
    ['sub','Totale tasse',Z=>tasse(Z),{k:FIS_COL.imposta}],
    ['tot','Inarcassa + imposta',Z=>tot(Z),{k:'#ded7c9'}],
    ['','sul volume d\'affari',Z=>tot(Z)/Z.va,{pc:1,grigio:1}],
    ['h','Per cassa · pagato nell\'anno'],
    ['','Inarcassa + tasse pagate',Z=>cassa(Z),{forte:1,nota:'nell\'anno'}],
    ['','sul volume d\'affari dell\'anno',Z=>cassa(Z)/Z.va,{pc:1,grigio:1}],
  ];
  const cella=(r,Z)=>{const o=r[3]||{},v=r[2](Z);if(o.vuoto&&Math.abs(v)<0.005)return `<span class="n ${Z.a===oggi?'cor':Z.a>oggi?'fut':''} gr">—</span>`;let t=o.pc?pc(o.esatta?v:Math.round(v*1000)/1000):n2(o.segno?Math.abs(v):v);if(o.segno&&v<0)t=`<span class="ac-cr" title="a credito (LM047)">${t} cr.</span>`;return `<span class="n ${Z.a===oggi?'cor':Z.a>oggi?'fut':''} ${o.grigio?'gr':''} ${o.forte?'fo':''}" ${Z.a===oggi&&(o.q||r[0]==='ev')?`style="background:${o.q?FIS_COL[o.q]:o.k}"`:''} ${Z.rate>1&&o.vuoto?`title="Conguaglio ${Z.a} in ${Z.rate} rate nel ${Z.a+2}"`:''}>${t}</span>`};
  const acVaSel0=b=>{const VF=vaFatture(oggi);return b==='prev'?pvVaPrev(oggi):VF?VF.inc:0};
  const AT=[...(Z27?[Z27]:[]),...AA.slice().reverse()];
  const pcG=v=>numIt(Math.round(v*1000)/10).replace(/0$/,'').replace(/,$/,'');
  const tit27=Z27?`Stima: ${CM.daPrev?`volume d'affari dalle entrate della Previsione anno prossimo`:`nella Previsione anno prossimo non ci sono ancora entrate ${oggi+1}: volume d'affari uguale al ${oggi}`}; minimi Inarcassa ${CM.g?`+${pcG(CM.g)}% (media degli aumenti ${CM.da}–${CM.a})`:'come il '+oggi}; aliquote del ${oggi+1} come nel Riepilogo fiscale`:'';
  const tab=`<div class="ac-scroll" onscroll="this.classList.toggle('mosso',this.scrollLeft>0)"><div class="ac-tab" style="--ny:${AT.length}">
    <div class="r hh"><span>importi in €</span>${AT.map(Z=>`<span class="n y ${Z.a===oggi?'cor':Z.a>oggi?'fut':''}" data-fis-anno="${Z.a}" data-an-vai="1" title="${Z.a>oggi?esc(tit27):'Apri il Riepilogo fiscale '+Z.a}"><b>${Z.a}</b>${Z.a===oggi?`<small>${pvBase()==='prev'?'previsto':'incassato'}</small>`:Z.a>oggi?`<small>${CM.daPrev?'dalla Previsione':'volume come '+oggi}${CM.g?' · minimi +'+pcG(CM.g)+'%':''}</small>`:''}</span>`).join('')}</div>
    ${righe.map(r=>r[0]==='h'?`<div class="sez"><span>${r[1]}</span></div>`:`<div class="r ${r[0]}" ${(r[3]||{}).k?`style="--c:${r[3].k}"`:''}><span class="nm">${(r[3]||{}).q?fq(r[3].q):''}${(r[3]||{}).cod?`<i class="cod">${r[3].cod}</i>`:''}${r[1]}${(r[3]||{}).nota?`<small>${r[3].nota}</small>`:''}</span>${AT.map(Z=>cella(r,Z)).join('')}</div>`).join('')}
  </div></div>`;
  // grafico: quanto se ne va ogni anno
  const AG=AA.slice(-6), maxT=Math.max(...AG.map(tot),1);
  const graf=`<div class="ac-gr">${AG.map(Z=>{const parti=[['sogg',Z.sm+Z.congS],['integr',Z.im+Z.congI],['mat',Z.mt],['imposta',Z.imposta]];
      return `<div class="ac-gc ${Z.a===oggi?'cor':''}" data-fis-anno="${Z.a}" data-an-vai="1" title="${Z.a}: ${euro(tot(Z))} su ${euro(Z.va)}"><div class="ac-gb"><div class="ac-gv" style="height:${tot(Z)/maxT*100}%"><span>${numIt(Math.round(tot(Z))).replace(/,00$/,'')}<small>${pc(Math.round(tot(Z)/Z.va*1000)/1000)}</small></span>${parti.filter(x=>x[1]>0.5).reverse().map(([k,v])=>`<i style="flex:${v};--c:${FIS_COL[k]}"></i>`).join('')}</div></div><b>${Z.a}</b></div>`}).join('')}</div>
    <div class="ac-leg">${['sogg','integr','mat','imposta'].map(k=>`<span>${fq(k)}${FIS_NOME[k].replace('Inarcassa ','').replace(/^./,c=>c.toUpperCase())}</span>`).join('')}</div>`;
  const nota='';
  let confr='';
  if(corr&&P){const r=(a,b)=>`<span class="ac-cf-d ${a>b?'no':'ok'}">${a>=b?'+':'−'}${euro(Math.abs(a-b))}</span>`;
    const riga=(tit,sub,fa,fb)=>`<div class="ac-cf-r"><div class="ac-cf-t"><b>${tit}</b><small>${sub}</small></div>
      <div class="ac-cf-v"><span><small>${oggi-1}</small>${euro(fb)}<em>${pc(Math.round(fb/P.va*1000)/1000)}</em></span><span class="cor"><small>${oggi}</small><b>${euro(fa)}</b><em>${pc(Math.round(fa/corr.va*1000)/1000)}</em></span>${r(fa,fb)}</div></div>`;
    confr=`<section class="tq-p ac-cf"><h3>${ico('anno')} Il ${oggi} rispetto al ${oggi-1}<small>% sul volume d'affari</small></h3>
      ${riga('Pagato nell\'anno','minimi dell\'anno + conguaglio e tasse dell\'anno prima',cassa(corr),cassa(P))}
      ${riga('Sul reddito dell\'anno','Inarcassa + imposta che maturano (le paghi l\'anno dopo)',tot(corr),tot(P))}
    </section>`;}
  $('#main').innerHTML=`<div class="tq ac">
    <div class="tq-testa"><h1>Annuario contributi</h1><span class="tq-conf">per competenza · il ${oggi} ${pvBase()==='prev'?'con tutte le fatture previste':'con le fatture incassate a oggi'} · il ${oggi+1} è una stima · clicca un anno per aprire il suo Riepilogo fiscale</span></div>
    <div class="ac-due">
      <section class="tq-p"><h3>${ico('anno')} Anno per anno<small class="ac-scorri" hidden>scorri a destra per gli anni precedenti →</small></h3>${tab}</section>
      <div class="ac-dx">${confr}<section class="tq-p"><h3>${ico('fiscali')} Quanto se ne va<small>${AA.length>6?'ultimi 6 anni · ':''}Inarcassa + imposta</small></h3>${graf}${nota}</section></div>
    </div></div>`;
  const sc=$('.ac-scroll');if(sc&&sc.scrollWidth>sc.clientWidth+1)$('.ac-scorri').hidden=false;
}
function renderFiscale(){
  const a=S.anno;let X=fiscoAnno(a);
  if(!X){$('#main').innerHTML=`<h1>Riepilogo fiscale ${a}</h1><p>Mancano i dati fiscali del ${a}: le rate minime di Inarcassa e le aliquote.</p><button class="btn" data-fis-crea="${a}">Crea il ${a} con le cifre del ${a-1}</button>`;return}
  const d=X.d, P=fiscoAnno(a-1), N=fiscoAnno(a+1)||X, pc=v=>numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')+'%';
  let O=X.VF?fiscoAnno(a,0,X.VF.inc):X; // ad oggi: solo le fatture incassate (il forfettario conta gli incassi)
  // tasto in alto (Paolo 12/11): in grande lo scenario scelto, sotto l'altro
  const inPrev=pvBase()==='prev', altW=inPrev?'incassato':'previsto';
  if(X.VF){const Xp=fiscoAnno(a,0,pvVaPrev(a)), Oi=O; O=inPrev?Xp:Oi; X=inPrev?Oi:Xp;}
  const LF=X.VF?datiFatture(a):[], accOggi=LF.filter(x=>x.inc).reduce((s,x)=>s+x.c.accant,0), accPrev=X.VF?X.VF.acc:0, lordo=X.VF?X.VF.lordo:0;
  const spostato=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.ok&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio').reduce((s,x)=>s+x.eur,0);
  const percAcc=S.impostazioni.accantonamento[a]??0.25, percDopo=S.impostazioni.accantonamento[a+1];
  // scenario: volume d'affari previsto (si può cambiare)
  const vaPrev=d.vaPrev!=null?+d.vaPrev:(fiscoAnno(a)||X).va, vaInc=X.VF?X.VF.inc:vaPrev, vaY=inPrev||!X.VF?vaPrev:vaInc, Y=fiscoAnno(a,0,vaY), lordoY=vaY*(1+(S.impostazioni.aliquote.integrativo||0.04));
  const dopo=[['sogg',N.sm,'minimi '+(a+1)],['integr',N.im,'minimi '+(a+1)],['mat',N.mt,'minimi '+(a+1)],...(Y.rate>1?[]:[['sogg',Y.congS,'conguaglio '+a],['integr',Y.congI,'conguaglio '+a]]),['saldo',Y.saldo,'giugno '+(a+1)],['acconti',Y.imposta,'giugno e novembre '+(a+1)]];
  const totDopo=dopo.reduce((s,x)=>s+x[1],0), serve=lordoY?totDopo/lordoY:0, extraAcc=Math.max(0,spostato-accOggi), accY=(!inPrev&&X.VF?accOggi:d.vaPrev!=null?lordoY*percAcc:accPrev)+extraAcc, copre=totDopo?accY/totDopo:0;
  const inp=(k,v,tip,cls)=>`<input class="fi-in ${cls||''}" data-fis="${k}" value="${numIt(v)}" inputmode="decimal" title="${esc(tip||'')}">`;
  const inpP=(k,v,tip)=>`<span class="fi-pc"><input class="fi-in" data-fis="${k}" data-pc="1" value="${numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')}" inputmode="decimal" title="${esc(tip||'')}"><i>%</i></span>`;
  const kpi=(cls,ic,tit,val,sub,dl,extra)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div>${extra||''}</div>`;
  const prevTxt=v=>`<span class="fi-prev">${inPrev?'tutte le fatture del '+a:'solo fatture incassate'}</span>`;
  const stk=(parti)=>{const tt=parti.reduce((s,x)=>s+Math.max(0,x[1]),0)||1;return `<div class="fi-stk">${parti.filter(x=>x[1]>0.5).map(([k,v])=>`<i style="flex:${v/tt};--c:${FIS_COL[k]}" title="${FIS_NOME[k]} ${euro(v)}"></i>`).join('')}</div>`};
  const daInc=LF.filter(x=>!x.inc).length, accSel=inPrev?accPrev:accOggi;
  const kpis=kpi('k-e','fattura',"Volume d'affari",euro(O.va),X.VF?prevTxt(X.va):'scritto a mano',X.VF?`<span class="tq-d ${daInc?'att':'ok'}">${daInc?daInc+' da incassare':'tutto incassato'}</span>`:'')
    +kpi('k-vol','netto','Reddito netto',euro(O.lm036),X.VF?prevTxt(X.lm036):`reddito 78% <b>${euro(X.red)}</b>`,`<span class="tq-d neutro">LM036</span>`)
    +kpi('k-a','fiscali','Contributi e tasse',euro(O.inarcassa+O.imposta),X.VF?prevTxt(X.inarcassa+X.imposta):'',`<span class="tq-d neutro" title="Contributi e tasse sul fatturato lordo">${O.va>0.5?pc(Math.round((O.inarcassa+O.imposta)/(O.va*(1+(S.impostazioni.aliquote.integrativo||0.04)))*1000)/1000)+' del lordo':''}</span>`)
    +(X.VF?kpi(spostato+0.5>=accSel?'k-e':'k-s','netto','Accantonato',euro(spostato),`<span class="fi-prev">da accantonare <b>${euro(accSel)}</b></span>`,`<span class="tq-d ${spostato+0.5>=accSel?'ok':'no'}" title="Spostato sul Revolut rispetto a quanto va accantonato sulle fatture ${inPrev?'del '+a:'già incassate'}">${accSel?Math.round(spostato/accSel*100):0}%</span>`)
      :kpi('k-a','netto','Da pagare nel '+(a+1),euro(totDopo),'Inarcassa e F24 sul '+a,''));
  // ---- riquadri colorati (come la prima versione), in grande ad oggi e sotto il previsto ----
  const due=false; // Paolo 12/11: l'altro scenario si vede cambiando il tasto, non sotto i box
  const pv=(o,p)=>due&&Math.abs(o-p)>0.5?`<em>${altW} <b>${euro(p)}</b></em>`:'';
  const tile=(o)=>`<div class="fx-t ${o.cls||''}" ${o.k?`style="--c:${FIS_COL[o.k]}"`:''} ${o.tip?`title="${esc(o.tip)}"`:''}><small>${o.cod?`<i>${o.cod}</i>`:''}${o.lab}</small><b>${o.val}</b>${o.sub||''}</div>`;
  // Inarcassa: tre colonne (soggettivo, integrativo, maternità)
  const col=(k,nome,head,k1,k2,min,cO,cP,tip)=>`<div class="fx-c" style="--c:${FIS_COL[k]}">
      <div class="fx-c-h"><span>${nome}</span>${head}</div>
      <div class="fx-c-r"><span>Rata I</span><span class="fx-c-v">${euro(+d[k1]||0)}</span></div>
      <div class="fx-c-r"><span>Rata II</span><span class="fx-c-v">${euro(+d[k2]||0)}</span></div>
      <div class="fx-c-s mi"><span>Minimi</span><b>${euro(min)}</b></div>
      ${cO!=null?`<div class="fx-c-s cg" title="${esc(tip)}"><span>Conguaglio</span><b>${euro(cO)}</b></div><div class="fx-c-p">${due&&Math.abs(cO-cP)>0.5?`${altW} <b>${euro(cP)}</b>`:'&nbsp;'}</div>`
        :`<div class="fx-c-s cg vuoto"><span>Conguaglio</span><b>—</b></div><div class="fx-c-p">non c'è</div>`}
    </div>`;
  const inar=`<div class="fx-cols">
      ${col('sogg','Soggettivo',`<span class="fx-c-a">${pc(d.aS)}</span>`,'s1','s2',X.sm,O.congS,X.congS,`${pc(d.aS)} del reddito professionale (${euro(O.red)} ad oggi) meno i minimi`)}
      ${col('integr','Integrativo','<span class="fx-c-a">4%</span>','i1','i2',X.im,O.congI,X.congI,`4% del volume d'affari (${euro(O.va)} ad oggi) meno i minimi`)}
      ${col('mat','Maternità','','m1','m2',X.mt,null)}
    </div>
    <div class="fx-som">
      <div><small>Minimi · si pagano nel ${a}</small><b>${euro(X.minimi)}</b><em>rate I e II</em></div><span class="op">+</span>
      <div><small>Conguaglio · si paga nel ${a+1}</small><b>${euro(O.cong)}</b>${pv(O.cong,X.cong)||'<em>&nbsp;</em>'}</div><span class="op">=</span>
      <div class="tot"><small>Totale Inarcassa ${a}</small><b>${euro(O.inarcassa)}</b>${pv(O.inarcassa,X.inarcassa)||'<em>&nbsp;</em>'}</div>
    </div>`;
  // Stato: imposta sostitutiva
  const lm=(cod,nome,vo,vp,o={})=>`<div class="r ${o.cls||''}" ${o.k?`style="--c:${FIS_COL[o.k]}"`:''} ${o.tip?`title="${esc(o.tip)}"`:''}><span class="cod">${cod||''}</span><span class="nm">${nome}${o.nota?`<small>${o.nota}</small>`:''}</span><span class="n og">${o.txt??euro(vo)}</span>${due?`<span class="n pr">${o.txt!=null?'':euro(vp)}</span>`:''}</div>`;
  const stato=`<div class="fx-lm ${due?'due':''}">
      <div class="r h"><span>rigo</span><span></span><span class="n">${X.VF?(inPrev?'previsto':'incassato'):''}</span>${due?`<span class="n">${altW}</span>`:''}</div>
      ${lm('LM034','Reddito lordo',O.red,X.red,{nota:pc(S.impostazioni.aliquote.reddito||0.78)+' del volume d\'affari'})}
      ${lm('LM035','Contributi previdenziali',O.lm035,X.lm035,{nota:'Inarcassa pagata nel '+a,tip:X.d.o.lm035!=null?'Scritto a mano (come nel foglio)':`Soggettivi minimi ${euro(X.sm)} + maternità ${euro(X.mt)} + conguaglio soggettivo del ${a-1} ${euro(P?P.congS:0)}`})}
      ${lm('LM036','Reddito netto',O.lm036,X.lm036)}
      ${lm('','Aliquota',0,0,{txt:pc(d.aI),nota:'5% i primi 5 anni, poi 15%'})}
      ${lm('LM039','Imposta sostitutiva',O.imposta,X.imposta,{cls:'ev',k:'imposta'})}
      ${lm('LM045','Acconti versati',O.acconti,X.acconti,{nota:'giugno e novembre '+a})}
      ${lm(O.saldo>=0?'LM046':'LM047',O.saldo>=0?'Imposta a debito':'Imposta a credito',Math.abs(O.saldo),Math.abs(X.saldo),{cls:'ev',k:'saldo'})}
      <div class="sep"><span>F24 del ${a+1}</span></div>
      ${lm('','Giugno',O.saldo+O.imposta/2,X.saldo+X.imposta/2,{nota:'saldo + 1° acconto'})}
      ${lm('','Novembre',O.imposta/2,X.imposta/2,{nota:'2° acconto'})}
      ${lm('','Totale tasse '+(a+1),O.saldo+O.imposta,X.saldo+X.imposta,{cls:'tot',k:'imposta'})}
    </div>`;
  // cosa ti aspetta nel prossimo anno, con il volume d'affari che scegli
  const nomeDopo=k=>FIS_NOME[k].replace('Inarcassa ','').replace(/^./,c=>c.toUpperCase());
  const mese=(quando,cosa,voci,cls)=>{const t=voci.reduce((x,v)=>x+(Array.isArray(v)?v[2]:0),0);return `<div class="fx-m ${cls||''}"><div class="fx-m-t"><b>${quando}</b></div>
      ${voci.map(v=>Array.isArray(v)?`<div class="fx-m-r"><span>${fq(v[0])}${v[1]}</span><span>${euro(v[2])}</span></div>`:`<div class="fx-m-s">${v}</div>`).join('')}
      <div class="fx-m-tot">${euro(t)}</div></div>`};
  const aspetta=`<div class="fx-asp">
      <div class="fx-asp-sx">
        <div class="fx-t in"><small>Se il volume d'affari ${a} è</small><b>${!inPrev&&X.VF?`<span class="fi-inc" title="Fatture già incassate. Metti il tasto in alto su &quot;previsto&quot; per scrivere il volume che pensi di fare">${euro(vaInc)}</span>`:inp('vaPrev',vaPrev,"Scrivi quanto pensi di fatturare in tutto il "+a+" (prestazioni + bollo)",'gr')}</b>${!inPrev&&X.VF?`<em>= fatture incassate a oggi</em>`:d.vaPrev!=null?`<em><button class="fi-reset" data-fis-reset title="Torna al totale delle fatture del ${a}">↺ torna alle fatture</button></em>`:`<em>= tutte le fatture del ${a}</em>`}</div>
        <div class="fx-t ${copre>=0.995?'ok':'no'}"><small>Accantonamento previsto · ${pc(percAcc)}</small><div class="fx-cop"><b>${euro(accY)}</b>${copre>=0.995?(accY-totDopo>=1?`<span class="im-st ok">avanzano ${euro(accY-totDopo)}</span>`:'<span class="im-st ok">basta</span>'):`<span class="im-st no">mancano ${euro(totDopo-accY)}</span>`}</div>
          <div class="fi-bar"><i style="width:${Math.min(100,copre*100)}%"></i>${copre<1?`<em style="left:${copre*100}%;width:${100-copre*100}%"></em>`:''}</div>
          <em>copre ${(n=>n===1||n===11||/^8/.test(String(n))?"l'":'il ')(Math.round(copre*100))}<b>${Math.round(copre*100)}%</b> · servirebbe il <b>${pc(Math.ceil(serve*1000)/1000)}</b></em></div>
      </div>
      <div class="fx-tl">
        ${mese('Giugno','',['F24',['saldo','Saldo imposta',Y.saldo],['acconti','1° acconto',Y.imposta/2],'Inarcassa · rata I',['sogg','Soggettivo',+N.d.s1||0],['integr','Integrativo',+N.d.i1||0],['mat','Maternità',+N.d.m1||0]],'giu')}
        ${mese('Settembre','',['Inarcassa · rata II',['sogg','Soggettivo',+N.d.s2||0],['integr','Integrativo',+N.d.i2||0],['mat','Maternità',+N.d.m2||0]])}
        ${mese('Novembre','',['F24',['acconti','2° acconto',Y.imposta/2]])}
        ${Y.rate>1?`<div class="fx-m"><div class="fx-m-t"><b>Dicembre</b></div><div class="fx-m-s">Inarcassa · conguaglio</div><div class="fx-m-n" style="margin-top:4px">rateizzato: ${Y.rate} rate da <b>${euro((Y.cong+Y.intCong)/Y.rate)}</b> nel ${a+2} (marzo, luglio, novembre)</div><div class="fx-m-tot">—</div></div>`:mese('Dicembre','',['Inarcassa · conguaglio',['sogg','Soggettivo',Y.congS],['integr','Integrativo',Y.congI]])}

      </div>
    </div>`;
  $('#main').innerHTML=`<div class="tq fi">
    <div class="tq-testa"><h1>Riepilogo fiscale ${a}</h1><span class="tq-conf">regime forfettario · ${inPrev?`previsto: tutte le fatture del ${a}`:`incassato: solo le fatture già incassate`} · si cambia col tasto in alto · i campi chiari si possono modificare</span></div>
    <div class="tq-kpi">${kpis}</div>
    <div class="fx">
      <section class="tq-p fx-in"><h3>${fq('sogg')} Inarcassa ${a}<small>${d.daAgg?`<a class="fi-agg" data-pag="impostazioni" title="Sono ancora le cifre del ${a-1}: aggiornale in Impostazioni">da aggiornare</a>`:`<a class="fi-mod" data-pag="impostazioni" title="Rate e aliquote si cambiano in Impostazioni">modifica in Impostazioni</a>`} · minimi nel ${a} · conguaglio nel ${a+1}</small></h3>${inar}</section>
      <section class="tq-p fx-st"><h3>${fq('imposta')} Stato · imposta sostitutiva<small>si paga con gli F24 del ${a+1}</small></h3>${stato}</section>
      <section class="tq-p fx-acc"><h3>${ico('calendario')} Cosa ti aspetta nel ${a+1}<small class="fx-tot-h">Nel ${a+1}, tra Inarcassa e Stato, paghi in tutto <b>${euro(totDopo)}</b></small></h3>${aspetta}</section>
    </div></div>`;
}
/* Paolo 19/11: il Revolut del prossimo anno parte da quello che c'è davvero oggi sul conto,
   − le uscite già previste fino a dicembre (+ versamenti previsti) + l'accantonamento dell'anno ancora da spostare */
function revPartenza(a,acc26){
  const rev=S.conti.find(c=>c.tipo==='salvadanaio'), o=new Date(), mOra=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?12:0);
  if(!rev||!mOra)return {v:acc26,reale:false,acc26};
  const R=saldiMensili(a,true), P=saldiMensili(a,false), oggi=R[mOra][rev.id]||0, fine=P[12][rev.id]||0;
  const prev=movScen().filter(x=>annoDi(x.data)===a&&!x.ok);
  const usc=prev.filter(x=>!x.giro&&x.conto===rev.id).reduce((s,x)=>s+x.eur,0);
  const vers=prev.filter(x=>x.giro&&x.verso===rev.id).reduce((s,x)=>s+x.eur,0)-prev.filter(x=>x.giro&&x.conto===rev.id).reduce((s,x)=>s+x.eur,0);
  const spost=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.verso===rev.id).reduce((s,x)=>s+x.eur,0), cop=Object.entries(S.accCoperti||{}).filter(([k])=>+k.split('-')[0]===a).reduce((s,[,v])=>s+(+v||0),0), daSp=Math.max(0,acc26-spost-cop+accSceltiDiff(a));
  const uscL=[...new Set(prev.filter(x=>!x.giro&&x.conto===rev.id).map(x=>(x.det||'').trim().toLowerCase()).filter(Boolean))];
  return {v:fine+daSp,reale:true,oggi,fine,usc,vers,spost,cop,daSp,acc26,uscL,mOra,nome:rev.nome||'Revolut'};
}
function revPartenzaTesto(R,a){const e=v=>euro(Math.abs(v));
  if(!R.reale)return `parte da ${euro(R.v)} accantonati sul fatturato ${a}`;
  return `parte da ${euro(R.v)}: oggi sul ${esc(R.nome)} ${euro(R.oggi)}`+(R.usc>0.5?`, − ${e(R.usc)} di uscite previste entro dicembre`:R.usc<-0.5?`, + ${e(R.usc)} di entrate previste entro dicembre`:'')
    +(Math.abs(R.vers)>0.5?`, ${R.vers>0?'+':'−'} ${e(R.vers)} di giroconti previsti`:'')+(R.daSp>0.5?`, + ${e(R.daSp)} di accantonamento ${a} ancora da spostare`:'')}
/* ---- Previsione anno prossimo: si aggiorna da sola ---- */
function datiPrevisione(a,vaX){
  // Paolo 11/11 sera: il 2027 si costruisce dalle spese ↻ e dalle stime del 2026; le entrate le ipotizza lui;
  // il fatturato 2026 (effettivo ad oggi o previsto) decide Inarcassa e tasse del 2027 e quanto c'è sul Revolut.
  const N=a+1, M=[1,2,3,4,5,6,7,8,9,10,11,12], VF=vaFatture(a);
  const va26=vaX!=null?vaX:VF?VF.va:0, acc26a=VF&&VF.va>0.5?va26*VF.acc/VF.va:0, R0=revPartenza(a,acc26a), acc26=R0.v;
  const perc=S.impostazioni.accantonamento[N]??S.impostazioni.accantonamento[a]??0.25;
  const FISC=new Set(['inarcassa','tasse stato']), r=()=>Array(13).fill(0), fisAuto=x=>x.auto||/F24|INARCASSA|ACCONTO|SALDO|CONGUAGLIO|RATA/i.test(x.det||'');
  const mov=S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro&&!x.fat);
  const cats={}, nuova=(id,b)=>cats[id]||(cats[id]={id,b,rip:r(),tutto:r(),nRip:0,nAltri:0});
  for(const x of mov){const b=bollaMov(x);if(!['fisse','variabili','fiscali'].includes(b))continue;
    if(FISC.has(x.cat)){if(x.rip&&!fisAuto(x)){const c=nuova(x.cat,b);c.rip[meseDi(x.data)]+=x.eur;c.nRip++}continue}
    const c=nuova(x.cat,b),k=meseDi(x.data);if(x.rip){c.rip[k]+=x.eur;c.nRip++}else{c.tutto[k]+=x.eur;c.nAltri++}}
  const fisRip={};
  for(const c of Object.values(cats)){
    if(FISC.has(c.id)){fisRip[c.id]=c;delete cats[c.id];continue}
    const altri=c.tutto.reduce((s,v)=>s+v,0);
    if(c.b==='fisse'){c.come=c.nRip?'rip':'stima';c.media=0;c.mesi=M.reduce((o,m)=>(o[m]=c.rip[m]+(c.nRip?0:c.tutto[m]),o),r())}
    else{c.come='media';c.media=altri/12;c.mesi=M.reduce((o,m)=>(o[m]=c.rip[m]+c.media,o),r())}
  }
  {const TV=[0,1,2,3,4,5,6,7,8,9,10,11,12].map(m=>m?tettoMese(N,m):null), CV=Object.values(cats).filter(c=>c.b==='variabili'), copM=coppiaMedia(a);
   if(TV.some(v=>v!=null))M.forEach(m=>{if(TV[m]==null)return;const rip=CV.reduce((s,c)=>s+c.rip[m],0), med=CV.reduce((s,c)=>s+c.media,0), f=med>0.005?Math.max(0,TV[m]+copM-rip)/med:0; // tetto + spese di coppia (fuori dal tetto, Paolo 15/11)
     CV.forEach(c=>{c.tetto=true;c.mesi[m]=c.rip[m]+c.media*f})})}
  const OV=((S.previsione||{})[N])||{}, applica=c=>{c.stima=c.mesi.slice();c.ov=r().map(()=>false);const o=OV[c.id]||{};for(const m in o){if(m[0]==='r'||m[0]==='x')continue;c.mesi[+m]=+o[m];c.ov[+m]=true}c.tot=c.mesi.reduce((s,v)=>s+v,0)};
  Object.values(cats).forEach(applica);
  // entrate: solo quelle segnate ↻ (le altre le scrivi tu)
  const ent={};S.categorie.filter(k=>bollaDi(k.id)==='entrate').forEach(k=>ent[k.id]={id:k.id,mesi:r(),come:'rip'});
  for(const x of mov){if(bollaMov(x)!=='entrate'||!x.rip)continue;const c=ent[x.cat]||(ent[x.cat]={id:x.cat,mesi:r(),come:'rip'});c.mesi[meseDi(x.data)]+=-x.eur}
  Object.values(ent).forEach(applica);
  const L=Object.values(cats), som=b=>{const v=r();L.filter(c=>c.b===b).forEach(c=>M.forEach(m=>v[m]+=c.mesi[m]));return v};
  const fisse=som('fisse'), vari=som('variabili'), att=som('fiscali');
  const pag=pagamentiFisc(N,va26), fisCat={};['inarcassa','tasse stato'].forEach(id=>{const c={id,mesi:r(),rip:fisRip[id]?fisRip[id].rip:r()};pag.filter(x=>x.cat===id).forEach(x=>c.mesi[meseDi(x.data)]+=x.eur);M.forEach(m=>c.mesi[m]+=c.rip[m]);applica(c);fisCat[id]=c});
  const fis=r();Object.values(fisCat).forEach(c=>M.forEach(m=>fis[m]+=c.mesi[m]));
  const totE=r();Object.values(ent).forEach(c=>M.forEach(m=>totE[m]+=c.mesi[m]));
  const sT=v=>v.reduce((s,x)=>s+x,0), lordo=sT(totE), acc=lordo*perc, tAtt=sT(att), netto=lordo-acc, giorni=sT(fisse)+sT(vari);
  return {fisCat,ent:Object.values(ent),a,N,va:lordo,va26,acc26,acc26a,R0,vaA:VF?VF.va:0,lordo,perc,acc,totE,L,fisse,vari,att,fis,pag,tAtt,netto,giorni,tFis:sT(fis),scala:1,nRip:L.reduce((s,c)=>s+c.nRip,0)};
}

// volume d'affari della previsione: 'eff' = fatture dell'anno in corso, 'prev' = quello scritto da Paolo
function pvBase(){return UI.prevBase==='prev'?'prev':'eff'}
function pvVaEff(a){const VF=vaFatture(a);return VF?VF.inc:0} // incassato a oggi (Paolo 12/11: un solo tasto per tutta l'app)
function pvVaPrev(a){const F=(S.fiscale||{})[a];if(F&&F.vaPrev!=null)return +F.vaPrev;const VF=vaFatture(a);return VF?VF.va:0}
function pvVaX(N){return pvBase()==='prev'?pvVaPrev(N-1):pvVaEff(N-1)}
function pvSwitch(D){return ''} // il tasto incassato/previsto ora è nella barra in alto