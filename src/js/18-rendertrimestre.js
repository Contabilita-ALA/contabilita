/* Toglie le ultime righe delle liste che non stanno nel riquadro e le somma in "altre" */
function adattaListe(){
  document.querySelectorAll('[data-fit-lista]').forEach(L=>{
    const box=L.closest('.tq-p'), altro=L.querySelector('[data-fit-altro]'); if(!box||!altro) return;
    let n=+altro.dataset.n||0, v=+altro.dataset.v||0;
    const scrivi=()=>{if(n>0){const lab=altro.querySelector('.tq-cr-n,.tq-ar-n');if(lab)lab.textContent=`altre ${n} voci`;altro.lastElementChild.textContent=euro(v);altro.style.display=''}else altro.style.display='none'};
    scrivi();
    let righe=[...L.querySelectorAll('[data-fit-v]')];box.scrollTop=0;
    const trabocca=()=>box.scrollHeight>box.clientHeight+1||L.scrollHeight>L.clientHeight+1;
    while(trabocca()&&righe.length>0){const r=righe.pop();v+=+r.dataset.fitV;n++;r.remove();scrivi()}
  });
}
const euroK=v=>v>=1000?'€ '+(v/1000).toFixed(1).replace('.',',')+'k':'€ '+Math.round(v);
/* ---- Infografica del mese (o dell'anno) in cima a Movimenti ---- */
function mesiSel(v){ // '' → tutto l'anno, 'q3' → trimestre, '5' → mese
  if(!v) return null;
  if(String(v)[0]==='q'){const q=+String(v).slice(1);return [q*3-2,q*3-1,q*3]}
  return [+v];
}
function nomePeriodo(v){
  if(!v) return 'Tutto il '+S.anno;
  if(String(v)[0]==='q') return ROMANI[+String(v).slice(1)-1]+' trimestre '+S.anno;
  return MESI[+v-1].replace(/^./,c=>c.toUpperCase())+' '+S.anno;
}
function sommeBolle(a,m){ // m: 0/null → tutto l'anno, numero → mese, array → più mesi
  const ms=Array.isArray(m)?m:(m?[m]:null);
  const mov=S.movimenti.filter(x=>annoDi(x.data)===a&&(!ms||ms.includes(meseDi(x.data)))&&!x.giro);
  const out={};
  for(const b of BOLLE){const l=mov.filter(b.filtro),seg=b.entrata?-1:1;
    out[b.id]={pag:l.filter(x=>x.ok).reduce((s,x)=>s+seg*x.eur,0),prv:l.filter(x=>!x.ok).reduce((s,x)=>s+seg*x.eur,0)}}
  const perc=S.impostazioni.accantonamento[a]??0.25, ent=BOLLE.find(b=>b.id==='entrate').filtro;
  const accDi=x=>x.fat?(x.fatParte==='rimborso'?0:calcFattura(S.fatture.find(f=>f.id===x.fat)||{prest:0,data:x.data}).accant):(ent(x)&&x.cat!=='bonifici a mio favore'?-x.eur*perc:0);
  out.accPag=mov.filter(x=>x.ok).reduce((s,x)=>s+accDi(x),0);
  out.accPrv=mov.filter(x=>!x.ok).reduce((s,x)=>s+accDi(x),0);
  out.accant=out.accPag+out.accPrv;
  return out;
}
function obiettivo(a,m,bid){ // tetto delle variabili, poi budget del Piano budget, altrimenti media dei mesi conclusi
  if(bid==='variabili'){const t=tettoVar(a,Array.isArray(m)?m:(m||null));if(t!=null)return {v:t,tipo:'tetto'}}
  const cats=S.categorie.filter(c=>c.bolla===bid).map(c=>c.id);
  const sel=Array.isArray(m)?m:(m?[m]:null), mesi=sel||[1,2,3,4,5,6,7,8,9,10,11,12];
  let bud=null;for(const k of mesi)for(const c of cats){const v=limiteBudget(a,k,c);if(v!=null)bud=(bud||0)+v}
  if(bud!=null) return {v:bud,tipo:'obiettivo'};
  if(!sel) return null;
  const o=new Date(), fino=a<o.getFullYear()?12:a===o.getFullYear()?o.getMonth():0;
  const conclusi=[];for(let k=1;k<=fino;k++)if(!sel.includes(k))conclusi.push(k);
  if(!conclusi.length) return null;
  const b=BOLLE.find(x=>x.id===bid);
  const tot=S.movimenti.filter(x=>annoDi(x.data)===a&&conclusi.includes(meseDi(x.data))&&x.ok&&b.filtro(x)).reduce((s,x)=>s+x.eur,0);
  return {v:tot/conclusi.length*sel.length,tipo:'media',n:conclusi.length};
}
/* Disponibilità reale: si vive solo con Unicredit (conto + carte che addebitano sul conto) */
function daUni(x){return x.conto==='CONTO'||(S.conti.find(c=>c.id===x.conto)||{}).addebito==='CONTO'}
function nettoTrim(a,q){ // netto del trimestre: entrate su Unicredit − accantonamento − attività pagata da Unicredit
  if(q<1){a--;q=4}
  const d=datiTrim(a,q); if(!d||d.a!==a||d.q!==q){ // trimestre fuori dall'app: dati scritti a mano in Impostazioni
    const tp=q===4?((S.impostazioni.trimPrec||{})[a+1]):null;
    return tp&&tp.inc>0?tp.inc-(tp.acc??tp.inc*(S.impostazioni.accantonamento[a+1]??0.25))-(tp.att||0):null;}
  const su=f=>d.mov.filter(x=>!x.giro&&daUni(x)&&f(bollaMov(x))).reduce((s,x)=>s+x.eur,0);
  return -su(b=>b==='entrate')-d.accNetto-su(b=>b==='fiscali');
}
// Paolo 16/12/2026: i giroconti che arrivano su Unicredit da un altro tuo conto (Revolut, deposito, cointestato…) sono soldi in più
// da spendere nel mese: si sommano allo stipendio, così una spesa o un prelievo fatto con quei soldi non diventa uno sforo.
function aggiuntiUni(a,mesi){const carta=id=>(S.conti.find(c=>c.id===id)||{}).addebito==='CONTO';
  return S.movimenti.filter(x=>x.giro&&x.verso==='CONTO'&&x.conto!=='CONTO'&&!carta(x.conto)&&annoDi(x.data)===a&&mesi.includes(meseDi(x.data))).reduce((s,x)=>s+x.eur,0)}
function daChiAgg(a,mesi){const c=new Set(S.movimenti.filter(x=>x.giro&&x.verso==='CONTO'&&x.conto!=='CONTO'&&annoDi(x.data)===a&&mesi.includes(meseDi(x.data))).map(x=>x.conto));
  return c.size===1&&c.has('REVOLUT')?'da Revolut':'da altri conti'}
function dispPeriodo(a,ms){ // quanto puoi davvero spendere nel periodo
  const mesi=ms==null?[1,2,3,4,5,6,7,8,9,10,11,12]:(Array.isArray(ms)?ms:[ms]);
  let stip=0;const mesiB=[];for(const m of mesi){const n=nettoTrim(a,Math.ceil(m/3)-1);if(n!=null){stip+=n/3;mesiB.push(m)}}
  const agg=aggiuntiUni(a,mesiB), bud=stip+agg;
  const sel=x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data));
  const fisseU=S.movimenti.filter(x=>sel(x)&&!x.giro&&daUni(x)&&bollaMov(x)==='fisse').reduce((s,x)=>s+x.eur,0);
  const k0=mesi[0]-1, prev=saldiMensili(a,false);
  const revIni=k0<1?(+(S.impostazioni.saldiIniziali[a]||{}).REVOLUT||0):((prev[k0]||{}).REVOLUT||0);
  const revVers=S.movimenti.filter(x=>sel(x)&&x.giro&&x.verso==='REVOLUT').reduce((s,x)=>s+x.eur,0);
  return {bud,stip,agg,mesiB,completo:mesiB.length===mesi.length,fisseU,revIni,revVers,rev:revIni+revVers};
}
// Paolo 15/11/2026: le spese con nota DA DIVIDERE (di coppia, conto a parte su Splitwise) restano nel saldo ma stanno FUORI dal tetto delle variabili,
// come le spese per l'attività pagate da Unicredit. id 'tetto' = variabili senza quelle di coppia; 'coppia' = le variabili di coppia (le fisse di coppia, es. bollette, restano fisse)
const NOTA_COPPIA='DA DIVIDERE';
function diCoppia(x){return String((x&&x.nota)||'').trim().toUpperCase()===NOTA_COPPIA}
// Paolo 25/11/2026: spese ANTICIPATE PER ALTRI (x.altri = nome della persona) e i loro RIMBORSI (x.rimb = id della spesa, '-' se non collegato).
// Restano nei saldi dei conti (la spesa esce dalla carta/conto, il rimborso entra dove arriva) ma stanno fuori da tutti i totali:
// budget, tetto delle variabili, entrate, accantonamento. Si compensano tra loro anche se sono su conti diversi.
function fuoriBud(x){return !!(x&&!x.giro&&(x.altri||x.rimb))}
function bollaMov(x){return fuoriBud(x)?'':bollaDi(x.cat)}
function rimborsatoDi(id){return S.movimenti.filter(x=>x.rimb===id).reduce((s,x)=>s-x.eur,0)}
function nomiAltri(){return [...new Set(S.movimenti.map(x=>x.altri).filter(Boolean))].sort()}
function speseUni(a,mesi,id){const r={pag:0,prv:0};for(const x of S.movimenti){if(annoDi(x.data)!==a||!mesi.includes(meseDi(x.data))||x.giro||!daUni(x))continue;const b=bollaMov(x);
  if(id==='tetto'?b==='variabili'&&!diCoppia(x):id==='coppia'?b==='variabili'&&diCoppia(x):b===id)r[x.ok?'pag':'prv']+=x.eur}return r}
function coppiaMedia(a){ // variabili di coppia al mese, media dei mesi chiusi (per le stime dei mesi futuri: tetto + coppia)
  const o=new Date(), oa=o.getFullYear(), fino=a<oa?12:a===oa?o.getMonth():0, aa=fino?a:a-1, n=fino||12;
  let s=0;for(let k=1;k<=n;k++)s+=speseUni(aa,[k],'coppia').pag;return Math.max(0,s/n)}
function stipendioHome(a,m,giornoOggi,giorniMese){ // riquadro Home: stipendio del mese, speso, rimane
  const D=dispPeriodo(a,m); if(!D.completo) return null;
  const F=speseUni(a,[m],'fisse'), V=speseUni(a,[m],'variabili'), bF=BOLLE.find(b=>b.id==='fisse'), bV=BOLLE.find(b=>b.id==='variabili');
  const tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, d=lim-tt, puoi=Math.max(0,lim-tF), scala=Math.max(lim,tt,1), w=v=>Math.max(0,v)/scala*100;
  const pag=F.pag+V.pag, prv=F.prv+V.prv;
  const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
  const alGiorno=giornoOggi&&d>0?d/(giorniMese-giornoOggi+1):null;
  const html=`<div class="h-stip" data-act="stip-mov" title="Stipendio = netto del trimestre precedente ÷ 3 (solo Unicredit). Spese = fisse e variabili uscite da Unicredit. Clicca per vedere i movimenti del mese.">
    <div class="hs-r1"><small>Stipendio del mese</small><span class="im-st ${d>=-0.5?'ok':'no'}">${d>=-0.5?'restano '+euro(Math.max(0,d)):'sfori '+euro(-d)}</span></div>
    <div class="hs-r2"><b>${euro(lim)}</b><span title="Pagate ${euro(pag)}${prv>0.5?' + previste '+euro(prv):''}">spese <b>${euro(tt)}</b></span></div>
    <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}<em class="im-m-tacca" style="left:${Math.min(tF,scala)/scala*100}%"></em></div>
    <div class="hs-r4"><span><i style="--b:${bF.colore}"></i>fisse ${euro(tF)}</span><span><i style="--b:${bV.colore}"></i>variabili ${euro(tV)} di ${euro(puoi)}</span></div></div>`;
  return {html,d,alGiorno};
}
// Paolo 26/11: "al 85%" → "all'85%" (anche 8%, 11%, 80-89%)
function alPerc(f){const n=Math.round(f*100);return (n===8||n===11||(n>=80&&n<=89)?"all'":'al ')+n+'%'}
function badgeDisp(aa,mm){ // Movimenti: anno e periodo guardati; Home (Paolo 23/11): mese di oggi, sopra la colonna del mese
  const a=aa??S.anno, mesi=mm||mesiSel(UI.mese)||[1,2,3,4,5,6,7,8,9,10,11,12];
  let bud=0,manca=0;const mesiB=[];for(const m of mesi){const n=nettoTrim(a,Math.ceil(m/3)-1);if(n==null)manca++;else{bud+=n/3;mesiB.push(m)}}
  if(!mesiB.length) return '';
  const agg=aggiuntiUni(a,mesiB); bud+=agg;
  const mov=S.movimenti.filter(x=>annoDi(x.data)===a&&mesiB.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&['fisse','variabili'].includes(bollaMov(x)));
  const pag=mov.filter(x=>x.ok).reduce((s,x)=>s+x.eur,0), prv=mov.filter(x=>!x.ok).reduce((s,x)=>s+x.eur,0), resta=bud-pag-prv;
  const o=new Date(), ini=new Date(a,mesiB[0]-1,1), fin=new Date(a,mesiB[mesiB.length-1],1);
  const tempo=Math.max(0,Math.min(1,(o-ini)/(fin-ini))), usato=bud>0?pag/bud:0, inCorso=tempo>0&&tempo<1;
  const cls=resta<0?'no':(inCorso&&usato>tempo+0.1?'att':'ok');
  const stato=resta<0?`Sfori di ${euro(-resta)}`:`Restano ${euro(resta)}`;
  const nomeBud=mesi.length===1?'Stipendio del mese':mesi.length===3?'Stipendio del trimestre':'Stipendi dell\'anno';
  const pq=resta<0&&mesiB.length<=3?` perche" data-perche="${mesiB.join(',')}`:'';
  return `<span class="bd-disp ${cls}${pq}" title="Stipendio = netto del trimestre precedente ÷ 3 (entrate su Unicredit − accantonamento − attività pagata da Unicredit).${agg>0.5?' Più '+euro(agg)+' che hai girato su Unicredit dagli altri tuoi conti in questo periodo.':''} Spese = fisse e variabili uscite da Unicredit: pagate ${euro(pag)} + ancora da pagare ${euro(prv)} (solo le spese segnate come previste nei Movimenti, non il budget). Usato = quanto dello stipendio hai già pagato. Mese al = parte del mese già passata.${manca?' Per '+manca+' mesi manca il trimestre precedente: sono esclusi dal conto.':''}">
    <b>${stato}${pq?' <i class="ps-q">perché?</i>':''}</b><span><i class="bd-a">stipendio${manca?' '+MESI[mesiB[0]-1].slice(0,3).toLowerCase()+'–'+MESI[mesiB[mesiB.length-1]-1].slice(0,3).toLowerCase():''} ${euro(bud-agg)}${agg>0.5?' + '+daChiAgg(a,mesiB)+' '+euro(agg):''} − spese ${euro(pag+prv)}</i>${inCorso?` <i class="bd-a">· usato ${Math.round(usato*100)}%, ${mesi.length===1?'mese':'periodo'} ${alPerc(tempo)}</i>`:''}</span></span>`;
}
function infoMese(){
  const a=S.anno, m=mesiSel(UI.mese), B=sommeBolle(a,m);
  const tot=id=>B[id].pag+B[id].prv;
  const entr=tot('entrate'), spese=tot('variabili')+tot('fisse')+tot('fiscali'), acc=B.accant, resta=entr-acc-spese;
  const prev=B.entrate.prv+B.variabili.prv+B.fisse.prv>0.005;
  const B3=(tit,tot,a1,v1,a2,v2,cls)=>`<div class="im-col c-${cls}"><small>${tit}</small><b>${euro(tot)}</b><span><em>${a1}</em> ${euro(v1)}</span><span><em>${a2}</em> ${euro(v2)}</span></div>`;
  const spPag=B.variabili.pag+B.fisse.pag+B.fiscali.pag, spPrv=B.variabili.prv+B.fisse.prv+B.fiscali.prv;
  const SP=['fisse','variabili','fiscali'].map(id=>BOLLE.find(b=>b.id===id));
  const stile=window.STILE_SPESE||'A';
  const barraSp=`<div class="im-stack">${SP.map(b=>{const v=Math.max(0,B[b.id].pag+B[b.id].prv);return v>0.005?`<i style="flex:${v};--b:${b.colore}" title="${esc(b.nome)} ${euro(v)}"></i>`:''}).join('')}</div>`;
  const hero=stile==='A'
    ?`<div class="im-hero"><div class="im-3 due">${B3('Entrate',entr,'reg.',B.entrate.pag,'prev.',B.entrate.prv,'e')}${B3('Accantonare',acc,'reg.',B.accPag,'prev.',B.accPrv,'a').replace('<small>',` <span class="im-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${Math.round((S.impostazioni.accantonamento[a]??0.25)*100)}%</span><small>`)}</div></div>`
    :`<div class="im-hero"><div class="im-3">${B3('Entrate',entr,'reg.',B.entrate.pag,'prev.',B.entrate.prv,'e')}${B3('Accantonare',acc,'reg.',B.accPag,'prev.',B.accPrv,'a').replace('</b>',` <span class="im-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${Math.round((S.impostazioni.accantonamento[a]??0.25)*100)}%</span></b>`)}
      <div class="im-col c-s"><small>Totale spese</small><b>${euro(spese)}</b>${barraSp}<span><em>reg.</em> ${euro(spPag)}</span><span><em>prev.</em> ${euro(spPrv)}</span></div></div></div>`;
  const D=dispPeriodo(a,m);
  const gauge=b=>{
    const x=B[b.id], t=x.pag+x.prv, ob=b.id==='fiscali'?null:obiettivo(a,m,b.id);
    let lim=null, limTxt='', limTip='';
    if(b.id==='fiscali'){const fu=speseUni(a,m||[1,2,3,4,5,6,7,8,9,10,11,12],'fiscali'),uF=fu.pag+fu.prv;lim=D.rev+uF;limTxt='sul Revolut';var soloUni=uF>0.5&&D.rev<0.5,revTxt=euro(D.rev);limTip=`Disponibile sul Revolut: saldo a inizio periodo ${euro(D.revIni)} + accantonamenti del periodo ${euro(D.revVers)}`+(uF>0.5?`. Le spese per attività pagate da Unicredit (${euro(uF)}) sono già tolte dal netto del trimestre, quindi sono coperte e non sono uno sforo.`:'')}
    else if(D.completo&&b.id==='fisse'){lim=D.bud;limTxt='stipendio';limTip=`Stipendio del periodo: netto del trimestre precedente ÷ 3 = ${euro(D.bud)}`}
    else if(D.completo&&b.id==='variabili'){lim=Math.max(0,D.bud-D.fisseU);limTxt='puoi spendere';limTip=`Stipendio ${euro(D.bud)} − spese fisse da Unicredit ${euro(D.fisseU)}`}
    let scala, pp, pv, over='', stato='', sotto='';
    if(lim!=null){
      scala=Math.max(lim,t,1); pp=Math.max(0,x.pag)/scala*100; pv=Math.max(0,x.prv)/scala*100;
      const d=lim-t;
      if(t>lim+0.5) over=`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`;
      stato=d>=-0.5?`<span class="im-st ok" title="${esc(limTip)}">restano ${euro(Math.max(0,d))}</span>`:`<span class="im-st no" title="${esc(limTip)}">sfori ${euro(-d)}</span>`;
      sotto=`<span title="${esc(limTip)}">${limTxt} ${b.id==='fiscali'?revTxt:euro(lim)}</span>`;
      if(b.id==='fiscali'&&soloUni){sotto=`<span title="${esc(limTip)}">pagate da Unicredit</span>`;stato=`<span class="im-st ok" title="${esc(limTip)}">già tolte dal netto</span>`}
    } else { // manca lo stipendio (trimestre precedente assente): resta il confronto con la media
      scala=Math.max(t,ob?ob.v:0,1)*1.08; pp=Math.max(0,x.pag)/scala*100; pv=Math.max(0,x.prv)/scala*100;
      if(ob){const d=ob.v-t;stato=d>=0?`<span class="im-st ok">▼ ${euro(d)}</span>`:`<span class="im-st no">▲ ${euro(-d)}</span>`;over=`<em style="left:${ob.v/scala*100}%"></em>`;sotto=`<span>media ${euro(ob.v)}</span>`}
    }
    const tO=ob&&ob.tipo==='tetto'?(z=>z.pag+z.prv)(speseUni(a,m||[1,2,3,4,5,6,7,8,9,10,11,12],'tetto')):t; // sul tetto: senza le spese di coppia
    const avviso=lim!=null&&ob&&tO>ob.v+0.5?`<span class="im-avv" title="${ob.tipo==='tetto'?'Il tuo tetto (spese di coppia escluse)':ob.tipo==='obiettivo'?'Obiettivo del Piano budget':'Media dei mesi conclusi'}: ${euro(ob.v)}. Questo periodo sei ${euro(tO-ob.v)} sopra.">↑ ${euro(tO-ob.v)} sopra la ${ob.tipo==='tetto'?'tetto':ob.tipo==='obiettivo'?'obiettivo':'media'}</span>`:'';
    return `<div class="im-g ${b.id==='fiscali'?'im-g-fisc':''} ${UI.cat==='b:'+b.id?'sel':''}" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(b.spiega)}. Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avviso}</div>
      <div class="im-g-cifra" title="Pagato ad oggi / totale del periodo (pagato + ancora da pagare)">${euro(x.pag)}<span class="im-g-tot"> / ${euro(t)}</span></div>
      <div class="im-g-bar ${lim!=null?'lim':''}"><i class="p" style="width:${pp}%"></i><i class="v" style="width:${pv}%"></i>${over}</div>
      <div class="im-g-ob">${sotto}${stato}</div></div>`;
  };
  const barre=window.STILE_BARRE||'misto';
  const mesiP=m||[1,2,3,4,5,6,7,8,9,10,11,12];
  const uni=id=>{const r={pag:0,prv:0};for(const x of S.movimenti)if(annoDi(x.data)===a&&mesiP.includes(meseDi(x.data))&&!x.giro&&daUni(x)&&bollaMov(x)===id)r[x.ok?'pag':'prv']+=x.eur;return r};
  const FU=uni('fisse'), VU=uni('variabili'), VT=speseUni(a,mesiP,'tetto'), VTt=VT.pag+VT.prv, CPv=tV0=>tV0-VTt; // VT: variabili sul tetto, senza le spese di coppia
  const avvMedia=(b,t)=>{const ob=obiettivo(a,m,b.id);if(ob&&ob.tipo==='tetto')t=VTt;return ob&&t>ob.v+0.5?`<span class="im-avv" title="${ob.tipo==='tetto'?'Il tuo tetto':ob.tipo==='obiettivo'?'Obiettivo del Piano budget':'Media dei mesi conclusi'}: ${euro(ob.v)}">${b.id==='fisse'?'fisse':'variabili'} ↑ ${euro(t-ob.v)} sopra la media</span>`:''};
  // Versione 1: fisse + variabili sulla stessa barra, il totale è lo stipendio
  const gaugeUnito=()=>{
    const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt;
    const w=v=>Math.max(0,v)/scala*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    const stato=d>=-0.5?`<span class="im-st ok">restano ${euro(Math.max(0,d))}</span>`:`<span class="im-st no">sfori ${euro(-d)}</span>`;
    const voce=(b,x,tot)=>`<span class="im-u-voce" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(b.nome)}: pagato ${euro(x.pag)}, previsto ${euro(x.prv)}. Clicca per vedere solo questi movimenti."><i></i>${b.id==='fisse'?'fisse':'variabili'} <b>${euro(tot)}</b></span>`;
    return `<div class="im-g im-g-unito ${UI.cat==='b:fisse'||UI.cat==='b:variabili'?'sel':''}" title="Stipendio del periodo = netto del trimestre precedente ÷ 3. Fisse e variabili lo consumano insieme.">
      <div class="im-g-testa"><span class="ic-ico" style="--b:${bF.colore}">${ico(bF.ico)}</span><span class="ic-ico" style="--b:${bV.colore}">${ico(bV.ico)}</span><span>Stipendio: fisse + variabili</span>${avvMedia(bF,tF)}${avvMedia(bV,tV)}</div>
      <div class="im-g-cifra" title="Spese fisse + variabili (pagate + previste) / stipendio del periodo">${euro(tt)}<span class="im-g-tot"> / ${euro(lim)}</span></div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}</div>
      <div class="im-g-ob"><span class="im-u-leg">${voce(bF,F,tF)}${voce(bV,V,tV)}<span class="im-u-voce vuoto"><i></i>stipendio <b>${euro(lim)}</b></span></span>${stato}</div></div>`;
  };
  // Versione 2: barre separate, cambia il totale. Fisse = quanto degli impegni del mese è già pagato; variabili = stipendio − fisse
  const gaugeFisseImpegni=()=>{
    const b=SP[0], x=FU, t=x.pag+x.prv, sc=Math.max(t,1), manca=x.prv;
    return `<div class="im-g ${UI.cat==='b:fisse'?'sel':''}" style="--b:${b.colore}" data-bolla-mov="fisse" title="Spese fisse del periodo: quanto hai già pagato sul totale da pagare. Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avvMedia(b,t).replace('fisse ↑','↑')}</div>
      <div class="im-g-cifra">${euro(x.pag)}<span class="im-g-tot"> / ${euro(t)}</span></div>
      <div class="im-g-bar lim"><i class="p im-p-tondo" style="width:${Math.max(0,x.pag)/sc*100}%"></i><i class="v" style="width:${Math.max(0,x.prv)/sc*100}%"></i></div>
      <div class="im-g-ob"><span>pagate ${Math.round(Math.max(0,x.pag)/sc*100)}% degli impegni</span>${manca>0.5?`<span class="im-st att">da pagare ${euro(manca)}</span>`:`<span class="im-st ok">tutte pagate</span>`}</div></div>`;
  };
  const gaugeVarStip=()=>{
    const b=SP[1], x=VU, t=x.pag+x.prv, fis=FU.pag+FU.prv, lim=Math.max(0,D.bud-fis), scala=Math.max(lim,t,1), d=lim-t;
    const over=t>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    return `<div class="im-g ${UI.cat==='b:variabili'?'sel':''}" style="--b:${b.colore}" data-bolla-mov="variabili" title="Quanto puoi spendere = stipendio − tutte le spese fisse del periodo (pagate e da pagare). Clicca per vedere solo questi movimenti.">
      <div class="im-g-testa"><span class="ic-ico">${ico(b.ico)}</span><span>${esc(b.nome)}</span>${avvMedia(b,t).replace('variabili ↑','↑')}</div>
      <div class="im-g-cifra">${euro(t)}<span class="im-g-tot"> / ${euro(lim)}</span></div>
      <div class="im-g-bar lim"><i class="p" style="width:${Math.max(0,x.pag)/scala*100}%"></i><i class="v" style="width:${Math.max(0,x.prv)/scala*100}%"></i>${over}</div>
      <div class="im-g-ob"><span title="Stipendio ${euro(D.bud)} − fisse ${euro(fis)}">stipendio − fisse</span>${d>=-0.5?`<span class="im-st ok">restano ${euro(d)}</span>`:`<span class="im-st no">sfori ${euro(-d)}</span>`}</div></div>`;
  };
  // Versione 3 (unione): una barra sullo stipendio divisa in due zone; sotto, fisse = impegni pagati/da pagare, variabili = stipendio − fisse
  const gaugeMisto=()=>{
    const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt, puoi=Math.max(0,lim-tF);
    const w=v=>Math.max(0,v)/scala*100;
    const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b><em style="left:${lim/scala*100}%"></em>`:'';
    const taccaF=`<em class="im-m-tacca" style="left:${Math.min(tF,scala)/scala*100}%" title="Fine delle spese fisse: da qui inizia quello che puoi spendere"></em>`;
    const eu=mesiP.length>1?(v=>euro(Math.round(v)).replace(/,00$/,'')):euro; // nei periodi lunghi niente centesimi nelle righe sotto
    const pill=(ok,txt,cls)=>`<span class="im-st ${cls||(ok?'ok':'no')}">${txt}</span>`;
    return `<div class="im-g im-g-unito ${UI.cat==='b:fisse'||UI.cat==='b:variabili'?'sel':''}" title="Stipendio del periodo = netto del trimestre precedente ÷ 3 (solo Unicredit). Prima le spese fisse, il resto è quello che puoi spendere per le variabili.">
      <div class="im-g-testa"><span>Stipendio del ${mesiP.length===1?'mese':'periodo'}</span>${avvMedia(bF,tF)}${avvMedia(bV,tV)}</div>
      <div class="im-m-riga"><div class="im-g-cifra">${euro(lim)}</div><div class="im-m-tot" title="Fisse + variabili da Unicredit, pagate e previste">spese ${euro(tt)}</div></div>
      <div class="im-g-bar lim im-u-bar"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}${taccaF}</div>
      <div class="im-m-sotto">
        <div class="im-m-voce" style="--b:${bF.colore}" data-bolla-mov="fisse" title="Spese fisse da Unicredit: pagate ${eu(F.pag)}, da pagare ${eu(F.prv)}. Clicca per vedere solo questi movimenti."><i class="im-m-q"></i><span class="im-m-nome">Fisse <b>${eu(F.pag)}</b><em>/${eu(tF).replace('€ ','')}</em></span>${F.prv>0.5?pill(0,'da pagare '+eu(F.prv),'att'):pill(1,'tutte pagate')}</div>
        <div class="im-m-voce" style="--b:${bV.colore}" data-bolla-mov="variabili" title="Variabili da Unicredit: ${eu(tV)} su ${eu(puoi)} che puoi spendere (stipendio ${eu(lim)} − fisse ${eu(tF)}). Clicca per vedere solo questi movimenti."><i class="im-m-q"></i><span class="im-m-nome">Variabili <b>${eu(tV)}</b><em>/${eu(puoi).replace('€ ','')}</em></span>${pill(d>=-0.5,d>=-0.5?'restano '+eu(Math.max(0,d)):'sfori '+eu(-d))}</div>
      </div></div>`;
  };
  const corpo=!D.completo?SP.map(gauge).join('')
    :barre==='unita'?gaugeUnito()+gauge(SP[2])
    :barre==='misto'?gaugeMisto()+gauge(SP[2])
    :barre==='nuove'?gaugeFisseImpegni()+gaugeVarStip()+gauge(SP[2])
    :SP.map(gauge).join('');
  const fisc=gauge(BOLLE.find(b=>b.id==='fiscali'));
  if(window.STILE_TESTA!=='vecchia'){ // griglia unica: ogni riquadro ha le stesse 4 righe (titolo · cifra · barra · dettaglio)
    const eu=mesiP.length>1?(v=>numIt(Math.round(v)).replace(/,00$/,'')):numIt;
    const pill=(cls,txt,tip)=>`<span class="im-st ${cls}"${tip?` title="${esc(tip)}"`:''}>${txt}</span>`;
    const barRP=(pag,prv,col)=>{const s=Math.max(pag+prv,0.01);return `<div class="tg-bar"><i class="p" style="--b:${col};width:${Math.max(0,pag)/s*100}%"></i><i class="v" style="--b:${col};width:${Math.max(0,prv)/s*100}%"></i></div>`};
    const card=o=>`<div class="tg-c ${o.cls||''} ${o.sel?'sel':''}" style="--b:${o.col};--t:${o.tinta}" ${o.bolla?`data-bolla-mov="${o.bolla}"`:''} ${o.attr||''} title="${esc(o.tip||'')}">
      <div class="tg-h"><span class="tg-l">${o.label}</span>${o.dx||''}</div>
      <div class="tg-n"><b>${o.num}</b>${o.numDx?`<span class="tg-nd">${o.numDx}</span>`:''}</div>
      ${o.bar||'<div class="tg-bar vuota"></div>'}
      <div class="tg-f">${o.fl||''}${o.fr||''}</div></div>`;
    const bE=BOLLE.find(b=>b.id==='entrate'), bA=SP[2], perc=Math.round((S.impostazioni.accantonamento[a]??0.25)*100);
    const cE=card({cls:'tg-e',col:'var(--salvia)',tinta:'#8fb78f',label:'Entrate',bolla:'entrate',sel:UI.cat==='b:entrate',tip:`Entrate incassate ${euro(B.entrate.pag)}; con quelle da incassare il totale è ${euro(entr)}. Clicca per vedere solo le entrate.`,
      num:euro(B.entrate.pag),bar:barRP(B.entrate.pag,B.entrate.prv,'var(--salvia)'),fl:`<span class="tg-lungo">incassate ${eu(B.entrate.pag)}</span>`,fr:B.entrate.prv>0.5?pill('att','+ '+eu(B.entrate.prv)+' previste'):pill('ok',entr>0.5?'tutte incassate':'nessuna')});
    const cA=card({cls:'tg-a',col:'#bab8ac',tinta:'#ded7c9',label:'Accantonare',dx:`<span class="im-perc tg-perc" title="Percentuale di accantonamento del ${a}, si cambia in Impostazioni">${perc}%</span>`,tip:`Il ${perc}% delle entrate incassate: ${euro(B.accPag)}; con le entrate previste il totale è ${euro(acc)}. Da spostare sul Revolut.`,
      num:euro(B.accPag),bar:barRP(B.accPag,B.accPrv,'#bab8ac'),fl:`<span class="tg-lungo">su incassate ${eu(B.accPag)}</span>`,fr:B.accPrv>0.5?pill('neutro','+ '+eu(B.accPrv)+' previsti'):pill('neutro','sulle entrate')});
    const tGiorni=B.fisse.pag+B.fisse.prv+B.variabili.pag+B.variabili.prv, tAtt=B.fiscali.pag+B.fiscali.prv, cAtt=SP[2].colore;
    const stk=`<div class="tg-bar tg-stack">${SP.map(b=>{const v=Math.max(0,B[b.id].pag+B[b.id].prv);return v>0.005?`<i style="flex:${v};--b:${b.colore}" title="${esc(b.nome)} ${euro(v)}"></i>`:''}).join('')}</div>`;
    const leg=(c,txt,v,tip)=>`<span class="tg-leg" title="${esc(tip)}">${c?`<i class="im-m-q" style="--b:${c}"></i>`:''}${txt} <b>${eu(v)}</b></span>`;
    const carteIds=S.conti.filter(c=>c.tipo==='carta'&&c.addebito==='CONTO').map(c=>c.id), cC={pag:0,prv:0};
    for(const x of S.movimenti)if(annoDi(x.data)===a&&mesiP.includes(meseDi(x.data))&&!x.giro&&carteIds.includes(x.conto))cC[x.ok?'pag':'prv']+=x.eur;
    const cMf=Math.max(...mesiP), cS=card({cls:'tg-s tg-car',col:'#8fc4a6',tinta:'#d8eae0',label:'Carte Unicredit',attr:`data-carte-mov="${carteIds[0]||''}"`,sel:carteIds.includes(UI.conto),
      tip:`Spese fatte con le carte Unicredit nel ${mesiP.length===1?'mese':'periodo'}: registrate ${euro(cC.pag)}${cC.prv>0.5?`, previste ${euro(cC.prv)}`:''}. Si addebitano sul conto il mese dopo${mesiP.length===1?` (a ${MESI[cMf%12]})`:''}. Clicca per vedere solo questi movimenti.`,
      num:euro(cC.pag),bar:barRP(cC.pag,cC.prv,'#8fc4a6'),fl:`<span class="car-q">${mesiP.length===1?'esce a '+MESI3[cMf%12]:'mese dopo'}</span>`,fr:cC.prv>0.5?pill('att','+ '+eu(cC.prv)+' previste'):pill('neutro',cC.pag>0.5?'tutte registrate':'nessuna')});
    let cMid;
    if(D.completo){
      const F=FU, V=VU, bF=SP[0], bV=SP[1], tF=F.pag+F.prv, tV=V.pag+V.prv, tt=tF+tV, lim=D.bud, scala=Math.max(lim,tt,1), d=lim-tt, puoi=Math.max(0,lim-tF), w=v=>Math.max(0,v)/scala*100;
      const over=tt>lim+0.5?`<b class="over" style="left:${lim/scala*100}%;width:${100-lim/scala*100}%"></b>`:'';
      const voce=(b,x,tot,su,stato,tip)=>`<span class="tg-v" style="--b:${b.colore}" data-bolla-mov="${b.id}" title="${esc(tip)}"><i class="im-m-q"></i><span class="tg-vn">${b.id==='fisse'?'Fisse':'Variabili'} <b>${eu(b.id==='fisse'?x.pag:tot)}</b><em>/${eu(su)}</em></span>${stato}</span>`;
      cMid=card({cls:'tg-st',col:'#9ec3e6',tinta:'#e3eef8',label:`Stipendio del ${mesiP.length===1?'mese':'periodo'}`,dx:`<span class="tg-avv">${(avvMedia(bF,tF)+avvMedia(bV,tV)).replace(/ sopra la media/g,'').replace(/↑ € ([\d.]+),\d\d/g,'↑ $1')}</span>`,sel:UI.cat==='b:fisse'||UI.cat==='b:variabili',
        tip:'Stipendio = netto del trimestre precedente ÷ 3 (solo Unicredit). Prima le spese fisse, il resto è quello che puoi spendere per le variabili.',
        num:`${euro(tt)}<span class="tg-di">di ${euro(lim)}</span>`,
        bar:`<div class="tg-bar lim"><i class="p" style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i class="p" style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i>${over}</div>`,
        fl:voce(bF,F,tF,tF,F.prv>0.5?pill('att','da pagare '+eu(F.prv)):pill('ok','tutte pagate'),`Spese fisse da Unicredit: pagate ${eu(F.pag)}, da pagare ${eu(F.prv)}. Clicca per vederle.`),
        fr:(()=>{const TVm=tettoVar(a,mesiP), cp=CPv(tV);return TVm!=null?voce(bV,V,VTt,TVm,VTt<=TVm+0.5?pill(tettoCl(VTt,TVm)==='att'?'att':'ok','tetto: restano '+eu(TVm-VTt)):pill('no','sopra il tetto di '+eu(VTt-TVm)),`Variabili da Unicredit: ${eu(VTt)} sul tetto di ${eu(TVm)} che ti sei dato${cp>0.5?` (più ${eu(cp)} di spese di coppia, DA DIVIDERE, che stanno fuori dal tetto)`:''}. Clicca per vederle.`)
          :voce(bV,V,tV,puoi,d>=-0.5?pill('ok','restano '+eu(Math.max(0,d))):pill('no','sfori '+eu(-d)),`Variabili da Unicredit: ${eu(tV)} su ${eu(puoi)} che puoi spendere (stipendio − fisse). Clicca per vederle.`)})()});
    } else { // manca lo stipendio: fisse e variabili confrontate con la media
      cMid=SP.slice(0,2).map(b=>{const x=B[b.id],tt=x.pag+x.prv,ob=obiettivo(a,m,b.id),sc=Math.max(tt,ob?ob.v:0,1)*1.08;
        return card({cls:'tg-g',col:b.colore,tinta:`color-mix(in srgb,${b.colore} 35%,#fff)`,label:esc(b.nome),bolla:b.id,sel:UI.cat==='b:'+b.id,tip:esc(b.spiega),
          num:euro(tt),bar:`<div class="tg-bar"><i class="p" style="--b:${b.colore};width:${Math.max(0,x.pag)/sc*100}%"></i><i class="v" style="--b:${b.colore};width:${Math.max(0,x.prv)/sc*100}%"></i>${ob?`<em style="left:${ob.v/sc*100}%"></em>`:''}</div>`,
          fl:ob?`<span>${ob.tipo==='tetto'?'tetto':'media'} ${eu(ob.v)}</span>`:'<span></span>',fr:ob?(tc=>tc<=ob.v?pill('ok','▼ '+eu(ob.v-tc)):pill('no','▲ '+eu(tc-ob.v)))(ob.tipo==='tetto'?VTt:tt):''})}).join(''); // sul tetto: senza le spese di coppia
    }
    const x=B.fiscali, tA=x.pag+x.prv, fu=speseUni(a,mesiP,'fiscali'), uF=fu.pag+fu.prv, limA=D.rev+uF, scA=Math.max(limA,tA,1), dA=limA-tA, soloUni=uF>0.5&&D.rev<0.5;
    const cF=card({cls:'tg-att',col:bA.colore,tinta:'#e9e2d4',label:'Spese per attività',bolla:'fiscali',sel:UI.cat==='b:fiscali',
      tip:`Disponibile sul Revolut: saldo a inizio periodo ${euro(D.revIni)} + accantonamenti del periodo ${euro(D.revVers)}`+(uF>0.5?`. Le spese pagate da Unicredit (${euro(uF)}) sono già tolte dal netto del trimestre.`:''),
      num:euro(tA),bar:`<div class="tg-bar lim"><i class="p" style="--b:${bA.colore};width:${Math.max(0,x.pag)/scA*100}%"></i><i class="v" style="--b:${bA.colore};width:${Math.max(0,x.prv)/scA*100}%"></i>${tA>limA+0.5?`<b class="over" style="left:${limA/scA*100}%;width:${100-limA/scA*100}%"></b>`:''}</div>`,
      fl:soloUni?'<span>da Unicredit</span>':`<span>Revolut ${eu(D.rev)}</span>`,fr:soloUni?pill('ok','già tolte dal netto'):dA>=-0.5?pill('ok','restano '+eu(Math.max(0,dA))):pill('no','sfori '+eu(-dA))});
    const DC=datiCoi(a), mF=Math.max(...mesiP), mI=Math.min(...mesiP), cv=DC.mesi.filter(x=>x&&mesiP.includes(x.m)), cAcc=cv.reduce((s,x)=>s+x.acc,0), cAdd=cv.reduce((s,x)=>s+x.add,0), cR=cAcc-cAdd, sF=DC.mesi[mF].saldo, sI=mI>1?DC.mesi[mI-1].saldo:DC.ini, cPrv=cv.some(x=>x.prv);
    const scC=Math.max(cAcc,cAdd,1);
    const cCoi=card({cls:'tg-coi',col:'var(--coi-forte)',tinta:'var(--coi-chiaro)',label:'Cointestato',attr:'data-coi-mov="1"',sel:UI.conto===idCoi(),
      tip:`Conto cointestato, fuori dai totali di questa pagina. Saldo a fine ${mesiP.length===1?MESI[mF-1]:'periodo'} ${euro(sF)} (all'inizio ${euro(sI)}); versati ${euro(cAcc)}, usciti ${euro(cAdd)}${cPrv?', compresi i previsti':''}. Tua metà ${euro(sF*DC.q)}. Clicca per vedere i suoi movimenti nella lista.`,
      num:euro(sF),
      bar:`<div class="tg-bar"><i class="p" style="--b:var(--coi);width:${cAdd/scC*100}%"></i>${cR>0?`<i class="v" style="--b:var(--coi);width:${cR/scC*100}%"></i>`:''}</div>`,
      fl:`<span><span class="coi-lungo">tua </span>metà <b>${eu(sF*DC.q)}</b></span>`,fr:Math.abs(cR)<0.5?pill('neutro','pari'):cR>0?pill('ok','+ '+eu(cR)+'<span class="coi-lungo"> da parte</span>'):pill('no','− '+eu(-cR))});
    const nGr=D.completo?2:3, perT=mesiP.length===1?'mese':'periodo';
    const cGr=`<div class="tg-grp" style="grid-column:span ${nGr}" title="Tutte le spese del ${perT}: fisse, variabili e per attività, da qualsiasi conto"><div class="tg-gh"><span class="tg-l">Spese del ${perT}</span><span class="tg-gv">pagate <b>${euro(spPag)}</b></span><span class="tg-gp">${spPrv>0.5?`previste in tutto <b>${euro(spese)}</b>`:'tutte pagate'}</span></div>${cMid}${cF}</div>`;
    // Paolo 27/11: barra in alto più compatta e con i saldi dei conti (Unicredit soprattutto)
    if(window.STILE_TESTA!=='griglia'){
      const oggi=oggiISO(), aO=annoDi(oggi), mO=meseDi(oggi);
      let R, quando;
      if(a<aO||(a===aO&&mF<mO)){R=saldiMensili(a,true)[mF];quando=`a fine ${MESI3[mF-1]}`}
      else if(a===aO&&mI<=mO){R=infoOggi().reali[mO];quando='oggi'}
      else {R=saldiMensili(a,false)[mF];quando=`previsti a fine ${MESI3[mF-1]}`}
      const cUni=S.conti.find(c=>c.tipo==='conto'), cRev=S.conti.find(c=>c.tipo==='salvadanaio'), cDep=S.conti.find(c=>c.tipo==='deposito'), cCo=S.conti.find(c=>c.tipo==='cointestato');
      const carta=cUni&&S.conti.find(c=>c.tipo==='carta'&&c.addebito===cUni.id);
      const v=c=>c&&R?(+R[c.id]||0):0, uni=v(cUni), car=carta?v(carta):0, coiV=v(cCo), q=cCo?(cCo.quota??0.5):0.5;
      const eN=x=>(x<-0.005?'− ':'')+'€ '+numIt(Math.abs(x)), eK=x=>(x<-0.5?'− ':'')+numIt(Math.abs(Math.round(x))).replace(/,00$/,'');
      const neg=x=>x<-0.5?' neg':'';
      const conti=[
        cUni&&{id:cUni.id,cls:'uni',col:cUni.colore||'#b8d8c4',label:'Unicredit',num:eN(uni),sub:carta?`dopo le carte <b>${eK(uni-car)}</b>`:'',neg:uni,
          tip:`Saldo del conto Unicredit ${quando}: ${euro(uni)} (movimenti segnati come fatti). Le carte del mese (${euro(car)}) escono dal conto il mese dopo: tolte quelle restano ${euro(uni-car)}. Clicca per vedere i movimenti del conto.`},
        cRev&&{id:cRev.id,cls:'rev',col:cRev.colore||'#e6d6bd',label:'Revolut',num:eN(v(cRev)),sub:'accantonati',neg:v(cRev),tip:`Revolut accantonamenti ${quando}: ${euro(v(cRev))}. Clicca per vedere i suoi movimenti.`},
        cDep&&{id:cDep.id,cls:'dep',col:cDep.colore||'#d2bc9c',label:'Deposito',num:eN(v(cDep)),sub:'Revolut',neg:v(cDep),tip:`Revolut deposito ${quando}: ${euro(v(cDep))}. Clicca per vedere i suoi movimenti.`},
        cCo&&{id:cCo.id,cls:'coi',col:'var(--coi-forte)',label:'Cointestato',num:eN(coiV),sub:`tua metà <b>${eK(coiV*q)}</b>`,neg:coiV,coi:1,tip:`Conto cointestato ${quando}: ${euro(coiV)}, tua metà ${euro(coiV*q)}. Fuori dai totali. Clicca per vedere le sue voci nella lista.`}].filter(Boolean);
      // Variante A: una sola fila di riquadri bassi (titolo + cifra), barra sottile sul bordo in basso
      const st=(pag,prv,col)=>{const s=Math.max(pag+prv,0.01);return `<div class="tgx-bar"><i style="--b:${col};width:${Math.max(0,pag)/s*100}%"></i><i class="v" style="--b:${col};width:${Math.max(0,prv)/s*100}%"></i></div>`};
      const tile=o=>`<div class="tgx-c ${o.cls||''}${o.sel?' sel':''}" style="--b:${o.col};flex:${o.fx||1}" ${o.attr||''} title="${esc(o.tip||'')}"><div class="tgx-h"><span class="tgx-l">${o.label}</span>${o.pill||''}</div><div class="tgx-n"><b class="${o.ncls||''}">${o.num}</b></div><div class="tgx-s">${o.sub||''}</div>${o.bar||`<div class="tgx-bar"><i style="--b:${o.col};width:100%"></i></div>`}</div>`;
      const pillS=(cls,t)=>`<span class="im-st ${cls}">${t}</span>`;
      const tc=[
        tile({...conti[0],fx:1.25,attr:`data-carte-mov="${conti[0].id}"`,sel:UI.conto===conti[0].id,ncls:neg(uni)}),
        carta&&tile({cls:'car',col:'#8fc4a6',fx:1.05,label:`Carte ${mesiP.length===1?MESI3[mF-1]:''}`,num:eN(cC.pag),sub:mesiP.length===1?`esce a ${MESI3[mF%12]}`:'',attr:`data-carte-mov="${carta.id}"`,sel:UI.conto===carta.id,
          pill:cC.prv>0.5?pillS('att','+ '+eK(cC.prv)):'',bar:st(cC.pag,cC.prv,'#8fc4a6'),tip:`Spese con le carte Unicredit: registrate ${euro(cC.pag)}${cC.prv>0.5?`, previste ${euro(cC.prv)}`:''}. Escono dal conto il mese dopo. Clicca per vederle.`}),
        ...conti.slice(1).map(o=>tile({...o,fx:o.coi?1.15:1,attr:o.coi?'data-coi-mov="1"':`data-carte-mov="${o.id}"`,sel:UI.conto===o.id,ncls:neg(o.neg),pill:o.coi&&Math.abs(cR)>=0.5?pillS(cR>0?'ok':'no',(cR>0?'+ ':'− ')+eK(Math.abs(cR))):''}))].filter(Boolean).join('');
      const xE=B.entrate, xF=B.fiscali, tA2=xF.pag+xF.prv, fu2=speseUni(a,mesiP,'fiscali'), uF2=fu2.pag+fu2.prv, limA2=D.rev+uF2, dA2=limA2-tA2;
      const tm=[
        tile({cls:'ent',col:'var(--salvia)',label:'Entrate',num:eN(xE.pag),sub:xE.prv>0.5?`in tutto <b>${eK(entr)}</b>`:'tutte incassate',pill:xE.prv>0.5?pillS('att','+ '+eK(xE.prv)):'',bar:st(xE.pag,xE.prv,'var(--salvia)'),attr:'data-bolla-mov="entrate"',sel:UI.cat==='b:entrate',tip:`Entrate incassate ${euro(xE.pag)}; con quelle previste ${euro(entr)}. Clicca per vederle.`}),
        tile({cls:'acc',col:'#bab8ac',label:'Accantonare',num:eN(B.accPag),pill:`<span class="im-perc tg-perc">${perc}%</span>`,sub:B.accPrv>0.5?`+ ${eK(B.accPrv)} previsti`:'sulle entrate',bar:st(B.accPag,B.accPrv,'#bab8ac'),tip:`Il ${perc}% delle entrate incassate: ${euro(B.accPag)}; con le previste ${euro(acc)}. Da spostare sul Revolut.`}),
        D.completo?(()=>{const F=FU,V=VU,bF=SP[0],bV=SP[1],tF=F.pag+F.prv,tV=V.pag+V.prv,tt=tF+tV,lim=D.bud,sc=Math.max(lim,tt,1),d=lim-tt,w=x=>Math.max(0,x)/sc*100;
          return tile({cls:'stp',col:'#9ec3e6',fx:1.9,label:`Stipendio del ${perT}`,num:`${eN(tt)}<span class="tgx-di">di ${eK(lim)}</span>`,sub:`<span data-bolla-mov="fisse">fisse <b>${eK(tF)}</b></span> · <span data-bolla-mov="variabili">variabili <b>${eK(tV)}</b></span>`,
            pill:d>=-0.5?pillS('ok','restano '+eK(d)):pillS('no','sfori '+eK(-d)),sel:UI.cat==='b:fisse'||UI.cat==='b:variabili',
            bar:`<div class="tgx-bar"><i style="--b:${bF.colore};width:${w(F.pag)}%"></i><i class="v" style="--b:${bF.colore};width:${w(F.prv)}%"></i><i style="--b:${bV.colore};width:${w(V.pag)}%"></i><i class="v" style="--b:${bV.colore};width:${w(V.prv)}%"></i></div>`,
            tip:`Stipendio = netto del trimestre precedente ÷ 3: ${euro(lim)}. Spese fisse ${euro(tF)} (da pagare ${euro(F.prv)}) e variabili ${euro(tV)} da Unicredit, pagate e previste.`})})()
          :SP.slice(0,2).map(b=>{const x=B[b.id];return tile({col:b.colore,label:esc(b.nome),num:eN(x.pag+x.prv),bar:st(x.pag,x.prv,b.colore),attr:`data-bolla-mov="${b.id}"`,sel:UI.cat==='b:'+b.id,tip:esc(b.spiega)})}).join(''),
        tile({cls:'att',col:bA.colore,fx:1.15,label:'Per attività',num:eN(tA2),sub:uF2>0.5&&D.rev<0.5?'da Unicredit':`dal Revolut`,pill:uF2>0.5&&D.rev<0.5?pillS('ok','tolte dal netto'):dA2>=-0.5?pillS('ok','restano '+eK(dA2)):pillS('no','sfori '+eK(-dA2)),bar:st(xF.pag,xF.prv,bA.colore),attr:'data-bolla-mov="fiscali"',sel:UI.cat==='b:fiscali',
          tip:`Spese per attività ${euro(tA2)}. Disponibile sul Revolut: ${euro(D.rev)}. Clicca per vederle.`})].join('');
      return `<div class="info-mese tgx"><div class="tgx-g gc"><div class="tgx-gh"><span>Conti</span><em>${quando}</em></div><div class="tgx-r">${tc}</div></div>
        <div class="tgx-g gm"><div class="tgx-gh"><span>${mesiP.length===1?MESI[mF-1]:'Periodo'}</span><em>spese pagate <b>${eK(spPag)}</b>${spPrv>0.5?` · in tutto <b>${eK(spese)}</b>`:''}</em></div><div class="tgx-r">${tm}</div></div></div>`;
    }
    return `<div class="info-mese tgm ${D.completo?'':'senza-stip'}">${cE}${cA}${cS}${cGr}${cCoi}</div>`;
  }
  if(stile==='A') return `<div class="info-mese st-a">${hero}<div class="im-gruppo"><div class="im-gr-testa"><small>Totale spese</small><b>${euro(spese)}</b><span><em><span class="lungo">registrate</span><span class="corto">reg.</span></em> ${euro(spPag)} · <em><span class="lungo">previste</span><span class="corto">prev.</span></em> ${euro(spPrv)}</span><span class="im-gr-nota">= fisse + variabili + attività</span></div><div class="im-gr-corpo ${D.completo&&(barre==='unita'||barre==='misto')?'unito':''}">${corpo}</div></div></div>`;
  return `<div class="info-mese st-b">${hero}${SP.map(gauge).join('')}</div>`;
}
/* ---- Conti in stile infografica: cifra di oggi + andamento dell'anno ---- */
function spark(vals,mc,tipo){
  const W=160,H=30,v=vals.slice(1), mn=Math.min(0,...v), mx=Math.max(0,...v), rg=(mx-mn)||1;
  const Y=x=>2+(H-4)*(1-(x-mn)/rg), X=i=>i*W/11, z=Y(0);
  let s='';
  if(tipo==='carta'){
    const bw=W/12-3;
    v.forEach((x,i)=>{const xx=i*W/12+1.5, y=Y(x), h=Math.max(1,z-y);
      s+=`<rect x="${xx}" y="${z-h}" width="${bw}" height="${h}" rx="1" class="${i+1<mc?'b-pass':i+1===mc?'b-ora':'b-fut'}"/>`});
  }else{
    const past=v.slice(0,mc), pts=v.map((x,i)=>`${X(i)},${Y(x)}`);
    if(mn<0) s+=`<line x1="0" x2="${W}" y1="${z}" y2="${z}" class="l-zero"/>`;
    s+=`<path d="M0,${z} L${past.map((x,i)=>`${X(i)},${Y(x)}`).join(' L')} L${X(mc-1)},${z} Z" class="a-pass"/>`;
    s+=`<polyline points="${pts.slice(0,mc).join(' ')}" class="l-pass"/>`;
    if(mc<12) s+=`<polyline points="${pts.slice(mc-1).join(' ')}" class="l-fut"/>`;
    s+=`<line x1="${X(mc-1)}" x2="${X(mc-1)}" y1="0" y2="${H}" class="l-ora"/>`;
    v.forEach((x,i)=>{if(x<-0.005)s+=`<line x1="${X(i)}" x2="${X(i)}" y1="${z}" y2="${Y(x)}" class="l-neg"/>`});
  }
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}
function contiCompatti(selez){
  const {mc,reali,prev}=infoOggi(), R=reali[mc], P=prev[12];
  return contiVisibili().map(c=>{
    let tit=c.nome, cifra=R[c.id], riga='', allarme='';
    if(c.tipo==='carta'){tit+=` · ${MESI3[mc-1]}`;riga=`esce dal conto a ${MESI[mc%12]}`}
    else if(c.tipo==='cointestato'){const q=c.quota??1;tit=(c.id==='COINTESTATO'?'Cointestato':c.nome)+' · tua quota';cifra=R[c.id]*q;riga=`saldo conto ${euro(R[c.id])}`}
    else{
      if(c.id==='REVOLUT')tit='Revolut · accantonati';
      const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
      if(carta){tit=(c.id==='CONTO'?'Unicredit':c.nome)+' · disponibile';cifra=R[c.id]-R[carta.id];riga=`sul conto ${euro(R[c.id])}<br>carte da addebitare ${euro(R[carta.id])}`}
      else riga=`previsto al 31/12: ${euroH(P[c.id])}`;
      const neg=prev.slice(1).find(r=>r[c.id]<-0.005);
      if(neg) allarme=`<div class="cc-allarme" title="A ${MESI[neg.mese-1]} andrebbe a ${euro(neg[c.id])}${c.tipo==='salvadanaio'?': hai accantonato meno di quanto devi pagare':''}">⚠ a ${MESI[neg.mese-1]} va a ${euro(neg[c.id])}</div>`;
      if(c.tipo==='deposito'&&!(S.impostazioni.saldiIniziali[S.anno]||{})[c.id]&&!S.movimenti.some(m=>annoDi(m.data)===S.anno&&(m.conto===c.id||m.verso===c.id))) riga='saldo iniziale da inserire';
    }
    return `<div class="cc ${selez&&selez===c.id?'sel':''}" style="--tape:${c.colore}" data-conto="${c.id}" title="${c.tipo==='cointestato'?'Movimenti nella pagina Conto cointestato':'Clicca per vedere i movimenti di questo conto'}">
      <div class="cc-nome">${ico(c.tipo)}${esc(tit)}</div><div class="cc-cifra">${euroH(cifra)}</div><div class="cc-riga">${riga}</div>${allarme}</div>`;
  }).join('');
}