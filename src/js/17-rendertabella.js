function renderTabella(){
  const OC=opzioniCat(),OK=opzioniConto(),ON=opzioniNota();
  const righe=filtrati().concat(righeCoi()).sort(ordinaMov), OCC=catCoi().map(k=>`<option value="${esc(k)}">${esc(k.toLowerCase())}</option>`).join('');
  $('#tb').innerHTML=righe.length?conStacchi(righe,m=>m.coi?rigaCoi(m,ON,OCC):rigaMov(m,OC,OK,ON)):'<tr><td colspan="10" style="padding:20px;text-align:center;color:var(--grigio)">Nessun movimento con questi filtri.</td></tr>';
  renderTotali();aggiornaSel();
}
function renderTotali(){
  const r=filtrati().filter(m=>!m.giro);
  const usc=r.filter(m=>m.eur>0).reduce((a,m)=>a+m.eur,0), ent=-r.filter(m=>m.eur<0).reduce((a,m)=>a+m.eur,0);
  const usP=r.filter(m=>m.eur>0&&m.ok).reduce((a,m)=>a+m.eur,0);
  $('#totali').innerHTML=`<span>${r.length} movimenti</span>
    <span>Uscite <b>${euro(usc)}</b> <small>(pagate ${euro(usP)})</small></span>
    <span>Entrate <b class="pos">${euro(ent)}</b></span>${(()=>{const n=righeCoi().length;return n?`<span class="coi-nota">+ ${n} ${n===1?'voce':'voci'} del cointestato, fuori dai totali</span>`:''})()}`;
}
function infoOggi(){
  const oggi=oggiISO(), mc=annoDi(oggi)===S.anno?meseDi(oggi):(annoDi(oggi)>S.anno?12:1);
  const reali=saldiMensili(S.anno,true);
  // Paolo 23/11: il cointestato "oggi" è lo stesso della sua pagina (saldo al 1/1 + voci fatte fino a oggi), non la fine del mese con tutte le voci
  const coiC=S.conti.find(c=>c.tipo==='cointestato');
  if(coiC&&annoDi(oggi)===S.anno) reali[mc]={...reali[mc],[coiC.id]:r2(datiCoi(S.anno).saldoOggi)};
  return {mc,reali,prev:saldiMensili(S.anno,false)};
}
const contiVisibili=()=>S.conti.filter(c=>c.tipo!=='contanti'); // i contanti non contano ai fini della contabilità
const piediConti=()=>{const c=$('#conti');if(c)uniformaPiedi(c)};
function uniformaPiedi(el){ // stessa grandezza di testo in tutte le righe in fondo ai riquadri: la più grande che ci sta ovunque
  const im=el.querySelector('.info-mese.tgm');if(!im)return;
  const fuori=()=>[...im.querySelectorAll('.tg-f, .tg-f *')].some(e=>e.offsetParent&&e.scrollWidth>e.clientWidth);
  let fs=11;im.style.setProperty('--tgf',fs+'px');
  while(fs>8.5&&fuori()){fs-=0.25;im.style.setProperty('--tgf',fs+'px')}
}
function renderConti(dove){
  const el=$(dove||'#conti');if(el){el.innerHTML=infoMese();adattaTesti(el);uniformaPiedi(el)}misuraTesta();
}
function renderContiGrandi(dove){
  const {mc,reali,prev}=infoOggi(), R=reali[mc], P=prev[12];
  const html=contiVisibili().map(c=>{
    let corpo='';
    if(c.tipo==='carta'){
      corpo=`<div class="cifra">${euroH(R[c.id])}</div>
        <div class="riga"><span>speso a ${MESI[mc-1]}</span></div>
        <div class="riga"><span>esce dal conto a ${MESI[mc%12]}</span></div>`;
    }else if(c.tipo==='cointestato'){
      const q=c.quota??1;
      corpo=`<div class="sotto-nome">la tua quota (${Math.round(q*100)}%)</div><div class="cifra">${euroH(R[c.id]*q)}</div>
        <div class="riga"><span>saldo del conto</span><span>${euro(R[c.id])}</span></div>
        <div class="riga"><span>tua quota al 31/12</span><span>${euro(P[c.id]*q)}</span></div>`;
    }else{
      const carta=c.tipo==='conto'?S.conti.find(x=>x.tipo==='carta'&&x.addebito===c.id):null;
      if(carta){
        const disp=R[c.id]-R[carta.id];
        corpo=`<div class="sotto-nome">disponibile a ${MESI[mc-1]}</div><div class="cifra">${euroH(disp)}</div>
          <div class="riga"><span>saldo sul conto</span><span>${euro(R[c.id])}</span></div>
          <div class="riga"><span>− carte da addebitare</span><span>${euro(R[carta.id])}</span></div>`;
      }else corpo=`<div class="cifra">${euroH(R[c.id])}</div>`;
      corpo+=`<div class="riga"><span>previsto al 31/12</span><span>${euroH(P[c.id])}</span></div>`;
      const negativo=prev.slice(1).find(r=>r[c.id]<-0.005);
      if(negativo) corpo+=`<div class="allarme">⚠ A ${MESI[negativo.mese-1]} andrebbe a ${euro(negativo[c.id])}${c.tipo==='salvadanaio'?': hai accantonato meno di quanto devi pagare':''}</div>`;
      if(c.tipo==='deposito'&&!(S.impostazioni.saldiIniziali[S.anno]||{})[c.id]&&!S.movimenti.some(m=>annoDi(m.data)===S.anno&&(m.conto===c.id||m.verso===c.id))) corpo+=`<div class="riga"><span>saldo iniziale da inserire in Impostazioni</span></div>`;
    }
    return `<div class="conto ${UI.pagina==='movimenti'&&UI.conto===c.id?'sel':''}" style="--tape:${c.colore}" data-conto="${c.id}" title="${c.tipo==='cointestato'?'Movimenti nella pagina Conto cointestato':'Clicca per vedere i movimenti di questo conto'}"><div class="nome">${esc(c.nome)}</div>${corpo}</div>`;
  }).join('');
  $(dove||'#conti').innerHTML=html;
}
function renderMesi(){
  if(!$('#mesi'))return;
  const {mc,reali,prev}=infoOggi();
  const BREVE={CONTO:'Conto',CARTE:'Carte del mese',REVOLUT:'Revolut acc.',DEPOSITO:'Deposito',COINTESTATO:'Cointestato (quota)'};
  const intest=['Mese','Entrate','Uscite',...contiVisibili().map(c=>BREVE[c.id]||c.sigla||c.nome),'Totale tuo'];
  let righe='';
  for(let k=1;k<=12;k++){
    const r=k<=mc?reali[k]:prev[k];
    const cls=k===mc?'corrente':k>mc?'futuro':'';
    righe+=`<tr class="${cls}"><td>${MESI[k-1]}</td>
      <td class="num pos" data-m="${k}" data-v="entrate">${euro(r.entrate)}</td>
      <td class="num" data-m="${k}" data-v="uscite">${euro(r.uscite)}</td>
      ${contiVisibili().map(c=>{const v=c.tipo==='cointestato'?r[c.id]*(c.quota??1):r[c.id];
        return `<td class="num ${v<-0.005?'neg':''}" data-m="${k}" data-c="${c.id}" title="${c.tipo==='cointestato'?'saldo '+euro(r[c.id]):c.tipo==='carta'?'addebito sul conto il mese dopo':'saldo a fine '+MESI[k-1]}">${euro(v)}</td>`}).join('')}
      <td class="num"><b>${euro(patrimonio(r))}</b></td></tr>`;
  }
  const tE=prev.slice(1).reduce((a,r)=>a+r.entrate,0), tU=prev.slice(1).reduce((a,r)=>a+r.uscite,0);
  righe+=`<tr class="tot"><td>Anno (con previsti)</td><td class="num pos">${euro(tE)}</td><td class="num">${euro(tU)}</td>${contiVisibili().map(()=>'<td></td>').join('')}<td></td></tr>`;
  $('#mesi').innerHTML=`<thead><tr>${intest.map((h,i)=>`<th class="${i?'num':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${righe}</tbody>`;
}
function cambiaCampo(tr,m,f,v){
  if(f==='eur'&&m.auto&&Math.abs(v-m.eur)>0.004){ricordaTolti([m]);delete m.auto}
  const fratelli=m.fat&&['ok','data','conto'].includes(f)&&S.movimenti.some(x=>x.fat===m.fat&&x!==m);
  modifica(()=>{m[f]=v;if(fratelli)S.movimenti.filter(x=>x.fat===m.fat).forEach(x=>x[f]=v)},{ridisegna:false});
  if(f==='data'||fratelli)renderTabella(),renderConti(),renderMesi();else aggiornaRiga(tr,m);
}
function aggiornaRiga(tr,m){
  const nt=notaDi(m.nota);
  tr.classList.toggle('prev',!m.ok);tr.classList.toggle('div',!!(nt&&nt.evidenzia));
  if(nt&&nt.evidenzia){tr.style.setProperty('--riga',nt.colore);tr.style.setProperty('--riga-forte',scurisci(nt.colore,.3))}
  const td=tr.querySelector('.c-cat');if(td)td.style.setProperty('--g',coloreCat(m.cat)||'var(--cella)');
  const tn=tr.querySelector('.c-nota');if(tn)tn.style.setProperty('--g',nt?nt.colore:'var(--cella)');
  const bo=tr.querySelector('[data-tog=ok]');if(bo)bo.outerHTML=btnStato(m);
  const br=tr.querySelector('[data-tog=rip]');if(br)br.outerHTML=btnRip(m);
  const inp=tr.querySelector('input[data-f=eur]');if(inp){inp.value=numIt(m.eur).replace('−','-');inp.classList.toggle('entrata',m.eur<0)}
  renderTotali();renderConti();renderMesi();
}


/* ---- Home ---- */
const ICONE={
  conto:'<path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z"/>',
  carta:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  salvadanaio:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  deposito:'<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1M7 19v2M17 19v2"/>',
  cointestato:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  entrate:'<path d="M12 3v11M7.5 9.5L12 14l4.5-4.5"/><path d="M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/>',
  variabili:'<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  rate:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 17l9 5 9-5"/>',
  fisse:'<path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/>',
  fiscali:'<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  fattura:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  netto:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l12-4v4"/><circle cx="16.5" cy="13.5" r="1.2"/>',
  calendario:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  anno:'<path d="M4 20V11M10 20V5M16 20v-8M21 20H3"/>',
  oggi:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>'
};
const ico=(n,cls)=>`<svg class="ico ${cls||''}" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]||''}</svg>`;

const BOLLE=[
  {id:'entrate',ico:'entrate',nome:'Entrate',colore:'var(--salvia)',entrata:true,filtro:m=>!m.giro&&bollaMov(m)==='entrate',spiega:'Fatture incassate e bonifici a tuo favore'},
  {id:'variabili',ico:'variabili',nome:'Spese variabili',colore:'var(--lavanda)',focus:true,cat:'spese variabili',filtro:m=>!m.giro&&bollaMov(m)==='variabili',spiega:'spese di tutti i giorni, prelievi e rate (resi e rimborsi già sottratti)'},
  {id:'fisse',ico:'fisse',nome:'Spese fisse',colore:'var(--azzurro)',filtro:m=>!m.giro&&bollaMov(m)==='fisse',spiega:'spese generiche, bollette e abbonamenti'},
  {id:'fiscali',ico:'fiscali',nome:'Spese per attività',colore:'var(--cappuccino)',filtro:m=>!m.giro&&bollaMov(m)==='fiscali',spiega:'Inarcassa, tasse e spese per l\'attività (escono dal Revolut)'}];
let HM=null;
function movMese(a,m){return S.movimenti.filter(x=>annoDi(x.data)===a&&meseDi(x.data)===m)}
// tetto mensile delle spese variabili: S.impostazioni.tetto[anno]={base, m:{mese:importo}}
// Paolo 16/12: i soldi girati su Unicredit dagli altri conti si aggiungono anche al budget delle variabili del mese
function tettoMese(a,k){const v=tettoMese0(a,k);return v==null?null:v+aggiuntiUni(a,[k])}
function tettoMese0(a,k){const T=((S.impostazioni.tetto||{})[a]);if(!T)return null;const v=T.m&&T.m[k]!=null?+T.m[k]:T.base!=null?+T.base:null;return v!=null&&v>0?v:null}
function tettoVar(a,ms){const L=ms==null?[1,2,3,4,5,6,7,8,9,10,11,12]:[].concat(ms);let s=0;for(const k of L){const v=tettoMese(a,k);if(v==null)return null;s+=v}return s}
function tettoCl(v,t){return t==null?'':v>t+0.5?'no':v>t*0.8?'att':'ok'}
function limiteBudget(a,m,cat){const b=((S.budget||{})[a]||{})[cat];return b&&b[m]!=null?b[m]:null}



/* ---- Riassunto del trimestre (una schermata, infografiche) ---- */
const ROMANI=['I','II','III','IV'];
function periodoGiro(x){ // mesi a cui si riferisce un accantonamento spostato sul Revolut
  if(x.per&&x.per.mesi&&x.per.mesi.length) return x.per;
  const a=annoDi(x.data), m=meseDi(x.data), q=Math.ceil(m/3);
  if(m%3===1){ // fatto nel primo mese del trimestre → vale per il trimestre appena finito
    const qa=q===1?4:q-1, aa=q===1?a-1:a; return {a:aa,mesi:[qa*3-2,qa*3-1,qa*3]}; }
  return {a,mesi:[q*3-2,q*3-1,q*3]};
}
const ROM4=['I','II','III','IV'];
function isAcc(m){return !!(m&&(m.giro||m.tipo==='giro')&&(S.conti.find(c=>c.id===m.verso)||{}).tipo==='salvadanaio')}
function nomePer(P){const ms=P.mesi;if(ms.length===3&&ms[0]%3===1&&ms[2]===ms[0]+2)return ROM4[(ms[0]-1)/3]+' trim '+P.a;
  return MESI3[ms[0]-1]+(ms.length>1?'–'+MESI3[ms[ms.length-1]-1]:'')+' '+P.a}
function valPer(m){if(!m.per)return '';const ms=m.per.mesi;return ms.length===3&&ms[0]%3===1&&ms[2]===ms[0]+2?m.per.a+'-'+((ms[0]+2)/3):'x'}
function opzioniPer(m,corto){const y=annoDi(m.data||oggiISO()), auto=periodoGiro({...m,per:null}), v=valPer(m);
  const qs=[[y-1,4],[y,1],[y,2],[y,3],[y,4]], nq=(a,q)=>ROM4[q-1]+' trim'+(corto?(a===y?'':" '"+String(a).slice(2)):' '+a);
  return `<option value="">${corto?'auto':'automatico · '+nomePer(auto)}</option>`+(v==='x'?`<option value="x" selected>${corto?nomePer(m.per).replace(/ \d{4}$/,''):nomePer(m.per)}</option>`:'')+
    qs.map(([a,q])=>`<option value="${a}-${q}" ${v===a+'-'+q?'selected':''}>${nq(a,q)}</option>`).join('')}
function leggiPer(v,m){if(v==='x')return m.per;if(!v)return null;const [a,q]=v.split('-').map(Number);return {a,mesi:[q*3-2,q*3-1,q*3]}}
function accCoperto(a,q){return +((S.accCoperti||{})[a+'-'+q])||0} // accantonamento di un trimestre coperto con altri soldi già sul Revolut (non spostato da Unicredit)
function spostatoPerTrim(a,q){ // quanto degli accantonamenti spostati vale per il trimestre (diviso in proporzione al dovuto dei mesi coperti)
  const mq=[q*3-2,q*3-1,q*3]; let s=0;
  for(const x of S.movimenti){ if(!x.giro||(S.conti.find(c=>c.id===x.verso)||{}).tipo!=='salvadanaio') continue;
    const P=periodoGiro(x); if(P.a!==a) continue;
    const dov=P.mesi.map(m=>sommeBolle(P.a,m).accant), tot=dov.reduce((u,v)=>u+v,0);
    P.mesi.forEach((m,i)=>{ if(mq.includes(m)) s+=x.eur*(tot>0.005?dov[i]/tot:1/P.mesi.length); }); }
  return s;
}
function datiTrim(a,q){
  if(q<1){a--;q=4}
  const mesi=[q*3-2,q*3-1,q*3], movA=S.movimenti.filter(x=>annoDi(x.data)===a&&mesi.includes(meseDi(x.data)));
  if(!movA.length) return null;
  const perMese=mesi.map(m=>({m,...sommeBolle(a,m)}));
  const somma=f=>perMese.reduce((s,x)=>s+f(x),0), tot=(x,id)=>x[id].pag+x[id].prv;
  const d={a,q,mesi,perMese,
    entrate:somma(x=>tot(x,'entrate')), entratePag:somma(x=>x.entrate.pag),
    fisse:somma(x=>tot(x,'fisse')), variabili:somma(x=>tot(x,'variabili')), fiscali:somma(x=>tot(x,'fiscali')),
    accant:somma(x=>x.accant),
    spostato:spostatoPerTrim(a,q), coperto:accCoperto(a,q),
    previsti:movA.filter(x=>!x.ok&&!x.giro).length, mov:movA};
  d.spese=d.fisse+d.variabili; d.risultato=d.entrate-d.accant-d.spese;
  // nel netto: trimestre concluso → conta quanto hai spostato davvero sul Revolut; in corso o futuro → il dovuto
  d.concluso=new Date()>=new Date(a,q*3,1); d.accNetto=d.concluso?d.spostato:d.accant;
  return d;
}
function datiFatTot(D){return S.fatture.filter(f=>annoDi(f.data)===D.a&&D.mesi.includes(meseDi(f.data))).reduce((s,f)=>s+calcFattura(f).lordo,0)}
function diffEuro(d,senza){return Math.abs(d)<0.5?'<span class="tq-kd">—</span>':`<span class="tq-kd ${d<0?'no':'ok'}">${d>=0?'+':'−'} ${senza?numIt(Math.abs(d)):euro(Math.abs(d))}</span>`}
function delta(ora,prima,piuBene,inEuro){ // chip con variazione % (o in € quando il confronto in % non ha senso)
  if(prima==null) return '<span class="tq-d neutro">—</span>';
  if(inEuro||Math.abs(prima)<1){const d=ora-prima,buono=piuBene?d>=0:d<=0;return `<span class="tq-d ${Math.abs(d)<1?'neutro':buono?'ok':'no'}" title="Rispetto al trimestre prima: ${euro(prima)}">${d>=0?'▲ +':'▼ −'}${euro(Math.abs(d))}</span>`}
  const p=(ora-prima)/Math.abs(prima)*100, buono=piuBene?p>=0:p<=0;
  return `<span class="tq-d ${Math.abs(p)<2?'neutro':buono?'ok':'no'}" title="Rispetto al trimestre prima: ${euro(prima)}">${p>=0?'▲':'▼'} ${Math.abs(p).toFixed(0)}%</span>`;
}