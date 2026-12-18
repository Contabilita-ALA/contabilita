function renderHome(){
  if(window.HOME_V2!==0) return renderHome2(); // Home in due metà (approvata 2026-11-10); HOME_V2=0 → vecchia Home
  const oggi=oggiISO();
  if(!HM) HM={a:S.anno,m:annoDi(oggi)===S.anno?meseDi(oggi):1};
  const {a,m}=HM, mov=movMese(a,m), meseCorrente=annoDi(oggi)===a&&meseDi(oggi)===m;
  const giorniMese=new Date(a,m,0).getDate(), giornoOggi=meseCorrente?+oggi.slice(8,10):null;
  const ST=stipendioHome(a,m,giornoOggi,giorniMese);
  const bolleArr=BOLLE.map(b=>{
    const r=mov.filter(b.filtro), seg=b.entrata?-1:1;
    const fatto=r2(r.filter(x=>x.ok).reduce((s,x)=>s+seg*x.eur,0)), previsto=r2(r.filter(x=>!x.ok).reduce((s,x)=>s+seg*x.eur,0));
    let sub=`${b.entrata?'incassate':'pagate'}${previsto?` · + ${euro(previsto)} ${b.entrata?'da incassare':'previste'}`:''}`, extra='';
    if(b.focus){
      const lim=limiteBudget(a,m,b.cat);
      if(ST&&b.id==='variabili'){
        extra=`<span class="b-dx" title="Stipendio − fisse − variabili del mese${ST.alGiorno!=null?'. Fino a fine mese: '+euro(ST.alGiorno)+' al giorno':''}">${ST.d>=-0.5?`restano <b>${euro(ST.d)}</b>`:`sfori <b class="neg">${euro(-ST.d)}</b>`}</span>`;
      }else if(lim!=null){
        const resta=lim-fatto-previsto;
        extra=`<span class="b-dx" title="Limite del mese ${euro(lim)}${giornoOggi?' · '+euro(Math.max(0,resta)/(giorniMese-giornoOggi+1))+' al giorno fino a fine mese':''}">resta <b class="${resta<0?'neg':''}">${euro(resta)}</b></span>`;
      }else extra=giornoOggi?`<span class="b-dx" title="Media al giorno finora. Il limite del mese lo scriverai nel Piano budget.">media <b>${euro(fatto/giornoOggi)}</b>/giorno</span>`:'';
    }
    return `<div class="bolla ${b.focus?'focus':''}" style="--b:${b.colore}" data-bolla="${b.id}" title="${esc(b.spiega)}. Clicca per vedere i movimenti.">
      <span class="b-ico">${ico(b.ico)}</span>
      <div class="b-corpo"><div class="b-testa"><span class="b-nome">${esc(b.nome)}</span><span class="b-cifra ${b.entrata?'pos':''}">${euro(fatto)}</span></div>
      <div class="b-sub b-riga2"><span>${sub}</span>${extra}</div></div></div>`;
  });
  const H=Object.fromEntries(BOLLE.map((b,k)=>[b.id,bolleArr[k]]));
  const bolle=(ST?ST.html:'')+H.entrate+`<div class="b-gruppo">Spese su cui puoi risparmiare</div>`+H.variabili+`<div class="b-gruppo">Spese obbligatorie</div>`+H.fisse+H.fiscali;
  const nomeMese=MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1);
  const d=new Date(), giorniSett=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'];
  const nome=(S.impostazioni.nome??'').trim();
  const etMese=`<div class="etichetta e-mese">${ico('calendario')}<span>${meseCorrente?'Questo mese':'Mese'}</span><b>${nomeMese} ${a}</b></div>`;
  $('#main').innerHTML=`<div class="home">
  <header class="saluto"><h1>Ciao${nome?' '+esc(nome):''},</h1><p>${S.anno===d.getFullYear()?`ecco la situazione ad oggi, ${giorniSett[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}.`:`stai guardando il ${S.anno}${S.anno<d.getFullYear()?' (anno chiuso)':' (previsione)'}.`}</p></header>
  <section><div class="etichetta e-oggi">${ico('oggi')}<span>Oggi</span><b>i tuoi conti</b></div>
    <div class="cc-fila">${S.anno===a?contiCompatti():''}</div></section>
  <div class="home-griglia">
    <section class="hcol">${etMese}<div class="bolle">${bolle}</div></section>
    <section class="hcol">${etMese.replace(/<span>[^<]*<\/span>/,'').replace('<b>',`<b class="cal-nav"><button class="btn chiaro piccolo" data-act="cal-prec" aria-label="Mese prima">‹</button> `).replace('</b></div>',` <button class="btn chiaro piccolo" data-act="cal-succ" aria-label="Mese dopo">›</button>${meseCorrente?'':' <button class="btn chiaro piccolo" data-act="cal-oggi">oggi</button>'}</b><div class="legenda"><span class="p-fatto">fatta</span><span class="p-prev">programmata</span><span class="p-ent">entrata</span><span class="p-ent-prev">entrata prevista</span></div></div>`)}
      <div class="cal-box">
      <div class="cal">${calendario(a,m,mov,oggi)}</div></div></section>
    <section class="hcol"><div class="etichetta e-anno">${ico('anno')}<span>Quest'anno</span><b>${S.anno}${S.anno===annoDi(oggi)?' fino a oggi':S.anno<annoDi(oggi)?' completo':''}</b></div>
      <div class="anno-box">${riassuntoAnno(S.anno,oggi)}</div></section>
  </div></div>`;
}
function renderHome2(){return conScen(window.HOME_V3==='vecchia'?renderHome2b:renderHomeB)} // Paolo 13/11: Home B oggi / mese / anno (HOME_V3='vecchia' riporta le due metà)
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
function h3Fare(X,max){return X.fare.slice(0,max||9).map(v=>`<div class="h3-t ${v.st} ${v.att?'clic':''}" ${v.att||''}><span class="tb-c">${v.ic||(v.st==='fatto'?'✓':v.st==='no'?'!':'')}</span><span class="h3-t-c"><b>${v.tit}</b><small>${v.sub}</small></span><strong>${v.cifra}${v.az?`<em>${v.az}</em>`:''}</strong></div>`).join('')
  ||'<div class="h3-t fatto"><span class="tb-c">✓</span><span class="h3-t-c"><b>Tutto in ordine</b><small>niente da sistemare oggi</small></span><strong></strong></div>'}
function h3Conti(X,cls){const ord={conto:0,carta:1,cointestato:2};return [...X.conti].sort((p,q)=>(ord[p.c.tipo]??3)-(ord[q.c.tipo]??3)).map(r=>`<div class="hm-v hm-c ${cls||''}" style="--b:${r.c.colore}" data-conto="${r.c.id}" title="Clicca per vedere i movimenti di questo conto">
  <span class="ic-ico">${ico(r.c.tipo)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${esc(r.tit)}</span><b>${euroH(r.cifra)}</b></div><div class="hm-v-s"><span>${r.sub}</span>${r.all}</div>${r.pl?`<div class="h3-pl ${r.cifra>r.pl?'no':r.cifra>r.pl*0.8?'att':''}"><i style="width:${Math.min(100,r.cifra/r.pl*100)}%"></i></div>`:''}</div></div>`).join('')}
// Paolo 18/11: i conti della Home in un grafico a torta (anello). Nella torta solo i saldi positivi;
// le carte sono già tolte da Unicredit (stanno nell'elenco, non nella torta), un conto in rosso resta nell'elenco in rosso.
function h3Torta(X){
  if(!X.conti.length) return `<div class="hm-voci">${h3Bub('salvadanaio','In tutto',euroH(X.tuoi),'conti di oggi')}</div>`;
  const ord={conto:0,carta:1,cointestato:2}, L=[...X.conti].sort((p,q)=>(ord[p.c.tipo]??3)-(ord[q.c.tipo]??3));
  const P=L.filter(r=>!r.carta&&r.cifra>0.5), tot=P.reduce((s,r)=>s+r.cifra,0);
  const R=80, SW=24, C=2*Math.PI*R, gap=4;let pos=0;
  const arc=P.length===1?`<circle r="${R}" cx="100" cy="100" fill="none" stroke="${P[0].c.colore}" stroke-width="${SW}"><title>${esc(P[0].tit)}</title></circle>`
    :P.map(r=>{const f=r.cifra/tot, s=pos*C+gap/2+SW/2, len=Math.max(0.1,f*C-gap-SW);pos+=f;
      return `<circle r="${R}" cx="100" cy="100" fill="none" stroke="${r.c.colore}" stroke-width="${SW}" stroke-linecap="round" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-s}" transform="rotate(-90 100 100)" data-conto="${r.c.id}"><title>${esc(r.tit)}: ${euro(r.cifra)} (${Math.round(f*100)}%)</title></circle>`}).join('');
  const riga=r=>{const pc=!r.carta&&r.cifra>0.5&&tot>0?Math.round(r.cifra/tot*100):null;
    const ev=r.carta?'già tolte da Unicredit':r.sub;
    return `<div class="h3-tl ${r.carta?'carta':''} ${r.cifra<-0.5?'rosso':''}" data-conto="${r.c.id}" title="Clicca per vedere i movimenti di questo conto"><i style="--b:${r.c.colore}"></i><span class="h3-tl-n">${esc(r.tit)}<small>${ev}${r.all?' · '+r.all:''}</small></span><span class="h3-tl-v">${euroH(r.cifra)}</span><span class="h3-tl-p">${pc!=null?`<em>${pc}%</em>`:r.cifra<-0.5?'<em>in rosso</em>':''}</span></div>`};
  return `<div class="h3-torta"><div class="h3-tt"><svg viewBox="0 0 200 200"><circle r="${R}" cx="100" cy="100" fill="none" stroke="var(--grigino)" stroke-width="${SW}"/>${tot>0.5?arc:''}</svg>
    <div class="h3-tt-c"><small>In tutto</small><b class="${X.tuoi<-0.5?'neg':''}">${euro(Math.round(X.tuoi)).replace(/,00$/,'')}</b><small>${P.length} ${P.length===1?'conto':'conti'} in positivo</small></div></div>
    <div class="h3-tl-l">${L.map(riga).join('')}</div></div>`;
}
function h3Agenda(X,n){
  const GS=['dom','lun','mar','mer','gio','ven','sab'];
  const dT=iso=>{const d=new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10));return iso===X.oggi?'<b>oggi</b>':`${GS[d.getDay()]} ${d.getDate()} <small>${MESI3[d.getMonth()]}</small>`};
  const R=calEventi(X.fra(-60),X.fra(-1)).filter(x=>!x.ok&&x.tipo!=='acc').map(x=>({...x,rit:1})), L=[...R,...X.ag(n)];
  return `<div class="cl-ag-l">${L.map(x=>{const att=x.tipo==='acc'?`data-tb-acc="${Math.round(x.eur*100)/100}" data-tb-per="${x.a}-${x.q}"`:`data-vedi-mov="${x.m.id}"`;
    return `<button class="cl-r ${x.tipo==='accG'?'acc':x.tipo}${x.rit?' rit':''}" ${att} style="--pc:${x.col}"><span class="d">${dT(x.data)}</span><i class="sw"></i><span class="t">${esc(x.det)}<small>${esc(x.sub)}</small></span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+ ':''}${euro(x.eur)}${x.rit?'<em>è passata: fatta?</em>':''}</b></button>`}).join('')||'<p class="gr">Niente in programma.</p>'}<div class="cl-ag-piu" hidden></div></div>`}
function h3Voci(X,conBarra){
  const {B,D,F,V,tF,tV,tVt,CP,lim,resta,TV,e0}=X, bF=BOLLE.find(b=>b.id==='fisse'), bV=BOLLE.find(b=>b.id==='variabili');
  let barra='';
  if(conBarra===true&&D.completo){const tt=tF+tV,sc=Math.max(lim,tt,TV!=null?tF+TV:0,1),w=v=>Math.max(0,v)/sc*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/sc*100}%;width:${100-lim/sc*100}%"></b><em style="left:${lim/sc*100}%"></em>`:'';
    barra=`<div class="hm-stip"><div class="hm-stip-t"><span>Stipendio ${euro(lim)}</span><span class="tq-d ${resta>=-0.5?'ok':'no'}">${resta>=-0.5?'restano '+euro(resta):'sfori '+euro(-resta)}</span></div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}<em class="im-m-tacca" style="left:${Math.min(tF,sc)/sc*100}%"></em>${TV!=null?`<em class="hm-tetto" style="left:${(tF+TV)/sc*100}%"></em>`:''}</div>
      <div class="hm-stip-s">${TV!=null?`tetto variabili <b>${euro(TV)}</b> · risparmio programmato <b>${euro(lim-tF-TV)}</b>`:`per le variabili puoi spendere <b>${euro(Math.max(0,lim-tF))}</b>`}</div></div>`}
  const riga=(b,sub,dx,xx,o={})=>{const x=xx||B[b.id];return `<div class="hm-v ${o.cls||''}" style="--b:${o.col||b.colore}" ${o.att||`data-bolla="${b.id}"`} title="${o.tip||'Clicca per vedere i movimenti'}"><span class="ic-ico">${ico(o.ico||b.ico)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${esc(o.nome||b.nome)}</span><b class="${b.entrata?'pos':''}">${euro(x.pag)}</b></div><div class="hm-v-s"><span>${sub}</span>${dx||''}</div></div></div>`};
  const prv=(x,ent)=>x.prv>0.5?`+ ${euro(x.prv)} ${ent?'da incassare':'previste'}`:(ent?'incassate':'tutte pagate');
  // Paolo 15/11: le variabili di coppia (DA DIVIDERE) escono dalla riga delle variabili e vanno in una riga a sé, fuori dal tetto
  const cop=CP.pag+CP.prv>0.5, xV=cop?{pag:B.variabili.pag-CP.pag,prv:B.variabili.prv-CP.prv}:B.variabili;
  const rigaC=cop?riga(bV,prv(CP),'<span class="hm-v-dx">fuori dal tetto</span>',CP,{nome:'Spese di coppia',cls:'hm-cop',col:(notaDi(NOTA_COPPIA)||{}).colore||'#f9d9e1',att:'data-coppia="1"',tip:'Spese con la nota DA DIVIDERE (il conto con il tuo compagno lo tenete su Splitwise): escono dal saldo ma non contano nel tetto delle variabili. Clicca per vederle.'}):'';
  if(conBarra==='spese') return '<div class="hm-voci">'+riga(bF,prv(B.fisse))+riga(bV,prv(xV),'',xV)+riga(BOLLE.find(b=>b.id==='fiscali'),prv(B.fiscali))+rigaC+'</div>';
  return barra+'<div class="hm-voci">'+riga(bV,prv(xV),TV!=null&&conBarra!=='spese'?`<span class="hm-v-dx tt-${tettoCl(tVt,TV)}">di ${euro(TV)}</span>`:'',xV)+rigaC+riga(bF,prv(B.fisse))+riga(BOLLE.find(b=>b.id==='fiscali'),prv(B.fiscali))+(conBarra==='spese'?'':riga(BOLLE.find(b=>b.id==='entrate'),prv(B.entrate,true),`<span class="hm-v-dx">accant. ${euro(B.accant)}</span>`))+'</div>';
}
// Paolo 16/11: in fondo a conti e voci una bubble scura con il totale
const h3Bub=(ic,tit,val,sub)=>`<div class="hm-v hm-tot"><span class="ic-ico">${ico(ic)}</span><div class="hm-v-c"><div class="hm-v-t"><span>${tit}</span><b>${val}</b></div><div class="hm-v-s"><span>${sub}</span></div></div></div>`;
function h3Usc(X){const B=X.B, k=['variabili','fisse','fiscali'], p=k.reduce((s,b)=>s+B[b].pag,0), v=k.reduce((s,b)=>s+B[b].prv,0);
  return h3Bub('variabili','Uscite del mese',euro(p),v>0.5?`+ ${euro(v)} previste`:'tutte pagate')}
function h3Trim(X){ // i 4 trimestri dell'anno: stipendio, spese, risparmio (Unicredit)
  const {a,e0}=X;
  return [1,2,3,4].map(q=>{const T=trimB(a,q);const oggiQ=X.corr?Math.ceil(X.m/3):5;
    if(!T) return `<div class="h3-q fut" data-trim-home="${q}"><span class="h3-q-n">${ROMANI[q-1]} trim</span><span class="gr" style="grid-column:2/-1">nessun movimento</span></div>`;
    const sp=T.fis+T.vari, mx=Math.max(T.stip||0,sp,1);
    return `<div class="h3-q ${q===oggiQ?'ora':q>oggiQ?'fut':''}" data-trim-home="${q}" title="Clicca per il ${ROMANI[q-1]} trimestre">
      <span class="h3-q-n">${ROMANI[q-1]} trim<small>${q===oggiQ?'in corso':q>oggiQ?'previsione':'concluso'}</small></span>
      <span class="h3-q-b"><i class="st" style="width:${(T.stip||0)/mx*100}%"></i><i class="sp" style="width:${sp/mx*100}%"></i></span>
      <span class="h3-q-v">${T.stip==null?'—':e0(T.stip)}<small>spese ${e0(sp)}</small></span>
      <span>${T.avanzo==null?'<span class="gr">—</span>':`<span class="tq-d ${T.avanzo>=-0.5?'ok':'no'}">${T.avanzo>=-0.5?'+ ':'− '}${e0(Math.abs(T.avanzo)).slice(2)}</span>`}</span></div>`}).join('');
}
function h3Cats(X,n){
  const pc={};S.movimenti.filter(x=>annoDi(x.data)===X.a&&!x.giro&&x.ok&&['fisse','variabili','fiscali'].includes(bollaMov(x))).forEach(x=>pc[x.cat]=(pc[x.cat]||0)+x.eur);
  const C=Object.entries(pc).filter(c=>c[1]>0.5).sort((x,y)=>y[1]-x[1]), tot=C.reduce((s,c)=>s+c[1],0);
  return C.slice(0,n).map(([c,v])=>`<div class="hm-cr" data-cat-home="${esc(c)}"><span class="hm-cr-n" style="--cc:${coloreCat(c)||'#ccc'}">${esc(nomeCat(c))}</span><span class="tq-cr-b"><i style="width:${v/C[0][1]*100}%;background:${coloreCat(c)||'#ccc'}"></i></span><b>${X.e0(v)}</b></div>`).join('')
    +`<div class="hm-mtab-f hm-sp-tot"><span>Spese pagate${C.length>n?` <small>(+ altre ${C.length-n} voci)</small>`:''}</span><b class="hm-tot-sp">${euro(tot)}</b></div>`;
}
function h3Anno(X){ // 4 numeri dell'anno (segue il tasto incassato/previsto)
  const inPrev=pvBase()==='prev', LF=datiFatture(X.a), LX=inPrev?LF:LF.filter(x=>x.inc), sF=k=>LX.reduce((s,x)=>s+x.c[k],0);
  const spo=S.movimenti.filter(x=>annoDi(x.data)===X.a&&x.giro&&x.ok&&(S.conti.find(c=>c.id===x.verso)||{}).tipo==='salvadanaio').reduce((s,x)=>s+x.eur,0);
  let ris=0;[1,2,3,4].forEach(q=>{const T=trimB(X.a,q);if(T&&T.avanzo!=null&&(!X.corr||q<=Math.ceil(X.m/3)))ris+=T.avanzo});
  return {vol:sF('conBollo'),netto:sF('netto'),acc:sF('accant'),spo,ris,n:LX.length,sTxt:inPrev?'fatture previste comprese':'fatture già incassate'};
}
const h3Tit=(txt,pag,dove)=>`<h3 class="h3-link" data-pag="${pag}" title="Apri ${dove}">${txt}<span class="h3-vai">${dove} →</span></h3>`;
function h3MiniCal(X){ // calendario piccolo: un pallino per voce, la cifra delle uscite del giorno
  const {a,m}=X, mm=String(m).padStart(2,'0'), giorni=new Date(a,m,0).getDate(), primo=(new Date(a,m-1,1).getDay()+6)%7, fest=festivi(a);
  const E=calEventi(`${a}-${mm}-01`,`${a}-${mm}-${giorni}`);
  let g=['l','m','m','g','v','s','d'].map(s=>`<div class="cl-gs">${s}</div>`).join('');
  for(let i=0;i<primo;i++) g+='<div class="h3-cd vuoto"></div>';
  for(let d=1;d<=giorni;d++){const iso=`${a}-${mm}-${String(d).padStart(2,'0')}`, L=E.filter(x=>x.data===iso), wd=(primo+d-1)%7;
    const usc=L.filter(x=>x.tipo==='spe'||x.tipo==='tas').reduce((s,x)=>s+x.eur,0), ent=L.filter(x=>x.tipo==='ent').reduce((s,x)=>s+x.eur,0);
    g+=`<div class="h3-cd ${wd>4||fest.has(iso)?'we':''} ${iso===X.oggi?'oggi':''} ${iso<X.oggi?'passato':''}" data-giorno="${iso}" title="${L.map(x=>esc(x.det)+' '+euro(x.eur)).join('\n')}"><span>${d}</span><div class="h3-pt">${L.slice(0,5).map(x=>`<i class="${x.ok?'f':'p'} ${x.tipo}" style="--pc:${x.col}"></i>`).join('')}</div>${ent>0.5?`<em class="pos">+${Math.round(ent)}</em>`:usc>0.5?`<em>${Math.round(usc)}</em>`:''}</div>`}
  return `<div class="h3-cal">${g}</div>`;
}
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
function h3Saluto(X){const d=new Date(), gs=['domenica','lunedì','martedì','mercoledì','giovedì','venerdì','sabato'], nome=(S.impostazioni.nome??'').trim();
  const corr=S.anno===d.getFullYear(), A=corr?h3AllarmeRev():null, dd=iso=>`${+iso.slice(8,10)} ${MESI3[+iso.slice(5,7)-1]}`;
  const al=A?`<button class="h3-allarme" data-rev-sposta="${Math.ceil(A.min)}" title="Clicca per registrare il giroconto Unicredit → Revolut">
    <span class="h3-al-i">!</span><span><b>Il Revolut non basta per il ${dd(A.primo.d)}</b><small>${esc((A.primo.m.det||nomeCat(A.primo.m.cat)).toLowerCase())} € ${numIt(Math.round(A.primo.m.eur)).replace(/,00$/,'')}</small></span>
    <strong>sposta € ${numIt(Math.ceil(A.min)).replace(/,00$/,'')}<em>registra →</em></strong></button>`
    :corr?`<div class="h3-allarme ok"><span class="h3-al-i">✓</span><span><b>Il Revolut basta</b><small>per tasse e Inarcassa dei prossimi 12 mesi</small></span></div>`:'';
  // Paolo 13/11: sopra la colonna del mese, a colpo d'occhio, le spese VARIABILI del mese sul tetto che ti sei data (senza fisse né spese per l'attività)
  let av='';
  if(X&&corr){const sp=X.VT.pag, prv=X.VT.prv, pl=X.TV, cpT=X.CP.pag+X.CP.prv, nm=MESI[X.m-1], e=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,''), pv=prv>0.5?` · + ${e(prv)} previste`:'';
    if(pl==null) av=`<div class="h3-allarme att clic" data-tb-tet="${X.a}-${Math.ceil(X.m/3)}"><span class="h3-al-i">€</span><span><b>Spese variabili: ${e(sp)} a ${nm}</b><small>non hai ancora fissato il tetto del mese${pv}</small></span><strong>fissa →</strong></div>`;
    else{const r=pl-sp, cl=sp>pl+0.5?'':sp>pl*0.8?'att':'ok', perG=X.gRest&&r>0.5?r/X.gRest:null;
      av=`<div class="h3-allarme ${cl} clic h3-carte" data-bolla="variabili" title="Spese variabili fatte a ${nm} (senza fisse, spese per l'attività e spese di coppia), sul tetto che ti sei data${prv>0.5?'. Previste ancora '+e(prv):''}${cpT>0.5?'. Spese di coppia (DA DIVIDERE) fuori dal tetto: '+e(cpT):''}. Clicca per vederle.">
        <span class="h3-al-i">${cl==='ok'?'✓':'!'}</span><span><b>Spese variabili: ${cl===''?'tetto superato':cl==='att'?'quasi al tetto':'sei dentro'}</b>
        <small>${e(sp)} di ${e(pl)} a ${nm}${perG!=null?` · ${e(perG)} al giorno`:''}</small><i class="h3-al-bar"><i style="width:${Math.min(100,sp/pl*100)}%"></i></i></span>
        <strong>${r>=-0.5?'restano '+e(r):'oltre di '+e(-r)}</strong></div>`}}
  return `<header class="saluto h3-sal"><div class="h3-sal-t"><h1>Ciao${nome?' '+esc(nome):''},</h1><p>${corr?`ecco la situazione ad oggi, ${gs[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}.`:`stai guardando il ${S.anno}.`}</p></div>${corr?`<div class="h3-disp">${stripBudget(d.getFullYear(),d.getMonth()+1)}</div>`:''}${al||'<span></span>'}</header>`}
// Paolo 16/11: il tetto delle variabili sta nel riquadro Restano (niente più avviso sopra la colonna)
function h3Tetto(X){if(!X.corr)return '';const sp=X.VT.pag, pl=X.TV, q=`${X.a}-${Math.ceil(X.m/3)}`, e=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,'');
  if(pl==null) return `<span class="h3-tet att" data-tb-tet="${q}" title="Fissa quanto vuoi spendere al mese per le spese variabili">budget variabili: <b>fissa →</b></span>`;
  const r=pl-sp, cl=sp>pl+0.5?'no':sp>pl*0.8?'att':'ok', perG=X.gRest&&r>0.5?r/X.gRest:null;
  return `<span class="h3-tet ${cl}" data-tb-tet="${q}" title="Spese variabili ${e(sp)} sul tetto di ${e(pl)}. Clicca per cambiare il tetto">budget:<b class="h3-tet-v">${r>=-0.5?'ancora '+e(r)+' di '+e(pl):e(-r)+' oltre i '+e(pl)}</b><i class="h3-al-bar"><i style="width:${Math.min(100,sp/pl*100)}%"></i></i></span>`}
// Paolo 1/12/2026: il budget delle variabili parte da stipendio − fisse (e spese di coppia). Se il budget del mese è più alto,
// la differenza viene dai risparmi (avanzi dei mesi prima, NON il deposito Revolut); se è più basso, la differenza si mette via.
function budStip(a,m){const D=dispPeriodo(a,m), F=speseUni(a,[m],'fisse'), CP=speseUni(a,[m],'coppia'), VT=speseUni(a,[m],'tetto');
  const stip=D.bud, fisse=F.pag+F.prv+CP.pag+CP.prv, base=stip-fisse, T=tettoMese(a,m), T0=tettoMese0(a,m), sp=VT.pag+VT.prv;
  const ext=T!=null?Math.max(0,T-Math.max(0,base)):0, dalStip=T!=null?Math.min(T,Math.max(0,base)):Math.max(0,base);
  let risp=0;for(let q=1;q<=Math.ceil(m/3);q++){const Q=trimB(a,q);if(Q&&Q.avanzo!=null)risp+=Q.avanzo} // = riquadro Risparmio dell'anno della Home
  return {stip,agg:D.agg,T0,fisse,base,T,sp,ext,dalStip,restaStip:base-sp,usatiRis:Math.max(0,sp-Math.max(0,base)),rim:T!=null?T-sp:null,completo:D.completo,risp,troppo:ext>0.5&&ext>risp+0.5}}
function barra2(P){const T=P.T||1;return `<i class="b2"><i class="b2s" style="width:${P.dalStip/T*100}%"></i><i class="b2r" style="width:${P.ext/T*100}%"></i><i class="b2u" style="width:${Math.min(100,P.sp/T*100)}%"></i></i>`}
function stripBudget(a,m){if(budStip(a,m).T!=null&&budStip(a,m).completo)return ''; // Paolo 1/12 pomeriggio (C): niente striscia, il numero sta solo nel riquadro nero
  return stripBudget0(a,m)}
function stripBudget0(a,m){ // Home: un numero solo, quanto puoi ancora spendere per le variabili e da dove arriva
  const P=budStip(a,m);if(P.T==null||!P.completo)return badgeDisp(a,[m]);
  const e=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,''), nm=MESI[m-1], tr=P.troppo?' no':'';
  const avv=P.troppo?` title="Prendi ${e(P.ext)} dai risparmi, ma il risparmio dell'anno finora è ${e(Math.max(0,P.risp))}: è più di quanto hai messo da parte."`:'';
  const cls=P.rim<-0.5?'no':P.restaStip<-0.5?'ris2':'ok';
  const det=P.rim<-0.5?`hai superato il budget di ${e(P.T)}`
    :P.restaStip>=-0.5?(P.ext>0.5?`<span class="sti">${e(P.restaStip)} dallo stipendio</span> + <span class="ris${tr}">${e(P.ext)} dai risparmi</span>`:`<span class="sti">tutti dallo stipendio</span>`)
    :`<span class="ris${tr}">tutti dai risparmi</span> · già usati ${e(P.usatiRis)} di ${e(P.ext)}`;

  return `<span class="bd-disp ${cls}" data-tb-tet="${a}-${Math.ceil(m/3)}"${avv||` title="Stipendio ${e(P.stip-P.agg)}${P.agg>0.5?' + '+e(P.agg)+' girati da altri conti':''} − fisse ${e(P.fisse)} = ${e(P.base)} per le variabili; budget di ${nm} ${e(P.T)}. Clicca per cambiare il budget."`} style="cursor:pointer"><b>${P.rim<-0.5?'Sfori di '+e(-P.rim):'Restano '+e(P.rim)}</b><span><i class="bd-a">per le variabili di ${nm}:</i> <i class="bd-a">${det}</i></span></span>`}
// Paolo 23/11: il Restano è nella striscia in alto; il riquadro nero mostra solo quanto budget delle variabili rimane nel mese
// Paolo 1/12: il riquadro nero mostra le variabili spese sul budget, con la barra stipendio (verde) + risparmi (caramello)
function h3Budget(X){const P=budStip(X.a,X.m);if(P.T!=null&&P.completo){const q=`${X.a}-${Math.ceil(X.m/3)}`, e=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,''), cl=P.rim<-0.5?'no':P.sp>P.T*0.8?'att':'ok';
    // Paolo 1/12 pomeriggio (C): un numero solo, quanto puoi ancora spendere, con sotto il conto budget − spese fatte
    return h3K('k-nero h3-bud '+cl,'salvadanaio',P.rim<-0.5?'Oltre il budget':'Puoi ancora spendere',P.rim<-0.5?'− '+e(-P.rim):e(P.rim),`<span class="v2c"><span>budget ${MESI[X.m-1].slice(0,3)}</span><b>${e(P.T)}</b><span>− spese fatte</span><b>${e(P.sp)}</b></span><i class="h3-al-bar"><i style="width:${Math.min(100,P.sp/P.T*100)}%"></i></i>`,
      `data-tb-tet="${q}" title="Spese variabili fatte ${e(P.sp)} sul budget di ${e(P.T)}: ${e(P.dalStip)} dallo stipendio (stipendio − fisse) + ${e(P.ext)} dai risparmi. Senza attività e spese di coppia. Clicca per cambiare il budget"`)}
  return h3BudgetVecchio(X)}
function h3BudgetVecchio(X){const sp=X.VT.pag, pl=X.TV, q=`${X.a}-${Math.ceil(X.m/3)}`, e=v=>'€ '+numIt(Math.round(v)).replace(/,00$/,'');
  if(pl==null) return h3K('k-nero h3-bud att','salvadanaio','Budget','—','spese variabili: <b>fissa il budget →</b>',`data-tb-tet="${q}" title="Fissa quanto vuoi spendere al mese per le spese variabili"`);
  const r=pl-sp, cl=sp>pl+0.5?'no':sp>pl*0.8?'att':'ok';
  return h3K('k-nero h3-bud '+cl,'salvadanaio',r>=-0.5?'Budget rimasto':'Budget sforato',r>=-0.5?e(r):'− '+e(-r),
    `${r>=-0.5?'di':'oltre i'} ${e(pl)} per le variabili<i class="h3-al-bar"><i style="width:${Math.min(100,sp/pl*100)}%"></i></i>`,
    `data-tb-tet="${q}" title="Spese variabili fatte ${e(sp)} sul budget di ${e(pl)} (senza fisse, attività e spese di coppia). Clicca per cambiare il budget"`)}
const h3K=(cls,ic,tit,val,sub,att)=>`<div class="tq-k ${cls}" ${att||''}><div class="tq-k-t"><span>${ico(ic)}${tit}</span></div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;

/* ---- B: oggi · questo mese · quest'anno ---- */