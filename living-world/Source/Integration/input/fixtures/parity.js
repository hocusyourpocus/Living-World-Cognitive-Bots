/* Exact cross-engine projection. Avoid formatting of binary fractions. */
function portableCase(){
 var result={residents:[],payments:[],teams:[],format:LWGP.format(LWGP.CAP,true),audit:LWGP.aggregate([LWGP.CAP,LWGP.CAP])};
 [19,83,271].forEach(function(seed){
  var i,j,r,s,history,p,out;
  for(i=0;i<12;i++){
   r=LWMind.create('harbour','p'+i,seed);
   LWMind.assign(r,{id:'aspire',target:'level',type:'skill',amount:99,done:41});
   s={id:r.id,world:r.world,schema:1,revision:1,tick:3,hp:80,food:9,ammo:10,foodMin:1,ammoMin:0,available:LWGP.CAP,reserve:50,sessionEnd:10000,safeBoundary:true,options:[]};
   for(j=0;j<12;j++)s.options.push({id:'o'+j,motive:j,duration:15,food:0,ammo:0,allowed:true,routeOpen:true,safe:true,access:true,cost:j*100,utility:j%3,group:j===3,slot:true,consent:true,repeat:j===1,goal:j===i?'aspire':null});
   LWMind.feel(r,{id:'m',seq:1,tick:1,world:r.world,owner:r.id,kind:'failure',verified:true});
   LWMind.observe(r,{id:'k',seq:1,tick:2,world:r.world,owner:r.id,key:'o5',field:'income',value:-1,source:'self',verified:true});
   history=LWHistory.record(r.history,{id:'f',seq:1,tick:2,world:r.world,owner:r.id,kind:'activity',topic:'cook',stage:'failed',scope:'public',verified:true});
   r=LWMind.restore(r,r.world,r.id);
   out=[seed,i,r.stream,r.weights.map(function(x){return Math.round(x*1000000);}),history,LWHistory.propose(r.history,{message:'q',revision:1,tick:3,topic:'cook'}).claim];
   for(j=1;j<=6;j++){
    s.revision=j;s.options[i].allowed=j%2===1;
    p=LWMind.rank(r,s);out.push([p.action,p.alternative.id,p.legal,Math.round(p.factors.preference*1000),LWMind.check(r,p,s,true)]);
   }
   result.residents.push(out);
  }
  var pay=LWGP.apply(LWGP.create([{id:'A',kind:'bot',pouch:LWGP.CAP},{id:'B',kind:'player'}]),{id:'r1',rev:0,type:'pay',actor:'A',to:'B',amount:seed});
  result.payments.push([pay.ok,String(pay.state.actors.A.pouch),String(pay.state.actors.B.pouch),LWGP.checkedCost(2000,seed,5)]);
  result.teams.push([LWGroups.rate({owner:'a',peer:'b',rev:0},{owner:'a',peer:'b',rev:0,seq:1,kind:'help',verified:true}),
   LWGroups.rank('a','attendance',[{id:'b',eligible:true,consent:true,record:{owner:'a',peer:'b',rev:1,attendance:3}},{id:'c',eligible:true,consent:true}],seed*35)]);
 });
 return result;
}
