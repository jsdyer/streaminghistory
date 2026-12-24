export const $=id=>document.getElementById(id)
export function node(tag,text,cls){
 const v=document.createElement(tag)
 if(text!=null)v.textContent=text
 if(cls)v.className=cls
 return v
}
export const json=async name=>{
 const r=await fetch('./data/'+name+'.json')
 if(!r.ok)throw Error('Source unavailable')
 return r.json()
}
export const readable=value=>new Date(value+(value.length===4?'-01-01':value.length===7?'-01':'')+'T12:00:00Z').toLocaleDateString('en-CA',{timeZone:'UTC',year:'numeric',...(value.length>=7?{month:'long'}:{}),...(value.length===10?{day:'numeric'}:{})})
export function button(label,handler,cls){
 const b=node('button',label,cls); b.type='button';b.onclick=handler;return b
}
export function sources(row){
 const s=node('div',null,'sources')
 for(const [i,url] of row.sources.entries()){
   const u=new URL(url)
   if(u.protocol!=='https:')continue
   const a=node('a',(i+1)+'. '+u.hostname.replace(/^www\./,''))
   a.href=u.href;a.target='_blank';a.rel='noreferrer';s.append(a)
 }
 return s
}
export function options(target,values,label){
 $(target).replaceChildren(...(label?[new Option(label,'')]:[]),...values.map(x=>typeof x==='string'?new Option(x,x):new Option(x[1],x[0])))
}
export function csv(file,rows,columns){
 const quote=v=>'"'+String(v??'').replace(/^[=+@\t-]/,m=>"'"+m).replaceAll('"','""')+'"'
 const text=[columns,...rows.map(r=>columns.map(k=>Array.isArray(r[k])?r[k].join(' | '):r[k]))].map(r=>r.map(quote).join(',')).join('\r\n')
 const a=node('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}))
 a.download=file+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export function copy(){
 const b=button('Copy link',async()=>{
  const link=location.href.split('#')[0]+'#event='+document.querySelector('#items [aria-current]')?.dataset.id;try{await navigator.clipboard.writeText(link);b.textContent='Link copied';setTimeout(()=>b.textContent='Copy link',2000)}
  catch{const x=node('input');x.readOnly=true;x.value=link;x.setAttribute('aria-label','Record link');b.replaceWith(x);x.select()}
 })
 return b
}
export function selectRecord(id,go=false){
 const items=$('items')
 const current=items.querySelector('[aria-current=true]')
 if(current)current.removeAttribute('aria-current')
 const selected=Array.from(items.children).find(item=>item.dataset.id===id)
 if(selected){
   selected.setAttribute('aria-current','true')
   const y=selected.getBoundingClientRect().top-items.getBoundingClientRect().top
   if(y<0||y+selected.offsetHeight>items.clientHeight)items.scrollTop+=y-5
 }
 if(go){$('detail').focus({preventScroll:true});$('detail').scrollIntoView({block:'nearest'})}
}
export function trouble(){
 $('error').textContent='The records could not be loaded. Reload this page or open the JSON download below.'
}
