"""Copy a server JAR with one live test scenario added. Never use the result for play.

Usage: python -B inject.py server.jar scenario output.jar [milliseconds per tick]"""
from pathlib import Path
import struct,sys,zipfile
D=Path(__file__).resolve().parent
AUTO='local/livingworld/Autonomy11.js';CLOCK='core/worker/MajorUpdateWorker.class'
def once(text,old,new):
 if text.count(old)!=1:raise SystemExit('Stopped: expected one place for %r but found %d'%(old,text.count(old)))
 return text.replace(old,new)
def main(source,scenario,output,ms='20'):
 lab=(D/'lab.js').read_text(encoding='utf8')+(D/(scenario+'.js')).read_text(encoding='utf8')
 with zipfile.ZipFile(source) as j,zipfile.ZipFile(output,'x',zipfile.ZIP_DEFLATED) as z:
  for f in j.infolist():
   b=j.read(f)
   if f.filename==AUTO:
    s=once(b.decode('utf8'),'function after(){qaObsFlush();','function after(){var labT=java.lang.System.nanoTime();try{after0()}finally{lab.ms.push((java.lang.System.nanoTime()-labT)/1e6);LAB17()}}\nfunction after0(){qaObsFlush();')
    b=once(s,'return {deliver20:deliver20,',lab+'\nreturn {deliver20:deliver20,').encode('utf8')
   if f.filename==CLOCK:
    # A tick normally takes 600 ms. This shortens it inside the test copy.
    old=b'\x11'+struct.pack('>H',600)+b'\x85\x21\x1f\x65\x65\x09'
    b=once(b,old,b'\x11'+struct.pack('>H',int(ms))+old[3:])
   z.writestr(f,b)
if __name__=='__main__':
 if len(sys.argv) not in (4,5):raise SystemExit(__doc__)
 main(*sys.argv[1:])
