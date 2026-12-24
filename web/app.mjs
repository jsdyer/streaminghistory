import {$,node,json,readable,button,sources,options,csv,copy,selectRecord,trouble} from './ui.mjs'
import {filter,chronology,unique,parallel,launchGaps} from './model.mjs'
async function main(){
 const [data,settings]=await Promise.all([json('events'),json('settings')])
 const all=chronology(data),services=unique(all,'service')
 let rows=all,index=0
 $('reviewed').textContent=readable(settings.reviewed)
 $('range').textContent=all[0].date.slice(0,4)+' – '+all.at(-1).date.slice(0,4)
 options('market',unique(all,'market'),'All scopes')
 options('kind',unique(all,'kind'),'All types')
 options('first',services)
 const detail=$('detail')
 function link(id){
   history.replaceState(null,'',location.pathname+location.search+(id?'#event='+id:''))
 }
 function paint(i,go=false,notify=true){
   index=i
   const row=rows[i]
   $('prev').disabled=!row||index===0
   $('next').disabled=!row||index===rows.length-1
   $('scrub').value=i
   $('count').textContent=(row?i+1:0)+' of '+rows.length
   $('selected').textContent=row?readable(row.date):'No matches'
   $('scrub').setAttribute('aria-valuetext',row?readable(row.date)+' '+row.title:'No matches')
   if(notify)link(row?.id)
   if(!row){
    detail.replaceChildren(node('h2','No matches'),node('p','Try a service name, change the scope or clear the filters.'),button('Show everything',()=>reset(settings.opening)))
    return
   }
   const info=node('div',null,'row')
   info.append(node('span',row.service,'name'),node('span',row.kind,'chip'))
   const meta=node('div',readable(row.date)+'  ·  '+row.market,'dateline')
   const actions=node('div',null,'actions')
   actions.append(copy(),button('Compare '+row.service,()=>{
    $('first').value=row.service
    setupCompare()
    $('compare').focus({preventScroll:true});$('compare-box').scrollIntoView({block:'start'})
   }),button('Browse list ↓',()=>$('items').querySelector('[aria-current]')?.focus(),'back'))
   if(gaps.some(g=>g.us===row||g.ca===row)){
    const jump=node('a','Compare launch dates ↓')
    jump.href='#launch-gaps'
    actions.append(jump)
   }
   detail.replaceChildren(info,node('h2',row.title),meta,node('p',row.detail),node('h3',row.sources.length>1?'Sources':'Source','mono'),sources(row),actions)
   selectRecord(row.id,go)
 }
 function render(id,go=false,notify=true){
   rows=filter(all,$('q').value,$('market').value,$('kind').value)
   $('matches').textContent=rows.length+' milestone'+(rows.length===1?'':'s')
   $('start').textContent=rows[0]?.date.slice(0,4)||''
   $('end').textContent=rows.at(-1)?.date.slice(0,4)||''
   $('scrub').max=Math.max(0,rows.length-1)
   $('scrub').disabled=rows.length<2
   $('csv').disabled=!rows.length
   $('items').replaceChildren(...rows.map((r,i)=>{
    const b=button(null,()=>paint(i,true))
    b.dataset.id=r.id
    b.append(node('small',readable(r.date)+' · '+r.service),node('span',r.title))
    return b
   }))
   paint(Math.max(0,rows.findIndex(r=>r.id===id)),go,notify)
 }
 function reset(id,go=false,notify=true){
   for(const f of ['q','market','kind'])$(f).value=''
   render(id,go,notify)
 }
 function comparison(){
   const first=$('first').value,second=$('compare').value,box=$('comparison')
   box.replaceChildren()
   if(!second){
     box.append(node('p','Select a second service to line up their histories.'))
     return
   }
   const heading=node('div',null,'pair names')
   heading.append(node('strong',first),node('strong',second));box.append(heading)
   for(const [year,cols] of parallel(all,first,second)){
     const line=node('div',null,'pair')
     for(const group of cols){
       const cell=node('div')
       for(const r of group){
         const b=button(null,()=>reset(r.id,true))
         b.append(node('small',readable(r.date)+' · '+r.market),node('span',r.title))
         b.setAttribute('aria-label',r.service+', '+r.title+', '+readable(r.date))
         cell.append(b)
       }
       line.append(cell)
     }
     box.append(node('h3',year,'mono year'),line)
   }
 }
 function setupCompare(){
   const before=$('compare').value
   options('compare',services.filter(s=>s!==$('first').value),'Choose a service')
   $('compare').value=before&&before!==$('first').value?before:$('first').value==='Spotify'?'Google Play Music':'Spotify'
   comparison()
 }
 const gaps=launchGaps(all,settings.pairs)
 function drawGaps(){
   const order=$('gap-sort').value
   const scale=Math.max(1,...gaps.map(g=>g.max))
   const format=n=>n.toLocaleString('en-CA')
   const sorted=[...gaps].sort((a,b)=>order==='canada'?a.ca.date.localeCompare(b.ca.date):
     order==='longest'?b.min-a.min:a.min-b.min)
   $('gaps').replaceChildren(...sorted.map(({label,us,ca,min,max})=>{
     const entry=node('div',null,'gap')
     const bar=node('span',null,'gap-bar')
     bar.setAttribute('aria-hidden','true')
     for(const amount of [min,max-min]){
       const segment=node('span')
       segment.style.width=100*amount/scale+'%'
       bar.append(segment)
     }
     const dates=node('div',null,'dates')
     for(const r of [us,ca]){
       const b=button((r===us?'US':'Canada')+' · '+readable(r.date),()=>reset(r.id,true))
       b.setAttribute('aria-label',label+', '+b.textContent)
       dates.append(b)
     }
     entry.append(node('strong',label),bar,node('b',format(min)+(max===min?'':'–'+format(max))+' days'),dates)
     return entry
   }))
 }
 $('gap-sort').onchange=drawGaps
 drawGaps()
 $('first').onchange=setupCompare
 $('compare').onchange=comparison
 $('reset').onclick=()=>reset(settings.opening)
 $('prev').onclick=()=>paint(index-1)
 $('next').onclick=()=>paint(index+1)
 $('scrub').oninput=e=>paint(Number(e.target.value))
 $('csv').onclick=()=>csv('music-history',rows,['id','date','service','market','kind','title','detail','sources'])
 for(const f of ['q','market','kind'])$(f).oninput=()=>render(rows[index]?.id)
 for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>reset(b.dataset.open,true)
 function route(){
   const target=new URLSearchParams(location.hash.slice(1)).get('event')
   const initial=all.find(r=>r.id===target)||all.find(r=>r.id===settings.opening)||all[0]
   reset(initial.id,Boolean(target),false)
   $('first').value=initial.service
   setupCompare()
 }
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#event=')||!location.hash)route()})
 route()
 if(location.hash==='#launch-gaps')$('launch-gaps').scrollIntoView()
}
main().catch(err=>{trouble();console.error(err)})
