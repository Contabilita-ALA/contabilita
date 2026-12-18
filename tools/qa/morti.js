const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs');
const html=fs.readFileSync(process.argv[2],'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const extra=fs.readFileSync('/home/user/contabilita/sync.js','utf8');
const decl={};const roots=new Set();
const idsIn=n=>{const s=new Set();walk.full(n,x=>{if(x.type==='Identifier')s.add(x.name)});return s};
scripts.forEach((src,si)=>{let ast;try{ast=acorn.parse(src,{ecmaVersion:2022,sourceType:'script'})}catch(e){console.log('parse',si,e.message);return}
 for(const st of ast.body){
  if(st.type==='FunctionDeclaration'){decl[st.id.name]=(decl[st.id.name]||new Set());idsIn(st.body).forEach(x=>decl[st.id.name].add(x));st.params.forEach(p=>idsIn(p).forEach(x=>decl[st.id.name].add(x)))}
  else idsIn(st).forEach(x=>roots.add(x));
 }});
// sync.js (bundle) e HTML con attributi: nomi citati
for(const k of Object.keys(decl)){if(new RegExp('\\b'+k+'\\b').test(extra))roots.add(k)}
const vivi=new Set();const coda=[...roots].filter(x=>decl[x]);
while(coda.length){const f=coda.pop();if(vivi.has(f))continue;vivi.add(f);for(const x of decl[f])if(decl[x]&&!vivi.has(x))coda.push(x)}
const morti=Object.keys(decl).filter(f=>!vivi.has(f));
console.log('funzioni',Object.keys(decl).length,'raggiungibili',vivi.size,'morte',morti.length);console.log(morti.join(' '));
