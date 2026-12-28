"""Read the two resident scripts in a Living World server.jar. Shared by the build scripts."""
ctl='core/game/system/command/sets/LocalEconomy.class'
auto='local/livingworld/Autonomy11.js'
def require(ok,what):
 if not ok:raise ValueError(what)
def parts(raw):
 # Work with the final register() script constants. V4-R2 retains a dormant
 # copy of old constants and its own second script. Only the latter runs.
 def u2(p):return int.from_bytes(raw[p:p+2],'big')
 i=10;cur=1;data={};active=[]
 while cur<u2(8):
  tag=raw[i];i+=1
  if tag==1:
   length=u2(i)
   data[cur]=(i,raw[i+2:i+2+length]);i+=2+length
  else:i+={3:4,4:4,5:8,6:8,7:2,8:2,9:4,10:4,11:4,12:4,15:3,16:2,18:4}[tag]
  if tag==1 and data[cur][1].startswith(b"(function(){\n'use strict'\nvar J=Java.type, GW="):
   active=[];start=cur
  if tag==1 and 'start' in locals() and (cur==start or len(data[cur][1])>450 or data[cur][1].endswith(b'Boot(1))\n})()\n\n')):
   active.append(data[cur])
  cur+=2 if tag in (5,6) else 1
 require(active and active[-1][1].endswith(b'Boot(1))\n})()\n\n'),'Controller end')
 return active
def controller(raw):return b''.join(v for _,v in parts(raw))
def apply(source,edits):
 for a,b in edits:
  require(source.count(a)==1,'expected one %r, got %d'%(a,source.count(a)));source=source.replace(a,b)
 return source
