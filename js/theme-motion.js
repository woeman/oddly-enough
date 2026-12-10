// Low-resolution, continuously scaled ink fields. A paused theme retains its last frame.
const TAU = Math.PI * 2;
const waveInks = ['#16253e','#244e68','#347c91','#4fa498','#c8a773','#bb695e','#98648b','#615d99'];
const swirlInks = ['#60284e','#bb5964','#d99677','#e7bd84','#92556b','#57335d','#965673','#be6e77'];

function afterglow(c,w,h,t) {
  const phase=t/31, hue=307+39*Math.sin(phase);
  const sky=c.createLinearGradient(0,0,w*.45,h);
  sky.addColorStop(0,'hsl('+hue+' 25% 22%)');
  sky.addColorStop(.48,'hsl('+(hue+27)+' 38% 41%)');
  sky.addColorStop(1,'hsl('+(hue+62)+' 51% 62%)');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  const x=w*(.68+.18*Math.sin(phase*.64)), y=h*(.55+.16*Math.cos(phase*.7));
  const glow=c.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.66);
  glow.addColorStop(0,'rgba(255,197,142,.53)'); glow.addColorStop(1,'rgba(255,197,142,0)');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
}
function tidepool(c,w,h,t) {
  const wash=c.createLinearGradient(0,0,w,h);
  wash.addColorStop(0,'#092e3f');wash.addColorStop(.53,'#17565b');wash.addColorStop(1,'#478782');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(const [cx,cy,offset] of [[.12,.33,0],[.86,.70,12]]) {
    c.save();c.translate(cx*w,cy*h);c.rotate(-.16);c.scale(1,.54);
    const reach=Math.hypot(w,h)*2.15, step=Math.max(24,w*.038);
    for(let i=0;i<reach/step;i++) {
      const radius=(i*step+(t*4+offset)%step);
      const fade=Math.min(1,radius/step);
      c.beginPath();c.ellipse(0,0,radius,radius*.94,0,0,TAU);
      c.lineWidth=2.0;c.strokeStyle='rgba(175,219,191,'+(.24*fade)+')';c.stroke();
      c.beginPath();c.ellipse(0,0,radius+4,radius*.94+4,0,0,TAU);
      c.lineWidth=1;c.strokeStyle='rgba(6,34,56,'+(.30*fade)+')';c.stroke();
    }
    c.restore();
  }
}
function marbling(c,w,h,t) {
  c.fillStyle='#38283e';c.fillRect(0,0,w,h);
  const radius=Math.hypot(w,h)*1.26, cx=w*(.40+.12*Math.sin(t/40)), cy=h*(.51+.12*Math.cos(t/38));
  const bands=24, points=60;
  function point(angle,j) {
    const f=j/points;
    const a=angle+t/44+f*5.8+.23*Math.sin(f*9+angle*2+t/15);
    c.lineTo(cx+radius*f*Math.cos(a),cy+radius*f*Math.sin(a)*.93);
  }
  for(let i=0;i<bands;i++){
    const angle=i*TAU/bands;
    c.fillStyle=swirlInks[i%swirlInks.length];c.beginPath();c.moveTo(cx,cy);
    for(let j=1;j<=points;j++)point(angle,j);
    for(let j=points;j>=0;j--)point(angle+TAU/bands+.002,j);
    c.closePath();c.fill();
  }
}
function chromascope(c,w,h,t) {
  c.fillStyle='#18253c';c.fillRect(0,0,w,h);
  const depth=Math.max(29,h*.062);
  for(let i=-6;i<Math.ceil(h/depth)+8;i++){
    const y=i*depth;
    c.beginPath();
    for(let x=-12;x<=w+12;x+=8){
      const f=x/w, yy=y+h*.14*Math.sin(f*6.5+t/13+i*.14)+h*.055*Math.sin(f*12-t/18+i*.24);
      if(x===-12)c.moveTo(x,yy);else c.lineTo(x,yy);
    }
    c.strokeStyle=waveInks[((i%8)+8)%8];c.lineWidth=depth*.96;c.stroke();
  }
}
function matchbox(c,w,h,t){
  const glow=c.createLinearGradient(0,0,0,h);
  glow.addColorStop(0,'#201925');glow.addColorStop(.52,'#49232a');glow.addColorStop(1,'#ac5034');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  const inks=['#702e30','#a33d2e','#d65e32','#e98e47','#efaf61'];
  for(let layer=0;layer<inks.length;layer++){
    const gap=w/(8+layer*2);
    const height=h*(.8-layer*.126);
    c.fillStyle=inks[layer];
    for(let i=-1;i<=w/gap+1;i++){
      const base=i*gap+Math.cos(layer*2.4)*gap*.26, a=t*.29+i*1.87+layer*.58;
      const tip=base+gap*(.54+.44*Math.sin(a));
      const top=h-height*(.72+.24*Math.sin(a*.81+i));
      const rise=h-top;
      c.beginPath();c.moveTo(base-gap*.42,h+3);
      c.bezierCurveTo(base-gap*.58,h-rise*.4,tip+gap*.44,top+rise*.41,tip,top);
      c.bezierCurveTo(tip+gap*.9,top+rise*.29,base+gap*.32,h-rise*.26,base+gap*1.05,h+3);
      c.closePath();c.fill();
    }
  }
}
const draw = {dusk:afterglow,ripple:tidepool,swirl:marbling,wave:chromascope,fire:matchbox};
export function createBackdrop(canvas) {
  const context=canvas.getContext('2d',{alpha:false});
  let theme, active=false, frame=0, previous=0, time=0;
  function paint(){if(context && draw[theme])draw[theme](context,canvas.width,canvas.height,time);}
  function resize(){
    if(!draw[theme])return;
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    const scale=Math.min(1,960/Math.max(box.width,box.height));
    canvas.width=Math.max(1,Math.round(box.width*scale));
    canvas.height=Math.max(1,Math.round(box.height*scale));paint();
  }
  function tick(now){
    if(!active)return;
    if(!previous||now-previous>=60){time+=previous?Math.min(.15,(now-previous)/1000):0;previous=now;paint();}
    frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);
  return {set(next,play){
    const changed=theme!==next;
    if(changed){theme=next;time=0;resize();}
    const start=Boolean(context && draw[theme] && play);
    if(active===start)return;
    active=start;previous=0;cancelAnimationFrame(frame);
    if(active)frame=requestAnimationFrame(tick);
  }};
}
