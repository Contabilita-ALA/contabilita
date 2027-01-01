function renderImpostazioni(){
  const a=S.anno, si=saldiIni(a), siAuto=saldiIniAuto(a);
  const haPrec=anniDisponibili().includes(a-1), prec=haPrec?saldiMensili(a-1,false)[12]:null;
  const perc=S.impostazioni.accantonamento[a]??0.25;
  const ub=S.impostazioni.ultimoBackup, gg=ub?Math.floor((Date.now()-new Date(ub))/864e5):null, bkOk=gg!=null&&gg<=30;
  const F=S.fiscale[a];
  $('#main').innerHTML=`<div class="tq-testa imp-testa"><h1>Impostazioni e backup</h1><span class="tq-conf">i dati di partenza dell'anno, come sono organizzati categorie, conti e note, e i tuoi file</span></div>
  <div class="imp">
    <div class="scheda scheda-anno imp-anno"><h3><span class="etichetta e-anno" style="display:inline-flex;height:auto;margin:0"><span>Anno ${a}</span></span> Dati di partenza<small class="imp-sott">con questi dati si calcola tutto l'anno</small></h3>
      <div class="imp-2">
        <div class="imp-sez"><h4>${ico('conto')} Saldi al 1° gennaio ${a} ${siAuto.length?'<span class="fi-agg">ripresi dal '+(a-1)+'</span>':''}</h4>
          <p>${siAuto.length?`Sono i saldi al 31/12/${a-1} calcolati dall'app: finché non li tocchi seguono i movimenti del ${a-1}. Controllali con gli estratti conto e correggi i centesimi.`:'Controllali con gli estratti conto, centesimi compresi.'}</p>
          ${campoSaldi(a,si,'data-saldo',prec)}
          <div class="campi-anno" style="margin-top:12px">
            <label class="campo col" style="--c:var(--grigio-chiaro)"><span class="c-nome"><i class="c-dot">${ico('salvadanaio')}</i>Accantonamento ${a}</span><span class="c-input"><input data-perc="${a}" value="${numIt(perc*100).replace(/,00$/,'')}" inputmode="decimal"><i>%</i></span><small>delle fatture lorde, sul Revolut</small></label>
            ${haPrec?`<div class="campo"><span class="c-nome">&nbsp;</span><button class="btn chiaro piccolo imp-rip" data-act="riprendi-saldi">Rimetti i saldi al 31/12/${a-1}</button></div>`:''}
          </div>
        </div>
        <div class="imp-sez">${F?`<h4>${ico('fiscali')} Inarcassa e imposta ${a} ${F.daAgg?'<span class="fi-agg">da aggiornare</span>':''}</h4>
          <p>Le rate dei minimi arrivano a inizio anno con la comunicazione di Inarcassa.${F.daAgg?' Per ora sono quelle del '+(a-1)+'.':''}</p>
          ${campiFiscali(a,F,'data-fis')}
          ${F.daAgg?`<p style="margin:10px 0 0"><button class="btn chiaro piccolo" data-fis-ok>Sono già giuste</button></p>`:''}`:''}
        </div>
      </div>
      ${schedaTrimPrec(a)}
      ${schedaTetto(a)}
    </div>
    <div class="imp-lato">
      <div class="scheda imp-bk ${bkOk?'ok':'no'}"><h3>💾 Backup</h3>
        <div class="imp-bk-st">${ub?`Ultimo backup <b>${dataIt(ub.slice(0,10))}</b>${gg>0?` · ${gg===1?'ieri':gg+' giorni fa'}`:' · oggi'}`:'<b>Non hai ancora fatto un backup</b>'}</div>
        <p>${window.FIREBASE_CONFIG?'I dati sono salvati online. In più puoi scaricare una copia .json da tenere tu.':'I dati stanno solo in questo browser. Scarica un file .json ogni tanto e tienilo in una cartella sicura.'}</p>
        <div class="imp-btn"><button class="btn" data-act="esporta">Scarica backup</button>
        <label class="btn chiaro">Ripristina… <input type="file" id="in-backup" accept=".json,application/json" hidden></label></div>
        ${window.FIREBASE_CONFIG?`<details class="imp-gd"><summary>☁︎ Backup automatico su Google Drive</summary>
          <p>Un piccolo programma nel tuo Google Drive salva il primo di ogni mese una copia nella cartella che scegli (tiene gli ultimi 2 anni). Si prepara una volta sola, in circa 5 minuti.</p>
          <ol>
            <li>In <b>Google Drive</b> crea una cartella, per esempio "Backup contabilità", aprila e copia il suo indirizzo dalla barra del browser.</li>
            <li>Apri <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → Nuovo progetto</a> e dagli il nome "Backup contabilità" (clic su "Progetto senza titolo").</li>
            <li>Cancella il testo che c'è, premi <button type="button" class="btn piccolo" data-copia-gd="gs">Copia il programma</button> e incollalo. Al posto di <code>INCOLLA-QUI-L-INDIRIZZO-DELLA-CARTELLA</code> incolla l'indirizzo della cartella (lascia gli apici ').</li>
            <li>A sinistra apri l'<b>ingranaggio ⚙ Impostazioni progetto</b> e spunta <b>"Mostra il file manifest appsscript.json"</b>. Torna all'editor (icona &lt;&gt;), apri <b>appsscript.json</b>, cancella tutto e incolla <button type="button" class="btn piccolo" data-copia-gd="man">Copia le impostazioni</button>.</li>
            <li>Premi 💾 Salva. In alto scegli la funzione <b>attiva</b> e premi <b>▷ Esegui</b>. Google chiede i permessi: scegli il tuo account → <b>Avanzate</b> → <b>Vai a Backup contabilità (non sicuro)</b> → <b>Consenti</b>. Dice "non sicuro" solo perché il programma è tuo e Google non l'ha controllato.</li>
          </ol>
          <p class="imp-gd-ok">Fatto: nella cartella trovi subito il primo file, e da lì uno al mese.</p><label class="imp-gd-ck"><input type="checkbox" id="in-bkdrive" ${S.impostazioni.backupDrive?'checked':''}> Ho attivato il backup su Drive (non mostrare più il promemoria mensile)</label></details>`:''}
      </div>
      <div class="scheda"><h3>👋 Il tuo nome</h3>
        <div class="campi-anno"><label class="campo"><span class="c-nome">Nel saluto della Home</span><span class="c-input"><input id="in-nome" value="${esc(S.impostazioni.nome??'')}" style="text-align:left"></span></label></div></div>
      <div class="scheda"><h3>📄 Importa dal foglio Google</h3>
        <p>Nel foglio: <i>File → Scarica → .csv</i>, una scheda alla volta. Sostituisce i dati di quella scheda per gli anni presenti nel file (Ctrl+Z per annullare).</p>
        <div class="imp-btn">
        <label class="btn chiaro piccolo">MOVIMENTI.csv <input type="file" data-csv="mov" accept=".csv,text/csv" hidden></label>
        <label class="btn chiaro piccolo">RIASSUNTO FATTURE.csv <input type="file" data-csv="fat" accept=".csv,text/csv" hidden></label>
        <label class="btn chiaro piccolo">CONTO COINTESTATO.csv <input type="file" data-csv="coi" accept=".csv,text/csv" hidden></label></div>
      </div>
      <div class="scheda imp-reset"><h3>↺ Ricomincia dai dati del foglio</h3>
        <p>Rimette i dati come erano nel foglio quando è nata l'app. Le tue modifiche si perdono (Ctrl+Z le recupera finché non chiudi la pagina).</p>
        <button class="btn chiaro piccolo" data-act="reset">Ricarica i dati del foglio</button>
      </div>
    </div>
    ${schedaCategorie()}${schedaConti()}${schedaNote()}
  </div>`;
}
function esporta(){
  S.impostazioni.ultimoBackup=new Date().toISOString();salva();
  const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='contabilita-backup-'+oggiISO()+'.json';
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
  renderAvviso();if(UI.pagina==='impostazioni')renderImpostazioni();toast('Backup scaricato');
}
function leggiFile(file,cb){const r=new FileReader();r.onload=()=>cb(String(r.result).replace(/^﻿/,''));r.readAsText(file,'utf-8')}
function parseCSV(t){
  const sep=[',',';','\t'].map(s=>[s,(t.split('\n')[0].match(new RegExp(s==='\t'?'\t':'\\'+s,'g'))||[]).length]).sort((a,b)=>b[1]-a[1])[0][0];
  const rows=[];let row=[],f='',q=false;
  for(let i=0;i<t.length;i++){const c=t[i];
    if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;else if(c===sep){row.push(f);f=''}else if(c==='\n'){row.push(f.replace(/\r$/,''));rows.push(row);row=[];f=''}else f+=c}
  if(f||row.length){row.push(f);rows.push(row)}
  return rows;
}
function parseData(s){
  s=String(s||'').trim();let m;
  if(m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/)){const y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}
  if(m=s.match(/^(\d{4})-(\d{2})-(\d{2})/))return m[0];
  return null;
}
const vero=s=>/^(true|vero|x|si|sì|1|✓)$/i.test(String(s).trim());
function importaCSV(tipo,testo){
  const rows=parseCSV(testo);
  const hi=rows.findIndex(r=>r.some(c=>/DATA (CONTABILE|VALUTA)/i.test(c)));
  if(hi<0){toast('Non trovo l\'intestazione (DATA CONTABILE / DATA VALUTA) nel file');return}
  const H=rows[hi].map(h=>h.trim().toUpperCase().replace(/\s+/g,' '));
  const col=(...nomi)=>H.findIndex(h=>nomi.some(n=>h===n||h.startsWith(n)));
  const dati=rows.slice(hi+1);
  if(tipo==='mov'){
    const cD=col('DATA CONTABILE'),cT=col('DETTAGLIO'),cK=col('CHECK'),cE=col('€'),cC=col('CATEGORIA'),cB=col('BANCA'),cN=col('NOTE');
    const nuovi=[];
    for(const r of dati){const d=parseData(r[cD]),e=parseNum(r[cE]);if(!d||isNaN(e))continue;
      nuovi.push({data:d,det:(r[cT]||'').trim(),ok:vero(r[cK]),eur:r2(e),cat:r[cC],conto:(r[cB]||'CONTO').trim().toUpperCase(),nota:(r[cN]||'').trim().toUpperCase()})}
    if(!nuovi.length){toast('Nessun movimento trovato nel file');return}
    const anni=new Set(nuovi.map(m=>annoDi(m.data)));
    modifica(()=>{
      S.movimenti=S.movimenti.filter(m=>!anni.has(annoDi(m.data))||m.giro);
      for(const m of nuovi)S.movimenti.push({id:nuovoId(),...m,cat:catId(m.cat),rip:false});
      anni.forEach(a=>collegaFatture(a));
    });
    toast(`Importati ${nuovi.length} movimenti (${[...anni].join(', ')})`);
  }else if(tipo==='fat'){
    const cN=col('N.'),cD=col('DATA CONTABILE'),cC=col('CATEGORIA'),cR=col('RIF.'),cP=col('€ PREST.');
    const nuove=[];
    for(const r of dati){const d=parseData(r[cD]),p=parseNum(r[cP]);if(!d||isNaN(p)||!r[cC])continue;
      nuove.push({n:parseInt(r[cN])||nuove.length+1,data:d,tipo:r[cC].trim().toUpperCase(),rif:(r[cR]||'').trim(),prest:r2(p),rip:false})}
    if(!nuove.length){toast('Nessuna fattura trovata nel file');return}
    const anni=new Set(nuove.map(f=>annoDi(f.data)));
    modifica(()=>{
      const via=new Set(S.fatture.filter(f=>anni.has(annoDi(f.data))).map(f=>f.id));
      S.fatture=S.fatture.filter(f=>!via.has(f.id));
      S.movimenti=S.movimenti.filter(m=>!(m.fat&&via.has(m.fat)&&!m.ok)); // tolgo gli incassi solo previsti
      S.movimenti.forEach(m=>{if(m.fat&&via.has(m.fat))delete m.fat});
      for(const f of nuove)S.fatture.push({id:nuovoId(),...f});
      anni.forEach(a=>collegaFatture(a));
    });
    toast(`Importate ${nuove.length} fatture`);
  }else{
    const cD=col('DATA VALUTA'),cC=col('CATEGORIA'),cO=col('OGGETTO'),cA=col('ADDEBITI'),cR=col('ACCREDITI');
    const nuovi=[];
    for(const r of dati){const d=parseData(r[cD]);if(!d)continue;const a=parseNum(r[cA]),c=parseNum(r[cR]);
      nuovi.push({data:d,cat:(r[cC]||'').trim(),ogg:(r[cO]||'').trim(),add:isNaN(a)?0:r2(a),acc:isNaN(c)?0:r2(c)})}
    if(!nuovi.length){toast('Nessun movimento trovato nel file');return}
    const anni=new Set(nuovi.map(m=>annoDi(m.data)));
    const iniz=rows.slice(0,hi).flat().map((c,i,a)=>/SALDO INIZIALE/i.test(c)?a.slice(i+1).find(x=>!isNaN(parseNum(x))):null).find(x=>x);
    modifica(()=>{
      S.cointestato=S.cointestato.filter(m=>!anni.has(annoDi(m.data)));
      for(const m of nuovi)S.cointestato.push({id:nuovoId(),...m});
      if(iniz&&anni.size===1){const a=[...anni][0];S.impostazioni.saldiIniziali[a]=S.impostazioni.saldiIniziali[a]||{};S.impostazioni.saldiIniziali[a].COINTESTATO=parseNum(iniz)}
    });
    toast(`Importati ${nuovi.length} movimenti del cointestato`);
  }
}
