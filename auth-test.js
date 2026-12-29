const assert = require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs')
const {once}=require('node:events')
const {randomBytes}=require('node:crypto')
async function test(){
 const home=fs.mkdtempSync('/tmp/telide-auth-')
 const token=randomBytes(32).toString('hex')
 const proc=spawn(process.argv[2]||'cache/hk',['serve','--port','0'],{env:{...process.env,HOME:home}})
 const timeout=setTimeout(()=>proc.kill(),10000)
 let log=''
 proc.stderr.on('data',b=>log+=b)
 try{
  proc.stdin.write(token+'\n')
  const [data]=await once(proc.stdout,'data')
  const port=/^READY (\d+)/.exec(String(data))[1]
  const url='http://127.0.0.1:'+port+'/api/list_extensions'
  for(const [credential,expected] of [['',401],['Bearer invalid',401],['Bearer '+token,200]]){
   const response=await fetch(url,{method:'POST',headers:{Authorization:credential,'Content-Type':'application/json'},body:'{}'})
   assert.equal(response.status,expected)
  }
  assert(!log.includes(token))
  assert(!fs.existsSync(home+'/.harnesskit/web-token'))
  console.log('PASS authentication, token handling')
 }finally{clearTimeout(timeout);proc.stdin.end();proc.kill()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
