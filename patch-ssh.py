# OpenSSH multiplexing confirms the authenticated session via this debug message.
import sys
from pathlib import Path
root=Path(sys.argv[1])
found=False
for p in [root/'extension.js',root/'native/nativeSshServer.js']:
 s=p.read_text()
 if '(?:Authentication succeeded|' in s:
  print(p)
  p.write_text(s.replace('(?:Authentication succeeded|',r'(?:mux_client_request_session: master session id: \d+|Authentication succeeded|'))
  found=True
assert found
