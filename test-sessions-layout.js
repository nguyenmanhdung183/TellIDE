const fs=require('node:fs'),assert=require('node:assert/strict')
const app=process.argv[2]
const file='vs/workbench/workbench.desktop.main.js'
const text=fs.readFileSync(app+'/out/'+file,'utf8')
assert.equal(require('node:crypto').createHash('sha256').update(text).digest('base64').replace(/=+$/,''),JSON.parse(fs.readFileSync(app+'/product.json')).checksums[file])
const methods=['minimumBodySize','maximumBodySize','minimumSize','maximumSize'].map(name=>text.match(new RegExp('get '+name+'\\(\\)\\{[^}]+\\}','g')).find(s=>s.includes('telide.sessions')||s.includes('this.headerSize,i=!this.headerVisible'))).join(',')
const pane=Function('return ({'+methods+'})')()
Object.assign(pane,{id:'telide.sessions',orientation:0,headerVisible:true,headerSize:22,isExpanded:()=>true,_minimumBodySize:120,_maximumBodySize:Infinity})
assert.deepEqual([pane.minimumSize,pane.maximumSize],[198,198])
pane.isExpanded=()=>false
assert.deepEqual([pane.minimumSize,pane.maximumSize],[22,22])
pane.isExpanded=()=>true
pane.id='workbench.explorer.fileView'
assert.deepEqual([pane.minimumSize,pane.maximumSize],[142,Infinity])
console.log('PASS sizing and collapse')
