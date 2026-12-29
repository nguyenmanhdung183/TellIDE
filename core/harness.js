const {spawn}=require('node:child_process')
const {randomBytes}=require('node:crypto')
const {createInterface}=require('node:readline')
const http=require('node:http')

exports.inventory=async function(binary){
 const token=randomBytes(32).toString('hex')
 const child=spawn(binary,['serve','--port','0','--host','127.0.0.1'],{stdio:['pipe','pipe','ignore']})
 child.stdin.on('error',()=>{})
 const timeout=setTimeout(()=>child.kill(),30000)
 try {
  const port=await new Promise((resolve,reject)=>{
   child.once('error',reject)
   child.once('exit',()=>reject(Error('hk serve không khởi động được')))
   createInterface({input:child.stdout}).on('line',line=>{
    const match=/^READY (\d+)$/.exec(line)
    if(match) resolve(Number(match[1]))
   })
   child.stdin.write(token+'\n')
  })
  function post(method){
   return new Promise((resolve,reject)=>{
    const req=http.request({host:'127.0.0.1',port,path:'/api/'+method,method:'POST',
     headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'}},res=>{
     let data=''
     res.on('error',reject)
     res.on('data',buf=>data+=buf)
     res.on('end',()=>{
      if(res.statusCode!==200)return reject(Error('HarnessKit HTTP '+res.statusCode))
      try{resolve(JSON.parse(data))}catch(e){reject(e)}
     })
    })
    req.on('error',reject)
    req.end('{}')
   })
  }
  await post('scan_and_sync')
  return await post('list_extensions')
 }finally{clearTimeout(timeout);child.stdin.end();child.kill()}
}
