/* ====== Calcoli fattura (come nel foglio RIASSUNTO FATTURE) ====== */
function calcFattura(f){
  const A=S.impostazioni.aliquote, perc=S.impostazioni.accantonamento[annoDi(f.data)]??0.25;
  const p=+f.prest||0;
  const bollo=p>S.impostazioni.bolloSoglia?S.impostazioni.bollo:0;
  const conBollo=p+bollo, integr=conBollo*A.integrativo, lordo=r2(conBollo+integr);
  const reddito=conBollo*A.reddito, sogg=reddito*A.soggettivo, base=reddito-sogg, stato=base*A.imposta;
  const accant=lordo*perc;
  return {bollo,conBollo,integr,lordo,reddito,sogg,base,stato,perc,accant,netto:lordo-accant};
}

/* Collega fatture e incassi già presenti nei movimenti; le fatture senza incasso diventano entrate previste */
function collegaFatture(anno){
  const usati=new Set(S.movimenti.filter(m=>m.fat).map(m=>m.id));
  for(const f of S.fatture.filter(f=>annoDi(f.data)===anno)){
    if(S.movimenti.some(m=>m.fat===f.id&&m.fatParte!=='rimborso')) continue;
    const L=calcFattura(f).lordo, cat=catTipo(f.tipo), fd=new Date(f.data);
    let best=null;
    for(const m of S.movimenti){
      if(usati.has(m.id)||m.fat||m.rimb||m.cat!==cat||Math.abs(-m.eur-L)>0.015) continue;
      const gg=Math.abs((new Date(m.data)-fd)/864e5);
      if(gg<=60&&(!best||gg<best.gg)) best={m,gg};
    }
    if(best){best.m.fat=f.id;usati.add(best.m.id);}
    else S.movimenti.push({id:nuovoId(),data:f.data,det:(nomeTipo(f.tipo).toUpperCase()+' '+(f.rif||'')).trim(),ok:false,eur:-L,cat,conto:'CONTO',nota:'',rip:false,fat:f.id});
  }
}

function daFoglio(){
  S=strutturaBase();
  if(!FOGLIO)return; // versione online: i dati arrivano dal backup o da Firestore
  for(const m of FOGLIO.mov) S.movimenti.push({id:nuovoId(),data:m.data,det:m.det,ok:m.ok,eur:m.eur,cat:catId(m.cat),conto:m.conto,nota:m.nota,rip:false});
  // accantonamenti spostati su Revolut (riga "SOLDI DA ACCANTONARE" di CONTABILITA ANNO)
  /* accantonamenti del foglio: solo nella versione locale */
    S.movimenti.push({id:nuovoId(),data:d,det:t,ok:true,eur:v,cat:'',conto:'CONTO',verso:'REVOLUT',giro:true,nota:'',rip:false});
  for(const f of FOGLIO.fat) S.fatture.push({id:nuovoId(),n:f.n,data:f.data,tipo:f.tipo,rif:f.rif,prest:f.prest,rip:false});
  for(const c of FOGLIO.coi) S.cointestato.push({id:nuovoId(),data:c.data,cat:c.cat,ogg:c.ogg,add:c.add,acc:c.acc});
  collegaFatture(2026);
}

/* ====== Stato, salvataggio, annulla ====== */
let S=null, storia=[], ultimoSalvataggio=null, salvataggioOk=true;
let UI={pagina:'home',mese:'',cat:'',conto:'',stato:'',nota:'',q:''};
function carica(){
  const raw=lsGet(CHIAVE);
  if(raw){try{S=JSON.parse(raw)}catch(e){S=null}}
  if(!S) daFoglio();
  migra();
  try{Object.assign(UI,JSON.parse(lsGet(CHIAVE_UI)||'{}'))}catch(e){}
  UI.pagina='home'; // all'apertura si parte sempre dalla Home (Paolo 12/11)
  if(UI.cat==='b:rate')UI.cat='b:variabili';
}
function salva(){
  let nr=0;try{nr=allineaRipetute()}catch(e){console.warn('ripetute',e)} // Paolo 30/12: le voci ↻ arrivano subito nell'anno dopo
  if(nr)setTimeout(()=>toast(nr===1?'Ricopiata come prevista nell\'anno dopo (si ripete ogni anno)':`Ricopiate ${nr} voci come previste nell'anno dopo (si ripetono ogni anno)`,true),0);
  salvataggioOk=lsSet(CHIAVE,JSON.stringify(S));
  ultimoSalvataggio=new Date();
  renderSalvato();
  if(window.dopoSalva)window.dopoSalva();
}
function salvaUI(){lsSet(CHIAVE_UI,JSON.stringify(UI))}
function istantanea(){storia.push(JSON.stringify(S));if(storia.length>60)storia.shift()}
function modifica(fn,{ridisegna=true}={}){istantanea();fn();salva();if(ridisegna)render();}
function annulla(){
  if(!storia.length){toast('Niente da annullare');return}
  S=JSON.parse(storia.pop());salva();render();toast('Ultima modifica annullata');
}

/* ====== Saldi dei conti ====== */
// Regole: € positivo = uscita, negativo = entrata.
// Le spese con CARTE di un mese si addebitano sul conto di appoggio il mese successivo.
// I giroconti (es. accantonamento) escono da un conto ed entrano in un altro.
// Scenario del tasto in alto: con "incassato" le fatture non ancora incassate non entrano nelle previsioni dei saldi
function movScen(){return pvBase()==='prev'?S.movimenti:S.movimenti.filter(m=>!(m.fat&&!m.ok&&m.eur<0))}
function conScen(fn){const s=S.movimenti;S.movimenti=movScen();try{return fn()}finally{S.movimenti=s}}
/* Saldi al 1° gennaio (Paolo 1/1/2027: il nuovo anno parte in continuità con il precedente).
   Un saldo scritto in Impostazioni vale sempre; se manca e c'è l'anno prima, si prende il saldo al 31/12 dell'anno prima
   (calcolato ogni volta, così segue le correzioni al dicembre precedente finché non lo confermi o lo correggi). */
let _siCache=null;
function saldiIniAuto(anno){ // conti il cui saldo iniziale non è scritto e viene dal 31/12 dell'anno prima
  const st=S.impostazioni.saldiIniziali[anno]||{};
  if(!anniDisponibili().some(y=>y<anno))return [];
  return S.conti.map(c=>c.id).filter(id=>st[id]==null||st[id]==='');
}
function saldiIni(anno){
  const st=S.impostazioni.saldiIniziali[anno]||{}, auto=saldiIniAuto(anno);
  if(!auto.length)return st;
  if(!_siCache){_siCache=new Map();queueMicrotask(()=>{_siCache=null})} // vale per un disegno solo
  const k=anno+'|'+pvBase();if(_siCache.has(k))return _siCache.get(k);
  _siCache.set(k,st); // protezione da giri a vuoto
  const P=saldiMensili(anno-1,false)[12]||{}, o={...st};
  for(const id of auto)o[id]=r2(P[id]||0);
  _siCache.set(k,o);return o;
}
/* Paolo 1/1/2027: nei mesi da oggi in poi le regole dell'anno valgono anche per il previsto, come quando i movimenti c'erano già:
   - l'accantonamento di ogni trimestre (dovuto − già spostato − coperto) va sul Revolut il mese dopo la fine del trimestre
     (I→aprile, II→luglio, III→ottobre, IV→gennaio dell'anno dopo);
   - nei mesi senza voci nel cointestato (e con il tuo versamento mutuo+risparmi previsto): le voci dello stesso mese dell'anno prima,
     più la differenza del tuo versamento rispetto all'anno prima (voci previste con virt:true, anche nella pagina Cointestato).
   Non sono movimenti salvati: spariscono da soli quando segni il giroconto o le voci del cointestato. */
let _apCache=null;
function previstiAuto(anno){
  if(!_apCache){_apCache=new Map();queueMicrotask(()=>{_apCache=null})}
  const k=anno+'|'+pvBase();if(_apCache.has(k))return _apCache.get(k);
  const out={giri:[],coi:Array(13).fill(null)};_apCache.set(k,out);
  const o=new Date(), yO=o.getFullYear(), mO=o.getMonth()+1;
  const vale=m=>anno>yO||(anno===yO&&m>=mO);
  if(anno<yO)return out;
  const revC=S.conti.find(c=>c.tipo==='salvadanaio'), uniC=S.conti.find(c=>c.tipo==='conto');
  if(revC&&uniC){
    const giro=(aq,q,m)=>{if(!vale(m))return;
      const d=conScen(()=>datiTrim(aq,q));if(!d||d.a!==aq||d.q!==q)return;
      const dov=r2(d.accant-d.spostato-d.coperto);if(dov<0.5)return;
      out.giri.push({id:'prev-acc-'+aq+'-'+q,data:anno+'-'+String(m).padStart(2,'0')+'-01',det:'ACCANTONAMENTO '+ROM4[q-1]+' TRIM '+aq,
        eur:dov,giro:true,conto:uniC.id,verso:revC.id,ok:false,virt:true,per:{a:aq,mesi:[q*3-2,q*3-1,q*3]}})};
    giro(anno-1,4,1);giro(anno,1,4);giro(anno,2,7);giro(anno,3,10);
  }
  const coiC=S.conti.find(c=>c.tipo==='cointestato');
  if(coiC){const q=coiC.quota||1;
    for(let m=1;m<=12;m++){if(!vale(m))continue;
      if((S.cointestato||[]).some(c=>c.data&&annoDi(c.data)===anno&&meseDi(c.data)===m))continue;
      const vers=S.movimenti.filter(x=>!x.giro&&x.cat==='rata mutuo'&&annoDi(x.data)===anno&&meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0);
      if(vers<0.005)continue; // senza il tuo versamento previsto nel mese non si stima nulla
      const vers0=S.movimenti.filter(x=>!x.giro&&x.cat==='rata mutuo'&&annoDi(x.data)===anno-1&&meseDi(x.data)===m).reduce((s,x)=>s+x.eur,0);
      const mm=String(m).padStart(2,'0'), L=[];
      for(const c of (S.cointestato||[]))if(c.data&&annoDi(c.data)===anno-1&&meseDi(c.data)===m&&(+c.acc||+c.add))
        L.push({id:'prev-coi-'+c.id,data:ripSposta(c.data,anno),cat:c.cat,ogg:c.ogg,acc:+c.acc||0,add:+c.add||0,ok:false,virt:true});
      // versamenti come lo stesso mese dell'anno prima (le due metà); se il tuo cambia, la differenza va tutta nella tua metà (Paolo 24/11)
      const dv=L.some(c=>c.acc)?(vers-vers0)/q:vers/q;
      if(Math.abs(dv)>=0.5)L.push({id:'prev-coi-v'+anno+mm,data:anno+'-'+mm+'-01',cat:'BONIFICO PAOLO',ogg:L.some(c=>c.acc)?'differenza del tuo versamento':'il tuo versamento, per le due metà',acc:r2(dv),add:0,ok:false,virt:true});
      const voci={};let acc=0,add=0;
      for(const c of L){acc+=c.acc;add+=c.add;if(c.add){const kk=(c.cat||c.ogg||'ALTRO').trim().toUpperCase();voci[kk]=(voci[kk]||0)+c.add}}
      out.coi[m]={acc:r2(acc),add:r2(add),voci,L};
    }
  }
  return out;
}
function saldiMensili(anno,soloPagati){
  const si=saldiIni(anno);
  const ids=S.conti.map(c=>c.id);
  const mov=(soloPagati?S.movimenti:movScen()).filter(m=>annoDi(m.data)===anno&&(!soloPagati||m.ok));
  const AP=soloPagati?null:previstiAuto(anno);if(AP)mov.push(...AP.giri);
  const perMese=Array.from({length:13},()=>({}));
  const carte=S.conti.filter(c=>c.tipo==='carta'), coiC=S.conti.find(c=>c.tipo==='cointestato');
  const carteMese={};carte.forEach(c=>carteMese[c.id]=Array(13).fill(0));
  const entrate=Array(13).fill(0), uscite=Array(13).fill(0);
  for(const m of mov){
    const k=meseDi(m.data), P=perMese[k];
    if(m.giro){P[m.conto]=(P[m.conto]||0)-m.eur;P[m.verso]=(P[m.verso]||0)+m.eur;continue}
    if(m.eur<0) entrate[k]-=m.eur; else uscite[k]+=m.eur;
    const c=S.conti.find(x=>x.id===m.conto);
    if(c&&c.tipo==='carta'){carteMese[c.id][k]+=m.eur;continue}
    P[m.conto]=(P[m.conto]||0)-m.eur;
  }
  const coi=Array(13).fill(0);
  for(const c of S.cointestato) if(annoDi(c.data)===anno) coi[meseDi(c.data)]+=(+c.acc||0)-(+c.add||0);
  if(AP)AP.coi.forEach((x,k)=>{if(x)coi[k]+=x.acc-x.add});
  const saldo={};ids.forEach(id=>saldo[id]=+si[id]||0);
  const isCarta=new Set(carte.map(c=>c.id));
  const out=[null];
  for(let k=1;k<=12;k++){
    let addebito=0, speseCarte=0;
    for(const id of ids){
      if((coiC&&id===coiC.id)||isCarta.has(id)) continue;
      saldo[id]+=(perMese[k][id]||0);
    }
    for(const c of carte){
      const a=k===1?(+si[c.id]||0):carteMese[c.id][k-1];
      const app=S.conti.some(x=>x.id===c.addebito)?c.addebito:(S.conti.find(x=>x.tipo==='conto')||{}).id;
      if(app) saldo[app]-=a;
      addebito+=a; speseCarte+=carteMese[c.id][k];
    }
    if(coiC) saldo[coiC.id]+=coi[k];
    const riga={mese:k,carte:speseCarte,addebito,entrate:entrate[k],uscite:uscite[k]};
    ids.forEach(id=>{if(!isCarta.has(id)) riga[id]=r2(saldo[id])});
    carte.forEach(c=>riga[c.id]=r2(carteMese[c.id][k]));
    out.push(riga);
  }
  return out;
}
function patrimonio(r){ // soldi miei a fine mese
  let t=0;
  for(const c of contiVisibili()){
    if(c.tipo==='carta') t-=r[c.id]||0;
    else if(c.tipo==='cointestato') t+=(r[c.id]||0)*(c.quota??1);
    else t+=r[c.id]||0;
  }
  return r2(t);
}
