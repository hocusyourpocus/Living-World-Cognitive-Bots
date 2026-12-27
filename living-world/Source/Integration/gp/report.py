"""Produce portable native-host evidence from the two required fresh-process runs."""
from build import *
import sqlite3
def emit(src,label):
    require(re.fullmatch(r'[A-Za-z0-9_-]+',label),'unsafe name')
    logs=[G/(label+t+'.log') for t in ('','-restart')]
    target=G/'reports'
    target.mkdir(exist_ok=True)
    lab=G/label/'fixture/game/data'
    rows=[]
    for f in logs:
        b=f.read_bytes();lines=b.decode('utf8',errors='replace').splitlines()
        checks=[line[10:] for line in lines if line.startswith('GP16 pass ')]
        require('GP16 aggregate '+str(len(checks))+' []' in lines and 'LAB_FINISHED' in lines and 'LAB_NATIVE_OK' in lines,'not passed')
        require(not any(re.search(r'(GP16 (?:error|info issue)|LAB_FAILURE)',l) for l in lines),'failure')
        rows.append(dict(phase=('exercise' if f==logs[0] else 'fresh process'),count=len(checks),assertions=checks,raw_sha256=sha(b),
          traces=[l for l in lines if l.startswith(('GP16 actor','GP16 state','GP16 info','GP16 PIN','GP16 stage','GP16 recovery','GP16 bot','GP16 GE','GP16 restart','GP16 aggregate','LAB_'))]))
    db=lab/'eco/grandexchange.db'
    with sqlite3.connect(db.as_uri()+'?mode=ro',uri=True) as c:
        require(c.execute('pragma integrity_check').fetchall()==[('ok',)],'sqlite integrity')
        receipts=c.execute('select player_uid,credit,last_offer from lw16_ge_receipts order by player_uid').fetchall()
        offers=c.execute('select uid,player_uid,amount_complete,offer_state,withdraw_items from player_offers order by uid').fetchall()
        require(receipts==[(0,'502',2)],'refund and proceeds receipt')
        require(len(offers)==2 and offers[0][2]==0 and offers[1][2]==1,'GE reconciliation')
    c.close()
    profiles={}
    for name,expected,paid in [('before16',99999999999998,'500'),('after16',100000000000000,'502')]:
        saved=(lab/'players'/(name+'.json')).read_bytes()
        attrs=[v for v in json.loads(saved)['attributes'] if v['key']=='money-pouch27']
        require(len(attrs)==1 and attrs[0]['type']=='str','purse serialization')
        raw=json.loads(attrs[0]['value'])
        require(type(raw['gp']) is int and raw['gp']==expected and raw['ge16']==paid,'high purse state')
        require(raw['gp']+int(receipts[0][1])-int(raw['ge16'])==100000000000000,'total reconciliation')
        profiles[name]=dict(sha256=sha(saved),purse=raw['gp'],paid=raw['ge16'],outstanding=int(receipts[0][1])-int(raw['ge16']))
    scripts=['probe.js','native.js','restart.js','probe.py']
    code=['MoneyPouch.java','Inject.java','build.py','commands.js','finance.js','purse.js']
    signatures={f:sha((G/f).read_bytes()) for f in scripts+code}
    with zipfile.ZipFile(src) as z:
        classes={f:sha(z.read(f)) for f in [money,ctl,auto]+[k+'.class' for k in hooks]}
        for k in hooks+[money[:-6]]:
            require(classes[k+'.class']==sha((out/'classes'/(k+'.class')).read_bytes()),'frozen patch mismatch')
    report=dict(candidate_sha256=sha(Path(src).read_bytes()),platform='Windows x64 Java 11 Nashorn. No client, no sockets. Native host, authorized synthetic fixtures, accelerated and handler-level checks.',
     runtime_hashes=classes,source_hashes=signatures,passed=sum(i['count'] for i in rows),failed=0,
     runs=rows,sqlite=dict(integrity='ok',receipt_columns=['owner','cumulative','last_offer'],receipts=receipts,
       offer_columns=['uid','owner','complete','state','pending'],offers=offers),
     profile_snapshots=profiles,
     limits=['The fresh JVM reopened the disposable SQL database and the native saved attributes. The test intentionally supplied a pre-collection player snapshot. This is a lost-save simulation, not a physical power failure.',
     'Native trade, shop and death methods were invoked in a test world. These were not multi-client or real-time playback tests.'])
    (target/'GP-native.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print('GP native:',report['passed'],'assertions, 2 processes, receipts',receipts,'candidate',report['candidate_sha256'])
if __name__=='__main__':emit(*sys.argv[1:])
