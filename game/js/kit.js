// 산지통 게임 공통: 화면, 소리, 결과, 효과
import * as S from './audio.js';
export{S};export const $=i=>document.getElementById(i),TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('cv');export const c=cv.getContext('2d'),I={},K={W:0,H:0,dpr:1,mode:'title',score:0,t:0,shake:0,flash:0};
let cfg,todo=[],parts=[],texts=[],best=0,shown=-1,last=0,txt='';
const SHOP='https://sanjitong.cafe24.com/product/detail.html?product_no=',GOODS=[[16,'생굴'],[17,'홍가리비'],[15,'바다장어']];
export const later=(t,f)=>todo.push({t,f});
export const say=(s,x,y,z,col='#fff',l=.9)=>{if(z>=32)texts=texts.filter(a=>a.z<32||Math.abs(a.y-y)>z+a.z);c.font=`900 ${z}px 'Noto Serif KR',serif`;const m=Math.min(c.measureText(s).width/2+8,K.W/2);texts.push({s,x:clamp(x,m,K.W-m),y,z,col,l,t:0})};
export const star=(x,y,col,n=1,p=190)=>{for(let i=0;i<n;i++)parts.push({x,y,vx:rnd(-p,p),vy:rnd(-p*1.4,p*.2),g:520,t:rnd(.4,.85),r:rnd(3,7),c:col||pick(['#ffe08a','#fff','#ffb3dd','#a8f0ff']),st:1,a:rnd(6)})};
export const burst=(x,y,col,n=9,p=230,r=6)=>{for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(p*.25,p);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,g:560,t:rnd(.35,.7),r:rnd(2.5,r),c:i%3?col:'#fff',a:0})}};
export const ring=(x,y,R,col='#ffe08a',w=8)=>parts.push({ring:R,x,y,vx:0,vy:0,g:0,t:.42,c:col,w,a:0});
export const shk=v=>{if(!calm)K.shake=Math.max(K.shake,v)};
export const rr=(g,x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
export const mk=(w,h,f,d=K.dpr)=>{const o=document.createElement('canvas');o.width=Math.max(1,Math.ceil(w*d));o.height=Math.max(1,Math.ceil(h*d));const g=o.getContext('2d');g.scale(d,d);g.imageSmoothingQuality='high';f(g);o.w=w;o.h=h;return o};
export const text=(s,x,y,z,col,k=1,al='center')=>{c.font=`900 ${z*k}px 'Noto Serif KR','Noto Serif CJK KR',serif`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=Math.max(5,z*.2);c.strokeStyle='#0d2f47';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
const starP=(x,y,r,a)=>{c.beginPath();for(let i=0;i<10;i++){const b=a+i*Math.PI/5,R=i%2?r*.45:r;c.lineTo(x+Math.cos(b)*R,y+Math.sin(b)*R)}c.closePath();c.fill()};
export const add=n=>{K.score+=n};
export const combo=s=>{const e=$('cb');e.textContent=s;e.className='';if(s){void e.offsetWidth;e.className='in'}};
function resize(){K.W=innerWidth;K.H=innerHeight;K.dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(K.W*K.dpr);cv.height=Math.round(K.H*K.dpr);cfg.layout?.()}
function show(id){for(const k of['title','paused','over'])$(k).hidden=k!=id;$('hud').hidden=id=='title'||id=='over';document.body.classList.toggle('play',id!='title')}
function begin(){S.wake();Object.assign(S.A,{on:true,fever:false,speed:0});K.score=0;shown=-1;K.t=K.shake=K.flash=0;todo=[];parts=[];texts=[];combo('');K.mode='play';show();resize();cfg.begin()}
export function finish(){if(K.mode=='over')return;K.mode='over';S.A.on=false;show('over');const s=K.score,u=cfg.unit||'점';let r=cfg.ranks[0];for(const x of cfg.ranks)if(s>=x[0])r=x;const rec=s>best;if(rec){best=s;try{localStorage[cfg.key]=s}catch(e){}}
  $('rank').textContent=r[1];$('rname').textContent=r[2];$('total').textContent=`${s.toLocaleString()}${u}${rec?', 최고 기록!':`, 최고 ${best.toLocaleString()}${u}`}`;const R=cfg.result?.()||{};$('stat').textContent=R.stat||'';$('haul').innerHTML=(R.haul||[]).map(h=>`<span><img alt="" src="${I[h[0]].src}">${h[1]}</span>`).join('');
  const p=pick(GOODS);$('buyT').textContent=`게임에서 만난 통영 ${p[1]}, 진짜로 맛보기`;$('buyA').href=SHOP+p[0]+'&utm_source=game&utm_medium=promo&utm_campaign='+cfg.key;$('buyA').textContent=`통영 ${p[1]} 보러 가기`;$('copy').textContent='결과 복사하기';$('over').scrollTop=0;
  txt=`산지통 ${cfg.name} ${r[1]}급 "${r[2]}"\n${s.toLocaleString()}${u}${R.stat?', '+R.stat:''}\n${/sanjitong\.com$/.test(location.hostname)?location.origin+location.pathname:'https://sanjitong.com/games'}`;[0,2,4,5,7,9].forEach((n,i)=>S.pluck(n,i*.11,.45))}
const pause=()=>{if(K.mode=='play'){K.mode='pause';show('paused')}};
function step(dt){K.t+=dt;for(const x of todo)x.t-=dt;const n=todo.filter(x=>x.t<=0);todo=todo.filter(x=>x.t>0);n.forEach(x=>x.f());if(K.mode=='play')cfg.step(dt);
  for(const p of parts){p.t-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=dt*6}parts=parts.filter(p=>p.t>0);if(parts.length>400)parts.splice(0,parts.length-400);for(const x of texts)x.t+=dt;texts=texts.filter(x=>x.t<x.l);K.shake=Math.max(0,K.shake-dt*30);K.flash=Math.max(0,K.flash-dt*2.2);
  if(shown!=K.score){shown=shown<0||Math.abs(K.score-shown)<8?K.score:shown+(K.score-shown)*(1-Math.pow(.0005,dt));$('score').textContent=Math.round(shown).toLocaleString()+(cfg.unit||'')}}
function draw(){c.setTransform(K.dpr,0,0,K.dpr,0,0);c.clearRect(0,0,K.W,K.H);c.imageSmoothingQuality='high';if(K.mode=='title')return;if(K.mode=='over'&&!cfg.keep)return;c.save();if(K.shake>.2)c.translate(rnd(-K.shake,K.shake)*.5,rnd(-K.shake,K.shake)*.5);cfg.draw();c.restore();if(K.mode=='over')return;
  for(const p of parts){if(p.ring){const e=1-p.t/.42;c.globalAlpha=1-e;c.strokeStyle=p.c;c.lineWidth=p.w*(1-e)+.5;c.beginPath();c.arc(p.x,p.y,p.ring*(1-Math.pow(1-e,3)),0,TAU);c.stroke();continue}c.globalAlpha=Math.min(1,p.t*3);c.fillStyle=p.c;if(p.st)starP(p.x,p.y,p.r,p.a);else{c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}}c.globalAlpha=1;
  if(K.flash){c.globalAlpha=K.flash*.6;c.fillStyle='#fff';c.fillRect(0,0,K.W,K.H);c.globalAlpha=1}cfg.over?.();
  for(const x of texts){const e=x.t/x.l,k=x.t<.1?.5+x.t*7:x.t<.18?1.2-(x.t-.1)*2.5:1;c.globalAlpha=e>.7?(1-e)/.3:1;text(x.s,x.x,x.y-e*24,x.z,x.col,k)}c.globalAlpha=1}
export async function init(o){cfg=o;try{best=+localStorage[o.key]||0}catch(e){}const L=Object.entries(o.imgs);let d=0;
  await Promise.all(L.map(([n,f])=>new Promise(r=>{let again=0;const i=new Image();i.onload=()=>{$('ld').style.setProperty('--l',++d/L.length*100+'%');r()};i.onerror=()=>again++?r():i.src=`img/${f}.webp?r=1`;i.src=`img/${f}.webp`;I[n]=i})));
  await Promise.race([document.fonts?.load("900 40px 'Noto Serif KR'",o.name+'콤보출항마감싱하다대풍이좋'),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
  $('start').onclick=$('again').onclick=begin;$('pause').onclick=pause;$('resume').onclick=()=>{K.mode='play';S.wake();show()};$('quit').onclick=finish;
  const icon=()=>$('mute').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/>'+(S.A.muted?'<path d="M16 9l5 6M21 9l-5 6"/>':'<path d="M15.500 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/>')+'</svg>';icon();$('mute').onclick=()=>{S.mute();icon()};
  $('copy').onclick=async()=>{let ok=0;try{await navigator.clipboard.writeText(txt);ok=1}catch(e){const t=document.createElement('textarea');t.value=txt;document.body.append(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove()}$('copy').textContent=ok?'복사했어요':'화면을 캡처해 주세요'};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();S.suspend()}else S.resume()});addEventListener('keydown',e=>{if(e.code=='Escape'&&!e.repeat)K.mode=='pause'?$('resume').click():pause();else if(K.mode=='play'&&o.key_){if(o.key_(e.code,e.repeat))e.preventDefault()}});addEventListener('contextmenu',e=>e.preventDefault());
  const P=$('pad');for(const k of['down','move','up','cancel'])P.addEventListener('pointer'+k,e=>{if(k=='down'){S.wake();try{P.setPointerCapture(e.pointerId)}catch(_){}}if(K.mode=='play')o[k]?.(e.clientX,e.clientY,e)});
  addEventListener('resize',resize);resize();if(best)$('best').textContent=`내 최고 기록 ${best.toLocaleString()}${o.unit||'점'}`;$('load').hidden=true;show('title');
  const fr=t=>{requestAnimationFrame(fr);const dt=Math.min(.034,(t-last)/1000||0);last=t;if(window.__hold)return;if(K.mode!='pause')step(dt);draw()};requestAnimationFrame(fr);window.sj=Object.assign(o.debug,{K,step,draw,begin,finish})}
