// Select the workload before selecting the distribution of minutes. Tight
// weeks still leave time for four records, a handoff and a failure drill.
// The cost of looking up a record never depends on what the record says.
const Schedules=(()=>{
 'use strict'
 const plans=[130,140,145].map(total=>{
   const options=[]
   for(let a=25;a<=45;a+=5)for(let b=25;b<=45;b+=5){
     if(a+b>80)continue
     for(let c=25;c<=45;c+=5){
       const d=total-a-b-c
       if(d>=25&&d<=45)options.push([a,b,c,d])
     }
   }
   return options
 })
 function minutes(s,i){
   const seed=s.story.seed>>>0
   const options=plans[seed%plans.length]
   return options[Math.floor(seed/plans.length)%options.length][i]
 }
 return {minutes}
})()
