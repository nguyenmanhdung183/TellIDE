const v=require('vscode'),assert=require('assert/strict')
exports.run=async()=>{
 const dir=v.workspace.workspaceFolders[0].uri
 assert.equal(dir.path,'/home/ubuntu/Data/ubuntu')
 const f=v.Uri.joinPath(dir,'terminal-path.txt')
 const t=v.window.createTerminal('Check directory')
 t.show();t.sendText('pwd > terminal-path.txt')
 for(let i=0;i<30;i++){
  await new Promise(r=>setTimeout(r,500))
  let text
  try{text=Buffer.from(await v.workspace.fs.readFile(f)).toString().trim()}catch{continue}
  assert.equal(text,dir.path);console.log('PASS remote directory and terminal',text);return
 }
 throw Error('terminal cwd not verified')
}
