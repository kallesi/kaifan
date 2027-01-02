import {taskName,reminder,reminderSelect,cues,promptLabels,type Reminder,type Cue,type Prompt} from './timerTasks'
import {rasta} from './rasta'
import {ArrowLeft,ArrowRight,Check,ChefHat,ChevronDown,Clock3,ListChecks,Minus,Pause,Play,Plus,RotateCcw,X} from 'lucide'
import {zh,dishes,translate} from './zh'
import {meals} from './meals'
import {animate} from './motion'

type Meal=typeof meals[number]
type Alarm={plan?:Cue[],original?:Cue[],alerts?:Prompt[],elapsedExtra?:number,preset?:number,duration:number,remaining:number,end:number|null,done:boolean}
type Session={id:number,n:number,index:number,checked:number[],ingredientKeys?:string[],lastStore?:number,trip?:{store:number,picked:string[]},alarms:Record<number,Alarm>}
type Source={
 refresh:()=>void
 frozenAt:(id:number)=>string
 cookTrip:(m:Meal,n:number,checked:number[],store?:number,picked?:string[])=>{launch:string,html:string,s:number,count:number,addToCart:()=>void,chosen:number}
 useStock:(id:number,n:number)=>{message:string,apply:()=>void}|undefined
 instructions:(m:Meal,n:number,chinese:boolean)=>string[]
 ingredients:(m:Meal,n:number)=>string
 prep:(m:Meal,n:number)=>string
 icon:(svg:typeof Check,size?:number)=>string
}
const t=(a:string,b:string)=>zh?b:a
const name=(m:Meal)=>zh?dishes[m.id][0]:m.name
const time=(s:number)=>[Math.floor(s/60),s%60].map(v=>String(v).padStart(2,'0')).join(':')
const stepLabel=(i:number)=>i===0?t('Prep','準備'):t('Step '+i,'第 '+i+' 步')
const key='kaifan.cooking.v1'
const secondsLeft=(a:Alarm)=>a.end===null?a.remaining:Math.max(0,Math.ceil((a.end-Date.now())/1000))
function durations(text:string){
 // Rice cooker estimates and reminder intervals aren't standalone countdowns.
 const action=text.replace(/\b(?:allow(?: an extra)?|check at|every) \d+(?:[–-]\d+)? (?:minute|second)s?\b/gi,'')
 const times=Array.from(action.replace(/(?:the final 2 minutes|the last 5 minutes)/g,'').matchAll(/\b(\d+|a|the last)(?:[–-]\d+)? (minute|second)s?\b/g),m=>(Number(m[1])||1)*(m[2]==='minute'?60:1))
 return [...new Set(times)]
}
function makeSteps(m:Meal,n:number,source:Source){
 const english=source.instructions(m,n,false)
 const chinese=source.instructions(m,n,true)
 if(m.id===78||m.id===83)return english.map((en,i)=>({en,cn:chinese[i],text:zh?chinese[i]:en,times:durations(en).slice(0,1),range:/\d[–-]\d+ (minutes|seconds)/.test(en)}))
 if(m.flags.includes('K'))return english.map((en,i)=>({en,cn:chinese[i],text:zh?chinese[i]:en,times:[] as number[],range:false}))
 return english.flatMap((en,i)=>{
  const cn=chinese[i]
  const a=en.split(/(?<=\.)\s+/),b=cn.split(/(?<=。)/)
  // Keep the same step numbers across languages. Group short prep sentences
  // with the action they introduce and keep cooking temperatures in context.
  const chunks:{en:string,cn:string}[]=[]
  if(a.length===b.length && a.length>1){
   for(let j=0;j<a.length;j++){
    const prev=chunks.at(-1)
    if(prev&&!durations(prev.en).length&&prev.en.length<90){
     prev.en+=' '+a[j];prev.cn+=b[j]
    }else chunks.push({en:a[j],cn:b[j]})
   }
  }else chunks.push({en,cn})
  return chunks.map(x=>({...x,text:zh?x.cn:x.en,times:durations(x.en),range:/\d[–-]\d/.test(x.en)}))
 })
}
export function cooking(source:Source){
 const {icon}=source
 const dialog=document.createElement('dialog')
 dialog.id='cook'
 dialog.setAttribute('aria-label',t('Guided cooking','跟着煮'))
 const dock=document.createElement('button')
 dock.id='resumeCook'
 dock.hidden=true
 document.body.append(dialog,dock)
 let session:Session|undefined=JSON.parse(localStorage.getItem(key)||'null')||undefined
 if(session&&!meals[session.id])session=undefined
 // Older sessions used row positions, including pantry rows after the groceries.
 // Prevent a checked seasoning from hiding a newly added grocery.
 if(session){
  const {id,checked,ingredientKeys}=session
  // The earlier one-pot version has different tasks and timings.
  if(id===78&&ingredientKeys?.includes('jerk')){
   session={id,n:session.n,alarms:{},checked:[],index:0}
  }
  const keys=Object.keys(meals[id].ingredients)
  if(ingredientKeys&&session.ingredientKeys){
   session.checked=checked.map(i=>i<ingredientKeys.length?keys.indexOf(ingredientKeys[i]):keys.length+i-ingredientKeys.length).filter(i=>i>=0)
  }else if(!ingredientKeys){
   const previousCounts=[8,6,7,7,7,7,6,6,6,7,6,5,5,5,5,5,5,6,6,5,5,5,5,5,6,5,6,5,6,6,5,4,5,5,4,5,5,6,4,5,5,5,5,5,5,6,5,5,8,9,10,8,7,6,6,6,7,7,6,6,6,6,6,4,5,4,5,6,4,3,3]
   const replaced:Record<number,number>={12:1,18:5,19:1,25:2,36:1,42:2}
   session.checked=checked.filter(i=>i<previousCounts[id]&&i!==replaced[id])
  }
 }
 let wake:WakeLockSentinel|undefined
 let audio:AudioContext|undefined
 let ticker:number|undefined
 const save=()=>session?localStorage.setItem(key,JSON.stringify({...session,ingredientKeys:Object.keys(meals[session.id].ingredients)})):localStorage.removeItem(key)
 const button=(action:string,text:string,label='',cls='')=>`<button data-cook="${action}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${text}</button>`
 const alarms=()=>Object.entries(session?.alarms||{}).map(([k,a])=>({i:Number(k),a}))
 async function keepAwake(){
  if(!dialog.open||document.hidden||wake&&!wake.released||!navigator.wakeLock)return
  try{
   const lock=await navigator.wakeLock.request('screen')
   if(dialog.open)wake=lock
   else await lock.release()
  }catch{/* Low power mode may prevent a screen lock. */}
 }
 function unlockSound(){
  try{
   audio??=new AudioContext()
   if(audio.state==='suspended')void audio.resume().catch(()=>{})
  }catch{/* Visual timer alerts remain available. */}
 }
 function ring(){
  if(!audio||audio.state!=='running')return
  const ctx=audio
  for(const offset of [0,.38,.76]){
   const at=ctx.currentTime+offset
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.frequency.value=880
   gain.gain.setValueAtTime(.001,at)
   gain.gain.exponentialRampToValueAtTime(.18,at+.015)
   gain.gain.exponentialRampToValueAtTime(.001,at+.32)
   osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+.34)
  }
 }
 function title(i:number,a:Alarm){
  if(!session)return stepLabel(i)
  const step=makeSteps(meals[session.id],session.n,source)[i-1]
  return step?taskName(session.id,i,step.en,step.cn,a.preset??a.duration,zh,step.times.indexOf(a.preset??step.times[0])):stepLabel(i)
 }
 const prompt=(task:Prompt)=>task==='flip'?t('Flip now','現在反面'):promptLabels[task][+zh]
 function update(){
  const all=alarms()
  if(all.some(({a})=>a.end!==null)&&!ticker)ticker=window.setInterval(update,300)
  if(!all.some(({a})=>a.end!==null)&&ticker){clearInterval(ticker);ticker=undefined}
  dock.hidden=!session||dialog.open
  document.body.classList.toggle('hasCook',!dock.hidden)
  if(!session)return
  let alertDue=false
  for(const {a} of all){
   if(a.end===null)continue
   const left=secondsLeft(a)
   const elapsed=a.duration+(a.elapsedExtra||0)-left
   while(left>0&&a.plan?.length&&a.plan[0].at<=elapsed){
    a.alerts??=[]
    a.alerts.push(a.plan.shift()!.task)
    alertDue=true
   }
   if(left===0){
    a.alerts=[];a.plan=[]
    a.done=true;a.end=null;a.remaining=0;alertDue=true
   }
  }
  if(alertDue){save();ring();if(dialog.open){paint();dialog.querySelector('.cookContent')!.scrollTop=0}else update();return}
  if(!dialog.open){
   const first=all.find(x=>x.a.alerts?.length)||all.find(x=>x.a.done)||all.sort((x,y)=>Number(x.a.end===null)-Number(y.a.end===null)||secondsLeft(x.a)-secondsLeft(y.a))[0]
   const text=first?(first.a.done?t('Time’s up','時間到'):time(secondsLeft(first.a))):t('Resume','繼續')
   const label=first?(first.a.alerts?.length?prompt(first.a.alerts[0])+' · ':'')+title(first.i,first.a):name(meals[session.id])
   const html=icon(ChefHat)+'<span>'+label+'</span><b>'+text+'</b>'
   if(dock.dataset.last!==html){dock.innerHTML=html;dock.dataset.last=html}
   return
  }
  for(const {i,a} of all){
   const el=dialog.querySelector<HTMLElement>('[data-clock="'+i+'"]')
   const value=time(secondsLeft(a))
   if(el&&el.textContent!==value)el.textContent=value
  }
 }
 function alarmCard(i:number,a:Alarm){
  const left=secondsLeft(a)
  return `<div class="alarm ${a.done?'due':''}">
  <div class="alarmTitle">${title(i,a)}</div>
  <div class="row">${button('goto:'+i,stepLabel(i))}<b data-clock="${i}">${time(left)}</b>
  ${button('remove:'+i,icon(X,18),t('Remove timer','移除計時器'))}</div>
  ${a.alerts?.length?`<div class="cueNow" role="alert"><strong>${a.alerts.map(prompt).join(' · ')}</strong>${button('ack:'+i,icon(Check,16)+t('Done','完成'))}</div>`:a.plan?.length?`<small>${t('Next','下一步')} · ${promptLabels[a.plan[0].task][+zh]} · ${time(a.duration+(a.elapsedExtra||0)-a.plan[0].at)} ${t('left','剩餘')}</small>`:''}
  ${a.done?'<strong role="alert">'+t('Time’s up · Check your food','時間到，請檢查熟度')+'</strong>':''}
  <div class="timerKeys">${a.done?button('remove:'+i,icon(Check)+t('Done','完成')):button('pause:'+i,a.end===null?icon(Play,16)+t('Resume','繼續'):icon(Pause,16)+t('Pause','暫停'))}
  ${button('add:'+i,'+30s',t('Add 30 seconds','加三十秒'))}
  ${button('restart:'+i,icon(RotateCcw,17),t('Restart timer','重新計時'))}</div></div>`
 }
 function paint(move=false){
  if(!session)return
  const {id,n,index:i,checked}=session,m=meals[id],steps=makeSteps(m,n,source)
  const step=steps[i-1],final=i===steps.length
  const previousSetup=!move&&dialog.querySelector<HTMLSelectElement>('#reminder')
  const previousTime=dialog.querySelector<HTMLElement>('#duration')
  const previous=dialog.querySelector('.cookContent')?.scrollTop||0
  const expanded=!move&&!!dialog.querySelector('details[open]')
  const shop=source.cookTrip(m,n,checked,session.trip?.store,session.trip?.picked)
  const shopping=session.trip&&shop.count>0
  const ingredients='<div class="tripStatus">'+shop.launch+'</div>'+'<div class="cookPrep">'+source.ingredients(m,n)+'</div>'
  const all=alarms().sort((x,y)=>Number(!!y.a.alerts?.length)-Number(!!x.a.alerts?.length)||Number(y.a.done)-Number(x.a.done))
  const preset=previousSetup&&previousTime?Number(previousTime.dataset.duration):step?.times[0]
  const chosen=previousSetup&&previousTime?.dataset.preset?Number(previousTime.dataset.preset):step?.times[0]
  const active=session.alarms[i]
  const creami=m.flags.includes('K')
  dialog.innerHTML=`<div class="cookLayout">
   <div class="cookTop"><div class="row"><img alt="" src="${id}.webp"><div><strong>${name(m)}</strong><small>${n} ${t('servings','份')} · ${m.time} ${t('min','分鐘')}${creami?t(' + 24 h',' + 24 小時'):''}</small></div>
    ${button('min',icon(ChevronDown),t('Minimize','縮小'))}</div>
    <div class="track"><div style="width:${100*(i+1)/(steps.length+1)}%"></div></div></div>
   <div class="cookContent">
    ${all.map(({i,a})=>alarmCard(i,a)).join('')}
    ${shopping?`<div class="cookCopy trip">${shop.html}</div></div>
    <div class="cookBottom">${button('return',icon(ArrowLeft,18)+t('Back','返回'))}
     <button class="primary" data-cook="addToCart" ${shop.chosen?'':'disabled'}>${t('Add to cart','加入購物車')} · ${shop.chosen}</button></div>`:`
    <div class="cookCopy">
    <div class="stepTag">${i?stepLabel(i)+' / '+steps.length:t('Before you start','開始前')}</div>
    ${i?`<h2 tabindex="-1">${step.text}</h2>
      ${creami?(i===2?button('freeze',t('Save batch · Freeze 24 h','儲存此批 · 冷凍 24 小時'),'','fridgeIdeas'):i===3?source.frozenAt(id):''):active||!preset?'':`<div class="timerSetup">
      <strong class="alarmTitle" id="taskTitle">${taskName(id,i,step.en,step.cn,chosen,zh,step.times.indexOf(chosen))}</strong>
      ${step.times.length>1?'<div class="preset">'+step.times.map((s,choice)=>button('preset:'+s,taskName(id,i,step.en,step.cn,s,zh,choice)+' · '+time(s))).join('')+'</div>':''}
      <div class="row">${button('less',icon(Minus),t('Subtract 30 seconds','減三十秒'))}<b id="duration" data-duration="${preset}" data-preset="${chosen}">${time(preset)}</b>${button('more',icon(Plus),t('Add 30 seconds','加三十秒'))}
      ${button('start',icon(Play,16)+t('Start timer','開始計時'),'','primary')}</div>
      <label class="cueSelect">${t('Reminder','提示')}<select id="reminder">${reminderSelect(previousSetup?previousSetup.value as Reminder:reminder(id,step.en),zh)}</select></label>
      <small>${step.range?t('Start at the shorter time and check doneness.','先用較短時間，再檢查熟度。'):t('Adjust the timer as needed.','可自行調整時間。')}</small></div>`}
      <details ${expanded?'open':''}><summary>${icon(ListChecks)}${t('Ingredients & seasoning','食材及調味')}</summary>${ingredients}</details>`:
      `<h2 tabindex="-1">${t('Get everything ready','備好食材')}</h2>${source.prep(m,n)}${ingredients}`}
    </div>
    ${m.id===78&&final?'<p>'+rasta(n,zh).reheat+'</p>':''}
    ${creami||preset||all.length?`<small class="cookHint">${creami?t('Save at the freezer step and reopen this recipe tomorrow.','在冷凍步驟儲存，明天再開啟此食譜。'):t('Keep Kaifan open for timer alerts. Check doneness before serving.','請保持開飯在前景以接收計時提示，上桌前檢查熟度。')}</small>`:''}
   </div>
   <div class="cookBottom">${i?button('back',icon(ArrowLeft,18),t('Back','返回'),'stepBack'):''}
   ${button('end',t('End cooking','結束烹調'),'','endCook')}
   ${button(final?'finish':'next',(final?t('Finish','完成'):i?t('Next step','下一步'):t('Begin cooking','開始烹調'))+icon(final?Check:ArrowRight,18),'','primary')}</div>`}</div>`
  dialog.querySelectorAll<HTMLElement>('.cookPrep .line').forEach((el,j)=>{
   const label=document.createElement('label')
   const input=document.createElement('input')
   input.type='checkbox';input.checked=checked.includes(j)
   input.onchange=()=>{
    if(!session)return
    session.checked=input.checked?[...session.checked,j]:session.checked.filter(k=>k!==j)
    save()
    dialog.querySelector('.tripStatus')!.innerHTML=source.cookTrip(m,n,session.checked).launch
   }
   el.replaceWith(label);label.append(input,el)
  })
  const body=dialog.querySelector('.cookContent')!
  if(move){
   dialog.querySelector<HTMLElement>('h2')!.focus({preventScroll:true})
   animate(dialog.querySelector('.cookCopy'),[{opacity:.25,translate:'12px 0'},{opacity:1,translate:'0 0'}])
  }
  if(zh)translate()
  body.scrollTop=move?0:previous
  update()
 }
 function open(){
  if(!session)return
  if(!dialog.open)dialog.showModal()
  if(alarms().some(({a})=>a.end!==null))unlockSound()
  paint(true)
  void keepAwake()
 }
 function begin(id:number,n:number){
  if(session&&(session.id!==id||session.n!==n)){
   if(!confirm(!alarms().length?t('Replace your current cooking session?','取代目前烹調進度？'):t('Replace your current cooking session and stop its timers?','取代目前烹調進度並停止計時？')))return false
   session=undefined
  }
  if(!session&&localStorage['kaifan.freeze.'+id]){
   session=JSON.parse(localStorage['kaifan.batch.'+id]||'null')||undefined
  }
  session??={id,n,index:0,checked:[],alarms:{}}
  save();open();return true
 }
 let deduction:ReturnType<Source["useStock"]>
 function finish(completed:boolean){
  if(!session)return
  if((!completed||alarms().length)&&!confirm(!alarms().length?t('End cooking and clear your progress?','結束烹調並清除進度？'):t('End cooking and clear all timers and progress?','結束烹調並清除計時及進度？')))return
  if(completed&&meals[session.id].flags.includes('K')){
   localStorage.removeItem('kaifan.freeze.'+session.id)
   localStorage.removeItem('kaifan.batch.'+session.id)
   source.refresh()
  }
  const madeSauce=session.id===83
  deduction=completed?source.useStock(session.id,session.n):undefined
  session=undefined;save()
  if(!completed){dialog.close();return}
  dialog.innerHTML=`<section class="served">${icon(Check,42)}<h2>${madeSauce?t('Sauce ready','紅椒醬完成'):t('Enjoy your meal!','開飯啦！')}</h2>${deduction?'<p>'+deduction.message+'</p>'+button('deduct',t('Update fridge','更新雪櫃')):''}${button('min',t('Done','完成'),'','primary')}</section>`
  update()
 }
 dialog.addEventListener('click',event=>{
  const target=(event.target as Element).closest<HTMLElement>('[data-cook]')
  if(!target)return
  const [action,value]=target.dataset.cook!.split(':')
  if(action==='deduct'){deduction?.apply();deduction=undefined;dialog.close();return}
  if(action==='min'){dialog.close();return}
  if(!session)return
  const i=session.index,j=Number(value),alarm=session.alarms[j]
  const display=dialog.querySelector<HTMLElement>('#duration')
  const seconds=Number(display?.dataset.duration)
  let move=false
  switch(action){
   case 'stores':{
    const options=dialog.querySelector<HTMLElement>('.tripOptions')!
    options.hidden=!options.hidden;return
   }
   case 'shop':case 'choose':{
    if(session.trip?.picked.length&&j!==session.trip.store&&!confirm(t('Switch stores and clear picked items?','轉店並清除已選商品？')))return
    const trip=source.cookTrip(meals[session.id],session.n,session.checked,j||session.lastStore)
    session.lastStore=trip.s
    session.trip={store:trip.s,picked:session.trip?.store===j?session.trip.picked:[]}
    move=true;break
   }
   case 'pick':{
    if(!session.trip)return
    const list=session.trip.picked
    session.trip.picked=list.includes(value)?list.filter(k=>k!==value):[...list,value]
    break
   }
   case 'addToCart':{
    if(!session.trip)return
    const {store,picked}=session.trip
    const trip=source.cookTrip(meals[session.id],session.n,session.checked,store,picked)
    if(!trip.chosen)return
    delete session.trip
    save();dialog.close();trip.addToCart();return
   }
   case 'return':{
    if(session.trip?.picked.length&&!confirm(t('Go back without adding the selected items?','不加入已選商品並返回？')))return
    delete session.trip;move=true;break
   }
   case 'freeze':{
    const id=session.id
    if(localStorage['kaifan.freeze.'+id]&&!confirm(t('Restart the 24-hour freeze for this flavour?','此口味重新冷凍 24 小時？')))return
    localStorage['kaifan.batch.'+id]=JSON.stringify({...session,index:3})
    localStorage['kaifan.freeze.'+id]=String(Date.now()+86400000)
    session=undefined;save();dialog.close();source.refresh();return
   }
   case 'back':session.index--;move=true;break
   case 'next':
    if(i===3&&Number(localStorage['kaifan.freeze.'+session.id])>Date.now()){
     alert(t('Wait for the full 24 hours before spinning.','請冷凍滿 24 小時才攪拌。'));return
    }
    session.index++;move=true;break
   case 'goto':delete session.trip;session.index=j;move=true;break
   case 'preset':case 'more':case 'less':{
    const next=action==='preset'?j:Math.max(5,Math.min(7200,seconds+(action==='more'?30:-30)))
    if(action==='preset'){
     display!.dataset.preset=String(j)
     const step=makeSteps(meals[session.id],session.n,source)[i-1]
     dialog.querySelector('#taskTitle')!.textContent=taskName(session.id,i,step.en,step.cn,j,zh,step.times.indexOf(j))
     const select=dialog.querySelector<HTMLSelectElement>('#reminder')!
     select.value=j===step.times[0]?reminder(session.id,step.en):'none'
    }
    display!.dataset.duration=String(next);display!.textContent=time(next);return
   }
   case 'start':{
    const step=makeSteps(meals[session.id],session.n,source)[i-1]
    const mode=dialog.querySelector<HTMLSelectElement>('#reminder')!.value as Reminder
    const preset=Number(display?.dataset.preset)||step.times[0]
    const plan=cues(mode,seconds,session.id,preset===step.times[0]?step.en:'')
    move=true;unlockSound()
    session.alarms[i]={plan,original:plan.slice(),preset,duration:seconds,remaining:seconds,end:Date.now()+seconds*1000,done:false}
    break
   }
   case 'ack':alarm.alerts=[];break
   case 'pause':
    if(alarm.end!==null){alarm.remaining=secondsLeft(alarm);alarm.end=null}
    else{unlockSound();alarm.end=Date.now()+alarm.remaining*1000}
    break
   case 'add':case 'restart':{
    unlockSound()
    if(action==='restart'){
     alarm.elapsedExtra=0;alarm.alerts=[];alarm.plan=alarm.original?.slice()||[]
    }else alarm.elapsedExtra=(alarm.elapsedExtra||0)+30
    alarm.remaining=action==='restart'?alarm.duration:secondsLeft(alarm)+30
    if(alarm.end!==null||alarm.done||action==='restart')alarm.end=Date.now()+alarm.remaining*1000
    alarm.done=false;break
   }
   case 'remove':delete session.alarms[j];break
   case 'finish':case 'end':finish(action==='finish');return
  }
  save();paint(move)
 })
 dock.onclick=open
 dialog.onclose=()=>{void wake?.release();wake=undefined;update()}
 document.addEventListener('visibilitychange',()=>{update();void keepAwake()})
 update()
 return {begin,matching:(id:number,n:number)=>session?.id===id&&session.n===n}
}
