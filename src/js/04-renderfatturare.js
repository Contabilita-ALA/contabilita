function renderFatturare(){
  const X=qdfDati(), e0=v=>(v<-0.5?'− ':'')+'€ '+numIt(Math.abs(Math.round(v))).replace(/,00$/,'');
  const campo=(k,tit,sub,cc,ic)=>{const man=X.I[k]!=null&&X.I[k]!=='';
    return `<div class="qf-r c-${cc}"><span class="ic-ico" style="--b:var(--qf-${cc})">${ico(ic)}</span><span class="qf-t"><b>${tit}</b><small>${sub}${man?` · <button class="qf-rip" data-qdf-rip="${k}">↺ torna a ${e0(X.auto[k])}</button>`:''}</small></span>
      <span class="dp-eur qf-in ${man?'man':''}">€<input data-qdf="${k}" inputmode="decimal" value="${numIt(Math.round(k==='fis'?X.F:k==='var'?X.V:k==='att'?X.A:X.R)).replace(/,00$/,'')}"></span><span class="qf-m">al mese</span></div>`};
  const nRif=X.rif.length===12?'tutto l\'anno':`media ${MESI[X.rif[0]-1].slice(0,3)}–${MESI[X.rif[X.rif.length-1]-1].slice(0,3)}`;
  const sx=`<div class="tb-meta"><div class="tq-meta-t"><span class="n">1</span>Quanto ti serve<small>scrivi le cifre che vuoi, le altre si aggiornano</small></div>
    <section class="tq-p qf-in-p">
      ${campo('fis','Spese fisse','da Unicredit, '+nRif,'fis','fisse')}
      ${campo('var','Spese variabili',X.tetto!=null&&(X.I.var==null||X.I.var==='')?(X.cop>0.5?'tetto + spese di coppia ≈ '+euro(Math.round(X.cop)).replace(/,00$/,''):'il tuo tetto del mese'):'da Unicredit, '+nRif,'var','variabili')}
      ${campo('ris','Risparmio che vuoi mettere da parte','scegli tu: è quello che deve avanzare ogni mese','ris','salvadanaio')}
      <div class="qf-tot"><span>Stipendio che ti serve</span><b>${e0(X.stip)}<small> al mese</small></b></div>
      ${campo('att','Spese per l\'attività','pagate da Unicredit, '+nRif,'att','fiscali')}
    </section>
    <section class="tq-p qf-cascata"><h3>${ico('netto')} Dallo stipendio al fatturato</h3>
      <div class="qf-c"><span>Stipendio × 3 mesi</span><b>${e0(X.nettoQ)}</b></div>
      <div class="qf-c"><span>+ spese per l'attività del trimestre</span><b>${e0(X.A*3)}</b></div>
      <div class="qf-c"><span>+ accantonamento del ${Math.round(X.perc*100)}% sul Revolut per tasse e Inarcassa</span><b>${e0(X.lordoQ*X.perc)}</b></div>
      <div class="qf-c big"><span>Da incassare ogni trimestre<small>lordo, con il 4% e il bollo</small></span><b>${e0(X.lordoQ)}</b></div>
      <div class="qf-c big fat"><span>Da fatturare ogni trimestre<small>prestazione, cioè ${e0(X.prestQ/3)} al mese</small></span><b>${e0(X.prestQ)}</b></div>
    </section></div>`;
  const mx=Math.max(X.lordoQ,...X.Q.map(q=>q.inc+q.attese),1);
  const righe=X.Q.map(q=>{const tot=q.inc+q.attese, d=tot-X.lordoQ;
    return `<div class="qf-q ${q.stato==='in corso'?'ora':q.stato==='da venire'?'fut':''}" data-trim-home="${q.q}" title="Clicca per il trimestre">
      <span class="qf-q-n">${ROMANI[q.q-1]} trim<small>${q.stato}</small></span>
      <span class="qf-q-b"><i class="inc" style="width:${q.inc/mx*100}%"></i><i class="att" style="width:${q.attese/mx*100}%"></i><em style="left:${X.lordoQ/mx*100}%"></em></span>
      <span class="qf-q-v">${e0(q.inc)}${q.attese>0.5?`<small>+ ${e0(q.attese)} attese</small>`:`<small>${q.nFat} fatture</small>`}</span>
      <span>${q.stato==='da venire'&&tot<0.5?'<span class="gr">—</span>':`<span class="tq-d ${d>=-0.5?'ok':'no'}">${d>=-0.5?'+ ':'mancano '}${e0(Math.abs(d)).slice(2)}</span>`}</span></div>`}).join('');
  const ora=X.Q.find(q=>q.stato==='in corso'), manca=ora?X.lordoQ-ora.inc-ora.attese:null;
  const dx=`<div class="tb-meta dx"><div class="tq-meta-t"><span class="n">2</span>Come stai andando nel ${X.a}<small>incassato su Unicredit, trimestre per trimestre</small></div>
    <div class="cl-k qf-k">
      <div class="tq-k k-e"><div class="tq-k-t"><span>${ico('entrate')}Ti serve a trimestre</span></div><div class="tq-k-v">${e0(X.lordoQ)}</div><div class="tq-k-s">da incassare</div></div>
      <div class="tq-k ${manca!=null&&manca>0.5?'k-s':'k-e'}"><div class="tq-k-t"><span>${ico('calendario')}${ora?ROMANI[ora.q-1]+' trim: ':''}${manca!=null&&manca>0.5?'mancano':'ci sei'}</span></div><div class="tq-k-v">${manca==null?'—':e0(Math.abs(manca))}</div><div class="tq-k-s">${ora?`incassati ${e0(ora.inc)}${ora.attese>0.5?' + '+e0(ora.attese)+' attese':''}`:'nessun trimestre in corso'}</div></div>
      <div class="tq-k k-a"><div class="tq-k-t"><span>${ico('netto')}Col tuo incasso medio</span></div><div class="tq-k-v">${X.stipMedio==null?'—':e0(X.stipMedio)}</div><div class="tq-k-s">${X.incMedio==null?'nessun trimestre chiuso':`di stipendio al mese (incassi ${e0(X.incMedio)} a trim)`}</div></div></div>
    <section class="tq-p qf-qs"><h3>${ico('anno')} Trimestre per trimestre<small><i class="qf-lg inc"></i>incassato <i class="qf-lg att"></i>atteso <i class="qf-lg tac"></i>quello che ti serve</small></h3>${righe}
      <p class="qf-nota">L'incasso di un trimestre diventa lo stipendio del trimestre dopo. ${X.stipMedio!=null?(X.stipMedio>=X.stip-0.5?`Con quanto incassi di solito <b class="ok">ci stai dentro</b>: avanzano ${e0(X.stipMedio-X.stip)} al mese oltre al risparmio.`:`Con quanto incassi di solito <b class="no">mancano ${e0(X.stip-X.stipMedio)} al mese</b>: servono ${e0(X.lordoQ-X.incMedio)} di incassi in più a trimestre, oppure meno spese.`):''}</p></section></div>`;
  $('#main').innerHTML=`<div class="tq tb qf"><div class="tq-testa"><h1>Quanto devo fatturare</h1><span class="tq-mesi">${X.a}</span><span class="tb-scen">le cifre che scrivi restano salvate per il ${X.a}</span></div><div class="tb-due">${sx}${dx}</div></div>`;
}
document.addEventListener('change',e=>{const i=e.target.closest('[data-qdf]');if(!i)return;const k=i.dataset.qdf,v=parseNum(i.value);
  if(i.value.trim()!==''&&(isNaN(v)||v<0)){toast('Cifra non valida');return}
  modifica(()=>{S.impostazioni.qdf=S.impostazioni.qdf||{};const I=S.impostazioni.qdf[S.anno]=S.impostazioni.qdf[S.anno]||{};if(i.value.trim()==='')delete I[k];else I[k]=v});});
document.addEventListener('click',e=>{const b=e.target.closest('[data-qdf-rip]');if(!b)return;
  modifica(()=>{const I=((S.impostazioni.qdf||{})[S.anno])||{};delete I[b.dataset.qdfRip]})});

/* ===== Obiettivi di risparmio (Paolo 13/11/2026) =====
   Gli obiettivi si pagano con quello che AVANZA DALLO STIPENDIO (stipendio del mese − spese fisse e variabili), non col deposito:
   il deposito Revolut serve solo a far fruttare i soldi con gli interessi.
   Ogni mese l'avanzo va al primo obiettivo non ancora pieno, poi al secondo… (dal mese in cui l'obiettivo è stato creato). */
const OB_TIPI=[['vacanza','Vacanza','calendario','#b8d8c4'],['auto','Auto','carta','#b4cccf'],['casa','Casa','cointestato','#f3b2ab'],['pc','Computer o lavoro','fattura','#e2c8b5'],['regali','Regali','salvadanaio','#8fb78f'],['annuali','Bollo e assicurazione','rate','#f7d58a'],['altro','Altro','salvadanaio','#ded7c9']];
function obLista(){return (S.impostazioni.obiettivi||[]).filter(o=>!o.auto)}
function obMeseN(iso){return +iso.slice(0,4)*12+ +iso.slice(5,7)-1}
function obMeseTxt(n){return MESI3[n%12]+' '+Math.floor(n/12)}
function obMeseISO(n){return Math.floor(n/12)+'-'+String(n%12+1).padStart(2,'0')}
function obMesi(a,D){ // anno a: stipendio (netto del trim prima ÷ 3) − fisse − variabili; mesi futuri: previste, media dei mesi chiusi, tetto variabili
  const o=new Date(), mO=o.getFullYear()===a?o.getMonth()+1:(o.getFullYear()>a?13:0), ch=D.chiusi||[];
  const med=id=>ch.length?ch.reduce((s,m)=>s+speseUni(a,[m],id).pag,0)/ch.length:0, mF=med('fisse'), mV=med('variabili'), mC=coppiaMedia(a);
  const st={};[1,2,3,4].forEach(q=>{const n=nettoTrim(a,q-1);st[q]=n==null?null:n/3});
  let cum=0;return [1,2,3,4,5,6,7,8,9,10,11,12].map(m=>{const F0=speseUni(a,[m],'fisse'), V0=speseUni(a,[m],'variabili'), T0=speseUni(a,[m],'tetto'), fut=m>mO, cor=m===mO, tm=tettoMese(a,m);
    const F=fut?Math.max(F0.pag+F0.prv,mF):F0.pag+F0.prv, V=fut?(tm!=null?tm+mC:Math.max(V0.pag+V0.prv,mV)):V0.pag+V0.prv, Vt=fut?(tm??V):T0.pag+T0.prv, s=st[Math.ceil(m/3)];
    const r=s==null?null:s+aggiuntiUni(a,[m])-F-V;if(r!=null)cum+=r;return {a,m,fut,cor,st:s,F,V,Vt,tm,r,cum}})}
function obMesiN(a){ // anno dopo, dalla Previsione: stipendio del I trim = netto del IV trim di quest'anno, poi netto dei trimestri dell'anno dopo
  let PV=null;try{PV=datiPrevisione(a,pvVaX(a+1))}catch(e){}
  const sm=(v,mm)=>mm.reduce((s,m)=>s+((v||{})[m]||0),0), netQ=k=>{const mm=[k*3-2,k*3-1,k*3], e=sm(PV.totE,mm);return e-e*PV.perc};
  const st={1:(()=>{const n=conScen(()=>nettoTrim(a,4));return n==null?null:n/3})()};[2,3,4].forEach(q=>{st[q]=PV&&PV.lordo>0.5?netQ(q-1)/3:null});
  let cum=0;return [1,2,3,4,5,6,7,8,9,10,11,12].map(m=>{const F=PV?sm(PV.fisse,[m]):0, V=PV?sm(PV.vari,[m]):0, s=st[Math.ceil(m/3)], r=s==null||!PV?null:s-F-V;if(r!=null)cum+=r;
    return {a:a+1,m,fut:1,cor:0,st:s,F,V,Vt:tettoMese(a+1,m)??V,tm:tettoMese(a+1,m),r,cum,senzaEnt:!(PV&&PV.lordo>0.5)}})}
function obDati(sim){
  sim=+sim||0;
  const a=S.anno, D=datiConti(a), oggi=oggiISO(), nOra=obMeseN(oggi), M=obMesi(a,D), MN=obMesiN(a), I=S.impostazioni, perc=I.obModo==='perc', fatti=I.obMesi||{};
  let PM=null;const mese=n=>{const y=Math.floor(n/12);if(y===a-1){if(!PM)PM=obMesi(a-1,datiConti(a-1));return PM[n%12]}return y===a?M[n%12]:y===a+1?MN[n%12]:null}; // anno dopo: i mesi dell'anno prima contano con gli avanzi veri
  // avanzo medio previsto nei prossimi 12 mesi (anche i mesi in rosso contano)
  const prox=[];for(let n=nOra;n<nOra+12;n++){const x=mese(n);if(x&&x.r!=null)prox.push(x.r)}
  const A=prox.length?prox.reduce((s,v)=>s+v,0)/prox.length:0;
  const av=n=>{const x=mese(n);return (x&&x.r!=null?x.r:Math.max(0,A))+(n>=nOra?sim:0)}; // oltre la previsione: l'avanzo medio
  const T=obLista().map((o,i)=>{const t=OB_TIPI.find(t=>t[0]===o.tipo)||OB_TIPI[OB_TIPI.length-1];
    let fine=o.entro?obMeseN(o.entro+'-01'):null, dalN=o.dal?obMeseN(o.dal+'-01'):nOra;
    if(o.ogni&&fine!=null&&!o.arch){while(fine<nOra)fine+=12;dalN=Math.max(dalN,fine-11)} // spesa che torna ogni anno: si riparte dopo la scadenza
    return {...o,i,ic:t[2],col:t[3],target:+o.target||0,dalN,fine,archN:o.arch&&o.archivio?obMeseN(o.archivio+'-01'):null,hai:0,pronto:null,ora:0,pc:+o.perc||0}});
  // mese per mese: l'avanzo (se positivo) va agli obiettivi attivi: in ordine (prima il 1°) oppure in percentuale
  const rem=T.map(o=>o.target), n0=T.length?Math.min(...T.map(o=>o.dalN)):nOra, attivo=(o,i,n)=>rem[i]>0.5&&o.dalN<=n&&!(o.arch&&(o.archN==null||n>=o.archN));
  const contaHai=n=>n<nOra||(n===nOra&&fatti[obMeseISO(nOra)]);
  for(let n=n0;n<n0+600&&T.some((o,i)=>!o.arch&&rem[i]>0.5);n++){let x=Math.max(0,av(n));
    const dai=(i,p)=>{p=Math.min(p,rem[i]);rem[i]-=p;x-=p;if(contaHai(n))T[i].hai+=p;if(n===nOra)T[i].ora+=p;if(rem[i]<0.5)T[i].pronto=n};
    if(perc){for(let g=0;g<4&&x>0.005;g++){const ids=T.map((o,i)=>i).filter(i=>attivo(T[i],i,n));if(!ids.length)break;
        const sAss=T.filter(o=>!o.arch).reduce((s,o)=>s+(o.pc>0?o.pc:0),0), nSenza=T.filter(o=>!o.arch&&!(o.pc>0)).length, wS=nSenza?Math.max(0,100-sAss)/nSenza:0, w=ids.map(i=>T[i].pc>0?T[i].pc:wS), sw=w.reduce((s,v)=>s+v,0), x0=x;ids.forEach((i,j)=>dai(i,sw>0?x0*w[j]/sw:x0/ids.length))}}
    for(let i=0;i<T.length&&x>0.005;i++)if(attivo(T[i],i,n))dai(i,x); // quello che resta va in ordine
  }
  const L=T.filter(o=>!o.arch), arch=T.filter(o=>o.arch);
  L.forEach(o=>{o.manca=Math.max(0,o.target-o.hai);o.fatto=o.target>0.5&&o.manca<0.5;
    o.mesi=o.fine==null?null:Math.max(1,o.fine-nOra+1);o.alMese=o.fine==null||o.fatto?null:o.manca/o.mesi;o.inTempo=o.fine==null||o.pronto!=null&&o.pronto<=o.fine;
    const x=o.pronto!=null&&!o.fatto&&mese(o.pronto);if(x&&!sim)(x.ob=x.ob||[]).push(o)});
  const servono=L.reduce((s,o)=>s+(o.alMese||0),0), tm=tettoMese(a,Math.min(12,Math.max(1,(nOra%12)+1)));
  const ch=D.chiusi||[], mV=ch.length?ch.reduce((s,m)=>s+speseUni(a,[m],'variabili').pag,0)/ch.length:null;
  const quota=L.some(o=>!o.fatto)?Math.max(servono,L.reduce((s,o)=>s+o.ora,0)):0;
  return {a,D,M,MN,A,L,arch,nOra,servono,tm,mV,perc,quota,meseOra:obMeseISO(nOra),fattoOra:!!fatti[obMeseISO(nOra)],tot:L.reduce((s,o)=>s+o.target,0),manca:L.reduce((s,o)=>s+o.manca,0)};
}
function obPromemoria(){ // per la Home: quanto mettere da parte questo mese per gli obiettivi
  const o=new Date();if(S.anno!==o.getFullYear()||!obLista().some(x=>!x.arch))return null;
  let X;try{X=obDati()}catch(e){return null}
  return X.quota>0.5||X.fattoOra?{mese:X.meseOra,quota:X.quota,fatto:X.fattoOra,m:X.nOra%12}:null;
}
function obTagli(a,D){ // dove tagliare: categorie variabili in cui negli ultimi 3 mesi chiusi spendi più della tua media
  const ch=D.chiusi||[];if(ch.length<4)return [];
  const ul=ch.slice(-3), som=(id,ms)=>S.movimenti.filter(x=>annoDi(x.data)===a&&ms.includes(meseDi(x.data))&&!x.giro&&x.ok&&daUni(x)&&x.cat===id&&!fuoriBud(x)).reduce((s,x)=>s+x.eur,0);
  return S.categorie.filter(c=>bollaDi(c.id)==='variabili').map(c=>{const med=som(c.id,ch)/ch.length, rec=som(c.id,ul)/ul.length;return {c,med,rec,d:rec-med}})
    .filter(x=>x.d>5).sort((x,y)=>y.d-x.d).slice(0,3).map(x=>({...x,mesi:ul}));
}
/* ---- tre modi di disegnare i risparmi mese per mese (proposte 13/11: UI.obVista A/B/C) ---- */
function obStriscia(X,e0,n0){
  const v=UI.obVista||'D', vN=v!=='D'&&UI.obAnno===X.a+1, MM=v==='D'?X.M.concat(X.MN.slice(0,3)):vN?X.MN:X.M, aS=vN?X.a+1:X.a; // D (Paolo 13/11): tutto il 2026 + i primi 3 mesi dell'anno dopo
  const anno=MM.filter(x=>x.r!=null&&x.a===aS).reduce((s,x)=>s+x.r,0), dopo=v==='D'?X.MN.slice(0,3).filter(x=>x.r!=null).reduce((s,x)=>s+x.r,0):null;
  const pil=`<span class="ob-pil"><button data-ob-anno="${X.a}" class="${vN?'':'on'}">${X.a}</button><button data-ob-anno="${X.a+1}" class="${vN?'on':''}">${X.a+1} previsto</button></span>`;
  const sub=(vN||v==='D'&&X.a+1===MM[MM.length-1].a&&MM[MM.length-1].r==null)&&X.MN[0].senzaEnt?`<b class="no">mancano le entrate ${aS} nella Previsione</b>: c'è solo il I trimestre`:`stipendio del mese − spese fisse e variabili`;
  const tit=`<h3>${ico('calendario')} Quanto ti avanza ogni mese ${v==='D'?'':pil}<small>${sub} · ${pvBase()==='prev'?'con le fatture previste':'solo fatture incassate'}</small><span class="ob-str-t">nel ${aS} <b class="${anno<-0.5?'no':'ok'}">${anno<-0.5?'− ':'+ '}${e0(Math.abs(anno)).slice(2)}</b>${dopo!=null?` · gen–mar ${X.a+1} <b class="${dopo<-0.5?'no':'ok'}">${dopo<-0.5?'− ':'+ '}${e0(Math.abs(dopo)).slice(2)}</b>`:''}</span></h3>`;
  const tip=x=>`${MESI[x.m-1]} ${x.a}${x.fut?' (previsto)':''}: stipendio ${x.st==null?'—':e0(x.st)} − fisse ${e0(x.F)} − variabili ${e0(x.V)}${x.tm!=null?' (tetto '+e0(x.tm)+(x.V-x.Vt>0.5?', più '+e0(x.V-x.Vt)+' di coppia fuori dal tetto':'')+')':''} = ${x.r==null?'—':e0(x.r)}`;
  const flag=x=>(x.ob||[]).map(o=>`<em style="background:${o.col}" title="Arrivi a ${esc(o.nome)}">✓ ${esc(o.nome)}</em>`).join('');
  const W=1000,H=150;let corpo='';
  if(v==='A'){ // colonne dell'avanzo + linea "messo da parte da gennaio"
    const mx=Math.max(1,...MM.map(x=>Math.abs(x.r||0))), mc=Math.max(1,...MM.map(x=>Math.abs(x.r==null?0:x.cum))), sc=Math.max(mx,mc), z=H/2, Y=val=>z-val/sc*(H/2-12), cw=W/12;
    const pts=MM.filter(x=>x.r!=null).map(x=>`${(x.m-0.5)*cw},${Y(x.cum)}`).join(' ');
    corpo=`<div class="ob-a"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" class="ob-a-svg"><line x1="0" x2="${W}" y1="${z}" y2="${z}" class="z"/>
      ${MM.map(x=>x.r==null?'':`<rect x="${(x.m-1)*cw+cw*0.2}" width="${cw*0.6}" y="${Math.min(z,Y(x.r))}" height="${Math.abs(Y(x.r)-z)}" class="${x.r<0?'neg':'pos'} ${x.fut?'fut':''}"><title>${tip(x)}</title></rect>`).join('')}
      <polyline points="${pts}" class="cum"/>${MM.filter(x=>x.r!=null).map(x=>`<circle cx="${(x.m-0.5)*cw}" cy="${Y(x.cum)}" r="4" class="cum"><title>da gennaio ${e0(x.cum)}</title></circle>`).join('')}</svg>
      <div class="ob-a-m">${MM.map(x=>`<div class="${x.cor?'ora':''} ${x.fut?'fut':''}" title="${tip(x)}"><b class="${x.r==null?'':x.r<-0.5?'no':'ok'}">${x.r==null?'—':(x.r<-0.5?'− ':'+ ')+n0(Math.abs(x.r))}</b><span>${MESI3[x.m-1]}${x.cor?' · ora':''}</span>${flag(x)}</div>`).join('')}</div>
      <div class="ob-leg"><span><i class="pos"></i>avanza</span><span><i class="neg"></i>manca</span><span><i class="fut"></i>previsto</span><span><i class="cum"></i>messo da parte da gennaio</span></div></div>`;
  } else if(v==='B'){ // stipendio contro spese: dove si può risparmiare (le variabili)
    const mx=Math.max(1,...MM.map(x=>Math.max(x.st||0,x.F+x.V)));
    corpo=`<div class="ob-b">${MM.map(x=>{const h=val=>Math.max(0,val)/mx*100;return `<div class="ob-b-c ${x.cor?'ora':''} ${x.fut?'fut':''}" title="${tip(x)}">
        <div class="ob-b-g"><i class="f" style="height:${h(x.F)}%"></i><i class="v ${x.tm!=null&&x.Vt>x.tm+0.5?'over':''}" style="height:${h(x.V)}%;bottom:${h(x.F)}%"></i>${x.r!=null&&x.r>0.5?`<u style="bottom:${h(x.F+x.V)}%;height:${h(x.r)}%"></u>`:''}${x.st!=null?`<s style="bottom:${h(x.st)}%"></s>`:''}</div>
        <b class="${x.r==null?'':x.r<-0.5?'no':'ok'}">${x.r==null?'—':(x.r<-0.5?'− ':'+ ')+n0(Math.abs(x.r))}</b><span>${MESI3[x.m-1]}</span>${flag(x)}</div>`}).join('')}</div>
      <div class="ob-leg"><span><i class="f"></i>spese fisse</span><span><i class="v"></i>spese variabili</span><span><i class="st"></i>stipendio del mese</span><span><i class="pos"></i>quello che avanza</span></div>`;
  } else if(v==='D'){ // D: calendario a riquadri, un foglio per mese
    corpo=`<div class="ob-d">${MM.map(x=>{const st=x.st||0, tot=Math.max(st,x.F+x.V,1), w=val=>Math.max(0,val)/tot*100, over=x.st!=null&&x.F+x.V>st+0.5;
      return `<div class="ob-d-m ${x.cor?'ora':''} ${x.fut?'fut':''} ${x.r==null?'':x.r<-0.5?'no':'ok'}" title="${tip(x)}">
        <div class="ob-d-h ${x.a!==X.a?'dopo':''}"><b>${MESI[x.m-1]}${x.a!==X.a?' '+x.a:''}</b><small>${x.cor?'ora':x.fut?'previsto':''}</small></div>
        <div class="ob-d-v">${x.r==null?'—':(x.r<-0.5?'− ':'+ ')+e0(Math.abs(x.r))}</div>${x.r==null?'<small class="ob-d-s">manca lo stipendio</small>':''}
        <div class="ob-d-b"><i class="f" style="width:${w(x.F)}%"></i><i class="v" style="width:${w(x.V)}%"></i>${!over&&x.r!=null?`<i class="a" style="width:${w(x.r)}%"></i>`:''}${over?`<s style="left:${w(st)}%"></s>`:''}</div>
        <small class="ob-d-x">variabili <b class="${x.tm!=null?tettoCl(x.Vt,x.tm):''}">${n0(x.tm!=null?x.Vt:x.V)}</b>${x.tm!=null?' / '+n0(x.tm):''}</small>${x.ob?`<em class="ob-d-ob" title="Arrivi a: ${esc(x.ob.map(o=>o.nome).join(', '))}">✓ ${esc(x.ob.map(o=>o.nome).join(', '))}</em>`:''}</div>`}).join('')}${(()=>{const tt=MM.filter(x=>x.r!=null).reduce((s,x)=>s+x.r,0);return `<div class="ob-d-m ob-d-tot ${tt<-0.5?'no':'ok'}"><div class="ob-d-h"><b>In tutto</b><small>15 mesi</small></div><div class="ob-d-v">${(tt<-0.5?'− ':'+ ')+e0(Math.abs(tt))}</div><small class="ob-d-x">da gen ${X.a} a mar ${X.a+1}</small></div>`})()}</div>
      <div class="ob-leg"><span>la barra è lo stipendio del mese:</span><span><i class="f"></i>fisse</span><span><i class="v"></i>variabili</span><span><i class="pos"></i>avanza</span><span><i class="st"></i>dove finisce lo stipendio, se le spese lo superano</span></div>`;
  } else if(v==='E'){ // E: il nastro dei risparmi, una moneta per mese
    const mx=Math.max(1,...MM.map(x=>Math.abs(x.r||0)));
    corpo=`<div class="ob-e"><div class="ob-e-l"></div>${MM.map(x=>{const d=x.r==null?0:14+Math.sqrt(Math.abs(x.r)/mx)*42;
      return `<div class="ob-e-m ${x.cor?'ora':''} ${x.fut?'fut':''}" title="${tip(x)}"><div class="ob-e-f">${flag(x)}</div>
        <div class="ob-e-c">${x.r==null?'<i class="vuota"></i>':`<i class="${x.r<-0.5?'no':'ok'}" style="width:${d}px;height:${d}px">${(x.r<-0.5?'−':'+')+n0(Math.abs(x.r))}</i>`}</div>
        <b>${MESI3[x.m-1]}${x.cor?' · ora':''}</b><small>${x.r==null?'—':`da gen <span class="${x.cum<-0.5?'no':'ok'}">${(x.cum<-0.5?'− ':'')+n0(Math.abs(x.cum))}</span>`}</small></div>`}).join('')}</div>
      <div class="ob-leg"><span><i class="pos" style="border-radius:50%"></i>ti avanza (più è grande, più metti da parte)</span><span><i class="neg" style="border-radius:50%"></i>manca</span><span><i class="fut" style="border-radius:50%"></i>previsto</span></div>`;
  } else if(v==='F'){ // F: dove va lo stipendio, un mese per riga su due colonne
    const riga=x=>{const st=x.st||0, tot=Math.max(st,x.F+x.V,1)*1.0, w=val=>Math.max(0,val)/tot*100, over=x.st!=null&&x.F+x.V>st+0.5;
      return `<div class="ob-f-r ${x.cor?'ora':''} ${x.fut?'fut':''}" title="${tip(x)}"><span class="ob-f-n">${MESI3[x.m-1]}<small>${x.cor?'ora':x.fut?'prev.':''}</small></span>
        <span class="ob-f-b">${x.st==null?'<em class="ob-f-0">manca lo stipendio</em>':`<i class="f" style="width:${w(x.F)}%"><b>${w(x.F)>14?n0(x.F):''}</b></i><i class="v ${x.tm!=null&&x.Vt>x.tm+0.5?'over':''}" style="width:${w(x.V)}%"><b>${w(x.V)>14?n0(x.V):''}</b></i>${!over?`<i class="a" style="width:${w(x.r)}%"><b>${w(x.r)>14?n0(x.r):''}</b></i>`:''}${over?`<s style="left:${w(st)}%"></s>`:''}`}</span>
        <b class="ob-f-v ${x.r==null?'':x.r<-0.5?'no':'ok'}">${x.r==null?'—':(x.r<-0.5?'− ':'+ ')+n0(Math.abs(x.r))}</b>${flag(x)?`<span class="ob-f-o">${flag(x)}</span>`:''}</div>`};
    corpo=`<div class="ob-f2"><div>${MM.slice(0,6).map(riga).join('')}</div><div>${MM.slice(6).map(riga).join('')}</div></div>
      <div class="ob-leg"><span>ogni barra è lo stipendio del mese:</span><span><i class="f"></i>fisse</span><span><i class="v"></i>variabili</span><span><i class="pos"></i>avanza</span><span><i class="st"></i>fin dove arriva lo stipendio, se sfori</span></div>`;
  } else { // C: tabella come un foglio Excel, una colonna per mese
    const c=(val,cl)=>`<span class="${cl||''}">${val==null?'—':n0(val)}</span>`;
    const riga=(tit,f,cls)=>`<div class="ob-t-r ${cls||''}"><span class="ob-t-h">${tit}</span>${MM.map(x=>`<span class="${x.cor?'ora':''} ${x.fut?'fut':''}" title="${tip(x)}">${f(x)}</span>`).join('')}</div>`;
    corpo=`<div class="ob-t">${riga('',x=>MESI3[x.m-1]+(x.cor?' · ora':x.fut?' · prev.':''),'mesi')}
      ${riga('Stipendio',x=>x.st==null?'—':n0(x.st),'st')}
      ${riga('− Spese fisse',x=>n0(x.F),'f')}
      ${riga('− Spese variabili',x=>`<i class="${x.tm!=null?tettoCl(x.Vt,x.tm):''}">${n0(x.V)}</i>${x.tm!=null?`<small>/${n0(x.tm)}</small>`:''}`,'v')}
      ${riga('= Ti avanza',x=>x.r==null?'—':`<b class="${x.r<-0.5?'no':'ok'}">${(x.r<-0.5?'− ':'+ ')+n0(Math.abs(x.r))}</b>`,'av')}
      ${riga('Da gennaio',x=>x.r==null?'—':(x.cum<-0.5?'− ':'')+n0(Math.abs(x.cum)),'cum')}
      ${MM.some(x=>x.ob)?riga('Obiettivi',x=>flag(x)||'','obr'):''}</div>
      <div class="ob-leg"><span>variabili: <b class="ok">sotto il tetto</b> · <b class="att">oltre l'80%</b> · <b class="no">sopra il tetto</b></span></div>`;
  }
  return `<section class="tq-p ob-str v${v}">${tit}${corpo}</section>`;
}