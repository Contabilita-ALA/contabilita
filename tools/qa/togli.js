const acorn=require('acorn'),fs=require('fs');
const morti=new Set(process.argv[2].split(','));const files=process.argv.slice(3);let tot=0;
for(const f of files){const src=fs.readFileSync(f,'utf8');let ast;try{ast=acorn.parse(src,{ecmaVersion:2022})}catch(e){console.log('salto',f,e.message);continue}
 const cut=ast.body.filter(s=>s.type==='FunctionDeclaration'&&morti.has(s.id.name)).map(s=>{let e=s.end;while(src[e]===' '||src[e]==='\t')e++;if(src[e]==='\n')e++;return [s.start,e,s.id.name]});
 if(!cut.length)continue;let out=src;for(const [a,b] of cut.reverse())out=out.slice(0,a)+out.slice(b);tot+=cut.length;fs.writeFileSync(f,out);console.log(f.split('/').pop(),cut.map(c=>c[2]).join(' '))}
console.log('tolte',tot);
