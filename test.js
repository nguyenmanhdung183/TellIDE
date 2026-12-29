const assert=require('node:assert/strict')
const fs=require('fs'), path=require('path'), os=require('os')
const {inventory}=require('./core/harness')
async function test(){
 process.env.HOME=fs.mkdtempSync(path.join(os.tmpdir(),'telide-'))
 let folder=path.join(process.env.HOME,'.claude/skills/telecom-demo')
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(path.join(folder,'SKILL.md'),'---\nname: telecom-demo\ndescription: Test only\n---\n# Telecom demo\n')
 const list=await inventory(process.argv[2]||'./cache/hk')
 console.log(list.map(i=>[i.kind,i.name]))
 assert(list.some(i=>i.name==='telecom-demo'))
 assert(!fs.existsSync(path.join(process.env.HOME,'.harnesskit/web-token')))
}
test().catch(e=>{console.error(e);process.exitCode=1})
