'use strict';
/* ====== Dati del foglio (importati da "CALCOLO SPESE ANNO 2026") ====== */
const FOGLIO = /*SEED*/null;

const CHIAVE='contabilita_v1', CHIAVE_UI='contabilita_ui';
const MESI=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const MESI3=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const NOTE_BASE=[{nome:'OBBLIGATORIO',colore:'#e2dccd',evidenzia:false},{nome:'IPOTESI',colore:'#b8d8c4',evidenzia:false},{nome:'DA DIVIDERE',colore:'#f9d9e1',evidenzia:true}];
const noteNomi=()=>S.note.map(n=>n.nome);
const PAGINE=[
  ['home','Home'],['movimenti','Movimenti'],['fatture','Fatture'],['radames','Radames'],
  ['anno','Anno (totali)'],['trimestre','Trimestri'],['calendario','Calendario'],['previsione','Previsione anno prossimo'],['fatturare','Fatturare e risparmiare'],
  ['fiscale','Riepilogo fiscale'],['annuario','Annuario contributi'],['cointestato','Conto cointestato'],['conti','Conti e risparmi'],['obiettivi','Obiettivi di risparmio'],
  ['impostazioni','Impostazioni e backup']];
const SIDE_STACCO=new Set(['anno','fiscale','cointestato','impostazioni']); // una linea sopra queste voci
const PRONTE=new Set(['trimestre','obiettivi','fatturare','home','movimenti','impostazioni','fatture','radames','anno','cointestato','fiscale','annuario','previsione','conti','calendario']);

/* ====== Utilità ====== */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const r2=x=>Math.round((x+Number.EPSILON)*100)/100;
function numIt(x){ // 1234.5 -> "1.234,50"
  const neg=x<0; x=Math.abs(r2(x));
  let [i,d]=x.toFixed(2).split('.');
  i=i.replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  return (neg?'−':'')+i+','+d;
}
const euro=x=>'€\u00a0'+numIt(x);
function euroH(x,cls){return `<span class="${x<0?'neg':''} ${cls||''}">${euro(x)}</span>`}
function parseNum(s){
  s=String(s??'').trim().replace(/€|\s/g,'').replace('−','-');
  if(!s) return NaN;
  if(s.includes(',')) s=s.replace(/\./g,'').replace(',','.');
  else if((s.match(/\./g)||[]).length>1 || /\.\d{3}$/.test(s)) s=s.replace(/\./g,'');
  return Number(s);
}
// 23/11: nell'importo si può scrivere una somma (es. 3,50+4,99-1,20): Invio la sostituisce col risultato
const haSomma=s=>/\d\s*[+\-−]\s*\d/.test(String(s??''));
function parseSomma(s){
  s=String(s??'').replace(/€|\s/g,'').replace(/−/g,'-');
  if(!haSomma(s))return parseNum(s);
  const pz=s.match(/[+-]?[^+-]+/g);if(!pz||pz.join('')!==s)return NaN;
  let t=0;for(const x of pz){const v=parseNum(x);if(isNaN(v))return NaN;t+=v}
  return Math.round(t*100)/100;
}
const dataIt=iso=>iso?iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4):'';
const oggiISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const meseDi=iso=>+iso.slice(5,7), annoDi=iso=>+iso.slice(0,4);
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}

/* ====== Struttura di partenza ====== */
function strutturaBase(){
  const gruppi=[
    {id:'generiche',nome:'Spese generiche',colore:'#b8d8c4',tipo:'spesa'},
    {id:'varie',nome:'Spese varie',colore:'#c4916b',tipo:'spesa'},
    {id:'attivita',nome:'Spese per attività',colore:'#f7d58a',tipo:'fiscale'},
    {id:'bollette',nome:'Bollette casa',colore:'#b4cccf',tipo:'spesa'},
    {id:'abbonamenti',nome:'Abbonamenti',colore:'#cbe6c7',tipo:'spesa'},
    {id:'entrate',ico:'entrate',nome:'Entrate',colore:'#8fb78f',tipo:'entrata'}];
  const colG=Object.fromEntries(gruppi.map(g=>[g.id,g.colore]));
  const NOMI_CAT={'rata mutuo':'mutuo+risparmi'};
  const cat=(g,lista)=>lista.map(n=>({id:n.toLowerCase(),nome:NOMI_CAT[n]||n,gruppo:g,colore:colG[g],bolla:bollaBase(g,n.toLowerCase())}));
  const categorie=[
    ...cat('generiche',['spese macchina','diesel','rata mutuo','prelievi extra+risparmi','imprevisto','salute']),
    ...cat('varie',['spese variabili','rateizzazione acquisti']),
    ...cat('attivita',['spese per attività','inarcassa','tasse stato']),
    ...cat('bollette',['gas','luce','veritas acqua','veritas rifiuti','consorzio di bonifica']),
    ...cat('abbonamenti',['easypark','unipolmove','ho.+icloud+spotify']),
    ...cat('entrate',['ape','pratiche','Radames','bonifici a mio favore'])];
  const conti=[
    {id:'CONTO',nome:'Unicredit conto',tipo:'conto',colore:'#b8d8c4'},
    {id:'CARTE',nome:'Carte Unicredit',tipo:'carta',addebito:'CONTO',colore:'#8fc4a6'},
    {id:'REVOLUT',nome:'Revolut accantonamenti',tipo:'salvadanaio',colore:'#e6d6bd'},
    {id:'DEPOSITO',nome:'Revolut deposito',tipo:'deposito',colore:'#d2bc9c'},
    {id:'CONTANTI',nome:'Contanti',tipo:'contanti',colore:'#b8d8c4'},
    {id:'COINTESTATO',nome:'Cointestato Intesa',tipo:'cointestato',quota:0.5,colore:'#f3b2ab'}];
  return {versione:2,anno:2026,seq:1,gruppi,categorie,conti,note:NOTE_BASE.map(n=>({...n})),movimenti:[],fatture:[],cointestato:[],
    impostazioni:{
      accantonamento:{2026:0.25,2027:0.35},
      aliquote:{reddito:0.78,soggettivo:0.145,integrativo:0.04,imposta:0.15},
      nome:'',bolloSoglia:77.47,bollo:2,ultimoBackup:null,
      saldiIniziali:{2026:{CONTO:0,CARTE:0,REVOLUT:0,DEPOSITO:0,CONTANTI:0,COINTESTATO:0}}
    }};
}
function bollaBase(g,id){
  if(g==='entrate')return 'entrate';
  if(g==='attivita')return 'fiscali';
  if(['generiche','bollette','abbonamenti'].includes(g))return 'fisse';
  if(id==='spese variabili')return 'variabili';
  if(id==='rateizzazione acquisti')return 'variabili';
  return '';
}
/* Aggiorna i dati salvati con una versione precedente dell'app */
let annoVisto=null; // anno che si sta guardando su questo computer: non lo cambiano la sincronizzazione né un ripristino
function annoLocale(){
  if(annoVisto!=null){S.anno=annoVisto;return}
  const y=new Date().getFullYear(); // all'apertura si parte sempre dall'anno corrente (Paolo 12/11)
  try{const A=anniDisponibili();if(A.includes(y)||A.includes(y-1))S.anno=y}catch(e){} // 1/1/2027: anche se il nuovo anno non ha ancora movimenti
}
function migra(){annoLocale();
  const MAPPA_TEMA={"#ffe599": "#b8d8c4", "#b6d7a8": "#8fb78f", "#a4c2f4": "#b4cccf", "#b4a7d6": "#c4916b", "#f9cb9c": "#f7d58a", "#a2c4c9": "#cbe6c7", "#d5a6bd": "#d9a7cf", "#ea9999": "#f3b2ab", "#f2b8b0": "#f5c1bc", "#e7e3da": "#e2dccd", "#fff2cc": "#dcece2", "#d9ead3": "#c7dbc7", "#c9daf8": "#dae6e7", "#d9d2e9": "#e2c8b5", "#fce5cd": "#fbeac5", "#d0e0e3": "#e5f2e3", "#ead1dc": "#ecd3e7", "#f4cccc": "#f9d8d5"};const _mt=o=>{if(o&&typeof o.colore==='string'){const k=o.colore.toLowerCase();if(MAPPA_TEMA[k])o.colore=MAPPA_TEMA[k]}};[S.categorie,S.gruppi,S.note,S.conti].forEach(a=>(a||[]).forEach(_mt));const CONTI_MENTA={"COINTESTATO": ["#f6da66", "#f3b2ab"], "CARTE": ["#c6beda", "#8fc4a6"], "CONTANTI": ["#f6da66", "#b8d8c4"], "REVOLUT": ["#f3c9a2", "#e6d6bd"], "DEPOSITO": ["#b3d3cc", "#d2bc9c"]};const CONTI_MENTA2={"REVOLUT":["#b4cccf","#e6d6bd"],"DEPOSITO":["#8fb1b6","#d2bc9c"]};(S.conti||[]).forEach(c=>{const x=CONTI_MENTA2[c.id];if(x&&typeof c.colore==="string"&&c.colore.toLowerCase()===x[0])c.colore=x[1]});(S.conti||[]).forEach(c=>{const x=CONTI_MENTA[c.id];if(x&&typeof c.colore==='string'&&c.colore.toLowerCase()===x[0])c.colore=x[1]});const MAPPA_MENTA3={"#f3a5bc":"#f7d58a","#f9d2de":"#fbeac5"};[S.categorie,S.gruppi,S.note,S.conti].forEach(a=>(a||[]).forEach(o=>{if(o&&typeof o.colore==="string"){const k=o.colore.toLowerCase();if(MAPPA_MENTA3[k])o.colore=MAPPA_MENTA3[k]}}));const MAPPA_MENTA={"#f6da66": "#b8d8c4", "#c3cf8f": "#8fb78f", "#b6caea": "#b4cccf", "#c6beda": "#c4916b", "#f3c9a2": "#f7d58a", "#b3d3cc": "#cbe6c7", "#f6bade": "#d9a7cf", "#f2a29a": "#f3b2ab", "#fbedb3": "#dcece2", "#e3e8c8": "#c7dbc7", "#dbe5f5": "#dae6e7", "#e3dfed": "#e2c8b5", "#f9e4d1": "#fbeac5", "#d9e9e6": "#e5f2e3", "#fbdcee": "#ecd3e7", "#f9d1cd": "#f9d8d5", "#f7f1e8": "#f5f0e7", "#f6f0e7": "#f5f0e7", "#fffcf0": "#f5f0e7", "#e6ddd1": "#ded7c9", "#e3e0d8": "#ded7c9", "#efe4d6": "#e9e2d4", "#d9d4ca": "#ded7c9", "#d9d5cc": "#ded7c9", "#d8d1c3": "#ded7c9", "#cfc5b6": "#bab8ac", "#cfc7bb": "#bab8ac", "#bdb7ab": "#bab8ac", "#a99ad8": "#8fc4a6", "#e4ddf6": "#d8eae0", "#f4b4a8": "#f5c1bc", "#e8e0d4": "#e2dccd", "#cfe6d3": "#cbe6c7", "#fcf4e4": "#f3ebdd", "#efe7dd": "#e9e2d4"};[S.categorie,S.gruppi,S.note,S.conti].forEach(a=>(a||[]).forEach(o=>{if(o&&typeof o.colore==='string'){const k=o.colore.toLowerCase();if(MAPPA_MENTA[k])o.colore=MAPPA_MENTA[k]}}));

  // 17/11 Paolo: una volta sola, i conti prendono i colori della tavolozza menta (Unicredit menta, Revolut beige, cointestato rosso), anche se salvati a mano prima
  if(!S.coloriMenta){const CM={conto:'#b8d8c4',carta:'#8fc4a6',salvadanaio:'#e6d6bd',deposito:'#d2bc9c',cointestato:'#f3b2ab'};S.conti.forEach(c=>{if(CM[c.tipo])c.colore=CM[c.tipo]});S.coloriMenta=1}
  if(!S.note) S.note=NOTE_BASE.map(n=>({...n}));
  for(const c of S.categorie){
    if(!c.colore){const g=S.gruppi.find(g=>g.id===c.gruppo);c.colore=g?g.colore:'#e2dccd'}
    if(c.bolla===undefined) c.bolla=bollaBase(c.gruppo,c.id);
    if(c.bolla===''&&!NON_FATT.has(c.id)&&(S.gruppi.find(g=>g.id===c.gruppo)||{}).tipo==='entrata') c.bolla='entrate'; // 12/11: nuove entrate (es. catasto) nel totale Entrate
    if(c.id==='rata mutuo'&&c.nome==='rata mutuo') c.nome='mutuo+risparmi';
  }
  if(!S.coloriTipi) fissaColoriTipi();
  // (versione online: i passaggi 3-10 servivano solo a importare il foglio; i dati arrivano dal backup)
  if(!S.fiscale)S.fiscale={};if(!S.radames)S.radames={};S.impostazioni.trimPrec=S.impostazioni.trimPrec||{};
  if((S.versione||0)<11){ if(S.fiscale&&S.fiscale[2023]&&S.fiscale[2023].rate==null){S.fiscale[2023].rate=3;S.fiscale[2023].rateInt=0.01} }
  S.versione=11;
}
function nuovoId(){return S.seq++}
function catId(nome){
  const n=String(nome||'').trim().toLowerCase();
  if(!n) return '';
  const c=S.categorie.find(c=>c.id===n)||S.categorie.find(c=>c.nome.toLowerCase()===n);
  if(c) return c.id;
  // categoria nuova trovata nell'import: la aggiungo alle spese varie
  const g=S.gruppi.find(g=>g.id==='varie')||S.gruppi[0];
  S.categorie.push({id:n,nome:String(nome).trim(),gruppo:g.id,colore:g.colore||'#e2dccd',bolla:''});
  return n;
}
const TIPO_CAT={APE:'ape',PRATICHE:'pratiche',RADAMES:'radames'};
const NON_FATT=new Set(['bonifici a mio favore','interessi']); // entrate che non sono fatture
// 20/11 Paolo: ogni tipo di fattura ha un colore diverso dagli altri (Catasto era verde come APE)
// ordine pensato per tinte ben diverse: verde, pesca, lilla, zafferano, orchidea, caramello, cielo, rosso, matcha, malva, azzurro, grigio
const TIPI_TAV=['#bfe3c8','#f7c8a8','#cfc7e8','#f7d58a','#f3a5bc','#c4916b','#9fc3ea','#f3b2ab','#8fb78f','#d9a7cf','#b4cccf','#e2dccd'];
function labCol(h){const n=parseInt(String(h||'').slice(1),16);if(isNaN(n))return [0,0,0];
  const l=[n>>16,(n>>8)&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}),
    t=v=>v>.008856?Math.cbrt(v):7.787*v+16/116,
    X=t((l[0]*.4124+l[1]*.3576+l[2]*.1805)/.95047),Y=t(l[0]*.2126+l[1]*.7152+l[2]*.0722),Z=t((l[0]*.0193+l[1]*.1192+l[2]*.9505)/1.08883);
  return [116*Y-16,500*(X-Y),200*(Y-Z)]}
function distCol(a,b){const x=labCol(a),y=labCol(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])} // differenza "a occhio" (CIE Lab)
function coloreLiberoTipo(escludi){const usati=catFatturabili().filter(c=>c!==escludi).map(c=>c.colore).filter(Boolean),
    lontano=t=>Math.min(999,...usati.map(u=>distCol(t,u)));
  return TIPI_TAV.find(t=>lontano(t)>=20)||TIPI_TAV.reduce((b,t)=>lontano(t)>lontano(b)?t:b)}
function fissaColoriTipi(){const g=S.gruppi.find(x=>x.tipo==='entrata')||{},fatti=[];
  for(const c of catFatturabili()){const k=codiceTipo(c);
    if(TIPI_COL[k]&&!S.coloriTipi) c.colore=TIPI_COL[k];
    else if(!c.colore||c.colore===g.colore||fatti.some(u=>distCol(u,c.colore)<20)){c.colore=null;c.colore=coloreLiberoTipo(c)}
    fatti.push(c.colore)}
  S.coloriTipi=1}
function catFatturabili(){return S.categorie.filter(c=>(S.gruppi.find(g=>g.id===c.gruppo)||{}).tipo==='entrata'&&!NON_FATT.has(c.id))}
function codiceTipo(c){return Object.keys(TIPO_CAT).find(k=>TIPO_CAT[k]===c.id)||c.id.toUpperCase()}
function catTipo(t){return TIPO_CAT[t]||(catFatturabili().find(c=>codiceTipo(c)===t)||{}).id||'ape'}
