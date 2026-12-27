from run import *
import traceback
def queue(tags):
 bad=[]
 for tag in tags:
  try:
   if tag.startswith('bridge:'):
    import bridgechecks
    assert bridgechecks.probes(tag[7],tag[8:])
   elif tag.startswith('fast:'):
    import fast
    fast.runner(tag.endswith('full'))
   elif tag=='launcher':import launcher
   elif tag.startswith('v13:'):
    import native13
    native13.trials(tag[4:])
   elif tag.startswith('proof:'):
    import results
    getattr(results,tag[6:])()
   else:process(tag)
  except Exception as e:
   traceback.print_exc();bad.append(tag)
  print('Completed',tag,'faults',bad,flush=True)
 if bad:raise SystemExit(1)
if __name__=='__main__':queue(sys.argv[1:])
