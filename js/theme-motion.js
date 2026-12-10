// Animate the print itself. The canvas has a CSS poster underneath while a texture loads.
const plates = ['dusk', 'ripple', 'swirl', 'wave', 'fire', 'spiral', 'magma', 'aurora', 'foil', 'tram', 'organ', 'moth', 'lunar'];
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
// All anchors are in the original illustration's coordinates, independent of the screen crop.
float pool(vec2 uv, vec2 center, vec2 radius) {
  vec2 d = (uv-center)/radius;
  return exp(-dot(d,d));
}
float grain(vec2 cell) { return fract(sin(dot(cell, vec2(12.99,78.23)))*4375.54); }
float drift(vec2 uv, vec2 density, vec2 speed) {
  vec2 p = uv*density-time*speed;
  vec2 cell = floor(p);
  vec2 center = .2+.6*vec2(grain(cell),grain(cell+5.1));
  vec2 d = (fract(p)-center)*vec2(.78,1.6);
  return (1.-smoothstep(.012,.043,length(d)))*smoothstep(.48,.94,grain(cell+9.2));
}
void main() {
  vec2 size = viewport / picture;
  vec2 scale = size / max(size.x, size.y);
  vec2 uv = (screen - .5) * scale * .95 + .5;
  if (mode >= 9) {
    float focus = mode == 9 ? .47 : mode == 10 ? .81 : mode == 11 ? .57 : .55;
    uv.x += (focus-.5)*(1.-scale.x);
  }
  bool portrait = picture.y > picture.x;
  vec2 q = uv;
  vec3 glow = vec3(0.);
  vec2 grooveTravel = vec2(0.);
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
  } else if (mode == 9) {
    // The seadragon lifts its antler above a steady tram. Plankton crosses the lamp cone.
    float antler = pool(uv,vec2(.51,.23),vec2(.48,.18));
    q.y += .008*antler*sin(time*.59);
    q.x += .004*antler*sin(time*.38+uv.y*6.);
    float ahead = uv.x-.501;
    float beamAxis = (uv.y-.657)/(.014+.17*max(0.,ahead));
    float beam = smoothstep(-.008,.014,ahead)*exp(-beamAxis*beamAxis-4.8*max(ahead,0.));
    float motes = drift(uv,vec2(34.,27.),vec2(-.36,-.08));
    glow = vec3(.93,.66,.30)*(beam*(.018+.016*sin(time*.81)+.70*motes));
    glow += vec3(.25,.46,.40)*.18*drift(uv,vec2(16.,12.),vec2(-.13,.08));
  } else if (mode == 10) {
    // Brass stays rigid. Only the plume above each pipe and the reflected sky bend.
    float mouths = .77-.64*uv.x;
    float sky = 1.-smoothstep(mouths-.11,mouths-.02,uv.y);
    q.x += sky*.013*sin(uv.y*15.+time*.46+uv.x*5.);
    q.y += sky*.006*sin(uv.x*14.-time*.38);
    float lake = smoothstep(.77,.86,uv.y);
    q.x += lake*(.005*sin(uv.y*89.-time*.93)+.003*sin(uv.y*61.+time*.65));
    float rain = pool(uv,vec2(.672,.287),vec2(.042,.112));
    vec2 drops = vec2(uv.x*420.+uv.y*6.,uv.y*19.-time*1.12);
    float streak = pow(max(0.,cos(drops.x*6.283)),9.)*pow(max(0.,cos(drops.y*6.283+floor(drops.x)*2.3)),3.);
    glow = vec3(.75,.67,.61)*.30*rain*streak;
  } else if (mode == 11) {
    vec2 hinge = portrait ? vec2(.37,.51) : vec2(.59,.36);
    vec2 reach = portrait ? vec2(.66,.29) : vec2(.54,.29);
    float wings = pool(uv,hinge,reach);
    float distanceToBody = clamp(abs(uv.x-hinge.x)*2.8,0.,1.);
    q.y += wings*distanceToBody*.020*sin(time*1.26+.32*sin(time*.71));
    q.x += (uv.x-hinge.x)*wings*.018*cos(time*1.26);
  } else if (mode == 12) {
    vec2 tip = portrait ? vec2(.508,.529) : vec2(.604,.556);
    vec2 lamp = portrait ? vec2(.423,.55) : vec2(.415,.493);
    float bed = smoothstep(tip.y+.012,tip.y+.19,uv.y);
    // Following the grooves' tangent keeps the inspection car and cartridge anchored.
    grooveTravel = bed*vec2(.048,.011*sin(uv.x*3.2-.9));
    q -= grooveTravel*fract(time*.16);
    float dust = drift(uv,vec2(33.,28.),vec2(-.33,-.18));
    glow = vec3(.83,.40,.32)*pool(uv,tip,vec2(.055,.032))*(.045+.035*sin(time*1.75)+dust*.68);
    glow += vec3(.90,.55,.21)*pool(uv,lamp,vec2(.020,.031))*(.055+.038*cos(time*1.4));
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
  if (mode == 12) {
    // Crossfade two offset samples so the vinyl travels continuously through the contact point.
    float phase = fract(time*.16);
    vec2 other = uv-grooveTravel*fract(phase+.5);
    ink = mix(ink,texture2D(plate,clamp(other,.001,.999)).rgb,abs(phase*2.-1.));
  }
  if (mode == 11) {
    // Carry a CRT sweep into the green scales already painted on the wing.
    float phosphor = smoothstep(-.025,.06,ink.g-ink.r)*smoothstep(.13,.46,ink.g);
    float pass = .5+.5*cos(6.283*(uv.y*1.43-time*.24));
    float raster = .5+.5*cos(uv.y*picture.y*2.2-time*2.);
    glow += vec3(.38,.80,.48)*phosphor*(.20*pow(pass,9.)+.035*raster);
  }
  gl_FragColor = vec4(ink+glow,1.);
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

// Draw the same landmarks in image space when only Canvas 2D is available.
function drawIllustration(c, image, scene, t, w, h) {
  const iw = image.width, ih = image.height, portrait = iw < ih;
  const fit = Math.max(w/iw,h/ih)/.95;
  const width = w/fit, height = h/fit;
  const focus = {tram:.47, organ:.81, moth:.57, lunar:.55}[scene];
  const x0 = (iw-width)*focus, y0 = (ih-height)*.5;
  for (let y=0; y<h; y+=4) {
    const v = (y0+y/fit)/ih;
    let dx=0, dy=0;
    if (scene === 'tram') {
      dy = .005*Math.exp(-Math.pow((v-.23)/.19,2))*Math.sin(t*.59);
    } else if (scene === 'organ') {
      const sky = Math.max(0,1-v/.35);
      dx=.012*sky*Math.sin(v*15+t*.46);
      if (v>.8) dx+=.004*Math.sin(v*89-t*.93);
    } else if (scene === 'moth') {
      const wing = Math.exp(-Math.pow((v-(portrait ? .51 : .36))/.18,2));
      dx=.005*wing*Math.sin(t*1.26+v*4);
    } else {
      const bed = Math.min(1,Math.max(0,(v-.56)*5));
      dx=.011*bed*Math.sin(t*.43+v*4);
      dy=.003*bed*Math.sin(v*14-t*.68);
    }
    const strip = Math.min(4,h-y);
    c.drawImage(image,x0+iw*dx,y0+y/fit+ih*dy,width,strip/fit,0,y,w,strip);
  }
  c.save();
  c.setTransform(iw*fit,0,0,ih*fit,-x0*fit,-y0*fit);
  c.globalCompositeOperation='screen';
  if (scene === 'tram') {
    for (let i=0; i<52; i++) {
      const phase=(i*.618+t*(.035+(i%5)*.007))%1;
      const x=.50+.34*(1-phase);
      const y=.657+Math.sin(i*17.3+phase*2.8)*(.012+.115*(x-.50));
      c.globalAlpha=.65*Math.sin(Math.PI*phase);
      c.fillStyle=i%3?'#d6a669':'#f0d7a3';
      c.beginPath(); c.ellipse(x,y,.0008+(i%3)*.0004,.0015,0,0,2*Math.PI); c.fill();
    }
  } else if (scene === 'organ') {
    c.strokeStyle='#e3cfbf'; c.lineWidth=.0008;
    for (let i=0; i<48; i++) {
      const phase=(i*.423+t*(.68+i%3*.15))%1;
      const x=.640+.073*((i*.618)%1);
      const y=.203+phase*.155;
      c.globalAlpha=.36*Math.sin(phase*Math.PI);
      c.beginPath(); c.moveTo(x,y); c.lineTo(x-.0005,y+.012); c.stroke();
    }
  } else if (scene === 'moth') {
    c.beginPath();
    const contour=portrait ? [[0,.45],[.35,.46],[.92,.28],[.98,.48],[.35,.53],[0,.53]] :
      [[.55,.34],[.91,.24],[1,.32],[1,1],[.55,1],[.65,.72],[.77,.57]];
    contour.forEach(([x,y],i)=>{ if(i===0) c.moveTo(x,y); else c.lineTo(x,y); });
    c.closePath(); c.clip();
    const y=(t*.14)%1.24-.12;
    const scan=c.createLinearGradient(0,y-.043,0,y+.043);
    scan.addColorStop(0,'transparent'); scan.addColorStop(.5,'rgba(127,190,141,.32)'); scan.addColorStop(1,'transparent');
    c.fillStyle=scan; c.fillRect(0,y-.043,1,.086);
  } else {
    const x=portrait ? .508 : .604, y=portrait ? .529 : .556;
    const glint=c.createRadialGradient(x,y,0,x,y,.043);
    glint.addColorStop(0,'#ed9680'); glint.addColorStop(1,'transparent');
    c.globalAlpha=.28+.15*Math.sin(t*1.75);
    c.fillStyle=glint; c.fillRect(x-.05,y-.05,.1,.1);
  }
  c.restore();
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
      if (index >= plates.indexOf('tram')) {
        drawIllustration(c,image,plates[index],t,w,h);
        return;
      }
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
        // Plates belong to the app, including when a nested edition opens them.
        pending.src = new URL('../' + path, import.meta.url).href;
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
