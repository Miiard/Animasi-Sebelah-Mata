(()=>{
/* Lirik & jadwalnya ada di file lyrics.js (satu-satunya yang perlu kamu edit). */
const OFFSET=(window.EYE_LYRICS_OFFSET!=null?window.EYE_LYRICS_OFFSET:30);   // lagu dipotong mulai detik ke-30
const mmss=s=>{const p=String(s).split(':');return parseFloat(p[0])*60+parseFloat(p[1]||0)};
const RAW=window.EYE_LYRICS||[];
let SLOTS=RAW.map((x,i)=>{
  const a=mmss(x.at)-OFFSET,nx=RAW[i+1];
  const b=x.until?mmss(x.until)-OFFSET:(nx?mmss(nx.at)-OFFSET-.4:22.0);
  return{a,b,text:(x.text||'').trim(),stagger:x.stagger}});
if(new URLSearchParams(location.search).has('demo'))SLOTS.forEach((s,i)=>{if(!s.text)s.text='contoh lirik baris '+(i+1)+' di sini'});
SLOTS=SLOTS.filter(s=>s.text);

const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d'),audio=$('song');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const sm=x=>{x=clamp(x);return x*x*(3-2*x)};
const lerp=(a,b,t)=>a+(b-a)*t;
const fract=x=>x-Math.floor(x);
const hash=(a,b)=>fract(Math.sin(a*127.1+b*311.7)*43758.5453);
const keys=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const[a,va]=k[i-1],[b,vb]=k[i];return lerp(va,vb,sm((t-a)/(b-a)))}return k[k.length-1][1]};
const MONO='ui-monospace,SFMono-Regular,Menlo,Consolas,"DejaVu Sans Mono",monospace';

let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);clockBuilt=false}
addEventListener('resize',resize);

/* ───────── waktu & audio ───────── */
const Q=new URLSearchParams(location.search);
const FIX=Q.has('t')?parseFloat(Q.get('t')):null;
let started=false,T0=0,ac=null,an=null,fd=null;
const CUES=[1.75,2.75,5.75,7.75,9.75,10.5,13.75,16,16.5,17.75];           // dentuman lagu (hasil analisis)
const fakeBeat=t=>{let m=0;for(const c of CUES)if(t>c)m=Math.max(m,Math.exp(-(t-c)*4.5));return m};
let paused=false,pausedT=0;
function clock(){return FIX!==null?FIX:(paused?pausedT:(started?(performance.now()-T0)/1000:0))}
function togglePause(){
  if(!started||FIX!==null)return;
  if(!paused){pausedT=clock();paused=true;try{audio.pause()}catch(e){}$('pz').textContent='❚❚';}
  else{T0=performance.now()-pausedT*1000;paused=false;$('pz').textContent='▶';if(pausedT<(audio.duration||0)){audio.currentTime=pausedT;audio.play().catch(()=>{})}}
  $('pz').classList.add('on');if(!paused)setTimeout(()=>$('pz').classList.remove('on'),500);
}
cv.addEventListener('pointerdown',togglePause);
function setupAudio(){
  try{
    ac=new(window.AudioContext||window.webkitAudioContext)();
    if(location.protocol==='file:')return;   // dibuka langsung dari folder: analyser dimatikan agar suara tidak dibisukan browser
    const src=ac.createMediaElementSource(audio);
    an=ac.createAnalyser();an.fftSize=512;an.smoothingTimeConstant=.55;
    src.connect(an);an.connect(ac.destination);fd=new Uint8Array(an.frequencyBinCount);
  }catch(e){an=null}
}
let bassS=0;
function bassLevel(t){
  let b=fakeBeat(t);
  if(an&&!audio.paused&&!audio.ended){an.getByteFrequencyData(fd);let s=0;for(let i=1;i<7;i++)s+=fd[i];b=clamp(s/(6*255)*1.5)}
  bassS=Math.max(b,bassS*.9);return bassS;
}
function tick(vol){ // klik jam
  if(!ac)return;
  try{const n=Math.floor(ac.sampleRate*.03),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(n*.12));
    const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2400;
    g.gain.value=vol;s.buffer=buf;s.connect(f);f.connect(g);g.connect(ac.destination);s.start()}catch(e){}
}

/* ───────── rencana waktu ───────── */
let tClock0=15,tEnd=22.6;const KCLOCK=1.45;
function plan(){tClock0=15;tEnd=22.6}

/* ───────── ADEGAN A: kode di layar ───────── */
const CODE=`import numpy as np
import tkinter as tk
from PIL import Image, ImageTk

W, H = 120, 72
RAMP = " .:-=+*#%@QUJYX"

def smooth(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1)
    return x * x * (3 - 2 * x)

def iris(u, v, t):
    r = np.sqrt(u * u + v * v)
    a = np.arctan2(v, u)
    fib = np.sin(a * 46 + 3 * np.sin(a * 5))
    col = np.array([0.62, 0.40, 0.29], np.float32)
    pupil = 0.25 + 0.75 * smooth(5, 9, t)
    lid = np.where(upper, du, dl)
    return col * (0.9 + 0.2 * fib), pupil

def render(t):
    for y in range(H):
        for x in range(W):
            u, v = x / W * 2 - 1, y / H * 2 - 1
            c, p = iris(u, v, t)
            ch = RAMP[int(lum(c) * 14)]
    if p > 1.0:
        stars(u, v, t)   # eye -> space

win = tk.Tk(); win.title("Eye -> Space")
`.split('\n');
const TOK=/(#.*$)|("[^"]*")|(\b(?:import|from|def|for|in|if|return|as)\b)|(\b\d+\.?\d*\b)|(\b[A-Za-z_]\w*(?=\())/g;
const codeTok=CODE.map(l=>{const o=[];let i=0,m;TOK.lastIndex=0;
  while((m=TOK.exec(l))){if(m.index>i)o.push([l.slice(i,m.index),'#d4d4d4']);
    o.push([m[0],m[1]?'#6a9955':m[2]?'#ce9178':m[3]?'#c586c0':m[4]?'#b5cea8':'#dcdcaa']);i=m.index+m[0].length}
  if(i<l.length)o.push([l.slice(i),'#d4d4d4']);return o});
function drawCode(t,a){
  ctx.save();ctx.globalAlpha*=a;ctx.font=`12.5px ${MONO}`;ctx.textBaseline='top';ctx.textAlign='left';
  let left=Math.floor(t*75);const lh=17,y0=34-Math.max(0,t-5)*9;
  for(let i=0;i<codeTok.length&&left>0;i++){let x=12;const y=y0+i*lh;
    for(const[tx,col]of codeTok[i]){if(left<=0)break;const s=tx.slice(0,left);left-=tx.length;
      if(y>-lh&&y<H){ctx.fillStyle=col;ctx.fillText(s,x,y)}x+=ctx.measureText(s).width}}
  ctx.restore();
}

/* ───────── ADEGAN A2: mata ASCII ───────── */
const RAMP=" .'`:-~=+*xzvXYUJQO0#%&@";
const EYE_O=[[0,.02],[5.0,.02],[5.75,.5],[6.5,.56],[6.65,.08],[6.85,.6],[7.6,.62],[7.8,1.28],[8.3,1.1],[9.4,1.18],[10.4,1.3]];
const PUPIL=[[0,.3],[7.75,.3],[9.3,1.0],[9.9,2.1],[10.4,6]];
const mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
function drawAscii(t,bass,bw,bh,reveal){
  const cols=Math.round(bw/(W<600?4.5:5.6)),cw=bw/cols,ch=cw*1.8,rows=Math.floor(bh/ch),asp=bh/bw;
  const y0=-bh/2+(bh-rows*ch)/2;
  ctx.font=`bold ${ch.toFixed(1)}px ${MONO}`;ctx.textAlign='center';ctx.textBaseline='middle';
  const o=keys(t,EYE_O),dil=keys(t,PUPIL)+.02*Math.sin(t*3.3)+.03*bass;
  const look=1-sm((t-7.2)/.8);
  const ix=.15*Math.sin(t*.9+.5)*look+.004*Math.sin(t*7),iy=.025*Math.sin(t*1.3)*look;
  const ri=.40,rp=ri*dil,Ew=.92,H0=.50,glitch=t<4.0,sweep=fract(t*.2);
  const AMB=[255,200,100],MID=[235,150,60],DRK=[110,52,20];
  for(let r=0;r<rows;r++){
    const fy=(r+.5)/rows,v=(fy-.5)*2*asp;
    if(glitch&&hash(r,7)>reveal*1.6+.12)continue;
    const band=Math.abs(fy-sweep)<.012?1.3:1;
    for(let c=0;c<cols;c++){
      const u=((c+.5)/cols-.5)*2,hv=hash(c,r);
      if(hv>reveal)continue;
      let b=0,R=0,G=0,B=0,chr=null;
      const s=u/Ew,as=Math.abs(s),lidK=as<1?Math.pow(1-s*s,.85):0;
      const hh=H0*lidK*o,up=-hh,lo=hh*.72;
      if(as<1&&hh>.006&&v>up&&v<lo){
        const dx=u-ix,dy=v-iy,d=Math.sqrt(dx*dx+dy*dy);
        const lidSh=.42+.58*sm((v-up)/.18),lowSh=.7+.3*sm((lo-v)/.08);
        if(d<rp){
          const sh=hash(c*3.1,r*1.7);
          if(d>rp-.028&&dil<1.4){b=.55+.35*bass;[R,G,B]=AMB}
          else if(sh>.86){const tw=.5+.5*Math.sin(t*4+sh*60);b=.3+.7*tw;chr=sh>.975?'*':sh>.93?'+':'.';R=190;G=215;B=255}
          else if(sh>.7){b=.16;chr='.';R=125;G=105;B=215}
          else continue;
        }else if(d<ri){
          const a=Math.atan2(dy,dx),rad=(d-rp)/Math.max(.02,ri-rp);
          const f1=.5+.5*Math.sin(a*52+4*Math.sin(a*3+d*14)),f2=.5+.5*Math.sin(a*113+7*Math.sin(a*9));
          const coll=Math.exp(-Math.pow((rad-.3)*7,2))*(.6+.4*Math.sin(a*17));
          b=.32+.38*(.6*f1+.4*f2)*(1-.35*rad)+.3*coll;
          if(d>ri*.86)b*=lerp(1,.22,(d-ri*.86)/(ri*.14));
          b*=lidSh*(1+.45*bass);
          [R,G,B]=rad<.3?mix(AMB,MID,rad/.3):mix(MID,DRK,(rad-.3)/.7);
        }else{
          b=(.6+.25*hv)*lidSh*lowSh*(1-.5*Math.pow(as,4));
          const pk=clamp((as-.84)/.16);[R,G,B]=mix([216,208,200],[232,150,150],pk);
        }
        const cx1=(u-(ix-.13))/.07,cy1=(v-(iy-.14))/.045;
        if(cx1*cx1+cy1*cy1<1&&dil<1.3){b=1;R=G=B=255;chr='@'}
        const cx2=u-(ix+.12),cy2=v-(iy+.12);
        if(cx2*cx2+cy2*cy2<.0009&&dil<1.3){b=.8;R=210;G=225;B=255}
        if(lo-v<.018){b=Math.max(b,.9);R=255;G=225;B=205}
      }else{
        const bvv=-(.40+.12*Math.min(o,1.3))+.12*s*s,thick=.055*(1-.45*as);
        const cvv=up-.12-.05*lidK;
        if(o>.15&&as<.98&&v<up&&v>up-.07*Math.pow(lidK,.35)*Math.min(o,1.1)*(.5+.5*as)&&fract(s*30+.3*Math.sin(s*5))<.24){
          b=.85;R=215;G=135;B=85;chr=s<-.2?'\\':s>.2?'/':'|'}
        else if(as<1.04&&Math.abs(v-up)<.04){b=.95;R=240;G=150;B=95}
        else if(as<1&&hh>.02&&Math.abs(v-lo)<.03){b=.6;R=215;G=135;B=85}
        else if(o>.2&&as<1.05&&Math.abs(v-cvv)<.025){b=.5;R=200;G=120;B=75}
        else if(as<1.08&&Math.abs(v-bvv)<thick&&hv>.2){b=.7;R=165;G=100;B=62;chr=s>0?'/':'\\'}
        else{b=(.12+.14*hv)*(.55+.45*Math.exp(-(u*u*.5+v*v*.9)));R=176;G=104;B=62}
      }
      b*=band;
      if(chr==null){chr=RAMP[Math.min(RAMP.length-1,Math.max(0,Math.floor(b*RAMP.length)))];if(chr===' ')continue}
      const m=.5+.5*Math.min(1,b);
      ctx.fillStyle=`rgb(${R*m|0},${G*m|0},${B*m|0})`;
      ctx.fillText(chr,(c+.5)*cw-bw/2,y0+(r+.5)*ch);
    }
  }
}
function drawEyeScene(t,bass,alpha){
  const z=sm((t-8.6)/1.4),scale=1+Math.pow(z,3)*18;
  ctx.save();ctx.globalAlpha=alpha;
  if(scale<2.2)drawCode(t,.9-.5*sm((t-4)/2));
  const portrait=H>W,ww=Math.min(W*.94,720),wh=portrait?ww*1.02:Math.min(H*.78,ww*.78),TB=26;
  const bw=ww,bh=wh-TB,openP=sm((t-2.3)/.9),hf=.03+.97*openP;
  const reveal=clamp((t-3.0)/1.8);
  const shx=(Math.sin(t*.7)*3+Math.sin(t*23)*bass*3),shy=Math.sin(t*.9)*2+Math.cos(t*19)*bass*2;
  ctx.translate(W/2+shx,H*(portrait?.46:.5)+TB/2+shy);ctx.rotate(.004*Math.sin(t*.6));ctx.scale(scale,scale);
  if(t>2.2){
    ctx.save();ctx.scale(1,hf);
    ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=36;ctx.fillStyle='#0a0a0d';
    ctx.fillRect(-ww/2,-bh/2-TB,ww,wh);ctx.shadowBlur=0;
    ctx.fillStyle='#ececf0';ctx.fillRect(-ww/2,-bh/2-TB,ww,TB);
    ctx.fillStyle='#222';ctx.font=`12px ${MONO}`;ctx.textAlign='left';ctx.textBaseline='middle';
    ctx.fillText('Eye -> Space',-ww/2+12,-bh/2-TB/2+1);
    ctx.textAlign='right';ctx.fillText('—   ☐   ✕',ww/2-12,-bh/2-TB/2+1);
    ctx.beginPath();ctx.rect(-ww/2,-bh/2,bw,bh);ctx.clip();
    if(reveal>0)drawAscii(t,bass,bw,bh,reveal);
    const fl=Math.max(0,1-(t-7.8)/.45);if(t>7.8&&fl>0){ctx.fillStyle=`rgba(255,235,210,${.45*fl})`;ctx.fillRect(-ww/2,-bh/2,bw,bh)}
    ctx.restore();
  }
  ctx.restore();
}

/* ───────── ADEGAN B: anak sendirian di gelap ───────── */
function crp(a,b,c,d,s){const s2=s*s,s3=s2*s;return[.5*(2*b[0]+(-a[0]+c[0])*s+(2*a[0]-5*b[0]+4*c[0]-d[0])*s2+(-a[0]+3*b[0]-3*c[0]+d[0])*s3),
  .5*(2*b[1]+(-a[1]+c[1])*s+(2*a[1]-5*b[1]+4*c[1]-d[1])*s2+(-a[1]+3*b[1]-3*c[1]+d[1])*s3)]}
function spl(p,closed,n=7){const N=p.length,o=[],M=closed?N:N-1;
  for(let i=0;i<M;i++){const a=closed?p[(i-1+N)%N]:p[Math.max(0,i-1)],b=p[i],c=closed?p[(i+1)%N]:p[i+1],d=closed?p[(i+2)%N]:p[Math.min(N-1,i+2)];
    for(let k=0;k<n;k++)o.push(crp(a,b,c,d,k/n))}
  o.push(closed?o[0]:p[N-1]);return o}
const mk=(pts,g,o={})=>{const p=o.poly?(o.closed?[...pts,pts[0]]:pts):spl(pts,!!o.closed);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return{p,g,L,closed:!!o.closed,fill:!!o.fill,flutter:!!o.flutter,w:o.w||1.1,a:o.a||1}};
const SHAPES=[
  mk([[-92,0],[-30,0],[16,0]],'ledge',{poly:1,w:1,a:.5}),
  mk([[-5,-5],[8,-6],[22,-5],[33,-6],[36,0],[30,5],[14,4],[-4,2]],'body',{closed:1,fill:1}),
  mk([[29,-4],[35,-5],[37,8],[38,21],[39,29],[46,32],[48,36],[38,37],[31,35],[31,25],[30,13],[28,2]],'shin',{closed:1,fill:1}),
  mk([[-2,-42],[-10,-36],[-14,-22],[-12,-8],[-6,1],[10,2],[14,-8],[17,-20],[17,-32],[12,-40]],'body',{closed:1,fill:1}),
  mk([[4,-37],[11,-36],[14,-24],[14,-14],[9,-10],[5,-12],[7,-22],[3,-30]],'body',{closed:1,fill:1}),
  mk([[2,-4],[4,-13],[13,-15],[13,-6]],'body',{poly:1,w:.8,a:.45}),
  mk([[11,-40],[12,-30],[11,-23]],'body',{poly:1,w:.7,a:.55}),
  mk([[8,-40],[8,-31],[7,-24]],'body',{poly:1,w:.7,a:.45}),
  mk([[-14,-33],[-16,-46],[-11,-60],[-1,-69],[10,-67],[18,-59],[19,-50],[15,-45],[12,-41],[8,-37],[0,-35]],'head',{closed:1,fill:1}),
  mk([[12,-63],[17,-57],[17,-50],[13,-46],[11,-53]],'head',{closed:1,fill:1,black:1,a:.4,w:.8}),
];
const STAR=[...Array(34)].map((_,i)=>({x:hash(i,3)*1.7-.35,y:hash(i,9)*.62,s:.5+hash(i,5)*1.1,p:hash(i,1)*6}));
const MOTE=[...Array(26)].map((_,i)=>({x:hash(i,13),y:hash(i,17),v:.006+hash(i,19)*.012,s:.6+hash(i,23)*1.3,p:hash(i,29)*6}));
const CITY=[...Array(16)].map((_,i)=>({x:.62+hash(i,31)*.7,y:hash(i,37),r:1+hash(i,41)*2.4,w:hash(i,43)>.5,p:hash(i,47)*6}));
function drawBoy(t,bass,alpha){
  if(alpha<=0)return;t+=.8;
  ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const P={x:W*(W<H?.5:.53),y:H*.665},k=Math.min(H*.00135,W*.0042);
  const pr=sm((t-10.4)/5),cam=lerp(2.4,1,pr),pos={x:lerp(W/2,P.x,pr)+Math.sin(t*.35)*2,y:lerp(H*.52,P.y,pr)+Math.cos(t*.3)*1.5};
  ctx.translate(pos.x,pos.y);ctx.scale(cam,cam);ctx.translate(-P.x,-P.y);
  const fade=1-sm((t-15.0)/1.0);
  // bintang
  for(let i=0;i<STAR.length;i++){const s=STAR[i],vis=sm((t-10.5-i*.07)/.6);if(vis<=0)continue;
    const tw=.5+.5*Math.sin(t*2+s.p);ctx.globalAlpha=alpha*vis*(.25+.45*tw+.4*bass)*(.4+.6*fade);
    ctx.fillStyle='#dfeaff';ctx.beginPath();ctx.arc(s.x*W,s.y*H,s.s*(1+bass*.6),0,6.3);ctx.fill()}
  ctx.globalAlpha=alpha*fade;
  // debu melayang
  for(const m of MOTE){const y=((m.y+t*m.v*.8)%1)*H,x=m.x*W+Math.sin(t*.5+m.p)*14;
    ctx.globalAlpha=alpha*fade*.28*(.5+.5*Math.sin(t*1.3+m.p))*sm((t-11)/1.5);ctx.fillStyle='#dbe9ff';ctx.beginPath();ctx.arc(x,y,m.s*.9,0,6.3);ctx.fill()}
  ctx.globalAlpha=alpha*fade;
  // bintang jatuh
  const ss=(t-14.3)/.8;if(ss>0&&ss<1){const x=lerp(W*.15,W*.72,ss),y=lerp(H*.1,H*.34,ss);
    const g=ctx.createLinearGradient(x-90,y-34,x,y);g.addColorStop(0,'rgba(200,225,255,0)');g.addColorStop(1,`rgba(235,245,255,${.9*Math.sin(ss*Math.PI)})`);
    ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-90,y-34);ctx.lineTo(x,y);ctx.stroke()}
  // lingkungan
  const ex=P.x+14*k,gy=P.y+.12*H;
  ctx.fillStyle='rgba(255,255,255,.05)';ctx.fillRect(ex-0.8,P.y,1.4,H*3);
  const gg=ctx.createLinearGradient(0,gy,0,gy+H*.25);gg.addColorStop(0,'rgba(60,66,72,.5)');gg.addColorStop(1,'rgba(12,12,14,.1)');
  ctx.fillStyle=gg;ctx.fillRect(ex+10*k,gy,W*3,H*3);
  ctx.strokeStyle='rgba(120,130,140,.22)';ctx.lineWidth=2*k;ctx.beginPath();ctx.moveTo(ex+.16*W,gy-.08*H);ctx.lineTo(ex+.16*W,gy+H);ctx.stroke();
  ctx.lineWidth=1;ctx.strokeStyle='rgba(120,130,140,.18)';ctx.beginPath();ctx.moveTo(ex+10*k,gy+.012*H);ctx.lineTo(W*1.6,gy-.05*H);ctx.stroke();
  // lampu kota jauh (bokeh)
  for(const c of CITY){const x=c.x*W,y=gy+.03*H+c.y*.2*H,tw=.5+.5*Math.sin(t*.8+c.p);
    ctx.globalAlpha=alpha*fade*.32*tw*sm((t-11)/1.5);ctx.fillStyle=c.w?'#ffc47a':'#a9c8ff';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=8;
    ctx.beginPath();ctx.arc(x,y,c.r,0,6.3);ctx.fill()}
  ctx.shadowBlur=0;
  for(let n=0;n<3;n++){const fx=((t*(6+n*3)+n*220)%(W*1.6))-W*.3,fy=P.y+.1*H+n*.05*H,fg2=ctx.createRadialGradient(fx,fy,0,fx,fy,W*.5);
    fg2.addColorStop(0,'rgba(140,170,220,.07)');fg2.addColorStop(1,'rgba(140,170,220,0)');ctx.globalAlpha=alpha*fade*sm((t-11)/1.5);ctx.fillStyle=fg2;ctx.fillRect(fx-W*.5,fy-W*.2,W,W*.4)}
  ctx.globalAlpha=alpha*fade*.5*sm((t-11)/2);const mg=ctx.createRadialGradient(W*.8,H*.13,0,W*.8,H*.13,70);mg.addColorStop(0,'rgba(215,230,255,.9)');mg.addColorStop(.12,'rgba(215,230,255,.55)');mg.addColorStop(.13,'rgba(150,180,235,.12)');mg.addColorStop(1,'rgba(150,180,235,0)');
  ctx.fillStyle=mg;ctx.fillRect(W*.8-80,H*.13-80,160,160);
  ctx.globalAlpha=alpha*fade;
  // anak
  ctx.save();ctx.translate(P.x,P.y);ctx.scale(k,k);
  const on=sm((t-10.8)/1.2),flick=t<12.2?1-.35*Math.max(0,Math.sin(t*37)*Math.sin(t*11)):1;
  const prog=sm((t-10.8)/1.8),breath=Math.sin(t*1.6)*.35;
  const bump=sm((t-14.4)/.5)*(1-sm((t-15.6)/.9)),headA=.16+.1*sm((t-11)/3)+.02*Math.sin(t*.5)-.2*bump,footA=.04*Math.sin(t*.7);
  const ga=ctx.globalAlpha;
  // halo cahaya lembut
  const hg=ctx.createRadialGradient(10,-30,4,10,-30,110);hg.addColorStop(0,`rgba(110,160,235,${.11*on*(1+bass)})`);hg.addColorStop(1,'rgba(110,160,235,0)');
  ctx.fillStyle=hg;ctx.fillRect(-120,-150,260,260);
  const fg=ctx.createLinearGradient(-12,0,48,0);fg.addColorStop(0,'#040506');fg.addColorStop(1,'#222830');
  ctx.lineCap='round';ctx.lineJoin='round';
  SHAPES.forEach((s,i)=>{
    const p=clamp(prog*1.3-i*.03);if(p<=0)return;
    ctx.save();
    if(s.g==='head'){ctx.translate(3,-38);ctx.rotate(headA);ctx.scale(.86,.86);ctx.translate(-3,38)}
    if(s.g==='shin'){ctx.translate(31,-1);ctx.rotate(footA);ctx.translate(-31,1)}
    if(s.g==='body')ctx.translate(0,-breath*Math.max(0,1-Math.abs(s.p[0][1]+10)/45));
    ctx.beginPath();s.p.forEach((q,j)=>{const y=q[1]+(s.flutter&&j%2?Math.sin(t*2.6+j)*.9:0);j?ctx.lineTo(q[0],y):ctx.moveTo(q[0],y)});
    if(s.fill){ctx.globalAlpha=ga*on*flick*clamp(prog*1.6-.5);ctx.shadowBlur=0;ctx.fillStyle=s.black?'#000':fg;ctx.fill()}
    ctx.globalAlpha=ga;ctx.shadowColor='rgba(130,180,255,.9)';ctx.shadowBlur=2.5+5*bass;
    ctx.strokeStyle=`rgba(205,225,255,${.8*s.a*on*flick})`;ctx.lineWidth=s.w*.62;
    ctx.setLineDash([s.L,s.L]);ctx.lineDashOffset=s.L*(1-p);ctx.stroke();ctx.restore();
  });
  // napas dingin + kilau mata samar-samar
  for(let n=0;n<8;n++){const age=t-(11.6+n*2.3);if(age<0||age>2.6)continue;const r=2+age*6,a=.17*(1-age/2.6)*fade;
    const g=ctx.createRadialGradient(24+age*9,-47-age*5,0,24+age*9,-47-age*5,r);g.addColorStop(0,`rgba(205,225,255,${a})`);g.addColorStop(1,'rgba(205,225,255,0)');
    ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(10,-90,90,70)}
  const gl=Math.max(0,Math.sin(t*1.1-1))**18;if(gl>.02&&on>.9){ctx.save();ctx.translate(3,-38);ctx.rotate(headA);ctx.translate(-3,38);
    ctx.globalAlpha=gl*.8*fade;ctx.fillStyle='#bfdcff';ctx.shadowColor='#9cc8ff';ctx.shadowBlur=6;ctx.beginPath();ctx.arc(16.5,-51,.7,0,6.3);ctx.fill();ctx.restore()}
  ctx.restore();ctx.restore();
}

/* ───────── ADEGAN C: lirik (DOM) ───────── */
const lyricEl=$('lyric');let lastLy=-2;
function updateLyric(t){
  let i=-1;for(let k=0;k<SLOTS.length;k++){if(t>=SLOTS[k].a&&t<SLOTS[k].b){i=k;break}}
  if(i===lastLy)return;lastLy=i;lyricEl.innerHTML='';lyricEl.style.setProperty('--sh',i>=0?1:0);
  if(i<0)return;
  const S=SLOTS[i],lines=S.text.split(/\r?\n/),totalWords=S.text.split(/\s+/).filter(Boolean).length;
  const d=document.createElement('div');d.className='ly';d.style.setProperty('--d',(S.b-S.a)+'s');
  // tempo: kata muncul satu per satu, disebar ±2,6 dtk (bisa diatur lewat "stagger" di lyrics.js)
  const gap=S.stagger!=null?S.stagger:Math.min(.42,Math.max(.18,2.6/Math.max(1,totalWords)));
  const rule=document.createElement('i'),p=document.createElement('p');
  let wordIdx=0;
  lines.forEach((line,li)=>{
    if(li>0)p.appendChild(document.createElement('br'));
    line.trim().split(/\s+/).filter(Boolean).forEach(w=>{
      const b=document.createElement('b');
      b.textContent=w;
      b.style.animationDelay=(.25+wordIdx*gap)+'s';
      p.appendChild(b);
      wordIdx++;
    });
  });
  d.append(rule,p);lyricEl.appendChild(d);
}

/* ───────── ADEGAN D: waktu menghilang ───────── */
let clockBuilt=false,CP=[],CR=0;
function buildClock(){
  CR=Math.min(W,H)*(W<H?.36:.3);CP=[];const R=CR;
  const add=(x,y,size,col,seed)=>CP.push({x,y,th:(Math.atan2(x,-y)+Math.PI*2)%(Math.PI*2),size,col,sd:seed});
  for(let i=0;i<420;i++){const a=i/420*Math.PI*2;add(Math.sin(a)*R,-Math.cos(a)*R,1.5,'#cfe0ff',hash(i,11))}
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,maj=i%5===0,len=maj?.1*R:.045*R,n=Math.ceil(len/2.2);
    for(let j=0;j<n;j++){const rr=R*.93-j*2.2;add(Math.sin(a)*rr,-Math.cos(a)*rr,maj?2.1:1.4,maj?'#ffffff':'#9fb6dc',hash(i,j+20))}}
  const fs=Math.round(R*.17),oc=document.createElement('canvas'),S=Math.ceil(fs*1.8);oc.width=oc.height=S;const o=oc.getContext('2d',{willReadFrequently:true});
  for(let h=1;h<=12;h++){o.clearRect(0,0,S,S);o.fillStyle='#fff';o.font=`300 ${fs}px "Helvetica Neue",Arial,sans-serif`;o.textAlign='center';o.textBaseline='middle';o.fillText(h,S/2,S/2);
    const d=o.getImageData(0,0,S,S).data,a=h/12*Math.PI*2,cx=Math.sin(a)*R*.74,cy=-Math.cos(a)*R*.74;
    for(let y=0;y<S;y+=2)for(let x=0;x<S;x+=2)if(d[(y*S+x)*4+3]>140)add(cx+x-S/2,cy+y-S/2,1.5,'#e6f0ff',hash(x*h,y+h))}
  clockBuilt=true;
}
const SW0=4.0,SWD=5.0;                         // mulai & lama sapuan detik (detik fase)
function secAng(tc){
  if(tc<1.5)return Math.floor(tc)*.1047;
  if(tc<SW0){const p=(tc-1.5)/(SW0-1.5);return .1047+(6*Math.PI-.1047)*p*p}
  return 2*Math.PI*clamp((tc-SW0)/SWD)+(tc>=SW0+SWD?0:0);
}
const hourAng=tc=>.9+.01*tc+6*Math.pow(clamp((tc-1.5)/2.5),2)-.15*Math.max(0,tc-4);
const minAng=tc=>2.1+.05*tc+30*Math.pow(clamp((tc-1.5)/2.5),2)-.4*Math.max(0,tc-4);
const hourLen=tc=>.52*CR*(1-sm((tc-6.8)/1.6)),minLen=tc=>.76*CR*(1-sm((tc-6)/2));
let lastTickIdx=-1,lastTickT=0;
function drawClock(tc,t){
  if(!clockBuilt)buildClock();
  const R=CR,cx=W/2,cy=H*(W<H?.47:.5),fadeIn=sm(tc/.9);
  ctx.save();ctx.translate(cx,cy);
  const sweep=tc>=SW0?2*Math.PI*clamp((tc-SW0)/SWD):-1;
  // partikel statis: muncul searah jarum jam, lalu hancur saat disapu
  for(const p of CP){
    let a=clamp(tc/1.4*1.25-p.th/(Math.PI*2)*.9),x=p.x,y=p.y,sz=p.size;
    if(sweep>=0&&p.th<sweep){
      const tau=(sweep-p.th)/(2*Math.PI)*SWD+(tc>=SW0+SWD?(tc-SW0-SWD):0),life=2.2+p.sd*1.8;
      if(tau>life)continue;
      a*=1-tau/life;x+=(p.sd-.5)*50*tau+18*(p.x/R)*tau;y+=-(22+p.sd*55)*tau+8*tau*tau*(p.sd-.3);sz*=1-.5*tau/life;
    }
    if(a<=.01)continue;ctx.globalAlpha=a*fadeIn;ctx.fillStyle=p.col;ctx.fillRect(x-sz/2,y-sz/2,sz,sz);
  }
  // debu dari jarum yang menyusut (deterministik)
  const dust=(ang,len0,tS,tE,seed,col)=>{const dt=.014,life=2.3,j0=Math.max(0,Math.floor((tc-life-tS)/dt)),j1=Math.floor((Math.min(tc,tE)-tS)/dt);
    for(let j=j0;j<=j1;j++){const ts=tS+j*dt,tau=tc-ts;if(tau<0||tau>life)continue;
      const f=sm((ts-tS)/(tE-tS)),L=len0*(1-f),pos=L+hash(j,seed)*.12*R,an=ang(ts),sd=hash(j,seed+5);
      const x=Math.sin(an)*pos+(sd-.5)*40*tau,y=-Math.cos(an)*pos-(20+sd*50)*tau;
      ctx.globalAlpha=(1-tau/life)*.9;ctx.fillStyle=col;ctx.fillRect(x-.8,y-.8,1.8,1.8)}};
  dust(minAng,.76*R,6,8,31,'#cfe0ff');dust(hourAng,.52*R,6.8,8.4,47,'#cfe0ff');
  // jarum
  ctx.lineCap='round';
  const hand=(ang,len,w,col,tail)=>{if(len<2)return;ctx.globalAlpha=fadeIn;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();
    ctx.moveTo(-Math.sin(ang)*tail,Math.cos(ang)*tail);ctx.lineTo(Math.sin(ang)*len,-Math.cos(ang)*len);ctx.stroke()};
  ctx.shadowColor='rgba(150,200,255,.7)';ctx.shadowBlur=8;
  hand(hourAng(tc),hourLen(tc),3.4,'#f2f7ff',.08*R);hand(minAng(tc),minLen(tc),2.4,'#f2f7ff',.1*R);
  ctx.shadowColor='rgba(255,170,90,.9)';
  const sa=secAng(tc),sl=.9*R*(1-sm((tc-(SW0+SWD))/.7));hand(sa,sl,1.6,'#ffb36b',.18*R);
  if(sl>2){ctx.globalAlpha=fadeIn*(1-sm((tc-9.1)/.5));ctx.fillStyle='#ffb36b';ctx.beginPath();ctx.arc(0,0,.03*R,0,6.3);ctx.fill()}
  ctx.restore();
  // suara klik
  if(started&&FIX===null&&tc<SW0+SWD){const idx=Math.floor(sa/(Math.PI/30));
    if(idx!==lastTickIdx&&t-lastTickT>.04){tick(.07*(1-tc/(SW0+SWD+1)));lastTickIdx=idx;lastTickT=t}}
}

/* ───────── loop ───────── */
function frame(){
  const t=clock();
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  if(!started&&FIX===null){requestAnimationFrame(frame);return}
  const bass=bassLevel(t);
  if(t<10.4)drawEyeScene(t,bass,1-sm((t-9.5)/.7));
  if(t>9.3&&t<15.6)drawBoy(t,bass,sm((t-9.4)/.6)*(1-sm((t-14.2)/1.0)));
  updateLyric(t);$('bar').firstChild.style.width=(clamp(t/tEnd)*100)+'%';
  if(t>tClock0)drawClock((t-tClock0)*KCLOCK,t);
  $('final').classList.toggle('on',t>tEnd-.6);
  requestAnimationFrame(frame);
}
function begin(){
  paused=false;plan();lastLy=-2;lastTickIdx=-1;bassS=0;clockBuilt=false;
  $('start').style.display='none';$('final').classList.remove('on');
  if(!ac)setupAudio();try{ac&&ac.resume()}catch(e){}
  audio.currentTime=0;
  const go=()=>{T0=performance.now();started=true};
  audio.onplaying=()=>{T0=performance.now()-audio.currentTime*1000};
  const pr=audio.play();if(pr&&pr.then)pr.then(go,go);else go();
}
$('go').onclick=begin;
$('again').onclick=()=>{paused=false;$('pz').classList.remove('on');started=false;try{audio.pause()}catch(e){}begin()};
resize();
if(FIX!==null)$('start').style.display='none';
plan();
requestAnimationFrame(frame);
})();