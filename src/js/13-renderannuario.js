function annuarioTab(){ // Paolo 25/12: l'Annuario è la metà destra del Riepilogo fiscale (solo la tabella)
  const oggi=new Date().getFullYear(), F=S.fiscale||{}, C=crescitaMinimi(oggi), va=acVaSel(oggi);
  let va27=0;try{va27=datiPrevisione(oggi,pvVaX(oggi+1)).va||0}catch(e){}
  C.daPrev=va27>0.5;
  // Paolo 2/1/2027: a inizio anno la Previsione dell'anno dopo è ancora vuota e l'incassato è quasi zero:
  // la stima usa allora il volume della Previsione dell'anno in corso (fatta sull'anno prima), poi il volume dell'anno prima
  let vaBase=va;C.base='cor';
  if(!C.daPrev&&va<0.5){let vp=0;try{vp=datiPrevisione(oggi-1,pvVaX(oggi)).va||0}catch(e){}
    if(vp>0.5){vaBase=vp;C.base='prevCor'}else{const P=fiscoAnno(oggi-1);if(P&&P.va>0.5){vaBase=P.va;C.base='prima'}}}
  // anno in corso ancora senza fatture: la colonna mostra la stima (e lo dice)
  C.corStima=va<0.5&&C.base!=='cor';
  // l'anno dopo non esiste ancora nei dati fiscali: colonna di stima provvisoria, copiata dall'anno in corso (non salvata)
  const finto=!F[oggi+1]&&F[oggi];if(finto)S.fiscale[oggi+1]={...F[oggi],va:null,vaPrev:null,o:{stima:1},daAgg:false};
  FIS_OVR={va:{[oggi]:C.corStima?vaBase:va,[oggi+1]:C.daPrev?va27:vaBase},min:F[oggi+1]&&(F[oggi+1].o||{}).stima?{[oggi+1]:1+C.g}:{}};
  try{return annuarioTab0(C)}finally{FIS_OVR=null;if(finto)delete S.fiscale[oggi+1]}
}
function annuarioTab0(CM){
  const oggi=new Date().getFullYear();
  const AA=Object.keys(S.fiscale||{}).map(Number).filter(y=>y<=oggi).sort((x,y)=>x-y).map(y=>fiscoAnno(y)).filter(Z=>Z&&(Z.va>0.5||Z.a===oggi)); // l'anno in corso c'è sempre, anche a gennaio
  const Z27=AA.some(Z=>Z.a===oggi)?fiscoAnno(oggi+1):null;
  if(!AA.length)return '<p class="fi-nota">Non ci sono ancora anni con il volume d\'affari.</p>';
  const pc=v=>numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')+'%';
  const n2=v=>numIt(Math.round(v*100)/100);
  const tasse=Z=>Z.saldo+Z.imposta, tot=Z=>Z.inarcassa+Z.imposta;
  // per cassa: nell'anno si pagano i minimi dell'anno, il conguaglio e le tasse dell'anno prima (o le rate del conguaglio di due anni prima)
  const FA=y=>fiscoAnno(y);
  const cassa=Z=>{const P1=FA(Z.a-1),P2=FA(Z.a-2);return Z.minimi+(P1&&P1.va>0.5?(P1.rate>1?0:P1.cong)+P1.saldo+P1.imposta:0)+(P2&&P2.va>0.5&&P2.rate>1?P2.cong+P2.intCong:0)};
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
  const tit27=Z27?`Stima: ${CM.daPrev?`volume d'affari dalle entrate della Previsione anno prossimo`:(CM.base==='prevCor'?`nella Previsione ${oggi+1} non ci sono ancora entrate: volume d'affari della Previsione ${oggi}`:CM.base==='prima'?`volume d'affari uguale al ${oggi-1}`:`nella Previsione anno prossimo non ci sono ancora entrate ${oggi+1}: volume d'affari uguale al ${oggi}`)}; minimi Inarcassa ${CM.g?`+${pcG(CM.g)}% (media degli aumenti ${CM.da}–${CM.a})`:'come il '+oggi}; aliquote del ${oggi+1} come nel Riepilogo fiscale`:'';
  const tab=`<div class="ac-scroll" onscroll="this.classList.toggle('mosso',this.scrollLeft>0)"><div class="ac-tab" style="--ny:${AT.length}">
    <div class="r hh"><span>importi in €</span>${AT.map(Z=>`<span class="n y ${Z.a===oggi?'cor':Z.a>oggi?'fut':''}${Z.a===S.anno?' sel':''}" data-fis-anno="${Z.a}" title="${Z.a>oggi?esc(tit27)+' · ':''}Mostra a sinistra il ${Z.a}"><b>${Z.a}</b>${Z.a===oggi?`<small>${CM.corStima?'stima':pvBase()==='prev'?'previsto':'incassato'}</small>`:Z.a>oggi?`<small>${CM.daPrev?'dalla Previsione':CM.base==='prevCor'?'Previsione '+oggi:CM.base==='prima'?'volume come '+(oggi-1):'volume come '+oggi}${CM.g?' · minimi +'+pcG(CM.g)+'%':''}</small>`:''}</span>`).join('')}</div>
    ${righe.map(r=>r[0]==='h'?`<div class="sez"><span>${r[1]}</span></div>`:`<div class="r ${r[0]}" ${(r[3]||{}).k?`style="--c:${r[3].k}"`:''}><span class="nm">${(r[3]||{}).q?fq(r[3].q):''}${(r[3]||{}).cod?`<i class="cod">${r[3].cod}</i>`:''}${r[1]}${(r[3]||{}).nota?`<small>${r[3].nota}</small>`:''}</span>${AT.map(Z=>cella(r,Z)).join('')}</div>`).join('')}
  </div></div>`;
  return tab;
}
function renderFiscale(){
  const a=S.anno;let X=fiscoAnno(a);
  // Paolo 2/1/2027: finché l'anno non ha fatture, si parte dagli importi della Previsione di quell'anno
  let vpA=0;try{vpA=datiPrevisione(a-1,pvVaX(a)).va||0}catch(e){}
  const daPrevA=!!X&&!X.VF&&X.va<0.5&&vpA>0.5;if(daPrevA)X=fiscoAnno(a,0,vpA);
  if(!X){$('#main').innerHTML=fisPagina(a,`<section class="tq-p"><p>Mancano i dati fiscali del ${a}: le rate minime di Inarcassa e le aliquote.</p><p><button class="btn" data-fis-crea="${a}">Crea il ${a} con le cifre del ${a-1}</button></p></section>`,'');return}
  const d=X.d, P=fiscoAnno(a-1), N=fiscoAnno(a+1)||X, pc=v=>numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')+'%';
  let O=X.VF?fiscoAnno(a,0,X.VF.inc):X; // ad oggi: solo le fatture incassate (il forfettario conta gli incassi)
  // tasto in alto (Paolo 12/11): in grande lo scenario scelto, sotto l'altro
  const inPrev=pvBase()==='prev', altW=inPrev?'incassato':'previsto';
  if(X.VF){const Xp=fiscoAnno(a,0,pvVaPrev(a)), Oi=O; O=inPrev?Xp:Oi; X=inPrev?Oi:Xp;}
  const LF=X.VF?datiFatture(a):[], accOggi=LF.filter(x=>x.inc).reduce((s,x)=>s+x.c.accant,0), accPrev=X.VF?X.VF.acc:0, lordo=X.VF?X.VF.lordo:0;
  const spostato=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.ok&&isAcc(x)).reduce((s,x)=>s+x.eur,0);
  const percAcc=S.impostazioni.accantonamento[a]??0.25, percDopo=S.impostazioni.accantonamento[a+1];
  // scenario: volume d'affari previsto (si può cambiare)
  const va0=(fiscoAnno(a)||X).va, vaPrev=d.vaPrev!=null?+d.vaPrev:va0>0.5?va0:vpA, vaInc=X.VF?X.VF.inc:vaPrev, vaY=inPrev||!X.VF||vaInc<0.5?vaPrev:vaInc, Y=fiscoAnno(a,0,vaY), lordoY=vaY*(1+(S.impostazioni.aliquote.integrativo||0.04));
  const dopo=[['sogg',N.sm,'minimi '+(a+1)],['integr',N.im,'minimi '+(a+1)],['mat',N.mt,'minimi '+(a+1)],...(Y.rate>1?[]:[['sogg',Y.congS,'conguaglio '+a],['integr',Y.congI,'conguaglio '+a]]),['saldo',Y.saldo,'giugno '+(a+1)],['acconti',Y.imposta,'giugno e novembre '+(a+1)]];
  const totDopo=dopo.reduce((s,x)=>s+x[1],0), serve=lordoY?totDopo/lordoY:0, extraAcc=Math.max(0,spostato-accOggi), accY=(!inPrev&&X.VF?accOggi:d.vaPrev!=null?lordoY*percAcc:accPrev)+extraAcc, copre=totDopo?accY/totDopo:0;
  const inp=(k,v,tip,cls)=>`<input class="fi-in ${cls||''}" data-fis="${k}" value="${numIt(v)}" inputmode="decimal" title="${esc(tip||'')}">`;
  const inpP=(k,v,tip)=>`<span class="fi-pc"><input class="fi-in" data-fis="${k}" data-pc="1" value="${numIt(v*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1')}" inputmode="decimal" title="${esc(tip||'')}"><i>%</i></span>`;
  const nome=k=>FIS_NOME[k].replace('Inarcassa ','').replace(/^./,c=>c.toUpperCase());
  const cel=v=>Math.abs(v)<0.005?'<span class="n gr">—</span>':`<span class="n">${euro(v)}</span>`;
  // Paolo 25/12: una pagina sola. A sinistra Inarcassa, Stato e Cosa ti aspetta (condensati), a destra l'Annuario.
  // Inarcassa dell'anno: una riga per voce
  const rI=(k,al,k1,k2,min,cg,tip)=>`<div class="r" style="--c:${FIS_COL[k]}" title="${esc(tip||'')}"><span class="nm">${fq(k)}${nome(k)}</span><span class="n gr">${al}</span><span class="n" title="rata I ${euro(+d[k1]||0)} + rata II ${euro(+d[k2]||0)}">${euro(min)}</span>${cg==null?'<span class="n gr">—</span>':`<span class="n">${euro(cg)}</span>`}<span class="n fo">${euro(min+(cg||0))}</span></div>`;
  const inar=`<div class="fs-tab fs-in5" style="flex-grow:5">
      <div class="r h"><span></span><span class="n">aliquota</span><span class="n">minimi ${a}</span><span class="n">conguaglio</span><span class="n">totale</span></div>
      ${rI('sogg',pc(d.aS),'s1','s2',X.sm,O.congS,`${pc(d.aS)} del reddito professionale (${euro(O.red)}) meno i minimi`)}
      ${rI('integr','4%','i1','i2',X.im,O.congI,`4% del volume d'affari (${euro(O.va)}) meno i minimi`)}
      ${rI('mat','','m1','m2',X.mt,null)}
      <div class="r tot"><span class="nm">Totale Inarcassa ${a}</span><span></span><span class="n">${euro(X.minimi)}</span><span class="n">${euro(O.cong)}</span><span class="n">${euro(O.inarcassa)}</span></div>
    </div>`;
  // Stato: righe della dichiarazione (gli F24 sono in Cosa ti aspetta)
  const lm=(cod,nm,v,o={})=>`<div class="r ${o.cls||''}" ${o.k?`style="--c:${FIS_COL[o.k]}"`:''} ${o.tip?`title="${esc(o.tip)}"`:''}><span class="nm">${cod?`<i class="cod">${cod}</i>`:'<i class="cod vuoto"></i>'}${nm}${o.nota?`<small>${o.nota}</small>`:''}</span><span class="n">${o.txt??euro(v)}</span></div>`;
  const stato=`<div class="fs-tab fs-st" style="flex-grow:6">
      ${lm('LM034','Reddito lordo',O.red,{nota:pc(S.impostazioni.aliquote.reddito||0.78)+" del volume d'affari "+euro(O.va)})}
      ${lm('LM035','Contributi previdenziali',O.lm035,{nota:'Inarcassa pagata nel '+a,tip:X.d.o.lm035!=null?'Scritto a mano (come nel foglio)':`Soggettivi minimi ${euro(X.sm)} + maternità ${euro(X.mt)} + conguaglio soggettivo del ${a-1} ${euro(P?P.congS:0)}`})}
      ${lm('LM036','Reddito netto',O.lm036,{nota:'aliquota '+pc(d.aI)})}
      ${lm('LM039','Imposta sostitutiva',O.imposta,{cls:'ev',k:'imposta'})}
      ${lm('LM045','Acconti versati',O.acconti,{nota:'giugno e novembre '+a})}
      ${lm(O.saldo>=0?'LM046':'LM047',O.saldo>=0?'Imposta a debito':'Imposta a credito',Math.abs(O.saldo),{cls:'ev',k:'saldo'})}
    </div>`;
  // Cosa ti aspetta: voci x mesi
  const rt=Y.rate>1, M4=['Giugno','Settembre','Novembre','Dicembre'];
  const vociA=[['saldo','F24 · saldo imposta',[Y.saldo,0,0,0]],['acconti','F24 · acconti',[Y.imposta/2,0,Y.imposta/2,0]],
    ['sogg','Soggettivo',[+N.d.s1||0,+N.d.s2||0,0,rt?0:Y.congS]],['integr','Integrativo',[+N.d.i1||0,+N.d.i2||0,0,rt?0:Y.congI]],['mat','Maternità',[+N.d.m1||0,+N.d.m2||0,0,0]]];
  const totM=M4.map((_,i)=>vociA.reduce((s,v)=>s+v[2][i],0));
  const asp=`<div class="fs-asp">
      <div class="fs-va"><small>Se il volume d'affari ${a} è</small><b>${!inPrev&&X.VF&&vaInc>0.5?`<span class="fi-inc" title="Fatture già incassate. Metti il tasto in alto su &quot;previsto&quot; per scrivere il volume che pensi di fare">${euro(vaInc)}</span>`:inp('vaPrev',vaPrev,"Scrivi quanto pensi di fatturare in tutto il "+a+" (prestazioni + bollo)",'gr')}</b><em>${!inPrev&&X.VF&&vaInc>0.5?'':d.vaPrev==null&&va0<0.5&&vpA>0.5?'dalla Previsione '+a:d.vaPrev!=null?`<button class="fi-reset" data-fis-reset title="Torna al totale delle fatture del ${a}">↺ torna alle fatture</button>`:''}</em></div>
      <div class="fs-acc ${copre>=0.995?'ok':'no'}"><div class="fs-acc-t"><small>Accantonamento ${pc(percAcc)}</small><b>${euro(accY)}</b></div>
        <div class="fi-bar"><i style="width:${Math.min(100,copre*100)}%"></i>${copre<1?`<em style="left:${copre*100}%;width:${100-copre*100}%"></em>`:''}</div>
        <em>${copre>=0.995?(accY-totDopo>=1?`<b class="ok">avanzano ${euro(accY-totDopo)}</b>`:'<b class="ok">basta</b>'):`<b class="no">mancano ${euro(totDopo-accY)}</b>`} · copre ${(n=>n===1||n===11||/^8/.test(String(n))?"l'":'il ')(Math.round(copre*100))}<b>${Math.round(copre*100)}%</b> · servirebbe il <b>${pc(Math.ceil(serve*1000)/1000)}</b></em></div>
    </div>
    <div class="fs-tab fs-mesi" style="flex-grow:7">
      <div class="r h"><span></span>${M4.map(m=>`<span class="n">${m}</span>`).join('')}<span class="n">totale</span></div>
      ${vociA.map(([k,nm,v])=>`<div class="r"><span class="nm">${fq(k)}${nm}</span>${v.map(cel).join('')}<span class="n fo">${euro(v.reduce((s,x)=>s+x,0))}</span></div>`).join('')}
      <div class="r tot"><span class="nm">Totale del mese</span>${totM.map(v=>`<span class="n">${euro(v)}</span>`).join('')}<span class="n">${euro(totDopo)}</span></div>
      ${rt?`<div class="sep">Conguaglio Inarcassa ${a} rateizzato: ${Y.rate} rate da <b>${euro((Y.cong+Y.intCong)/Y.rate)}</b> nel ${a+2} (marzo, luglio, novembre)</div>`:''}
    </div>`;
  const sx=`<div class="fs-sx">
      <section class="tq-p fs-p fs-p-anno" style="flex-grow:11"><h3>${ico('calendario')} Il ${a}<small class="fx-tot-h">in tutto <b>${euro(O.inarcassa+O.imposta)}</b></small></h3>
        <div class="fs-kpi">
          <div class="fs-k" style="--c:${FIS_COL.sogg}"><small>Inarcassa</small><b>${euro(O.inarcassa)}</b><em title="minimi ${euro(X.minimi)} + conguaglio ${euro(O.cong)}">minimi e conguaglio</em></div>
          <div class="fs-k" style="--c:${FIS_COL.imposta}"><small>Imposta sostitutiva</small><b>${euro(O.imposta)}</b><em>${O.saldo>=0?'a debito':'a credito'} ${euro(Math.abs(O.saldo))}</em></div>
          <div class="fs-k"><small>Sul volume d'affari</small><b>${O.va?pc(Math.round((O.inarcassa+O.imposta)/O.va*1000)/1000):'—'}</b><em>volume ${euro(O.va)}</em></div>
        </div>
        <div class="fs-sub">${fq('sogg')} Inarcassa ${a}<span>${d.daAgg?`<a class="fi-agg" data-pag="impostazioni" title="Sono ancora le cifre del ${a-1}: aggiornale in Impostazioni">da aggiornare</a>`:`<a class="fi-mod" data-pag="impostazioni" title="Rate e aliquote si cambiano in Impostazioni">modifica in Impostazioni</a>`}</span></div>${inar}
        <div class="fs-sub">${fq('imposta')} Stato · imposta sostitutiva</div>${stato}
      </section>
      <section class="tq-p fs-p fs-p-asp" style="flex-grow:7"><h3>${ico('calendario')} Cosa ti aspetta nel ${a+1}<small class="fx-tot-h">in tutto <b>${euro(totDopo)}</b></small></h3>${asp}</section>
    </div>`;
  $('#main').innerHTML=fisPagina(a,sx,`regime forfettario · ${inPrev?`previsto: tutte le fatture del ${a}`:`incassato: solo le fatture già incassate`} · i campi chiari si possono modificare`);
  const sc=$('.ac-scroll');if(sc&&sc.scrollWidth>sc.clientWidth+1)$('.ac-scorri').hidden=false;
}
function fisPagina(a,sx,conf){
  const oggi=new Date().getFullYear();
  return `<div class="tq fsc">
    <div class="tq-testa"><h1>Riepilogo fiscale ${a}</h1></div>
    <div class="fs-due">${sx}
      <section class="tq-p fs-ann"><h3>${ico('anno')} Annuario contributi<small title="Per competenza · il ${oggi+1} è una stima · clicca un anno per vederlo a sinistra"><span class="ac-scorri" hidden>scorri a destra →</span></small></h3>${annuarioTab()}</section>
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
  const spost=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.verso===rev.id&&!dalMese(x)).reduce((s,x)=>s+x.eur,0), cop=Object.entries(S.accCoperti||{}).filter(([k])=>+k.split('-')[0]===a).reduce((s,[,v])=>s+(+v||0),0), daSp=Math.max(0,acc26-spost-cop+accSceltiDiff(a));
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