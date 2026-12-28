"""Put measured drop averages into Income19.js. Usage: rates.py server.log Income19.js
The log comes from the lab scenario tests/rates.js run on a disposable server."""
import json,re,sys
log,mod=sys.argv[1:];t=open(mod).read()
for m in re.finditer(r'LAB RATES (\[.*\])',open(log,errors='replace').read()):
 k,rows=json.loads(m[1]);body=json.dumps([r[1] for r in rows],separators=(',',':')).replace('],[','],[')
 t,n=re.subn(r'/\*%s\*/.*?/\*END\*/'%k,lambda _:'/*%s*/%s/*END*/'%(k,body),t,flags=re.S);assert n==1
open(mod,'w').write(t)
