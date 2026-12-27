import {Round, duration, hz, rates, CarMode} from './round.js'
import {makeView} from './view.js'

export function mountGame() {
  let animation=0
  const events=new AbortController()
  const on=(node,type,handler)=>node.addEventListener(type,handler,{signal:events.signal})
  const el = id => document.getElementById(id)
  const render = makeView(el('scene'))
  let race = new Round(), mode='intro', last=0, ticks=0, best=0
  const bestKey = 'tornado-chase-best-v1'
  try { const value=Number(localStorage.getItem(bestKey)); if(Number.isSafeInteger(value) && value>0 && value<=duration*rates[0]) best=value } catch {}
  const keys = new Map()
  const bindings = {
    ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
    ArrowDown:'brake', KeyS:'brake', Space:'drift', ShiftLeft:'boost', ShiftRight:'boost'
  }
  const pads = [...document.querySelectorAll('[data-key]')]
  const down = action => [...keys.values()].includes(action)
  function refreshPads() {
    for(const pad of pads) pad.classList.toggle('on',down(pad.dataset.key))
  }
  for(const pad of pads) {
    pad.onpointerdown = e => {
      e.preventDefault()
      pad.setPointerCapture(e.pointerId)
      keys.set(e.pointerId,pad.dataset.key)
      refreshPads()
    }
    pad.onlostpointercapture = pad.onpointerup = pad.onpointercancel = e => {
      keys.delete(e.pointerId)
      refreshPads()
    }
  }
  function show(next) {
    mode=next
    last=0
    keys.clear()
    refreshPads()
    el('intro').hidden=next!=='intro'
    el('hud').hidden=next!=='play'
    el('modal').hidden=next==='intro'||next==='play'
    el('continue').hidden=next!=='pause'
    if(next==='pause') {
      el('title').textContent='已暂停'
      el('result').textContent='自动前进，长按刹车可倒车。沿箭头接近风眼。'
    }
    if(next==='end') {
      best=Math.max(best,race.score())
      try { localStorage.setItem(bestKey,String(best)) } catch {}
      el('title').textContent='第 '+race.rank+' 名'
      el('result').textContent='本局 '+race.score()+' 分　·　最高 '+best+' 分'
    }
  }
  function start() {
    ticks=0
    race=new Round()
    show('play')
  }
  el('start').onclick=el('again').onclick=start
  el('pause').onclick=()=>show('pause')
  el('continue').onclick=()=>show('play')
  on(window,'keydown', e=>{
    if(e.code==='Escape' && ['play','pause'].includes(mode) && !e.repeat)
      show(mode==='play'?'pause':'play')
    if(mode==='play' && bindings[e.code]) {
      e.preventDefault()
      keys.set(e.code,bindings[e.code])
      refreshPads()
    }
  })
  on(window,'keyup', e=>{keys.delete(e.code);refreshPads()})
  on(window,'blur',()=>{if(mode==='play') show('pause')})
  on(document,'visibilitychange',()=>{if(document.hidden && mode==='play') show('pause')})

  function hud() {
    const car=race.cars[0], storm=race.storm, p=car.position
    const relative=Math.atan2(storm.x-p.x,p.z-storm.z)+car.yaw
    const seconds=Math.ceil(duration-race.time), place=race.paid.indexOf(0)
    el('time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
    el('score').textContent=race.score()
    el('rank').textContent='总排名 '+race.rank+' / 5'
    el('arrow').style.transform='rotate('+relative+'rad)'
    el('range').textContent=Math.round(race.distance(0))+' 米'
    el('bar').style.transform='scaleX('+car.boost+')'
    el('notice').textContent=car.mode===CarMode.Lifted?'卷入风眼！':
      car.mode===CarMode.Air?'腾空中':place>=0?'每秒 +'+rates[place]+' 分':'沿箭头追上风眼'
  }
  function frame(ms) {
    const delta=last?Math.min(.2,(ms-last)/1000):0
    last=ms
    if(mode==='play') {
      ticks+=delta*hz
      const input={throttle:down('brake')?-1:1, steer:Number(down('right'))-Number(down('left')),
        drift:down('drift'),boost:down('boost')}
      while(ticks>=1) {race.step(input); ticks--}
      hud()
      if(race.done) show('end')
    }
    if(mode==='play'||mode==='intro') render(race,ms*.001,mode==='intro')
    animation=requestAnimationFrame(frame)
  }
  animation=requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(animation)
    events.abort()
    for(const pad of pads) pad.onpointerdown=pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=null
    for(const id of ['start','again','pause','continue']) el(id).onclick=null
  }
}
