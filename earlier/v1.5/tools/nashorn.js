// The runner starts a standalone Java 11 jjs instance in this package.
'use strict';
try {
 var system15=Java.type('java.lang.System');
 if(String(system15.getProperty('java.specification.version'))!=='11')throw Error('Java 11 required');
 ['language/lex.js','core/voice.js','core/adapt.js','core/parse.js','core/speech.js','core/chat.js','fixtures/parity.js'].forEach(function(f){load(f)});
 print('RESULT '+JSON.stringify(portable15()));
 load('fixtures/vocabulary.js');
 print('VOCABULARY '+JSON.stringify(portableVocabulary()));
}catch(e){print('FAILED '+e+' '+e.stack);quit(1)}
quit(0);
