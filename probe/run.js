const v=require('vscode'),assert=require('assert/strict')
exports.run=async function(){
 const dir=v.workspace.workspaceFolders[0].uri
 const uri=v.Uri.joinPath(dir,'main.c')
 const doc=await v.workspace.openTextDocument(uri)
 await v.window.showTextDocument(doc)
 assert.equal(doc.languageId,'c')
 assert.equal(doc.getText().trim(),'int main(void) {return 0;}')
 const edit=new v.WorkspaceEdit()
 edit.insert(uri,new v.Position(0,0),'/* lab */\n')
 assert(await v.workspace.applyEdit(edit))
 assert(await doc.save())
 assert(Buffer.from(await v.workspace.fs.readFile(uri)).toString().startsWith('/* lab */'))
 console.log('PASS read edit save',uri.scheme)
 await new Promise(r=>setTimeout(r,3000))
 const names=await v.commands.getCommands(true)
 assert(names.includes('telide.skills'))
 await v.commands.executeCommand('telide.skills')
 await new Promise(r=>setTimeout(r,1200))
 assert(v.window.tabGroups.all.some(g=>g.tabs.some(t=>t.label==='HarnessKit')))
 console.log('PASS HarnessKit tab')
 for(let i=0;i<25;i++){
  const result=await v.commands.executeCommand('vscode.executeDocumentSymbolProvider',uri)
  if(result?.some(x=>x.name.startsWith('main'))){console.log('PASS symbol main');return}
  await new Promise(r=>setTimeout(r,400))
 }
 throw Error('Missing C symbol')
}
