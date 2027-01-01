import {refreshLidl,type Prices} from "./prices"
import {zh,dishes,foods,steps,translate} from './zh'
import {meals} from './meals'
import {RefreshCw,Compass,CalendarDays,Heart,ShoppingBasket,BookOpen,UsersRound,ChevronDown,Search,Dices,Drumstick,Carrot,SlidersHorizontal,Clock3,Flame,Dumbbell,Plus,Minus,X,Check,ArrowRight,Trash2,Volume2,ShoppingCart,ChevronRight,MapPin,Repeat2,ChefHat} from 'lucide'
type Meal=typeof meals[number]
type Entry={id:number,n:number,day?:string}
type State={saved:number[],portions:number,cart:Entry[],week:Entry[],done:string[],known:string[],owned:string[],store:number}
const state:State=JSON.parse(localStorage.kaifan||'null')||{saved:[],portions:2,cart:[],week:[],done:[],known:[],owned:[],store:0}
const $=(s:string)=>document.querySelector<HTMLElement>(s)!
const main=$('main'),modal=$('dialog') as HTMLDialogElement
const icon=(data:typeof Heart,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${data.map(([tag,a])=>`<${tag} ${Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`
const btn=(a:string,t:string,c='',label='')=>`<button data-a="${a}" class="${c}" ${a==='update'?'title="'+label+'"':''} ${label?'aria-label="'+label+'"':''}>${t}</button>`
const money=(n:number)=>'€'+n.toFixed(2), sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
const fmt=(n:number)=>Number(n.toFixed(2))
const tabs=['Discover','My week','Saved','Cart','Learn'],icons=[Compass,CalendarDays,Heart,ShoppingBasket,BookOpen]
const days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')
const stores=['Best mix','ALDI','Lidl']
const zones=['Groente en fruit · Produce','Pasta en rijst · Dry goods','Houdbaar · Pantry & tins','Zuivel en eieren · Dairy & eggs','Vlees en vega · Chilled','Diepvries · Frozen']
const chips=['All recipes','Quick meals','High protein','Gut friendly','Meal prep','Asian','Air fryer','Vegetarian']
const emoji=['','⚡','💪','🌱','🍱','🥢','🔥','🥬']
const veggies='broccoli cucumber edamame cabbage carrot tomato spinach green pepper mush corn peas potato rocket'.split(' ')
let page=0,chip=0,query='',protein='',veg='',sort=0,limit=0,day='',n=2,current=0,learning='',flipped=false,shopping=0
let prices:Prices
const pack=(k:string,s:number)=>prices[k][s===1?4:5]
const cost=(m:Meal)=>sum(Object.entries(m.ingredients).map(([k,v])=>{let [q,p]=pack(k,state.store||1);return Number(v)*p/q/2}))
const qty=(k:string,v:number)=>fmt(v)+' '+prices[k][3]
const toggle=<T,>(a:T[],v:T)=>a.includes(v)?a.filter(x=>x!==v):[...a,v]
let timer:number
function toast(t:string){$('#toast').innerText=t;$('#toast').className='show';clearTimeout(timer);timer=window.setTimeout(()=>$('#toast').className='',2300)}
function persist(){localStorage.kaifan=JSON.stringify(state)}
function header(){
 $('header').innerHTML=`<div class="top">${btn('page:0','<img src="icon.svg" width="46" alt="">Kaifan','brand')}<nav>${tabs.map((t,i)=>btn('page:'+i,icon(icons[i])+t+(i===3&&state.cart.length?`<sup>${state.cart.length}</sup>`:''),page===i?'active':'')).join('')}</nav><div class="tools">${btn('update',icon(RefreshCw,17),'update',zh?'更新應用程式':'Update app')}${btn('lang',zh?'EN':'繁中','lang')}${btn('portion',icon(UsersRound,18)+state.portions+' servings'+icon(ChevronDown,16),'pill')}</div></div>`
}
function render(){
 persist();header()
 if(page===1)return week()
 if(page===3)return cart()
 if(page===4)return learn()
 main.innerHTML=`<div class="row heading"><h1>${page?'Saved recipes':day?'Pick for '+day:'What’s cooking?'}<svg width="37" height="38" viewBox="0 0 37 38"><path d="M5 15L10 3M14 21L29 10M17 30L31 31" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/></svg></h1>${btn(day?'page:1':'random',day?'Cancel':icon(Dices)+'Surprise me','primary')}</div>
 <div class="search"><label>${icon(Search,21)}<input type="search" placeholder="Search recipes or ingredients…" aria-label="Search recipes"></label>
 ${btn('protein',icon(Drumstick)+(protein||'Protein')+icon(ChevronDown,16),protein?'on':'')}
 ${btn('veg',icon(Carrot)+(veg?prices[veg][0]:'Vegetables')+icon(ChevronDown,16),veg?'on':'')}
 ${btn('filter',icon(SlidersHorizontal)+'Filters'+(sort||limit?' •':''),sort||limit?'on':'')}</div>
 <div class="chips">${chips.map((t,i)=>btn('chip:'+i,(i?`<span>${emoji[i]}</span>`:'')+t,chip===i?'selected':'')).join('')}</div><div id="grid"></div>`
 const input=$('input') as HTMLInputElement
 input.value=query;input.oninput=()=>{query=input.value;grid();translate()};grid()
}
function results(){
 const list=meals.filter(m=>(page!==2||state.saved.includes(m.id))&&(!protein||m.type===protein)&&(!veg||m.ingredients[veg])&&(!limit||cost(m)<=limit)&&
 [true,m.time<=20,m.protein>=35,m.flags.includes('G'),m.flags.includes('M'),m.flags.includes('A'),m.flags.includes('F'),m.flags.includes('V')][chip]&&
 query.toLowerCase().trim().split(/\s+/).every(w=>[m.name,dishes[m.id][0],m.type,...Object.keys(m.ingredients).flatMap(k=>[k,foods[prices[k][0]],...prices[k].slice(0,2)])].join(' ').toLowerCase().includes(w)))
 return sort===1?list.sort((a,b)=>cost(a)-cost(b)):sort===2?list.sort((a,b)=>a.time-b.time):sort===3?list.sort((a,b)=>b.protein-a.protein):list
}
const heart=(m:Meal)=>btn('save:'+m.id,icon(Heart,21),'heart '+(state.saved.includes(m.id)?'liked':''),state.saved.includes(m.id)?'Unsave':'Save')
const stats=(m:Meal)=>`<div class="stats">${icon(Dumbbell,17)}${m.protein}g protein <i></i>${icon(Flame,17)}${m.kcal} kcal</div>`
function grid(){
 const list=results()
 $('#grid').innerHTML=list.map(m=>`<article><button class="card" data-a="open:${m.id}"><div class="photo"><img alt="" src="${m.id}.webp" loading="lazy"><b>${icon(Clock3,15)} ${m.time} min</b></div><div class="info"><h2>${zh?dishes[m.id][0]:m.name}</h2>${stats(m)}<div class="price">${money(cost(m))} <small>/ serving</small></div></div></button>${heart(m)}${btn((day?'open:':'add:')+m.id,icon(day?CalendarDays:ShoppingCart,19)+icon(Plus,12),'add',day?'Pick meal':'Add to cart')}</article>`).join('')||`<section><h2>${page&&!state.saved.length?'Tap a heart to save a recipe':'No matching meals'}</h2>${btn('reset','Browse all recipes','primary')}</section>`
}
function show(html:string){
 modal.innerHTML=btn('close',icon(X),'close','Close')+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function picker(title:string,options:string[],a:string,v:string,labels=options){
 show(`<section><h2>${title}</h2><div class="choices">${options.map((o,i)=>btn(a+':'+o,labels[i]||'Any',v===o?'selected':'')).join('')}</div></section>`)
}
function filters(){
 show(`<section><h2>Filters</h2><h3>Sort by</h3><div class="choices">${['Recommended','Lowest cost','Fastest','Most protein'].map((t,i)=>btn('sort:'+i,t,sort===i?'selected':'')).join('')}</div><h3>Budget per serving</h3><div class="choices">${[0,2,3,4].map(v=>btn('limit:'+v,v?'Up to €'+v:'Any',limit===v?'selected':'')).join('')}</div><p>Quick meals take up to 20 min with rice ready. High protein means 35 g or more per serving. Gut friendly highlights fibre from beans, vegetables or both.</p>${btn('reset','Clear all')} ${btn('apply','Show '+results().length+' recipes','primary')}</section>`)
}
function stepper(a:string,v:number){
 return `<div class="step">${btn(a+':-1',icon(Minus,16),'','Fewer servings')}${v}${btn(a+':1',icon(Plus,16),'','More servings')}</div>`
}
function instructions(m:Meal){
 const g=m.ingredients,s=[];if(zh)return steps(m.id,m.key,g,n)
 if(g.rice)s.push('Start with cooked rice. For fresh rice, rinse the dry amount listed and follow your rice cooker markings. Allow an extra 15–30 minutes.')
 if(g.potato)s.push(m.id===44?'Dice potatoes into 2 cm cubes. Boil in salted water for 12–15 minutes until fork-tender.':'Cut potatoes into thin wedges, toss with a little oil and salt. Air-fry at 200°C for 18–22 minutes, shaking halfway. Cook in batches if crowded.')
 if(g.noodle||g.pasta)s.push('Boil '+(g.noodle?'noodles':'spaghetti')+' following the pack time. Save a cup of cooking water and drain.')
 if(g.green||g.broccoli||g.peas||g.edamame)s.push('Boil '+(g.green?'trimmed green beans for 10–12 minutes':g.broccoli?'small broccoli florets for 3–4 minutes':'the frozen vegetables for the time on the pack until piping hot')+' and drain.')
 const cook:Record<string,string>={
 chicken:'Dice chicken into 2 cm pieces. Pan-fry in a little oil over medium-high heat for 7–10 minutes, turning until golden and cooked through (75°C inside).',
 steak:'Pat steak dry and season. Sear in a hot oiled pan for 2–4 minutes per side depending on thickness, to 63°C inside. Rest 5 minutes. Slice across the grain.',
 salmon:'Pat thawed salmon dry. Air-fry at 190°C for 8–12 minutes or pan-fry over medium heat for 4–6 minutes per side until it flakes (63°C).',
 tofu:'Pat tofu dry, cube and fry in a thin layer of hot oil for 8–10 minutes. Turn to crisp all sides.',
 beef:m.id===39?'Season beef, roll into walnut-sized balls. Air-fry at 190°C for 12–15 minutes, turning halfway, until 71°C inside.':'Brown mince in a hot pan for 6–8 minutes, breaking up lumps. Cook through to 71°C.',
 shrimp:'Pat thawed, peeled prawns dry. Sear in oil for 1–2 minutes each side until opaque and cooked through.',
 pork:'Thinly slice pork across the grain. Stir-fry in hot oil for 5–7 minutes until cooked through, then set aside.'}
 if(cook[m.key])s.push(cook[m.key])
 s.push(m.finish.replace('700 ml water for two',350*n+' ml water').replace('500 ml water for two',250*n+' ml water'))
 return s
}
function detail(){
 const m=meals[current]
 show(`<div class="hero"><img src="${current}.webp" alt="">${heart(m)}</div><section><h2>${zh?dishes[m.id][0]:m.name}</h2>${stats(m)}<p>${m.time} min · Approx. ${money(cost(m)*n)} for ${n} · Nutrition per serving</p>
 <div class="row"><strong>Servings</strong>${stepper('n',n)}</div><div class="actions">${btn('cartMeal',icon(ShoppingBasket)+'Add to cart','primary')}${btn('schedule',icon(CalendarDays)+(day?'Add to '+day:'Plan meal'))}</div>
 <h3>Ingredients</h3>${Object.entries(m.ingredients).map(([k,v])=>`<div class="line"><div>${prices[k][0]} <small>${prices[k][1]}</small></div><strong>${qty(k,+v*n/2)}</strong></div>`).join('')}
 <p>Have oil, salt and pepper handy. Weights are before cooking or draining. Drain tins of fish, pulses and corn. Thaw frozen meat and fish in the fridge.</p>
 <h3>How to cook</h3>${instructions(m).map((s,i)=>`<div class="instruction"><b>${i+1}</b>${s}</div>`).join('')}
 ${m.flags.includes('M')?'<p>Prep ahead · Cool promptly in shallow portions. Refrigerate at 4°C within an hour. Eat within 24 hours or freeze. Reheat once until steaming. Keep salad and dressing separate.</p>':''}
 <small>Estimates based on ingredient use at ${stores[state.store||1]}. Pack costs appear in your cart. Photos are illustrative.</small></section>`)
}
function entry(e:Entry,i:number,week=false){
 const m=meals[e.id],a=week?'week':'cart'
 return `<div class="entry">${btn('open:'+e.id,`<img src="${e.id}.webp" alt=""><div>${zh?dishes[m.id][0]:m.name}<small>${e.n} servings · ${money(cost(m)*e.n)}</small></div>`)}${stepper(a+'N:'+i,e.n)}${btn(a+'Del:'+i,icon(Trash2,17),'','Remove meal')}</div>`
}
function week(){
 main.innerHTML=`<div class="row heading"><h1>My week</h1>${btn('fill',icon(Dices)+'Fill gaps','primary')}</div><div class="panel">${days.map(d=>{
 const i=state.week.findIndex(e=>e.day===d)
 return `<div class="weekday"><strong>${d}</strong>${i<0?btn('pick:'+d,icon(Plus,16)+'Pick meal'):entry(state.week[i],i,true)}</div>`
 }).join('')}</div>${state.week.length?`<div class="row bar"><strong>${money(sum(state.week.map(e=>cost(meals[e.id])*e.n)))} in ingredients</strong>${btn('sendWeek',icon(ShoppingBasket)+'Add week to cart','primary')}</div>`:''}`
}
function basket(){
 const totals:Record<string,number>={}
 for(const e of state.cart)for(const [k,v] of Object.entries(meals[e.id].ingredients))totals[k]=(totals[k]||0)+Number(v)*e.n/2
 return Object.entries(totals).map(([k,v])=>{
 const offers=[1,2].map(s=>{const [q,p,name,id,size]=pack(k,s),count=Math.ceil(v/q)
 return {s,count,name,size:size||qty(k,q),price:count*p,estimate:!id}})
 const best=offers[0].price<=offers[1].price?0:1
 const o=offers[state.store?state.store-1:best]
 const zone=o.s===2&&['salmon','shrimp'].includes(k)?4:prices[k][2]
 return {k,v,offers,...o,zone,owned:state.owned.includes(k),checked:state.done.includes(k+o.s+'-'+o.count)}
 }).sort((a,b)=>a.zone-b.zone)
}
function cart(){
 const rows=basket(),list=rows.filter(r=>!r.owned)
 const total=(store:number)=>money(sum(list.map(r=>store?r.offers[store-1].price:r.price)))
 const active=list.filter(r=>r.s===shopping),next=active.find(r=>!r.checked)
 main.innerHTML=`<div class="row heading"><h1>${shopping?stores[shopping]:'Shopping cart'}</h1>${shopping?btn('shop:0','Exit shop'):rows.length?btn('clear',icon(Trash2,16)+'Clear'):''}</div>`
 if(!rows.length){main.innerHTML+=`<section><h2>Your cart is empty</h2><p>Add a recipe or plan your week to build a shopping list.</p>${btn('reset','Find recipes','primary')}</section>`;return}
 if(!shopping)main.innerHTML+=`<details class="panel"><summary>${state.cart.length} meals in your cart · Edit servings</summary>${state.cart.map((e,i)=>entry(e,i)).join('')}</details>
 <div class="stores">${stores.map((s,i)=>btn('store:'+i,s+'<strong>'+total(i)+'</strong>',i===state.store?'selected':'')).join('')}</div>
 <p>Estimated checkout totals for whole packs. Best mix picks the cheaper pack combination per item. Tap an item you already have to exclude it. ${btn('sources','Price details','link')}</p>
 ${rows.some(r=>r.owned)?'<h3>Already at home</h3>'+rows.filter(r=>r.owned).map(r=>btn('own:'+r.k,prices[r.k][0]+icon(X,14))).join(''):''}`
 else main.innerHTML+=`<div class="panel next">${icon(MapPin)} ${next?'Next · '+zones[next.zone]:'All picked up!'} <small>${active.filter(r=>r.checked).length} / ${active.length}</small></div>`
 for(const s of [1,2]){
 const items=list.filter(r=>r.s===s)
 if(!items.length||shopping&&shopping!==s)continue
 main.innerHTML+=`<section class="panel"><div class="row"><h2>${stores[s]} · ${money(sum(items.map(r=>r.price)))}</h2>${shopping?'':btn('shop:'+s,'Start shop'+icon(ArrowRight,16),'primary')}</div>
 ${items.map((r,i)=>{
 const alt=r.offers[2-s]
 return (r.zone!==items[i-1]?.zone?'<h3>'+zones[r.zone]+'</h3>':'')+btn((shopping?'check:'+r.k+s+'-'+r.count:'own:'+r.k),`${shopping?'<b>'+(r.checked?icon(Check):'')+'</b>':''}<div>${r.count} × ${r.name.replaceAll('_',' ')} · ${r.size}<small>${zh?foods[prices[r.k][0]]:prices[r.k][0]} · Need ${qty(r.k,r.v)}${r.estimate?' · Estimated pack':''}</small>${shopping?'':'<small>'+stores[alt.s]+' '+money(alt.price)+(alt.estimate?' est.':'')+' · '+alt.count+' × '+alt.size+'</small>'}</div><strong>${money(r.price)}</strong>`,'item '+(shopping&&r.checked?'checked':''))
 }).join('')}</section>`
 }
}
const zhTips:Record<string,string>={chicken:'Kipfilet 是雞胸，kipdijfilet 是較嫩滑的雞髀肉。',steak:'快煎可選 kogelbiefstuk，逆紋切更嫩。',potato:'Kruimig 粉質適合薯角，vastkokend 結實適合沙律。',soy:'Zoute sojasaus 是鹹豉油，ketjap manis 則偏甜。',peanut:'100% pindakaas 只含花生，加溫水、豉油和檸檬汁可做沙嗲汁。',rice:'Pandanrijst 是香米，zilvervliesrijst 是糙米。',edamame:'冷凍區找去殼毛豆，亦可改用青豆。',beans:'Uitlekgewicht 是瀝乾後重量，方便比較罐頭。',tofu:'冷藏素食區找豆腐，抹乾較容易煎脆。',chili:'Sambal oelek 是辣椒醬，先試半茶匙。',salmon:'Diepvries 是冷凍，可與鮮魚比較每公斤價格。',yogurt:'Naturel 是原味，magere kwark 較濃稠，蛋白質豐富。'}
const tips:Record<string,string>={
 chicken:'Filet means breast here. Kipdijfilet is thigh, which stays juicy in a hot pan.',steak:'Look for kogelbiefstuk for quick searing. Slice across the visible muscle fibres.',potato:'Kruimig means floury, ideal for crispy wedges. Vastkokend stays firm for salad.',soy:'Choose zoute sojasaus for savoury dishes. Ketjap manis is much sweeter.',peanut:'100% pindakaas is just peanuts. Whisk with warm water, soy and lemon for satay sauce.',rice:'Pandanrijst is fragrant jasmine rice. Zilvervliesrijst is wholegrain brown rice.',edamame:'Check the freezer for shelled sojabonen. Swap in tuinerwten if unavailable and cook as directed.',beans:'Uitlekgewicht is the drained weight. Compare cans by how many beans you get after draining.',tofu:'Find tofu in the chilled vega section. Press it dry to get a crispy crust.',chili:'Sambal oelek is ground chilli. Start with half a teaspoon and taste.',salmon:'Diepvries means frozen. Compare the price per kilo with fresh fish.',yogurt:'Naturel means plain. Magere kwark is a thicker high-protein alternative.'}
function learn(){
 const keys=Object.keys(prices)
 if(!learning)learning=keys.find(k=>!state.known.includes(k))||keys[0]
 const [en,nl,z]=prices[learning]
 main.innerHTML=`<div class="row heading"><h1>Learn Dutch</h1><strong>${state.known.length} / ${keys.length} learned</strong></div><section class="panel flash"><small>${zones[z]}</small>${btn('speak',icon(Volume2),'','Pronounce word')}${btn('flip','<h1>'+nl+'</h1>'+(flipped?'<h2>'+en+'</h2><p>'+(zh?(zhTips[learning]||'在 '+zones[z].split(' · ')[0]+' 區找 '+nl+'，可比較每公斤或每公升價格。'):tips[learning]||'Look for '+nl.toLowerCase()+' in '+zones[z].split(' · ')[0]+'. Compare the small print for prijs per kilo or per liter.')+'</p>':'Tap to reveal'),'face')}<div class="actions">${btn('skip',icon(Repeat2)+'Practice later')}${btn('known',icon(Check)+'Got it','primary')}</div></section><h2>Supermarket tricks</h2>${['Prijs per kilo|The smallest shelf label often shows the price per kilo. Use it to compare value, then check whether you can finish the larger pack.','1 + 1 gratis|Buy one, get one free. Check whether a loyalty card is required and whether you can freeze the extra pack.','THT or TGT?|Ten minste houdbaar tot is best before. Te gebruiken tot is use by, a safety deadline. Cook or freeze before it expires.','Toko|An Asian grocer. A useful backup for sambal, noodles and soy sauce when your local discount shop has a limited range.'].map(t=>{let [a,b]=t.split('|');return '<details class="panel"><summary>'+a+'</summary><p>'+b+'</p></details>'}).join('')}`
}
function reset(){chip=limit=sort=0;query=protein=veg='';page=0}
function change(v:number,d:number){return Math.max(1,Math.min(12,v+d))}
document.addEventListener('click',ev=>{
 const el=(ev.target as HTMLElement).closest<HTMLElement>('[data-a]')
 if(!el)return
 const [a,v,w]=el.dataset.a!.split(':'),i=+v
 switch(a){
 case 'update':modal.close();void updateApp();return
 case 'lang':localStorage.language=zh?'en':'zh';location.reload();return
 case 'page':page=i;day='';shopping=0;scrollTo(0,0);break
 case 'reset':reset();break
 case 'chip':chip=i;document.querySelectorAll('.chips button').forEach((b,j)=>b.classList.toggle('selected',j===i));grid();return
 case 'protein':return picker('Choose protein',['',...new Set(meals.map(m=>m.type))],'p',protein)
 case 'veg':return picker('Choose a vegetable',['',...veggies],'v',veg,['',...veggies.map(k=>prices[k][0])])
 case 'p':protein=v;break
 case 'v':veg=v;break
 case 'filter':return filters()
 case 'sort':sort=i;render();return filters()
 case 'limit':limit=i;render();return filters()
 case 'portion':return show('<section><h2>Default servings</h2><p>For new meals and cart additions</p>'+stepper('portionN',state.portions)+'<hr>'+btn('update',icon(RefreshCw,17)+(zh?'更新應用程式':'Update app'))+'</section>')
 case 'portionN':state.portions=change(state.portions,i);persist();header();el.closest('.step')!.outerHTML=stepper('portionN',state.portions);return
 case 'save':state.saved=toggle(state.saved,i);persist();header();if($('#grid'))grid();if(modal.open)el.outerHTML=heart(meals[i]);return
 case 'random':{const r=results();if(!r.length)return toast('Clear a filter to find more meals');current=r[Math.floor(Math.random()*r.length)].id;n=state.portions;return detail()}
 case 'open':current=i;n=state.portions;return detail()
 case 'n':{const offset=modal.scrollTop;n=change(n,i);detail();modal.scrollTop=offset;return}
 case 'schedule':if(!day)return picker('Choose a day',days,'assign','',days.map(d=>d+(state.week.some(e=>e.day===d)?' · replace':'')))
 case 'assign':state.week=state.week.filter(e=>e.day!==(day||v));state.week.push({id:current,n,day:day||v});page=1;day='';scrollTo(0,0);break
 case 'pick':day=v;reset();scrollTo(0,0);break
 case 'fill':{const pool=meals.filter(m=>!state.week.some(e=>e.id===m.id)&&cost(m)<3.5);for(const d of days)if(!state.week.some(e=>e.day===d))state.week.push({id:pool.splice(Math.floor(Math.random()*pool.length),1)[0].id,n:state.portions,day:d});break}
 case 'sendWeek':state.cart=[...state.cart.filter(e=>!e.day),...state.week.map(e=>({...e}))];page=3;scrollTo(0,0);break
 case 'cartMeal':case 'add':state.cart.push(a==='add'?{id:i,n:state.portions}:{id:current,n});toast('Added to cart · '+(a==='add'?state.portions:n)+' servings');modal.close();persist();header();if(page===3)cart();return
 case 'weekN':case 'cartN':{const e=(a==='weekN'?state.week:state.cart)[i];e.n=change(e.n,+w);break}
 case 'weekDel':case 'cartDel':(a==='weekDel'?state.week:state.cart).splice(i,1);break
 case 'shop':shopping=i;scrollTo(0,0);break
 case 'store':state.store=i;break
 case 'own':state.owned=toggle(state.owned,v);break
 case 'check':state.done=toggle(state.done,v);break
 case 'clear':return show('<section><h2>Clear shopping cart?</h2><p>Your week and saved recipes will stay.</p>'+btn('empty','Clear cart','primary')+'</section>')
 case 'empty':state.cart=[];state.done=[];state.owned=[];break
 case 'refresh':{
 el.innerText=zh?'更新中…':'Updating…'
 ;(el as HTMLButtonElement).disabled=true
 refreshLidl(prices).then(count=>{
 localStorage.lidl=JSON.stringify(Object.entries(prices).map(([k,row])=>[k,row[5]]))
 modal.close();render();translate();toast(zh?'已更新 '+count+' 款 Lidl 包裝':count+' Lidl packs refreshed')
 }).catch(()=>{el.innerText=zh?'無法更新，重試':'Unavailable · Retry';(el as HTMLButtonElement).disabled=false})
 return
 }
 case 'sources':return show(`<section><h2>Pack prices</h2><p>Kaifan compares one representative pack per ingredient at each store. Prices come from <a href="https://www.aldi.nl/producten.html">ALDI NL</a> and <a href="https://www.checkjebon.nl">Checkjebon</a> for Lidl. Missing packs use labelled estimates. Garlic clove counts are approximate.</p><p>Snapshot data, not live inventory. Prices, offers, availability and aisle order vary by branch. Check labels in store. Oil, salt and pepper are pantry basics.</p>${btn('refresh',zh?'更新 Lidl 價格（約 10 MB）':'Refresh Lidl prices (~10 MB)','primary')}</section>`)
 case 'speak':{const u=new SpeechSynthesisUtterance(prices[learning][1]);u.lang='nl-NL';speechSynthesis.speak(u);return}
 case 'flip':flipped=!flipped;break
 case 'known':case 'skip':{if(a==='known'&&!state.known.includes(learning))state.known.push(learning);let keys=Object.keys(prices),j=keys.indexOf(learning);learning=[...keys.slice(j+1),...keys.slice(0,j+1)].find(k=>!state.known.includes(k))||keys[(j+1)%keys.length];flipped=false;break}
 }
 modal.close();render()
})
document.addEventListener('click',translate)
modal.onclick=e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()}
fetch('prices.json').then(r=>r.json()).then(data=>{prices=data
 if(localStorage.lidl)for(const [k,p] of JSON.parse(localStorage.lidl)){
 const a=prices[k]?.[5]
 if(a&&a[3]&&a[3]===p[3]&&a[4]===p[4]&&Number.isFinite(p[1]))a[1]=p[1]
 }
 render();translate()}).catch(()=>main.innerText='Unable to load meals. Reconnect and refresh.')
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')

async function updateApp(){
 toast(zh?'正在檢查更新…':'Checking for updates…')
 try{
  const reg=await navigator.serviceWorker?.getRegistration()
  if(reg){
   await reg.update()
   const worker=reg.installing||reg.waiting
   if(worker&&worker.state!=='activated'){
    await new Promise<void>((resolve,reject)=>{
     const timeout=setTimeout(reject,30000)
     worker.addEventListener('statechange',()=>{
      if(worker.state==='activated'){clearTimeout(timeout);resolve()}
      if(worker.state==='redundant'){clearTimeout(timeout);reject()}
     })
    })
   }
  }
  location.reload()
 }catch{
  toast(zh?'未能更新，請檢查網絡。':'Update unavailable. Check your connection.')
 }
}
