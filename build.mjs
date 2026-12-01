import {cpSync,existsSync,mkdirSync} from 'node:fs';
const url=(loc)=>new URL(loc,import.meta.url);
if(!existsSync(url('./src/vendor/katex.min.js')))throw Error('KaTeX assets are missing');
mkdirSync(url('./dist'),{recursive:true});
for(const name of ['index.html','style.css','app.js','vendor'])cpSync(url('./src/'+name),url('./dist/'+name),{recursive:true});
