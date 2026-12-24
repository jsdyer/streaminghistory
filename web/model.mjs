export const unique=(rows,field)=>[...new Set(rows.map(r=>r[field]))].sort()
export function filter(rows,q='',market='',kind=''){
 const words=q.toLowerCase().trim().split(/\s+/)
 return rows.filter(r=>{
   if((market&&r.market!==market)||(kind&&r.kind!==kind))return false
   const text=[r.title,r.detail,r.service,r.date,r.kind,r.market].join(' ').toLowerCase()
   return words.every(w=>text.includes(w))
 })
}
export function chronology(rows){
 return [...rows].sort((a,b)=>a.date.localeCompare(b.date))
}
export function parallel(rows,first,second){
 const years=new Map()
 for(const item of chronology(rows)){
  const col=[first,second].indexOf(item.service)
  if(col<0)continue
  const y=item.date.slice(0,4)
  if(!years.has(y))years.set(y,[[],[]])
  years.get(y)[col].push(item)
 }
 return years
}
