function renderContiRisparmi(){
  const a=S.anno, D=datiConti(a), e0=v=>'€\u00a0'+numIt(Math.round(v)).replace(/,00$/,''), n0=v=>numIt(Math.round(v)).replace(/,00$/,'');
  const sg=v=>(v<-0.5?'−\u00a0':'+\u00a0')+e0(Math.abs(v)).replace('€\u00a0','€\u00a0');
  const totOggi=D.tot(D.oggi), totIni=D.tot(D.ini), totFine=D.tot(D.fine);
  const mesiFondo=D.mediaMese>0.5?D.oggi.dep/D.mediaMese:null;
  // ===== sinistra: un conto per riga =====
  const col=c=>c&&c.colore||'#e2dccd';
  const spark=(key,c)=>{const pts=D.serie.map(s=>s[key]), mn=Math.min(0,...pts), mx=Math.max(...pts,1), X=i=>i/12*100, Y=v=>92-(v-mn)/(mx-mn||1)*84;
    const P=arr=>arr.map((i,j)=>(j?'L':'M')+X(i).toFixed(1)+','+Y(pts[i]).toFixed(1)).join('');
    const re=[],st=[];for(let i=0;i<=12;i++){if(i<=D.mOra)re.push(i);if(i>=D.mOra)st.push(i)}
    return `<svg class="cr-sp" viewBox="0 0 100 100" preserveAspectRatio="none" style="--c:${col(c)}">${mn<0?`<line x1="0" x2="100" y1="${Y(0)}" y2="${Y(0)}" class="z"/>`:''}<path d="${P(re)}L${X(re[re.length-1])},100L0,100Z" class="a"/><path d="${P(re)}" class="l"/>${st.length>1?`<path d="${P(st)}" class="l pr"/>`:''}${pts.map((v,i)=>`<rect x="${X(i-0.5)}" y="0" width="${100/12}" height="100" class="hv"><title>${i?'fine '+MESI[i-1]:'1° gennaio'}${i>D.mOra?' (previsto)':''}: ${euro(v)}</title></rect>`).join('')}</svg>`};
  const prox=D.uscRev.slice(0,3).map(x=>`<span title="${esc(x.det||'')}">${dataIt(x.data).slice(0,5)} ${e0(x.eur)}</span>`).join(' · ');
  const revNeg=D.minRev&&D.minRev.v<-0.5;
  const P27=(()=>{const N=a+1, o={t:{}};let PV=null;try{PV=datiPrevisione(a,pvVaX(N))}catch(e){}
    const vaF=vaFatture(a), acc26=vaF?vaF.acc:0, spost=S.movimenti.filter(x=>annoDi(x.data)===a&&x.giro&&D.rev&&x.verso===D.rev.id&&!dalMese(x)).reduce((s,x)=>s+x.eur,0), daRev=Math.max(0,acc26-spost);
    const conEnt=PV&&PV.lordo>0.5;
    if(conEnt){const sT=v=>v.reduce((s,x)=>s+x,0), sp=sT(PV.fisse)+sT(PV.vari);
      o.uni=D.fine.uni-daRev+PV.netto-sp;o.t.uni=`fine ${a} − accantonamento ${a} ancora da spostare ${e0(daRev)} + netto ${N} ${e0(PV.netto)} − spese ${N} ${e0(sp)} (dalla Previsione)`;
      o.rev=PV.acc26+PV.acc-PV.tFis-PV.tAtt;o.t.rev=`fine ${a} ${e0(PV.acc26)} (${revPartenzaTesto(PV.R0,a)}) + accantonamento ${N} ${e0(PV.acc)} − Inarcassa e tasse ${N} ${e0(PV.tFis)} − spese per attività ${N} ${e0(PV.tAtt)}`}
    else{o.uni=null;o.rev=null}
    if(D.dep){const I=infoDeposito(D.dep,a), t=I.t||0;o.dep=D.fine.dep*(1+t/100);o.t.dep=`fine ${a} + interessi al ${String(t).replace('.',',')}% per un anno, senza nuovi versamenti`}else o.dep=0;
    const L=D.DC.L, ult=re=>{const l=L.filter(c=>re.test((c.cat+' '+c.ogg).toUpperCase()));return l.length?l[l.length-1]:null};
    const mutuo=+((ult(/MUTUO/)||{}).add||0), canone=+((ult(/CANONE/)||{}).add||0), bollo=L.filter(c=>/BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add||0),0);
    const extra0=L.filter(c=>+c.add&&!/MUTUO|CANONE|BOLLO/.test(c.cat.toUpperCase())).reduce((s,c)=>s+(+c.add),0), vers=UI.coiVers!=null?UI.coiVers:+((ult(/BONIFICO PAOLO/)||{}).acc||0), extra=UI.coiExtra!=null?UI.coiExtra:Math.round(extra0/10)*10;
    const annuo=vers*2*12-(mutuo+canone)*12-bollo-extra;o.annuo=annuo;o.PV=PV;o.coi=D.fine.coi+annuo*D.q;o.t.coi=`come nella pagina Conto cointestato: + ${e0(annuo)} all'anno sul conto intero, la tua metà`;
    o.tot=o.uni==null||o.rev==null?null:o.uni+o.rev+o.dep+o.coi;
    o.spiega=conEnt?'Stima a fine '+N+': entrate e spese dalla Previsione, interessi del deposito, risparmi del cointestato':'Per Unicredit e Revolut servono le entrate '+N+' nella pagina Previsione';return o})();
  const righe=[
    {key:'uni',c:D.uni,ic:'conto',nome:D.uni.nome,ruolo:'per vivere',fr:[D.carteOra>0.5?`<span title="Spese con le carte di ${MESI[D.mOra-1]}: si addebitano il mese dopo, sono già tolte dal saldo">carte da addebitare <b>${e0(D.carteOra)}</b></span>`:'carte già addebitate']},
    D.rev&&{key:'rev',c:D.rev,ic:'salvadanaio',nome:D.rev.nome,ruolo:'per tasse e Inarcassa',neg:revNeg,fr:D.uscRev.length?[`da pagare <b>${e0(D.uscRev.reduce((s,x)=>s+x.eur,0))}</b>`,`${prox}${D.uscRev.length>3?' …':''}`,revNeg?`<span class="no">a ${MESI[D.minRev.k-1]} va sotto di ${e0(-D.minRev.v)}</span>`:''].filter(Boolean):['nessuna uscita prevista']},
    D.dep&&(()=>{const I=infoDeposito(D.dep,a), e2=v=>euro(v);return {key:'dep',c:D.dep,ic:'deposito',nome:D.dep.nome,ruolo:'risparmi'+(I.t!=null?` · tasso ${String(I.t).replace('.',',')}%`:''),fr:[`versati nel ${a} <b>${e0(D.entrDep)}</b>`,`interessi <b>${e2(I.int)}</b>${I.stima>0.5?` <span title="Stima con il tasso attuale fino al 31/12">(+ circa ${e0(I.stima)} entro fine anno)</span>`:''}`,`<button class="dp-btn ${I.daAgg?'da':''}" data-dep-agg="${esc(D.dep.id)}" title="${I.ult?'Ultimo aggiornamento '+dataIt(I.ult):'Mai aggiornato'}">${I.daAgg?'⟳ aggiorna':'⟳'}</button>`]}})(),
    {key:'coi',c:D.DC.coi,ic:'cointestato',nome:D.DC.coi.nome||'Cointestato',ruolo:'casa · la tua metà',fr:[`conto intero <b>${e0(D.DC.saldoOggi)}</b>`,`tua metà <b>+ ${e0((D.fine.coi-D.ini.coi)/12)}</b> al mese`],pag:'cointestato'}].filter(Boolean);
  // ===== Paolo 25/12/2026: resta solo la tabella dei conti; tolti Quanto metti da parte e Quando ci arrivo (per un desiderio c'è Posso permettermelo?) =====
  const sgn=v=>v==null?'–':Math.abs(v)<0.5?'0':(v<0?'−\u00a0':'+\u00a0')+n0(Math.abs(v)), em=v=>(v<-0.5?'−\u00a0':'')+'€\u00a0'+n0(Math.abs(v));
  // --- conti: colonnine mese per mese
  const P=D.serie.filter(s=>s.k>=1&&!s.dopo).map(s=>s.k===12?{...s,...D.fine}:s);
  const colonne=(r)=>{const v=P.map(s=>r.key==='__tot'?D.tot(s):s[r.key]||0), mx=Math.max(...v.map(Math.abs),1), c=col(r.c);
    return `<span class="cr4-colc"><span class="cr4-cols">${P.map((s,j)=>`<i class="${s.stima?'fut':''} ${s.k===D.mOra?'ora':''} ${v[j]<0?'neg':''}" style="height:${Math.max(4,Math.abs(v[j])/mx*100)}%;background:${v[j]<0?'var(--rosso)':c}" title="${MESI[s.k-1]}${s.stima?' (previsto)':''}: ${euro(v[j])}"></i>`).join('')}</span></span>`};
  // Paolo 18/12: i conti a colonne come la pagina Trimestri (un conto per colonna, le stesse domande per riga)
  const mesiFondoT=mesiFondo==null?'':String(Math.round(mesiFondo*10)/10).replace('.',',');
  const sub0={uni:righe[0].fr[0],rev:D.rev&&D.uscRev.length?`da pagare <b>${e0(D.uscRev.reduce((s,x)=>s+x.eur,0))}</b>`:'nessuna uscita prevista',
    dep:D.dep?`${mesiFondoT?`<span title="Spese di tutti i giorni (fisse e variabili da Unicredit), media dei mesi chiusi: ${e0(D.mediaMese)} al mese">copre <b>${mesiFondoT} mesi</b></span> · `:''}${righe.find(r=>r.key==='dep').fr[2]}`:'',
    coi:`conto intero <b>${e0(D.DC.saldoOggi)}</b>`};
  const subFine={dep:D.dep?righe.find(r=>r.key==='dep').fr[1]:'',rev:revNeg?`<span class="neg">a ${MESI[D.minRev.k-1]} va sotto di ${e0(-D.minRev.v)}</span>`:''};
  const sub27={uni:'netto − spese',rev:'accantonato − tasse',dep:'solo interessi',coi:'con i risparmi'}; // 18/12: corte, una riga; il calcolo intero è nel suggerimento
  const dfT=(df)=>Math.abs(df)<0.5?'uguale a oggi':`<span class="${df<0?'neg':'pos'}">${sgn(df)}</span> rispetto a oggi`;
  const cols=[...righe.map(r=>({...r,dot:col(r.c)})),{key:'tot',nome:'In tutto',ruolo:'conti e metà cointestato',tot:true}];
  const V=(r,o)=>r.tot?D.tot(o):o[r.key];
  // Paolo 25/12: tolto "Più basso"; righe in ordine di tempo: oggi, da inizio anno, entrate e uscite, fine anno, mese per mese, anno dopo
  const fatti=x=>annoDi(x.data)===a&&x.ok&&x.data<=D.oggiS;
  const flusso=(ids)=>{let e=0,u=0;for(const x of S.movimenti){if(!fatti(x))continue;
      if(x.giro){const da=ids.includes(x.conto), ve=ids.includes(x.verso);if(da&&ve)continue;if(ve)e+=x.eur;if(da)u+=x.eur}
      else if(ids.includes(x.conto)){if(x.eur<0)e-=x.eur;else u+=x.eur}}return {e,u}};
  const FL={uni:flusso([D.uni.id,...D.carte.map(c=>c.id)]),rev:D.rev?flusso([D.rev.id]):null,dep:D.dep?flusso([D.dep.id]):null};
  {const okC=D.DC.L.filter(c=>okCoi(c));FL.coi={e:okC.reduce((t,c)=>t+(+c.acc||0),0)*D.q,u:okC.reduce((t,c)=>t+(+c.add||0),0)*D.q}}
  {const mie=[D.uni.id,...D.carte.map(c=>c.id),D.rev&&D.rev.id,D.dep&&D.dep.id].filter(Boolean);let e=0,u=0;
    for(const x of S.movimenti){if(!fatti(x)||x.giro||!mie.includes(x.conto))continue;if(x.eur<0)e-=x.eur;else u+=x.eur}FL.tot={e,u}}
  const flT={uni:'conto e carte, giroconti compresi',rev:'giroconti compresi',dep:'versamenti, prelievi e interessi',coi:'la tua metà dei versamenti e delle spese',tot:'Unicredit, carte, Revolut e deposito, senza i giroconti tra i tuoi conti'};
  const ROWS=[['oggi','Oggi','saldo con i movimenti fatti'],['ini','Da inizio anno','quanto è cambiato'],['fl','Entrate e uscite','fatte finora nel '+a],['fine','Fine '+a,pvBase()==='prev'?'con entrate e spese previste':'con le spese previste'],['mm','Mese per mese','saldo a fine mese'],['p27','Fine '+(a+1),'stima dalla Previsione']];
  let g='<div></div>'+cols.map(r=>`<div class="t4-h ${r.tot?'anno':''} ${r.pag?'cl':''}" ${r.pag?`data-pag="${r.pag}" title="Apri la pagina del conto"`:''}><b title="${esc(r.nome)}">${r.dot?`<i class="cr5-dot" style="background:${r.dot}"></i>`:''}<span>${esc(r.nome)}</span></b><small>${esc(r.ruolo).replace(/&amp;middot;|·/g,'·')}</small></div>`).join('');
  ROWS.forEach(([id,n,sub],i)=>{const last=i===ROWS.length-1?' last':'';g+=`<div class="t4-l" title="${sub}"><b>${n}</b></div>`; // Paolo 2/1/2027: spiegazione nel suggerimento
    cols.forEach(r=>{let c='';
      if(id==='oggi')c=`<div class="v ${V(r,D.oggi)<-0.5?'neg':''}">${em(V(r,D.oggi))}</div><div class="s">${r.tot?(D.dep?`di cui sul deposito <b>${e0(D.oggi.dep)}</b>`:''):sub0[r.key]||''}</div>`;
      if(id==='ini'){const i0=V(r,D.ini), df=V(r,D.oggi)-i0;c=`<div class="v ${df<-0.5?'neg':df>0.5?'pos':''}">${Math.abs(df)<0.5?'uguale':sg(df)}</div><div class="s">al 1° gennaio ${em(i0)}</div>`}
      if(id==='fl'){const f=FL[r.tot?'tot':r.key];c=f?`<div class="cr5-fl" title="${esc(flT[r.tot?'tot':r.key])}"><span><small>entrate</small><b class="pos">+ ${n0(f.e)}</b></span><span><small>uscite</small><b class="neg">− ${n0(f.u)}</b></span></div>`:''}
      if(id==='fine')c=`<div class="v ${V(r,D.fine)<-0.5?'neg':''}">${em(V(r,D.fine))}</div><div class="s">${subFine[r.key]&&Math.abs(V(r,D.fine)-V(r,D.oggi))<0.5?subFine[r.key]:dfT(V(r,D.fine)-V(r,D.oggi))+(subFine[r.key]?'<br>'+subFine[r.key]:'')}</div>`;
      if(id==='mm')c=colonne(r.tot?{key:'__tot',c:{colore:'var(--inchiostro)'}}:r);
      if(id==='p27'){const v=r.tot?P27.tot:P27[r.key];c=`<div class="v">${v==null?'—':em(v)}</div><div class="s" title="${esc(r.tot?P27.spiega:P27.t[r.key]||'')}">${r.tot?(v==null?'servono le entrate '+(a+1):'stima'):(v==null?'servono le entrate '+(a+1):sub27[r.key])}</div>`}
      g+=`<div class="t4-c${r.tot?' anno':''}${id==='p27'?' fut':''}${id==='mm'?' cr5-mm':''}${last}">${c}</div>`})});
  $('#main').innerHTML=`<div class="t4 cr5" data-no-adatta>
    <div class="tq-testa"><h1>Conti e risparmi ${a}</h1></div>
    <div class="t4-g cr5-g">${g}</div>
  </div>`;
}
/* ---- Deposito: saldo aggiornato a mano una volta al mese, interessi automatici (Paolo 12/11) ---- */
function catInteressi(){if(!S.categorie.some(c=>c.id==='interessi'))S.categorie.push({id:'interessi',nome:'interessi del deposito',gruppo:'entrate',colore:'#cbe6c7',bolla:''});return 'interessi'}
function saldoContoAl(id,iso){ // saldo di un conto (non carta) alla fine del giorno iso, con i soli movimenti fatti
  const a=annoDi(iso);let s=+(saldiIni(a)[id])||0;
  for(const x of S.movimenti){if(annoDi(x.data)!==a||x.data>iso||!x.ok)continue;
    if(x.giro){if(x.verso===id)s+=x.eur;if(x.conto===id)s-=x.eur}else if(x.conto===id)s-=x.eur}
  return r2(s);
}
function tassoAl(c,iso){const l=(c.tassi||[]).filter(t=>t.dal<=iso).sort((x,y)=>x.dal<y.dal?-1:1);return l.length?l[l.length-1].t:((c.tassi||[])[0]||{}).t??null}
function infoDeposito(c,a){
  const oggi=oggiISO(), aggL=S.movimenti.filter(x=>x.conto===c.id&&x.aggSaldo).sort((x,y)=>x.data<y.data?-1:1);
  const ult=aggL.length?aggL[aggL.length-1].data:(c.ultAgg||null);
  const int=S.movimenti.filter(x=>x.conto===c.id&&x.cat==='interessi'&&annoDi(x.data)===a&&x.ok).reduce((s,x)=>s-x.eur,0);
  const t=tassoAl(c,oggi), saldo=saldoContoAl(c.id,oggi>`${a}-12-31`?`${a}-12-31`:oggi);
  const fine=new Date(a,11,31), gg=Math.max(0,Math.round((fine-new Date())/864e5));
  const stima=t!=null&&annoDi(oggi)===a?saldo*t/100*gg/365:0;
  const daAgg=annoDi(oggi)===a&&(!ult||ult<oggi.slice(0,8)+'01');
  return {ult,int,t,stima,daAgg,saldo};
}
function mesiDeposito(c){ // il 1° di ogni mese (dal primo mese con soldi sul deposito fino a oggi) + gli altri giorni già aggiornati
  const oggi=oggiISO(), a=annoDi(oggi), agg=S.movimenti.filter(x=>x.conto===c.id&&x.aggSaldo&&annoDi(x.data)===a), out=[];
  for(let m=1;m<=12;m++){const d=`${a}-${String(m).padStart(2,'0')}-01`; if(d>oggi)break;
    if(!out.length&&!agg.some(x=>x.data<=d)&&Math.abs(saldoContoAl(c.id,d))<0.005)continue;
    out.push(d)}
  for(const x of agg)if(!out.includes(x.data))out.push(x.data);
  return out.sort().map(d=>({d,mov:agg.find(x=>x.data===d)}));
}
function apriAggDeposito(id){
  const c=S.conti.find(x=>x.id===id); if(!c) return;
  const oggi=oggiISO(), t=tassoAl(c,oggi), M=mesiDeposito(c);
  const riga=(d,mov,altra)=>`<div class="r" data-dp-r="${altra?'':d}">${altra?`<span><input class="dp-d" value="" placeholder="gg/mm/aaaa" data-sd-fmt="gma" autocomplete="off" title="Un altro giorno"></span>`:`<span>${d.slice(8)==='01'?'1°':+d.slice(8)} ${MESI[+d.slice(5,7)-1]}</span>`}<span class="n dp-app"></span><span class="dp-eur">€<input class="dp-v" inputmode="decimal" value="${mov?numIt(saldoContoAl(c.id,d)):''}" placeholder="${altra?'saldo':'saldo al 1°'}"></span><span class="n dp-int"></span></div>`;
  $('#modale').innerHTML=`<div class="velo" data-act="chiudi-velo"><div class="finestra dp-fin" role="dialog" aria-modal="true"><button type="button" class="fin-x" data-act="chiudi" title="Chiudi" aria-label="Chiudi">✕</button>
    <h3>Aggiorna il saldo di ${esc(c.nome)}</h3>
    <p class="aiuto">Il 1° di ogni mese scrivi il saldo che vedi sul conto. La differenza con il saldo che conosce l'app viene registrata come <b>interessi</b> del mese prima: un movimento sul deposito, fuori da spese ed entrate. Le righe già scritte si possono correggere.</p>
    <label class="dp-tl">Tasso annuo <span class="dp-eur"><input id="dp-tasso" inputmode="decimal" value="${t==null?'':String(t).replace('.',',')}" placeholder="1,44">%</span>${(c.tassi||[]).length>1?`<small>${(c.tassi||[]).slice().sort((x,y)=>x.dal<y.dal?-1:1).map(x=>`${String(x.t).replace('.',',')}% dal ${dataIt(x.dal)}`).join(' · ')}</small>`:''}</label>
    <div class="dp-tab"><div class="r h"><span>saldo al</span><span class="n">nell'app</span><span>sul conto</span><span class="n">interessi</span></div>
      ${M.map(x=>riga(x.d,x.mov)).join('')}${riga('',null,true)}
      <div class="r tot"><span>Interessi ${annoDi(oggi)}</span><span></span><span></span><span class="n" id="dp-tot"></span></div></div>
    <div class="azioni"><button class="btn chiaro" data-act="chiudi">Annulla</button><button class="btn" data-dp-salva="${esc(c.id)}">Salva</button></div>
  </div></div>`;
  aggiornaDpConto(c.id);const v=[...document.querySelectorAll('.dp-tab .dp-v')].find(x=>!x.value);if(v)v.focus();
}
function righeDp(){return [...document.querySelectorAll('.dp-tab .r[data-dp-r]')].map(r=>{const d=r.dataset.dpR||parseData((r.querySelector('.dp-d')||{}).value||'')||'', tx=r.querySelector('.dp-v').value.trim();return {r,d,tx,v:tx?parseNum(tx):NaN}})}
function calcolaDp(id){ // simula le righe in ordine: ogni riga sostituisce l'eventuale aggiornamento già fatto in quella data
  const L=righeDp().filter(x=>x.d).sort((x,y)=>x.d<y.d?-1:1), base=S.movimenti.filter(x=>!(x.conto===id&&x.aggSaldo&&L.some(l=>l.d===x.data&&l.tx)));
  const salvo=S.movimenti;S.movimenti=base.slice();const out=[];
  try{for(const l of L){const app=saldoContoAl(id,l.d);let diff=null;
    if(l.tx&&!isNaN(l.v)){diff=r2(l.v-app);S.movimenti.push({conto:id,data:l.d,eur:-diff,ok:true,aggSaldo:true})}
    out.push({...l,app,diff})}}finally{S.movimenti=salvo}
  return out;
}
function aggiornaDpConto(id){
  if(!$('.dp-tab'))return;const C=calcolaDp(id), a=annoDi(oggiISO());
  for(const x of righeDp()){const c=C.find(y=>y.r===x.r);x.r.querySelector('.dp-app').textContent=c?euro(c.app):'';
    const el=x.r.querySelector('.dp-int');el.className='n dp-int '+(c&&c.diff!=null?(c.diff<0?'neg':'pos'):'');el.textContent=c&&c.diff!=null?(c.diff<0?'−\u00a0':'+\u00a0')+euro(Math.abs(c.diff)):''}
  const giaPrima=S.movimenti.filter(x=>x.conto===id&&x.cat==='interessi'&&annoDi(x.data)===a&&x.ok&&!C.some(c=>c.tx&&c.d===x.data)).reduce((s,x)=>s-x.eur,0);
  const tot=giaPrima+C.filter(c=>c.diff!=null&&annoDi(c.d)===a).reduce((s,c)=>s+c.diff,0);
  $('#dp-tot').textContent=(tot<0?'−\u00a0':'+\u00a0')+euro(Math.abs(tot));
}
document.addEventListener('input',e=>{if(e.target.closest('.dp-fin')){const b=$('[data-dp-salva]');if(b)aggiornaDpConto(b.dataset.dpSalva)}});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-dep-agg]');if(a){e.preventDefault();e.stopPropagation();apriAggDeposito(a.dataset.depAgg);return}
  const s=e.target.closest('[data-dp-salva]');if(!s)return;
  const id=s.dataset.dpSalva, c=S.conti.find(x=>x.id===id), tt=$('#dp-tasso').value.trim(), t=tt?parseNum(tt):null;
  if(tt&&isNaN(t)){toast('Controlla il tasso');$('#dp-tasso').focus();return}
  const R=righeDp();
  const bad=R.find(x=>x.tx&&isNaN(x.v));if(bad){toast('Controlla il saldo');bad.r.querySelector('.dp-v').focus();return}
  const altra=R.find(x=>!x.r.dataset.dpR);if(altra&&altra.tx&&!altra.d){toast('Scegli la data della riga in fondo');return}
  const C=calcolaDp(id).filter(x=>x.tx);
  if(!C.length&&(t==null||tassoAl(c,oggiISO())===t)){chiudi();return}
  let n=0,tot=0;
  modifica(()=>{
    if(t!=null&&tassoAl(c,oggiISO())!==t){const dal=C.length?C[C.length-1].d:oggiISO();c.tassi=(c.tassi||[]).filter(x=>x.dal!==dal);c.tassi.push({dal,t})}
    for(const x of C){
      const vecchio=S.movimenti.find(m=>m.conto===id&&m.aggSaldo&&m.data===x.d);
      if(vecchio){if(Math.abs(-vecchio.eur-x.diff)<0.005)continue;S.movimenti=S.movimenti.filter(m=>m!==vecchio)}
      S.movimenti.push({id:nuovoId(),data:x.d,det:'INTERESSI '+c.nome.toUpperCase()+' FINO AL '+dataIt(x.d),ok:true,eur:-x.diff,cat:catInteressi(),conto:id,nota:'',rip:false,aggSaldo:true});
      n++;tot+=x.diff;
    }
    if(C.length){const u=C[C.length-1].d;if(!c.ultAgg||u>c.ultAgg)c.ultAgg=u}
  });
  chiudi();toast(n?`Registrati ${n===1?'gli':''} interessi${n>1?` di ${n} mesi`:''}: ${tot<0?'−\u00a0':'+\u00a0'}${euro(Math.abs(tot))}`:'Salvato',true);
},true);

document.addEventListener('click',e=>{const b=e.target.closest('[data-cr-base]');if(!b)return;e.stopPropagation();UI.prevBase=b.dataset.crBase;salvaUI();render()},true);
/* ---- Riepilogo fiscale (come Foglio20 e ANNUARIO CONTRIBUTI) ---- */
function vaFatture(a){const L=S.fatture.filter(f=>annoDi(f.data)===a);return L.length?{va:L.reduce((s,f)=>s+calcFattura(f).conBollo,0),inc:datiFatture(a).filter(x=>x.inc).reduce((s,x)=>s+x.c.conBollo,0),n:L.length,lordo:L.reduce((s,f)=>s+calcFattura(f).lordo,0),acc:L.reduce((s,f)=>s+calcFattura(f).accant,0)}:null}
let FIS_OVR=null; // {va:{anno:volume}, min:{anno:fattore}}: usato dall'Annuario per incassato/previsto e la stima dell'anno dopo
function fiscoAnno(a,prof=0,vaX=null){
  const d=(S.fiscale||{})[a]; if(!d||prof>12) return null;
  const ov=FIS_OVR||{}, o=d.o||{}, VF=vaFatture(a), va=vaX!=null?vaX:(ov.va&&ov.va[a]!=null)?ov.va[a]:VF?VF.va:(+d.va||0), red=va*(S.impostazioni.aliquote.reddito||0.78);
  const dp=(S.fiscale||{})[a-1], fm=ov.min&&ov.min[a]&&dp?ov.min[a]:null;
  const sm=fm?((+dp.s1||0)+(+dp.s2||0))*fm:(+d.s1||0)+(+d.s2||0), im=fm?((+dp.i1||0)+(+dp.i2||0))*fm:(+d.i1||0)+(+d.i2||0), mt=(+d.m1||0)+(+d.m2||0), minimi=sm+im+mt;
  const congS=o.congS!=null?o.congS:Math.max(0,red*d.aS-sm), congI=o.congI!=null?o.congI:Math.max(0,va*0.04-im);
  const P=fiscoAnno(a-1,prof+1);
  const lm035=o.lm035!=null?o.lm035:sm+mt+(P?P.congS:0);
  const lm036=red-lm035, imposta=Math.max(0,lm036)*d.aI, /* Paolo 2/1/2027: con reddito netto negativo (gennaio, nessuna fattura) l'imposta è zero, non negativa */ acconti=P?P.imposta:0, saldo=imposta-acconti;
  // nell'anno dopo: F24 di giugno = saldo + 1° acconto (metà imposta), F24 di novembre = 2° acconto
  const rate=(+d.rate||1)>1?+d.rate:1, intCong=rate>1?(congS+congI)*(d.rateInt??0.01):0;
  return {a,d,VF,va,red,sm,im,mt,minimi,congS,congI,cong:congS+congI,rate,intCong,contributi:minimi+congS+congI,inarcassa:minimi+congS+congI+intCong,lm035,lm036,imposta,acconti,saldo,
    giugno:saldo+imposta/2,novembre:imposta/2,tasseDopo:saldo+imposta,stima:!!o.stima};
}
// Pagamenti Inarcassa e F24 previsti per l'anno Y, calcolati dai dati fiscali (si aggiornano finché non li spunti)
function pagamentiFisc(Y,va1){
  const F=S.fiscale||{}, d=F[Y]||F[Y-1]; if(!d) return [];
  const vp=y=>F[y]&&F[y].vaPrev!=null?+F[y].vaPrev:null, P1=fiscoAnno(Y-1,0,va1!=null?va1:vp(Y-1)), P2=fiscoAnno(Y-2,0,vp(Y-2)), L=[], r=v=>Math.round(v*100)/100;
  const add=(k,data,det,cat,v)=>{if(v>0.005)L.push({k,data:`${Y}-${data}`,det,cat,eur:r(v)})};
  add('inaI','06-30',`INARCASSA RATA I MINIMI ${Y}`,'inarcassa',(+d.s1||0)+(+d.i1||0)+(+d.m1||0));
  add('inaII','09-30',`INARCASSA RATA II MINIMI ${Y}`,'inarcassa',(+d.s2||0)+(+d.i2||0)+(+d.m2||0));
  if(P1&&P1.rate===1) add('cong','12-31',`INARCASSA CONGUAGLIO ${Y-1}`,'inarcassa',P1.cong);
  if(P2&&P2.rate>1) [['03-31',1],['07-31',2],['11-30',3]].slice(0,Math.min(3,P2.rate)).forEach(([g,n])=>add('congR'+n,g,`INARCASSA CONGUAGLIO ${Y-2} RATA ${n}/${P2.rate}`,'inarcassa',(P2.cong+P2.intCong)/P2.rate));
  if(P1){add('f24g','06-30',`F24 SALDO ${Y-1} + 1° ACCONTO ${Y}`,'tasse stato',P1.giugno);add('f24n','11-30',`F24 2° ACCONTO ${Y}`,'tasse stato',P1.novembre)}
  return L;
}
function rinumeraFatture(){ // Paolo 26/11 + 30/11: numeri sempre consecutivi 1, 2, 3… senza buchi: prima le incassate (emesse) in ordine di data, poi quelle da incassare in ordine di data d'incasso
  let cambiato=false;const aOra=new Date().getFullYear();
  for(const a of [...new Set(S.fatture.map(f=>annoDi(f.data)))].filter(a=>a>=aOra)){
    for(const x of datiFatture(a))if(x.m&&x.f.data!==x.m.data&&annoDi(x.m.data)===a){x.f.data=x.m.data;cambiato=true} // una sola data (Paolo 18/12)
    const L=datiFatture(a), inc=L.filter(x=>x.inc).sort((x,y)=>(x.dataInc||x.f.data).localeCompare(y.dataInc||y.f.data)||(+x.f.n||0)-(+y.f.n||0)), // 18/12: in ordine di data d'incasso, la stessa che si vede in tabella
      prev=L.filter(x=>!x.inc).sort((x,y)=>(x.dataInc||x.f.data).localeCompare(y.dataInc||y.f.data)||(+x.f.n||0)-(+y.f.n||0));
    [...inc,...prev].forEach((x,i)=>{if(x.f.n!==i+1){x.f.n=i+1;cambiato=true}})}
  return cambiato}
function fiscaleAnnoNuovo(){ // Paolo 1/1/2027: l'anno nuovo parte da solo con Inarcassa e imposta dell'anno prima (da aggiornare), come farebbe "Crea il …"
  const y=new Date().getFullYear(), p=y-1;
  if(!S.fiscale||S.fiscale[y]||!S.fiscale[p]||!anniDisponibili().includes(y))return false;
  const b={...S.fiscale[p],va:null,o:{},daAgg:true,autoPag:true};delete b.vaPrev;delete b.autoTolti;
  S.fiscale[y]=b;return true;
}
function aggiornaAutoFisc(){ // allinea gli importi dei pagamenti automatici non ancora pagati; crea quelli nuovi (es. rate del conguaglio)
  let cambiato=fiscaleAnnoNuovo()||!S.attRev27; // attRev27: al salvataggio allineaRipetute sposta sul Revolut le spese per attività ↻ dal 2027
  for(const Y of Object.keys(S.fiscale||{}).map(Number)){
    const d=S.fiscale[Y]; if(!d.autoPag) continue;
    const L=pagamentiFisc(Y), tolti=d.autoTolti||[];
    for(const x of L){const m=S.movimenti.find(z=>z.auto===x.k&&annoDi(z.data)===Y);
      if(!m){if(!tolti.includes(x.k)){S.movimenti.push({id:nuovoId(),data:x.data,det:x.det,ok:false,eur:x.eur,cat:x.cat,conto:'REVOLUT',nota:'',rip:false,auto:x.k});cambiato=true}}
      else if(!m.ok&&Math.abs(m.eur-x.eur)>0.004){m.eur=x.eur;cambiato=true}}
    const via=S.movimenti.filter(z=>z.auto&&!z.ok&&annoDi(z.data)===Y&&!L.some(x=>x.k===z.auto));
    if(via.length){S.movimenti=S.movimenti.filter(z=>!via.includes(z));cambiato=true}
  }
  if(cambiato) salva();
}
function ricordaTolti(L){for(const m of L)if(m&&m.auto){const d=S.fiscale[annoDi(m.data)];if(d){d.autoTolti=[...new Set([...(d.autoTolti||[]),m.auto])]}}}
const FIS_COL={sogg:'#b4cccf',integr:'#cbe6c7',mat:'#f7d58a',imposta:'#b8d8c4',saldo:'#f5c1bc',acconti:'#b8d8c4'};
const FIS_NOME={sogg:'Inarcassa soggettivo',integr:'Inarcassa integrativo',mat:'Inarcassa maternità',imposta:'Imposta sostitutiva',saldo:'Saldo imposta',acconti:'Acconti imposta'};
const fq=k=>`<i class="fi-q" style="--c:${FIS_COL[k]}" title="${FIS_NOME[k]}"></i>`;
function crescitaMinimi(fino){ // media degli aumenti dei minimi (soggettivo + integrativo) tra anni con la stessa aliquota
  const F=S.fiscale||{}, L=[];
  for(const y of Object.keys(F).map(Number).sort()){const d=F[y],p=F[y-1];if(!p||y>fino||d.aS!==p.aS)continue;
    const t=v=>(+v.s1||0)+(+v.s2||0)+(+v.i1||0)+(+v.i2||0), r=t(d)/t(p);if(t(p)>0&&r>0.9&&r<1.3)L.push({y,r})}
  return L.length?{g:L.reduce((s,x)=>s+x.r,0)/L.length-1,da:L[0].y-1,a:L[L.length-1].y}:{g:0}
}
function acVaSel(a){const VF=vaFatture(a);return pvBase()==='prev'?pvVaPrev(a):VF?VF.inc:0}