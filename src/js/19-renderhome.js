function renderHome(){return renderPanoramica()}
// Paolo 13/11: Home B oggi / mese / anno (HOME_V3='vecchia' riporta le due metà)
/* ===== Home: proposte 13/11 (window.HOME_V3 = 'A' | 'B' | 'C') ===== */
function h3Dati(){ // numeri condivisi dalle tre proposte
  const oggi=oggiISO(), o=new Date();
  if(!HM) HM={a:S.anno,m:annoDi(oggi)===S.anno?meseDi(oggi):1};
  const a=S.anno, corr=annoDi(oggi)===a, m=corr?meseDi(oggi):(annoDi(oggi)>a?12:1);
  const giorniMese=new Date(a,m,0).getDate(), gOggi=corr?+oggi.slice(8,10):null, gRest=gOggi?giorniMese-gOggi+1:null;
  const e0=v=>(v<-0.5?'− ':'')+'€ '+numIt(Math.abs(Math.round(v))).replace(/,00$/,'');
  const B=sommeBolle(a,m), D=dispPeriodo(a,m), F=speseUni(a,[m],'fisse'), V=speseUni(a,[m],'variabili'), VT=speseUni(a,[m],'tetto');
  const tF=F.pag+F.prv, tV=V.pag+V.prv, tVt=VT.pag+VT.prv, lim=D.bud, resta=lim-tF-tV, TV=tettoMese(a,m);
  // Paolo 15/11: spese di coppia (variabili con nota DA DIVIDERE, da tutti i conti): una riga a sé, fuori dal tetto
  const CP={pag:0,prv:0};for(const x of S.movimenti)if(annoDi(x.data)===a&&meseDi(x.data)===m&&!x.giro&&bollaMov(x)==='variabili'&&diCoppia(x))CP[x.ok?'pag':'prv']+=x.eur;
  const fra=n=>{const d=new Date(o.getFullYear(),o.getMonth(),o.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  // conti di oggi
  const conti=[];let tuoi=0;
  if(corr){const {mc,reali,prev}=infoOggi(), R=reali[mc], P=prev[12];
    contiVisibili().forEach(c=>{let tit=c.nome, cifra=R[c.id], sub='', all='';
      if(c.tipo==='carta'){tit='Carte '+(c.addebito==='CONTO'?'Unicredit':c.nome);const pl=0; // Paolo 13/11: il tetto vale solo per le spese variabili → sta nell'avviso in alto, non sulle carte
        if(pl>0){const rr=pl-cifra;sub=`speso a ${MESI[mc-1]} sul limite di ${e0(pl)}`;all=`<span class="${rr<0?'h3-al':'h3-ok'}">${rr<0?'oltre di '+e0(-rr):'restano '+e0(rr)}</span>`}
        else sub=`${MESI3[mc-1]}, esce dal conto a ${MESI[mc%12]}`;
        conti.push({c,tit,cifra,sub,all,carta:1,pl});return}
      if(c.tipo==='cointestato'){const q=c.quota??1;tit='Cointestato · tua quota';cifra=R[c.id]*q;sub=`saldo conto ${euro(R[c.id])}`}
      else{const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
        if(carta){tit=(c.id==='CONTO'?'Unicredit':c.nome)+' · disponibile';cifra=R[c.id]-R[carta.id];sub=`sul conto ${euro(R[c.id])} − carte ${euro(R[carta.id])}`}
        else{if(c.id==='REVOLUT')tit='Revolut · accantonati';if(c.id==='DEPOSITO')tit='Revolut · deposito';sub=`previsto al 31/12: ${euroH(P[c.id])}`}
        const neg=prev.slice(1).find(r=>r[c.id]<-0.005);
        if(neg&&neg.mese===12&&!carta) sub='⚠ '+sub; // Paolo 23/11: se va sotto zero solo a dicembre è lo stesso numero del 31/12, non ripeterlo
        else if(neg) all=`<span class="h3-al" title="A ${MESI[neg.mese-1]} andrebbe a ${euro(neg[c.id])}">⚠ ${MESI3[neg.mese-1]} ${e0(neg[c.id])}</span>`}
      tuoi+=cifra;conti.push({c,tit,cifra,sub,all})});}
  // cose da fare
  const fare=[];
  const rit=calEventi(fra(-60),fra(-1)).filter(x=>!x.ok&&x.tipo!=='acc');
  if(rit.length) fare.push({st:'no',tit:`${rit.length} ${rit.length===1?'voce prevista è passata':'voci previste sono passate'}`,sub:`${rit.slice(0,2).map(x=>esc(x.det.toLowerCase())).join(', ')}${rit.length>2?'…':''}: le hai pagate?`,cifra:e0(rit.reduce((s,x)=>s+x.eur,0)),att:'data-pag="calendario"',az:'controlla →'});
  const qO=corr?Math.ceil(m/3):4;
  for(const [aa,qq] of [[qO===1?a-1:a,qO===1?4:qO-1],[a,qO]]){const T=datiTrim(aa,qq);if(!T||T.a!==aa||T.q!==qq||T.accant<0.5)continue;const res=T.accant-T.spostato-(T.concluso?(T.coperto||0):0),chi=T.concluso;
    if(chi&&res<0.5)continue;
    if(chi) fare.push({st:'',tit:`Sposta l'accantonamento del ${ROMANI[qq-1]} trim`,sub:`dovuti ${e0(T.accant)}${T.spostato>0.5?', già spostati '+e0(T.spostato):''}: Unicredit → Revolut`,cifra:e0(res),att:`data-tb-acc="${Math.round(res*100)/100}" data-tb-per="${aa}-${qq}"`,az:'registra →'});
    else fare.push({st:res<0.5?'fatto':'',tit:`Accantonamento ${ROMANI[qq-1]} trim`,sub:res<0.5?`già spostati ${e0(T.spostato)}`:`dovuti finora ${e0(T.accant)}: si spostano a inizio ${MESI[(qq*3)%12]}`,cifra:e0(res<0.5?T.spostato:res),att:`data-trim-home="${qq}"`})}
  const LF=datiFatture(a).filter(x=>!x.inc&&x.dataInc&&x.dataInc<=fra(7));
  if(LF.length) fare.push({st:LF.some(x=>x.dataInc<oggi)?'no':'',tit:`${LF.length} ${LF.length===1?'fattura da incassare':'fatture da incassare'}`,sub:LF.slice(0,3).map(x=>`n. ${x.f.n} ${esc((x.f.rif||nomeTipo(x.f.tipo)).toLowerCase())}`).join(', ')+(LF.length>3?'…':''),cifra:e0(LF.reduce((s,x)=>s+x.c.lordo,0)),att:'data-pag="fatture"',az:'apri →'});
  const t30=calEventi(oggi,fra(30)).filter(x=>!x.ok&&x.tipo==='tas'), tas=t30.reduce((s,x)=>s+x.eur,0);
  const rev=saldoContoAl((S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT',oggi);
  if(tas>0.5) fare.push({st:rev>=tas-0.5?'fatto':'no',tit:`Tasse e Inarcassa entro 30 giorni`,sub:t30.map(x=>`${+x.data.slice(8)} ${MESI3[meseDi(x.data)-1]} ${esc(x.m.cat==='inarcassa'?'Inarcassa':'F24')}`).join(' · ')+` · Revolut ${e0(rev)}: ${rev>=tas-0.5?'bastano':'mancano '+e0(tas-rev)}`,cifra:e0(tas),att:'data-pag="calendario"'});
  if(TV!=null){const tV=tVt, cl=tettoCl(tV,TV);fare.push({st:cl==='no'?'no':cl==='ok'?'fatto':'',ic:'€',tit:`Variabili di ${MESI[m-1]}: ${e0(tV)} di ${e0(TV)}`,sub:tV>TV+0.5?`hai superato il tetto di ${e0(tV-TV)}`:gRest?`restano ${e0(TV-tV)}: ${e0((TV-tV)/gRest)} al giorno fino a fine mese`:`restano ${e0(TV-tV)}`,cifra:'',att:`data-tb-tet="${a}-${Math.ceil(m/3)}"`,az:'tetto →'})}
  // prossimi giorni
  const ag=n=>calEventi(oggi,fra(n)).filter(x=>!x.ok||x.data===oggi);
  return {a,m,corr,oggi,gOggi,gRest,giorniMese,e0,B,D,F,V,VT,tVt,CP,tF,tV,lim,resta,TV,conti,tuoi,fare,ag,rev,fra};
}
// Paolo 18/11: i conti della Home in un grafico a torta (anello). Nella torta solo i saldi positivi;
// le carte sono già tolte da Unicredit (stanno nell'elenco, non nella torta), un conto in rosso resta nell'elenco in rosso.
function h3Agenda(X,n){
  const GS=['dom','lun','mar','mer','gio','ven','sab'];
  const dT=iso=>{const d=new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10));return iso===X.oggi?'<b>oggi</b>':`${GS[d.getDay()]} ${d.getDate()} <small>${MESI3[d.getMonth()]}</small>`};
  const R=calEventi(X.fra(-60),X.fra(-1)).filter(x=>!x.ok&&x.tipo!=='acc').map(x=>({...x,rit:1})), L=[...R,...X.ag(n)];
  return `<div class="cl-ag-l">${L.map(x=>{const att=x.tipo==='acc'?`data-tb-acc="${Math.round(x.eur*100)/100}" data-tb-per="${x.a}-${x.q}"`:`data-vedi-mov="${x.m.id}"`;
    return `<button class="cl-r ${x.tipo==='accG'?'acc':x.tipo}${x.rit?' rit':''}" ${att} style="--pc:${x.col}"><span class="d">${dT(x.data)}</span><i class="sw"></i><span class="t">${esc(x.det)}<small>${esc(x.sub)}</small></span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${euro(x.eur)}${x.rit?'<em>è passata: fatta?</em>':''}</b></button>`}).join('')||'<p class="gr">Niente in programma.</p>'}<div class="cl-ag-piu" hidden></div></div>`}
// Paolo 16/11: in fondo a conti e voci una bubble scura con il totale
const h3Bub=(ic,tit,val,sub)=>`<div class="hm-v hm-tot"><span class="ic-ico">${ico(ic)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${tit}</span><b>${val}</b></div><div class="hm-v-s"><span>${sub}</span></div></div></div>`;
function h3Anno(X){ // 4 numeri dell'anno (segue il tasto incassato/previsto)
  const inPrev=pvBase()==='prev', LF=datiFatture(X.a), LX=inPrev?LF:LF.filter(x=>x.inc), sF=k=>LX.reduce((s,x)=>s+x.c[k],0);
  const spo=S.movimenti.filter(x=>annoDi(x.data)===X.a&&x.giro&&x.ok&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio').reduce((s,x)=>s+x.eur,0);
  let ris=0;[1,2,3,4].forEach(q=>{const T=trimB(X.a,q);if(T&&T.avanzo!=null&&(!X.corr||q<=Math.ceil(X.m/3)))ris+=T.avanzo});
  return {vol:sF('conBollo'),netto:sF('netto'),acc:sF('accant'),spo,ris,n:LX.length,sTxt:inPrev?'fatture previste comprese':'fatture già incassate'};
}
const h3Tit=(txt,pag,dove)=>`<h3 class="h3-link" data-pag="${pag}" title="Apri ${dove}">${txt}<span class="h3-vai">${dove} →</span></h3>`;
function h3AllarmeRev(){ // Paolo 13/11: il Revolut basta per tasse e Inarcassa? giorno per giorno da oggi a 12 mesi
  const rev=(S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT', oggi=oggiISO(), o=new Date();
  const fine=`${o.getFullYear()+1}-${String(o.getMonth()+1).padStart(2,'0')}-${String(o.getDate()).padStart(2,'0')}`;
  let s=saldoContoAl(rev,oggi);
  const L=S.movimenti.filter(m=>!m.ok&&m.data<=fine&&(m.conto===rev||(m.giro&&m.verso===rev))).map(m=>({d:m.data<oggi?oggi:m.data,m,v:m.conto===rev?-m.eur:m.eur})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.v-b.v);
  let primo=null,min=s,dMin=null;
  for(const x of L){s+=x.v;if(s<-0.5&&!primo)primo=x;if(s<min){min=s;dMin=x}}
  if(!primo) return null;
  const qO=Math.ceil((o.getMonth()+1)/3), T=datiTrim(o.getFullYear(),qO), dov=T&&T.a===o.getFullYear()&&T.q===qO?Math.max(0,T.accant-T.spostato):0;
  return {rev,primo,min:-min,dMin,dov};
}
// Paolo 16/11: il tetto delle variabili sta nel riquadro Restano (niente più avviso sopra la colonna)
// Paolo 1/12/2026: il budget delle variabili parte da stipendio − fisse (e spese di coppia). Se il budget del mese è più alto,
// la differenza viene dai risparmi (avanzi dei mesi prima, NON il deposito Revolut); se è più basso, la differenza si mette via.
function budStip(a,m){const D=dispPeriodo(a,m), F=speseUni(a,[m],'fisse'), CP=speseUni(a,[m],'coppia'), VT=speseUni(a,[m],'tetto');
  const stip=D.bud, fisse=F.pag+F.prv+CP.pag+CP.prv, base=stip-fisse, T=tettoMese(a,m), T0=tettoMese0(a,m), sp=VT.pag+VT.prv;
  const ext=T!=null?Math.max(0,T-Math.max(0,base)):0, dalStip=T!=null?Math.min(T,Math.max(0,base)):Math.max(0,base);
  let risp=0;for(let q=1;q<=Math.ceil(m/3);q++){const Q=trimB(a,q);if(Q&&Q.avanzo!=null)risp+=Q.avanzo} // = riquadro Risparmio dell'anno della Home
  return {stip,agg:D.agg,T0,fisse,base,T,sp,ext,dalStip,restaStip:base-sp,usatiRis:Math.max(0,sp-Math.max(0,base)),rim:T!=null?T-sp:null,completo:D.completo,risp,troppo:ext>0.5&&ext>risp+0.5}}
// Paolo 23/11: il Restano è nella striscia in alto; il riquadro nero mostra solo quanto budget delle variabili rimane nel mese
// Paolo 1/12: il riquadro nero mostra le variabili spese sul budget, con la barra stipendio (verde) + risparmi (caramello)
const h3K=(cls,ic,tit,val,sub,att)=>`<div class="tq-k ${cls}" ${att||''}><div class="tq-k-t"><span>${ico(ic)}${tit}</span></div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;

/* ---- B: oggi · questo mese · quest'anno ---- */