/* ====== Messaggi ====== */
let tTimer=null;
function toast(t,conAnnulla){
  $('#toast').innerHTML=`<div class="toast"><span>${esc(t)}</span>${conAnnulla?'<button data-act="annulla">Annulla</button>':''}</div>`;
  clearTimeout(tTimer);tTimer=setTimeout(()=>$('#toast').innerHTML='',conAnnulla?6000:3000);
}

/* backup automatico su Google Drive: testo del programma Apps Script */
const GD_GS="/**\n * Contabilità – backup automatico su Google Drive\n * Il primo di ogni mese copia i dati dell'app (Firebase) in un file .json nella cartella scelta.\n * Tiene gli ultimi 24 backup (due anni) e cancella i più vecchi.\n *\n * 1) Incolla qui sotto l'indirizzo della cartella di Drive (quello che vedi nella barra del browser quando la apri).\n * 2) Premi Esegui con la funzione \"attiva\" selezionata e dai i permessi.\n */\nconst CARTELLA = 'INCOLLA-QUI-L-INDIRIZZO-DELLA-CARTELLA';\nconst PROGETTO = 'contabilita-4949c';\nconst QUANTI = 24;\n\nfunction attiva() {\n  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));\n  ScriptApp.newTrigger('backup').timeBased().onMonthDay(1).atHour(3).create();\n  backup();\n  Logger.log('Fatto: backup attivo il primo di ogni mese, e il primo è già nella cartella.');\n}\n\nfunction backup() {\n  const id = (CARTELLA.match(/folders\\/([\\w-]+)/) || [null, CARTELLA])[1];\n  const cartella = DriveApp.getFolderById(id);\n  const url = 'https://firestore.googleapis.com/v1/projects/' + PROGETTO + '/databases/(default)/documents:runQuery';\n  const corpo = {structuredQuery: {from: [{collectionId: 'dati', allDescendants: true}]}};\n  const r = UrlFetchApp.fetch(url, {method: 'post', contentType: 'application/json', payload: JSON.stringify(corpo),\n    headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()}, muteHttpExceptions: true});\n  if (r.getResponseCode() !== 200) throw new Error('Firebase non risponde: ' + r.getContentText().slice(0, 300));\n  const doc = JSON.parse(r.getContentText()).map(x => x.document).filter(d => d && /\\/dati\\/stato$/.test(d.name))[0];\n  if (!doc) throw new Error('Nessun dato trovato: hai già caricato il backup nell\\'app online?');\n  const json = doc.fields.json.stringValue;\n  const oggi = Utilities.formatDate(new Date(), 'Europe/Rome', 'yyyy-MM-dd');\n  const nome = 'contabilita-backup-' + oggi + '.json';\n  const vecchio = cartella.getFilesByName(nome);\n  while (vecchio.hasNext()) vecchio.next().setTrashed(true);\n  cartella.createFile(nome, json, 'application/json');\n  // tiene solo gli ultimi QUANTI backup\n  const tutti = [];\n  const it = cartella.getFiles();\n  while (it.hasNext()) { const f = it.next(); if (/^contabilita-backup-\\d{4}-\\d\\d-\\d\\d\\.json$/.test(f.getName())) tutti.push(f); }\n  tutti.sort((a, b) => b.getName().localeCompare(a.getName())).slice(QUANTI).forEach(f => f.setTrashed(true));\n}\n", GD_MAN="{\n  \"timeZone\": \"Europe/Rome\",\n  \"exceptionLogging\": \"STACKDRIVER\",\n  \"runtimeVersion\": \"V8\",\n  \"oauthScopes\": [\n    \"https://www.googleapis.com/auth/datastore\",\n    \"https://www.googleapis.com/auth/drive\",\n    \"https://www.googleapis.com/auth/script.external_request\",\n    \"https://www.googleapis.com/auth/script.scriptapp\"\n  ]\n}";
document.addEventListener('click',e=>{const b=e.target.closest('[data-copia-gd]');if(!b)return;
  const txt=b.dataset.copiaGd==='gs'?GD_GS.replace("'contabilita-4949c'","'"+((window.FIREBASE_CONFIG||{}).projectId||'')+"'"):GD_MAN;
  (navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast('Copiato: ora incollalo (Ctrl+V)'),()=>{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();toast('Copiato: ora incollalo (Ctrl+V)')})});
/* ====== Eventi ====== */
document.addEventListener('click',e=>{
  const cpk=e.target.closest('[data-cp-v]');if(cpk){const cpv=cpk,cp=cpv.closest('.cp'),id=cpv.dataset.cpV;cp.querySelector('select').value=id;cp.style.setProperty('--g',coloreCat(id)||'var(--cella)');cp.querySelector('.cp-btn').textContent=nomeCat(id);cp.querySelectorAll('[data-cp-v]').forEach(b=>b.classList.toggle('on',b===cpv));cp.classList.remove('aperto');e.preventDefault();return}
  const cpb=e.target.closest('[data-cp]');if(cpb){e.preventDefault();const cp=cpb.closest('.cp');cp.classList.toggle('aperto');if(cp.classList.contains('aperto')){const on=cp.querySelector('[data-cp-v].on');if(on)on.scrollIntoView({block:'nearest'})}return}
  document.querySelectorAll('.cp.aperto').forEach(x=>{if(!x.contains(e.target))x.classList.remove('aperto')});
  const fm=e.target.closest('[data-fat-mod]');if(fm){apriFattura(S.fatture.find(f=>f.id===+fm.dataset.fatMod));return}
  const rq=e.target.closest('[data-rad-q]');if(rq){UI.radQ=+rq.dataset.radQ;salvaUI();renderRadames();adattaTesti();return}
  const rt=e.target.closest('[data-rad-tool]');if(rt){UI.radTool=rt.dataset.radTool;salvaUI();document.querySelectorAll('[data-rad-tool]').forEach(b=>b.classList.toggle('on',b===rt));return}
  const rg=e.target.closest('[data-rad-g]');if(rg){const d=rg.dataset.radG,a=annoDi(d),R0=radDi(a),x=R0.assenze.find(z=>z.d===d),comp=UI.radTool==='comp';
    modifica(()=>{
      if(!x){R0.assenze.push({d,nota:'',comp,mezze:1});R0.assenze.sort((p,q)=>p.d.localeCompare(q.d));return}
      if(x.comp!==comp){x.comp=comp;x.mezze=1;return}
      if(x.mezze===1)x.mezze=2;else R0.assenze.splice(R0.assenze.indexOf(x),1);
    });return}
  const rm=e.target.closest('[data-rad-mezze]');if(rm){const x=radDi(S.anno).assenze.find(z=>z.d===rm.dataset.radMezze);if(x)modifica(()=>x.mezze=x.mezze===2?1:2);return}
  const rv=e.target.closest('[data-rad-via]');if(rv){const R0=radDi(S.anno),x=R0.assenze.find(z=>z.d===rv.dataset.radVia);if(x)modifica(()=>R0.assenze.splice(R0.assenze.indexOf(x),1));return}
  const rc=e.target.closest('[data-rad-crea]');if(rc){const x=datiRad(S.anno)[+rc.dataset.radCrea-1];apriFattura();bozzaF.tipo='RADAMES';bozzaF.prest=r2(x.da);bozzaF.rif='';const fine=new Date(S.anno,x.q*3,0),oggi=new Date();bozzaF.data=oggiISO();disegnaFattura();return}
  const ra=e.target.closest('[data-rad-agg]');if(ra){const f=S.fatture.find(z=>z.id===+ra.dataset.radAgg),x=datiRad(S.anno).find(z=>z.f===f);apriFattura(f);if(x){bozzaF.prest=r2(x.da);disegnaFattura()}return}
  const pp=e.target.closest('button[data-pp]');if(pp){apriPill(pp);return}
  if(e.target.closest('[data-pp-reset]')){UI.fcPerc=null;salvaUI();render();return}
  const fd=e.target.closest('[data-fc-da]');if(fd){UI.fcDa=fd.dataset.fcDa;salvaUI();document.querySelectorAll('[data-fc-da]').forEach(b=>b.classList.toggle('on',b===fd));renderCalcFat();return}
  const fcr=e.target.closest('[data-fc-crea]');if(fcr){apriFattura();bozzaF.prest=+fcr.dataset.fcCrea;disegnaFattura();return}
  const fa=e.target.closest('[data-fat-apri]');if(fa&&!e.target.closest('.ft-det')){const id=+fa.dataset.fatApri, st=($('.ft-corpo')||{}).scrollTop||0;UI.fatAperta=UI.fatAperta===id?null:id;renderFatture();adattaTesti();
    const cp=$('.ft-corpo');if(cp){cp.scrollTop=st;const d=cp.querySelector('.ft-det'),r=cp.querySelector('.ft-r.aperta');if(d&&r){const cb=cp.getBoundingClientRect(),db=d.getBoundingClientRect(),rb=r.getBoundingClientRect();
      if(db.bottom>cb.bottom)cp.scrollTo({top:cp.scrollTop+Math.min(db.bottom-cb.bottom+4,rb.top-cb.top),behavior:'smooth'});else if(rb.top<cb.top)cp.scrollTo({top:cp.scrollTop-(cb.top-rb.top),behavior:'smooth'})}}
    return}
  const sr=e.target.closest('[data-sel-riga]'), trS=e.target.closest('#tb tr[data-id],#tb tr[data-coi-id]');
  if(trS&&(sr||e.ctrlKey||e.metaKey)&&!e.target.closest('button')){e.preventDefault();if(window.getSelection)window.getSelection().removeAllRanges();selezionaRiga(chiaveRiga(trS),e);return}
  if(e.target.closest('[data-act="sel-via"]')){SEL.clear();aggiornaSel();return}
  const ced=e.target.closest('#tb tr.mv-r [data-ed]');if(ced&&!e.target.closest('button')){const t=ced.closest('tr');if(t.dataset.spec){apriMovimento(S.movimenti.find(x=>x.id===+t.dataset.id));return}apriRigaMov(t.dataset.id?+t.dataset.id:'c'+t.dataset.coiId,ced.dataset.ed);return}
  const th=e.target.closest('th[data-ord]');
  if(th){const c=th.dataset.ord,o=UI.ord||{c:'data',d:1};UI.ord=o.c===c?{c,d:-o.d}:{c,d:c==='eur'?-1:1};salvaUI();renderMovimenti();return}
  const ag=e.target.closest('tr.an-gr[data-an-g] th');if(ag){const id=ag.parentNode.dataset.anG;UI.annoChiusi=Object.assign({},UI.annoChiusi,{[id]:!(UI.annoChiusi||{})[id]});salvaUI();render();return}
  const at=e.target.closest('[data-an-tutti]');if(at){const ch=at.dataset.anTutti==='chiudi';UI.annoChiusi={};if(ch){S.gruppi.forEach(g=>UI.annoChiusi[g.id]=true);UI.annoChiusi.__coi=true}salvaUI();render();return}
  const ac=e.target.closest('[data-an-conto]');if(ac){UI.annoConto=ac.dataset.anConto;salvaUI();render();return}
  const cm=e.target.closest('[data-coi-mese]');if(cm){UI.coiMese=+cm.dataset.coiMese;salvaUI();render();return}
  if(e.target.closest('[data-coi-p-reset]')){UI.coiVers=null;UI.coiExtra=null;UI.coiOb=null;salvaUI();render();return}
  const cok=e.target.closest('[data-coi-ok]');if(cok){const c=S.cointestato.find(x=>x.id===+cok.dataset.coiOk);if(c)modifica(()=>c.ok=!okCoi(c));return}
  const rgi=e.target.closest('[data-risp-giro]');if(rgi){apriMovimento(null,'giro');const dep=(S.conti.find(c=>c.tipo==='deposito')||{}).id||'DEPOSITO';Object.assign(bozza,{imp:+rgi.dataset.rispGiro,conto:'CONTO',verso:dep,det:'RISPARMIO '+rgi.dataset.rispNome.toUpperCase().replace(/^(IV|III|II|I) TRIM$/,'$1 TRIM '+S.anno)});disegnaFinestra();return}
  const pvv=e.target.closest('[data-pv-vista]');if(pvv){UI.prevVista=pvv.dataset.pvVista;salvaUI();renderPrevisione();return}
  const pvg=e.target.closest('tr[data-pv-g] th');if(pvg){const id=pvg.parentNode.dataset.pvG;UI.prevChiusi=Object.assign({},UI.prevChiusi,{[id]:!(UI.prevChiusi||{})[id]});salvaUI();renderPrevisione();return}
  const pvt=e.target.closest('[data-pv-tutti]');if(pvt){UI.prevChiusi={};if(pvt.dataset.pvTutti==='chiudi'){S.gruppi.forEach(g=>UI.prevChiusi[g.id]=true);UI.prevChiusi.__coi=true}salvaUI();renderPrevisione();return}
  const pvn=e.target.closest('[data-pv-nome]');if(pvn){apriPopMesi(pvn.dataset.pvNome);return}
  const pmt=e.target.closest('[data-pm-tutti]');if(pmt){const v=parseNum($('#pm-ug').value);if(isNaN(v)){toast('Scrivi un importo');$('#pm-ug').focus();return}document.querySelectorAll('.pm-v').forEach(i=>i.value=numIt(v));pmSomma();return}
  const pms=e.target.closest('[data-pm-salva]');if(pms){const N=S.anno+1,cat=pms.dataset.pmSalva,ch={};let ok=true;
    document.querySelectorAll('.pm-v').forEach(i=>{const v=parseNum(i.value);if(isNaN(v)){ok=false;return}const m=+i.dataset.m;if(Math.abs(v-(+i.dataset.st))<0.005)ch[m]='stima';else if(Math.abs(v-(+i.dataset.or))>0.004)ch[m]=Math.round(v*100)/100});
    if(!ok){toast('Controlla gli importi');return}chiudi();if(!Object.keys(ch).length)return;
    if(cat.startsWith('__coi')){modifica(()=>{S.previsione=S.previsione||{};const P=S.previsione[N]=S.previsione[N]||{},C=P[cat]=P[cat]||{};for(const m in ch){if(ch[m]==='stima')delete C[m];else C[m]=ch[m]}if(!Object.keys(C).length)delete P[cat]});toast('Previsione aggiornata',true);return}
    modifica(()=>{S.previsione=S.previsione||{};const P=S.previsione[N]=S.previsione[N]||{},C=P[cat]=P[cat]||{};
      const D0=datiPrevisione(S.anno,pvVaX(N)),c0=D0.L.find(x=>x.id===cat)||D0.ent.find(x=>x.id===cat)||D0.fisCat[cat];
      for(const m in ch){if(ch[m]==='stima'){delete C[m];delete C['r'+m];delete C['x'+m]}else{const Lk=pvRighe(S.anno,D0,c0,cat,+m).L;pvScriviMese(C,+m,Lk,pvModMese(Lk,ch[m]))}}if(!Object.keys(C).length)delete P[cat]});toast('Previsione aggiornata',true);return}
  const pmr=e.target.closest('[data-pm-stima]');if(pmr){const N=S.anno+1,cat=pmr.dataset.pmStima;chiudi();modifica(()=>{if(S.previsione&&S.previsione[N])delete S.previsione[N][cat]});toast('Tornato alla stima',true);return}
  const pvc=e.target.closest('[data-pv-cella]');if(pvc){apriPopPrev(pvc.dataset.pvCella,+pvc.dataset.m);return}
  const pvpr=e.target.closest('[data-pv-prendi]');if(pvpr){const box=$('#pv-righe'),v=box.querySelector('.pv-vuoto');if(v)v.remove();if(!box.querySelector(`[data-preso="${pvpr.dataset.k}"]`))box.insertAdjacentHTML('beforeend',window._pvRigaX({det:pvpr.dataset.det,eur:+pvpr.dataset.eur}));const k=pvpr.dataset.k||(pvpr.dataset.k='p'+Date.now()+Math.random().toString(36).slice(2,6));const gia=box.querySelector(`[data-preso="${k}"]`);if(gia){gia.remove();pvpr.classList.remove('preso');pvpr.title='Aggiungi questa spesa al 2027';pvSomma();return}box.lastElementChild.dataset.preso=k;pvSomma();pvpr.classList.add('preso');pvpr.title='Aggiunta: clicca di nuovo per toglierla';return}
  const pvad=e.target.closest('[data-pv-add]');if(pvad){const box=$('#pv-righe'),v=box.querySelector('.pv-vuoto');if(v)v.remove();box.insertAdjacentHTML('beforeend',window._pvRigaX());const d=box.lastElementChild.querySelector('.pv-xd');d.focus();box.scrollTop=box.scrollHeight;return}
  const pvxv=e.target.closest('[data-pv-xvia],[data-pv-via]');if(pvxv){const r=pvxv.closest('.pv-r');document.querySelectorAll('.pv-conf').forEach(x=>x.remove());
    const mm=($('.ap-fin .ap-per')||{}).textContent||'';r.insertAdjacentHTML('afterend',`<div class="pv-conf"><span>Togliere questa spesa?</span><button type="button" class="btn chiaro piccolo" data-pv-via1>Solo ${esc(mm.split(' ')[0])}</button><button type="button" class="btn chiaro piccolo" data-pv-via12>Tutti i mesi</button><button type="button" class="pv-xv" data-pv-viano title="Annulla">annulla</button></div>`);return}
  const pvvn=e.target.closest('[data-pv-viano]');if(pvvn){pvvn.closest('.pv-conf').remove();return}
  const pvv1=e.target.closest('[data-pv-via1],[data-pv-via12]');if(pvv1){const cf=pvv1.closest('.pv-conf'),r=cf.previousElementSibling,tutti=pvv1.matches('[data-pv-via12]');
    const isX=r.classList.contains('pv-x'),det=isX?r.querySelector('.pv-xd').value.trim().toUpperCase():r.dataset.det,id=isX?null:r.querySelector('[data-pv-riga]').dataset.pvRiga;
    if(isX)r.remove();else{const i=r.querySelector('.pv-ri');i.value=numIt(0);r.classList.add('pv-tolta')}cf.remove();pvSomma();
    const b=$('[data-pv-salva]');b.dataset.resta='1';if(tutti)b.dataset.via=JSON.stringify({det,base:id==='base'});b.click();return}
  const pvtm=e.target.closest('[data-pv-tm]');if(pvtm){const b=$('[data-pv-salva]');b.dataset.tutti='1';b.dataset.resta='1';b.click();return}
  const pvs=e.target.closest('[data-pv-salva]');if(pvs){const tutti=pvs.dataset.tutti==='1',via=pvs.dataset.via?JSON.parse(pvs.dataset.via):null;const N=S.anno+1,cat=pvs.dataset.pvSalva,m=+pvs.dataset.m;
    const spost=[];document.querySelectorAll('#pv-righe .pv-r[data-sposta]').forEach(r=>{const to=+r.dataset.sposta;if(to===m)return;const isX=r.classList.contains('pv-x'),det=((isX?r.querySelector('.pv-xd').value:r.dataset.det)||'').trim().toUpperCase()||(r.querySelector('.pv-xf')?'ENTRATA':'SPESA'),v=parseNum(r.querySelector('.pv-ri').value),fx=r.querySelector('.pv-xf'),pf=fx&&fx.value.trim()?parseNum(fx.value):NaN;
      if(!isNaN(v)&&v>0.004)spost.push(Object.assign({to,det,eur:Math.round(v*100)/100},isNaN(pf)?{}:{prest:pf}));if(isX)r.remove();else{r.querySelector('.pv-ri').value=numIt(0);r.classList.add('pv-tolta')}});
    const rv={};let ok=true;document.querySelectorAll('[data-pv-riga]').forEach(i=>{const x=parseNum(i.value);if(isNaN(x)){ok=false;return}if(Math.abs(x-(+i.dataset.st))>0.004)rv[i.dataset.pvRiga]=Math.round(x*100)/100});
    const xs=[];document.querySelectorAll('.pv-x').forEach(r=>{const d=r.querySelector('.pv-xd').value.trim(),v=parseNum(r.querySelector('.pv-xe').value);if(!d&&(isNaN(v)||!r.querySelector('.pv-xe').value.trim()))return;if(isNaN(v)){ok=false;return}const fx=r.querySelector('.pv-xf'),pf=fx&&fx.value.trim()?parseNum(fx.value):NaN;xs.push(Object.assign({det:d.toUpperCase()||(fx?'ENTRATA':'SPESA'),eur:Math.round(v*100)/100},isNaN(pf)?{}:{prest:Math.round(pf*100)/100}))});
    if(!ok){toast('Controlla gli importi');return}const tot=pvSomma();
    const modT={base:null,xs:xs.slice()};if(tutti)document.querySelectorAll('[data-pv-riga]').forEach(i=>{const v=parseNum(i.value),r=i.closest('.pv-r');if(i.dataset.pvRiga==='base')modT.base=v;else if(v>0.004)modT.xs.push({det:(r&&r.dataset.det)||'SPESA',eur:v})});
    const D0=datiPrevisione(S.anno,pvVaX(N)),c0=D0.L.find(x=>x.id===cat)||D0.ent.find(x=>x.id===cat)||D0.fisCat[cat];
    chiudi();modifica(()=>{S.previsione=S.previsione||{};const P=S.previsione[N]=S.previsione[N]||{},C=P[cat]=P[cat]||{};
      if(!Object.keys(rv).length&&!xs.length){delete C[m];delete C['r'+m];delete C['x'+m]}else{C[m]=Math.round(tot*100)/100;if(Object.keys(rv).length)C['r'+m]=rv;else delete C['r'+m];if(xs.length)C['x'+m]=xs;else delete C['x'+m]}
      if(via){const a=S.anno,D=datiPrevisione(a,pvVaX(N)),c=D.L.find(x=>x.id===cat)||D.ent.find(x=>x.id===cat)||D.fisCat[cat],ent=D.ent.includes(c),fis=!!D.fisCat[cat],come=fis?'fis':ent?'ent':c.come;
        for(let k=1;k<=12;k++){if(k===m)continue;const {L}=pvRighe(a,D,c,cat,k),RV=Object.assign({},C['r'+k]||{});let XS=(C['x'+k]||[]).filter(x=>(x.det||'').toUpperCase()!==via.det);
          L.forEach(x=>{if(via.base?x.id==='base':(x.det||'').trim().toUpperCase()===via.det)RV[x.id]=0});
          for(const id in RV)if(!L.some(x=>String(x.id)===id))delete RV[id];
          const tk=L.reduce((s,x)=>s+(RV[x.id]!=null?RV[x.id]:x.st),0)+XS.reduce((s,x)=>s+(+x.eur||0),0);
          if(!Object.keys(RV).length&&!XS.length){delete C[k];delete C['r'+k];delete C['x'+k]}else{C[k]=Math.round(tk*100)/100;if(Object.keys(RV).length)C['r'+k]=RV;else delete C['r'+k];if(XS.length)C['x'+k]=XS;else delete C['x'+k]}}}
      spost.forEach(s=>{if(!c0)return;const k=s.to,Lk=pvRighe(S.anno,D0,c0,cat,k).L,RV=C['r'+k]||{},XS=(C['x'+k]||[]).concat([Object.assign({det:s.det,eur:s.eur},s.prest!=null?{prest:s.prest}:{})]);
        C['x'+k]=XS;C[k]=Math.round((Lk.reduce((t2,r)=>t2+(RV[r.id]!=null?RV[r.id]:r.st),0)+XS.reduce((t2,x)=>t2+x.eur,0))*100)/100});
      if(tutti&&c0)for(let k=1;k<=12;k++){if(k===m)continue;pvScriviMese(C,k,pvRighe(S.anno,D0,c0,cat,k).L,modT)}
      if(!Object.keys(C).length)delete P[cat]});toast(spost.length?'Spostata a '+MESI[spost[0].to-1].toLowerCase():via?'Tolta da tutti i mesi':tutti?'Messo in tutti i mesi':'Previsione aggiornata',true);if(pvs.dataset.resta==='1')apriPopPrev(cat,m);return}
  const pvr=e.target.closest('[data-pv-stima]');if(pvr){const N=S.anno+1,cat=pvr.dataset.pvStima,m=+pvr.dataset.m;chiudi();modifica(()=>{const P=((S.previsione||{})[N]||{})[cat];if(P){delete P[m];delete P['r'+m];delete P['x'+m];if(!Object.keys(P).length)delete S.previsione[N][cat]}});toast('Tornato alla stima',true);return}
  const pvgv=e.target.closest('[data-pv-vai]');if(pvgv){const ch={};S.gruppi.forEach(g=>{if(g.tipo!=='entrata'&&g.id!==pvgv.dataset.pvVai)ch[g.id]=true});UI.prevChiusi=ch;UI.prevVista='tabella';salvaUI();renderPrevisione();return}
  const pvb=e.target.closest('[data-pv-base]');if(pvb){if(e.target.closest('[data-pv-va]'))return;UI.prevBase=pvb.dataset.pvBase;salvaUI();renderPrevisione();return}
  if(e.target.closest('[data-pv-reset]')){if(UI.prevVA)delete UI.prevVA[S.anno+1];UI.prevBase='eff';salvaUI();renderPrevisione();return}
  const fya=e.target.closest('[data-fis-anno]');if(fya){S.anno=+fya.dataset.fisAnno;if(fya.dataset.anVai){UI.pagina='fiscale';salvaUI()}salva();render();return}
  if(e.target.closest('[data-fis-ok]')){const d=S.fiscale[S.anno];modifica(()=>delete d.daAgg);return}
  if(e.target.closest('[data-fis-reset]')){const d=S.fiscale[S.anno];modifica(()=>delete d.vaPrev);return}
  const fc=e.target.closest('[data-fis-crea]');if(fc){const a=+fc.dataset.fisCrea,b=S.fiscale[a-1]||S.fiscale[2026];modifica(()=>S.fiscale[a]={...b,va:null,o:{},vaPrev:undefined,daAgg:true});return}
  const cpa=e.target.closest('[data-col-apri]');if(cpa){apriColori(cpa);return}
  const cpv=e.target.closest('#col-pop [data-col-v]');if(cpv){const inp=$('#col-pop')._inp;chiudiColori();scegliColore(inp,cpv.dataset.colV);return}
  if(e.target.closest('#col-pop [data-col-piu]')){const inp=$('#col-pop')._inp;chiudiColori();try{inp.showPicker()}catch(_){inp.click()}return}
  if($('#col-pop')&&!e.target.closest('#col-pop'))chiudiColori();
  const crp=e.target.closest('[data-coi-rip]');if(crp){const c=S.cointestato.find(x=>x.id===+crp.dataset.coiRip);if(c)modifica(()=>c.rip=!c.rip);return}
  const cdl=e.target.closest('[data-coi-del]');if(cdl){const i=S.cointestato.findIndex(x=>x.id===+cdl.dataset.coiDel);if(i>=0)modifica(()=>S.cointestato.splice(i,1));return}
  const crv=e.target.closest('[data-carte-mov]');if(crv&&crv.dataset.carteMov){const id=crv.dataset.carteMov;Object.assign(UI,{pagina:'movimenti',conto:UI.conto===id?'':id,cat:'',nota:''});salvaUI();render();return}
  const cmv=e.target.closest('[data-coi-mov]');if(cmv){const id=idCoi();Object.assign(UI,{pagina:'movimenti',conto:UI.conto===id&&UI.pagina==='movimenti'?'':id,cat:'',nota:''});salvaUI();render();return}
  const cmo=e.target.closest('[data-coi-mod]');if(cmo){apriMovimentoCoi(S.cointestato.find(x=>x.id===+cmo.dataset.coiMod));return}
  const ap=e.target.closest('[data-an-pop]');if(ap){apriPopAnno(ap.dataset.anPop,+ap.dataset.m);return}
  const av=e.target.closest('[data-an-vai]');if(av){Object.assign(UI,{pagina:'movimenti',mese:av.dataset.m,cat:av.dataset.anVai,conto:av.dataset.c||'',stato:'',nota:'',q:''});salvaUI();render();window.scrollTo(0,0);return}
  const tv=e.target.closest('[data-trim-vai]');if(tv&&!tv.disabled){UI.trim=tv.dataset.trimVai;salvaUI();render();return}
  const vc=e.target.closest('[data-vedi-cat]');if(vc){const q=+UI.trim;Object.assign(UI,{pagina:'movimenti',mese:'q'+q,cat:vc.dataset.vediCat,conto:'',stato:'',nota:'',q:''});salvaUI();render();window.scrollTo(0,0);return}
  const ts=e.target.closest('[data-trim-side]');
  if(ts){UI.pagina='trimestre';UI.trim=ts.dataset.trimSide;salvaUI();$('#side').classList.remove('aperto');render();window.scrollTo(0,0);return}
  const ms=e.target.closest('[data-mese-side]');
  if(ms){const k=+ms.dataset.meseSide;Object.assign(UI,{pagina:'movimenti',mese:k?String(k):'',cat:'',conto:'',stato:'',nota:'',q:''});salvaUI();$('#side').classList.remove('aperto');render();window.scrollTo(0,0);return}
  const sz=e.target.closest('[data-sez]');if(sz){vaiSezione(sz.dataset.sez);return}
  const pag=e.target.closest('[data-pag]');
  if(pag){UI.pagina=pag.dataset.pag;{const z=sezioneDi(UI.pagina);UI.ultimaScheda=Object.assign(UI.ultimaScheda||{},{[z.id]:UI.pagina})}salvaUI();$('#side').classList.remove('aperto');render();window.scrollTo(0,0);return}
  const t=e.target.closest('[data-tipo]');if(t&&bozza){leggiFinestra();const da=bozza.tipo;bozza.tipo=t.dataset.tipo;if((da==='coi')!==(bozza.tipo==='coi'))bozza.cat=bozza.tipo==='coi'?'':'spese variabili';disegnaFinestra();return}
  const cv=e.target.closest('[data-coi-v]');if(cv&&bozza){leggiFinestra();bozza.coiV=cv.dataset.coiV;disegnaFinestra();return}
  if(e.target.id==='f-tipo'&&bozzaF)bozzaF.tipo=e.target.value;
  const ft=e.target.closest('[data-ftipo]');if(ft&&bozzaF){bozzaF.prest=parseNum($('#f-prest').value);if(isNaN(bozzaF.prest))bozzaF.prest='';bozzaF.tipo=ft.dataset.ftipo;bozzaF.rif=$('#f-rif').value;disegnaFattura();return}
  const box=e.target.closest('.conto[data-conto],.cc[data-conto]');
  if(box){const id=box.dataset.conto;if(id==='COINTESTATO'){UI.pagina='cointestato';salvaUI();render();window.scrollTo(0,0);return}if(UI.pagina!=='movimenti'){Object.assign(UI,{pagina:'movimenti',mese:'',cat:'',stato:'',nota:'',q:'',conto:id});salvaUI();render();window.scrollTo(0,0);return}UI.conto=UI.conto===id?'':id;salvaUI();renderMovimenti();return}
  const cella=e.target.closest('.mesi td[data-m]');
  if(cella){UI.mese=cella.dataset.m;UI.conto=cella.dataset.c&&cella.dataset.c!=='COINTESTATO'?cella.dataset.c:'';UI.stato='';UI.cat=cella.dataset.v==='entrate'?'b:entrate':'';salvaUI();renderSide();renderMovimenti();$('.tabwrap').scrollIntoView({behavior:'smooth'});return}
  const bm=e.target.closest('[data-bolla-mov]');
  if(bm){const v='b:'+bm.dataset.bollaMov;UI.cat=UI.cat===v?'':v;salvaUI();renderMovimenti();return}
  if(e.target.closest('[data-coppia]')){Object.assign(UI,{pagina:'movimenti',mese:String(HM.m),cat:'b:variabili',conto:'',stato:'',nota:NOTA_COPPIA,q:''});if(S.anno!==HM.a)S.anno=HM.a;salvaUI();render();window.scrollTo(0,0);return}
  const bolla=e.target.closest('[data-bolla]');
  if(bolla){Object.assign(UI,{pagina:'movimenti',mese:String(HM.m),cat:'b:'+bolla.dataset.bolla,conto:'',stato:'',nota:'',q:''});if(S.anno!==HM.a)S.anno=HM.a;salvaUI();render();window.scrollTo(0,0);return}
  const pq=e.target.closest('[data-perche]');if(pq&&!e.target.closest('[data-tb-tet]')){apriPerche(UI.pagina==='home'&&HM?HM.a:S.anno,pq.dataset.perche.split(',').map(Number));return}
  const cp=e.target.closest('[data-cat-perche]');if(cp){chiudi();Object.assign(UI,{pagina:'movimenti',mese:cp.dataset.mesi.includes(',')?'q'+Math.ceil(+cp.dataset.mesi.split(',')[0]/3):cp.dataset.mesi,cat:cp.dataset.catPerche,conto:'',stato:'',nota:'',q:''});salvaUI();render();return}
  const tqh=e.target.closest('[data-trim-home]');if(tqh){Object.assign(UI,{pagina:'trimestre',trim:tqh.dataset.trimHome});salvaUI();render();window.scrollTo(0,0);return}
  const mh=e.target.closest('[data-mese-home]');if(mh){Object.assign(UI,{pagina:'movimenti',mese:mh.dataset.meseHome,cat:'',conto:'',stato:'',nota:'',q:''});salvaUI();render();window.scrollTo(0,0);return}
  const ch=e.target.closest('[data-cat-home]');if(ch){Object.assign(UI,{pagina:'movimenti',mese:'',cat:ch.dataset.catHome,conto:'',stato:'',nota:'',q:''});salvaUI();render();window.scrollTo(0,0);return}
  const giorno=e.target.closest('[data-giorno]');if(giorno){apriGiorno(giorno.dataset.giorno);return}
  const vm=e.target.closest('[data-vedi-mov]');if(vm){const m=S.movimenti.find(x=>x.id===+vm.dataset.vediMov);chiudi();apriMovimento(m);return}
  const tg=e.target.closest('[data-tog]');
  if(tg){const tr=tg.closest('tr[data-id]'),m=S.movimenti.find(x=>x.id===+tr.dataset.id);cambiaCampo(tr,m,tg.dataset.tog,!m[tg.dataset.tog]);return}
  const a=e.target.closest('[data-act]');if(!a)return;
  const act=a.dataset.act;
  if(act==='chiudi-velo')return; // 23/11: le finestre si chiudono solo con la X (o Annulla/Esc), non cliccando fuori
  const tr=a.closest('tr[data-id]'),m=tr?S.movimenti.find(x=>x.id===+tr.dataset.id):null;
  switch(act){
    case 'menu':if(innerWidth>900){UI.sideChiusa=!UI.sideChiusa;salvaUI();render();window.dispatchEvent(new Event('resize'))}else $('#side').classList.toggle('aperto');break;
    case 'nav-indietro':navVai(-1);break;
    case 'per-prec':periodoPasso(-1);break;
    case 'anno-prec':case 'anno-succ':{const d=act==='anno-prec'?-1:1,an=anniDisponibili(),x=S.anno+d;if(!an.includes(x)){if(x>an[an.length-1])apriNuovoAnno(x);break}S.anno=x;HM=null;salva();render();toast('Stai lavorando sul '+S.anno);break}
    case 'ma-aggiungi':maAggiungi();break;
    case 'per-succ':periodoPasso(1);break;
    case 'per-mese':{const o=new Date();UI.mese=String(o.getFullYear()===S.anno?o.getMonth()+1:1);salvaUI();render();break}
    case 'per-anno':UI.mese='';salvaUI();render();break;
    case 'comandi':apriComandi();break;
    case 'nav-avanti':navVai(1);break;
    case 'nuova-spesa':apriMovimento(null,UI.pagina==='cointestato'?'coi':'uscita');break;
    case 'nuova-entrata':apriMovimento(null,'entrata');break;
    case 'nuova-fattura':apriFattura(null);break;
    case 'annulla':annulla();break;
    case 'chiudi':case 'chiudi-velo':chiudi();break;
    case 'perche-mov':{const ms=a.dataset.mesi.split(',');chiudi();Object.assign(UI,{pagina:'movimenti',mese:ms.length===3?'q'+Math.ceil(+ms[0]/3):ms[0],cat:'',conto:'',stato:'',nota:'',q:''});salvaUI();render();break}
    case 'm-salva':salvaFinestra(false);break;
    case 'm-salva-nuova':salvaFinestra(true);break;
    case 'm-elimina':{const id=bozza.id,coi=bozza.tipo==='coi';chiudi();modifica(()=>{if(coi)S.cointestato=S.cointestato.filter(x=>x.id!==id);else{ricordaTolti([S.movimenti.find(x=>x.id===id)]);S.movimenti=S.movimenti.filter(x=>x.id!==id)}});toast(coi?'Voce del cointestato eliminata':'Movimento eliminato',true);break}
    case 'f-salva':salvaFattura();break;
    case 'f-elimina':{const id=bozzaF.id;chiudi();modifica(()=>{S.fatture=S.fatture.filter(f=>f.id!==id);S.movimenti=S.movimenti.filter(x=>x.fat!==id)});toast('Fattura e incasso eliminati',true);break}
    case 'modifica':apriMovimento(m);break;
    case 'elimina':
      if(m.fat){modifica(()=>{S.fatture=S.fatture.filter(f=>f.id!==m.fat);S.movimenti=S.movimenti.filter(x=>x.fat!==m.fat)});toast('Eliminati fattura e movimenti collegati',true)}
      else{modifica(()=>{ricordaTolti([m]);S.movimenti=S.movimenti.filter(x=>x.id!==m.id)});toast('Movimento eliminato',true)}
      break;
    case 'pulisci':Object.assign(UI,{mese:'',cat:'',conto:'',stato:'',nota:'',q:''});salvaUI();renderSide();renderMovimenti();break;
    case 'esporta':esporta();break;
    case 'crea-anno':creaAnno(+a.dataset.anno);break;
    case 'riprendi-saldi':{const P=saldiMensili(S.anno-1,false)[12];modifica(()=>{const si={};S.conti.forEach(c=>si[c.id]=r2(P[c.id]||0));S.impostazioni.saldiIniziali[S.anno]=si});toast('Saldi ripresi dal 31/12/'+(S.anno-1),true);break}
    case 'stip-mov':Object.assign(UI,{pagina:'movimenti',mese:String(HM.m),cat:'',conto:'',stato:'',nota:'',q:''});if(S.anno!==HM.a)S.anno=HM.a;salvaUI();render();window.scrollTo(0,0);break;
    case 'cal-prec':HM.m--;if(HM.m<1){HM.m=12;HM.a--}renderHome();break;
    case 'cal-succ':HM.m++;if(HM.m>12){HM.m=1;HM.a++}renderHome();break;
    case 'cal-oggi':HM=null;renderHome();break;
    case 'giorno-nuova':{const d=a.dataset.data;chiudi();apriMovimento(null,'uscita');bozza.data=d;disegnaFinestra();break}
    case 'cat-nuova':{const g=a.dataset.gr;let nid;modifica(()=>{nid='c'+nuovoId();const gg=S.gruppi.find(x=>x.id===g)||{};S.categorie.push({id:nid,nome:nomeLibero('nuova categoria',S.categorie.map(c=>c.nome.toLowerCase())),gruppo:g,colore:gg.tipo==='entrata'?coloreLiberoTipo():'#e2dccd',bolla:gg.tipo==='entrata'?'entrate':''})});focusUltimo(`[data-cat="${nid}"] [data-cat-campo=nome]`);break}
    case 'gr-nuovo':modifica(()=>S.gruppi.push({id:'g'+nuovoId(),nome:nomeLibero('Nuovo gruppo',S.gruppi.map(g=>g.nome.toLowerCase())),colore:'#e2dccd',tipo:'spesa'}));focusUltimo('[data-gr-nome]');break;
    case 'gr-elimina':{const g=a.dataset.gr;modifica(()=>S.gruppi=S.gruppi.filter(x=>x.id!==g));toast('Gruppo eliminato',true);break}
    case 'cat-elimina':{const id=a.closest('[data-cat]').dataset.cat;if(usoCat(id))apriSposta('cat',id);else eliminaCon('cat',id,'');break}
    case 'conto-nuovo':modifica(()=>{const id='K'+nuovoId();S.conti.push({id,nome:nomeLibero('Nuovo conto',S.conti.map(c=>c.nome.toLowerCase())),sigla:'NUOVO',tipo:'conto',colore:'#e2dccd'})});focusUltimo('[data-conto-campo=nome]');break;
    case 'conto-elimina':{const id=a.closest('[data-cid]').dataset.cid;if(usoConto(id))apriSposta('conto',id);else eliminaCon('conto',id,'');break}
    case 'sposta-ok':{const v=$('#sposta-in').value,tp=a.dataset.tipoEl,id=a.dataset.idEl;chiudi();eliminaCon(tp,id,v);break}
    case 'nota-nuova':modifica(()=>S.note.push({nome:nomeLibero('NUOVA NOTA',S.note.map(n=>n.nome.toLowerCase())),colore:'#e2dccd',evidenzia:false}));focusUltimo('[data-nota-campo=nome]');break;
    case 'nota-elimina':{const i=+a.closest('[data-nid]').dataset.nid,n=S.note[i].nome,u=usoNota(n);modifica(()=>{S.note.splice(i,1);S.movimenti.forEach(m=>{if(m.nota===n)m.nota=''});S.cointestato.forEach(c=>{if(c.nota===n)c.nota=''})});toast(u?`Nota eliminata e tolta da ${u} movimenti`:'Nota eliminata',true);break}
    case 'reset':modifica(()=>{const st=S.seq;daFoglio();migra()});toast('Dati del foglio ricaricati',true);break;
  }
});
document.addEventListener('input',e=>{const el=e.target;if(el.classList&&el.classList.contains('pm-v')){pmSomma();return}
  if(el.classList&&el.classList.contains('pv-xf')){const v=parseNum(el.value),o=el.closest('.pv-x').querySelector('.pv-xe');o.value=isNaN(v)||!el.value.trim()?'':numIt(pvLordo(v,S.anno+1));pvSomma();return}
  if(el.classList&&el.classList.contains('pv-ri')&&el.id!=='pm-ug'){pvSomma();if(el.dataset.st!=null)el.classList.toggle('ov',Math.abs((parseNum(el.value)||0)-(+el.dataset.st))>0.004)}});
document.addEventListener('change',e=>{
  const el=e.target;
  if(e.target.classList&&e.target.classList.contains('pv-mese')){const r=e.target.closest('.pv-r'),b=$('[data-pv-salva]');if(!r||!b)return;r.dataset.sposta=e.target.value;b.dataset.resta='1';b.click();return}
  if(el.dataset.pvVa!==undefined){const v=parseNum(el.value);if(isNaN(v)||v<0){toast('Valore non valido');renderPrevisione();return}UI.prevVA=Object.assign({},UI.prevVA,{[S.anno+1]:v});UI.prevBase='prev';salvaUI();renderPrevisione();return}
  if(el.id==='fc-per'){UI.fcPer=el.value;salvaUI();renderCalcFat();return}
  if(el.dataset.coiP){const v=parseNum(el.value);if(!isNaN(v)&&v>=0){UI[{vers:'coiVers',extra:'coiExtra',ob:'coiOb'}[el.dataset.coiP]]=v;salvaUI()}render();return}
  if(el.dataset.radComp){const x=radDi(S.anno).assenze.find(z=>z.d===el.dataset.radComp);if(x)modifica(()=>x.comp=el.checked);return}
  if(el.dataset.radNota){const x=radDi(S.anno).assenze.find(z=>z.d===el.dataset.radNota);if(x)modifica(()=>x.nota=el.value.trim(),{ridisegna:false});return}
  if(el.dataset.radXnota){const R0=radDi(S.anno);modifica(()=>R0.extraNota[+el.dataset.radXnota-1]=el.value.trim(),{ridisegna:false});return}
  if(el.dataset.radAl||el.dataset.radDal){const a=S.anno,R0=radDi(a),q=+(el.dataset.radAl||el.dataset.radDal-1),t=el.value.trim();
    if(!t){modifica(()=>R0.fine[q-1]=null);return}
    const m=t.match(/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})/);let d=m?`${a}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`:'';
    if(d&&el.dataset.radDal)d=giornoPiu(d,-1);
    const E=fineRad(a),ini=E[q-1].ini,dopo=E[q].d;
    if(!m||isNaN(new Date(d+'T12:00'))||giornoPiu(d,0)!==d||d<ini||d>=dopo){toast(`Giorno non valido: scrivi gg/mm tra ${ini.slice(8)}/${ini.slice(5,7)} e ${dopo.slice(8)}/${dopo.slice(5,7)}`);renderRadames();return}
    modifica(()=>R0.fine[q-1]=d);return}
  if(el.dataset.radBase||el.dataset.radExtra||el.dataset.radMezza!==undefined){const R0=radDi(S.anno),v=parseNum(el.value)||0;
    modifica(()=>{if(el.dataset.radBase)R0.base[+el.dataset.radBase-1]=v;else if(el.dataset.radExtra)R0.extra[+el.dataset.radExtra-1]=v;else R0.mezza=v});return}
  if(el.dataset.f==='per'&&el.value==='mese'){const tr=el.closest('tr[data-id]'),m=S.movimenti.find(x=>x.id===+tr.dataset.id);
    modifica(()=>{m.dalMese=true;delete m.per});toast((versoSalv(m)?'Accantonamento libero: esce dal budget di ':'Soldi del mese: escono dal budget di ')+MESI[meseDi(m.data)-1],true);return}
  if(el.dataset.f==='per'){const tr=el.closest('tr[data-id]'),m=S.movimenti.find(x=>x.id===+tr.dataset.id),P=leggiPer(el.value,m);
    if(!versoSalv(m)){modifica(()=>{delete m.dalMese});toast('Risparmi già messi da parte: non toccano il mese',true);return}
    modifica(()=>{delete m.dalMese;if(P)m.per=P;else delete m.per});toast(P?'Accantonamento per il '+nomePer(P):'Accantonamento: trimestre automatico',true);return}
  if(el.dataset.cf){
    const c=S.cointestato.find(x=>x.id===+el.closest('tr[data-coi-id]').dataset.coiId),f=el.dataset.cf;if(!c)return;let v=el.value;
    if(f==='eur'){v=parseNum(v);if(isNaN(v)){toast('Importo non valido');renderTabella();return}v=r2(v);modifica(()=>{c.add=v>0?v:0;c.acc=v<0?-v:0},{ridisegna:false})}
    else if(f==='data'){v=parseData(v);if(!v){toast('Data non valida: usa gg/mm/aaaa');renderTabella();return}modifica(()=>c.data=v,{ridisegna:false})}
    else if(f==='det')modifica(()=>c.ogg=v.trim(),{ridisegna:false});
    else if(f==='conto'){if(v===idCoi())return;const nm=String(c.cat||'').trim().toLowerCase(),ct=S.categorie.find(k=>k.nome.toLowerCase()===nm);
      modifica(()=>{S.cointestato.splice(S.cointestato.indexOf(c),1);S.movimenti.push({id:nuovoId(),data:c.data,det:String(c.ogg||c.cat||''),ok:okCoi(c),eur:r2((+c.add||0)-(+c.acc||0)),cat:ct?ct.id:'',conto:v,nota:c.nota||'',rip:false})});
      toast('Spostato su '+((S.conti.find(k=>k.id===v)||{}).sigla||v)+(ct?'':': scegli la categoria'),true);return}
    else modifica(()=>c[f]=v,{ridisegna:false});
    renderTabella();renderConti();return;
  }
  if(el.dataset.f){
    const tr=el.closest('tr[data-id]'),m=S.movimenti.find(x=>x.id===+tr.dataset.id),f=el.dataset.f;
    let v=el.type==='checkbox'?el.checked:el.value;
    if(f==='eur'){v=parseNum(v);if(isNaN(v)){toast('Importo non valido');el.value=numIt(m.eur).replace('−','-');return}v=r2(v)}
    if(f==='data'){v=parseData(v);if(!v){toast('Data non valida: usa gg/mm/aaaa');el.value=dataIt(m.data);return}el.value=dataIt(v);
      const fm=m.fat&&m.fatParte!=='rimborso'&&S.fatture.find(x=>x.id===m.fat);if(fm&&annoDi(fm.data)===annoDi(v))fm.data=v} // una sola data per fattura e incasso (Paolo 18/12)
    if(f==='det')v=v.trim();
    if(f==='conto'&&v===idCoi()&&!m.giro){modifica(()=>{S.movimenti.splice(S.movimenti.indexOf(m),1);const k=(nomeCat(m.cat)||m.det||'ALTRO').toUpperCase();S.cointestato.push({id:nuovoId(),data:m.data,ok:m.ok,cat:k,ogg:(m.det||k).toUpperCase(),add:m.eur>0?r2(m.eur):0,acc:m.eur<0?r2(-m.eur):0,nota:m.nota||''})});toast('Spostato sul cointestato: da ora è fuori dai totali',true);return}
    cambiaCampo(tr,m,f,v);
    return;
  }
  const vc=el.closest('[data-cat]'),vk=el.closest('[data-cid]'),vn=el.closest('[data-nid]');
  if(el.dataset.catCampo&&vc){const c=S.categorie.find(x=>x.id===vc.dataset.cat),f=el.dataset.catCampo;let v=el.value;
    if(f==='nome'){v=v.trim();if(!v||S.categorie.some(x=>x!==c&&x.nome.toLowerCase()===v.toLowerCase())){toast(v?'Esiste già una categoria con questo nome':'Il nome non può essere vuoto');el.value=c.nome;return}}
    modifica(()=>{c[f]=v;if(f==='gruppo'&&catFatturabili().includes(c)&&catFatturabili().some(x=>x!==c&&distCol(x.colore,c.colore)<20))c.colore=coloreLiberoTipo(c)},{ridisegna:f==='gruppo'});
    const sim=f==='colore'&&catFatturabili().includes(c)&&catFatturabili().find(x=>x!==c&&distCol(x.colore,v)<20);toast(sim?`Attenzione: nelle Fatture questo colore si confonde con ${nomeTipo(codiceTipo(sim))}`:'Categoria aggiornata',!sim);return}
  if(el.dataset.fis){const d=S.fiscale[S.anno],k=el.dataset.fis;if(k==='vaPrev'&&!el.value.trim()){modifica(()=>delete d.vaPrev);return}let v=parseNum(el.value);if(isNaN(v)||v<0){toast('Valore non valido');renderFiscale();return}if(el.dataset.pc)v=v/100;modifica(()=>{d[k]=v;if(k!=='vaPrev')delete d.daAgg});return}
  if(el.dataset.grCol){const g=S.gruppi.find(x=>x.id===el.dataset.grCol);if(g){const v=el.value,old=g.colore;modifica(()=>{g.colore=v;S.categorie.forEach(c=>{if(c.gruppo===g.id&&c.colore===old)c.colore=v})})}toast('Colore del gruppo aggiornato (anche nelle sue categorie con lo stesso colore)',true);return}
  if(el.dataset.grNome){const g=S.gruppi.find(x=>x.id===el.dataset.grNome),v=el.value.trim();if(!v){el.value=g.nome;return}
    modifica(()=>g.nome=v);toast('Gruppo rinominato',true);return}
  if(el.dataset.contoCampo&&vk){const c=S.conti.find(x=>x.id===vk.dataset.cid),f=el.dataset.contoCampo;let v=el.value;
    if(f==='nome'||f==='sigla'){v=v.trim();if(f==='sigla')v=v.toUpperCase();if(!v){el.value=f==='sigla'?(c.sigla||c.id):c.nome;return}}
    if(f==='quota'){v=parseNum(v.replace('%',''));if(isNaN(v)||v<0||v>100){toast('Quota non valida');return}v=v/100}
    modifica(()=>{c[f]=v;if(f==='tipo'&&v==='carta'&&!c.addebito)c.addebito='CONTO'},{ridisegna:f==='tipo'});toast('Conto aggiornato',true);return}
  if(el.dataset.notaCampo&&vn){const n=S.note[+vn.dataset.nid],f=el.dataset.notaCampo;
    if(f==='nome'){const v=el.value.trim().toUpperCase();if(!v||S.note.some(x=>x!==n&&x.nome===v)){toast(v?'Esiste già questa nota':'Il nome non può essere vuoto');el.value=n.nome;return}
      const vecchio=n.nome;modifica(()=>{n.nome=v;S.movimenti.forEach(m=>{if(m.nota===vecchio)m.nota=v});S.cointestato.forEach(c=>{if(c.nota===vecchio)c.nota=v})});toast('Nota rinominata anche nei movimenti',true);return}
    modifica(()=>n[f]=f==='evidenzia'?el.checked:el.value,{ridisegna:false});toast('Nota aggiornata',true);return}
  if(bozza&&(el.id==='m-verso'||el.id==='m-data'||(el.id==='m-conto'&&bozza.tipo==='giro'))&&$('#modale .finestra')){leggiFinestra();if(isNaN(bozza.imp))bozza.imp='';disegnaFinestra();return}
  const id=el.id;
  if(['f-mese','f-cat','f-conto','f-stato','f-nota'].includes(id)){UI[id.slice(2)]=el.value;salvaUI();if(id==='f-mese'){renderSide();renderMovimenti();return}renderTabella();return}
  if(id==='sel-anno'){
    if(el.value==='nuovo'){const anni=anniDisponibili();el.value=S.anno;apriNuovoAnno(anni[anni.length-1]+1);return}
    S.anno=+el.value;HM=null;salva();render();toast('Stai lavorando sul '+S.anno);return}
  if(el.dataset.saldo){const v=parseNum(el.value);if(isNaN(v)){toast('Importo non valido');return}
    const base=saldiIni(S.anno);modifica(()=>{const o=S.impostazioni.saldiIniziali[S.anno]={...base,...(S.impostazioni.saldiIniziali[S.anno]||{})};o[el.dataset.saldo]=r2(v)},{ridisegna:false});el.value=numIt(v);toast('Saldo iniziale aggiornato',true);return}
  if(el.dataset.trimprec){const k=el.dataset.trimprec, s=el.value.trim(), v=s===''?null:parseNum(s);if(v!=null&&isNaN(v)){toast('Importo non valido');return}
    modifica(()=>{S.impostazioni.trimPrec=S.impostazioni.trimPrec||{};const o=S.impostazioni.trimPrec[S.anno]=S.impostazioni.trimPrec[S.anno]||{};if(v==null)delete o[k];else o[k]=r2(v)});toast('Dati del IV trimestre '+(S.anno-1)+' aggiornati',true);return}
  if(id==='in-nome'){modifica(()=>S.impostazioni.nome=el.value.trim(),{ridisegna:false});toast('Nome aggiornato',true);return}
  if(el.dataset.tetto||el.dataset.tettoM){const raw=el.value.trim(), v=raw===''?null:parseNum(raw);if(v!=null&&(isNaN(v)||v<0)){toast('Importo non valido');return}
    const [y,k]=(el.dataset.tetto||el.dataset.tettoM).split('-');
    modifica(()=>{const T=S.impostazioni.tetto||(S.impostazioni.tetto={}), x=T[y]||(T[y]={base:null,m:{}});x.m=x.m||{};if(k){if(v==null)delete x.m[k];else x.m[k]=v}else x.base=v});
    {const R=$('.tbt-fin .tbt-righe');if(R)R.innerHTML=tbtRighe(+R.dataset.a,+R.dataset.q)}
    toast(v==null?'Budget tolto':'Budget aggiornato',true);return}
  if(el.dataset.perc){const v=parseNum(el.value.replace('%',''));if(isNaN(v)){toast('Percentuale non valida');return}
    modifica(()=>S.impostazioni.accantonamento[el.dataset.perc]=v/100,{ridisegna:false});el.value=numIt(v).replace(/,00$/,'');toast('Percentuale aggiornata',true);return}
  if(id==='in-bkdrive'){modifica(()=>{S.impostazioni.backupDrive=el.checked},{ridisegna:false});renderAvviso();misuraTesta();return}
  if(id==='in-backup'&&el.files[0]){leggiFile(el.files[0],t=>{try{const d=JSON.parse(t);if(!d.movimenti||!d.impostazioni)throw 0;modifica(()=>{S=d;migra()});toast('Backup ripristinato',true)}catch(x){toast('Questo file non è un backup valido')}});el.value='';return}
  if(el.dataset.csv&&el.files[0]){const tipo=el.dataset.csv;leggiFile(el.files[0],t=>importaCSV(tipo,t));el.value='';return}
  if((el.id==='f-data'||el.id==='f-dinc')&&bozzaF)calcoliFattura();
});
document.addEventListener('input',e=>{
  if(e.target.id==='f-q'){UI.q=e.target.value;salvaUI();renderTabella()}
  if(e.target.id==='f-prest'||e.target.id==='f-nonimp')calcoliFattura();
  if(e.target.id==='m-imp'&&$('#m-imp-som')){const v=e.target.value, t=haSomma(v)?parseSomma(v):NaN;$('#m-imp-som').textContent=isNaN(t)?'':'= '+numIt(t)+' · Invio'}
  if(e.target.id==='fc-x'){UI.fcX=e.target.value;salvaUI();renderCalcFat()}
});
document.addEventListener('keydown',e=>{
  const inCampo=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)&&document.activeElement.type!=='checkbox';
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!inCampo){e.preventDefault();annulla();return}
  if(e.key==='Escape'&&$('#modale').innerHTML){chiudi();return}
  if(e.key==='Escape'&&SEL.size){SEL.clear();aggiornaSel();return}
  if(e.key==='Enter'&&$('[data-pm-salva]')&&e.target.tagName==='INPUT'){e.preventDefault();if(e.target.id==='pm-ug')$('[data-pm-tutti]').click();else $('[data-pm-salva]').click();return}
  if(e.key==='Enter'&&$('[data-pv-salva]')&&e.target.tagName==='INPUT'){e.preventDefault();$('[data-pv-salva]').click();return}
  if(e.key==='Enter'&&e.target.id==='m-imp'&&haSomma(e.target.value)){e.preventDefault();const t=parseSomma(e.target.value);if(isNaN(t)){toast('Somma non valida');return}e.target.value=numIt(t);$('#m-imp-som').textContent='';return}
  if(e.key==='Enter'&&$('.finestra')&&e.target.tagName==='INPUT'){e.preventDefault();bozzaF?salvaFattura():salvaFinestra(false);return}
  if(e.key==='Enter'&&e.target.closest&&e.target.closest('.mov')&&e.target.tagName==='INPUT')e.target.blur();
});

// Paolo 2/1/2027: il primo avvio (carica, salva, render) è in fondo a 33-ripetute.js, dopo tutte le dichiarazioni: prima leggeva costanti non ancora pronte (ripSposta, RIP_FISC) e la pagina restava vuota