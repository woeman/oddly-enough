// Animate the print itself. The canvas has a CSS poster underneath while a texture loads.
const plates = ['dusk', 'ripple', 'swirl', 'wave', 'fire', 'spiral', 'magma', 'aurora', 'foil'];
const vertex = `
attribute vec2 position;
varying vec2 screen;
void main() {
  screen = vec2(position.x, -position.y) * 0.5 + 0.5;
  gl_Position = vec4(position, 0., 1.);
}`;
const fragment = `
precision highp float;
varying vec2 screen;
uniform sampler2D plate;
uniform vec2 viewport, picture;
uniform float time;
uniform int mode;

vec2 turn(vec2 p, float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c) * p;
}
vec2 curl(vec2 p, vec2 pivot, float radius, float angle) {
  vec2 d = p - pivot;
  return turn(d, angle * exp(-dot(d,d)/(radius*radius))) - d;
}
void main() {
  vec2 size = viewport / picture;
  vec2 scale = size / max(size.x, size.y);
  vec2 uv = (screen - .5) * scale * .95 + .5;
  vec2 q = uv;
  float light = 0.;
  if (mode == 0) {
    // A very slow shift through the warm and violet inks of the sky.
    float sky = 1. - smoothstep(.25, .77, uv.y);
    q.x += sky * .006 * sin(time*.08 + uv.y*12.);
    light = sky*(sin(time*.12+uv.x*3.)*.028);
  } else if (mode == 1) {
    // Shallow and deep water refract at different rates. Keep the rock shelf steady.
    vec3 stone = texture2D(plate, uv).rgb;
    float water = smoothstep(-.04,.19,stone.g - stone.r*.88);
    float a = uv.x*38. + uv.y*57. + time*1.15 + 2.7*sin(uv.x*17.-time*.43);
    float b = uv.x*55. - uv.y*34. - time*.88 + 1.8*cos(uv.y*23.+time*.32);
    vec2 ripple = vec2(sin(a) + .53*cos(b), cos(a*.83) + .62*sin(b));
    q += water * ripple * vec2(.0036,.0048);
    float crest = pow(max(0., .5*cos(a)+.5*sin(b)), 6.);
    light = water*(crest*.13 - .018);
  } else if (mode == 2) {
    // Local vortices pull the combed veins around one another like liquid lacquer.
    q += curl(uv,vec2(.21,.57),.36,.28*sin(time*.19));
    q += curl(uv,vec2(.78,.38),.34,-.32*sin(time*.16+.7));
    q += .014*vec2(sin(q.y*13.+time*.23),cos(q.x*10.-time*.21));
  } else if (mode == 3) {
    q.y += .024*sin(uv.x*8.-time*.48)+.011*sin(uv.x*18.+uv.y*3.+time*.31);
    q.x += .010*sin(uv.y*13.+time*.34);
  } else if (mode == 4) {
    // The cut lines bend together at their tips. The firebed stays anchored.
    float rise = .26 + .74*(1.-uv.y);
    float plume = sin(uv.y*13.+time*1.22+sin(uv.x*22.-time*.35));
    q.x += rise*(.018*plume + .006*sin(uv.y*29.+time*1.65+uv.x*24.));
    q.y += rise*.012*sin(uv.x*27.-time*.95+uv.y*7.);
    light = .028*cos(uv.y*15.+time*1.1+2.*sin(uv.x*18.));
  } else if (mode == 5) {
    // Rotate in physical screen space so the spiral stays circular at any aspect ratio.
    q = .5 + turn((screen-.5)*viewport/length(viewport),time*.085)*.97;
  } else if (mode == 6) {
    // A downward current even at its slowest point. Neighbouring lanes slide past each other.
    float slip = .018*(sin(uv.x*9.+time*.17)-sin(uv.x*9.))
               + .006*(sin(uv.x*24.-time*.23)-sin(uv.x*24.));
    q.y = fract(uv.y - time*.012 + slip);
  } else if (mode == 7) {
    vec3 sky = texture2D(plate,uv).rgb;
    float curtain = (1.-smoothstep(.57,.81,uv.y))*smoothstep(.07,.38,sky.g);
    q.x += curtain*(.016*sin(uv.x*8.+time*.23)+.007*cos(uv.y*11.-time*.32));
    q.y += curtain*.012*sin(uv.x*17.+time*.30);
    light = curtain*.045*sin(uv.x*11.-time*.25);
  }
  vec3 ink = texture2D(plate, clamp(q,.001,.999)).rgb;
  if (mode == 0) ink += vec3(light,light*.22,-light*.73);
  if (mode == 1) ink += vec3(.70,.91,.75)*light;
  if (mode == 3) {
    float travel = .5+.5*sin(uv.x*11.-uv.y*8.-time*.74);
    ink.r = mix(ink.r,texture2D(plate,q+vec2(.0018*travel,0.)).r,.45);
    ink *= 1.+.16*pow(travel,4.);
  }
  if (mode == 4) ink += light * vec3(ink.r,ink.g*.71,0.);
  if (mode == 7) ink += light*vec3(.43,.82,.68);
  if (mode == 8) {
    // The engraving stays still. Only the reflection travels across its raised metal.
    float angle = uv.x+.50*uv.y+.055*sin(uv.y*11.+uv.x*7.);
    float offset = angle-(.76+.78*sin(time*.14-.63));
    float sheen = exp(-offset*offset*30.);
    float relief = smoothstep(.05,.63,dot(ink,vec3(.27,.61,.12)));
    vec3 patina = mix(vec3(.27,.63,.66),vec3(.94,.67,.34),smoothstep(-.19,.19,offset));
    ink += sheen*relief*.32*patina;
  }
  gl_FragColor = vec4(ink,1.);
}`;

function webglPainter(canvas, gl) {
  function shader(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader,source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  const program = gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const points = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,points);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1, 3,-1, -1,3]),gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program,'position');
  gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  for (const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
  const uniform = Object.fromEntries(['viewport','picture','time','mode'].map(key=>[key,gl.getUniformLocation(program,key)]));
  return {
    load(image) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
      gl.uniform2f(uniform.picture,image.width,image.height);
    },
    draw(index, t) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(uniform.viewport,canvas.width,canvas.height);
      gl.uniform1f(uniform.time,t); gl.uniform1i(uniform.mode,index);
      gl.drawArrays(gl.TRIANGLES,0,3);
    },
    clear() { gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); }
  };
}

// Canvas 2D also moves the original prints on devices without a GPU context.
function flatPainter(canvas) {
  const c = canvas.getContext('2d');
  if (!c) return null;
  let image;
  return {
    load(next) { image = next; },
    clear() { c.clearRect(0,0,canvas.width,canvas.height); },
    draw(index, t) {
      const w = canvas.width, h = canvas.height;
      const iw = image.width, ih = image.height;
      if (plates[index] === 'spiral') {
        const side = Math.hypot(w,h)/.97;
        c.save(); c.translate(w/2,h/2); c.rotate(-t*.085);
        c.drawImage(image,-side/2,-side/2,side,side); c.restore();
        return;
      }
      const fit = Math.max(w/iw,h/ih)/.94;
      const viewW = w/fit, viewH = h/fit;
      const x0 = (iw-viewW)/2, y0 = (ih-viewH)/2;
      if (plates[index] === 'magma') {
        const period = ih*fit;
        for (let x=0; x<w; x+=5) {
          const sx=x0+x/fit, u=sx/iw;
          const slip=.018*(Math.sin(u*9+t*.17)-Math.sin(u*9))+.006*(Math.sin(u*24-t*.23)-Math.sin(u*24));
          const shift=((t*.012-slip)*period-y0*fit)%period;
          const top=shift>0 ? shift-period : shift;
          const strip=Math.min(5,w-x);
          c.drawImage(image,sx,0,strip/fit,ih,x,top,strip,period);
          c.drawImage(image,sx,0,strip/fit,ih,x,top+period,strip,period);
        }
        return;
      }
      if (plates[index] === 'foil') {
        c.drawImage(image,x0,y0,viewW,viewH,0,0,w,h);
        const sweep=(.5+.79*Math.sin(t*.14-.63))*w;
        const glint=c.createLinearGradient(sweep-w*.24,h*.38,sweep+w*.24,h*.62);
        glint.addColorStop(0,'transparent'); glint.addColorStop(.42,'rgba(135,200,205,.25)');
        glint.addColorStop(.57,'rgba(244,201,135,.38)'); glint.addColorStop(1,'transparent');
        c.save(); c.globalCompositeOperation='soft-light'; c.fillStyle=glint; c.fillRect(0,0,w,h); c.restore();
        return;
      }
      if (plates[index] === 'aurora') {
        for (let y=0; y<h; y+=4) {
          const sky=Math.max(0,Math.min(1,(.77-(y0+y/fit)/ih)*5));
          const dx=sky*viewW*(.011*Math.sin(y/h*7+t*.23)+.006*Math.sin(y/h*14-t*.27));
          const length=Math.min(4,h-y);
          c.drawImage(image,x0+dx,y0+y/fit,viewW,length/fit,0,y,w,length);
        }
        return;
      }
      const speed = [.10,.9,.31,.48,1.1][index], amp = [.004,.005,.015,.017,.019][index];
      for (let y=0; y<h; y+=4) {
        const p = y/h, phase = p*(index===1?43:12) + t*speed;
        const dx = (Math.sin(phase)+.36*Math.sin(phase*1.66+p*5))*amp*viewW*(index===4?1-p:.85);
        const dy = Math.cos(phase*.76)*amp*viewH*.34;
        const strip = Math.min(4,h-y);
        c.drawImage(image,x0+dx,y0+y/fit+dy,viewW,strip/fit,0,y,w,strip);
      }
    }
  };
}

// Feather the ends of a single overhead photograph into a continuous band.
// Both renderers use this same join as the current crosses the viewport.
function makeLavaLoop(image) {
  const join = Math.max(2,Math.round(image.height*.14));
  const tile = document.createElement('canvas');
  tile.width=image.width; tile.height=image.height-join;
  const c=tile.getContext('2d');
  if (!c) return image;
  c.drawImage(image,0,0);
  for (let y=0; y<join; y++) {
    const s=y/(join-1);
    c.globalAlpha=1-s*s*(3-2*s);
    c.drawImage(image,0,tile.height+y,tile.width,1,0,y,tile.width,1);
  }
  return tile;
}

export function createBackdrop(canvas) {
  let painter, gl;
  try { gl = canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'}); } catch { /* Try Canvas 2D. */ }
  function setup() {
    try { painter = gl ? webglPainter(canvas,gl) : flatPainter(canvas); } catch { painter = null; }
  }
  setup();
  let theme, index=-1, image, wanted=false, frame=0, last=0, elapsed=0, ticket=0, asset='';
  const narrow = matchMedia('(max-width: 720px)');
  function paint() { if (image && painter) painter.draw(index,elapsed); }
  function size() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.min(devicePixelRatio || 1,(gl ? 1600 : 850)/Math.max(rect.width,rect.height));
    const w = Math.max(1,Math.round(rect.width*scale)), h = Math.max(1,Math.round(rect.height*scale));
    if (w !== canvas.width || h !== canvas.height) { canvas.width=w; canvas.height=h; paint(); }
  }
  function tick(now) {
    if (last === 0 || now-last >= 1000/(gl?25:18)) {
      if (last) elapsed += Math.min(.16,(now-last)/1000);
      last=now; paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame); last=0;
    if (wanted && image && painter) frame=requestAnimationFrame(tick);
  }
  function select(next,play) {
    const changed = theme!==next;
    theme=next; index=plates.indexOf(theme); wanted=play;
    const path = index<0 ? '' : 'art/theme-backdrops/'+theme+(narrow.matches?'-mobile':'')+'.webp';
    if (changed) elapsed=0;
    if (path!==asset) {
      asset=path; image=null; const request=++ticket;
      painter?.clear();
      if (path && painter) {
        const pending = new Image();
        pending.onload = () => {
          if (request!==ticket || !painter) return;
          image=theme==='magma' ? makeLavaLoop(pending) : pending;
          painter.load(image); size(); paint(); schedule();
        };
        pending.src=path;
      }
    }
    size(); schedule();
  }
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault(); painter=null; cancelAnimationFrame(frame);
  });
  canvas.addEventListener('webglcontextrestored',()=>{ setup(); asset=''; select(theme,wanted); });
  window.addEventListener('resize',size);
  narrow.addEventListener('change',()=>select(theme,wanted));
  return {set:select};
}
