function renderHomeB0(){ // Home a tre colonne fino al 1/12/2026
  const X=h3Dati(), {e0,m,a,resta,D,lim,B}=X, Y=h3Anno(X), nM=MESI[m-1];
  const pil=(t,c)=>`<div class="h3-pil ${c}"><span>${t}</span></div>`;
  const k3=`<div class="h3-k3">${h3K('k-e','entrate','Entrate',e0(B.entrate.pag),B.accant>0.5?`accant. ${e0(B.accant)}`+(B.entrate.prv>0.5?` · + ${e0(B.entrate.prv)} attese`:''):B.entrate.prv>0.5?`+ ${e0(B.entrate.prv)} attese`:'incassate')}${h3K('k-s','variabili','Spese',e0(X.tF+X.tV),'fisse + variabili')}${X.corr?h3Budget(X):D.completo?h3K('k-nero','salvadanaio',resta>=-0.5?'Restano':'Sfori di',e0(Math.abs(resta)),`di ${e0(lim)} stipendio`+h3Tetto(X),`data-perche="${m}"`):h3K('k-a','netto','Stipendio','—','manca il trim. prima')}</div>`;
  const kA1=`<div class="h3-k2 h3-r2 h3-cA">${h3K('k-vol','fattura','Fatturato',e0(Y.vol),Y.sTxt)}${h3K('k-net','netto','Netto',e0(Y.netto),'tolto accantonamento')}</div>`;
  const kA2=`<div class="h3-k2 h3-r3 h3-cA">${h3K('k-a','salvadanaio','Accantonato',e0(Y.spo),`<span class="tq-d ${Y.spo>=Y.acc-0.5?'ok':'no'}">${Y.acc?Math.round(Y.spo/Y.acc*100):100}%</span> di ${e0(Y.acc)}`)}${h3K(Y.ris<-0.5?'k-s':'k-r2','oggi','Risparmio dell\'anno',e0(Y.ris),'stipendio − spese, finora')}</div>`;
  // Paolo 13/11: colonna del mese e colonna dell'anno su una griglia comune, i bordi dei box coincidono
  $('#main').innerHTML=`<div class="tq hm2 h3 h3B">${h3Saluto(X)}
    <div class="h3-col3 h3-g">
      ${pil('Giorno per giorno','oggi h3-c1')}${pil(nM[0].toUpperCase()+nM.slice(1),'mese h3-c2')}${pil('Il '+a,'anno h3-cA')}
      <div class="h3-c h3-sx">
        <section class="tq-p h3-calp">${h3Tit(`${ico('calendario')} Calendario di ${nM}`,'calendario','Calendario')}${h3MiniCal(X)}</section>
        <section class="tq-p cl-ag h3-ag">${h3Tit(`${ico('calendario')} Cosa ti aspetta`,'calendario','Calendario')}${h3Agenda(X,45)}</section></div>
      <div class="h3-k3 h3-r2 h3-c2">${k3.slice(k3.indexOf('>')+1,-6)}</div>
      <section class="tq-p h3-c2 h3-conti"><h3>${ico('conto')} I tuoi conti oggi</h3>${h3Torta(X)}</section>
      <section class="tq-p hm-vocip h3-c2 h3-r5 h3-bb bb-A">${h3Tit(`${ico('variabili')} Voce per voce`,'movimenti','Movimenti')}${h3Voci(X,'spese').replace(/<span>Spese (variabili|fisse|per attività|di coppia)<\/span>/g,(s,x)=>`<span>${x==='per attività'?'Attività':x[0].toUpperCase()+x.slice(1)}</span>`)}</section>
      ${kA1}${kA2}
      <section class="tq-p h3-cA h3-r4">${h3Tit(`${ico('anno')} Trimestre per trimestre`,'trimestre','Trimestre')}<div class="h3-qh"><span></span><span>stipendio <i class="st"></i> spese <i class="sp"></i></span><span></span><span>risparmio</span></div>${h3Trim(X)}</section>
      <section class="tq-p h3-cats h3-cA h3-r5">${h3Tit(`${ico('variabili')} Dove vanno i soldi`,'anno','Anno')}<div class="hm-cats">${h3Cats(X,6)}</div></section>
    </div></div>`;
  h3Fit();
}
// ---- Home semplice (Paolo 1/12/2026) ----
const eE=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,'');
function budCard(X,oriz){const P=budStip(X.a,X.m), q=`${X.a}-${Math.ceil(X.m/3)}`, nm=MESI[X.m-1];
  if(P.T==null||!P.completo)return `<section class="tq-p h4-bud"><h3>${ico('salvadanaio')} Budget di ${nm}</h3><p>Non hai ancora fissato il budget. <button class="btn piccolo" data-tb-tet="${q}">Fissa il budget</button></p></section>`;
  const base=Math.max(0,P.base), usS=Math.min(P.sp,base), usR=Math.max(0,Math.min(P.sp-base,P.ext)), over=P.rim<-0.5;
  const rS=base-usS, rR=P.ext-usR;
  const riga=(cls,tit,sub,tot,us,resta,fin)=>`<div class="h4-r ${cls}"><div class="h4-rt"><span><b>${tit}</b><small>${sub}</small></span><span class="h4-rv">${fin?'<em>finito</em>':`<b>${eE(resta)}</b><small>restano</small>`}</span></div><i class="h4-bar"><i style="width:${tot>0?Math.min(100,us/tot*100):0}%"></i></i><small class="h4-us">${us>0.5?`usati ${eE(us)} di ${eE(tot)}`:`${eE(tot)}, non ancora toccati`}</small></div>`;
  const r1=riga('st','1 · Dallo stipendio',`stipendio ${eE(P.stip-P.agg)}${P.agg>0.5?' + '+eE(P.agg)+' da altri conti':''} − fisse ${eE(P.fisse)}`,base,usS,rS,rS<0.5&&P.sp>0);
  const r2=P.ext>0.5?riga('ri','2 · Poi dai risparmi',rS>0.5?'li tocchi quando lo stipendio è finito':'stai usando i risparmi',P.ext,usR,rR,rR<0.5&&usR>0):'';
  if(oriz==='mese') return `<section class="tq-p h4-bud oriz mese ${over?'no':''}" data-tb-tet="${q}"><div class="h4-bt"><small>${ico('salvadanaio')} Puoi ancora spendere</small><b>${over?'− '+eE(-P.rim):eE(P.rim)}</b><span>budget ${eE(P.T0)}${P.agg>0.5?' + '+eE(P.agg)+' da altri conti':''} − spese fatte ${eE(P.sp)}</span></div><div class="h4-rr col">${r1}${r2}</div><div class="h4-mt sc">${meseTiles(X)}</div></section>`;
  return `<section class="tq-p h4-bud ${over?'no':''} ${oriz===true?'oriz':''} ${oriz==='stretto'?'oriz col2':''}" data-tb-tet="${q}" title="Clicca per cambiare il budget">
    <div class="h4-bt"><small>${ico('salvadanaio')} Questo mese puoi ancora spendere</small><b>${over?'− '+eE(-P.rim):eE(P.rim)}</b><span>budget ${eE(P.T0)}${P.agg>0.5?' + '+eE(P.agg)+' da altri conti':''} − spese fatte ${eE(P.sp)}</span></div>
    <div class="h4-rr">${r1}${r2}${over?`<p class="h4-over">Hai superato il budget di ${eE(-P.rim)}</p>`:''}</div></section>`}
function meseTiles(X){const {B,e0}=X, dp=X.F.prv+X.V.prv, carte=X.conti.filter(r=>r.carta).reduce((t,r)=>t+r.cifra,0);
  const t=(ic,tit,v,sub,att)=>`<div class="h4-m m-${ic}" ${att||''}><small>${ico(ic)}${tit}</small><b>${v}</b><span>${sub}</span></div>`;
  return t('entrate','Entrate',e0(B.entrate.pag),B.entrate.prv>0.5?`+ ${e0(B.entrate.prv)} attese`:'incassate')+t('variabili','Spese',e0(X.tF+X.tV),'fisse + variabili')+t('calendario','Da pagare',e0(dp),dp>0.5?'segnate, non pagate':'niente')+t('conto','Carte Unicredit',e0(carte),`escono a ${MESI[X.m%12]}`)}
function contiCard(X){return `<section class="tq-p h4-conti"><h3>${ico('conto')} I tuoi conti oggi</h3>${X.conti.map(r=>`<div class="h4-c" style="--b:${r.c.colore}"><i></i><span>${esc(r.tit.replace(/<[^>]+>/g,''))}</span><b class="${r.cifra<-0.5?'neg':''}">${euro(r.cifra)}</b></div>`).join('')}<div class="h4-c tot"><span>In tutto</span><b>${euro(X.tuoi)}</b></div></section>`}
function mesePill(X){const {B,e0}=X;return `<div class="h4-mm"><span>${ico('entrate')} Entrate di ${MESI[X.m-1]} <b>${e0(B.entrate.pag)}</b>${B.entrate.prv>0.5?` <small>+ ${e0(B.entrate.prv)} attese</small>`:''}</span><span>${ico('variabili')} Spese <b>${e0(X.tF+X.tV)}</b> <small>fisse + variabili</small></span></div>`}
function renderHomeB(){ // Paolo 1/12/2026: Home semplice: fascia budget (prima stipendio, poi risparmi) + Dicembre | calendario | prossime spese | il 2026 + conti
  const X=h3Dati(), nM=MESI[X.m-1];
  const cal=`<section class="tq-p h3-calp h4-cal">${h3Tit(`${ico('calendario')} Calendario di ${nM}`,'calendario','Calendario')}${h3MiniCal(X)}</section>`;
  const ag=`<section class="tq-p cl-ag h3-ag h4-ag">${h3Tit(`${ico('calendario')} Prossime spese`,'calendario','Calendario')}${h3Agenda(X,45).replace(/<button class="cl-r ob-prom[\s\S]*?<\/button>/,'')}</section>`;
  let body;
  {const Y=h3Anno(X), e0=X.e0, t=(cls,tit,v,sub)=>`<div class="h4-t ${cls}"><small>${tit}</small><b>${v}</b><span>${sub}</span></div>`;
    const anno=`<section class="tq-p h4-anno">${h3Tit(`${ico('anno')} Il ${X.a}`,'anno','Anno')}<div class="h4-tt">${t('k-vol','Fatturato',e0(Y.vol),Y.sTxt)}${t('k-net','Netto',e0(Y.netto),'tolto accantonamento')}${t('k-a','Accantonato',e0(Y.spo),`${Y.acc?Math.round(Y.spo/Y.acc*100):100}% di ${e0(Y.acc)}`)}${t(Y.ris<-0.5?'k-s':'k-r2','Risparmio',e0(Y.ris),'stipendio − spese, finora')}</div></section>`;
    const banda=`<div class="h4-band E">${budCard(X,'stretto')}<section class="tq-p h4-mese"><h3>${ico('calendario')} ${MESI[X.m-1][0].toUpperCase()+MESI[X.m-1].slice(1)}</h3><div class="h4-mt">${meseTiles(X)}</div></section></div>`;
    body=`<div class="h4 h4D">${banda}<div class="h4-giu3">${cal}${ag}<div class="h4-dx">${anno}${contiCard(X)}</div></div></div>`}
  $('#main').innerHTML=`<div class="tq hm2 h3 h4w">${h3Saluto(X)}${body}</div>`;h3Fit()}
function h3Fit(){requestAnimationFrame(()=>{fitCal();h3FitAg()});setTimeout(()=>{fitCal();h3FitAg()},250)}
function h3FitAg(){document.querySelectorAll('.h3 .tq-p').forEach(p=>{const L=[...p.querySelectorAll('.cl-r,.h3-t,.hm-cr')];L.forEach(e=>e.hidden=false);
  const lim=p.getBoundingClientRect().bottom-parseFloat(getComputedStyle(p).paddingBottom)+1.5; // 18/11: senza tolleranza le righe che si allargano sparivano tutte
  for(let i=L.length-1;i>=0&&L[i].getBoundingClientRect().bottom>lim;i--)L[i].hidden=true})}
window.addEventListener('resize',()=>{if(UI.pagina==='home'&&window.HOME_V3!=='vecchia')h3Fit()});

document.addEventListener('click',e=>{const b=e.target.closest('[data-rev-sposta]');if(!b)return;
  const rev=(S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT';apriMovimento(null,'giro');
  Object.assign(bozza,{imp:+b.dataset.revSposta,conto:'CONTO',verso:rev,ok:true,det:'ACCANTONAMENTO PER TASSE'});disegnaFinestra()});
 // segue il tasto incassato/previsto (Paolo 12/11)
function renderHome2b(){ // Home in due metà: mese (con calendario) | anno
  const inPrev=pvBase()==='prev';
  const oggi=oggiISO();
  if(!HM) HM={a:S.anno,m:annoDi(oggi)===S.anno?meseDi(oggi):1};
  const {a,m}=HM, mov=movMese(a,m), meseCorrente=annoDi(oggi)===a&&meseDi(oggi)===m;
  const giorniMese=new Date(a,m,0).getDate(), giornoOggi=meseCorrente?+oggi.slice(8,10):null;
  const nomeMese=MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1);
  const d=new Date(), giorniSett=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const nome=(S.impostazioni.nome??'').trim();
  const kpi=(cls,ic,tit,val,sub,dl)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span>${dl||''}</div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const pill=(ok,txt)=>`<span class="tq-d ${ok?'ok':'no'}">${txt}</span>`;
  // ---------- MESE ----------
  const B=sommeBolle(a,m), D=dispPeriodo(a,m);
  const F=speseUni(a,[m],'fisse'), V=speseUni(a,[m],'variabili');
  const tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, resta=lim-tt, TV=tettoMese(a,m);
  const entr=B.entrate.pag+B.entrate.prv;
  const alG=giornoOggi&&resta>0?resta/(giorniMese-giornoOggi+1):null;
  const kM=kpi('k-e','entrate','Entrate',euro(inPrev?entr:B.entrate.pag),inPrev?(entr-B.entrate.pag>0.5?'incassate e da incassare':'tutte incassate'):'già incassate')
    +(D.completo?kpi('k-a','netto','Stipendio',euro(lim),D.agg>0.5?`${euro(D.stip)} + ${euro(D.agg)} da altri conti`:`netto trim. prima ÷ 3`):kpi('k-a','netto','Stipendio','—',`manca il trim. prima`))
    +kpi('k-s','variabili','Spese',euro(tt),`fisse + variabili`)
    +(D.completo?`<div class="tq-k k-nero perche" data-perche="${m}" title="Clicca per la spiegazione"><div class="tq-k-t"><span>${ico('salvadanaio')}${resta>=-0.5?'Restano':'Sfori di'}</span>${resta<-0.5?'<span class="ps-q">perché?</span>':''}</div><div class="tq-k-v ${resta>=-0.5?'':'neg'}">${euro(Math.abs(resta))}</div><div class="tq-k-s">${alG!=null?euro(alG)+' al giorno':'stipendio − spese'}</div></div>`
      :kpi('k-s','salvadanaio','Attività',euro(B.fiscali.pag+B.fiscali.prv),'spese per l\'attività'));
  // pannello voci del mese
  const bF=BOLLE.find(b=>b.id==='fisse'), bV=BOLLE.find(b=>b.id==='variabili');
  let barra='';
  if(D.completo){const sc=Math.max(lim,tt,TV!=null?tF+TV:0,1),w=v=>Math.max(0,v)/sc*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/sc*100}%;width:${100-lim/sc*100}%"></b><em style="left:${lim/sc*100}%"></em>`:'';
    barra=`<div class="hm-stip"><div class="hm-stip-t"><span>Stipendio ${euro(lim)}</span>${pill(resta>=-0.5,resta>=-0.5?'restano '+euro(resta):'sfori '+euro(-resta))}</div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}<em class="im-m-tacca" style="left:${Math.min(tF,sc)/sc*100}%"></em>${TV!=null?`<em class="hm-tetto" style="left:${(tF+TV)/sc*100}%" title="Tetto variabili ${euro(TV)}: fisse + tetto = ${euro(tF+TV)}"></em>`:''}</div>
      <div class="hm-stip-s">${TV!=null?`tetto variabili <b>${euro(TV)}</b> · ${lim-tF-TV>=-0.5?`risparmio programmato <b>${euro(lim-tF-TV)}</b>`:`<span class="neg">il tetto supera lo stipendio di ${euro(tF+TV-lim)}</span>`}`:`per le variabili puoi spendere <b>${euro(Math.max(0,lim-tF))}</b>`}</div></div>`}
  const riga=(b,sub,dx)=>{const x=B[b.id];return `<div class="hm-v" style="--b:${b.colore}" data-bolla="${b.id}" title="${esc(b.spiega)}. Clicca per vedere i movimenti.">
    <span class="ic-ico">${ico(b.ico)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${esc(b.nome)}</span><b class="${b.entrata?'pos':''}">${euro(x.pag)}</b></div>
    <div class="hm-v-s"><span>${sub}</span>${dx||''}</div></div></div>`};
  const prvTxt=(x,ent)=>x.prv>0.5?`+ ${euro(x.prv)} ${ent?'da incassare':'previste'}`:(ent?'incassate':'tutte pagate');
  const fuH=speseUni(a,[m],'fiscali'),restRev=D.rev-(B.fiscali.pag+B.fiscali.prv-fuH.pag-fuH.prv);
  const gRest=giornoOggi?giorniMese-giornoOggi+1:null;
  const voci=riga(bV,prvTxt(B.variabili),TV!=null?`<span class="hm-v-dx tt-${tettoCl(tV,TV)}" title="Tetto delle variabili del mese${gRest&&TV-tV>0.5?': fino a fine mese '+euro((TV-tV)/gRest)+' al giorno':''}">di ${euro(TV)}${gRest&&TV-tV>0.5?` · ${euro((TV-tV)/gRest)}/giorno`:TV-tV<-0.5?` · sfori ${euro(tV-TV)}`:''}</span>`:D.completo?`<span class="hm-v-dx">di ${euro(Math.max(0,lim-tF))}</span>`:'')
    +riga(bF,prvTxt(B.fisse))
    +riga(BOLLE.find(b=>b.id==='fiscali'),prvTxt(B.fiscali),D.rev<0.5?'':`<span class="hm-v-dx ${restRev<0?'neg':''}" title="Saldo Revolut a inizio mese + accantonamenti del mese − spese per attività">Revolut ${euro(restRev)}</span>`)
    +riga(BOLLE.find(b=>b.id==='entrate'),prvTxt(B.entrate,true),`<span class="hm-v-dx" title="Da spostare sul Revolut">accant. ${euro(B.accant)}</span>`);
  const contiRighe=(()=>{ if(S.anno!==a) return '';
    const {mc,reali,prev}=infoOggi(), Rr=reali[mc], P=prev[12];
    return contiVisibili().map(c=>{
      let tit=c.nome, cifra=Rr[c.id], sub='', all='';
      if(c.tipo==='carta'){tit='Carte '+(c.addebito==='CONTO'?'Unicredit':c.nome);sub=`${MESI3[mc-1]}, esce dal conto a ${MESI[mc%12]}`}
      else if(c.tipo==='cointestato'){const q=c.quota??1;tit='Cointestato · tua quota';cifra=Rr[c.id]*q;sub=`saldo conto ${euro(Rr[c.id])}`}
      else{
        const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
        if(carta){tit=(c.id==='CONTO'?'Unicredit':c.nome)+' · disponibile';cifra=Rr[c.id]-Rr[carta.id];sub=`sul conto ${euro(Rr[c.id])} − carte ${euro(Rr[carta.id])}`}
        else{if(c.id==='REVOLUT')tit='Revolut · accantonati';if(c.id==='DEPOSITO')tit='Revolut · deposito';sub=`previsto al 31/12: ${euroH(P[c.id])}`}
        const neg=prev.slice(1).find(r=>r[c.id]<-0.005);
        if(neg&&neg.mese===12&&!carta) sub='⚠ '+sub; // Paolo 23/11: se va sotto zero solo a dicembre è lo stesso numero del 31/12, non ripeterlo
        else if(neg) all=`<span class="hm-v-dx neg" title="A ${MESI[neg.mese-1]} andrebbe a ${euro(neg[c.id])}">⚠ ${MESI3[neg.mese-1]} ${euro(neg[c.id])}</span>`;
      }
      return `<div class="hm-v hm-c" style="--b:${c.colore}" data-conto="${c.id}" title="Clicca per vedere i movimenti di questo conto">
        <span class="ic-ico">${ico(c.tipo)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${esc(tit)}</span><b>${euroH(cifra)}</b></div>
        <div class="hm-v-s"><span>${sub}</span>${all}</div></div></div>`;
    }).join('');
  })();
  const nav=`<span class="hm-nav"><button class="btn chiaro piccolo" data-act="cal-prec" aria-label="Mese prima">‹</button><button class="btn chiaro piccolo" data-act="cal-succ" aria-label="Mese dopo">›</button>${meseCorrente?'':'<button class="btn chiaro piccolo" data-act="cal-oggi">oggi</button>'}</span>`;
  const sx=`<div class="tq-meta"><div class="tq-meta-t"><span class="n">1</span>Come sta andando ${MESI[m-1]}${a!==d.getFullYear()?' '+a:''}</div>
    <div class="tq-kpi">${kM}</div>
    <div class="tq-g hm-gsx">
      <div class="tq-p hm-calp"><h3>${ico('calendario')} Calendario di ${MESI[m-1]}</h3><div class="cal">${calendario(a,m,mov,oggi)}</div><div class="legenda hm-leg"><span class="p-fatto">fatta</span><span class="p-prev">programmata</span><span class="p-ent">entrata</span><span class="p-ent-prev">entrata prevista</span></div></div>
      <div class="hm-colvoci"><div class="tq-p hm-vocip"><h3>${ico('variabili')} Il mese voce per voce</h3>${barra}<div class="hm-voci">${voci}</div></div>${contiRighe?`<div class="tq-p hm-vocip hm-contip"><h3>${ico('conto')} I tuoi conti oggi</h3><div class="hm-voci">${contiRighe}</div></div>`:''}</div>
    </div></div>`;
  // ---------- ANNO ----------
  const fino=annoDi(oggi)>a?`${a}-12-31`:oggi, mOggi=annoDi(oggi)===a?meseDi(oggi):(annoDi(oggi)>a?12:0);
  const fat=S.fatture.filter(f=>annoDi(f.data)===a&&f.data<=fino).map(calcFattura);
  const volume=fat.reduce((s,c)=>s+c.conBollo,0), netto=fat.reduce((s,c)=>s+c.netto,0);
  const movA=S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro), ent=BOLLE.find(b=>b.id==='entrate').filtro;
  const BA=sommeBolle(a,null), spPagA=BA.fisse.pag+BA.variabili.pag+BA.fiscali.pag;
  const incFat=movA.filter(x=>x.ok&&x.fat&&x.fatParte!=='rimborso').map(x=>calcFattura(S.fatture.find(f=>f.id===x.fat)||{prest:0,data:x.data}).accant).reduce((s,v)=>s+v,0)
    + movA.filter(x=>x.ok&&!x.fat&&ent(x)&&x.cat!=='bonifici a mio favore').reduce((s,x)=>s-x.eur*(S.impostazioni.accantonamento[a]??0.25),0);
  const spostato=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.ok&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio').reduce((s,x)=>s+x.eur,0);
  const pct=incFat?spostato/incFat*100:0;
  // stipendio vs spese, mese per mese
  let sB=0,sS=0;
  const righe=MESI3.map((n,i)=>{const k=i+1, st=dispPeriodo(a,k), f=speseUni(a,[k],'fisse'), v=speseUni(a,[k],'variabili');
    const e=-movA.filter(x=>meseDi(x.data)===k&&ent(x)).reduce((s,x)=>s+x.eur,0);
    const sp=f.pag+f.prv+v.pag+v.prv, b=st.completo?st.bud:null, r=b!=null?b-sp:null; if(b!=null){sB+=b;sS+=sp}
    const fut=mOggi&&k>mOggi;
    const vt=speseUni(a,[k],'tetto');return {k,n,e,sp,b,r,fut,f:f.pag+f.prv,v:v.pag+v.prv,vt:vt.pag+vt.prv,tt:tettoMese(a,k)}});
  const eu0=v=>euro(Math.round(v)).replace(/,00$/,'');
  const maxV=Math.max(1,...righe.map(r=>Math.max(r.sp,r.b||0)));
  const n0=v=>eu0(v).replace('€ ','');
  const fatQ=q=>S.fatture.filter(f=>annoDi(f.data)===a&&Math.ceil(meseDi(f.data)/3)===q).map(calcFattura);
  const rigaQ=q=>{const fq=fatQ(q),v=fq.reduce((s,c)=>s+c.conBollo,0),futQ=mOggi&&q*3-2>mOggi;
    return `<div class="r qh ${futQ?'fut':''}" data-trim-home="${q}" title="Fatture emesse nel ${ROMANI[q-1]} trimestre ${a}: ${fq.length} per ${euro(v)}. Clicca per il riassunto del trimestre."><span class="qh-t"><b>${ROMANI[q-1]} trim</b> · fatturato <b>${v>0.5?eu0(v):'—'}</b>${fq.length?` <small>(${fq.length} fatture)</small>`:''}</span></div>`};
  const tab=righe.map(r=>(r.k%3===1?rigaQ((r.k+2)/3):'')+`<div class="r ${r.k===mOggi?'ora':''} ${r.fut?'fut':''}" data-mese-home="${r.k}" title="${MESI[r.k-1]}: clicca per vedere i movimenti">
      <span class="mn">${r.n}</span><span class="n e">${r.e>0.5?n0(r.e):'—'}</span><span class="n">${r.b!=null?n0(r.b):'—'}</span><span class="n">${n0(r.f)}</span><span class="n ${r.tt!=null&&!r.fut?'tt-'+tettoCl(r.vt,r.tt):''}" ${r.tt!=null?`title="Tetto ${euro(r.tt)}: sul tetto ${euro(r.vt)}${r.v-r.vt>0.5?', più '+euro(r.v-r.vt)+' di spese di coppia fuori dal tetto':''}"`:''}>${n0(r.v)}</span>
      <span class="n">${r.r==null?'<span class="hm-na">—</span>':`<span class="tq-d ${r.r>=-0.5?'ok':'no'} perche" data-perche="${r.k}" title="Perché? Clicca per la spiegazione">${(r.r>=-0.5?'+ ':'− ')+eu0(Math.abs(r.r)).replace('€ ','')}</span>`}</span></div>`).join('');
  // dove sono andati i soldi (anno, pagate)
  const perCat={};movA.filter(x=>x.ok&&['fisse','variabili','fiscali'].includes(bollaMov(x))).forEach(x=>perCat[x.cat]=(perCat[x.cat]||0)+x.eur);
  const cats=Object.entries(perCat).filter(c=>c[1]>0.5).sort((x,y)=>y[1]-x[1]), totC=cats.reduce((s,c)=>s+c[1],0)||1;
  const catRighe=cats.map(([c,v])=>`<div class="hm-cr" data-cat-home="${esc(c)}" data-fit-v="${v}"><span class="hm-cr-n" style="--cc:${coloreCat(c)||'#ccc'}">${esc(nomeCat(c))}</span><span class="tq-cr-b"><i style="width:${v/cats[0][1]*100}%;background:${coloreCat(c)||'#ccc'}"></i></span><b>${eu0(v)}</b></div>`).join('')
    +`<div class="hm-cr altro" data-fit-altro data-n="0" data-v="0"><span class="tq-cr-n hm-cr-n"></span><span></span><b></b></div>`;
  const LF=datiFatture(a), LFi=LF.filter(x=>x.inc), LFd=LF.filter(x=>!x.inc), sF=(arr,k)=>arr.reduce((s,x)=>s+x.c[k],0);
  const LX=inPrev?LF:LFi, sTxt=inPrev?(LFd.length?`tutte le fatture, anche ${LFd.length} da incassare`:'tutte incassate'):'fatture già incassate';
  const daAcc=inPrev?incFat+sF(LFd,'accant'):incFat, pctX=daAcc?spostato/daAcc*100:0;
  const kA=kpi('k-vol','fattura','Volume d\'affari',euro(sF(LX,'conBollo')),sTxt)
    +kpi('k-e','entrate','Reddito IRPEF 78%',euro(sF(LX,'reddito')),sTxt)
    +kpi('k-a','salvadanaio','Da accantonare',euro(sF(LX,'accant')),`<span class="tq-d ${pctX>=99.5?'ok':'no'}" title="Già spostati sul Revolut ${euro(spostato)} su ${euro(daAcc)} da accantonare">${Math.round(pctX)}%</span> accantonato`)
    +kpi('k-net','netto','Netto',euro(sF(LX,'netto')),sTxt);
  const dx=`<div class="tq-meta dx"><div class="tq-meta-t"><span class="n">2</span>Com'è l'andamento del ${a}<small>${mOggi&&mOggi<12?'fino a oggi':'anno completo'}</small></div>
    <div class="tq-kpi">${kA}</div>
    <div class="tq-g hm-gdx">
      <div class="tq-p"><h3>${ico('anno')} Stipendio e spese mese per mese</h3>
        <div class="tq-tab hm-mt" style="grid-template-rows:auto repeat(4,minmax(0,.62fr) repeat(3,minmax(0,1fr)))"><div class="r h"><span>in €</span><span class="n">entrate</span><span class="n">stipendio</span><span class="n">fisse</span><span class="n">variabili</span><span class="n">resta</span></div>${tab}</div>
        <div class="hm-mtab-f"><span title="Previsti compresi">Totale ${righe.filter(r=>r.b!=null).map(r=>r.n).filter((x,i,arr)=>i===0||i===arr.length-1).join('–')}</span>${pill(sB-sS>=-0.5,(sB-sS>=-0.5?'avanzano ':'sfori ')+euro(Math.abs(sB-sS)))}</div></div>
      <div class="tq-p"><h3>${ico('variabili')} Dove sono andati i soldi</h3><div class="hm-cats" data-fit-lista>${catRighe}</div>
        <div class="hm-mtab-f hm-sp-tot" title="Spese pagate nel ${a}: fisse, variabili, Inarcassa, tasse e spese per l'attività"><span>Spese pagate</span><b class="hm-tot-sp">${euro(spPagA)}</b></div></div>
    </div></div>`;
  $('#main').innerHTML=`<div class="tq hm2">
    <header class="saluto"><h1>Ciao${nome?' '+esc(nome):''},</h1><p>${S.anno===d.getFullYear()?`ecco la situazione ad oggi, ${giorniSett[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}.`:`stai guardando il ${S.anno}.`}</p></header>
    <div class="tq-due">${sx}${dx}</div></div>`;
  adattaListe();
}
/* ---- Perché ho sforato? Spiegazione con dati e consigli ---- */
function analisiSforo(a,mesi){
  const eu0p=v=>euro(Math.round(v)).replace(/,00$/,'');
  const D=dispPeriodo(a,mesi); if(!D.completo) return null;
  const n=mesi.length, sel=x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data))&&!x.giro&&daUni(x);
  const F=speseUni(a,mesi,'fisse'), V=speseUni(a,mesi,'variabili'), tF=F.pag+F.prv, tV=V.pag+V.prv, sp=tF+tV, bud=D.bud, d=bud-sp;
  // confronto: media mensile dei mesi conclusi dell'anno con stipendio, esclusi quelli analizzati
  const o=new Date(), mOggi=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:0);
  const rif=[1,2,3,4,5,6,7,8,9,10,11,12].filter(k=>k<mOggi&&!mesi.includes(k));
  const nr=Math.max(1,rif.length);
  const perCat=(ms)=>{const r={};S.movimenti.filter(x=>annoDi(x.data)===a&&ms.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x))).forEach(x=>r[x.cat]=(r[x.cat]||0)+x.eur);return r};
  const ora=perCat(mesi), prima=perCat(rif);
  const scost=Object.keys({...ora,...prima}).map(c=>({c,ora:ora[c]||0,media:(prima[c]||0)/nr*n})).map(x=>({...x,d:x.ora-x.media})).filter(x=>x.d>5).sort((x,y)=>y.d-x.d);
  const grosse=S.movimenti.filter(x=>sel(x)&&['fisse','variabili'].includes(bollaMov(x))&&x.eur>0).sort((x,y)=>y.eur-x.eur).slice(0,4);
  // stipendio rispetto agli altri mesi
  const stipAltri=rif.map(k=>dispPeriodo(a,k)).filter(s=>s.completo).map(s=>s.stip), stipMedio=stipAltri.length?stipAltri.reduce((s,v)=>s+v,0)/stipAltri.length:null;
  const stipMese=D.stip/n, fisseMese=tF/n;
  const nomeP=n===1?MESI[mesi[0]-1]:(n===3?`il ${ROMANI[Math.ceil(mesi[0]/3)-1]} trimestre`:'il periodo');
  // ---- dov'è il problema / come rimediare: frasi brevi ----
  const ultimo=mesi[n-1], qUlt=Math.ceil(ultimo/3), restoQ=[];for(let k=ultimo+1;k<=qUlt*3;k++)restoQ.push(k);
  const dopo=restoQ.length?restoQ:[1,2,3].map(i=>qUlt*3+i).filter(k=>k<=12);
  const mediaVar=Object.entries(prima).filter(([c])=>bollaDi(c)==='variabili').reduce((s,[,v])=>s+v,0)/nr;
  const straord=grosse.filter(x=>bollaMov(x)==='variabili'&&x.eur>=stipMese*0.15), totStr=straord.reduce((s,x)=>s+x.eur,0);
  const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
  const P=[], S2=[];
  const riga=(cls,ic,txt,dati)=>`<div class="ps-l ${cls}"${dati||''}><span class="ps-l-i">${ic}</span><span>${txt}</span></div>`;
  if(d<0){
    const def=-d, perc=S.impostazioni.accantonamento[a]??0.25;
    if(straord.length) P.push(riga('','!',`${straord.length===1?'Una spesa grossa':straord.length+' spese grosse'}: ${lst(straord.map(x=>`<i class="ps-n">${esc(x.det.toLowerCase())}</i>`))}. Da ${straord.length===1?'sola fa':'sole fanno'} <b>${eu0p(totStr)}</b>${totStr>=def?', più di tutto lo sforo':''}.`));
    scost.filter(x=>x.d>=Math.max(50,def*0.1)).slice(0,2).forEach(x=>P.push(riga('','↑',`<i class="ps-n">${esc(nomeCat(x.c)).replace(/^./,c=>c.toUpperCase())}</i>: ${eu0p(x.ora)} invece dei soliti ${eu0p(x.media)} (<b class="neg">+ ${eu0p(x.d)}</b>).`,` data-cat-perche="${esc(x.c)}" data-mesi="${mesi.join(',')}"`)));
    if(fisseMese>stipMese) P.push(riga('','!',`Le spese fisse da sole (<b>${eu0p(tF)}</b>) superano lo stipendio.`));
    else if(tF/bud>0.4) P.push(riga('','%',`Le spese fisse si prendono <b>${Math.round(tF/bud*100)}%</b> dello stipendio${D.agg>0.5?' (con i soldi aggiunti)':''}: per il resto rimangono ${eu0p(bud-tF)}.`));
    if(stipMedio!=null&&stipMese<stipMedio*0.85) P.push(riga('','↓',`Lo stipendio era basso: <b>${eu0p(stipMese)}</b> invece dei soliti ${eu0p(stipMedio)}, perché nel trimestre prima hai incassato meno.`));
    if(!P.length) P.push(riga('','!',`Le spese sono andate un po' oltre lo stipendio in tutte le voci, senza una causa sola.`));
    // soluzioni
    if(straord.length&&totStr>=def*0.5) S2.push(riga('ok','✓',`Se ${straord.length===1?'era una spesa':'erano spese'} una tantum, <b>non serve tagliare</b>: ${n===1?'il mese dopo':'il periodo dopo'} torni in pari da solo.`));
    if(dopo.length){const per=def/dopo.length, duro=mediaVar>0&&per>mediaVar*0.6;
      S2.push(riga(duro?'att':'','✂',`${straord.length&&totStr>=def*0.5?'Se invece vuoi recuperare subito':'Per recuperare'}: spendi <b>${eu0p(per)} in meno al mese</b> ${restoQ.length?'a':'in'} ${lst(dopo.map(k=>MESI[k-1]))}${duro?`. È tanto (${Math.round(Math.min(100,per/mediaVar*100))}% delle variabili): meglio spalmarlo su più mesi`:''}.`))}
    const tv=scost.find(x=>bollaDi(x.c)==='variabili'&&!straord.some(s=>s.cat===x.c));
    if(tv) S2.push(riga('','↓',`Riporta <i class="ps-n">${esc(nomeCat(tv.c))}</i> alla media: risparmi ${eu0p(tv.d)}${n===1?' al mese':''}.`));
    S2.push(riga('','€',`Oppure fattura <b>${eu0p(def/(1-perc))} in più</b>: coprono lo sforo una volta tolto l'accantonamento.`));
    if(straord.length) S2.push(riga('','→',`Per il futuro: metti da parte <b>${eu0p(totStr/12)} al mese</b> per le spese grosse, così non ti colgono di sorpresa.`));
  } else {
    P.push(riga('ok','✓',`Nessun problema: le spese sono rimaste sotto lo stipendio.`));
    S2.push(riga('ok','→',`Avanzano <b>${eu0p(d)}</b>: puoi spostarli sul deposito o tenerli per i mesi più pesanti.`));
  }
  return {d,html:`<div class="ps">
    <div class="ps-kpi"><div><small>Stipendio</small><b>${euro(D.stip)}</b></div>${D.agg>0.5?`<div><small>${daChiAgg(a,D.mesiB).replace(/^./,c=>c.toUpperCase())}</small><b>+ ${euro(D.agg)}</b></div>`:''}<div><small>Fisse</small><b>${euro(tF)}</b></div><div><small>Variabili</small><b>${euro(tV)}</b></div><div class="${d<0?'no':'ok'}"><small>${d<0?'Sfori di':'Restano'}</small><b>${euro(Math.abs(d))}</b></div></div>
    <h4>Dov'è il problema</h4><div class="ps-ls">${P.join('')}</div>
    <h4>Come rimediare</h4><div class="ps-ls">${S2.join('')}</div>
    <p class="ps-nota">Solo Unicredit, previste comprese · stipendio = netto del trimestre prima ÷ 3${D.agg>0.5?' · da altri conti = giroconti arrivati su Unicredit da Revolut o altri tuoi conti':''} · "soliti" = media degli altri mesi dell'anno</p></div>`,nomeP};
}
function apriPerche(a,mesi){
  const A=analisiSforo(a,mesi); if(!A) return;
  const tit=A.nomeP[0].toUpperCase()+A.nomeP.slice(1);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra larga ps-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${A.d<0?'Perché '+(mesi.length===1?'a '+MESI[mesi[0]-1]+' hai sforato':A.nomeP+' è andato sotto'):tit+': com\'è andata'}</h3>${A.html}
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-act="perche-mov" data-mesi="${mesi.join(',')}">Vedi i movimenti</button></div></div></div>`;
}
function calendario(a,m,mov,oggi){
  const primo=(new Date(a,m-1,1).getDay()+6)%7, giorni=new Date(a,m,0).getDate();
  let h=['lun','mar','mer','gio','ven','sab','dom'].map(g=>`<div class="cal-g">${g}</div>`).join('');
  for(let i=0;i<primo;i++)h+='<div class="cal-d vuoto"></div>';
  for(let d=1;d<=giorni;d++){
    const iso=`${a}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const lista=mov.filter(x=>x.data===iso);
    const punti=lista.slice(0,8).map(x=>{const g={colore:coloreCat(x.cat)};const cls=x.eur<0&&!x.giro?(x.ok?'p-ent':'p-ent-prev'):x.ok?'p-fatto':'p-prev';
      return `<i class="${cls}" style="--pc:${g?g.colore:'#ccc'}" title="${esc(x.det)} ${euro(Math.abs(x.eur))}"></i>`}).join('')+(lista.length>8?`<em>+${lista.length-8}</em>`:'');
    h+=`<div class="cal-d ${iso===oggi?'oggi':''} ${lista.length?'pieno':''}" data-giorno="${iso}"><span>${d}</span><div class="punti">${punti}</div></div>`;
  }
  return h;
}
function apriGiorno(iso){
  const lista=S.movimenti.filter(x=>x.data===iso).sort((a,b)=>a.id-b.id);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${+iso.slice(8,10)} ${MESI[meseDi(iso)-1]} ${annoDi(iso)}</h3>
    ${lista.length?'<div class="giorno-lista">'+lista.map(x=>{const g={colore:coloreCat(x.cat)};return `<button class="giorno-voce ${x.ok?'':'prev'}" data-vedi-mov="${x.id}" title="Clicca per modificare">
      <i class="${x.eur<0&&!x.giro?(x.ok?'p-ent':'p-ent-prev'):x.ok?'p-fatto':'p-prev'}" style="--pc:${g?g.colore:'#ccc'}"></i>
      <span class="gv-det">${esc(x.det)}<small>${x.giro?'Giroconto → '+esc(nomeConto(x.verso)):esc(nomeCat(x.cat))} · ${esc(x.conto)}${x.ok?'':' · previsto'}</small></span>
      <b class="${x.eur<0&&!x.giro?'pos':''}">${x.eur<0&&!x.giro?'+ ':''}${euro(Math.abs(x.eur))}</b></button>`}).join('')+'</div>':'<p>Nessun movimento in questo giorno.</p>'}
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Chiudi</button><button class="btn" data-act="giorno-nuova" data-data="${iso}">+ Spesa in questo giorno</button></div>
  </div></div>`;
}
function riassuntoAnno(a,oggi){
  const fino=annoDi(oggi)>a?`${a}-12-31`:oggi, mOggi=annoDi(oggi)===a?meseDi(oggi):12;
  const fat=S.fatture.filter(f=>annoDi(f.data)===a&&f.data<=fino).map(calcFattura);
  const volume=fat.reduce((s,c)=>s+c.conBollo,0), lordo=fat.reduce((s,c)=>s+c.lordo,0), netto=fat.reduce((s,c)=>s+c.netto,0);
  const movA=S.movimenti.filter(x=>annoDi(x.data)===a&&!x.giro);
  const pag=movA.filter(x=>x.ok);
  const somma=ids=>pag.filter(x=>ids.some(b=>BOLLE.find(y=>y.id===b).filtro(x))).reduce((s,x)=>s+x.eur,0);
  // entrate mese per mese (incassate + ancora previste)
  const ent=BOLLE.find(b=>b.id==='entrate').filtro;
  const inc=Array(13).fill(0), prv=Array(13).fill(0);
  movA.filter(ent).forEach(x=>{(x.ok?inc:prv)[meseDi(x.data)]-=x.eur});
  const max=Math.max(1,...inc.map((v,i)=>v+prv[i]));
  const barre=MESI3.map((n,i)=>{const k=i+1,h1=inc[k]/max*100,h2=prv[k]/max*100;
    return `<div class="ya-col ${k===mOggi?'ora':''}" title="${MESI[i]}: incassate ${euro(inc[k])}${prv[k]?' · previste '+euro(prv[k]):''}">
      <div class="ya-bar">${prv[k]?`<i class="prv" style="height:${h2}%"></i>`:''}${inc[k]?`<i style="height:${h1}%"></i>`:''}</div><span>${n[0].toUpperCase()}</span></div>`}).join('');
  const totInc=inc.reduce((s,v)=>s+v,0), totPrv=prv.reduce((s,v)=>s+v,0);
  // spese pagate per tipo
  const parti=[['fisse','Fisse',somma(['fisse']),'var(--azzurro)'],['variabili','Variabili',somma(['variabili']),'var(--lavanda)'],['fiscali','Attività',somma(['fiscali']),'var(--cappuccino)']];
  const totSp=parti.reduce((s,p)=>s+Math.max(0,p[2]),0)||1;
  // accantonamento: dovuto sulle fatture incassate vs spostato sul Revolut
  const incFat=movA.filter(x=>x.ok&&x.fat&&x.fatParte!=='rimborso').map(x=>calcFattura(S.fatture.find(f=>f.id===x.fat)||{prest:0,data:x.data}).accant).reduce((s,v)=>s+v,0)
    + movA.filter(x=>x.ok&&!x.fat&&ent(x)&&x.cat!=='bonifici a mio favore').reduce((s,x)=>s-x.eur*(S.impostazioni.accantonamento[a]??0.25),0);
  const spostato=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&x.ok&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio').reduce((s,x)=>s+x.eur,0);
  const pct=incFat?Math.min(100,spostato/incFat*100):0, manca=incFat-spostato;
  return `<div class="ya-hero">
      <div><small>${ico('fattura')} Fatturato</small><b>${euro(volume)}</b><span>${fat.length} fatture · lordo ${euro(lordo)}</span></div>
      <div class="ya-netto"><small>${ico('netto')} Netto</small><b>${euro(netto)}</b><span>− accantonamento</span></div>
    </div>
    <div class="ya-sez">
      <div class="ya-tit"><span>Entrate per mese</span><span class="ya-leg-i"><i></i>incassate <i class="prv"></i>previste</span></div>
      <div class="ya-barre">${barre}</div>
      <div class="ya-nota">incassate <b>${euro(totInc)}</b>${totPrv?` · previste <b>${euro(totPrv)}</b>`:''}</div>
    </div>
    <div class="ya-sez">
      <div class="ya-tit"><span>Spese pagate</span><b>${euro(parti.reduce((s,p)=>s+p[2],0))}</b></div>
      <div class="ya-stack">${parti.map(p=>`<i style="flex:${Math.max(0,p[2])/totSp};background:${p[3]}" title="${p[1]}: ${euro(p[2])}"></i>`).join('')}</div>
      <div class="ya-leg">${parti.map(p=>`<span><i style="background:${p[3]}"></i>${p[1]} <b>${euro(p[2])}</b></span>`).join('')}</div>
    </div>
    <div class="ya-sez">
      <div class="ya-tit"><span>${ico('salvadanaio')} Accantonato sul Revolut</span><b>${Math.round(pct)}%</b></div>
      <div class="ya-prog" title="Spostato ${euro(spostato)} su ${euro(incFat)} dovuti"><i style="width:${pct}%"></i></div>
      <div class="ya-nota" title="Dovuto = percentuale di accantonamento sulle fatture già incassate">${euro(spostato)} di ${euro(incFat)} dovuti${manca>0.5?` · <b class="neg">mancano ${euro(manca)}</b>`:' · <b class="pos">in pari</b>'}</div>
    </div>`;
}

/* ---- Finestra di inserimento movimento ---- */
let bozza=null;
function apriMovimento(m,tipo){
  if(m&&m.fat) return apriFattura(S.fatture.find(f=>f.id===m.fat));
  bozza=m?{...m,tipo:m.giro?'giro':m.eur<0?'entrata':'uscita',imp:Math.abs(m.eur)}
         :{id:null,data:oggiISO(),det:'',ok:false,imp:'',cat:tipo==='entrata'?'bonifici a mio favore':tipo==='coi'?'':'spese variabili',conto:'CONTO',verso:'REVOLUT',nota:'',rip:false,tipo};
  disegnaFinestra();
}
function apriMovimentoCoi(c){
  bozza={id:c.id,tipo:'coi',data:c.data,ok:okCoi(c),imp:+c.acc||+c.add,coiV:+c.acc?'acc':'add',cat:nomeCoi(c.cat),det:nomeCoi(c.ogg)};
  disegnaFinestra();
}
function pickCat(v){ // scelta categoria a colori: il campo prende il colore della categoria, il pannello mostra tutte le categorie colorate per gruppo
  const pan=S.gruppi.map(g=>{const cs=S.categorie.filter(c=>c.gruppo===g.id);return cs.length?`<div class="cp-g"><small><i style="background:${g.colore||'#ddd'}"></i>${esc(g.nome)}</small><div class="cp-ch">${cs.map(c=>`<button type="button" data-cp-v="${esc(c.id)}" class="${c.id===v?'on':''}" style="--g:${c.colore||'var(--cella)'}">${esc(c.nome)}</button>`).join('')}</div></div>`:''}).join('');
  return `<span class="cp" style="--g:${coloreCat(v)||'var(--cella)'}"><button type="button" class="cp-btn" data-cp>${esc(v?nomeCat(v):'scegli…')}</button><select id="m-cat" hidden>${sel(opzioniCat(),v)}</select><span class="cp-pan">${pan}</span></span>`;
}
function disegnaFinestra(){
  const b=bozza, giro=b.tipo==='giro';
  if(b.tipo==='coi') return disegnaFinestraCoi();
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Modifica movimento':'Nuovo movimento'}</h3>
    <div class="tipi">${[['uscita','Uscita'],['entrata','Entrata (non da fattura)'],['giro','Giroconto'],...(b.id?[]:[['coi','Cointestato']])].map(([k,n])=>`<button data-tipo="${k}" class="${b.tipo===k?'on':''}">${n}</button>`).join('')}</div>
    <div class="importo"><span>€</span><input id="m-imp" inputmode="decimal" placeholder="0,00" title="Puoi scrivere anche una somma, es. 3,50+4,99+6,79: premi Invio per il totale" value="${b.imp===''||isNaN(b.imp)?'':numIt(b.imp)}"><small id="m-imp-som"></small></div>
    <div class="campi">
      <label>Data<input type="date" id="m-data" value="${b.data}"></label>
      <label class="spunta" style="align-self:end"><input type="checkbox" id="m-ok" ${b.ok?'checked':''}> ${b.tipo==='entrata'?'Incassata':'Pagata'}</label>
      <label class="largo">Dettaglio<input id="m-det" value="${esc(b.det)}" placeholder="es. LIDL, BOLLETTA GAS…"></label>
      ${giro?'':`<label>Categoria${pickCat(b.cat)}</label>`}
      <label>${giro?'Dal conto':'Conto'}<select id="m-conto">${contiMov().map(c=>`<option value="${c.id}" ${c.id===b.conto?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
      ${giro?`<label>Al conto<select id="m-verso">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}" ${c.id===b.verso?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>`:''}
      ${giro&&isAcc(b)?`<label class="largo">Accantonamento per<select id="m-per">${opzioniPer(b)}</select><small class="aiuto">In automatico un giroconto fatto a gennaio, aprile, luglio o ottobre vale per il trimestre appena finito; negli altri mesi per il trimestre in corso.</small></label>`:''}
      <label>Nota<select id="m-nota">${sel(opzioniNota(),b.nota)}</select></label>
      ${b.tipo==='uscita'?campoAltri(b):b.tipo==='entrata'?campoRimb(b):''}
      <label class="spunta largo"><input type="checkbox" id="m-rip" ${b.rip?'checked':''}> Si ripete ogni anno (si ricopia quando crei l'anno nuovo)</label>
    </div>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="m-elimina" style="margin-right:auto">Elimina</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      ${b.id?'':'<button class="btn chiaro" data-act="m-salva-nuova">Salva e nuova</button>'}
      <button class="btn" data-act="m-salva">Salva</button>
    </div></div></div>`;
  setTimeout(()=>$('#m-imp')&&$('#m-imp').focus(),20);
}
function campoAltri(b){ // uscita: anticipata per qualcun altro
  const r=b.id?rimborsatoDi(b.id):0, imp=+b.imp||0;
  const stato=b.id&&b.altri?(r>0.005?`<b class="alt-st">Rimborsati ${euro(r)} su ${euro(imp)}${r<imp-0.005?' · mancano '+euro(imp-r):''}</b>`:'<b class="alt-st">Nessun rimborso ancora segnato</b>'):'';
  return `<label class="largo alt-campo">Anticipata per<input id="m-altri" list="m-altri-l" value="${esc(b.altri||'')}" placeholder="lascia vuoto se è una spesa tua"><datalist id="m-altri-l">${nomiAltri().map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
    <small class="aiuto">Se l'hai pagata per qualcun altro scrivi il nome: esce lo stesso dal conto o dalla carta, ma non conta nel budget né nelle spese. Quando ti restituisce i soldi segna un'entrata come rimborso di questa spesa.</small>${stato}</label>`;
}
function campoRimb(b){ // entrata: rimborso di una spesa anticipata
  const orig=b.id?S.movimenti.find(y=>y.id===b.id):null, L=S.movimenti.filter(x=>x.altri&&x.eur>0&&x.id!==b.id).map(x=>({x,rest:x.eur-rimborsatoDi(x.id)+(orig&&orig.rimb===x.id?-orig.eur:0)}))
    .filter(o=>o.rest>0.005||o.x.id===b.rimb).sort((p,q)=>p.x.data<q.x.data?1:-1);
  const op=[['','No, è un\'entrata normale'],...L.map(o=>[o.x.id,`${dataIt(o.x.data)} · ${o.x.altri} · ${o.x.det||nomeCat(o.x.cat)} · ${euro(o.x.eur)}${o.rest<o.x.eur-0.005?' (mancano '+euro(Math.max(0,o.rest))+')':''}`]),['-','Sì, ma la spesa non è segnata']];
  return `<label class="largo alt-campo">È il rimborso di una spesa anticipata?<select id="m-rimb">${op.map(([v,n])=>`<option value="${esc(v)}" ${String(v)===String(b.rimb||'')?'selected':''}>${esc(n)}</option>`).join('')}</select>
    <small class="aiuto">Bonifico o contanti versati da chi ti deve dei soldi: entra nel saldo del conto ma non conta come entrata (anche se è solo una parte).</small></label>`;
}
function disegnaFinestraCoi(){
  const b=bozza, cats=[...new Set(S.cointestato.map(c=>nomeCoi(c.cat)).filter(Boolean))].sort();
  if(!b.coiV)b.coiV='add';
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Modifica voce del cointestato':'Nuovo movimento'}</h3>
    ${b.id?'':`<div class="tipi">${[['uscita','Uscita'],['entrata','Entrata (non da fattura)'],['giro','Giroconto'],['coi','Cointestato']].map(([k,n])=>`<button data-tipo="${k}" class="${b.tipo===k?'on':''}">${n}</button>`).join('')}</div>`}
    <div class="co-tipo">${[['add','Esce dal cointestato'],['acc','Entra nel cointestato']].map(([k,n])=>`<button data-coi-v="${k}" class="${b.coiV===k?'on '+k:''}">${n}</button>`).join('')}</div>
    <div class="importo"><span>€</span><input id="m-imp" inputmode="decimal" placeholder="0,00" title="Puoi scrivere anche una somma, es. 3,50+4,99+6,79: premi Invio per il totale" value="${b.imp===''||isNaN(b.imp)?'':numIt(b.imp)}"><small id="m-imp-som"></small></div>
    <div class="campi">
      <label>Data<input type="date" id="m-data" value="${b.data}"></label>
      <label class="spunta" style="align-self:end"><input type="checkbox" id="m-ok" ${b.ok?'checked':''}> Fatta (non solo prevista)</label>
      <label>Categoria<input id="c-cat" list="c-cats" value="${esc(b.cat||'')}" placeholder="es. Rata mutuo, Bonifico Paolo"><datalist id="c-cats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
      <label>Dettaglio<input id="m-det" value="${esc(b.det||'')}" placeholder="se diverso dalla categoria"></label>
      <p class="largo aiuto">Le voci del cointestato restano fuori dai tuoi conti: il tuo bonifico mensile lo segni come uscita da Unicredit (mutuo+risparmi) e qui come entrata.</p>
    </div>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="m-elimina" style="margin-right:auto">Elimina</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      ${b.id?'':'<button class="btn chiaro" data-act="m-salva-nuova">Salva e nuova</button>'}
      <button class="btn" data-act="m-salva">Salva</button>
    </div></div></div>`;
  setTimeout(()=>$('#m-imp')&&$('#m-imp').focus(),20);
}
function leggiFinestra(){
  const b=bozza;
  if(b.tipo==='coi'){b.imp=parseSomma($('#m-imp').value);if(isNaN(b.imp))b.imp='';b.data=$('#m-data').value;b.ok=$('#m-ok').checked;b.det=$('#m-det').value.trim();b.cat=$('#c-cat').value.trim();return}
  b.imp=parseSomma($('#m-imp').value);if(isNaN(b.imp))b.imp='';b.data=$('#m-data').value;b.ok=$('#m-ok').checked;b.det=$('#m-det').value.trim();
  b.conto=$('#m-conto').value;b.nota=$('#m-nota').value;b.rip=$('#m-rip').checked;
  if($('#m-altri'))b.altri=$('#m-altri').value.trim();if($('#m-rimb')){const v=$('#m-rimb').value;b.rimb=v===''||v==='-'?v:+v}
  if($('#m-cat'))b.cat=$('#m-cat').value;if($('#m-verso'))b.verso=$('#m-verso').value;
  if($('#m-per'))b.per=leggiPer($('#m-per').value,b);
}
function salvaFinestra(nuova){
  leggiFinestra();const b=bozza;
  if(!(b.imp>0)){toast('Scrivi un importo maggiore di zero');$('#m-imp').focus();return}
  if(!b.data){toast('Manca la data');return}
  if(b.tipo==='giro'&&b.conto===b.verso){toast('Scegli due conti diversi');return}
  if(b.tipo==='coi'){
    if(!b.cat&&!b.det){toast('Scrivi almeno la categoria');return}
    const rc={data:b.data,ok:b.ok,cat:(b.cat||b.det).toUpperCase(),ogg:(b.det||b.cat).toUpperCase(),add:b.coiV==='add'?r2(b.imp):0,acc:b.coiV==='acc'?r2(b.imp):0};
    modifica(()=>{if(b.id)Object.assign(S.cointestato.find(x=>x.id===b.id),rc);else S.cointestato.push({id:nuovoId(),...rc});if(annoDi(b.data)!==S.anno)S.anno=annoDi(b.data)});
    toast(b.id?'Voce del cointestato aggiornata':'Voce del cointestato aggiunta',true);
    if(nuova){const v=b.coiV,d=b.data;bozza=null;apriMovimento(null,'coi');bozza.data=d;bozza.coiV=v;disegnaFinestra()}else chiudi();
    return;
  }
  const rec={data:b.data,det:b.det,ok:b.ok,eur:r2(b.tipo==='entrata'?-b.imp:b.imp),cat:b.tipo==='giro'?'':b.cat,conto:b.conto,nota:b.nota,rip:b.rip};
  if(b.tipo==='giro'){rec.giro=true;rec.verso=b.verso;if(isAcc(rec)&&b.per)rec.per=b.per}
  if(b.tipo==='uscita'&&b.altri)rec.altri=b.altri;
  if(b.tipo==='entrata'&&b.rimb){rec.rimb=b.rimb;if(!rec.det){const sp=S.movimenti.find(x=>x.id===b.rimb);rec.det='RIMBORSO'+(sp?' '+sp.altri.toUpperCase():'')}}
  modifica(()=>{
    if(b.id){const m=S.movimenti.find(x=>x.id===b.id);if(m.auto&&Math.abs(rec.eur-m.eur)>0.004){ricordaTolti([m]);delete m.auto}delete m.giro;delete m.verso;delete m.per;delete m.altri;delete m.rimb;Object.assign(m,rec)}
    else S.movimenti.push({id:nuovoId(),...rec});
    if(annoDi(b.data)!==S.anno)S.anno=annoDi(b.data);
  });
  toast(b.id?'Movimento aggiornato':'Movimento aggiunto',true);
  if(nuova){const t=b.tipo;bozza=null;apriMovimento(null,t);bozza.data=b.data;bozza.conto=b.conto;disegnaFinestra()}else chiudi();
}
function chiudi(){$('#modale').innerHTML='';bozza=null;bozzaF=null}

/* ---- Finestra fattura (stessa finestra, campi della fattura) ---- */
let bozzaF=null;
function apriFattura(f){
  const m=f?S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso'):null;
  bozzaF=f?{nonImp:'',...f,incassata:m?m.ok:false,dataInc:m?m.data:f.data,conto:m?m.conto:'CONTO'}
          :{id:null,n:Math.max(0,...S.fatture.filter(x=>annoDi(x.data)===S.anno).map(x=>x.n))+1,data:oggiISO(),tipo:'APE',rif:'',prest:'',nonImp:'',rip:false,incassata:false,dataInc:oggiISO(),conto:'CONTO'};
  disegnaFattura();
}
function disegnaFattura(){
  const b=bozzaF;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>${b.id?'Fattura n. '+b.n:'Nuova fattura'}</h3>
    <div class="campi"><label title="I tipi sono le categorie del gruppo Entrate: per aggiungerne uno crea la categoria in Impostazioni › Categorie">Tipo di fattura<select id="f-tipo">${tipiFat().map(([k,n])=>`<option value="${esc(k)}" ${b.tipo===k?'selected':''}>${esc(n)}</option>`).join('')}</select></label></div>
    <div class="importo"><span>€</span><input id="f-prest" inputmode="decimal" placeholder="prestazione" value="${b.prest===''?'':numIt(b.prest)}"></div>
    <div class="campi f-3">
      <label>N.<input id="f-n" inputmode="numeric" value="${b.n}"></label>
      <label>Data<input type="date" id="f-dinc" value="${b.dataInc}" title="Una sola data per fattura e incasso (anche prevista): quando arrivano i soldi basta la spunta Incassata"></label>
      <label>Cliente / riferimento<input id="f-rif" value="${esc(b.rif)}"></label>
    </div>
    <div class="campi f-3b">
      <label title="Spese anticipate per il cliente: diritti, visure, Sister…">Spese non imponibili<input id="f-nonimp" inputmode="decimal" placeholder="0,00" value="${b.nonImp?numIt(b.nonImp):''}"></label>
      <label>Incasso sul conto<select id="f-conto">${contiMov().filter(c=>c.tipo!=='carta').map(c=>`<option value="${c.id}" ${c.id===b.conto?'selected':''}>${esc(c.nome)}</option>`).join('')}</select></label>
    </div>
    <div class="campi f-sp">
      <label class="spunta"><input type="checkbox" id="f-inc" ${b.incassata?'checked':''}> Incassata</label>
      <label class="spunta"><input type="checkbox" id="f-rip" ${b.rip?'checked':''}> Si ripete ogni anno</label>
    </div>
    <div class="calcoli f-calc2" id="f-calc"></div>
    <p style="font-size:var(--f-piccolo);color:var(--grigio);margin:6px 0 0">Una sola data per la fattura e l'incasso: in Movimenti resta grigio finché non spunti "Incassata".</p>
    <div class="azioni">
      ${b.id?'<button class="btn chiaro" data-act="f-elimina" style="margin-right:auto">Elimina fattura</button>':''}
      <button class="btn chiaro" data-act="chiudi">Annulla</button>
      <button class="btn" data-act="f-salva">Salva</button>
    </div></div></div>`;
  calcoliFattura();
  setTimeout(()=>$('#f-prest')&&$('#f-prest').focus(),20);
}
function calcoliFattura(){
  const p=parseNum($('#f-prest').value), data=$('#f-dinc').value||oggiISO();
  if(!(p>0)){$('#f-calc').innerHTML='<span>Scrivi l\'importo della prestazione per vedere i calcoli.</span><b></b>';return}
  const c=calcFattura({prest:p,data}), ni=parseNum($('#f-nonimp').value)||0;
  $('#f-calc').innerHTML=`<span>Bollo (oltre € 77,47)</span><b>${euro(c.bollo)}</b>
    <span class="t">Fattura lorda</span><b class="t c-l">${euro(c.lordo)}</b>
    <span>Prestazione + bollo</span><b>${euro(c.conBollo)}</b>
    <span>Accantoni ${Math.round(c.perc*100)}%</span><b class="c-a">${euro(c.accant)}</b>
    <span>Integrativo 4%</span><b>${euro(c.integr)}</b>
    <span class="t">Netto</span><b class="t c-n">${euro(c.netto)}</b>${ni>0?`
    <div class="f-tot"><span>Totale da incassare<small>fattura lorda ${euro(c.lordo)} + spese non imponibili ${euro(ni)}</small></span><b>${euro(c.lordo+ni)}</b></div>`:''}`;
}
function salvaFattura(){
  const b=bozzaF;
  b.tipo=$('#f-tipo')?$('#f-tipo').value:b.tipo;b.prest=parseNum($('#f-prest').value);b.n=parseInt($('#f-n').value)||b.n;const d0=b.data,i0=b.dataInc;b.rif=$('#f-rif').value.trim();
  b.nonImp=parseNum($('#f-nonimp').value)||0;if(b.nonImp<0){toast('Le spese non imponibili devono essere positive');return}
  b.incassata=$('#f-inc').checked;b.dataInc=$('#f-dinc').value;b.data=b.dataInc; // Paolo 18/12: una sola data per fattura e incasso
  const fc=[...document.querySelectorAll('#f-conto')].find(x=>x.closest('label')); // il filtro dei Movimenti ha lo stesso id: prendo quello della finestra
  if(fc)b.conto=fc.value||b.conto;if($('#f-rip'))b.rip=$('#f-rip').checked;
  if(!(b.prest>0)){toast('Scrivi l\'importo della prestazione');return}
  if(!b.dataInc){toast('Manca la data');return}
  modifica(()=>{
    const rec={n:b.n,data:b.data,tipo:b.tipo,rif:b.rif,prest:r2(b.prest),nonImp:r2(b.nonImp),rip:b.rip};
    let f;
    if(b.id){f=S.fatture.find(x=>x.id===b.id);Object.assign(f,rec)}else{f={id:nuovoId(),...rec};S.fatture.push(f)}
    const L=calcFattura(f).lordo;
    let m=S.movimenti.find(x=>x.fat===f.id&&x.fatParte!=='rimborso');
    if(!m){m={id:nuovoId(),fat:f.id,det:(nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim(),nota:'',rip:false};S.movimenti.push(m)}
    Object.assign(m,{data:b.dataInc,ok:b.incassata,eur:-L,cat:catTipo(f.tipo),conto:b.conto,rip:b.rip});
    if(!b.id) m.det=(nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim();
    // parte non imponibile: rimborso nelle spese per attività (importo negativo = riduce le spese)
    let r=S.movimenti.find(x=>x.fat===f.id&&x.fatParte==='rimborso');
    if(f.nonImp>0){
      if(!r){r={id:nuovoId(),fat:f.id,fatParte:'rimborso',nota:'',rip:false};S.movimenti.push(r)}
      Object.assign(r,{det:('RIMBORSO SPESE '+nomeTipo(f.tipo).toUpperCase()+' '+f.rif).trim(),data:b.dataInc,ok:b.incassata,eur:-f.nonImp,cat:'spese per attività',conto:b.conto,rip:b.rip});
    }else if(r) S.movimenti=S.movimenti.filter(x=>x!==r);
  });
  toast(b.id?'Fattura aggiornata':'Fattura salvata: incasso aggiunto in Movimenti',true);chiudi();
}


/* ---- Anno nuovo ---- */
function apriNuovoAnno(anno){
  const prec=anno-1, P=saldiMensili(prec,false)[12];
  const rip=S.movimenti.filter(m=>annoDi(m.data)===prec&&m.rip&&!m.fat).length, ripF=S.fatture.filter(f=>annoDi(f.data)===prec&&f.rip).length;
  const val={};S.conti.forEach(c=>val[c.id]=r2(P[c.id]||0));
  const perc=S.impostazioni.accantonamento[anno]??S.impostazioni.accantonamento[prec]??0.25;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra larga" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Crea il ${anno}</h3>
    <p style="margin-top:0">Ti propongo come saldi al 1° gennaio ${anno} quelli calcolati al 31/12/${prec}. Confrontali con gli estratti conto e correggi i centesimi prima di confermare.</p>
    ${campoSaldi(anno,val,'data-ns',P)}
    <div class="campi-anno" style="margin-top:12px">
      <label class="campo"><span class="c-nome">Accantonamento ${anno}</span><span class="c-input"><input id="ns-perc" value="${numIt(perc*100).replace(/,00$/,'')}" inputmode="decimal"><i>%</i></span><small>delle fatture lorde</small></label>
    </div>
    <h4 style="margin:14px 0 4px">Inarcassa e imposta ${anno}</h4>
    <p style="margin:0 0 6px;font-size:var(--f-piccolo);color:var(--grigio)">Sono le cifre del ${prec}: se hai già la comunicazione di Inarcassa correggile, altrimenti lo farai dopo in Impostazioni.</p>
    ${campiFiscali(anno,S.fiscale[anno]||S.fiscale[prec]||{},'data-nf')}
    <label style="display:flex;gap:6px;align-items:center;font-size:var(--f-piccolo);margin-top:6px"><input type="checkbox" id="nf-ok"> sono già le cifre comunicate da Inarcassa per il ${anno}</label>
    <p style="font-size:var(--f-piccolo);color:var(--grigio);margin:6px 0 0">In Movimenti compariranno da soli, come previsti sul Revolut, i pagamenti del ${anno}: Inarcassa rata I (giugno) e II (settembre), conguaglio del ${anno-1} (dicembre, o 3 rate nel ${anno+1} se lo rateizzi), F24 di giugno e di novembre. Gli importi si aggiornano da soli finché non li spunti come pagati o non li cambi a mano.</p>
    <div class="calcoli">
      <span>Movimenti con ↻ "si ripete ogni anno" ricopiati (da spuntare)</span><b>${rip}</b>
      <span>Fatture con ↻ ricopiate (incasso previsto)</span><b>${ripF}</b>
    </div>
    <p style="font-size:var(--f-piccolo);color:var(--grigio)">Il ${prec} resta com'è e lo ritrovi dal selettore dell'anno. Potrai correggere i saldi anche dopo, in Impostazioni.</p>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-act="crea-anno" data-anno="${anno}">Conferma e crea il ${anno}</button></div>
  </div></div>`;
}
function creaAnno(anno){
  const prec=anno-1;
  const si={};for(const c of S.conti){const el=document.querySelector(`[data-ns="${c.id}"]`);const v=parseNum(el?el.value:0);if(isNaN(v)){toast('Controlla il saldo di '+c.nome);el&&el.focus();return}si[c.id]=r2(v)}
  const pv=parseNum($('#ns-perc').value);if(isNaN(pv)){toast('Percentuale non valida');return}
  const nf={};for(const el of document.querySelectorAll('[data-nf]')){let v=parseNum(el.value);if(isNaN(v)||v<0){toast('Controlla '+el.closest('.campo').querySelector('.c-nome').textContent);el.focus();return}nf[el.dataset.nf]=el.dataset.pc?v/100:v}
  const nfOk=$('#nf-ok')&&$('#nf-ok').checked;
  const sposta=iso=>{let d=(anno)+iso.slice(4);if(d.slice(5)==='02-29')d=anno+'-02-28';return d};
  modifica(()=>{
    S.impostazioni.saldiIniziali[anno]=si;
    S.impostazioni.accantonamento[anno]=pv/100;
    {const b=S.fiscale[anno]||{...(S.fiscale[prec]||{}),va:null,o:{}};delete b.vaPrev;S.fiscale[anno]={...b,...nf};if(nfOk)delete S.fiscale[anno].daAgg;else S.fiscale[anno].daAgg=true}
    S.fiscale[anno].autoPag=true;delete S.fiscale[anno].autoTolti;
    for(const m of S.movimenti.filter(m=>annoDi(m.data)===prec&&m.rip&&!m.fat&&!m.auto&&!['inarcassa','tasse stato'].includes(m.cat)))
      S.movimenti.push({...m,id:nuovoId(),data:sposta(m.data),ok:false});
    for(const f of S.fatture.filter(f=>annoDi(f.data)===prec&&f.rip)){
      const nf={...f,id:nuovoId(),data:sposta(f.data)};S.fatture.push(nf);
      const c=calcFattura(nf);
      S.movimenti.push({id:nuovoId(),data:nf.data,det:(nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-c.lordo,cat:catTipo(nf.tipo),conto:'CONTO',nota:'',rip:true,fat:nf.id});
      if(nf.nonImp>0)S.movimenti.push({id:nuovoId(),data:nf.data,det:('RIMBORSO SPESE '+nomeTipo(nf.tipo).toUpperCase()+' '+(nf.rif||'')).trim(),ok:false,eur:-nf.nonImp,cat:'spese per attività',conto:'CONTO',nota:'',rip:true,fat:nf.id,fatParte:'rimborso'});
    }
    S.anno=anno;HM=null;
  });
  chiudi();toast(`Creato il ${anno}`,true);
}

/* ---- Categorie, conti e note (Impostazioni) ---- */
const BOLLE_NOMI=[['','fuori dai totali'],['entrate','Entrate'],['fisse','Spese fisse'],['variabili','Spese variabili'],['fiscali','Spese per attività']];
const TIPI_CONTO=[['conto','Conto corrente'],['carta','Carta di credito'],['salvadanaio','Accantonamenti'],['deposito','Deposito'],['contanti','Contanti']];
const catProtette=()=>new Set([...Object.values(TIPO_CAT),...S.fatture.map(f=>catTipo(f.tipo)),'spese per attività']);
const usoCat=id=>S.movimenti.filter(m=>m.cat===id).length;
const usoConto=id=>S.movimenti.filter(m=>m.conto===id||m.verso===id).length;
const usoNota=n=>S.movimenti.filter(m=>m.nota===n).length+S.cointestato.filter(c=>c.nota===n).length;
const nMov=n=>n?`${n} mov.`:'non usata';
const opz=(lista,v)=>lista.map(([k,n])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(n)}</option>`).join('');
const PASTELLI=[["#b8d8c4","menta"],["#cbe6c7","pistacchio"],["#8fb78f","matcha"],["#b4cccf","azzurro"],["#c4916b","caramello"],["#d9a7cf","malva"],["#f3b2ab","rosso"],["#f7d58a","zafferano"],["#f5c1bc","rosso chiaro"],["#e2dccd","grigio"]];
const pickCol=(attr,v)=>`<span class="col-pick"><button type="button" class="col-btn" data-col-apri style="--c:${v}" title="Cambia colore"></button><input type="color" class="col-nat" ${attr} value="${v}" tabindex="-1" aria-label="Colore"></span>`;
function apriColori(btn){
  chiudiColori();const inp=btn.parentNode.querySelector('.col-nat'), v=(inp.value||'').toLowerCase();
  const pop=document.createElement('div');pop.id='col-pop';
  pop.innerHTML=PASTELLI.map(([c,n])=>`<button type="button" data-col-v="${c}" class="${c===v?'on':''}" style="--c:${c}" title="${n}"></button>`).join('')+`<button type="button" class="piu ${PASTELLI.some(([c])=>c===v)?'':'on'}" data-col-piu title="Altri colori">+</button>`;
  document.body.appendChild(pop);const r=btn.getBoundingClientRect();
  pop.style.left=Math.min(window.innerWidth-pop.offsetWidth-8,r.left+window.scrollX)+'px';pop.style.top=(r.bottom+window.scrollY+6)+'px';
  pop._inp=inp;
}
function chiudiColori(){const p=$('#col-pop');if(p)p.remove()}
function scegliColore(inp,v){inp.value=v;const b=inp.parentNode.querySelector('.col-btn');if(b)b.style.setProperty('--c',v);inp.dispatchEvent(new Event('change',{bubbles:true}))}
function rigaCat(c){
  const u=usoCat(c.id), prot=catProtette().has(c.id);
  return `<div class="voce" data-cat="${esc(c.id)}">
    ${pickCol('data-cat-campo="colore"',c.colore)}
    <input type="text" data-cat-campo="nome" value="${esc(c.nome)}" aria-label="Nome categoria">
    <select data-cat-campo="bolla" aria-label="Macrocategoria">${opz(BOLLE_NOMI,c.bolla||'')}</select>
    <span class="uso">${nMov(u).replace('usata','usata')}</span>
    <span class="sposta" title="Sposta in un altro gruppo">⇄<select data-cat-campo="gruppo" aria-label="Sposta in un altro gruppo">${opz(S.gruppi.map(g=>[g.id,g.nome]),c.gruppo)}</select></span>
    <button class="x" data-act="cat-elimina" ${prot?'disabled title="Serve alle fatture: puoi rinominarla ma non eliminarla"':'title="Elimina"'}>✕</button></div>`;
}
function schedaCategorie(){
  return `<div class="scheda imp-cat"><h3>🏷️ Categorie</h3><p>Raccolte in gruppi. Il colore lo vedi in Movimenti e nel calendario; la macrocategoria dice in quale totale finiscono ("fuori dai totali" per i movimenti tra conti).</p>
  <div class="imp-gruppi">
  ${S.gruppi.map((g,i)=>{const cs=S.categorie.filter(c=>c.gruppo===g.id);return `<div class="gruppo-blocco" style="--g:${g.colore||'#e2dccd'}">
    <div class="gruppo-testa">${pickCol(`data-gr-col="${esc(g.id)}"`,g.colore||'#e2dccd')}<input type="text" data-gr-nome="${esc(g.id)}" value="${esc(g.nome)}" title="Nome del gruppo: clicca per cambiarlo">
      ${cs.length?'':`<button class="x" data-act="gr-elimina" data-gr="${esc(g.id)}" title="Elimina il gruppo vuoto">✕</button>`}</div>
    <div class="elenco"><div class="voce voce-testa"><span></span><span>Nome</span><span>Macrocategoria</span><span></span><span></span><span></span></div>${cs.map(rigaCat).join('')}</div>
    <button class="agg" data-act="cat-nuova" data-gr="${esc(g.id)}">+ Categoria in ${esc(g.nome)}</button></div>`}).join('')}
  <button class="gruppo-nuovo" data-act="gr-nuovo">+ Nuovo gruppo</button></div></div>`;
}
function schedaConti(){
  return `<div class="scheda imp-conti"><h3>🏦 Conti</h3><p>La sigla è il nome corto in Movimenti. Le carte si addebitano il mese dopo. Il saldo al 1° gennaio va in Dati di partenza.</p>
  <div class="elenco"><div class="voce v-conto voce-testa"><span></span><span>Nome</span><span>Sigla</span><span>Tipo</span><span>Dettaglio</span><span></span><span></span></div>
  ${S.conti.map(c=>{const u=usoConto(c.id), coi=c.tipo==='cointestato', prot=coi||c.id==='CONTO';
    const extra=c.tipo==='carta'?`<select data-conto-campo="addebito" title="Conto su cui si addebita">${opz(S.conti.filter(x=>x.tipo==='conto').map(x=>[x.id,'addebito su '+(x.sigla||x.id)]),c.addebito)}</select>`
      :coi?`<span class="c-input"><input type="text" data-conto-campo="quota" value="${numIt((c.quota??1)*100).replace(/,00$/,'')}" title="La tua quota"><i>%</i></span>`:'<span></span>';
    return `<div class="voce v-conto" data-cid="${esc(c.id)}">
      ${pickCol('data-conto-campo="colore"',c.colore)}
      <input type="text" data-conto-campo="nome" value="${esc(c.nome)}" aria-label="Nome del conto">
      <input type="text" data-conto-campo="sigla" value="${esc(c.sigla||c.id)}" aria-label="Sigla" style="text-transform:uppercase">
      <select data-conto-campo="tipo" ${prot?'disabled title="Il tipo di questo conto non si cambia"':''}>${coi?'<option>Cointestato</option>':opz(TIPI_CONTO,c.tipo)}</select>
      ${extra}
      <span class="uso">${coi?'pagina sua':nMov(u).replace('non usata','non usato')}</span>
      <button class="x" data-act="conto-elimina" ${prot?`disabled title="${coi?'Il cointestato ha la sua pagina: non si elimina':'È il conto principale (incassi delle fatture): non si elimina'}"`:'title="Elimina"'}>✕</button></div>`}).join('')}</div>
  <button class="agg" data-act="conto-nuovo">+ Nuovo conto</button></div>`;
}
function schedaNote(){
  return `<div class="scheda imp-note"><h3>📌 Note</h3>
  <p>Etichette per i movimenti. Con "colora la riga" la riga in Movimenti prende il colore della nota.</p>
  <div class="elenco"><div class="voce v-nota voce-testa"><span></span><span>Nome</span><span>Colora</span><span></span><span></span></div>${S.note.map((n,i)=>`<div class="voce v-nota" data-nid="${i}">
    ${pickCol('data-nota-campo="colore"',n.colore)}
    <input type="text" data-nota-campo="nome" value="${esc(n.nome)}" aria-label="Nome della nota">
    <label class="chk" title="Colora tutta la riga in Movimenti"><input type="checkbox" data-nota-campo="evidenzia" ${n.evidenzia?'checked':''}><span class="chk-t"> colora la riga</span></label>
    <span class="uso">${nMov(usoNota(n.nome))}</span>
    <button class="x" data-act="nota-elimina" title="Elimina (la nota sparisce dai movimenti)">✕</button></div>`).join('')}</div>
  <button class="agg" data-act="nota-nuova">+ Nuova nota</button></div>`;
}
function nomeLibero(base,usati){let n=base,i=2;while(usati.includes(n.toLowerCase()))n=base+' '+i++;return n}
function apriSposta(tipo,id){
  const isCat=tipo==='cat', el=isCat?S.categorie.find(c=>c.id===id):S.conti.find(c=>c.id===id);
  const n=isCat?usoCat(id):usoConto(id);
  const alt=isCat?S.categorie.filter(c=>c.id!==id).map(c=>[c.id,(S.gruppi.find(g=>g.id===c.gruppo)||{}).nome+' › '+c.nome])
                 :contiMov().filter(c=>c.id!==id).map(c=>[c.id,c.nome]);
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Elimina ${isCat?'la categoria':'il conto'} “${esc(el.nome)}”</h3>
    <p style="margin-top:0">${n} moviment${n===1?'o usa':'i usano'} ${isCat?'questa categoria':'questo conto'}. Dove li sposto?</p>
    <div class="campi"><label>Sposta in<select id="sposta-in">${opz(alt,'')}</select></label></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-act="sposta-ok" data-tipo-el="${tipo}" data-id-el="${esc(id)}">Sposta ed elimina</button></div>
  </div></div>`;
}
function eliminaCon(tipo,id,verso){
  modifica(()=>{
    if(tipo==='cat'){S.movimenti.forEach(m=>{if(m.cat===id)m.cat=verso});S.categorie=S.categorie.filter(c=>c.id!==id)}
    else{S.movimenti.forEach(m=>{if(m.conto===id)m.conto=verso;if(m.verso===id)m.verso=verso});S.conti=S.conti.filter(c=>c.id!==id)}
  });
  toast((tipo==='cat'?'Categoria':'Conto')+' eliminat'+(tipo==='cat'?'a':'o'),true);
}
function focusUltimo(sel){setTimeout(()=>{const l=[...document.querySelectorAll(sel)].pop();if(l){l.focus();l.select&&l.select();l.scrollIntoView({block:'center'})}},30)}
/* ---- Impostazioni e backup ---- */
function aiutoSaldo(c,anno,valPrec){
  if(c.tipo==='carta') return 'carte di dicembre, escono a gennaio';
  if(c.tipo==='cointestato') return `saldo intero · tua quota ${Math.round((c.quota??1)*100)}%`;
  return valPrec!=null?`previsto al 31/12/${anno-1}: ${euro(valPrec)}`:'&nbsp;';
}
function campiFiscali(a,d,attr){
  const pcv=v=>numIt((+v||0)*100).replace(/,00$/,'').replace(/,(\d)0$/,',$1');
  const FK={s:'sogg',i:'integr',m:'mat',aS:'sogg',aI:'imposta'};
  const c=(k,nome,v,unit,aiuto)=>`<label class="campo col" style="--c:${FIS_COL[FK[k]||FK[k[0]]]}"><span class="c-nome"><i class="c-q"></i>${nome}</span><span class="c-input"><input ${attr}="${k}" ${unit==='%'?'data-pc="1"':''} value="${unit==='%'?pcv(v):numIt(+v||0)}" inputmode="decimal"><i>${unit}</i></span><small>${aiuto}</small></label>`;
  return `<div class="campi-anno campi-fis">
    ${c('s1','Soggettivo · rata I',d.s1,'€','minimi, si paga a giugno')}${c('s2','Soggettivo · rata II',d.s2,'€','minimi, si paga a settembre')}
    ${c('i1','Integrativo · rata I',d.i1,'€','minimi, si paga a giugno')}${c('i2','Integrativo · rata II',d.i2,'€','minimi, si paga a settembre')}
    ${c('m1','Maternità · rata I',d.m1,'€','si paga a giugno')}${c('m2','Maternità · rata II',d.m2,'€','si paga a settembre')}
    ${c('aS','Aliquota soggettivo',d.aS,'%','per il conguaglio Inarcassa')}${c('aI','Aliquota imposta',d.aI,'%','5% i primi 5 anni, poi 15%')}
    <label class="campo col" style="--c:${FIS_COL.sogg}"><span class="c-nome"><i class="c-q"></i>Conguaglio ${a}</span><span class="c-input"><select ${attr}="rate" class="c-sel"><option value="1" ${(+d.rate||1)>1?'':'selected'}>in un'unica rata (dicembre ${a+1})</option><option value="3" ${(+d.rate||1)>1?'selected':''}>in 3 rate nel ${a+2} (+1% interessi)</option></select></span><small>marzo, luglio, novembre</small></label>
  </div>`;
}
function campoSaldi(anno,valori,attr,prec){
  return `<div class="campi-anno">${S.conti.map(c=>`<label class="campo col" style="--c:${c.tipo==='cointestato'?'var(--coi)':c.colore||'#e2dccd'}"><span class="c-nome" title="${esc(c.nome)}"><i class="c-dot">${ico(ICONE[c.tipo]?c.tipo:"netto")}</i>${esc(c.nome)}</span>
    <span class="c-input"><input ${attr}="${c.id}" value="${numIt(+valori[c.id]||0)}" inputmode="decimal"><i>€</i></span>
    <small>${c.tipo==='carta'&&prec?`previste al 31/12/${anno-1}: ${euro(prec[c.id]||0)}`:aiutoSaldo(c,anno,prec?prec[c.id]||0:null)}</small></label>`).join('')}</div>`;
}
function schedaTrimPrec(a){ // serve solo se il IV trimestre dell'anno prima non è nell'app
  const d=datiTrim(a-1,4); if(d&&d.a===a-1&&d.q===4) return '';
  const tp=(S.impostazioni.trimPrec||{})[a]||{}, perc=S.impostazioni.accantonamento[a]??0.25;
  const inc=tp.inc||0, acc=tp.acc??inc*perc, att=tp.att||0, netto=inc-acc-att;
  const COL={inc:['#cbe6c7','entrate'],acc:['#ded7c9','salvadanaio'],att:[coloreCat('spese per attività')||'#f7d58a','fiscali']};
  const campo=(k,nome,v,aiuto,ph)=>`<label class="campo col" style="--c:${COL[k][0]}"><span class="c-nome"><i class="c-dot">${ico(COL[k][1])}</i>${nome}</span><span class="c-input"><input data-trimprec="${k}" value="${v==null?'':numIt(v)}" placeholder="${ph||''}" inputmode="decimal"><i>€</i></span><small>${aiuto}</small></label>`;
  return `<div class="tp-box"><h4>IV trimestre ${a-1} · per lo stipendio di gennaio – marzo ${a}</h4>
    <p>L'app parte dal 1° gennaio ${a}, quindi non conosce ottobre – dicembre ${a-1}. Scrivi questi tre numeri e il I trimestre avrà il suo stipendio come gli altri.</p>
    <div class="campi-anno">
      ${campo('inc','Incassato ott – dic '+(a-1),tp.inc,'entrate arrivate su Unicredit')}
      ${campo('acc','Accantonamento',tp.acc,tp.acc==null?'se lo lasci vuoto: '+Math.round(perc*100)+'% dell\'incassato':'quanto hai spostato sul Revolut',inc?numIt(inc*perc):'')}
      ${campo('att','Spese per l\'attività',tp.att,'pagate da Unicredit (Inarcassa, tasse…)')}
    </div>
    ${inc?`<div class="tp-ris"><span>Netto IV trim ${a-1} <b>${euro(netto)}</b></span><span>→ stipendio gen – mar <b>${euro(netto/3)}</b> al mese</span></div>`:''}
  </div>`;
}
function schedaTetto(a){
  const riga=y=>{const T=((S.impostazioni.tetto||{})[y])||{};return `<div class="tt-riga"><span class="tt-a">${y}</span>
    <label class="tt-base"><span>€ al mese</span><span class="tt-in"><input data-tetto="${y}" value="${T.base!=null?numIt(T.base).replace(/,00$/,''):''}" placeholder="nessuno" inputmode="decimal"></span></label>
    <div class="tt-mesi">${MESI3.map((n,i)=>{const v=T.m&&T.m[i+1]!=null?T.m[i+1]:null;return `<label class="${v!=null?'div':''}"><span>${n}</span><input data-tetto-m="${y}-${i+1}" value="${v!=null?numIt(v).replace(/,00$/,''):''}" placeholder="${T.base!=null?numIt(T.base).replace(/,00$/,''):''}" inputmode="decimal" title="Solo se ${MESI[i]} vuoi un tetto diverso"></label>`}).join('')}</div></div>`};
  return `<div class="imp-sez imp-tetto"><h4>${ico('variabili')} Tetto delle spese variabili</h4>
    <p>Quanto ti imposti di spendere al mese di variabili (le fisse no: sono obbligatorie; le spese di coppia con la nota DA DIVIDERE nemmeno: le tenete a parte su Splitwise). Se un mese vuoi un tetto diverso, scrivilo sotto il mese. Vuoto = nessun tetto.</p>
    ${riga(a)}${riga(a+1)}</div>`;
}