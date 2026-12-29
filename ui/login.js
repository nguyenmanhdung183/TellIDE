const v=require('vscode'),fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto')
function config(host,user,port,key,base){
 if(!/^[a-z0-9][a-z0-9.-]*$/i.test(host)||!/^\d{1,5}$/.test(port)||+port<1||+port>65535||!/^[_a-z][_a-z0-9-]*$/.test(user))throw Error('Host, port hoặc tài khoản không hợp lệ.')
 if([key,base].some(p=>p&&!/^\/[a-zA-Z0-9._/-]+$/.test(p)))throw Error('Đường dẫn khóa hoặc thư mục cá nhân không hợp lệ.')
 const alias='telide-'+crypto.createHash('sha256').update(JSON.stringify([host,user,port,key])).digest('hex').slice(0,16)
 const auth=key?'IdentitiesOnly yes\n IdentityFile '+key:'PreferredAuthentications password\n PubkeyAuthentication no'
 return {alias,body:`Host ${alias}
 HostName ${host}
 User ${user}
 Port ${port}
 StrictHostKeyChecking yes
 ForwardAgent no
 ControlMaster auto
 ControlPath ${base}/%C
 ControlPersist 60
 ServerAliveInterval 30
 NumberOfPasswordPrompts 1
 ${auth}
`}
}
exports.config=config
exports.connect=async ctx=>{
 if(v.env.remoteName)throw Error('Mở cửa sổ Local để kết nối server mới.')
 const get=(title,value)=>v.window.showInputBox({title,value,ignoreFocusOut:true})
 const last=ctx.globalState.get('last',{})
 const host=await get('SSH · Host',last.host);if(!host)return
 const port=await get('SSH · Port',last.port||'22');if(!port)return
 const user=await get('SSH · Tài khoản',last.user);if(!user)return
 const method=await v.window.showQuickPick(['Mật khẩu','SSH key'],{title:'Xác thực SSH'})
 if(!method)return
 let key=''
 if(method==='SSH key'){
  key=(await v.window.showOpenDialog({canSelectMany:false,openLabel:'Chọn khóa SSH'}))?.[0]?.fsPath
  if(!key)return
 }
 const base=path.join(os.homedir(),'.telide','ssh')
 const {alias,body}=config(host,user,port,key,base)
 fs.mkdirSync(base,{recursive:true,mode:0o700})
 fs.chmodSync(base,0o700)
 const file=path.join(base,'config')
 const ssh=v.workspace.getConfiguration('remote.SSH')
 const old=ssh.get('configFile')
 if(old&&old!==file)throw Error('Đã có cấu hình SSH tùy chỉnh. Không ghi đè.')
 if(!fs.existsSync(file))fs.writeFileSync(file,'',{mode:0o600,flag:'wx'})
 if(!fs.readFileSync(file,'utf8').includes('Host '+alias+'\n'))fs.appendFileSync(file,body)
 await ssh.update('configFile',file,true)
 await ssh.update('connectionBackend','native',true)
 const result=path.join(base,crypto.randomUUID())
 const t=v.window.createTerminal({name:'TelIDE · '+user+'@'+host,shellPath:path.join(ctx.extensionPath,'connect'),shellArgs:[file,alias,result],cwd:os.homedir(),isTransient:true,strictEnv:true,env:{HOME:os.homedir(),PATH:'/usr/bin:/bin',TERM:'xterm-256color',SSH_AUTH_SOCK:process.env.SSH_AUTH_SOCK||''}})
 t.show()
 const ok=await new Promise(resolve=>{
  const timer=setInterval(()=>{if(fs.existsSync(result)||t.exitStatus){clearInterval(timer);resolve(fs.existsSync(result))}},300)
 })
 if(!ok)throw Error('Không kết nối được. Kiểm tra host key, mật khẩu và quyền thư mục.')
 const folder=fs.readFileSync(result,'utf8').trim()
 fs.unlinkSync(result)
 if(!folder.startsWith('/')||!folder.endsWith('/Data/'+user)||folder.includes('/../')||folder.includes('\n'))throw Error('Server trả đường dẫn không hợp lệ.')
 await ctx.globalState.update('last',{host,user,port})
 const uri=v.Uri.from({scheme:'vscode-remote',authority:'ssh-remote+'+alias,path:folder})
 return v.commands.executeCommand('vscode.openFolder',uri,{forceNewWindow:true})
}
