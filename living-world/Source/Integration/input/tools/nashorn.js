load('core/gp.js');
load('core/groups.js');
load('core/history.js');
load('core/mind.js');
load('fixtures/parity.js');
print('PARITY '+JSON.stringify({version:String(Java.type('java.lang.System').getProperty('java.version')),results:portableCase()}));
