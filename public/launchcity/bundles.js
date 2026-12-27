const Bundles=(()=>{
 const cached={}
 async function url(key,type){
  const src=document.getElementById('lc-'+key).textContent.trim()
  const bytes=Uint8Array.from(atob(src),c=>c.charCodeAt(0))
  const blob=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).blob()
  return URL.createObjectURL(new Blob([blob],{type}))
 }
 async function module(key){
  if(cached[key])return cached[key]
  const uri=await url(key,'text/javascript')
  try{return cached[key]=await import(uri)}
  finally{URL.revokeObjectURL(uri)}
 }
 async function pdf(file){
  const lib=await module('pdf'),worker=await url('worker','text/javascript')
  lib.GlobalWorkerOptions.workerSrc=worker
  let task
  try{
   task=lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),disableFontFace:true,isEvalSupported:false,useWasm:false,stopAtErrors:true})
   const doc=await task.promise
   let text=''
   for(let i=1;i<=Math.min(doc.numPages,200);i++){
    const page=await doc.getPage(i)
    const tokens=await page.getTextContent()
    text+=tokens.items.map(t=>(t.str||'')+(t.hasEOL?'\n':' ')).join('')+'\n'
    page.cleanup()
    if(text.length>300000)break
   }
   if(!text.trim())throw Error('No selectable text. Paste the case text instead.')
   if(doc.numPages>200)throw Error('Choose a section of up to 200 pages at a time.')
   return text.trim()
  }finally{if(task)await task.destroy();URL.revokeObjectURL(worker)}
 }
 return {url,module,pdf}
})()
