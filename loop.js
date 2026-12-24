function drawLoop(scene){
 const canvas=document.createElement('canvas');scene.prepend(canvas);
 const ctx=canvas.getContext('2d');
 canvas.width=1100;canvas.height=700;
 return (angle=0,hue=224,light=0,side=false)=>{
  const origin=side?785:550,r=side?188:220;
  ctx.clearRect(0,0,1100,700);
  const points=[];
  for(let i=0;i<=480;i++){
    const t=i*Math.PI/240,u=t*2+angle,z=Math.sin(t*3),dist=r*(1+.27*Math.cos(t*3));
    const x=origin+dist*Math.cos(u),y=350+dist*Math.sin(u)*.83+z*56;
    const w=52*Math.cos(1.5*t+.4),dx=w*Math.cos(u)+z*17,dy=w*Math.sin(u)+22*Math.sin(1.5*t);
    points.push({x,y,dx,dy,z,u,i})
  }
  for(const a of points.slice(0,-1).sort((a,b)=>a.z-b.z)){
    const b=points[Math.min(480,a.i+2)];
    const g=ctx.createLinearGradient(a.x-a.dx,a.y-a.dy,a.x+a.dx,a.y+a.dy);
    const l=47+18*Math.sin(a.u*2+light)+11*a.z;
    for(const [s,v] of [[0,32],[.05,0],[.34,10],[.65,33],[.95,-6],[1,15]])g.addColorStop(s,'hsl('+hue+' 94% '+(l+v)+'%)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(a.x-a.dx,a.y-a.dy);ctx.lineTo(a.x+a.dx,a.y+a.dy);ctx.lineTo(b.x+b.dx,b.y+b.dy);ctx.lineTo(b.x-b.dx,b.y-b.dy);ctx.fill()
  }
 }
}

// One small, persistent ribbon per dialog. Service demos use drawLoop independently.
function createFormLoop(dialog) {
  const node = document.createElement('div')
  node.className = 'loop'
  node.setAttribute('aria-hidden', 'true')
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 248
  node.append(canvas)
  const ctx = canvas.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const {sin,cos,PI} = Math
  const points = Array.from({length:160}, (_,i)=>{
    const t = 2*PI*i/160
    const radius = 74 + 22*cos(3*t)
    return {i,t,x:radius*cos(2*t),y:radius*sin(2*t),z:36*sin(3*t)}
  })
  const ordered = points.slice()
  let time=0, angle=.35, turn=0, x=0, y=0, targetX=0, targetY=0
  let raf=0, last=0, visible=true
  function paint() {
    const yaw = .38*sin(time*.7)+x*.45
    const pitch = .49+.22*cos(time*.56)+y*.4
    const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),ca=cos(angle),sa=sin(angle)
    for(const p of points) {
      const u=p.x*cy+p.z*sy, depth=p.z*cy-p.x*sy
      const v=p.y*cp-depth*sp
      p.depth=p.y*sp+depth*cp
      const scale=490/(490-p.depth)
      p.px=124+scale*(u*ca-v*sa)
      p.py=124+scale*(u*sa+v*ca)
    }
    for(const p of points) {
      const after=points[(p.i+1)%points.length],before=points[(p.i+points.length-1)%points.length]
      const dx=after.px-before.px,dy=after.py-before.py
      const width=(4.2+10*Math.abs(cos(3*p.t+time*.56)))/Math.max(.1,Math.hypot(dx,dy))
      p.dx=-dy*width
      p.dy=dx*width
    }
    ctx.clearRect(0,0,248,248)
    for(const p of ordered.sort((a,b)=>a.depth-b.depth)){
      const q=points[(p.i+2)%points.length]
      const g=ctx.createLinearGradient(p.px-p.dx,p.py-p.dy,p.px+p.dx,p.py+p.dy)
      const light=.52+.32*sin(4*p.t-time*1.3+x)
      g.addColorStop(0,'#82c3ff')
      g.addColorStop(.1,'#0728ac')
      g.addColorStop(light,'#2876ff')
      g.addColorStop(light+.09,'#d9f5ff')
      g.addColorStop(1,'#1133c8')
      ctx.fillStyle=g
      ctx.beginPath()
      ctx.moveTo(p.px-p.dx,p.py-p.dy)
      ctx.lineTo(p.px+p.dx,p.py+p.dy)
      ctx.lineTo(q.px+q.dx,q.py+q.dy)
      ctx.lineTo(q.px-q.dx,q.py-q.dy)
      ctx.fill()
    }
  }
  function frame(now) {
    if(!dialog.open || document.hidden || reduced.matches || !visible){ raf=0; return }
    raf=requestAnimationFrame(frame)
    if(now-last<32)return
    const dt=last?Math.min(.06,(now-last)/1000):0
    last=now
    const impulse=turn*(1-Math.exp(-dt*4.8))
    turn-=impulse
    time+=dt
    angle+=dt*.38+impulse
    x+=(targetX-x)*(1-Math.exp(-dt*7))
    y+=(targetY-y)*(1-Math.exp(-dt*7))
    paint()
  }
  function sync() {
    cancelAnimationFrame(raf)
    last=raf=0
    if(!dialog.open || document.hidden || !visible)return
    if(reduced.matches){turn=0;paint()}
    else raf=requestAnimationFrame(frame)
  }
  function nudge(strength=.55){
    if(reduced.matches)return
    turn=Math.min(1.6,turn+strength)
  }
  function point(e){
    targetX=e.clientX/innerWidth*2-1
    targetY=e.clientY/innerHeight*2-1
  }
  function reset(){targetX=targetY=0}
  dialog.addEventListener('pointermove',point,{passive:true})
  dialog.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'){point(e);nudge(.26)}},{passive:true})
  dialog.addEventListener('pointerleave',reset)
  dialog.addEventListener('pointercancel',reset)
  dialog.addEventListener('close',()=>{reset();sync()})
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{root:dialog}).observe(node)
  return {node,advance(){nudge();sync()},nudge}
}
