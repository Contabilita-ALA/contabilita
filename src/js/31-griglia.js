/* ===== Griglia unica (Paolo 25/12/2026) =====
   Prima ogni schermo aveva la sua versione: decine di regole per larghezze diverse (1800, 1500, 1365, 1280, 1100…)
   e uno zoom automatico pagina per pagina che rimpiccioliva solo i blocchi che sforavano. Risultato: proporzioni
   diverse da schermo a schermo e da pagina a pagina, e parole tagliate.
   Ora tutte le pagine sono disegnate su UNA larghezza di riferimento (grigliaW(), 1600 px barra laterale compresa).
   Sugli schermi più stretti l'intera app si rimpicciolisce in proporzione, tutta insieme: stessa griglia,
   stesse colonne, stessi a capo su ogni computer. Sugli schermi più larghi le colonne si allargano.
   Telefono (body.mob) e finestre sotto 900 px restano come prima. */
// (var senza valore: render() parte prima che questo file sia letto, i valori non vanno riazzerati)
var GZ, _gzMedia;
function grigliaW(){return 1600}
function gzCalcola(){
  if(window.MOB||document.body.classList.contains('mob')||innerWidth<=900)return 1;
  return Math.max(0.6,Math.min(1,Math.floor(innerWidth/grigliaW()*1000)/1000));
}
// le regole @media si valutano sulla larghezza (e altezza) "di disegno", non su quella vera dello schermo
function gzMedia(z){
  if(_gzMedia===z)return;_gzMedia=z;
  const visita=L=>{for(const r of L){
    if(r.media&&r.cssRules&&r.type===CSSRule.MEDIA_RULE){
      if(r._gzOrig==null)r._gzOrig=r.media.mediaText;
      const t=r._gzOrig.replace(/((?:min|max)-(?:width|height)\s*:\s*)(\d+(?:\.\d+)?)px/g,(m,a,n)=>a+(z===1?n:(+n*z).toFixed(2))+'px');
      if(t!==r.media.mediaText)r.media.mediaText=t;
      visita(r.cssRules)}
    else if(r.cssRules)visita(r.cssRules)}};
  for(const s of document.styleSheets){let L;try{L=s.cssRules}catch(e){continue}visita(L)}
}
function scalaGriglia(){
  const z=gzCalcola(),de=document.documentElement;
  if(z!==GZ||de.style.zoom!==(z===1?'':String(z))){GZ=z;de.style.zoom=z===1?'':String(z)}
  de.style.setProperty('--gz',z);
  gzMedia(z);
  // 100vh dentro una pagina rimpicciolita: misura quanto vale davvero (i browser non lo trattano tutti uguale)
  let p=document.getElementById('gz-sonda');
  if(!p){p=document.createElement('div');p.id='gz-sonda';p.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;visibility:hidden;pointer-events:none;z-index:-1';document.body.appendChild(p)}
  const r=p.getBoundingClientRect();
  de.style.setProperty('--vhk',r.height?(innerHeight/r.height).toFixed(4):1);
  de.style.setProperty('--vwk',r.width?(innerWidth/r.width).toFixed(4):1);
}
// da misure sullo schermo (getBoundingClientRect) a misure di disegno (style.left/top, larghezze)
function gzVis(){const b=document.body,w=b.offsetWidth;return w?b.getBoundingClientRect().width/w:1}
addEventListener('resize',scalaGriglia);
