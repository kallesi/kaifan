import {picture} from './art'
import {cooking} from './cooking'
import {cuisines,lazy,freeze,extraSteps,notes,pantry,workflow} from './extras'
import {animate,pop,navigate,centerChip,installSheet} from './motion'
import {refreshPrices,stores,storeIds,supermarkets,getPack,supermarketPack,type Prices} from "./prices"
import {zh,dishes,foods,steps,translate} from './zh'
import {meals} from './meals'
import {Refrigerator,RefreshCw,Compass,CalendarDays,Heart,ShoppingBasket,UsersRound,ChevronDown,Search,Dices,Drumstick,Carrot,SlidersHorizontal,Clock3,Flame,Dumbbell,Plus,Minus,X,Check,ArrowRight,Trash2,ShoppingCart,ChevronRight,MapPin,ChefHat} from 'lucide'
type Meal=typeof meals[number]
type Entry={id:number,n:number,day?:string}
type State={saved:number[],portions:number,cart:Entry[],extras:(Entry & {k:string})[],week:Entry[],done:string[],owned:string[],store:number}
const state:State=JSON.parse(localStorage.kaifan||'null')||{saved:[],portions:2,cart:[],week:[],done:[],owned:[],store:0}
state.extras??=[]
const cartCount=()=>state.cart.length+state.extras.length
if(state.store===1)state.store=2
const $=(s:string)=>document.querySelector<HTMLElement>(s)!
const main=$('main'),modal=$('dialog') as HTMLDialogElement
installSheet(modal)
const positions:number[]=[]
const icon=(data:typeof Heart,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${data.map(([tag,a])=>`<${tag} ${Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`
const btn=(a:string,t:string,c='',label='')=>`<button data-a="${a}" class="${c}" ${a==='update'?'title="'+label+'"':''} ${label?'aria-label="'+label+'"':''}>${t}</button>`
const money=(n:number)=>'€'+n.toFixed(2), sum=(a:number[])=>a.reduce((x,y)=>x+y,0)
const fmt=(n:number)=>Number(n.toFixed(2))
const tabs=['Discover','My week','Saved',zh?'雪櫃':'Fridge','Cart'],icons=[Compass,CalendarDays,Heart,Refrigerator,ShoppingBasket]
const days='Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ')

const zones=['Groente en fruit · Produce','Pasta en rijst · Dry goods','Houdbaar · Pantry & tins','Zuivel en eieren · Dairy & eggs','Vlees en vega · Chilled','Diepvries · Frozen']
const chips=['All recipes','Extremely lazy','Ninja CREAMi','Quick meals','High protein','Gut friendly','Meal prep','Asian','Air fryer','Vegetarian','Snacks','Movie night']
const emoji=['','🛋️','🍨','⚡','💪','🌱','🍱','🥢','🔥','🥬','🍎','🍿']
const veggies='lettuce celery redonion napa sour aub bok white leek broccoli cucumber edamame cabbage carrot tomato spinach green pepper mush corn peas potato rocket'.split(' ')
let selected:number[]=[],frozen=false
let page=0,chip=0,query='',protein='',veg='',sort=0,limit=0,day='',n=2,current=0,shopping=0
let prices:Prices
const logos:Record<number,string[]>={2:['lidl.svg','aldi.svg'],3:['jumbo.png'],4:['dirk.ico'],5:['ah.png'],6:['toko.svg']}
const brand=(s:number)=>'<span class="storeLogo">'+(s===0?icon(ShoppingBasket,26):logos[s].map(f=>'<img alt="" src="logos/'+f+'">').join(''))+'</span>'
const recipeStore=(m:Meal)=>m.id===78||m.id===83||m.ingredients.onionpowder&&state.store!==3?5:state.store||2
const rateStore=(m:Meal)=>recipeStore(m)===6?'Toko + Lidl/ALDI':stores[recipeStore(m)]
const cost=(m:Meal)=>sum(Object.entries(m.ingredients).map(([k,v])=>{let [q,p]=supermarketPack(prices[k],recipeStore(m));return Number(v)*p/q/2}))
const qty=(k:string,v:number)=>fmt(v)+' '+(k==='microwave'?(zh?'袋':v===1?'bag':'bags'):prices[k][3])
const toggle=<T,>(a:T[],v:T)=>a.includes(v)?a.filter(x=>x!==v):[...a,v]
let timer:number
function toast(t:string){$('#toast').innerText=t;$('#toast').className='show';clearTimeout(timer);timer=window.setTimeout(()=>$('#toast').className='',2300)}
function persist(){
 // A full meal already includes any individual items selected for it.
 state.extras=state.extras.filter(x=>meals[x.id]?.ingredients[x.k]&&!state.cart.some(e=>e.id===x.id&&e.n===x.n))
 localStorage.kaifan=JSON.stringify(state)
}
function header(){
 $('header').innerHTML=`<div class="top">${btn('page:0','<img src="icon.svg" width="46" alt="">Kaifan','brand')}<nav>${tabs.map((t,i)=>btn('page:'+i,icon(icons[i])+t+(i===4&&cartCount()?`<sup>${cartCount()}</sup>`:''),page===i?'active':'')).join('')}</nav><div class="tools">${btn('update',icon(RefreshCw,17),'update',zh?'更新應用程式':'Update app')}${btn('lang',zh?'EN':'繁中','lang')}${btn('portion',icon(UsersRound,18)+state.portions+' servings'+icon(ChevronDown,16),'pill')}</div></div>`
}
function render(){
 persist();header()
 if(page===1)return week()
 if(page===3)return stockPage()
 if(page===4)return cart()
 main.innerHTML=`<div class="row heading discoverHeading"><h1>${page?'Saved recipes':day?'Pick for '+day:'What’s cooking?'}<svg width="37" height="38" viewBox="0 0 37 38"><path d="M5 15L10 3M14 21L29 10M17 30L31 31" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/></svg></h1>${day?btn('page:1','Cancel','primary'):'<div class="discoverActions">'+(!page?btn('quick',icon(Flame,17)+'Super lazy','quick'):'')+btn('random',icon(Dices)+'Surprise me','primary')+'</div>'}</div>
 <div class="search"><label>${icon(Search,21)}<input type="search" placeholder="Search recipes or ingredients…" aria-label="Search recipes"></label>
 ${btn('protein',icon(Drumstick)+(protein||'Protein')+icon(ChevronDown,16),protein?'on':'')}
 ${btn('veg',icon(Carrot)+(veg?prices[veg][0]:'Vegetables')+icon(ChevronDown,16),veg?'on':'')}
 ${btn('filter',icon(SlidersHorizontal)+'Filters'+(sort||limit||selected.length||frozen?' •':''),sort||limit||selected.length||frozen?'on':'')}</div>
 <div class="chips recipeFilters">${btn('ideas',icon(Refrigerator,17)+(zh?'雪櫃煮意':'Cook from fridge'),fromFridge?'selected':'')}${btn('cuisine',(zh?'菜系':'Cuisine')+(selected.length?' · '+selected.length:'')+icon(ChevronDown,14),selected.length?'selected':'')}${btn('frozen','<span>❄️</span>Freezer friendly',frozen?'selected':'')}${chips.map((t,i)=>btn('chip:'+i,(i?`<span>${emoji[i]}</span>`:'')+t,chip===i&&(i>0||(!fromFridge&&!frozen&&!selected.length))?'selected':'')).join('')}</div><div id="activeFilters"></div>${fromFridge?`<div class="matchIntro"><span>${zh?'按現有食材佔餐費的比例排序。估價只計所需份量。':'Ranked by cost covered at home. Estimates cover only the quantities used.'}</span>${btn('manageFridge',zh?'管理雪櫃':'Edit fridge','link')}</div>`:''}<div id="grid"></div>`
 const input=$('input') as HTMLInputElement
 if(chip){const active=$('.chips [data-a="chip:'+chip+'"]'),row=$('.chips');row.scrollLeft=active.offsetLeft-(row.clientWidth-active.offsetWidth)/2}
 input.value=query;input.oninput=()=>{query=input.value;grid();translate()};grid()
}
const aliases=(k:string)=>k==='xanthan'?'xantham gum xantaangom xanthaangom e415 黃原膠粉':k==='chips'?'nachos tex-mex mexican guacamole pico de gallo 墨西哥粟米片 牛油果醬':k==='grana'?'parmesan parmigiano 帕馬森 巴馬臣':''
let fromFridge=false
function fridgeMatch(m:Meal,servings:number){
 const rows=Object.entries(m.ingredients).map(([k,v])=>{
  const [size,price]=supermarketPack(prices[k],recipeStore(m))
  const need=Number(v)*servings/2,have=Math.min(need,stock[k]?.have||0)
  return {k,short:fmt(need-have),value:need*price/size,covered:have*price/size}
 })
 const total=sum(rows.map(r=>r.value)),covered=sum(rows.map(r=>r.covered))
 const missing=rows.filter(r=>r.short>0).sort((a,b)=>(b.value-b.covered)-(a.value-a.covered))
 const used=rows.filter(r=>r.covered>0).sort((a,b)=>b.covered-a.covered)
 return {share:covered/total,missing,used,remaining:Math.max(0,total-covered)}
}
function matchSummary(m:Meal,servings:number,full=false){
 if(!fromFridge)return ''
 const {share,missing,used,remaining}=fridgeMatch(m,servings)
 const top=used.slice(0,3).map(r=>picture(r.k)).join('')
 const line=missing.length?(share<0.01?'&lt;1':Math.min(99,Math.round(share*100)))+(zh?'% 食材費用已涵蓋':'% of cost covered'):(zh?'食材已齊備':'All groceries on hand')
 const short=missing.map(r=>titleOf(r.k)+(full?' '+qty(r.k,r.short):''))
 return `<div class="matchBox${share<0.25?' lowCoverage':''}"><div>${top}<strong>${line}</strong></div>
 ${missing.length?`<small>${zh?'尚欠':'Missing'} · ${(full?short:short.slice(0,2)).join(zh?'、':', ')}${!full&&short.length>2?' +'+(short.length-2):''}</small>
 <small>${zh?'所欠用量估價':'Cost of missing quantities'} ≈ ${money(remaining)}</small>`:''}</div>`
}
function results(){
 const list=meals.filter(m=>(!day||!needsMeat(day)||meat(m))&&(page!==2||state.saved.includes(m.id))&&(!protein||m.type===protein)&&(!veg||m.ingredients[veg]||veg==='pepper'&&(m.ingredients.redpepper||m.ingredients.roasted)||veg==='mush'&&m.ingredients.chestnut)&&(!limit||cost(m)<=limit)&&
 (!frozen||freeze(m.id))&&(!selected.length||selected.some(i=>cuisines[i].ids.includes(m.id)))&&
 [true,!!lazy[m.id],m.flags.includes('K'),m.time<=20&&!m.flags.includes('K'),m.protein>=35,m.flags.includes('G'),m.flags.includes('M'),m.flags.includes('A'),m.flags.includes('F'),m.flags.includes('V'),m.flags.includes('S'),m.flags.includes('N')][chip]&&
 query.toLowerCase().trim().split(/\s+/).every(w=>[m.flags.includes('N')?'movie night healthy snacks chips crisps 電影之夜 薯片 '+(m.name.includes('Nacho')?'doritos nacho cheese 多力多滋':'pringles sour cream and onion 品客 洋蔥'):'',m.flags.includes('K')?'ninja creami ice cream dessert ben jerry frozen yogurt 雪糕 冰淇淋':'',m.name,m.name.replaceAll(' ',''),m.id===78?'peri peri jamaican 雞髀肉':m.id===83?'rasta pasta secret sauce jamaican 秘製醬':'' ,m.flags.includes('S')?'snack snacks 小食':'',...cuisines.filter(c=>c.ids.includes(m.id)).map(c=>c.search),dishes[m.id][0],m.type,...Object.keys(m.ingredients).flatMap(k=>[k,aliases(k),foods[prices[k][0]],...prices[k].slice(0,2)])].join(' ').toLowerCase().includes(w)))
 if(fromFridge&&page!==1){
  const ranked=list.map(m=>({m,...fridgeMatch(m,defaultPortions(m.id))})).filter(r=>r.used.length)
  return ranked.sort((a,b)=>b.share-a.share||a.remaining-b.remaining||a.m.time-b.m.time).map(r=>r.m)
 }
 if(day.endsWith(' Snack')&&!sort)list.sort((a,b)=>Number(b.flags.includes('S'))-Number(a.flags.includes('S')))
 return sort===1?list.sort((a,b)=>cost(a)-cost(b)):sort===2?list.sort((a,b)=>a.time-b.time):sort===3?list.sort((a,b)=>b.protein-a.protein):list
}
const heart=(m:Meal)=>btn('save:'+m.id,icon(Heart,21),'heart '+(state.saved.includes(m.id)?'liked':''),state.saved.includes(m.id)?'Unsave':'Save')
const stats=(m:Meal)=>`<div class="stats">${icon(Dumbbell,17)}${m.protein}g protein <i></i>${icon(Flame,17)}${m.kcal} kcal</div>`
function frozenAt(id:number){
 if(!meals[id].flags.includes('K'))return ''
 const due=Number(localStorage['kaifan.freeze.'+id])
 if(!due)return ''
 return '<div class="matchBox">'+(due<=Date.now()?(zh?'可以打雪糕了':'Ready to spin'):(zh?'可攪拌時間 ':'Spin after ')+new Date(due).toLocaleString(zh?'zh-HK':'en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'}))+'</div>'
}
function grid(){
 const list=results()
 const filtered=query||protein||veg||selected.length||frozen||chip||limit||sort||fromFridge
 $('#activeFilters').innerHTML=filtered?
  '<span>'+list.length+(zh?' 款食譜':list.length===1?' recipe':' recipes')+'</span>'+btn('clearFilters',icon(X,16)+(zh?'清除篩選':'Clear filters'),'clearFilters'):''
 if(fromFridge&&!list.length){
  $('#grid').innerHTML='<section><h2>'+(zh?'未有配對食譜':'No fridge matches yet')+'</h2><p>'+(zh?'加入家中食材或重設篩選。':'Add what you have at home or clear your filters.')+'</p>'+btn('manageFridge',zh?'管理雪櫃':'Edit fridge','primary')+btn('reset','Browse all recipes','link')+'</section>'
  return
 }
 $('#grid').innerHTML=list.map(m=>`<article><button class="card" data-a="open:${m.id}"><div class="photo"><img alt="" src="${m.id}.webp" loading="lazy"><b>${icon(Clock3,15)} ${m.time} min${m.flags.includes('K')?(zh?' + 24 小時':' + 24 h'):''}</b></div><div class="info"><h2>${zh?dishes[m.id][0]:m.name}</h2>${stats(m)}${frozenAt(m.id)}${matchSummary(m,defaultPortions(m.id))}<div class="price">${money(cost(m))} <small>/ serving</small></div></div></button>${heart(m)}${btn((day?'open:':'add:')+m.id,icon(day?CalendarDays:ShoppingCart,19)+icon(Plus,12),'add',day?'Pick meal':'Add to cart')}</article>`).join('')||`<section><h2>${page&&!state.saved.length?'Tap a heart to save a recipe':'No matching meals'}</h2>${btn('reset','Browse all recipes','primary')}</section>`
}
document.addEventListener('keydown',e=>{if(e.key==='Tab')modal.classList.add('tabbing')},true)
document.addEventListener('pointerdown',()=>modal.classList.remove('tabbing'),true)
function show(html:string){
 modal.innerHTML='<div class="grip" aria-hidden="true"></div>'+btn('close',icon(X),'close','Close')+'<div class="sheetBody">'+html+'</div>'
 modal.classList.remove('tabbing')
 modal.setAttribute('aria-label',modal.querySelector('h2')?.textContent||'Kaifan')
 if(!modal.open){modal.showModal();modal.focus({preventScroll:true})}
 const body=modal.querySelector<HTMLElement>('.sheetBody')!
 modal.classList.remove('reading')
 modal.querySelector('.readingTitle')?.remove()
 if(body.querySelector('.hero')){
  const title=document.createElement('strong')
  title.className='readingTitle'
  title.textContent=body.querySelector('h2')!.textContent
  modal.prepend(title)
  body.onscroll=()=>modal.classList.toggle('reading',body.scrollTop>120)
 }
 body.scrollTop=0
}
function picker(title:string,options:string[],a:string,v:string,labels=options){
 show(`<section><h2>${title}</h2><div class="choices">${options.map((o,i)=>btn(a+':'+o,labels[i]||'Any',v===o?'selected':'')).join('')}</div></section>`)
}
function cuisinePicker(){
 show(`<section><h2>${zh?'菜系':'Cuisine'}</h2><p>${zh?'可選多種風味，包括以荷蘭食材改編的菜式。':'Choose one or more cooking styles, including Dutch supermarket adaptations.'}</p><div class="choices">${cuisines.map((c,i)=>btn('selectCuisine:'+i,c.name,selected.includes(i)?'selected':'')).join('')}</div><div class="filterActions">${btn('clearCuisine','Clear all')} ${btn('apply','Show '+results().length+' recipes','primary')}</div></section>`)
}
function filters(){
 show(`<section><h2>Filters</h2><div class="choices">${btn('cuisine',zh?'菜系':'Cuisine',selected.length?'selected':'')}${btn('freezerFilter','Freezer friendly',frozen?'selected':'')}</div><h3>Sort by</h3><div class="choices">${['Recommended','Lowest cost','Fastest','Most protein'].map((t,i)=>btn('sort:'+i,t,sort===i?'selected':'')).join('')}</div><h3>Budget per serving</h3><div class="choices">${[0,2,3,4].map(v=>btn('limit:'+v,v?'Up to €'+v:'Any',limit===v?'selected':'')).join('')}</div><p>Quick meals take up to 20 min with rice ready. High protein means 35 g or more per serving. Gut friendly highlights fibre from beans, vegetables or both.</p><div class="filterActions">${btn('reset','Clear all')} ${btn('apply','Show '+results().length+' recipes','primary')}</div></section>`)
}
function stepper(a:string,v:number){
 return `<div class="step">${btn(a+':-1',icon(Minus,16),'','Fewer servings')}${v}${btn(a+':1',icon(Plus,16),'','More servings')}</div>`
}
function instructions(m:Meal,n:number,chinese=zh){
 if(m.id>=48)return extraSteps(m,n,chinese)
 const g=m.ingredients,s=[];if(chinese)return steps(m.id,m.key,g,n)
 if(g.rice)s.push('Use cooked rice. For fresh rice, rinse the dry amount listed and follow your rice cooker markings. Allow an extra 15–30 minutes.')
 if(g.potato)s.push(m.id===44||m.id===39?'Dice potatoes into 2 cm cubes. Boil in salted water for 12–15 minutes until fork-tender.':'Cut potatoes into thin wedges, toss with the measured oil and salt. Air-fry at 200°C for 18–22 minutes, shaking halfway. Cook in batches if crowded.')
 if(g.noodle||g.pasta||g.mac)s.push('Boil '+(g.noodle?'noodles':g.mac?'macaroni':'spaghetti')+' following the pack time. Save a cup of cooking water and drain.')
 if(g.green||g.broccoli||g.peas||g.edamame)s.push('Boil '+(g.green?'trimmed green beans for 10–12 minutes':g.broccoli?'small broccoli florets for 3–4 minutes':'the frozen vegetables for the time on the pack until piping hot')+' and drain.')
 const cook:Record<string,string>={
 chicken:'Dice chicken into 2 cm pieces. Pan-fry in the measured oil over medium-high heat for 7–10 minutes, turning until golden and cooked through (75°C inside).',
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
// Spoon equivalents per two servings. Preserve small fractions when scaling.
const snackSpoons:Record<number,Record<string,number>>={
 79:{yeast:1,garlicpowder:1/8,onionpowder:1/4,juice:1/4,paste:1/2,olive:1/2},
 81:{garlicpowder:1/8,onionpowder:1/2,juice:1/4,paste:1/2,flakes:1/8},
 82:{garlicpowder:1/4,onionpowder:1.5,juice:2,honey:1/2}
}
function snackAmount(id:number,k:string,n:number){
 const unit=k==='yeast'?(zh?' 湯匙':' tbsp'):(zh?' 茶匙':' tsp')
 return ' ≈ '+snackSpoons[id][k]*n/2+unit
}
function rastaAmount(k:string,n:number,id:number){
 const units:Record<string,number>=id===83?{vinegar:3,juice:3,soy:2,paprika:2,smoked:.5,cumin:.5,onionpowder:1,allspice:.125,msg:.25,sugar:1,crumb:3}:{peri:1,sunflower:3}
 if(id===78&&k==='redonion')return ' ≈ '+n/4+(zh?' 個':' medium')
 if(!units[k])return ''
 const spoons=units[k]*n/(id===83?6:2)
 return ' ≈ '+Number((spoons>=3?spoons/3:spoons).toFixed(3))+(spoons>=3?(zh?' 湯匙':' tbsp'):(zh?' 茶匙':' tsp'))
}
const gumNote=zh?'黃原膠的包裝和價格只作預算，未確認分店有售。':'Xanthan gum uses a budget estimate. Store availability and pack size are unverified.'
function xanthanSpoon(n:number){
 let top=n,bottom=16
 while(top%2===0&&bottom>1){top/=2;bottom/=2}
 return ' ≈ '+top+'/'+bottom+(zh?' 茶匙':' tsp')
}
function ingredients(m:Meal,n:number,showStock=false){
 return ` <h3>Ingredients</h3>${Object.entries(m.ingredients).map(([k,v])=>`<div class="line"><div class="ingredientName">${picture(k)}<span>${zh?foods[prices[k][0]]:prices[k][0]} <small>${prices[k][1]}</small>${showStock&&stock[k]?.have?'<small style="color:#287553">'+(zh?'家中 ':'Home ')+qty(k,stock[k].have)+'</small>':''}</span></div><strong>${qty(k,+v*n/2)}${snackSpoons[m.id]?.[k]?snackAmount(m.id,k,n):k==='xanthan'?xanthanSpoon(n):m.id===78||m.id===83?rastaAmount(k,n,m.id):k==='onion'||k==='redonion'?' ≈ '+fmt(+v*n/200)+(zh?' 個':' medium'):k==='garlic'?' ≈ '+fmt(+v*n*1.5)+' g':k==='scallion'?' ≈ '+fmt(+v*n*2)+(zh?' 條':' stalks'):k==='oregano'||k==='cinnamon'||k==='paprika'||k==='smoked'||k==='flakes'?' ≈ '+fmt(+v*n/4)+(zh?' 茶匙':' tsp'):k==='soy'||k==='hoisin'||k==='juice'?' · '+fmt(+v*n/10)+(zh?' 茶匙':' tsp'):k==='honey'?' ≈ '+fmt(+v*n/14)+(zh?' 茶匙':' tsp'):''}</strong></div>`).join('')}
 ${m.flags.includes('N')||m.id===78||m.id===83||m.id===65||m.id===71||m.flags.includes('K')?'':'<p>Have oil, salt and pepper handy. Weights are before cooking or draining, except tuna (drained). Drain tins of fish, pulses and corn. Thaw frozen meat and fish in the fridge.</p>'}
 ${m.ingredients.xanthan?'<p>'+gumNote+'</p>':''}
 ${pantry(m,n)}
`
}
let guide:ReturnType<typeof cooking>
const defaultPortions=(id:number)=>id===83?6:state.portions
function sauceLink(portions:number){
 return btn('open:83:6',icon(ChefHat)+(zh?'製作秘製紅椒醬':'Make secret pepper sauce')+' · '+portions*100+' ml '+(zh?'所需':'needed')+icon(ChevronRight,16),'fridgeIdeas')
}
function detail(){
 const m=meals[current]
 const batch=JSON.parse(localStorage['kaifan.batch.'+current]||'null')
 if(batch)n=batch.n
 show(`<div class="hero"><img src="${current}.webp" alt="">${heart(m)}</div><section><h2>${zh?dishes[m.id][0]:m.name}</h2>${stats(m)}<p>${m.time} min${m.flags.includes('K')?(zh?' + 24 小時':' + 24 h'):''} · Approx. ${money(cost(m)*n)} for ${n} · Nutrition per serving</p>
 <div class="row"><strong>Servings</strong>${batch?n+btn('forgetBatch',zh?'清除記錄':'Clear batch','link'):stepper('n',n)}</div>
 ${current===78?sauceLink(n):current===83?btn('open:78:'+state.portions,icon(ChefHat)+(zh?'查看雞肉長通粉':'View chicken Rasta pasta')+icon(ChevronRight,16),'fridgeIdeas'):''}
 ${btn('cook',icon(ChefHat)+(localStorage['kaifan.freeze.'+current]?(zh?'繼續製作雪糕':'Resume frozen batch'):guide.matching(current,n)?(zh?'繼續烹調':'Resume cooking'):(zh?'跟着煮':'Start cooking')),'primary startCook')}
 <div class="actions">${btn('cartMeal',icon(ShoppingBasket)+'Add to cart','primary')}${btn('schedule',icon(CalendarDays)+(day?'Add to '+day.split(' ')[1]:'Plan meal'))}</div>
 ${matchSummary(m,n,true)}${workflow(m,n)}${notes(m.id)}${frozenAt(m.id)}
 ${ingredients(m,n)}
 <h3>How to cook</h3>${instructions(m,n).map((s,i)=>`<div class="instruction"><b>${i+1}</b>${s}</div>`).join('')}
 ${m.flags.includes('M')&&!freeze(m.id)?'<p>Prep ahead · Cool promptly in shallow portions. Refrigerate at 4°C within an hour. Eat within 24 hours or freeze. Reheat once until steaming. Keep salad and dressing separate.</p>':''}
 <small>Estimates based on ingredient use at ${rateStore(m)}. Pack costs appear in your cart. Photos are illustrative.</small></section>`)
}
function entry(e:Entry,i:number,week=false){
 const m=meals[e.id],a=week?'week':'cart'
 return `<div class="entry">${btn('open:'+e.id+':'+e.n,`<img src="${e.id}.webp" alt=""><div>${zh?dishes[m.id][0]:m.name}<small>${e.n} servings · ${money(cost(m)*e.n)}</small></div>`)}${stepper(a+'N:'+i,e.n)}${btn(a+'Del:'+i,icon(Trash2,17),'','Remove meal')}</div>`
}
const daySlots=(d:string)=>[d+' Lunch',d+' Dinner',d+' Snack']
const slots=days.flatMap(daySlots)
const meat=(m:Meal)=>['Chicken','Beef','Pork'].includes(m.type)
const planned=(slot:string)=>state.week.find(e=>e.day===slot)
const needsMeat=(slot:string)=>!!slot&&!slot.endsWith(' Snack')
const mainSlots=slots.filter(needsMeat)
const meatRule=zh?'午餐及晚餐均須有雞、牛或豬肉。小食可自由選擇。':'Lunch and dinner include chicken, beef or pork. Snacks are optional.'
// Migrate the original single daily meal without changing its portions.
for(const e of state.week)if(e.day&&days.includes(e.day))e.day+=meat(meals[e.id])?' Dinner':' Snack'
function planPicker(){
 show(`<section><h2>${zh?'選擇餐次':'Plan meal'}</h2><p>${meatRule}</p>${days.map(d=>`<div class="slotPicker"><strong>${d}</strong>${daySlots(d).map(slot=>{
  const label=slot.split(' ')[1]
  if(!meat(meals[current])&&needsMeat(slot))return '<button disabled>'+label+'</button>'
  return btn('assign:'+slot,label+(planned(slot)?' · replace':''))
 }).join('')}</div>`).join('')}</section>`)
}
function week(){
 const count=mainSlots.filter(planned).length
 main.innerHTML=`<div class="row heading"><h1>My week</h1>${btn('fill',icon(Dices)+'Fill gaps','primary')}</div>
 <p>${count} / 14 · ${meatRule}</p>
 ${days.map(d=>`<section class="panel planDay"><h2>${d}</h2>${daySlots(d).map(slot=>{
 const i=state.week.findIndex(e=>e.day===slot)
 const label=needsMeat(slot)?(zh?'選擇肉類餐':'Pick meat dish'):(zh?'加入小食':'Add snack')
 return `<div class="weekday"><strong>${slot.split(' ')[1]}</strong>${i<0?btn('pick:'+slot,icon(Plus,16)+label):entry(state.week[i],i,true)}</div>`
 }).join('')}</section>`).join('')}
 ${state.week.length?`<div class="row bar"><strong>${money(sum(state.week.map(e=>cost(meals[e.id])*e.n)))} in ingredients</strong>${btn('sendWeek',icon(ShoppingBasket)+'Add week to cart','primary')}</div>`:''}`
}
function fillWeek(){
 const pool=results().filter(meat).sort((a,b)=>cost(a)-cost(b))
 if(!pool.length)return toast(zh?'請重設篩選以加入肉類餐':'Clear filters to include meat dishes')
 const used=new Set(state.week.map(e=>e.id))
 for(const slot of mainSlots){
  if(planned(slot))continue
  const fresh=pool.filter(m=>!used.has(m.id))
  const choices=fresh.length?fresh:pool
  const {id}=choices[Math.floor(Math.random()*Math.min(25,choices.length))]
  used.add(id)
  state.week.push({id,n:state.portions,day:slot})
 }
}
function quickList(){
 const list=meals.filter(m=>lazy[m.id]).sort((a,b)=>a.time-b.time)
 const group=(title:string,items:Meal[])=>'<h3>'+title+'</h3>'+items.map(m=>btn('open:'+m.id,`<img alt="" src="${m.id}.webp"><span>${zh?dishes[m.id][0]:m.name}<small>${m.time} min${m.flags.includes('K')?(zh?' + 24 小時':' + 24 h'):''} · ${m.protein}g protein · ${money(cost(m))}</small></span>${icon(ChevronRight,17)}`,'quickRow')).join('')
 show(`<section><h2>Super lazy</h2><p>${zh?'動手約五分鐘。下列時間包括烹煮，飯類需備好熟飯。':'About five minutes hands-on. Times include cooking and assume rice is ready.'}</p>
 ${group(zh?'肉類主餐':'Meat meals',list.filter(meat))}
 ${group('Snacks',list.filter(m=>m.flags.includes('S')))}
 </section>`)
}
const stock:Record<string,{have:number}>=JSON.parse(localStorage.kaifanStock||'{}')
const saveStock=()=>localStorage.kaifanStock=JSON.stringify(stock)
// Strip obsolete minimums without losing saved quantities.
if(Object.values(stock).some(item=>'target' in item)){
 for(const [key,{have}] of Object.entries(stock))stock[key]={have}
 saveStock()
}
if(stock.lemon){
 // Preserve existing fruit as an estimated 30 ml of juice per lemon.
 stock.juice={have:fmt(stock.lemon.have*30)}
 delete stock.lemon
 saveStock()
}
let stockFilter=2,stockQuery=''
const titleOf=(k:string)=>zh?foods[prices[k][0]]:prices[k][0]
// Group repeated servings of one dish without losing separately selected items.
function grocerySources(){
 const groups=new Map<string,Map<string,{id:number,oneOff:boolean,amount:number}>>()
 function add(k:string,{id,n}:Entry,oneOff:boolean){
  if(!groups.has(k))groups.set(k,new Map())
  const group=groups.get(k)!,key=id+':'+oneOff
  const source=group.get(key)??{id,oneOff,amount:0}
  source.amount+=Number(meals[id].ingredients[k])*n/2
  group.set(key,source)
 }
 for(const e of state.cart)for(const k of Object.keys(meals[e.id].ingredients))add(k,e,false)
 for(const e of state.extras)add(e.k,e,true)
 return groups
}
function demand(groups=grocerySources()){
 // Subtract fridge stock only once, in balance().
 const totals:Record<string,number>={}
 for(const [k,group] of groups)totals[k]=sum([...group.values()].map(x=>x.amount))
 return totals
}
const sourceName=(id:number)=>zh?dishes[id][0]:meals[id].name
const oneOffLabel=zh?'單獨加入':'One-off'
function sourceLabel(k:string,groups:ReturnType<typeof grocerySources>){
 const sources=[...groups.get(k)!.values()]
 function sourceLine(oneOff:boolean){
  const items=sources.filter(x=>x.oneOff===oneOff)
  const count=items.length
  if(!count)return ''
  const label=oneOff?oneOffLabel:zh?count+' 道食譜':count===1?'1 recipe':count+' recipes'
  const names=items.slice(0,2).map(x=>sourceName(x.id)).join(zh?'、':' · ')
  return `<div><span class="${oneOff?'oneOff':''}">${label}</span>${names}${count>2?' +'+(count-2):''}</div>`
 }
 return btn('origins:'+k,'<div>'+sourceLine(false)+sourceLine(true)+'</div>'+icon(ChevronRight,15),'origins')
}
function showSources(k:string){
 const group=grocerySources().get(k)!
 const entries=[...group.values()]
 const total=sum(entries.map(x=>x.amount))
 show(`<section><h2>${titleOf(k)}</h2>
 ${entries.map(x=>`<div class="line"><div>${sourceName(x.id)}<small>${x.oneOff?(zh?'單獨加入 · 烹調時選取':'One-off · From cooking'):(zh?'食譜':'Recipe')}</small></div><strong>${qty(k,x.amount)}</strong></div>`).join('')}
 <p>${zh?'總用量':'Total needed'} · ${qty(k,total)}<br>${zh?'家中已有':'At home'} · ${qty(k,stock[k]?.have||0)}</p>
 <strong>${zh?'需購買':'To buy'} · ${qty(k,balance(k,total).v)}</strong></section>`)
}
function balance(k:string,planned:number){
 const have=stock[k]?.have||0
 return {have,v:fmt(Math.max(0,planned-have))}
}
function shelves(){
 const sections=[
  {label:zh?'冰格':'Freezer',zones:[5],samples:['salmon','peas','edamame']},
  {label:zh?'奶類及蛋':'Dairy & eggs',zones:[3],samples:['milk','egg','kwark']},
  {label:zh?'蔬果':'Fruit & veg',zones:[0],samples:['broccoli','carrot','apple']},
  {label:zh?'肉類及豆腐':'Meat & tofu',zones:[4],samples:['chicken','steak','tofu']},
  {label:zh?'食品櫃':'Pantry',zones:[1,2],samples:['rice','soy','pasta']}
 ]
 const totals=demand()
 const shelf=({label,zones,samples}:typeof sections[number])=>{
  const keys=Object.keys(prices).filter(k=>stock[k]?.have>0&&zones.includes(prices[k][2]))
  const items=keys.length?keys:samples
  return `<div class="shelf"><div class="shelfTitle">${label}<span>${keys.length}</span></div>
   <div class="shelfGoods">${items.map(k=>{
    const have=stock[k]?.have||0
    const short=balance(k,totals[k]||0).v
    return btn('stock:'+k,picture(k)+'<span>'+titleOf(k)+'</span><strong>'+(have?qty(k,have):icon(Plus,13)+(zh?'加入':'Add'))+'</strong>',have?'stored'+(short?' low':''):'suggested')
   }).join('')}</div></div>`
 }
 return `<div class="kitchen"><div class="cooler"><div class="vent" aria-hidden="true"><i></i><b></b><i></i></div>${sections.slice(0,4).map(shelf).join('')}</div>
 <div class="cupboard">${shelf(sections[4])}</div></div>`
}
function stockPage(){
 const totals=demand()
 const items=Object.entries(prices).map(([k,[en,nl,zone]])=>{
  const need=totals[k]||0
  return {k,nl,zone,need,...balance(k,need),search:[en,nl,foods[en],aliases(k)].join(' ').toLowerCase()}
 })
 const labels=zh?['全部','要買','層架','餐單所需']:['All items','To buy','Shelves','For meals']
 const matches=(item:typeof items[number],i:number)=>[true,item.v>0,item.have>0,item.need>0][i]
 main.innerHTML=`<div class="row heading fridgeHeading"><h1>${zh?'我的雪櫃':'My fridge'}</h1>${btn('filterStock:0',icon(Plus,18)+(zh?'加入食材':'Add items'),'primary')}</div><div class="fridgeToolbar"><div class="search"><label>${icon(Search)}<input id="findFood" type="search" placeholder="${zh?'搜尋食材或荷蘭文名稱':'Search groceries or Dutch names'}" aria-label="${zh?'搜尋食材':'Find groceries'}"></label></div>
 ${btn('ideas',icon(ChefHat)+(zh?'雪櫃煮意':'Cook from fridge')+icon(ArrowRight,18),'fridgeIdeas')}</div>
 <div class="stockFilters">${[2,0,1,3].map(i=>btn('filterStock:'+i,'<strong>'+items.filter(item=>matches(item,i)).length+'</strong>'+labels[i],i===stockFilter?'selected':'')).join('')}</div>
 <div id="stockGrid"></div>`
 const input=$('#findFood') as HTMLInputElement
 function draw(){
  if(stockFilter===2&&!stockQuery.trim()){
   $('#stockGrid').innerHTML=shelves()
   translate()
   return
  }
  const titles=[zh?'要買':'To buy',zh?'家中有':'In stock',...zones]
  const groups=titles.map(()=>[] as string[])
  for(const item of items){
   if((stockFilter!==2&&!matches(item,stockFilter))||!item.search.includes(stockQuery.trim().toLowerCase()))continue
   const {k,nl,zone,v,have,need}=item
   const group=stockFilter||stockQuery?zone+2:v?0:have?1:zone+2
   const status=need?`<span class="stockMeter"><i style="width:${Math.min(100,100*have/need)}%"></i></span>`:''
   const short=v?(zh?'欠 ':'Short ')+qty(k,v):need?(zh?'足夠':'Enough'):''
   groups[group].push(btn('stock:'+k,`${picture(k)}<span class="foodName">${titleOf(k)}<small>${nl}</small>${status}</span>
    <span class="foodAmount">${have||need?'<strong>'+qty(k,have)+'</strong>':icon(Plus,18)}${short?'<small>'+short+'</small>':''}</span>`,'foodTile '+(v?'short':'')))
  }
  $('#stockGrid').innerHTML=groups.map((g,i)=>g.length?`<h3>${titles[i]} <small>${g.length}</small></h3><div class="foodGrid">${g.join('')}</div>`:'').join('')||
   `<p>${stockQuery?(zh?'找不到食材':'No matching groceries'):stockFilter===1?(zh?'沒有需要買的食材':'No missing ingredients'):(zh?'在「全部」選擇食材或加入餐單。':'Choose groceries in All or add meals to your cart.')}</p>${btn('filterStock:0',zh?'查看全部食材':'Show all groceries','link')}`
  translate()
 }
 input.value=stockQuery
 input.oninput=()=>{stockQuery=input.value;draw()}
 draw()
}
function editStock(k:string){
 const need=demand()[k]||0,{have}=balance(k,need)
 const pack=basket().find(r=>r.k===k&&r.v)?.q??supermarketPack(prices[k],state.store||2)[0]
 const unit=prices[k][3]
 const base=(zh?({bags:'袋',pcs:'件',cloves:'瓣',bunch:'扎'} as Record<string,string>)[unit]:null)||unit
 const large=unit==='g'?'kg':unit==='ml'?'L':''
 const step=k==='xanthan'||k.endsWith('powder')?0.1:large?(pack<=50?1:pack<=200?10:pack<=500?25:50):unit==='bunch'||unit==='bags'?0.25:1
 const field=(id:string,label:string,value:number)=>`<div class="quantity">
 <div class="row"><label for="${id}">${label}</label>${large?`<div class="unitToggle"><button type="button" data-scale="1" aria-pressed="true">${base}</button><button type="button" data-scale="1000" aria-pressed="false">${large}</button></div>`:''}</div>
 <div class="amountBox"><button type="button" data-delta="${-step}" aria-label="${label} − ${step} ${base}">${icon(Minus)}</button>
 <label><input id="${id}" type="text" inputmode="decimal" autocomplete="off" enterkeyhint="done" value="${value}" data-unit="1" aria-label="${label}"><span>${base}</span></label>
 <button type="button" data-delta="${step}" aria-label="${label} + ${step} ${base}">${icon(Plus)}</button></div></div>`
 const preset=(v:number,label:string)=>`<button type="button" data-set="${v}">${label}<small>${qty(k,v)}</small></button>`
 show(`<section class="stockEdit"><div class="editTitle">${picture(k)}<div><h2>${titleOf(k)}</h2><small>${prices[k][1]}</small></div></div>
 ${field('have',zh?'現有數量':'At home',have)}
 <div class="adjust">${preset(0,zh?'用完':'Empty')}${preset(pack/2,zh?'半包':'½ pack')}${preset(pack,zh?'一包':'1 pack')}${need?preset(need,zh?'餐單所需':'Meals'):''}</div>
 <button type="button" class="packAdd" data-add="${pack}">${icon(Plus,16)}${zh?'加一包':'Add a pack'} · ${qty(k,pack)}</button>
 <div class="stockResult" aria-live="polite"></div>${btn('saveStock:'+k,zh?'儲存':'Save amount','primary')}</section>`)
 const editor=$('.stockEdit')
 const h=$('#have') as HTMLInputElement
 function read(input:HTMLInputElement){
  const raw=input.value.trim().replace(',','.')
  const scaled=Number(raw)*Number(input.dataset.unit)
  const valid=/^(?:\d+\.?\d*|\.\d+)$/.test(raw)&&scaled<=999999&&(scaled===0||fmt(scaled)>0)
  input.setCustomValidity(valid?'':zh?'請輸入有效的非負數量':'Enter a valid amount of zero or more')
  input.setAttribute('aria-invalid',String(!valid))
  return valid?fmt(scaled):NaN
 }
 function preview(){
  const amount=read(h)
  const missing=fmt(Math.max(0,need-amount))
  $('.stockResult').hidden=!need&&Number.isFinite(missing)
  $('.stockResult').innerHTML=Number.isFinite(missing)?
   `<span>${zh?'餐單需要 ':'Meals '}${qty(k,need)}</span><strong>${zh?'要買 ':'To buy '}${qty(k,missing)}</strong>`:
   (zh?'請輸入有效數量':'Enter a valid amount')
  h.dataset.amount=String(amount)
 }
 h.oninput=preview
 h.onfocus=()=>requestAnimationFrame(()=>{if(document.activeElement===h)h.select()})
 h.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();editor.querySelector<HTMLButtonElement>('.primary')!.click()}}
 editor.onclick=e=>{
  const control=(e.target as Element).closest<HTMLButtonElement>('button[type=button]')
  if(!control)return
  const input=h
  const {set,add,delta,scale}=control.dataset
  let value=read(input)
  if(scale){
   if(!Number.isFinite(value))return input.reportValidity()
   input.dataset.unit=scale
   input.nextElementSibling!.textContent=scale==='1'?base:large
   editor.querySelectorAll<HTMLButtonElement>('[data-scale]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)))
  }else if(set!==undefined)value=Number(set)
  else value=fmt(Math.max(0,(value||0)+Number(add||delta)))
  input.value=String(Number((value/Number(input.dataset.unit)).toFixed(5)))
  preview()
 }
 preview()
}
function setStock(k:string,have:number){
 stock[k]={have}
 state.done=state.done.filter(x=>!x.startsWith(k)||!/^\d/.test(x.slice(k.length)))
 saveStock()
}
function useStock(id:number,n:number){
 const used=Object.entries(meals[id].ingredients).filter(([k])=>stock[k]?.have)
 if(!used.length)return
 const entry=state.cart.find(e=>e.id===id&&e.n===n)
 const message=(zh?'扣除今餐用過的食材':'Subtract ingredients used from your fridge')+
  (entry?(zh?'，並從購物車移除一份相同餐單。':' and remove one matching meal from your cart.'):(zh?'。':'.'))
 return {message,apply(){
  for(const [k,v] of used)setStock(k,Math.max(0,fmt(stock[k].have-Number(v)*n/2)))
  state.extras=state.extras.filter(x=>x.id!==id||x.n!==n)
  if(entry)state.cart=state.cart.filter(e=>e!==entry)
  render();translate();toast(zh?'已更新雪櫃':'Fridge updated')
 }}
}
function basket(groups=grocerySources()){
 const totals=demand(groups)
 return Object.entries(totals).map(([k,planned])=>{
  const {v,have}=balance(k,planned)
  return packRow(k,v,have,state.store)
 }).sort((a,b)=>a.zone-b.zone)
}
function packRow(k:string,v:number,have:number,store:number){
 const offers=storeIds.flatMap(s=>{
  const pack=getPack(prices[k],s)
  if(!pack)return []
  const [q,p,name,id,size]=pack,count=Math.ceil(v/q)
  return [{s,q,count,name,size:k==='roasted'&&s===5?size+(zh?'（瀝乾後185克）':' (185 g drained)'):size||qty(k,q),price:Math.round(count*p*100)/100,estimate:!id}]
 })
 const best=offers.reduce((a,b)=>a.price<b.price||a.price===b.price&&!a.estimate?a:b)
 const o=offers.find(item=>item.s===store)??best
 let zone=prices[k][2]
 if(k==='salmon')zone=[3,5].includes(o.s)?5:4
 if(k==='shrimp')zone=[3].includes(o.s)?5:4
 if(k==='edamame'&&o.s>=3&&o.s<=5)zone=2
 return {k,v,have,offers,best,...o,zone,owned:v===0,checked:state.done.includes(k+o.s+'-'+o.count)}
}
function cookTrip(m:Meal,n:number,checked:number[],store=0,picked:string[]=[]){
 const missing=Object.entries(m.ingredients).flatMap(([k,v],i)=>{
  const have=stock[k]?.have||0,short=fmt(+v*n/2-have)
  return checked.includes(i)||short<=0?[]:[{k,have,v:short}]
 })
 // Only compare complete baskets. Never substitute a second shop for a missing listing.
 const options=storeIds.flatMap(s=>{
  if(!missing.every(({k})=>getPack(prices[k],s)))return []
  const rows=missing.map(({k,v,have})=>packRow(k,v,have,s)).sort((a,b)=>a.zone-b.zone)
  return [{s,rows,total:sum(rows.map(r=>Math.round(r.price*100)))/100}]
 }).sort((a,b)=>a.total-b.total)
 const selected=options.find(o=>o.s===store)??options[0]
 const {rows,s,total}=selected
 const chosen=rows.filter(r=>picked.includes(r.k))
 const count=rows.length
 const launch=count?`<button class="tripLaunch" data-cook="shop">${icon(ShoppingBasket)}${zh?'購買缺少的食材':'Shop missing items'} · ${count}${icon(ChevronRight,17)}</button>
 <small>${zh?'已扣除雪櫃存量和已勾選的食材。':'Excludes checked items and subtracts fridge stock.'}</small>`:`<small class="tripReady">${icon(Check,16)}${zh?'食材已齊備':'All ingredients covered'}</small>`
 const html=`<div class="stepTag">${zh?'一次買齊':'One store'} · ${chosen.length} / ${count}</div>
 <h2 tabindex="-1">${zh?'購買缺少的食材':'Shop missing items'}</h2>
 <div class="row tripChoice">${brand(s)}<strong>${stores[s]} · ${money(total)}</strong>
 <button data-cook="stores">${zh?'轉店':'Change'}${icon(ChevronDown,15)}</button></div>
 <div class="tripOptions" hidden>${options.map(o=>`<button data-cook="choose:${o.s}" class="${s===o.s?'selected':''}">${brand(o.s)}${stores[o.s]}<strong>${money(o.total)}</strong></button>`).join('')}</div>
 <small>${rows.some(r=>r.k==='xanthan')?gumNote+' ':''}${options.length>1&&s===options[0].s?(zh?'最低整單估價。':'Lowest estimated total. '):''}${zh?'整包估價，分店存貨或有不同。':'Whole packs. Stock varies by branch.'}${s===2?(zh?'採用 Lidl 價格。':' Uses Lidl prices.') :''}</small>
 ${rows.map((r,i)=>`${rows[i-1]?.zone===r.zone?'':'<h3>'+zones[r.zone]+'</h3>'}
 <button data-cook="pick:${r.k}" aria-pressed="${picked.includes(r.k)}" class="item"><b>${picked.includes(r.k)?icon(Check,17):''}</b>${picture(r.k)}<div>${titleOf(r.k)} · ${qty(r.k,r.v)}<small>${r.count} × ${r.name.replaceAll('_',' ')} · ${r.size}${r.estimate?(zh?' · 估算包裝':' · Estimated pack'):''}</small></div><strong>${money(r.price)}</strong></button>`).join('')}`
 function addToCart(){
  for(const {k} of chosen){
   if(!state.extras.some(x=>x.id===m.id&&x.n===n&&x.k===k))state.extras.push({id:m.id,n,k})
  }
  state.store=s
  page=4;shopping=0;day='';fromFridge=false
  render();translate();scrollTo(0,0)
 }
 return {launch,html,s,count,addToCart,chosen:chosen.length}
}
function cart(){
 const groups=grocerySources()
 const rows=basket(groups),list=rows.filter(r=>!r.owned)
 const total=(s:number)=>money(sum(list.map(r=>(r.offers.find(x=>x.s===s)??r.best).price)))
 const tokoItems=list.filter(r=>r.offers.some(x=>x.s===6))
 const tokoTotal=money(sum(tokoItems.map(r=>r.offers.find(x=>x.s===6)!.price)))
 const coverage=(list.some(r=>r.k==='xanthan')?gumNote+' ':'')+(zh?'Lidl/ALDI 採用 Lidl 價格，ALDI 實價可能不同。':'Lidl/ALDI uses Lidl prices. ALDI shelf prices may differ.')
 const tokoLabel=zh?'亞洲超市組合':'Toko + mix'
 const tokoInfo=zh?`東方行有 ${tokoItems.length} 項配對，共 ${tokoTotal}。其餘食材按各超市最低估價計算。`:`Amazing Oriental covers ${tokoItems.length} of ${list.length} items (${tokoTotal}). The rest use the lowest supermarket estimates.`
 const active=list.filter(r=>r.s===shopping),next=active.find(r=>!r.checked)
 main.innerHTML=`<div class="row heading"><h1>${shopping?stores[shopping]:'Shopping cart'}</h1>${shopping?btn('shop:0','Exit shop'):cartCount()?btn('clear',icon(Trash2,16)+'Clear'):''}</div>`
 if(!rows.length){main.innerHTML+=`<section><h2>Your cart is empty</h2><p>Add a recipe or plan your week to build a shopping list.</p>${btn('reset','Find recipes','primary')}</section>`;return}
 if(!shopping)main.innerHTML+=(state.cart.length?`<details class="panel"><summary>${state.cart.length} meals in your cart · Edit servings</summary>${state.cart.map((e,i)=>entry(e,i)).join('')}</details>`:'')+`
 ${state.extras.length?`<details class="panel"><summary>${zh?'單獨加入的食材':'One-off items'} · ${state.extras.length}</summary>
 ${state.extras.map(({k,id,n},i)=>`<div class="row"><span>${titleOf(k)}<small> · ${zh?dishes[id][0]:meals[id].name} × ${n}</small></span>${btn('extraDel:'+i,icon(Trash2,16),'',zh?'移除'+titleOf(k):'Remove '+titleOf(k))}</div>`).join('')}</details>`:''}
 ${state.cart.some(e=>e.id===78)&&!state.cart.some(e=>e.id===83)?sauceLink(sum(state.cart.filter(e=>e.id===78).map(e=>e.n))):''}
 <div class="stores">${[0,...storeIds].map(i=>btn('store:'+i,brand(i)+(i===6?tokoLabel:stores[i]+(i&&list.some(r=>!r.offers.some(x=>x.s===i))?' + mix':''))+'<strong>'+total(i)+'</strong>',i===state.store?'selected':'')).join('')}</div>
 <div class="storeNote">${list.some(r=>['rawit','peri','msg','roasted','allspice'].includes(r.k))?(zh?'部分香料及瀝乾重量為估算，請確認分店供應。':'Some spices and drained weights are estimates. Check availability. '):''}${coverage} ${state.store===6?tokoInfo:''}</div>
 <p>${zh?'已扣除家中存量，按整包估價。點選食材更新數量。':'Whole packs after subtracting home stock. Tap a grocery to edit your supply.'} ${btn('sources','Price details','link')}</p>
 ${rows.some(r=>r.owned)?'<h3>Already at home</h3>'+rows.filter(r=>r.owned).map(r=>btn('stock:'+r.k,picture(r.k)+titleOf(r.k)+' · '+qty(r.k,r.have),'covered')).join(''):''}`
 else main.innerHTML+=`<div class="panel next">${icon(MapPin)} ${next?'Next · '+zones[next.zone]:'All picked up!'} <small>${active.filter(r=>r.checked).length} / ${active.length}</small></div>${active.some(r=>r.checked)?btn('unpack',icon(Refrigerator)+(zh?'將已選整包加入雪櫃':'Add checked packs to fridge'),'primary unpack'):''}`
 for(const s of (state.store===6?[6,...supermarkets]:storeIds)){
 const items=list.filter(r=>r.s===s)
 if(!items.length||shopping&&shopping!==s)continue
 main.innerHTML+=`<section class="panel"><div class="row storeHeading"><h2>${stores[s]} · ${money(sum(items.map(r=>r.price)))}</h2>${shopping?'':btn('shop:'+s,'Start shop'+icon(ArrowRight,16),'primary')}</div>
 ${items.map((r,i)=>{
 const alt=r.offers.filter(o=>o.s!==s).sort((a,b)=>a.price-b.price)[0]
 return (r.zone!==items[i-1]?.zone?'<h3>'+zones[r.zone]+'</h3>':'')+'<div class="groceryRow">'+btn((shopping?'check:'+r.k+s+'-'+r.count:'stock:'+r.k),`${picture(r.k)}${shopping?'<b>'+(r.checked?icon(Check):'')+'</b>':''}<div>${r.count} × ${r.name.replaceAll('_',' ')}${r.size&&r.name.toLowerCase().replaceAll(' ','').includes(r.size.toLowerCase().replaceAll(' ',''))?'':' · '+r.size}<small>${zh?foods[prices[r.k][0]]:prices[r.k][0]} · Need ${qty(r.k,r.v)}${r.have?' · '+qty(r.k,r.have)+(zh?' 在家':' at home'):''}${r.estimate?' · Estimated pack':''}</small>${shopping||!alt||r.k==='xanthan'?'':'<small>'+stores[alt.s]+' '+money(alt.price)+(alt.estimate?' est.':'')+' · '+alt.count+' × '+alt.size+'</small>'}</div><strong>${money(r.price)}</strong>`,'item '+(shopping&&r.checked?'checked':''))+sourceLabel(r.k,groups)+'</div>'
 }).join('')}</section>`
 }
}
function reset(){fromFridge=false;selected=[];frozen=false;chip=limit=sort=0;query=protein=veg='';page=0}
function change(v:number,d:number){return Math.max(1,Math.min(12,v+d))}
document.addEventListener('click',ev=>{
 const el=(ev.target as HTMLElement).closest<HTMLElement>('[data-a]')
 if(!el)return
 const [a,v,w]=el.dataset.a!.split(':'),i=+v
 switch(a){
 case 'update':modal.close();void updateApp();return
 case 'lang':localStorage.language=zh?'en':'zh';location.reload();return
 case 'close':modal.close();return
 case 'page':{
  const previous=page
  if(page===i&&!day&&!shopping){
   scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
   return
  }
  positions[page]=shopping||day?0:scrollY
  if(i===3){stockQuery='';stockFilter=2;positions[i]=0}
  page=i;day='';shopping=0;fromFridge=false
  render();translate()
  scrollTo(0,positions[i]||0)
  navigate(previous,i)
  return
 }
 case 'manageFridge':page=3;shopping=0;stockQuery='';stockFilter=2;day='';scrollTo(0,0);break
 case 'ideas':
  if(page===3){reset();fromFridge=true;scrollTo(0,0)}
  else fromFridge=!fromFridge
  sort=0;break
 case 'clearFilters':{
  const currentPage=page
  reset();page=currentPage
  scrollTo(0,0);break
 }
 case 'reset':reset();break
 case 'cuisine':return cuisinePicker()
 case 'selectCuisine':selected=toggle(selected,i);render();return cuisinePicker()
 case 'clearCuisine':selected=[];render();return cuisinePicker()
 case 'freezerFilter':frozen=!frozen;render();return filters()
 case 'frozen':frozen=!frozen;render();return
 case 'chip':chip=i;if(!chip){fromFridge=false;selected=[];frozen=false;render();return}document.querySelectorAll('.chips [data-a^="chip:"]').forEach((b,j)=>b.classList.toggle('selected',j===i));centerChip(el);grid()
 animate($('#grid'),[{opacity:.4,translate:'0 8px'},{opacity:1,translate:'0 0'}])
 return
 case 'protein':return picker('Choose protein',['',...new Set(meals.filter(m=>!needsMeat(day)||meat(m)).map(m=>m.type).filter(x=>x!=='Vegetables'))],'p',protein)
 case 'veg':return picker('Choose a vegetable',['',...veggies],'v',veg,['',...veggies.map(k=>prices[k][0])])
 case 'p':protein=v;break
 case 'v':veg=v;break
 case 'filter':return filters()
 case 'sort':sort=i;fromFridge=false;render();return filters()
 case 'limit':limit=i;render();return filters()
 case 'portion':return show('<section><h2>Default servings</h2><p>For new meals and cart additions</p>'+stepper('portionN',state.portions)+'<hr>'+btn('update',icon(RefreshCw,17)+(zh?'更新應用程式':'Update app'))+'</section>')
 case 'portionN':state.portions=change(state.portions,i);persist();header();if(fromFridge&&(page===0||page===2)){grid();translate()}el.closest('.step')!.outerHTML=stepper('portionN',state.portions);return
 case 'save':state.saved=toggle(state.saved,i);persist()
 document.querySelectorAll('[data-a="save:'+i+'"]').forEach(button=>{
  button.classList.toggle('liked',state.saved.includes(i))
  button.setAttribute('aria-label',state.saved.includes(i)?'Unsave':'Save')
  pop(button.querySelector('svg'))
 })
 if(page===2&&!state.saved.includes(i))grid()
 return
 case 'quick':return quickList()
 case 'random':{const r=results();if(!r.length)return toast('Clear a filter to find more meals');current=r[Math.floor(Math.random()*r.length)].id;n=defaultPortions(current);return detail()}
 case 'forgetBatch':
  if(confirm(zh?'清除此口味的冷凍記錄？':'Clear the saved freeze time and batch for this flavour?')){
   localStorage.removeItem('kaifan.freeze.'+current);localStorage.removeItem('kaifan.batch.'+current)
   render();detail()
  }
  return
 case 'cook':if(guide.begin(current,n))modal.close();return
 case 'open':current=i;n=w?+w:defaultPortions(i);return detail()
 case 'n':{const offset=modal.querySelector(".sheetBody")!.scrollTop;n=change(n,i);detail();modal.querySelector(".sheetBody")!.scrollTop=offset;pop(modal.querySelector('.step'));return}
 case 'schedule':if(!day)return planPicker()
 case 'assign':{
  const slot=day||v
  if(needsMeat(slot)&&!meat(meals[current]))return planPicker()
  state.week=state.week.filter(e=>e.day!==slot)
  state.week.push({id:current,n,day:slot})
  page=1;day='';modal.close();render();translate()
  document.querySelectorAll('.planDay')[Math.floor(slots.indexOf(slot)/3)].scrollIntoView({block:'center'})
  return
 }
 case 'pick':day=v;reset();scrollTo(0,0);break
 case 'fill':fillWeek();break
 case 'sendWeek':state.cart=[...state.cart.filter(e=>!e.day),...state.week.map(e=>({...e}))];page=4;scrollTo(0,0);break
 case 'cartMeal':case 'add':state.cart.push(a==='add'?{id:i,n:defaultPortions(i)}:{id:current,n});toast('Added to cart · '+(a==='add'?defaultPortions(i):n)+' servings');modal.close();persist();header();pop($('nav sup'));if(a==='add')pop(el);if(page===4)cart();return
 case 'weekN':case 'cartN':{const e=(a==='weekN'?state.week:state.cart)[i];e.n=change(e.n,+w);break}
 case 'extraDel':state.extras.splice(i,1);break
 case 'weekDel':case 'cartDel':(a==='weekDel'?state.week:state.cart).splice(i,1);break
 case 'shop':shopping=i;scrollTo(0,0);break
 case 'store':state.store=i;break
 case 'filterStock':stockQuery='';stockFilter=i;scrollTo(0,0);break
 case 'origins':return showSources(v)
 case 'stock':return editStock(v)
 case 'saveStock':{
  const h=$('#have') as HTMLInputElement
  if(!h.reportValidity())return
  setStock(v,Number(h.dataset.amount))
  break
 }
 case 'unpack':{
  const bought=basket().filter(r=>r.s===shopping&&r.checked&&r.v)
  for(const r of bought)setStock(r.k,fmt(r.have+r.count*r.q))
  state.extras=state.extras.filter(x=>!bought.some(r=>r.k===x.k))
  shopping=0;scrollTo(0,0);toast(zh?'已加入雪櫃':'Added to fridge');break
 }

 case 'check':state.done=toggle(state.done,v);break
 case 'clear':return show('<section><h2>Clear shopping cart?</h2><p>Your week and saved recipes will stay.</p>'+btn('empty','Clear cart','primary')+'</section>')
 case 'empty':state.cart=[];state.extras=[];state.done=[];state.owned=[];break
 case 'refresh':{
 el.innerText=zh?'更新中…':'Updating…'
 ;(el as HTMLButtonElement).disabled=true
 refreshPrices(prices).then(count=>{
 localStorage.kaifanOffers=JSON.stringify(Object.entries(prices).flatMap(([k,row])=>supermarkets.map(s=>[k,getPack(row,s),s])))
 modal.close();render();translate();toast(zh?'已更新 '+count+' 款包裝':count+' packs refreshed')
 }).catch(()=>{el.innerText=zh?'無法更新，重試':'Unavailable · Retry';(el as HTMLButtonElement).disabled=false})
 return
 }
 case 'sources':{const tokoItems=basket().filter(r=>!r.owned&&prices[r.k][8]);return show(`<section><h2>Pack prices</h2><p>${zh?'Lidl/ALDI 採用 Lidl 的資料，並非 ALDI 的報價。四間超市的配對價格來自':'Lidl/ALDI uses Lidl listings as an estimate for ALDI. Refresh checks matched products at Lidl, Jumbo, Dirk and Albert Heijn via'} <a href="https://www.checkjebon.nl">Checkjebon</a>.</p><p>${zh?'亞洲超市採用東方行網店的價格快照，並不隨按鈕更新。':'Toko uses saved Amazing Oriental webshop prices. The refresh button does not update them.'}</p>
 ${tokoItems.length?'<details><summary>'+(zh?'查看東方行商品':'View Toko products')+'</summary>'+tokoItems.map(r=>'<p><a target="_blank" rel="noopener" href="'+prices[r.k][8]![3]+'">'+prices[r.k][8]![2]+'</a></p>').join('')+'</details>':''}<p>Snapshot data, not live inventory. Prices, offers, availability and aisle order vary by branch. Check labels in store. Oil, salt and pepper are pantry basics.</p>${btn('refresh',zh?'更新四間超市價格（約 10 MB）':'Refresh 4 stores (~10 MB)','primary')}</section>`)}
 }
 const expanded=page===4&&$('details')?.hasAttribute('open')
 modal.close();render()
 if(a==='saveStock')toast((zh?'已儲存 ':'Saved ')+titleOf(v)+' · '+qty(v,stock[v].have))
 if(expanded&&$('details'))$('details').setAttribute('open','')
 if(a==='check')pop(document.querySelector('[data-a="check:'+v+'"] b'))
})
document.addEventListener('click',translate)
modal.onclick=e=>{if(e.target===modal&&!(e.clientX>=modal.getBoundingClientRect().left&&e.clientX<=modal.getBoundingClientRect().right&&e.clientY>=modal.getBoundingClientRect().top&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()}
fetch('prices.json').then(r=>r.json()).then(data=>{prices=data
 for(const k of state.owned)if(prices[k]&&!stock[k])stock[k]={have:demand()[k]||0}
 if(state.owned.length){saveStock();state.owned=[]}
 guide=cooking({frozenAt,refresh:()=>{render();translate()},cookTrip,useStock,icon,instructions,ingredients:(m,n)=>ingredients(m,n,true),prep:workflow})
 for(const [k,p,s=2] of JSON.parse(localStorage.kaifanOffers||localStorage.lidl||'[]')){
 const a=s>=2&&s<=5&&prices[k]&&getPack(prices[k],s)
 if(p&&a&&a[3]&&a[3]===p[3]&&a[4]===p[4]&&Number.isFinite(p[1]))a[1]=p[1]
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
