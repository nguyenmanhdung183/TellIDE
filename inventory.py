import csv,json,sys,tarfile
from pathlib import Path
base=Path(sys.argv[1])
rows=set()
def add(area,d):
    ident=d.get('publisher','')+'.'+d.get('name','?')
    rows.add((area,ident.strip('.'),d.get('version','?'),str(d.get('license','REVIEW'))))
for p in base.glob("resources/app/extensions/*/package.json"):
    add('IDE',json.loads(p.read_bytes()))
with tarfile.open(base/'remote.tgz') as t:
    for f in t:
        if f.isfile() and f.name.endswith('/package.json') and '/extensions/' in f.name and f.name.count('/')==3:
            add('Remote',json.load(t.extractfile(f)))
for s in Path('rust-licenses.txt').read_text().splitlines():
    a,b,c=s.split(' ',2)
    rows.add(('HarnessKit',a,b,c.replace(' (*)','').replace('(proc-macro) ','').replace('(/src/crates/'+a+')','Apache-2.0')))
with open('components.csv','w',encoding='utf-8-sig') as out:
    w=csv.writer(out)
    w.writerow(['Group','Component','Version','Declared license (unverified)'])
    w.writerows(sorted(rows))
