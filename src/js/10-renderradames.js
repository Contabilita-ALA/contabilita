function renderRadames(){
  const a=S.anno, R0=radDi(a), D=datiRad(a), oggi=oggiISO(), fest=festivi(a), qDi=d=>{for(const x of D)if(d<=x.lim.d)return x.q;return 4};
  const qOra=new Date().getFullYear()===a?Math.ceil((new Date().getMonth()+1)/3):0;
  const MES3=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
  const tool=UI.radTool==='comp'?'comp':'mez';
  const strumenti=[['mez','mezza giornata di assenza'],['comp','mezza giornata compensata']].map(([k,n])=>`<button data-rad-tool="${k}" class="${tool===k?'on':''}"><i class="${k}"></i>${n}</button>`).join('');
  const fBtn=x=>!x.f?`<button class="rd-fb" data-rad-crea="${x.q}" title="Apre la finestra + Fattura con la prestazione già scritta">+ Crea la fattura</button>`
    :Math.abs(x.diff)>0.005?`<button class="rd-fb att" data-rad-agg="${x.f.id}" title="La fattura n. ${x.f.n} ha prestazione ${euro(+x.f.prest||0)}: ${x.diff>0?'più':'meno'} del calcolo di ${euro(Math.abs(x.diff))}. Clicca per correggerla">fattura n. ${x.f.n} ≠ calcolo: correggi</button>`
    :`<button class="rd-fb ok" data-fat-mod="${x.f.id}" title="Torna con il calcolo. Clicca per aprirla">${x.inc?SVG_OK:SVG_PREV} fattura n. ${x.f.n} · ${dataIt(x.f.data).slice(0,5)}${x.inc?' · incassata':''}</button>`;
  const mese=(m,q)=>{
    const p=new Date(a,m-1,1), gg=new Date(a,m,0).getDate(), off=(p.getDay()+6)%7;
    let c='<span></span>'.repeat(off);
    for(let g=1;g<=gg;g++){
      const d=`${a}-${String(m).padStart(2,'0')}-${String(g).padStart(2,'0')}`, dw=new Date(a,m-1,g).getDay(), we=dw===0||dw===6, fe=fest.has(d);
      const x=R0.assenze.find(z=>z.d===d), qd=qDi(d), fuori=x&&qd!==q, xq=x?Object.assign({},x,{q:qd}):null, alt=!x&&qd!==q;
      const cls=['rd-g',we?'we':'',fe?'fe':'',d===oggi?'oggi':'',x?(x.comp?(x.mezze===2?'comp':'comp mz'):(x.mezze===2?'int':'mez')):'',fuori?'fuori':'',alt?'alt':''].filter(Boolean).join(' ');
      const tit=x?`${GSETT[dw]} ${dataIt(d)}: ${x.mezze===2?'giornata intera':'mezza giornata'}${x.comp?' compensata':' di assenza'}${fuori?' (conta nel '+ROMANI[qd-1]+' trim)':''}${x.nota?' · '+x.nota:''}`:(alt?`conta nel ${ROMANI[qd-1]} trim · ${fe?'festivo':we?'weekend':'clicca per segnare un\'assenza'}`:fe?'festivo · clicca se hai lavorato':we?'clicca se hai lavorato (es. per compensare)':'');
      c+=`<button class="${cls}" data-rad-g="${d}"${tit?` title="${esc(tit)}"`:''}>${g}${fuori||alt?`<i>${ROMANI[qd-1]}</i>`:''}</button>`;
    }
    const righe=Math.ceil((off+gg)/7); c+='<span></span>'.repeat(righe*7-off-gg);
    const nm=R0.assenze.filter(z=>meseDi(z.d)===m&&annoDi(z.d)===a&&!z.comp).reduce((s,z)=>s+z.mezze,0), nc=R0.assenze.filter(z=>meseDi(z.d)===m&&annoDi(z.d)===a&&z.comp).reduce((s,z)=>s+z.mezze,0);
    return `<div class="rd-m" style="flex:6 1 0"><div class="rd-m-t"><b>${MESI[m-1]}</b><span>${nm?`<i class="rd-m-n">${nm} ${nm===1?'mezza':'mezze'}</i>`:''}${nc?`<i class="rd-m-c">${nc} comp.</i>`:''}</span></div><div class="rd-gg" style="grid-template-rows:repeat(6,minmax(0,1fr))">${c}</div></div>`; // 18/12: sempre 6 righe, così i mesi delle quattro colonne stanno alla stessa altezza
  };
  const dm=d=>d.slice(8,10)+'/'+d.slice(5,7);
  const tFine=l=>l.da==='mano'?'Scelto da te. Cancella per tornare al calcolo automatico':l.da==='fat'?'Il giorno prima della fattura: da lì in poi le assenze vanno nel trimestre dopo. Scrivi un altro giorno se serve':'Fine del trimestre di calendario. Scrivi un altro giorno (gg/mm) per spostare il confine';
  const periodo=x=>{const l=x.lim, p=D[x.q-2];
    const dal=x.q===1?`<span class="rd-lim fisso">${dm(l.ini)}</span>`:`<input class="rd-lim ${p.lim.da}" data-rad-dal="${x.q}" value="${dm(l.ini)}" title="Primo giorno del ${ROMANI[x.q-1]} trim. ${tFine(p.lim)}">`;
    const al=x.q===4?`<span class="rd-lim fisso">31/12</span>`:`<input class="rd-lim ${l.da}" data-rad-al="${x.q}" value="${dm(l.d)}" title="Ultimo giorno del ${ROMANI[x.q-1]} trim. ${tFine(l)}">`;
    return `<span class="rd-per">dal ${dal} al ${al}</span>`};
  const col=x=>`<section class="rd-col ${x.q===qOra?'ora':''}">
      <div class="rd-qc">
        <div class="rd-qc-t"><b>${ROMANI[x.q-1]} trim</b>${periodo(x)}</div>
        <div class="rd-qc-v">${euro(x.da)}${x.q===qOra?'<i class="rd-ora">in corso</i>':''}</div>
        <div class="rd-qc-d"><label title="Fattura base del trimestre">base<input data-rad-base="${x.q}" inputmode="decimal" value="${numIt(x.base).replace(/,00$/,'')}"></label><span class="${x.netteM?'neg':'zero'}" title="${x.mezze} mezze di assenza${x.lav?` − ${x.lav} lavorate nel weekend o festivi`:''} = ${x.netteM} × ${euro(R0.mezza)}${x.avanzoM?` · ${x.avanzoM} ${x.avanzoM===1?'mezza lavorata':'mezze lavorate'} in più, non pagate`:''}">− ${x.netteM} ${x.netteM===1?'mezza':'mezze'}</span><label title="Extra da aggiungere in fattura">+ extra<input data-rad-extra="${x.q}" inputmode="decimal" value="${x.extra?numIt(x.extra).replace(/,00$/,''):''}" placeholder="0"></label></div>
        ${fBtn(x)}
      </div>
      <div class="rd-sett">${['L','M','M','G','V','S','D'].map(s=>`<span>${s}</span>`).join('')}</div>
      ${[x.q*3-2,x.q*3-1,x.q*3].map(m=>mese(m,x.q)).join('')}
    </section>`;
  const tot=k=>D.reduce((s,x)=>s+x[k],0), emesse=D.filter(x=>x.f).length;
  $('#main').innerHTML=`<div class="tq rd rd4">
    <div class="tq-testa"><h1>Radames ${a}</h1>
      <div class="rd-tool" title="Scegli cosa segnare, poi clicca i giorni: 1 clic mezza giornata, 2 clic giornata intera, 3 clic la togli. I giorni con il numero romano contano in un altro trimestre: il confine si sceglie in cima a ogni trimestre (dal … al …).">${strumenti}</div><!-- Paolo 2/1/2027: la spiegazione dei clic resta nel suggerimento -->
      <span class="spazio"></span>
      <div class="rd-sum"><span>½ giornata <label class="rd-in sm">€<input data-rad-mezza inputmode="decimal" value="${numIt(R0.mezza)}" title="Valore di una mezza giornata (vale per tutto il ${a})"></label></span><span><b class="neg">${tot('netteM')}</b> mezze scalate (− ${euro(tot('ded')).replace(/,00$/,'')})</span><span title="Di cui lavorate di sabato, domenica o festivi: ${tot('lav')}, recuperano altrettante assenze"><b class="pos">${tot('comp')}</b> compensate</span><span>anno <b>${euro(tot('da')).replace(/,00$/,'')}</b> · ${emesse}/4 fatture</span></div>
    </div>
    <div class="rd-4">${D.map(col).join('')}</div>
  </div>`;
}

/* ---- Conto cointestato ---- */
const nomeCoi=s=>String(s||'').trim().toLowerCase().replace(/^./,c=>c.toUpperCase()).replace(/(bonifico|da|per) ([a-zà-ù])/gi,(x,a,b)=>a+' '+b.toUpperCase());
const okCoi=c=>c.ok!=null?!!c.ok:c.data<=oggiISO();
function chiCoi(c){const s=(c.cat+' '+c.ogg).toUpperCase();return /AGNESE/.test(s)?'agnese':/PAOLO/.test(s)?'paolo':'altri'}
function datiCoi(a){
  const coi=S.conti.find(c=>c.tipo==='cointestato')||{id:'COINTESTATO',quota:0.5}, q=coi.quota??0.5;
  const ini=+(saldiIni(a)[coi.id])||0, oggi=oggiISO();
  const L=[...S.cointestato.filter(c=>annoDi(c.data)===a),...previstiAuto(a).coi.flatMap(x=>x?x.L:[])].sort((x,y)=>x.data<y.data?-1:x.data>y.data?1:x.id-y.id);
  const mesi=[null];let s=ini;
  for(let m=1;m<=12;m++){const l=L.filter(c=>meseDi(c.data)===m);const acc=l.reduce((t,c)=>t+(+c.acc||0),0),add=l.reduce((t,c)=>t+(+c.add||0),0);s+=acc-add;
    mesi.push({m,acc,add,cr:acc-add,saldo:s,prv:l.some(c=>!okCoi(c)),n:l.length})}
  const saldoOggi=ini+L.filter(c=>okCoi(c)).reduce((t,c)=>t+(+c.acc||0)-(+c.add||0),0);
  return {coi,q,ini,L,mesi,fine:s,saldoOggi,oggi};
}
/* ---- Leonilde e Olga (25/11/2026): pagamenti in contanti di 4 appartamenti del condominio, solo totali (nessuna divisione) ---- */
function datiLO(){
  if(!S.condominio)S.condominio={tariffa:2.5,creditoIni:0,olga:[],leo:[]};
  const C=S.condominio, dov=r=>Math.round(((+r.ore||0)*(r.t??C.tariffa)+(+r.prod||0))*100)/100;
  const ord=(x,y)=>x.data<y.data?-1:x.data>y.data?1:x.id-y.id;
  const O=[...C.olga].sort(ord), L=[...C.leo].sort(ord);
  // quanto dovete a Olga: tutte le ore di sempre − tutto quello che avete dato − l'eventuale credito di partenza
  const resta=Math.round((O.reduce((s,r)=>s+dov(r)-(r.pag==null?0:+r.pag),0)-(+C.creditoIni||0))*100)/100;
  return {C,O,L,dov,resta};
}
const LO_BIM=['GEN-FEB','MAR-APR','MAG-GIU','LUG-AGO','SET-OTT','NOV-DIC'];
function loProssimo(O){
  const u=O.length?String(O[O.length-1].per||'').toUpperCase().replace('SETT','SET'):'';const i=LO_BIM.indexOf(u);
  if(i>=0)return LO_BIM[(i+1)%6];
  return LO_BIM[Math.floor((new Date().getMonth()+11)%12/2)]; // il bimestre appena finito
}
function renderLO(a){
  const {C,O,L,dov,resta}=datiLO(), inA=r=>annoDi(r.data)===a;
  const Oa=O.filter(inA), La=L.filter(inA);
  const totO=Oa.reduce((s,r)=>s+(r.pag==null?0:+r.pag),0), totL=La.reduce((s,r)=>s+(+r.eur||0),0);
  const v=x=>x==null||x===''?'':numIt(x), vo=x=>x==null||x===''?'':String(x).replace('.',','), dIt=d=>d?dataIt(d).slice(0,6)+d.slice(2,4):'';
  const st=Math.abs(resta)<0.005?`<span class="lo-st pari" title="${+C.creditoIni?'Contato il credito di partenza di '+euro(+C.creditoIni):''}">in pari</span>`
    :resta>0?`<span class="lo-st deb" title="Ore segnate meno quello che avete già dato${+C.creditoIni?' (contato il credito di partenza di '+euro(+C.creditoIni)+')':''}">da dare ${euro(resta)}</span>`
    :`<span class="lo-st cre" title="Avete dato di più: si scala la prossima volta">in credito ${euro(-resta)}</span>`;
  const riO=r=>{const d=dov(r), ap=r.pag==null, df=!ap&&Math.abs(+r.pag-d)>0.005;
    return `<div class="lo-r lo-o ${ap?'apre':''} ${df?'diff':''}"><input data-lo="olga" data-id="${r.id}" data-k="data" value="${dIt(r.data).slice(0,5)}" title="${dataIt(r.data)}"><input data-lo="olga" data-id="${r.id}" data-k="per" value="${esc(r.per||'')}" placeholder="periodo"><input class="n" inputmode="decimal" data-lo="olga" data-id="${r.id}" data-k="ore" value="${vo(r.ore)}" placeholder="ore"><input class="n" inputmode="decimal" data-lo="olga" data-id="${r.id}" data-k="prod" value="${+r.prod?v(r.prod):''}" placeholder="–" title="Soldi spesi da Olga per i prodotti di pulizia: si sommano al dovuto (puoi scrivere 12,50+8)"><span class="n dov" title="${vo(r.ore)} ore × ${euro(r.t??C.tariffa)}${+r.prod?' + prodotti '+euro(+r.prod):''}">${d?numIt(d):'–'}</span><span class="pg"><input class="n" inputmode="decimal" data-lo="olga" data-id="${r.id}" data-k="pag" value="${v(r.pag)}" placeholder="${ap?'da dare':''}" title="${df?(+r.pag<d?'Dato meno: '+euro(d-r.pag)+' restano da dare':'Dato di più: '+euro(r.pag-d)+' di credito'):'Quanto avete dato in contanti (vuoto = non ancora pagato)'}"></span><button class="lo-x" data-lo-del="olga" data-id="${r.id}" title="Togli la riga">×</button></div>`};
  const riL=r=>`<div class="lo-r lo-l"><input data-lo="leo" data-id="${r.id}" data-k="data" value="${dIt(r.data)}"><span></span><input class="n" inputmode="decimal" data-lo="leo" data-id="${r.id}" data-k="eur" value="${v(r.eur)}"><button class="lo-x" data-lo-del="leo" data-id="${r.id}" title="Togli la riga">×</button></div>`;
  const inc=k=>`<textarea class="lo-inc" data-lo-incolla="${k}" placeholder="incolla qui lo storico" title="Copia dal foglio le righe ${k==='olga'?'(data, periodo, ore, soldi)':'(data, soldi)'} e incollale qui"></textarea>`;
  const ult=L.length?L[L.length-1]:null, gg=ult?Math.round((new Date(oggiISO())-new Date(ult.data))/864e5):null;
  const olga=`<section class="tq-p lo"><h3>${ico('calendario')} Olga<small>a ore · pagati nel ${a} <b style="color:var(--inchiostro)">${euro(totO)}</b></small></h3>
    <div class="lo-tab"><div class="lo-r lo-o h"><span>data</span><span>periodo</span><span class="n">ore</span><span class="n" title="Prodotti per pulire comprati da Olga">prod.</span><span class="n">dovuto</span><span class="n">dato</span><span></span></div>
    ${Oa.length?Oa.map(riO).join(''):`<div class="lo-vuoto">Nessun pagamento nel ${a}</div>`}${O.length?'':inc('olga')}</div>
    <div class="lo-f">${st}<span title="Vale per le righe nuove">€/ora <input data-lo-tar inputmode="decimal" value="${numIt(C.tariffa)}"></span><button class="lo-add sp" data-lo-add="olga">+ ore ${loProssimo(O)}</button></div></section>`;
  const leo=`<section class="tq-p lo"><h3>${ico('calendario')} Leonilde<small>pagati nel ${a} <b style="color:var(--inchiostro)">${euro(totL)}</b></small></h3>
    <div class="lo-tab"><div class="lo-r lo-l h"><span>data</span><span></span><span class="n">€</span><span></span></div>
    ${La.length?La.map(riL).join(''):`<div class="lo-vuoto">Nessun pagamento nel ${a}</div>`}${L.length?'':inc('leo')}</div>
    <div class="lo-f">${ult?`<span>ultimo pagamento ${gg===0?'oggi':gg===1?'ieri':gg+' giorni fa'}</span>`:''}<button class="lo-add sp" data-lo-add="leo">+ pagamento</button></div></section>`;
  return `<div class="lo-due">${olga}${leo}</div>`;
}
function loData(s,vecchia){ // "25/11", "25/11/26" o "25/11/2026"
  const m=String(s).trim().match(/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?$/);if(!m)return null;
  const y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):(vecchia||oggiISO()).slice(0,4), d=y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  return isNaN(new Date(d))?null:d;
}
function loIncolla(k,txt){ // righe copiate dal foglio (colonne separate da tabulazione)
  const C=datiLO().C, dt=s=>{const m=String(s).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);if(!m)return null;const y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')};
  const righe=String(txt).split(/\r?\n/).map(l=>l.split('\t').map(x=>x.trim())).filter(c=>dt(c[0]));
  if(!righe.length){toast('Non trovo righe con una data: copia le celle dal foglio');return}
  modifica(()=>{
    if(k==='olga'){let diff=0;righe.forEach(c=>{const ore=parseNum(c[2]),pag=parseNum(c[3]);const r={id:nuovoId(),data:dt(c[0]),per:(c[1]||'').toUpperCase().replace('SETT','SET'),ore:isNaN(ore)?0:ore,t:C.tariffa,pag:isNaN(pag)?null:pag};C.olga.push(r);if(r.pag!=null)diff+=r.ore*r.t-r.pag});
      // nel foglio eravate in pari: se avete dato meno delle ore segnate era un credito di prima (es. NOV-DIC '25 −15 €)
      if(diff>0.005)C.creditoIni=Math.round(((+C.creditoIni||0)+diff)*100)/100;}
    else righe.forEach(c=>{const e=parseNum(c[1]);C.leo.push({id:nuovoId(),data:dt(c[0]),eur:isNaN(e)?0:e})});
  });
  toast(righe.length+' righe portate',true);
}
document.addEventListener('change',e=>{
  const i=e.target.closest('[data-lo]');
  if(i){const C=datiLO().C, r=C[i.dataset.lo].find(x=>x.id===+i.dataset.id), k=i.dataset.k;if(!r)return;
    // dopo il ridisegno torno sul campo dove eri andato con Tab o clic
    return setTimeout(()=>{const f=document.activeElement, dove=f&&f.dataset&&f.dataset.lo?[f.dataset.lo,f.dataset.id,f.dataset.k]:null;
    modifica(()=>{if(k==='data'){const d=loData(i.value,r.data);if(d)r.data=d;else{toast('Scrivi la data come 25/11/26');render();return}}else if(k==='per')r.per=i.value.trim().toUpperCase();
      else{const n=k==='prod'?parseSomma(i.value):parseNum(i.value);r[k]=i.value.trim()===''?(k==='pag'?null:0):(isNaN(n)?r[k]:n)}});
    if(dove){const g=document.querySelector(`[data-lo="${dove[0]}"][data-id="${dove[1]}"][data-k="${dove[2]}"]`);if(g){g.focus();g.select&&g.select()}}},0)}
  const t=e.target.closest('[data-lo-tar]');
  if(t){const n=parseNum(t.value);if(!isNaN(n)&&n>0)modifica(()=>datiLO().C.tariffa=n);else render();}
});
document.addEventListener('paste',e=>{const ta=e.target.closest&&e.target.closest('[data-lo-incolla]');if(!ta)return;e.preventDefault();loIncolla(ta.dataset.loIncolla,(e.clipboardData||window.clipboardData).getData('text'))});
document.addEventListener('click',e=>{
  const ad=e.target.closest('[data-lo-add]');
  if(ad){const {C,O,L}=datiLO(), k=ad.dataset.loAdd, oggi=oggiISO();let id;
    modifica(()=>{id=nuovoId();if(k==='olga')C.olga.push({id,data:oggi,per:loProssimo(O),ore:null,t:C.tariffa,pag:null});else C.leo.push({id,data:oggi,eur:L.length?L[L.length-1].eur:0})});
    const f=document.querySelector(`[data-lo="${k}"][data-id="${id}"][data-k="${k==='olga'?'ore':'eur'}"]`);if(f){f.focus();f.select()}return}
  const dl=e.target.closest('[data-lo-del]');
  if(dl){const k=dl.dataset.loDel,id=+dl.dataset.id;modifica(()=>{const C=datiLO().C;C[k]=C[k].filter(x=>x.id!==id)});toast('Riga tolta',true);return}
});
