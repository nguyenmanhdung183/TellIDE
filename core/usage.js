const v=require('vscode'),path=require('path'),{execFile}=require('child_process')
module.exports=ctx=>{
 if(!v.env.remoteName)return
 const bar=v.window.createStatusBarItem(v.StatusBarAlignment.Left,90)
 const update=()=>execFile(path.join(ctx.extensionPath,'quota'),[],{timeout:4000},(err,s)=>{
  const [used,limit]=s.trim().split(' ').map(Number)
  bar.text=err?'$(database) Chưa đọc được quota':('$(database) '+(used/1e9).toFixed(2)+' / '+(limit?Math.round(limit/1e9)+' GB':'Chưa đặt giới hạn'))
  bar.show()
 })
 update()
 const timer=setInterval(update,60000)
 ctx.subscriptions.push(bar,{dispose:()=>clearInterval(timer)})
}
