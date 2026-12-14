import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read = s=>readFileSync(s,'utf8')
const standalone=process.argv.includes('--offline')
const encode=p=>readFileSync(p).toString('base64')
const textures=Object.fromEntries(readdirSync('textures').sort().filter(f=>/\.(jpg|hdr)$/.test(f)).map(f=>{
 const path='textures/'+f
 return [f.split('.')[0],standalone?encode(path):path]
}))
const modules=['world','materials','people','trees','city','ride','lens','course','app']
const script=modules.map(n=>read('src/'+n+'.js')).join('\n')
const datasets=['route','survey','meshes']
const code=['"use strict";','const standalone='+standalone+';','const scans='+JSON.stringify(textures)+';']
let template=read('src/game.html'),style=read('src/visual.css')
if(standalone){
 // The standalone download also runs from file:// with no local web server.
 const core=read('vendor/three.core.js').replace(/^export \{ (.*) \};$/m,'return {$1};')
 const three=read('vendor/three.module.js').replace(/^import \{ (.*) \} from .*;$/m,'const {$1}=core;').replace(/^export \{ .* \} from .*;$/m,'').replace(/^export \{ (.*) \};$/m,'return Object.assign(core,{$1});')
 const pack=file=>gzipSync(readFileSync('data/'+file+'.bin'),{level:9}).toString('base64')
 code.push('const T=(function(core){'+three+'})((function(){'+core+'})());',
  ...datasets.map(n=>'const '+n+'='+read('data/'+n+'.json')+';'),
  'const packed="'+pack('geometry')+'";','const tagData="'+pack('surfaces')+'";')
 style=style.replace('ANTON_DATA',encode('vendor/Anton-Regular.ttf'))
}else{
 // GitHub Pages serves the textures, modules, font and geometry independently.
 template=template.replace('/*ENGINE*/','</script>\n<script type="module">\n/*ENGINE*/')
 style=style.replace('data:font/ttf;base64,ANTON_DATA','./vendor/Anton-Regular.ttf')
 code.push("import * as T from './vendor/three.module.js';",
  'const [route,survey,meshes]=await Promise.all('+JSON.stringify(datasets)+'.map(async name=>{',
  ' const res=await fetch("./data/"+name+".json"); if(!res.ok) throw Error(name+" "+res.status); return res.json()',
  '}));')
}
code.push(script)
const output=template.replace('/*STYLE*/',()=>style)
 .replace('/*ENGINE*/',()=>code.join('\n').replace(/<\/script/gi,'<\\/script'))
 .replace('/*THREE_LICENSE*/',()=>read('vendor/LICENSE-three.txt')+'\n'+read('vendor/LICENSE-Anton.txt'))
const file=standalone?'offline.html':'index.html'
writeFileSync(file,output)
console.log('Built',file,Math.round(Buffer.byteLength(output)/1024),'KiB')
