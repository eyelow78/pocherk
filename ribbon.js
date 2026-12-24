(()=>{
const canvas=document.querySelector('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true});
const {sin,cos,pow,exp,PI}=Math;
let begin=performance.now(),dark=+(root.dataset.theme==='dark'),st=0;
const path=[[1,70,-12],[20,74,-8],[55,5,-4],[72,15,0],[94,29,3],[24,104,8],[21,73,12],[19,47,16],[70,39,19],[108,65,23]];
function center(t){
 let k=Math.min(2,Math.floor(3*t)),u=t*3-k,v=1-u,i=k*3;
 return [0,1,2].map(j=>path[i][j]*v*v*v+3*path[i+1][j]*v*v*u+3*path[i+2][j]*v*u*u+path[i+3][j]*u*u*u)
}
function fallback(){
 const ctx=canvas.getContext('2d'),logo=document.getElementById('sign')
 canvas.width=900;canvas.height=850
 const length=logo.getTotalLength()
 const samples=Array.from({length:221},(_,i)=>{
  const t=i/220,point=logo.getPointAtLength(t*length)
  return {t,c:center(t),x:point.x*.4,y:point.y*100/82}
 })
 const mix=(a,b,k)=>a+(b-a)*k
 let previous=''
 function draw(){
  const state=window.scene||{}
  const key=JSON.stringify(state)
  if(key===previous)return
  previous=key
  const {form=0,rail=0,home=0,turn=0,signing=0,brand=0}=state
  const spread=(state.split||0)*(1-home)
  ctx.clearRect(0,0,900,850)
  for(let j=0;j<72;j++){
   const r=j/36-1
   ctx.beginPath()
   let last
   for(const s of samples){
    const {t,c}=s,a=t*2*PI
    const radius=25+9*cos(6*a+r*1.8)+5*r
    const lobe=3*a+1.25*r
    const u=brand?radius*cos(a):(28+7*r)*cos(a)+6*sin(2*a+.8*r)+4*cos(lobe)
    const v=brand?radius*sin(a):(19+8*r)*sin(a)-9*cos(a)+8*sin(2*a+1.1*r)+4*cos(lobe+.8)
    let x=mix(c[0],44+u,form)
    let y=mix(c[1]+r*10*sin(t*7)+spread*12*sin(6*t+r),50+v,form)
    x=mix(x,2+96*t,rail)
    y=mix(y,50+r*3,rail)+turn*5*sin(a)
    const lift=last&&signing>.45&&Math.hypot(s.x-last.x,s.y-last.y)>8
    ctx[lift?'moveTo':'lineTo'](mix(x,s.x,signing)*9,mix(y,s.y+r*2,signing)*8.5)
    last=s
   }
   ctx.strokeStyle='hsl(223 94% '+mix(42+38*pow(cos(j*.065),6),99,signing)+'%)'
   ctx.lineWidth=3.4-1.6*spread
   ctx.stroke()
  }
 }
 window.sceneFallback=draw
 draw()
}
if(!gl)return fallback();
const prog=gl.createProgram();
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
}
shader(gl.VERTEX_SHADER,`
attribute vec4 coord;
attribute vec3 prev,next;
attribute vec3 ink;
uniform float clock,split,grow,thread,form,brand,rail,signing,turn;
varying float bridge;
varying vec3 flowLight;
uniform vec4 pointer;
uniform vec3 wave;
uniform vec2 tilt;
varying vec4 info;
varying vec3 normal;
vec3 bend(vec3 c,float t){
 float w=exp(-pow(abs(t-wave.x)*9.,2.));
 float ripple=max(0.,clock-wave.y);
 float dist=abs(t-wave.x);
 c.y+=sin(6.*t+clock*.72)*2.3+cos(14.*t-clock)*.8;
 c.x+=cos(t*9.+clock*.61)*1.7;
 vec2 dd=c.xy-pointer.xy;
 c.xy+=dd*exp(-dot(dd,dd)*.0035)*.45+w*pointer.zw;
 c.y+=6.*sin(60.*dist-ripple*16.)*exp(-3.*ripple-45.*abs(dist-.25*ripple));
 c.xy+=tilt*sin(t*7.);
 return c;
}
void main(){
 float t=coord.x,a=coord.y;
 vec3 c=bend(vec3(coord.zw,(t-.5)*40.),t);
 vec3 T=normalize(bend(next,t+.002)-bend(prev,t-.002));
 vec3 B=normalize(vec3(-T.y,T.x,0.)),N=cross(T,B);
 float roll=.65+5.8*t+.58*sin(10.*t+.22*clock)+.2*cos(t*6.-clock*.52);
 vec3 U=B*cos(roll)+N*sin(roll),V=N*cos(roll)-B*sin(roll);
 float width=(10.+3.*sin(10.*t-1.))*smoothstep(-.02,.18,t)*smoothstep(t-.12,t+.01,grow);
 normal=normalize(U*cos(a)*.24+V*sin(a));
 float r=thread>.5?a:cos(a);
 vec3 p=c+width*(U*r+V*(thread>.5?0.:.195*sin(a)));
 float j=r*1.55;
 p.y+=split*(.33*(50.-p.y)+smoothstep(0.,.16,t)*(15.*r+8.*sin(t*9.+j+clock*.6)+5.*sin(j*2.+clock*.8+t*5.)));
 p.x+=split*(7.+smoothstep(0.,.16,t)*(r*4.+4.*cos(j+t*7.+clock*.4)));

 float angle=t*6.2831853;
 vec2 polar=vec2(cos(angle),sin(angle));
 // A single folded ink surface. Adjacent lines share a moving contour.
 float drift=clock*.34;
 float lobe=3.*angle+1.25*r+drift;
 float fold=2.*angle+1.1*r+.65*sin(drift);
 vec3 flow=vec3(
   (28.+7.*r)*polar.x+6.*sin(2.*angle+.8*r+.6*sin(drift))+4.*cos(lobe),
   (19.+8.*r)*polar.y-9.*polar.x+8.*sin(fold)+4.*cos(lobe+.8),
   .74*cos(fold+.5)+.26*sin(angle+drift+r)
 );
 float petal=25.+9.*cos(6.*angle+r*1.8+clock*.38)+5.*r;
 vec2 emblem=polar*petal+vec2(2.*r,1.5*sin(angle*2.+clock));

 vec2 symbol=mix(flow.xy,emblem,brand);
 p.xy=mix(p.xy,vec2(44.,50.)+symbol+tilt,form);
 // Gather the threads before the folds open.
 float bundle=sin(form*3.141593);
 vec2 loop=vec2(48.,50.)+vec2(34.,23.)*polar*(1.+r*.21);
 loop.y+=8.*sin(2.*angle+clock*.53+r*.4);
 p.xy=mix(p.xy,loop,bundle*bundle*(1.-rail));
 flowLight=vec3(form*(1.-brand)*(1.-rail),flow.z,pow(abs(r),5.));

 // Gather the strands along the seven stops, then release into the model.
 float pulse=sin(3.14159*t);
 vec2 seam=vec2(2.+96.*t,50.+r*2.8+sin(18.*t-clock*2.)*pulse*2.);
 seam.y+=pulse*(1.-rail)*sin(t*8.+r*1.2+clock*.5)*26.;
 p.xy=mix(p.xy,seam,rail);
 // Roll the travelling bundle in depth as each chapter changes.
 float orbit=turn*.58;
 vec3 relative=p-vec3(50.,50.,0.);
 relative.z=mix(relative.z,flow.z*22.,form);
 relative.xz=mat2(cos(orbit),sin(orbit),-sin(orbit),cos(orbit))*relative.xz;
 relative.y+=turn*5.*sin(t*6.2831853+clock*.48);
 p.xy=relative.xy+vec2(50.);
 // Unroll first so the separate pen strokes never stretch across the loop.
 vec2 flourish=vec2(3.+94.*t,50.+pulse*(sin(t*7.+.7)*18.+r*6.));
 p.xy=mix(p.xy,flourish,smoothstep(0.,.59,signing));
 float write=smoothstep(.53,1.,signing);
 p.xy=mix(p.xy,ink.xy,write);
 bridge=ink.z*smoothstep(.52,.62,signing);
 info=vec4(t,r,roll,p.z);
 gl_Position=vec4(p.x*.02-1.,1.-p.y*.02,-p.z*.017,1.);
}`);
shader(gl.FRAGMENT_SHADER,`
precision highp float;
uniform float clock,split,dark,thread,signing;
varying float bridge;
varying vec3 flowLight;
varying vec4 info;
varying vec3 normal;
float line(float x,float w){return exp(-abs(x)*w);}
void main(){
 float t=info.x,r=info.y;
 vec3 n=normalize(normal);
 vec3 R=reflect(vec3(0.,0.,-1.),n);
 float q=R.y*.36+R.x*.54+R.z*.25+t*.6;
 float band=.5+.5*sin(6.*q+2.*r+.25*clock);
 float face=abs(n.z);
 float light=pow(band,2.)*.48+.32*pow(.5+.5*cos(r*4.+t*18.),2.)+.16*face;
 vec3 deep=mix(vec3(.016,.038,.46),vec3(.004,.021,.25),dark);
 vec3 col=mix(deep,vec3(.035,.34,1.),light*1.25);
 col=mix(col,vec3(.38,.81,1.),pow(band,5.)*.52+line(abs(r)-.9,24.)*.5);
 float rim=pow(1.-face,3.);
 float flash=line(q-.54,18.)*.9+line(q+.12,72.)*.75+line(abs(r)-.97,110.)*.85+rim*.76;
 col=mix(col,vec3(.9,.99,1.),clamp(flash,0.,1.));
 if(thread>.5)col=mix(vec3(.07,.24,.9),vec3(.56,.83,1.),pow(.5+.5*sin(t*21.+4.*r+clock*.55),2.));
 float alpha=thread>.5?smoothstep(.04,.52,split)*(.20+.27*pow(abs(cos(93.*r)),8.)):1.-smoothstep(.0,.58,split);
 float front=smoothstep(-.22,.75,flowLight.y);
 float gleam=pow(.5+.5*cos(12.566*t-clock*.75),5.);
 vec3 enamel=mix(vec3(.055,.15,.76),vec3(.16,.54,1.),front);
 enamel+=vec3(.55,.42,.14)*gleam*(.23+.77*front);
 enamel=mix(enamel,vec3(.33,.73,1.),flowLight.z*.55);
 col=mix(col,enamel,flowLight.x);
 alpha*=mix(1.,.23+front*1.5+flowLight.z*.55,flowLight.x);
 col=mix(col,vec3(.98,.99,1.),smoothstep(.66,.98,signing));
 alpha*=1.-smoothstep(.35,.78,bridge);
 gl_FragColor=vec4(col,alpha);
}`);
gl.linkProgram(prog);gl.useProgram(prog);
const N=360,S=32,L=220,verts=[],idx=[];
// Sample the same SVG strokes as the logo. Mask the pen lifts between letters.
const logo=document.getElementById('sign'),length=logo.getTotalLength();
const points=Array.from({length:N+1},(_,i)=>logo.getPointAtLength(i*length/N));
const pen=[];
for(let i=0;i<=N;i++){
 const u=points[Math.max(0,i-1)],v=points[Math.min(N,i+1)],pt=points[i];
 const distance=Math.hypot(v.x-u.x,v.y-u.y);
 const norm=2.4/Math.max(.01,distance);
 for(let k=0;k<=S;k++){
  const w=Math.cos(k*2*PI/S)*norm;
  pen.push((pt.x-(v.y-u.y)*w)*.4,(pt.y+(v.x-u.x)*w)*100/82,+(distance>9))
 }
 let t=i/N,[x,y]=center(t),pre=center(Math.max(0,t-.002)),nxt=center(Math.min(1,t+.002));
 for(let j=0;j<=S;j++){
 verts.push(t,j*2*PI/S,x,y,...pre,...nxt);
 let k=i*(S+1)+j;if(i<N&&j<S)idx.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)
 }
}
let lines=[];
for(let j=0;j<L;j++)for(let i=0;i<=160;i++){
 let t=i/160,[x,y]=center(t);
 lines.push(t,j*2/L-1,x,y,...center(Math.max(0,t-.002)),...center(Math.min(1,t+.002)))
}
function buffer(type,arr){let b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,arr,gl.STATIC_DRAW);return b}
const surface=buffer(gl.ARRAY_BUFFER,new Float32Array(verts)),strands=buffer(gl.ARRAY_BUFFER,new Float32Array(lines));
const writing=buffer(gl.ARRAY_BUFFER,new Float32Array(pen));
const ink=gl.getAttribLocation(prog,'ink');
gl.vertexAttribPointer(ink,3,gl.FLOAT,false,0,0);
const skinIndex=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx));
// Batch all 220 strands into one indexed call without joining their ends.
const segments=[];
for(let strand=0;strand<L;strand++)for(let j=0;j<160;j++){
 const k=strand*161+j;
 segments.push(k,k+1)
}
const lineIndex=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(segments));
function bind(b){
 if(b===surface)gl.enableVertexAttribArray(ink);else gl.disableVertexAttribArray(ink);
 gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let [name,size,offset] of [['coord',4,0],['prev',3,16],['next',3,28]]){
let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,40,offset)}}
const loc={};for(let n of ['turn','rail','signing','form','brand','clock','split','dark','grow','thread','pointer','wave','tilt'])loc[n]=gl.getUniformLocation(prog,n);
let drag=false,px=-90,py=-90,ox=0,oy=0,dx=0,dy=0,wx=0,wt=-50,clock=0,tx=0,ty=0;
function move(e){const r=canvas.getBoundingClientRect();px=(e.clientX-r.x)*100/r.width;py=(e.clientY-r.y)*100/r.height}
canvas.onpointermove=move;
canvas.onpointerdown=e=>{
 move(e);ox=px;oy=py;drag=true;canvas.setPointerCapture(e.pointerId);
 let best=Infinity;
 for(let i=0;i<=N;i++){let [x,y]=center(i/N),d=(px-x)**2+(py-y)**2;if(d<best){wx=i/N;best=d}}
 wt=clock;
};
canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=()=>drag=false;
canvas.onpointerleave=()=>{px=py=-90};
if(typeof window.DeviceOrientationEvent?.requestPermission==='function'){const btn=document.createElement('button');btn.textContent='Включить наклон';document.querySelector('#themes').append(btn);btn.onclick=async()=>{try{btn.textContent=(await DeviceOrientationEvent.requestPermission())==='granted'?'Наклон включён':'Нет доступа к наклону'}catch{btn.textContent='Наклон недоступен'}}}window.addEventListener('deviceorientation',e=>{tx=Math.min(4,Math.max(-4,e.gamma*.15));ty=Math.min(4,Math.max(-4,(e.beta-35)*.09))});
let shape=0,rounded=0;let ratio=Math.min(devicePixelRatio,matchMedia("(pointer:coarse)").matches?1.6:2),frames=0,prevTime=0;
function resize(){prevTime=0;canvas.width=canvas.clientWidth*ratio;canvas.height=canvas.clientHeight*ratio;gl.viewport(0,0,canvas.width,canvas.height)}
resize();new ResizeObserver(resize).observe(canvas);
gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
function frame(now){
 requestAnimationFrame(frame);
 let isStatic=reduced.matches,split=Math.min(1,scrollY/document.querySelector('#about').offsetTop);
 if(window.scene?.hidden||document.hidden||document.getElementById('request')?.open)return;
 const {form=0,brand=0,home=0,rail=0,signing=0,turn=0}=window.scene||{};
 split=(window.scene?.split??split)*(1-home);
 gl.uniform1f(loc.rail,rail);gl.uniform1f(loc.signing,signing);
 gl.uniform1f(loc.turn,turn);
 const pose=form+rail*4+signing*12+turn*18;
 const old=rounded;
 rounded=isStatic?brand:rounded+(brand-rounded)*.08;
 gl.uniform1f(loc.form,form);gl.uniform1f(loc.brand,rounded);
 let target=+(root.dataset.theme==='dark');
 if(isStatic&&shape===pose&&old===rounded&&prevTime&&st===split&&target===dark&&canvas.width===Math.floor(canvas.clientWidth*ratio))return;
 if(now-prevTime<16&&!isStatic)return;
 if(++frames===45&&(now-begin)>2000&&ratio>.8){ratio=.8;resize()}
 shape=pose;prevTime=now;st=split;clock=isStatic?0:(now-begin)*.001;
 dark=isStatic?target:dark+(target-dark)*.09;
 dx+=((drag?Math.max(-22,Math.min(22,px-ox)):0)-dx)*.16;
 dy+=((drag?Math.max(-22,Math.min(22,py-oy)):0)-dy)*.16;
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(loc.clock,clock);gl.uniform1f(loc.grow,intro?Math.max(0,(clock-1.4)*1.14):1.1);
 gl.uniform1f(loc.split,split);gl.uniform1f(loc.dark,dark);
 gl.uniform4f(loc.pointer,isStatic?-90:px,py,isStatic?0:dx,isStatic?0:dy);
 gl.uniform3f(loc.wave,wx,isStatic?-90:wt,0);gl.uniform2f(loc.tilt,isStatic?0:tx,isStatic?0:ty);
 if(split<.58){gl.enable(gl.DEPTH_TEST);bind(surface);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,skinIndex);gl.uniform1f(loc.thread,0);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
 if(split>.04){gl.disable(gl.DEPTH_TEST);bind(strands);gl.uniform1f(loc.thread,1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lineIndex);gl.drawElements(gl.LINES,segments.length,gl.UNSIGNED_SHORT,0)}
}
requestAnimationFrame(frame)
})();




