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

// Preserve the precision of each source. Inclusive date bounds, in UTC days.
export function bounds(date){
 if(!/^\d{4}(-\d\d(-\d\d)?)?$/.test(date))throw Error('Expected an ISO date')
 const [year,month=1,day=1]=date.split('-').map(Number)
 const first=Date.UTC(year,month-1,day)
 if(!new Date(first).toISOString().startsWith(date))throw Error('Invalid calendar date')
 const last=date.length===10?first:Date.UTC(year,date.length===4?12:month,0)
 return [first/86400000,last/86400000]
}

export function launchGaps(rows,pairs){
 const records=new Map(rows.map(r=>[r.id,r]))
 return pairs.map(pair=>{
  const us=records.get(pair.us),ca=records.get(pair.canada)
  if(!pair.label||us?.market!=='United States'||ca?.market!=='Canada'||
     ca.service!==us.service||ca.kind!==us.kind)throw Error('Check the paired events for '+pair.label)
  const [a,b]=bounds(us.date),[c,d]=bounds(ca.date)
  if(c<b)throw Error('Expected a US launch before Canada')
  return {label:pair.label,us,ca,min:c-b,max:d-a}
 })
}
