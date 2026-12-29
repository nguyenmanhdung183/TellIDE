const v=require('vscode'), {randomUUID}=require('crypto'),fs=require('fs')
const cmd=(...args)=>v.commands.executeCommand(...args)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const claude=t=>t?.input?.viewType==='mainThreadWebview-claudeVSCodePanel'
exports.activate=ctx=>{
 const groups=ctx.workspaceState.get('groups',[])
 const live=new Map(),pages=new Map(),changes=new v.EventEmitter()
 let active,opening=false
 const all=()=>v.window.tabGroups.all.flatMap(g=>g.tabs)
 const register=(name,fn)=>ctx.subscriptions.push(v.commands.registerCommand('telide.'+name,fn))
 const button=v.window.createStatusBarItem(v.StatusBarAlignment.Left,105)
 button.command='telide.login';button.text='$(remote) '+(v.env.remoteName?'SSH':'Đăng nhập')
 button.show()
 const plus=v.window.createStatusBarItem(v.StatusBarAlignment.Left,104)
 plus.command='telide.new';plus.text='$(add) Session';plus.show()
 ctx.subscriptions.push(button,plus,changes)
 register('login',()=>require('./login').connect(ctx).catch(e=>v.window.showErrorMessage(e.message)))
 const children=g=>[...live.values()].filter(x=>x.parent===g)
 function render(g){
  const panel=pages.get(g)
  if(!panel)return
  panel.title=g.name
  panel.webview.html=`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><style>body{max-width:680px;margin:10vh auto;padding:0 32px}small{letter-spacing:2px;color:var(--vscode-textLink-foreground)}a{display:block;padding:14px;margin:10px 0;background:var(--vscode-list-hoverBackground);border-radius:6px}a:first-of-type{background:var(--vscode-button-background);color:var(--vscode-button-foreground)}</style><small>TELIDE / ${v.env.remoteName?'SSH':'LOCAL'}</small><h1>${esc(g.name)}</h1><a href="command:telide.add?${encodeURIComponent(JSON.stringify([g.id]))}">＋ Mở tab Claude Code</a>${children(g).map(x=>`<a href="command:telide.switch?${encodeURIComponent(JSON.stringify([x.id]))}">${esc(x.name)}</a>`).join('')}<p>Chuyển session sẽ giữ các tab đang mở. Đóng tab Claude có thể ngắt tác vụ.</p>`
 }
 function refresh(){
  changes.fire()
  for(const g of pages.keys())render(g)
 }
 async function save(){
  await ctx.workspaceState.update('groups',groups)
  refresh()
 }
 const tree=v.window.createTreeView('telide.sessions',{showCollapseAll:true,treeDataProvider:{
  onDidChangeTreeData:changes.event,
  getChildren:g=>g?children(g):groups.filter(x=>!x.archive).sort((a,b)=>Number(!!b.pin)-Number(!!a.pin)),
  getTreeItem:x=>{
   const item=new v.TreeItem(x.name,x.parent?0:x.collapsed?1:2)
   item.id=x.id;item.contextValue=x.parent?'chat':'session'
   item.description=x.parent?'Claude':String(children(x).length)
   item.iconPath=new v.ThemeIcon(x.parent?'comment':x.pin?'pinned':'folder')
   item.command={command:'telide.switch',title:'Mở',arguments:[x.id]}
   return item
  }
 }})
 ctx.subscriptions.push(tree,tree.onDidCollapseElement(({element})=>{element.collapsed=true;ctx.workspaceState.update('groups',groups)}),tree.onDidExpandElement(({element})=>{element.collapsed=false;ctx.workspaceState.update('groups',groups)}))
 if(v.workspace.workspaceFolders?.length&&!ctx.workspaceState.get("explorerOpened")){
  cmd("workbench.view.explorer").then(()=>ctx.workspaceState.update("explorerOpened",true),()=>{})
 }
 function show(g){
  active=g
  if(pages.has(g)){pages.get(g).reveal();return}
  const p=v.window.createWebviewPanel('telide.group',g.name,v.ViewColumn.Active,{enableCommandUris:['telide.add','telide.switch'],localResourceRoots:[]})
  pages.set(g,p);render(g)
  p.onDidDispose(()=>pages.delete(g))
 }
 async function create(name){
  if(typeof name!=='string')name=await v.window.showInputBox({title:'Session mới',value:'Session '+(groups.length+1)})
  if(!name?.trim())return
  const g={id:randomUUID(),name:name.trim(),count:0}
  groups.push(g);await save();show(g);return g.id
 }
 register('new',create)
 register('switch',async id=>{
  const g=groups.find(x=>x.id===id)
  if(g)return show(g)
  const item=[...live.values()].find(x=>x.id===id)
  if(!item)return
  active=item.parent
  const group=item.tab.group
  if(!group.isActive)await cmd('workbench.action.focus'+['','First','Second','Third','Fourth','Fifth','Sixth','Seventh','Eighth','Ninth'][group.viewColumn]+'EditorGroup')
  const index=group.tabs.indexOf(item.tab)
  if(index<0)return
  if(index<9)await cmd('workbench.action.openEditorAtIndex'+(index+1))
  else{
   await cmd('workbench.action.firstEditorInGroup')
   for(let i=0;i<index;i++)await cmd('workbench.action.nextEditorInGroup')
  }
 })
 register('add',async target=>{
  if(opening)return
  let g=groups.find(x=>x.id===(typeof target==='string'?target:target?.id))||active
  if(!g){await create();g=active}
  if(!g)return
  if(!v.workspace.isTrusted)return v.window.showWarningMessage('Hãy kiểm tra độ tin cậy của workspace.')
  let allowed=false
  try{const p=JSON.parse(fs.readFileSync('/etc/telide/policy.json'));allowed=p.allowCloud===true&&p.claudeVersion==='2.1.358'}catch{}
  const ext=v.extensions.getExtension('anthropic.claude-code')
  if(!allowed||ext?.packageJSON.version!=='2.1.358'||(v.env.remoteName&&ext.extensionKind!==v.ExtensionKind.Workspace))
   return v.window.showWarningMessage('Claude bị tắt hoặc chưa có bản được duyệt trong môi trường này.')
  opening=true
  try{
   active=g
   const before=new Set(all())
   await cmd('claude-vscode.editor.open')
   for(let i=0;i<100;i++){
    const tab=all().find(t=>claude(t)&&!before.has(t))
    if(tab){
     const id=randomUUID()
     live.set(tab,{tab,parent:g,id,name:'Claude '+(++g.count)})
     await save();return id
    }
    await sleep(80)
   }
   v.window.showWarningMessage('Chưa nhận diện được tab Claude mới.')
  }finally{opening=false}
 })
 ctx.subscriptions.push(v.window.tabGroups.onDidChangeTabs(e=>{
  for(const t of e.closed)if(live.delete(t))refresh()
  const t=v.window.tabGroups.activeTabGroup.activeTab
  if(live.has(t))active=live.get(t).parent
  if(t?.input?.viewType?.endsWith('telide.group'))active=groups.find(g=>pages.get(g)?.active)||active
 }))
 register('find',async()=>{
  const result=await v.window.showQuickPick(groups.flatMap(g=>[g,...children(g)]).map(x=>({label:x.name,description:x.archive?'Đã lưu trữ':x.parent?.name,x})))
  if(result){result.x.archive=false;await save();await cmd('telide.switch',result.x.id)}
 })
 register('rename',async x=>{if(x){const s=await v.window.showInputBox({value:x.name});if(s?.trim()){x.name=s.trim();await save()}}})
 register('pin',async g=>{if(g){g.pin=!g.pin;await save()}})
 for(const action of ['archive','remove'])register(action,async g=>{
  if(!groups.includes(g))return
  if(children(g).length)return v.window.showInformationMessage('Nhóm còn tab Claude đang mở.')
  if(action==='remove'){
   if(await v.window.showWarningMessage('Xóa nhóm '+g.name+'?',{modal:true},'Xóa')!=='Xóa')return
   groups.splice(groups.indexOf(g),1)
  }else g.archive=!g.archive
  pages.get(g)?.dispose();if(active===g)active=undefined;await save()
 })
}
