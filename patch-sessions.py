"""TelIDE: reserve eight rows for the Sessions view in a vertical sidebar."""
import base64, hashlib, json, pathlib, sys
app=pathlib.Path(sys.argv[1])
name='vs/workbench/workbench.desktop.main.js'
path=app/'out'/name
product=app/'product.json'
metadata=json.loads(product.read_text())
def digest(data):
    return base64.b64encode(hashlib.sha256(data).digest()).decode().rstrip('=')
data=path.read_bytes()
if digest(data)!=metadata['checksums'][name]:
    raise ValueError('Unexpected upstream workbench checksum')
for prop in ['minimumBodySize','maximumBodySize']:
    original=('get '+prop+'(){return this._'+prop+'}').encode()
    if data.count(original)!=1: raise ValueError('Review upstream Pane API')
    data=data.replace(original,original.replace(b'return this._',b'return this.id==="telide.sessions"&&this.orientation===0&&this.headerVisible?176:this._'))
metadata['checksums'][name]=digest(data)
for f,b in [(path,data),(product,json.dumps(metadata,indent=2).encode())]:
    tmp=f.with_suffix('.telidetmp')
    tmp.write_bytes(b)
    tmp.chmod(0o644)
    tmp.replace(f)
