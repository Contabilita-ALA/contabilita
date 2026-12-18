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
/* ---- tre modi di disegnare i risparmi mese per mese (proposte 13/11: UI.obVista A/B/C) ---- */
