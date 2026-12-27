from run import *
from native13 import trials,R
orig=R/'marketQA/market.js'
changes=[
 ('Four previously gathered logs, of which one is reserved','Five previously gathered logs, of which two are reserved'),
 ('put(bag,1511,4);sr.produced={1511:4};sr.want12={7936:1};sellers++;logsStart+=4','put(bag,1511,5);sr.produced={1511:5};sr.want12={7936:1};sellers++;logsStart+=5;expect(lw14Keep(sr,1511)===2,"protect two Fletching logs");expect(tradeSurplus21(sr,bag)[1511]===3,"three surplus logs")'),
 ('held>=1&&held<=4','held>=2&&held<=5'),('sold+=4-held','sold+=5-held'),('held!==4:held!==0','held!==5:held!==0')]
s=orig.read_text()
for old,new in changes:
 assert s.count(old)==1,old
 s=s.replace(old,new)
import native13
restore=native13.copy
def adjusted(a,b):
 if a==orig:code(b,s)
 else:restore(a,b)
native13.copy=adjusted
trials('marketQA')
