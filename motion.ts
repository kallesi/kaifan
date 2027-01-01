const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width:740px)')
const ease = 'cubic-bezier(.2,.8,.2,1)'

export function animate(node: Element | null, frames: Keyframe[], duration = 240) {
  if (!node || reduced.matches) return
  node.animate(frames, { duration, easing: ease })
}

export function pop(node: Element | null) {
  animate(node, [{scale:'.78'}, {scale:'1.14',offset:.47}, {scale:'1'}], 310)
}

export function navigate(from: number, to: number) {
  const offset = Math.sign(to-from)*32
  animate(document.querySelector('main'),[
    {opacity:.3,transform:'translateX('+offset+'px)'},
    {opacity:1,transform:'none'}
  ])
  const active = document.querySelector('nav .active')
  pop(active?.querySelector('svg') || null)
  if (mobile.matches && active && !reduced.matches) {
    const dx = (from-to)*active.clientWidth
    active.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],
      {duration:280,easing:ease,pseudoElement:'::before'})
  }
}

export function centerChip(el: HTMLElement) {
  const row=el.parentElement!
  const left=el.offsetLeft-(row.clientWidth-el.offsetWidth)/2
  row.scrollTo({left,behavior:reduced.matches?'auto':'smooth'})
}

// Only the handle captures drags. The photo and text scroll together.
export function installSheet(sheet: HTMLDialogElement) {
  let drag: {id:number,y:number,time:number,delta:number}|undefined
  sheet.addEventListener('pointerdown', e=>{
    if (!mobile.matches || !e.isPrimary || e.button!==0 || sheet.scrollTop>0) return
    const target=e.target as Element
    if (!target.closest('.grip') || target.closest('button')) return
    drag={id:e.pointerId,y:e.clientY,time:e.timeStamp,delta:0}
    sheet.setPointerCapture(e.pointerId)
    sheet.classList.add('dragging')
  })
  sheet.addEventListener('pointermove', e=>{
    if (!drag || drag.id!==e.pointerId) return
    drag.delta=Math.max(0,e.clientY-drag.y)
    sheet.style.setProperty('--pull',drag.delta+'px')
  })
  function end(e:PointerEvent){
    if (!drag || drag.id!==e.pointerId) return
    const {delta,time}=drag
    drag=undefined
    sheet.classList.remove('dragging')
    sheet.style.removeProperty('--pull')
    if(e.type==='pointerup' && (delta>Math.min(110,sheet.offsetHeight*.28) ||
      (delta>35 && delta/(e.timeStamp-time)>.55))) sheet.close()
  }
  sheet.addEventListener('pointerup',end)
  sheet.addEventListener('lostpointercapture',end)
}

// A flick on a sheet can suppress the next synthesized click in mobile browsers.
// Handle stationary touch releases on the tab bar directly, keeping keyboard clicks.
let tabTouch: {id:number,x:number,y:number,tab:HTMLButtonElement}|undefined
let lastTabTap=-Infinity
document.addEventListener('pointerdown', e=>{
  lastTabTap=-Infinity
  const tab=(e.target as Element).closest<HTMLButtonElement>('nav button')
  tabTouch=e.pointerType==='touch' && e.isPrimary && tab
    ? {id:e.pointerId,x:e.clientX,y:e.clientY,tab} : undefined
})
document.addEventListener('pointercancel',()=>{tabTouch=undefined})
document.addEventListener('pointerup', e=>{
  const start=tabTouch
  tabTouch=undefined
  if(!start || start.id!==e.pointerId || Math.hypot(start.x-e.clientX,start.y-e.clientY)>10)return
  lastTabTap=performance.now()
  start.tab.click()
})
document.addEventListener('click',e=>{
  if(e.isTrusted && e.detail>0 && performance.now()-lastTabTap<500){
    e.stopImmediatePropagation()
    e.preventDefault()
  }
},true)

// iOS may ignore the viewport scale limits in standalone web apps.
document.addEventListener('gesturestart',event=>event.preventDefault(),{passive:false})
