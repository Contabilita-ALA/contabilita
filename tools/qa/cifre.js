// Banco di prova contabile: carica una build dell'app con dati di prova e una data fissa,
// esporta le cifre calcolate dalle funzioni contabili (non dalla grafica).
const {chromium}=require('playwright');const fs=require('fs');
const [,,file,out,oggi='2026-12-18T12:00:00']=process.argv;
(async()=>{const b=await chromium.launch();const c=await b.newContext({locale:'it-IT',timezoneId:'Europe/Rome'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(t=>{const T=new Date(t).getTime(),D=Date;class F extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}};window.Date=F;},oggi);
await p.goto('file://'+file);await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{
 const R={},prova=(k,f)=>{try{R[k]=f()}catch(e){R[k]='ERRORE '+e.message}};
 const A=[2026,2027];
 for(const a of A){
  prova(`saldiMensili ${a} tutti`,()=>saldiMensili(a,false));prova(`saldiMensili ${a} pagati`,()=>saldiMensili(a,true));
  prova(`fatture ${a}`,()=>datiFatture(a).map(x=>({n:x.f.n,data:x.f.data,prest:x.f.prest,inc:x.inc,c:calcFattura(x.f)})));
  for(let q=1;q<=4;q++){prova(`datiTrim ${a} ${q}`,()=>datiTrim(a,q));prova(`nettoTrim ${a} ${q}`,()=>nettoTrim(a,q));prova(`accCoperto ${a} ${q}`,()=>accCoperto(a,q));prova(`spostato ${a} ${q}`,()=>spostatoPerTrim(a,q))}
  prova(`fisco ${a}`,()=>fiscoAnno(a));prova(`fisco ${a-1}`,()=>fiscoAnno(a-1));prova(`pagamentiFisc ${a}`,()=>pagamentiFisc(a));
  prova(`conti ${a}`,()=>datiConti(a));prova(`coi ${a}`,()=>datiCoi(a));prova(`radames ${a}`,()=>datiRad(a));prova(`vaFatture ${a}`,()=>vaFatture(a));
  for(let m=1;m<=12;m++){prova(`budStip ${a} ${m}`,()=>budStip(a,m));prova(`bolle ${a} ${m}`,()=>sommeBolle(a,m));prova(`disp ${a} ${m}`,()=>dispPeriodo(a,[m]))}
 }
 prova('previsione 2027',()=>datiPrevisione(2027));prova('revPartenza 2027',()=>revPartenza(2027));prova('daFare',()=>datiDaFare());
 prova('patrimonio',()=>patrimonio(saldiMensili(2026,false)[12]));
 prova('calcFattura campione',()=>[50,77.47,77.48,180,1000,5899.5].map(p=>calcFattura({prest:p,data:'2026-06-30'})));
 return R});
const seen=new WeakSet();
const norm=JSON.stringify(r,(k,v)=>{if(typeof v==='function')return undefined;if(typeof v==='number')return Math.round(v*100)/100;
 if(v&&typeof v==='object'){if(v.nodeType)return undefined;if(seen.has(v))return '[rif]';seen.add(v)}return v},1);
fs.writeFileSync(out,norm);console.log('chiavi',Object.keys(r).length,'errori pagina',errs.length,errs.slice(0,3));
const errK=Object.entries(r).filter(([k,v])=>typeof v==='string'&&v.startsWith('ERRORE'));console.log('funzioni in errore',errK.length,errK.slice(0,5));
await b.close()})();
