import{S,$,TAU,rnd,pick,clamp,lerp,c,I,K,later,say,star,burst,ring,shk,rr,mk,text,add,combo,finish,init}from'./kit.js';
// 이름, 색, 반지름, 그림 비율(가로, 세로, 중심)
const T=[['진주','pearlf','#ffd9f2',.46,2.003,2.003,1,1],['바지락','clam','#e0c79c',.62,2.153,1.945,1.074,1.011],['생굴','oyster','#cfeaf2',.82,2.2,1.979,1.061,.922],['홍가리비','scallop','#ff5a48',1.04,2.529,1.883,1.26,1.014],['고등어','fish','#3fa0ff',1.28,2.569,2.375,1.287,1.208],['꽃게','crab','#ff7a45',1.52,2.387,2.068,1.192,1.083],['문어','octo','#b57bff',1.8,2.188,2.003,1.092,1.09],['바다장어','eel','#ffb63d',2.1,2.211,2.06,1.071,1.124],['복어','puffer','#ffd24d',2.45,2.514,2.255,1.255,1.132],['고래','whale','#5aa5ff',2.85,2.488,2.178,1.242,1.25]].map(a=>({n:a[0],k:a[1],c:a[2],r:a[3],w:a[4],h:a[5],cx:a[6],cy:a[7]}));
const PT=[10,30,60,100,150,210,280,360,450,550,1000],BW=10;let BH=12.6,p=30,ox=0,oy=0,L=[],cur,nxt,ax=5,cool=0,bar,barF,danger=0,chain=0,chT=0,top=0,made,ended=0,key=0,seen=0,hint=0,down=0;
const draws=()=>{const x=Math.random();return x<.3?0:x<.57?1:x<.79?2:x<.93?3:4};
function layout(){const{W,H}=K,bot=58,up=64;p=Math.min((W-40)/BW,(H-up-bot)/15.5,54);BH=clamp((H-up-bot)/p-2.9,12.6,14.5);ox=(W-BW*p)/2;oy=H-bot-BH*p;const m=16,w=BW*p+m*2,h=BH*p+m+14;
  bar=mk(w,h,g=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1c5f82e8');q.addColorStop(1,'#0c2e46f5');g.fillStyle=q;rr(g,m-6,10,w-m*2+12,h-14,18);g.fill();g.save();rr(g,m,10,w-m*2,h-20,12);g.clip();for(let i=0;i<9;i++){g.fillStyle=i%2?'#ffffff08':'#ffffff12';g.fillRect(m+i*(w-m*2)/9,0,(w-m*2)/9-1.5,h)}g.restore()});
  barF=mk(w,h+8,g=>{const st=(x,y,W,H)=>{const q=g.createLinearGradient(x,0,x+W,0);q.addColorStop(0,'#a8682c');q.addColorStop(.35,'#edbd80');q.addColorStop(1,'#b97a38');g.fillStyle=q;rr(g,x,y,W,H,6);g.fill()};st(0,0,m,h);st(w-m,0,m,h);const q=g.createLinearGradient(0,h-16,0,h+4);q.addColorStop(0,'#edbd80');q.addColorStop(1,'#a8682c');g.fillStyle=q;rr(g,0,h-14,w,20,8);g.fill();
    for(const f of[.08,.55]){for(const x of[-1,w-m-1]){g.fillStyle='#b53c17';rr(g,x,h*f,m+2,17,4);g.fill();g.fillStyle='#ff8a5c';g.fillRect(x+1,h*f+3,m,3)}}});bar.m=m}
const body=(t,x,y)=>({t,x,y,vx:0,vy:0,a:rnd(-.3,.3),w:0,r:T[t].r,age:0,hot:0,ph:rnd(9),j:0});
function begin(){L=[];cur=draws();nxt=draws();cool=.3;danger=chain=chT=top=ended=0;made=T.map(()=>0);ax=5;hint=4;key=0;down=0;say('출항!',K.W/2,K.H*.42,56,'#ffe08a');S.horn()}
function drop(){if(cool>0||ended)return;const r=T[cur].r,b=body(cur,clamp(ax,r,BW-r),-r-.35);b.vy=6;L.push(b);cur=nxt;nxt=draws();cool=.42;hint=0;S.tone(420,190,.1,.14,'triangle')}
function phys(h){const n=L.length,Q=[];for(const b of L){b.vy=Math.min(b.vy+42*h,34);b.px=b.x;b.py=b.y;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.w*h}
  for(let i=0;i<n;i++){const a=L[i],ia=1/(a.r*a.r);for(let j=i+1;j<n;j++){const b=L[j];const dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r;if(dx>R||dx<-R||dy>R||dy<-R)continue;const d2=dx*dx+dy*dy;if(d2>=R*R)continue;const d=Math.sqrt(d2)||.001,nx=dx/d,ny=dy/d,pe=(R-d)*.72,ib=1/(b.r*b.r),l=pe/(ia+ib);a.x-=nx*l*ia;a.y-=ny*l*ia;b.x+=nx*l*ib;b.y+=ny*l*ib;Q.push([a,b,nx,ny,l,ia,ib]);if(a.t==b.t&&a.age>.05&&b.age>.05&&!a.m&&!b.m){a.m=b;b.m=a}}
    const wall=(nx,ny,pe)=>{a.x-=nx*pe;a.y-=ny*pe;Q.push([a,null,nx,ny,pe/ia,ia,0])};if(a.x<a.r)wall(-1,0,a.r-a.x);if(a.x>BW-a.r)wall(1,0,a.x-BW+a.r);if(a.y>BH-a.r)wall(0,1,a.y-BH+a.r)}
  for(const b of L){b.ovy=b.vy;b.vx=clamp((b.x-b.px)/h,-26,26);b.vy=clamp((b.y-b.py)/h,-26,34)}
  for(const[a,b,nx,ny,l,ia,ib]of Q){const tx=-ny,ty=nx,rvx=a.vx-(b?b.vx:0),rvy=a.vy-(b?b.vy:0),vt=rvx*tx+rvy*ty+a.w*a.r+(b?b.w*b.r:0);let J=Math.min(.45*l/h,Math.abs(vt)/(3*(ia+ib)))*Math.sign(vt);a.vx-=J*ia*tx;a.vy-=J*ia*ty;a.w-=2*J*ia/a.r;if(b){b.vx+=J*ib*tx;b.vy+=J*ib*ty;b.w-=2*J*ib/b.r}
    const im=a.ovy-(b?b.ovy:0);if(im>9&&ny>.5&&a.j<=0){a.j=.35;if(im>12)S.tone(170-a.t*9,90,.06,.09,'triangle')}}
  for(const b of L){b.vx*=1-.5*h;b.w*=1-1.2*h}}
function join(a,b){const t=a.t,x=(a.x*a.r+b.x*b.r)/(a.r+b.r),y=(a.y*a.r+b.y*b.r)/(a.r+b.r),X=ox+x*p,Y=oy+y*p;L=L.filter(z=>z!=a&&z!=b);chain=chT>0?chain+1:1;chT=.8;const m=1+Math.min(chain-1,4)*.5,pt=Math.round(PT[t]*m/10)*10;add(pt);S.pluck(Math.min(12,t+chain),0,.5);S.pluck(Math.min(12,t+chain+2),.06,.32);S.buzz(10+t*3);
  if(t==9){say('만선이다!',K.W/2,K.H*.4,58,'#ffe08a',1.6);K.flash=1;shk(16);add(2000);star(X,Y,null,40,380);return}
  const z=body(t+1,x,y);z.r=T[t].r;z.gr=1;z.a=(a.a+b.a)/2;z.vy=-2.5;z.hot=.8;L.push(z);made[t+1]++;burst(X,Y,T[t].c,8+t*2,180+t*30,5+t*.6);ring(X,Y,T[t+1].r*p*1.5,'#fff',5+t);if(t>3)shk(t);say('+'+pt,X,Y-T[t+1].r*p*.6,clamp(18+t*1.5,18,31),'#fff');if(chain>1)combo(chain+'연속');
  if(t+1>top){top=t+1;if(top>3){say(`${T[top].n} 등장!`,K.W/2,Math.max(150,oy+BH*p*.22),Math.min(46,K.W*.11),'#ffe08a',1.3);star(X,Y,null,14);[4,6,8].forEach((n,i)=>S.pluck(n,.12+i*.08,.4))}}}
let acc=0;function step(dt){if(key)ax=clamp(ax+key*dt*9,0,BW);cool-=dt;chT-=dt;if(chT<=0&&chain){chain=0;combo('')}hint-=dt;if(ended)return;
  acc+=dt;while(acc>=1/120){acc-=1/120;for(let i=0;i<4;i++)phys(1/480);const P=new Set;for(const b of L)if(b.m&&!P.has(b)&&!P.has(b.m)&&L.includes(b.m)&&b.m.t==b.t){P.add(b);P.add(b.m);join(b,b.m)}for(const b of L)b.m=null}
  let hi=0;for(const b of L){b.age+=dt;b.j-=dt;b.hot=Math.max(0,b.hot-dt);if(b.gr){b.r=Math.min(T[b.t].r,b.r+dt*4.5);if(b.r==T[b.t].r)b.gr=0}if(b.age>1.1&&b.y-b.r*.6<0)hi=1}
  danger=hi?danger+dt:Math.max(0,danger-dt*2);if(danger>2)end()}
function end(){ended=1;cur=-1;say('통이 가득 찼어요!',K.W/2,K.H*.4,Math.min(44,K.W*.105),'#fff',1.5);S.horn();const A=[...L].sort((a,b)=>a.y-b.y);A.forEach((b,i)=>later(1.2+i*.055,()=>{L=L.filter(z=>z!=b);burst(ox+b.x*p,oy+b.y*p,T[b.t].c,6);add(PT[b.t]);S.pluck(i%12,0,.25)}));later(1.9+A.length*.055,finish)}
function spr(t,x,y,r,a=0,h=0){const q=T[t],im=I[q.k+(h?1:0)];if(!im.naturalWidth)return;c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(im,-q.cx*r,-q.cy*r,q.w*r,q.h*r);c.restore()}
function draw(){const m=bar.m;c.drawImage(bar,ox-m,oy-10,bar.w,bar.h);
  if(danger>.1||L.some(b=>b.age>1&&b.y-b.r<1.4)){c.globalAlpha=.5+.5*Math.sin(K.t*9);c.strokeStyle='#ff6a4d';c.lineWidth=3;c.setLineDash([10,8]);c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+BW*p,oy);c.stroke();c.setLineDash([]);c.globalAlpha=1}
  if(cur>=0){const r=T[cur].r,x=clamp(ax,r,BW-r),X=ox+x*p,Y=oy-(r+.45)*p;if(cool<=0){c.strokeStyle='#ffffff55';c.lineWidth=3;c.setLineDash([4,10]);c.beginPath();c.moveTo(X,oy);c.lineTo(X,oy+BH*p-4);c.stroke();c.setLineDash([])}const e=cool>0?clamp(1-cool/.42,.2,1):1;spr(cur,X,Y+Math.sin(K.t*4)*2,r*p*e)}
  for(const b of L){const k=b.gr?1:1;spr(b.t,ox+b.x*p,oy+b.y*p,b.r*p*k,b.a,b.hot>0||danger>.6||Math.sin(K.t*.7+b.ph)>.985)}
  c.drawImage(barF,ox-m,oy-10,barF.w,barF.h);
  // 다음
  const nx=ox+BW*p-22,ny=Math.max(86,oy-2.2*p);c.fillStyle='#0d2f47d9';c.beginPath();c.arc(nx,ny,25,0,TAU);c.fill();spr(nxt,nx,ny,Math.min(17,T[nxt].r*p*.8));c.font="800 12px 'Noto Sans KR',sans-serif";c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.fillText('다음',nx,ny+39);
  // 순서표
  const w=Math.min(K.W-20,430),s=w/10,x0=(K.W-w)/2,y=K.H-27;c.fillStyle='#0d2f47d9';rr(c,x0,y-20,w,40,20);c.fill();for(let i=0;i<10;i++){c.globalAlpha=i<=Math.max(top,4)?1:.38;spr(i,x0+s*(i+.5),y,Math.min(15,s*.37))}c.globalAlpha=1;
  if(hint>0){c.globalAlpha=Math.min(1,hint);text('좌우로 움직여 떨어뜨려요',K.W/2,oy+BH*p*.5,Math.min(25,K.W*.06),'#fff');c.globalAlpha=1}}
const mv=x=>ax=clamp((x-ox)/p,0,BW);
init({key:'sjtMerge',name:'한통 가득',ranks:[[0,'C','견습 선원'],[3000,'B','믿음직한 갑판원'],[8000,'A','노련한 항해사'],[16000,'S','만선호 선장'],[26000,'SS','통영 으뜸 선장'],[42000,'SSS','전설의 만선왕']],imgs:Object.fromEntries(T.flatMap(q=>[0,1].map(i=>[q.k+i,`m_${q.k}${i}`]))),layout,begin,step,draw,
  down(x){down=1;mv(x)},move(x,y,e){if(down||e.pointerType=='mouse')mv(x)},up(x){if(down){down=0;mv(x);drop()}},cancel(){down=0},key_(k,r){if(k=='ArrowLeft'||k=='ArrowRight'){key=k=='ArrowLeft'?-1:1;return 1}if((k=='Space'||k=='ArrowDown'||k=='Enter')){if(!r)drop();return 1}},
  result:()=>({stat:`가장 큰 친구 ${T[top].n}`,haul:made.map((n,i)=>[i,n]).filter(a=>a[1]&&a[0]).slice(-3).map(([i,n])=>[T[i].k+'1',`${T[i].n} ${n}`])}),debug:{list:()=>L,drop,aim:x=>ax=x,get st(){return{cur,nxt,top,danger,n:L.length,p,ox,oy,ended,cool}},put(t,x,y){L.push(body(t,x,y))}}});
addEventListener('keyup',e=>{if(e.code.startsWith('Arrow'))key=0});
