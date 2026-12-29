const v=require('vscode')
const path=require('node:path')
const {inventory}=require('./harness')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
exports.activate=ctx=>{
 require("./usage")(ctx)
 const status=v.window.createStatusBarItem(v.StatusBarAlignment.Left,80)
 status.text='$(tools) HarnessKit'
 status.command='telide.skills'
 status.show()
 ctx.subscriptions.push(status,v.commands.registerCommand(status.command,async()=>{
  const panel=v.window.createWebviewPanel('telide.skills','HarnessKit',v.ViewColumn.Active,{enableScripts:false,localResourceRoots:[]})
  const show=body=>panel.webview.html=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline'"><style>body{max-width:850px;margin:4em auto;padding:0 2em}article{border-top:1px solid var(--vscode-panel-border);padding:1em 0}small{color:var(--vscode-textLink-foreground)}</style><small>TELIDE / ${v.env.remoteName?'SSH':'LOCAL'}</small><h1>HarnessKit</h1>${body}`
  show('Đang quét cấu hình cá nhân…')
  try{
   const items=await inventory(path.join(ctx.extensionPath,'hk'))
   show('<p>'+items.length+' mục · Chỉ xem</p>'+items.map(i=>`<article><small>${escape(i.kind)} · ${escape(i.agents)}</small><h2>${escape(i.name)}</h2>${escape(i.description)}</article>`).join(''))
  }catch(e){show('Không đọc được cấu hình. '+escape(e.message))}
 }))
}
