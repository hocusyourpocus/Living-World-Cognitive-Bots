from scaffold import *
from run import lab
jdk=Path(__import__('os').environ['JAVA_HOME'])/'bin'
folder=D/'launcher'
jar=X/'launcher/trial-49y3ofc1/launcher.jar'
assert sha(jar)=='89ed78c983271388480edaef000f4e7fb0f1be44f8b519ac15ce1fbef3609f55'
copy(jar,folder/'LivingWorldLauncher.jar')
copy(X/'launcher/LocalPreflight.java',folder/'LocalPreflight.java')
copy(W/'hotpack/baseline/game/client.jar',L/'work/hotpack/baseline/game/client.jar')
code(folder/'run.py',(X/'launcher/run.py').read_text().replace("java=app/'runtime'/'bin'/'java.exe'","java=javac.parent/'java.exe'").replace("opts=['-XX:-UsePerfData'","opts=['-XX:ActiveProcessorCount=1','-XX:-UsePerfData'"))
lab('launcher',folder,[sys.executable,'-B','run.py',folder,jdk])
