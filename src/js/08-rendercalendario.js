function renderCalendario(){
  const oggi=oggiISO(), o=new Date();
  if(!UI.calM||UI.calAnno!==S.anno){UI.calAnno=S.anno;UI.calM=o.getFullYear()===S.anno?oggi.slice(0,7):`${S.anno}-01`} // cambiando anno nella barra laterale si riparte da lì
  if(0) UI.calM=o.getFullYear()===S.anno?oggi.slice(0,7):`${S.anno}-01`;
  const a=+UI.calM.slice(0,4), m=+UI.calM.slice(5,7), mm=String(m).padStart(2,'0');
  const giorni=new Date(a,m,0).getDate(), primo=(new Date(a,m-1,1).getDay()+6)%7, fest=festivi(a);
  const e0=v=>'€\u00a0'+numIt(Math.round(v)).replace(/,00$/,'');
  const mPrec=m===1?`${a-1}-12`:`${a}-${String(m-1).padStart(2,'0')}`, mSucc=m===12?`${a+1}-01`:`${a}-${String(m+1).padStart(2,'0')}`;
  const nomeM=k=>MESI[+k.slice(5,7)-1].slice(0,3);
  const nav=`<span class="spazio"></span>${UI.calM!==oggi.slice(0,7)?`<button class="btn chiaro piccolo" data-cal-vai="${oggi.slice(0,7)}">oggi</button>`:''}`; // Paolo 2/1/2027: ‹ › ai lati del mese nel titolo
  const stato=UI.calM===oggi.slice(0,7)?['in corso','corso']:UI.calM<oggi.slice(0,7)?['concluso','ok']:['in arrivo','fut'];
  const testa=`<div class="tq-testa"><h1>Calendario</h1><span class="tit-per"><button data-cal-vai="${mPrec}" title="${MESI[+mPrec.slice(5,7)-1]}">‹</button><span class="tit-periodo">${MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1)} ${a}</span><button data-cal-vai="${mSucc}" title="${MESI[+mSucc.slice(5,7)-1]}">›</button></span><span class="tq-stato ${stato[1]}">${stato[0]}</span><span class="tb-scen" title="Come in Movimenti, qui vedi tutto: anche le fatture non ancora incassate">tutte le voci, anche le previste</span>${nav}</div>`;
  // ---- sinistra: il mese ----
  const E=calEventi(`${a}-${mm}-01`,`${a}-${mm}-${giorni}`);
  const pill=x=>{const ic=x.tipo==='tas'?ico('fiscali'):x.tipo==='acc'||x.tipo==='accG'?ico('salvadanaio'):x.tipo==='ent'?ico('entrate'):'';
    const nome=x.tipo==='tas'?(x.m.cat==='inarcassa'?'Inarcassa':'F24'):x.tipo==='acc'||x.tipo==='accG'?'Revolut':x.tipo==='ent'?(x.m.fat?'fattura':'entrata'):'';
    return `<i class="cl-p ${x.tipo==='accG'?'acc':x.tipo} ${x.ok?'fatto':'prev'}" style="--pc:${x.col}" title="${esc(x.det)} · ${euro(x.eur)}${x.ok?'':' · previsto'}">${ic}${nome?`<span>${nome}</span>`:''}<b>${x.tipo==='ent'?'+\u00a0':''}${x.tipo==='acc'&&x.ok?'✓':e0(x.eur)}</b></i>`};
  let g=['lun','mar','mer','gio','ven','sab','dom'].map(s=>`<div class="cl-gs">${s}</div>`).join('');
  for(let i=0;i<primo;i++) g+='<div class="cl-d vuoto"></div>';
  for(let d=1;d<=giorni;d++){
    const iso=`${a}-${mm}-${String(d).padStart(2,'0')}`, L=E.filter(x=>x.data===iso), wd=(primo+d-1)%7;
    const fe=fest.has(iso);
    const usc=L.filter(x=>x.tipo==='spe'||x.tipo==='tas').reduce((s,x)=>s+x.eur,0);
    g+=`<div class="cl-d ${wd>4||fe?'we':''} ${iso===oggi?'oggi':''} ${iso<oggi?'passato':''}" data-giorno="${iso}" title="Clicca per vedere le voci del giorno"><div class="cl-n">${d}${iso===oggi?'<em>oggi</em>':''}${fe?'<em class="fe">festa</em>':''}${L.length>1&&usc>0.5?`<span class="cl-tot">− ${e0(usc)}</span>`:''}</div><div class="cl-pp">${L.map(pill).join('')}</div></div>`;
  }
  const som=f=>E.filter(f).reduce((s,x)=>s+x.eur,0);
  const entF=som(x=>x.tipo==='ent'&&x.ok), entP=som(x=>x.tipo==='ent'&&!x.ok), spF=som(x=>x.tipo==='spe'&&x.ok), spP=som(x=>x.tipo==='spe'&&!x.ok), tas=som(x=>x.tipo==='tas');
  const sotto=`<div class="cl-sotto"><i class="cl-p fatto" style="--pc:var(--salvia)" title="Il colore è quello della categoria"><b>fatta</b></i><i class="cl-p prev" style="--pc:var(--salvia)"><b>prevista</b></i><span class="spazio"></span>
    <span>entrate <b class="ok">${e0(entF)}</b>${entP>0.5?` + ${e0(entP)} attese`:''}</span><span>spese <b>${e0(spF)}</b>${spP>0.5?` + ${e0(spP)} previste`:''}</span>${tas>0.5?`<span>tasse <b>${e0(tas)}</b></span>`:''}</div>`;
  // ---- destra: da oggi in poi ----
  const fra=n=>{const d=new Date(o.getFullYear(),o.getMonth(),o.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const fine30=fra(30), fineA=fra(62);
  const rit=calEventi(fra(-60),fra(-1)).filter(x=>!x.ok&&x.tipo!=='acc');
  const F=calEventi(oggi,fineA).filter(x=>!x.ok||x.data===oggi);
  const p30=F.filter(x=>x.data<=fine30&&!x.ok);
  const s30=t=>p30.filter(x=>x.tipo===t).reduce((s,x)=>s+x.eur,0);
  const rev=saldoContoAl((S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT',oggi), tas30=s30('tas'), nE=p30.filter(x=>x.tipo==='ent').length;
  const kpi=(cls,ic,tit,val,sub)=>`<div class="tq-k ${cls}"><div class="tq-k-t"><span>${ico(ic)}${tit}</span></div><div class="tq-k-v">${val}</div><div class="tq-k-s">${sub}</div></div>`;
  const kp=`<div class="cl-k">${kpi('k-e','entrate','Entrano',e0(s30('ent')),nE?`${nE} ${nE===1?'incasso atteso':'incassi attesi'}`:'nessun incasso atteso')}
    ${kpi('k-s','variabili','Escono',e0(s30('spe')),`${p30.filter(x=>x.tipo==='spe').length} spese già segnate`)}
    ${kpi('k-t','fiscali','Tasse, Inarcassa',e0(tas30),tas30>0.5?(rev>=tas30-0.5?`<span class="ok">Revolut ${e0(rev)}: bastano</span>`:`<span class="no">Revolut ${e0(rev)}: mancano ${e0(tas30-rev)}</span>`):`sul Revolut ${e0(rev)}`)}</div>`;
  const GS=['dom','lun','mar','mer','gio','ven','sab'];
  const dTxt=iso=>{const d=new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10));return `${GS[d.getDay()]} ${d.getDate()} <small>${MESI3[d.getMonth()]}</small>`};
  const riga=(x,r)=>{const att=x.tipo==='acc'?`data-act="dafare" title="Si registra da Da fare"`:`data-vedi-mov="${x.m.id}" title="Clicca per aprire${x.ok?'':' e segnarla come fatta'}"`;
    return `<button class="cl-r ${x.tipo==='accG'?'acc':x.tipo}${r?' rit':''}" ${att} style="--pc:${x.col}"><span class="d">${dTxt(x.data)}</span><i class="sw"></i><span class="t">${esc(x.det)}<small>${esc(x.sub)}${x.ok?' · fatta':''}</small></span><b class="${x.tipo==='ent'?'pos':''}">${x.tipo==='ent'?'+\u00a0':''}${euro(x.eur)}${x.tipo==='acc'?'<em class="az">registra →</em>':r?'<em>è passata: fatta?</em>':''}</b></button>`};
  // gruppi: da confermare, questa settimana, settimana prossima, poi per mese
  const dow=(o.getDay()+6)%7, finSett=fra(6-dow), finSett2=fra(13-dow);
  const grp=[];
  if(rit.length) grp.push({h:'Da confermare',s:'previste con la data passata',cls:'rit',L:rit,r:1});
  const add=(h,f,s)=>{const L=F.filter(f);if(L.length)grp.push({h,s,L})};
  add('Questa settimana',x=>x.data<=finSett,`fino a domenica ${+finSett.slice(8)}`);
  add('La settimana prossima',x=>x.data>finSett&&x.data<=finSett2,'');
  const visti=new Set();F.filter(x=>x.data>finSett2).forEach(x=>visti.add(x.data.slice(0,7)));
  [...visti].sort().forEach(k=>add(`${MESI[+k.slice(5,7)-1]}${+k.slice(0,4)!==o.getFullYear()?' '+k.slice(0,4):''}`,x=>x.data>finSett2&&x.data.slice(0,7)===k,''));
  const lista=grp.map(gp=>`<div class="cl-ag-h ${gp.cls||''}">${gp.h}<small>${gp.s||''}${gp.L.length>1?` · ${gp.L.length} voci`:''}</small></div>${gp.L.map(x=>riga(x,gp.r)).join('')}`).join('')||'<p class="gr">Niente in programma nei prossimi due mesi.</p>';
  $('#main').innerHTML=`<div class="tq tb cl">${testa}
    <div class="tb-due">
      <div class="tb-meta"><div class="tq-meta-t">${MESI[m-1][0].toUpperCase()+MESI[m-1].slice(1)} giorno per giorno<small>tasse, incassi, accantonamenti e spese</small></div>
        <section class="tq-p cl-mese"><div class="cl-g">${g}</div>${sotto}</section></div>
      <div class="tb-meta dx"><div class="tq-meta-t">Cosa ti aspetta<small>da oggi ai prossimi due mesi · clic per aprire</small></div>
        <div class="tq-meta-t" style="font-size:var(--f-piccolo);margin:-4px 0 -6px"><small style="margin-left:0">nei prossimi 30 giorni</small></div>
        ${kp}
        <section class="tq-p cl-ag"><div class="cl-ag-l">${lista}<div class="cl-ag-piu" hidden></div></div></section></div>
    </div></div>`;
  requestAnimationFrame(fitCal);setTimeout(fitCal,250);if(document.fonts)document.fonts.ready.then(()=>requestAnimationFrame(fitCal));
}
function fitCal(){ // niente barre: nelle caselle e nella lista si vede quello che ci sta, il resto è "+ N"
  document.querySelectorAll('.cl-d .cl-pp').forEach(pp=>{
    pp.querySelectorAll('.cl-piu').forEach(e=>e.remove());const P=[...pp.children];P.forEach(e=>e.hidden=false);
    const lim=pp.parentElement.getBoundingClientRect().bottom-3;
    if(!P.length||P[P.length-1].getBoundingClientRect().bottom<=lim) return;
    let k=P.length;while(k>0&&P[k-1].getBoundingClientRect().bottom>lim-13){k--;P[k].hidden=true}
    for(let i=k;i<P.length;i++)P[i].hidden=true;
    const s=document.createElement('span');s.className='cl-piu';s.textContent=`+ ${P.length-k} altr${P.length-k===1?'a':'e'}`;pp.appendChild(s);
  });
  const box=document.querySelector('.cl-ag-l');if(!box)return;
  const piu=box.querySelector('.cl-ag-piu'), R=[...box.querySelectorAll('.cl-r,.cl-ag-h')];R.forEach(e=>e.hidden=false);piu.hidden=true;
  const sec=box.parentElement, lim=Math.min(box.getBoundingClientRect().bottom,sec.getBoundingClientRect().bottom-parseFloat(getComputedStyle(sec).paddingBottom)-2);
  if(!R.length||R[R.length-1].getBoundingClientRect().bottom<=lim) return;
  piu.hidden=false;const lim2=lim-piu.getBoundingClientRect().height-2;let n=0;
  for(let i=R.length-1;i>=0;i--){if(R[i].getBoundingClientRect().bottom>lim2){R[i].hidden=true;if(R[i].classList.contains('cl-r'))n++}else break}
  // non lasciare un titolo di gruppo da solo in fondo
  for(let i=R.length-1;i>=0;i--){if(!R[i].hidden){if(R[i].classList.contains('cl-ag-h'))R[i].hidden=true;break}}
  piu.textContent=`+ altre ${n} voci più avanti: le vedi spostando il calendario sui mesi dopo`;
}
document.addEventListener('click',e=>{
  const v=e.target.closest('[data-cal-vai]');if(v){UI.calM=v.dataset.calVai;salvaUI();renderCalendario();adattaTesti();return}
});
window.addEventListener('resize',()=>{if(UI.pagina==='calendario')requestAnimationFrame(fitCal)});
function tbtRighe(a,q){const e=v=>'€\u00a0'+numIt(Math.round(v)).replace(/,00$/,''), T=((S.impostazioni.tetto||{})[a])||{base:null,m:{}}, n=v=>v!=null?numIt(v).replace(/,00$/,''):'';
  return `<div class="tbr h"><span></span><span>stipendio − fisse</span><span>budget del mese</span><span></span></div>`+[q*3-2,q*3-1,q*3].map(m=>{const P=budStip(a,m), d=P.T!=null&&P.completo?P.T-Math.max(0,P.base):null;
    return `<div class="tbr"><b>${MESI[m-1]}</b><span>${P.completo?`${e(P.stip)} − ${e(P.fisse)} = <b>${e(P.base)}</b>`:'manca il trim. prima'}</span><span class="dp-eur">€<input data-tetto-m="${a}-${m}" value="${n(T.m&&T.m[m]!=null?T.m[m]:null)}" placeholder="${n(T.base)||'—'}" inputmode="decimal"></span>
    <span class="esito ${d==null?'':d>0.5?(P.troppo?'no':'r'):'v'}"${P.troppo?` title="Risparmio dell'anno finora: ${e(Math.max(0,P.risp))}"`:''}>${d==null?'':d>0.5?e(d)+' dai risparmi':d<-0.5?'metti via '+e(-d):'pari'}</span></div>`}).join('')}
function apriTettoTrim(a,q){ // Paolo 13/11: il tetto si fissa anche dal Trimestre (stessi dati di Impostazioni)
  const T=((S.impostazioni.tetto||{})[a])||{base:null,m:{}}, ms=[q*3-2,q*3-1,q*3];
  const n=v=>v!=null?numIt(v).replace(/,00$/,''):'';
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra tbt-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Budget per le variabili</h3>
    <p class="aiuto">Dallo stipendio, tolte le spese fisse, ti resta una cifra per le <b>variabili</b>. Se fissi un budget <b>più alto</b>, la differenza la prendi <b>dai risparmi</b>; se lo fissi <b>più basso</b>, la differenza la <b>metti via</b>. Le spese di coppia (DA DIVIDERE) restano fuori. È lo stesso budget di Impostazioni.</p>
    <label class="tbt-base">Budget di base del ${a}<span class="dp-eur">€<input data-tetto="${a}" value="${n(T.base)}" placeholder="nessuno" inputmode="decimal"></span></label>
    <div class="tbt-sub">Nel ${ROMANI[q-1]} trim ${a} un mese diverso? <small>(vuoto = come sopra)</small></div>
    <div class="tbt-righe" data-a="${a}" data-q="${q}">${tbtRighe(a,q)}</div>
    <div class="azioni"><button class="btn" data-act="chiudi">Fatto</button></div>
  </div></div>`;
  const i=$('.tbt-fin [data-tetto]');if(i)i.focus();
}
document.addEventListener('click',e=>{
  const ac=e.target.closest('[data-tb-acc]');
  if(ac){const [pa,pq]=ac.dataset.tbPer.split('-').map(Number);apriMovimento(null,'giro');
    const rev=(S.conti.find(c=>c.tipo==='salvadanaio')||{}).id||'REVOLUT';
    Object.assign(bozza,{imp:+ac.dataset.tbAcc,conto:'CONTO',verso:rev,ok:true,det:`ACCANTONAMENTO ${ROMANI[pq-1]} TRIM ${pa}`,per:{a:pa,mesi:[pq*3-2,pq*3-1,pq*3]}});disegnaFinestra();return}
  const tt=e.target.closest('[data-tb-tet]');
  if(tt){const [ta,tq]=tt.dataset.tbTet.split('-').map(Number);apriTettoTrim(ta,tq)}
});
function pareggiaTrim(){ // Paolo 13/11: le due metà finiscono alla stessa riga, senza vuoti
  const due=document.querySelector('.tb-due'); if(!due) return;
  const [L,R]=due.querySelectorAll('.tb-meta'); if(!L||!R) return;
  // Paolo 13/11: i due box in basso (spese cambiate | mese per mese) partono e finiscono alla stessa riga
  const bL=L.querySelector(':scope>section:last-child'), bR=R.querySelector(':scope>section:last-child');
  if(!bL||!bR) return;
  bL.style.height=bR.style.height='';
  due.classList.add('misura');
  const h=Math.max(bL.offsetHeight,bR.offsetHeight);
  due.classList.remove('misura');
  if(getComputedStyle(due).gridTemplateColumns.split(' ').length<2) return;
  bL.style.height=bR.style.height=h+'px';
}