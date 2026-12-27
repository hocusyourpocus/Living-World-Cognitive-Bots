'use strict'
const os=require('os'),fs=require('fs')
const data=()=>os.cpus().reduce(([busy,total],v)=>[busy+v.times.user+v.times.nice+v.times.sys+v.times.irq,total+Object.values(v.times).reduce((a,b)=>a+b,0)],[0,0])
let prev=data()
const target='utilization.csv'
fs.writeFileSync(target,'sample,utc,processors,whole_machine_busy_pct,free_MiB,total_MiB\n')
let i=0
const timer=setInterval(()=>{
 const [busy,total]=data(),pct=(busy-prev[0])*100/(total-prev[1])
 const free=os.freemem()/1048576
 if(total>prev[1])fs.appendFileSync(target,[++i,new Date().toISOString(),os.cpus().length,pct.toFixed(2),Math.round(free),Math.round(os.totalmem()/1048576)].join(',')+'\n')
 prev=[busy,total]
 if(free<4096)console.log('Reserve warning',i,Math.round(free))
 if(i>=1440||fs.existsSync('monitor.done'))clearInterval(timer)
},5000)
