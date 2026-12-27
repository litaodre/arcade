import {readHeight, roadSpacing, roadHalf, measureRoad} from '../../too-close/src/world/land.ts'
import {CarMode, colors, liftRadius} from './round.js'

const {sin,cos,PI,abs,max,min,floor} = Math
const tau = 2*PI
const wave = n => (sin(n*173.13)*9475.7 % 1 + 1) % 1
const dark = '#111b2a'
function poly(c,fill,...xy) {
  c.beginPath()
  for(let i=0;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1])
  c.closePath()
  c.fillStyle=fill
  c.fill()
}
function oval(c,color,x,y,w,h) {
  c.fillStyle=color
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,tau)
  c.fill()
}
function shade(c,y,end,...stops) {
  const g=c.createLinearGradient(0,y,0,end)
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v))
  return g
}
function backdrop(w,h) {
  const sky = document.createElement('canvas')
  sky.width=w
  sky.height=h
  const c=sky.getContext('2d')
  c.fillStyle=shade(c,0,h,'#101830','#4c546e','#bf7980','#ffb15b','#ffe199')
  c.fillRect(0,0,w,h)
  const sun=c.createRadialGradient(w*.78,h*.81,0,w*.78,h*.81,h*.7)
  sun.addColorStop(0,'#ffefb9')
  sun.addColorStop(.4,'#ffb35599')
  sun.addColorStop(1,'#ff745500')
  c.fillStyle=sun
  c.fillRect(0,0,w,h)
  oval(c,'#fff7d1',w*.78,h*.81,.092*h,.092*h)
  for(let i=0;i<130;i++) {
    const x=wave(i)*w, y=wave(i+88)*h*.82
    const s=h*(.08+.25*wave(i+93))*(1-y/h)
    oval(c,shade(c,y-s,y+s,'#10182c00','#232c44a0','#4c425799','#f8a85c66'),x,y,3*s,s*.67)
  }
  for(let i=0;i<3;i++) {
    const points=[0,h]
    for(let x=0;x<=w+10;x+=9) {
      const y=.85+i*.047+.042*sin(14*x/w+i*2)+.025*cos(x*.06)+.024*wave(x+35*i)
      points.push(x,h*y)
    }
    poly(c,['#b16d64','#765269','#473951'][i],...points,w,h)
  }
  return sky
}

// Draw the car in local coordinates, with its contact patch at the origin.
function racer(c,x,y,scale,color,turn,boost,roll) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  c.rotate(roll)
  c.transform(1,0,turn*.26,1,0,0)
  for(const sign of [-1,1]) {
    c.fillStyle='#101021'
    c.fillRect(sign*45-9,-28,18,28)
    c.fillStyle='#353040'
    c.fillRect(sign*45-6,-8,12,2)
  }
  poly(c,color,-53,-12,-56,-32,-39,-39,-28,-55,28,-55,39,-39,56,-32,53,-12)
  poly(c,'#fffcda99',-35,-47,-28,-55,28,-55,34,-47,22,-52,-22,-52)
  poly(c,shade(c,-52,-33,'#82677b','#28334e','#111727'),-34,-36,-26,-51,26,-51,34,-36)
  poly(c,'#ffffff44',-26,-49,-12,-49,-24,-37,-32,-37)
  poly(c,dark,-53,-28,53,-28,49,-15,-49,-15)
  poly(c,'#2f3441',-51,-12,51,-12,39,-5,-39,-5)
  poly(c,'#080f20',-38,-11,38,-11,29,-3,-29,-3)
  for (const sign of [-1,1]) {
    c.save()
    c.scale(sign,1)
    poly(c,'#fff8ce99',35,-36,38,-38,54,-32,53,-30)
    poly(c,'#ff263e',15,-26,51,-26,46,-18,21,-18)
    poly(c,'#fff0b9',19,-25,49,-25,47,-23,21,-23)
    poly(c,dark,30,-31,34,-39,38,-39,36,-31)
    poly(c,'#202635',41,-37,61,-41,59,-35,44,-34)
    oval(c,'#969dac',33,-9,6,3.4)
    oval(c,dark,33,-9,4,2.5)
    if(boost) {
      poly(c,shade(c,-9,25,'#ffffff','#3df9ff','#4375ff00'),27,-9,39,-9,40,25,32,32)
      oval(c,'#deffff',33,-9,6,4)
    }
    c.restore()
  }
  c.fillStyle='#101426'
  c.fillRect(-51,-42,102,4)
  c.fillStyle='#ffe7b0'
  c.fillRect(-50,-43,100,1)
  c.fillRect(-10,-22,20,7)
  c.fillStyle=dark
  c.font='bold 6px sans-serif'
  c.textAlign='center'
  c.fillText('TC 07',0,-16.2)
  c.restore()
}

function funnel(c,x,y,s,t,lean) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  oval(c,'#35253d55',0,0,24,3)
  for(let i=0;i<76;i++) {
    const v=i/75, h=-90*v
    const radius=5+9*v+49*v**4
    const cx=lean*v+sin(t*1.8-5*v)*v*7+sin(v*20+t)*1.1
    const gradient=c.createLinearGradient(cx-radius,h,cx+radius,h)
    gradient.addColorStop(0,'#46354988')
    gradient.addColorStop(.16,'#292638')
    gradient.addColorStop(.5,i%8<4?'#39334b':'#413a50')
    gradient.addColorStop(.83,'#705969')
    gradient.addColorStop(1,'#f3ad7e55')
    c.save()
    c.translate(cx,h)
    c.rotate(-.11+.07*sin(i/12+t))
    oval(c,gradient,0,0,radius,3.3+6*v)
    const a=t*5+v*37
    oval(c,'#e6b09140',sin(a)*radius*.78,1,radius*.26,.55+v)
    c.restore()
  }
  for(let i=0;i<108;i++) {
    const v=(wave(i)+t*.23)%1,a=i*31+t*(3+wave(i)*3)
    const r=10+12*wave(2*i)+14*v
    c.save()
    c.translate(lean*v*.5+sin(a)*r,-48*v+cos(a)*r*.13)
    c.rotate(a*2)
    c.fillStyle=i%4?'#231e31bb':'#ffd687bb'
    c.fillRect(0,0,.4+wave(i)*1.3,.45)
    c.restore()
  }
  for(let i=0;i<24;i++) {
    const a=t*3+i*7.3
    oval(c,'#ae7c5655',sin(a)*14,cos(a)*2-1-i%5,6,2+i%3)
  }
  c.restore()
}

export function makeView(canvas) {
  const c=canvas.getContext('2d',{alpha:false})
  let sky,w,h,ratio
  return (r,t,menu) => {
    const width=canvas.clientWidth,height=canvas.clientHeight
    if(!width || !height) return
    const dpr=min(devicePixelRatio||1,1.75,1600/max(width,height))
    const horizon=height*.42
    if(w!==width || h!==height || ratio!==dpr) {
      w=width; h=height; ratio=dpr
      canvas.width=w*ratio; canvas.height=h*ratio
      c.setTransform(ratio,0,0,ratio,0,0)
      sky=backdrop(Math.ceil(w*ratio),Math.ceil(horizon*ratio))
    }
    const player=r.cars[0], pos=player.position
    const airborne=player.mode!==CarMode.Ground
    const yaw=player.yaw, sn=sin(yaw), cs=cos(yaw)
    const f=min(w*.85,h*.94)*(player.isBoosting ? .89 : 1)
    const back=f*3.8/(.33*h)
    const center=menu && w>h*1.1?w*.69:w*.5
    const cx=pos.x+sn*back, cz=pos.z+cs*back
    const ground=readHeight(pos.x,pos.z)
    const altitude=max(0,pos.y-ground)
    const eye=altitude+3.8-min(altitude*.3,h*.2*back/f)
    const project=(x,z,y=0)=>{
      const u=x-cx, v=z-cz, depth=-sn*u-cs*v
      const scale=f/max(.5,depth)
      return {x:center+(cs*u-sn*v)*scale,y:horizon+(eye-y)*scale,s:scale,depth}
    }
    c.drawImage(sky,0,0,w,horizon+1)
    c.fillStyle=shade(c,horizon,h,'#c9884d','#976438','#795037','#523745')
    c.fillRect(0,horizon,w,h-horizon)
    // Draw road strips with near-plane clipping in camera coordinates.
    const strip=(axis,offset,half,from,to,color)=>{
      const coords=[[offset-half,from],[offset+half,from],[offset+half,to],[offset-half,to]]
      const corners=coords.map(([a,b])=>axis?project(b,a):project(a,b))
      const points=[]
      for(let i=0;i<4;i++) {
        const a=corners[i],b=corners[(i+1)%4]
        if(a.depth>=1) points.push(a.x,a.y)
        if((a.depth<1)!==(b.depth<1)) {
          const x1=(a.x-center)/a.s,x2=(b.x-center)/b.s
          points.push(center+f*(x1+(x2-x1)*(1-a.depth)/(b.depth-a.depth)),horizon+eye*f)
        }
      }
      if(points.length) poly(c,color,...points)
    }
    for(let axis=0;axis<2;axis++) {
      const start=(axis?cx:cz)
      const road=Math.round((axis?cz:cx)/roadSpacing)
      for(let j=road-1;j<=road+1;j++) {
        const d=j*roadSpacing
        strip(axis,d,roadHalf+.7,start-500,start+500,'#d69b59')
        strip(axis,d,roadHalf,start-500,start+500,'#38384a')
        for(const side of [-1,1]) strip(axis,d+side*(roadHalf-.25),.08,start-400,start+400,'#dcd7c4')
        for(let k=floor(start/9)*9-180;k<start+180;k+=9) strip(axis,d,.085,k,k+4,'#ffcf62')
      }
    }
    const layers=[]
    const queue=(p,draw)=>{
      if(p.depth>1 && p.depth<420 && p.x>-p.s*12 && p.x<w+p.s*12) layers.push([p.depth,draw])
    }
    for(let i=-12;i<=12;i++) for(let j=-12;j<=12;j++) {
      const gx=floor(cx/12)+i,gz=floor(cz/12)+j,n=gx*517+gz
      const x=(gx+wave(n))*12,z=(gz+wave(n+5))*12
      if(min(measureRoad(x),measureRoad(z))<6) continue
      const p=project(x,z)
      if(p.depth<back && abs(p.x-center)<p.s*2) continue
      queue(p,()=>{
        const {x,y,s}=p
        if(wave(n+4)<.12) {
          poly(c,'#443141',x-s*.2,y,x+s*.2,y,x+s*.12,y-s*3,x-s*.15,y-s*3)
          for(let k=0;k<3;k++) poly(c,k===2?'#605043':'#373944',x-s*(1.6-k*.32),y-s*(1+k),x,y-s*(4.4+k),x+s*(1.6-k*.32),y-s*(1+k))
        } else {
          poly(c,'#ffc56688',x-s,y,x+s*.5,y-s*.12,x+2*s,y)
          poly(c,'#53334199',x,y,x-s*.32,y-s*.48,x+s*.14,y,x+s*.43,y-s*.64,x+s*.27,y)
        }
      })
    }
    for(let k=floor(cz/15)-12;k<floor(cz/15)+12;k++) for(const side of [-1,1]) {
      const p=project(Math.round(cx/roadSpacing)*roadSpacing+side*6.3,k*15)
      queue(p,()=>{
        c.fillStyle='#222132'; c.fillRect(p.x,p.y-p.s*1.1,p.s*.16,p.s*1.1)
        c.fillStyle='#fff3bf'; c.fillRect(p.x,p.y-p.s,p.s*.17,p.s*.32)
      })
    }
    const storm=r.storm
    const target=project(storm.x,storm.z)
    c.strokeStyle='#ff6437'
    c.lineWidth=3
    c.beginPath()
    for(let i=0;i<=80;i++) {
      const p=project(storm.x+sin(i*tau/80)*liftRadius,storm.z+cos(i*tau/80)*liftRadius)
      if(p.depth>1) c.lineTo(p.x,p.y)
      else c.moveTo(p.x,p.y)
    }
    c.stroke()
    if(target.depth>1) layers.push([target.depth,()=>funnel(c,target.x,target.y,target.s,t,storm.leanX*cs-storm.leanZ*sn)])
    r.cars.forEach(({position:b,mode,steer,isBoosting},i)=>{
      const p=project(b.x,b.z)
      if(i && p.depth<back*.82) return
      const altitude=max(0,b.y-readHeight(b.x,b.z))
      const y=p.y-altitude*p.s
      queue(p,()=>{
        oval(c,'#16111c77',p.x,p.y,p.s*1.38,p.s*.26)
        racer(c,p.x,y,p.s*.022,colors[i],steer,isBoosting,mode===CarMode.Lifted?t*5:0)
      })
    })
    layers.sort((a,b)=>b[0]-a[0]).forEach(([,draw])=>draw())
    if(airborne || r.distance(0)<32) {
      const vignette=c.createRadialGradient(w*.5,h*.5,h*.24,w*.5,h*.5,max(w,h)*.63)
      vignette.addColorStop(0,'#ff481500')
      vignette.addColorStop(1,'#ff481588')
      c.fillStyle=vignette; c.fillRect(0,0,w,h)
    }
  }
}
