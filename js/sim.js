// 遊びの中身（絵も音も知らない。node だけで動く）
import {CFG} from './cfg.js?v=2026-12-29e';
const cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,PI=Math.PI,wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
export const TL=CFG.board.tile,N=CFG.board.n,HALF=N*TL/2;
export const cx=i=>(i+.5)*TL-HALF,ti=x=>cl(Math.floor((x+HALF)/TL),0,N-1);
const L8=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
// 注文：場面ごとに 1つ、くじで選ぶ
export const ORDERS=[{k:'multi',n:2},{k:'multi',n:3},{k:'chain',n:2},{k:'just',n:1},{k:'clean',n:0}];
export function makeSim(lv=1,seed=1,{tutor=false}={}){
  let rs=(seed*7919+13)%2147483647;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647},rr=a=>a[0]+rnd()*(a[1]-a[0]);
  const L=CFG.level[lv];let id=0;
  const S={lv,ev:[],t:0,world:1,slow:0,stop:0,phase:'play',wave:-1,waveT:1.0,queue:[],spT:0,E:[],tutor:tutor?1:0,tutT:0,order:null,
    mT:1,mN:0,input:{x:0,y:0,atk:false,par:false,atkP:false,parP:false,kimP:false},score:0,chain:0,
    st:{parry:0,just:0,max:0,broke:0,taken:0,time:0,orders:0,cont:0,maxChain:0},
    p:{x:0,z:2.4,vx:0,vz:0,yaw:PI,face:PI,hp:CFG.hero.hp,act:null,t:0,n:0,id:0,inv:0,cool:0,cnt:0,combo:0,comboT:0,speed:0,buf:{},tgt:null,done:false,idle:0}};
  const p=S.p,ev=(k,o={})=>S.ev.push({k,...o});
  const live=()=>S.E.filter(e=>e.st!=='broken'&&e.st!=='spawn'),dist=e=>hyp(e.x-p.x,e.z-p.z);
  const cracked=()=>S.E.filter(e=>e.full&&e.st!=='broken');S.cracked=cracked;
  const act=(a,o={})=>{p.act=a;p.t=0;p.id++;p.done=false;Object.assign(p,o)};
  const add=n=>{S.score+=Math.round(n);return Math.round(n)};
  const taken=(i,j,me)=>S.E.some(e=>e!==me&&e.st!=='broken'&&(e.i===i&&e.j===j||e.ti===i&&e.tj===j));
  // ---- 駒 ----
  function spawn(kind){const c=CFG[kind];let i,j,g=0;do{i=Math.floor(rnd()*N);j=Math.floor(rnd()*N);g++}while(g<60&&(taken(i,j)||hyp(cx(i)-p.x,cx(j)-p.z)<(g<30?4.2:2.6)||cx(j)-p.z>3.2));
    if(S.tutor){i=4;j=2}
    const e={id:++id,kind,c,i,j,ti:-1,tj:-1,x:cx(i),z:cx(j),y:0,yaw:Math.atan2(p.x-cx(i),p.z-cx(j)),st:'spawn',t:0,hp:Math.max(2,Math.round(c.hp*(S.tutor?1:L.hp))),dmg:0,full:false,cd:rr(c.cd)*L.cd*.7+.2,rest:.4,flash:0,tilt:0,tiltA:0,hx:0,hz:1,red:[],mN:S.mN};S.E.push(e);ev('spawn',{e});return e}
  const windT=e=>e.c.wind*(S.tutor?1.5:L.wind)*(e.full?CFG.rage.wind:1);
  function crack(e,n,a,kind){e.flash=1;e.hx=Math.sin(a);e.hz=Math.cos(a);e.tilt=Math.min(.42,.14+n*.07);e.tiltA=a;const was=e.full;e.dmg=Math.min(e.hp,e.dmg+n);if(e.dmg>=e.hp&&!was){e.full=true;ev('full',{e,n:cracked().length})}ev('hit',{e,kind,a,n,was})}
  function stagger(e,t,a,kb){e.st='stag';e.t=0;e.d=t;e.red=[];e.ti=e.tj=-1;e.y0=e.y;
    // となりのマスへ すべらせる
    const wi=ti(e.x+Math.sin(a)*kb*TL),wj=ti(e.z+Math.cos(a)*kb*TL);if(!taken(wi,wj,e)){e.i=wi;e.j=wj}else{let b=null,bs=1e9;for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!taken(i,j,e)){const s=hyp(cx(i)-e.x,cx(j)-e.z);if(s<bs){bs=s;b=[i,j]}}if(b){e.i=b[0];e.j=b[1]}}e.sx=e.x;e.sz=e.z}
  const step1=e=>e.full?e.rest<=0:e.mN!==S.mN;   // ふだんは 全員そろって、怒った駒は 自分の速さで 進む
  const winding=()=>S.E.filter(e=>e.st==='wind'||e.st==='strike').length;
  // 攻撃が 当たるまでの時間（世界の時間）
  const eta=e=>e.st==='wind'?windT(e)-e.t+e.c.hit:e.st==='strike'?e.c.hit-e.t:9;S.eta=eta;
  const inRed=e=>{const i=ti(p.x),j=ti(p.z);return e.red.some(r=>r[0]===i&&r[1]===j)||hyp(p.x-cx(e.red[0][0]),p.z-cx(e.red[0][1]))<TL*.62};S.inRed=inRed;
  function foe(e,dt){
    e.t+=dt;e.flash=Math.max(0,e.flash-dt*5);e.tilt*=Math.exp(-7*dt);const dx=p.x-e.x,dz=p.z-e.z,a=Math.atan2(dx,dz),c=e.c,face=r=>{e.yaw=wrap(e.yaw+wrap(a-e.yaw)*(1-Math.exp(-r*dt)))};
    const pi=ti(p.x),pj=ti(p.z),rg=e.full?CFG.rage:null;
    switch(e.st){
      case'spawn':if(e.t>.55){e.st='idle';e.t=0;ev('thud',{e})}break;
      case'idle':{face(6);e.cd-=dt*(rg?1/rg.cd:1);e.rest-=dt*(rg?rg.speed:1);if(S.phase!=='play'||S.tutor===1)break;const go1=step1(e);e.mN=S.mN;
        const di=pi-e.i,dj=pj-e.j;
        if(e.kind==='pawn'){
          const far=Math.max(Math.abs(di),Math.abs(dj)),mid=far===2&&di%2===0&&dj%2===0?[e.i+di/2,e.j+dj/2]:null;
          if(e.cd<=0&&(far===1||mid&&!taken(mid[0],mid[1],e))&&winding()<L.tok){e.st='wind';e.t=0;e.cued=false;e.red=mid?[[pi,pj],mid]:[[pi,pj]];e.mid=mid;if(mid){e.ti=mid[0];e.tj=mid[1]}ev('wind',{e,d:windT(e)+c.hit});break}
          if(go1){let b=null,bs=1e9;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const i=e.i+u,j=e.j+v;if(i<0||j<0||i>=N||j>=N||taken(i,j,e)||i===pi&&j===pj)continue;const s=hyp(pi-i,pj-j)+rnd()*.7+(u&&v?.25:0);if(s<bs){bs=s;b=[i,j]}}
            const now=hyp(di,dj);if(b&&(now>1.5||now<.5)){hop(e,b)}else e.rest=.3}}
        else{const go=L8.map(([u,v])=>[e.i+u,e.j+v]).filter(([i,j])=>i>=0&&j>=0&&i<N&&j<N&&!taken(i,j,e));
          if(e.cd<=0&&winding()<L.tok){const b=go.filter(([i,j])=>Math.max(Math.abs(i-pi),Math.abs(j-pj))<=1).sort((a,b)=>hyp(a[0]-pi,a[1]-pj)-hyp(b[0]-pi,b[1]-pj)+(rnd()-.5)*.3)[0];
            if(b){e.st='wind';e.t=0;e.cued=false;e.ti=b[0];e.tj=b[1];e.red=[[b[0],b[1]]];for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(b[0]+u>=0&&b[0]+u<N&&b[1]+v>=0&&b[1]+v<N)e.red.push([b[0]+u,b[1]+v]);const ddi=b[0]-e.i,ddj=b[1]-e.j;e.path=Math.abs(ddi)>Math.abs(ddj)?[[e.i+Math.sign(ddi),e.j],[e.i+ddi,e.j]]:[[e.i,e.j+Math.sign(ddj)],[e.i,e.j+ddj]];ev('wind',{e,d:windT(e)+c.hit});break}}
          if(go1&&go.length){const b=go.map(q=>[q,Math.abs(hyp(q[0]-pi,q[1]-pj)-2.236)+rnd()*.8+(Math.max(Math.abs(q[0]-pi),Math.abs(q[1]-pj))<=1?3:0)]).sort((a,b)=>a[1]-b[1])[0][0];hop(e,b)}}
        break}
      case'hop':{const u=cl(e.t/e.d,0,1),v=cl(u/.84,0,1),k=v*v*(3-2*v);/* ゆっくり 持ち上がって、重く 落ちる */e.x=e.sx+(cx(e.i)-e.sx)*k;e.z=e.sz+(cx(e.j)-e.sz)*k;e.y=(u<.78?Math.sin(u/.78*PI/2):1-Math.pow((u-.78)/.22,2))*(e.kind==='pawn'?.34:1.2);face(6);if(u>=1){e.st='idle';e.t=0;e.y=0;ev('thud',{e})}break}
      case'wind':cue(e);face(3);if(e.t>=windT(e)){e.st='strike';e.t-=windT(e);e.sx=e.x;e.sz=e.z;const r=e.red[0];e.gx=cx(r[0]);e.gz=cx(r[1]);if(e.ti>=0){e.i=e.ti;e.j=e.tj;e.ti=e.tj=-1}ev('lunge',{e})}break;
      case'strike':{cue(e);const u=cl(e.t/c.hit,0,1);if(e.kind==='pawn'){const k=u*u*(e.mid?.78:.62);e.x=e.sx+(e.gx-e.sx)*k;e.z=e.sz+(e.gz-e.sz)*k;e.y=e.mid?0:Math.sin(PI*u)*.35}else{const k=u;e.x=e.sx+(e.gx-e.sx)*k;e.z=e.sz+(e.gz-e.sz)*k;e.y=Math.sin(PI*Math.pow(u,.75))*2.1}
        if(u>=1){e.y=0;const h=inRed(e);ev('land',{e,h});if(h&&damage(e))break;if(e.st==='strike'){e.st='rec';e.t=0;e.red=[]}}break}
      case'rec':{const k=cl(e.t/.3,0,1),b=1-Math.exp(-9*dt);if(e.kind==='pawn'&&e.t>.12){e.x+=(cx(e.i)-e.x)*b;e.z+=(cx(e.j)-e.z)*b}if(e.t>c.rec*(rg?.7:1)){e.st='idle';e.t=0;e.cd=rr(c.cd)*L.cd;e.rest=.2;e.path=null}break}
      case'stag':{const b=1-Math.exp(-8*dt);e.x+=(cx(e.i)-e.x)*b;e.z+=(cx(e.j)-e.z)*b;e.y=Math.max(0,(e.y0||0)*(1-e.t/.25));if(e.t>e.d){e.st='idle';e.t=0;e.cd=rr(c.cd)*L.cd;e.rest=.3;e.path=null}break}
      case'broken':break}
    // 体のぶつかり
    if(e.st!=='broken'&&e.st!=='spawn'&&e.y<.5&&p.act!=='kime'){const R=c.r+CFG.hero.r,d=hyp(p.x-e.x,p.z-e.z);if(d<R){const q=d||1,m=(R-d)*(p.act==='atk'?.5:1);p.x+=(p.x-e.x)/q*m;p.z+=(p.z-e.z)/q*m}}}
  function hop(e,b){e.st='hop';e.t=0;e.d=e.c.step/(e.full?CFG.rage.speed:1);e.sx=e.x;e.sz=e.z;e.i=b[0];e.j=b[1];e.rest=rr(e.c.rest)*L.cd}
  const cue=e=>{if(!e.cued&&eta(e)<=CFG.guard.cue){e.cued=true;ev('cue',{e})}};
  function damage(e){ // true＝カサで ふせいだ
    if(p.act==='par'){block(e,p.t<L.just*(S.tutor?1.6:1));return true}
    if(p.inv>0||p.act==='kime'||p.act==='pok'||S.phase!=='play')return false;
    if(S.tutor){const a=Math.atan2(p.x-e.x,p.z-e.z);act('hit');p.inv=1;p.vx=Math.sin(a)*2;p.vz=Math.cos(a)*2;p.face=a+PI;ev('hurt',{e});return false}
    p.hp--;S.st.taken++;S.score=Math.max(0,S.score-CFG.score.hurt);S.chain=0;if(S.order&&S.order.k==='clean')S.order.fail=true;const a=Math.atan2(p.x-e.x,p.z-e.z);act('hit');p.inv=CFG.hero.inv;p.vx=Math.sin(a)*6;p.vz=Math.cos(a)*6;p.face=a+PI;p.combo=0;ev('hurt',{e});
    if(p.hp<=0){S.phase='down';act('down');ev('down')}return false}
  // カサで ふせぐ。光った瞬間に ひらくと just（大きく はじいて ヒビが 一気に入る）
  function block(e,just){const a=Math.atan2(e.x-p.x,e.z-p.z);S.chain++;S.st.parry++;if(just)S.st.just++;S.st.maxChain=Math.max(S.st.maxChain,S.chain);const sc=add((just?CFG.score.just:CFG.score.block)*(1+.25*(Math.min(S.chain,9)-1)));
    p.face=a;p.cnt=CFG.guard.cnt;const v=just?2.2:1.4;p.vx=-Math.sin(a)*v;p.vz=-Math.cos(a)*v;S.stop=just?.10:.05;
    if(just){p.yaw=a;act('pok');p.inv=Math.max(p.inv,.7);S.slow=CFG.guard.slowT}else p.t=Math.min(p.t,CFG.guard.min*.5);
    crack(e,just?e.c.parry+(e.kind==='knight'?2:0):1,a,'parry');e.tilt=just?.55:.32;const y=e.y;stagger(e,(e.kind==='pawn'?1.1:1.6)*(just?1.2:.8),a,1);e.y0=y;ev('parry',{e,just,chain:S.chain,sc});order('chain',S.chain);if(just)order('just',1)}
  function order(k,n){const o=S.order;if(o&&!o.ok&&!o.fail&&o.k===k&&n>=o.n){o.ok=true;S.st.orders++;add(CFG.score.order);ev('order',{o})}}
  function shatter(){const C=p.list.filter(e=>e.st!=='broken'),n=C.length;S.st.max=Math.max(S.st.max,n);S.st.broke+=n;const sc=add(CFG.score.kime*n*n*(1+.1*Math.min(S.chain,10)));C.forEach((e,i)=>{e.st='broken';e.t=0;e.delay=i*.045;e.red=[];e.ti=e.tj=e.i=e.j=-9});
    const heal=n>=3?2:n>=2?1:0;p.hp=Math.min(CFG.hero.hp,p.hp+heal);ev('shatter',{list:C,n,sc,heal,last:!S.tutor&&S.wave===CFG.waves.length-1&&!S.queue.length&&!S.E.some(e=>e.st!=='broken')});order('multi',n)}
  // ---- おじさん ----
  function pick(r){let b=null,bs=1e9;const i=S.input,m=hyp(i.x,i.y),ref=m>.3?Math.atan2(i.x,i.y):p.face;for(const e of live()){if(e.y>1.2)continue;const d=dist(e)-e.c.r;if(d>r)continue;const s=d+Math.abs(wrap(Math.atan2(e.x-p.x,e.z-p.z)-ref))*(m>.3?1.1:.7)+(e.full?1.6:0)-(e===p.tgt?.5:0);if(s<bs){bs=s;b=e}}return b}
  function hero(dt,real){
    const i=S.input,m=Math.min(1,hyp(i.x,i.y)),C=CFG.hero;p.t+=dt;p.inv-=dt;p.cool-=dt;p.cnt-=dt;p.comboT-=dt;
    for(const k of['atk','par','kim']){if(i[k+'P'])p.buf[k]=.2;else if(p.buf[k])p.buf[k]-=real;i[k+'P']=false}
    const st=CFG.atk.step,free=!p.act||p.act==='atk'&&p.t>st[p.n].hit+.04||p.act==='pok'&&p.t>.13||p.act==='hit'&&p.t>.26;
    const ok=S.phase==='play';
    if(ok&&p.buf.par>0&&(free||p.act==='atk'&&p.t<st[p.n].hit)&&p.cool<=0){p.buf.par=0;act('par');p.combo=0;p.ps=0;const T=S.E.filter(e=>(e.st==='wind'||e.st==='strike')).sort((a,b)=>eta(a)-eta(b))[0]||pick(6);if(T)p.face=Math.atan2(T.x-p.x,T.z-p.z);ev('guard')}
    else if(ok&&p.buf.kim>0&&free&&!(S.tutor&&S.tutor<3)){p.buf.kim=0;const l=cracked();if(l.length){const n=l.length;act('kime',{list:l,cine:n>=CFG.kime.cineN,kn:n});p.ges=CFG.kime.ges[Math.min(n,5)-1];ev('kime',{n,ges:p.ges,cine:p.cine});S.slow=0}else ev('nokime')}
    else if(ok&&(p.buf.atk>0||i.atk)&&(!p.act||p.act==='atk'&&p.t>st[p.n].hit+(p.n===3?.24:.11)||p.act==='pok'&&p.t>.13||p.act==='par'&&(p.cnt>0||p.t>.25))){
      const sp=p.cnt>0;p.cnt=0;p.n=sp?3:p.comboT>0||p.act==='atk'?p.combo%3:0;const T=pick(CFG.atk.lunge);p.buf.atk=0;p.combo=sp?0:p.n+1;p.comboT=st[p.n].d+.35;p.tgt=T;const n=p.n;act('atk',{n});if(T)p.face=Math.atan2(T.x-p.x,T.z-p.z);else if(m>.2)p.face=Math.atan2(i.x,i.y);ev('swing',{n})}
    let tx=0,tz=0;if(!p.act&&ok){tx=i.x*C.run;tz=i.y*C.run}
    if(p.act==='atk'){const s=st[p.n],e=p.tgt;if(e&&e.st!=='broken'&&p.t<s.hit){const a=Math.atan2(e.x-p.x,e.z-p.z);p.face=a;const g=CFG.atk.near+e.c.r*.6-(p.n===2?.0:.15),v=cl((dist(e)-g)/Math.max(.03,s.hit-p.t),-3,17);p.vx=Math.sin(a)*v;p.vz=Math.cos(a)*v}else{p.vx*=Math.exp(-14*dt);p.vz*=Math.exp(-14*dt);if(!e&&p.t<s.hit){p.vx=Math.sin(p.face)*3.2;p.vz=Math.cos(p.face)*3.2}}
      if(!p.done&&p.t>=s.hit){p.done=true;let n=0;for(const q of live()){if(q.y>1.2)continue;const d=dist(q)-q.c.r,a=Math.atan2(q.x-p.x,q.z-p.z);if(d<s.reach-.5&&Math.abs(wrap(a-p.face))<s.arc){crack(q,s.dmg,a,'a'+p.n);n++;if(!q.full||p.n>=2)add(CFG.score.hit*s.dmg);if(p.n>=2&&(q.st!=='strike'))stagger(q,.75,a,1);else if(q.st==='idle')q.cd=Math.max(q.cd,.25)}}if(n)S.stop=s.stop}
      if(p.t>=s.d||m>.4&&!i.atk&&p.t>s.hit+.16){p.act=null}}
    else if(p.act==='par'){p.vx*=Math.exp(-14*dt);p.vz*=Math.exp(-14*dt);const G=CFG.guard;
      if(!p.ps&&p.t>.05){p.ps=1;let n=0;for(const q of live()){if(q.y>1.2||q.st==='wind'||q.st==='strike'||q.st==='stag')continue;const d=dist(q)-q.c.r;if(d<G.push){const a=Math.atan2(q.x-p.x,q.z-p.z);crack(q,1,a,'push');stagger(q,.5,a,1);n++}}if(n)ev('push',{n})}
      if(p.t>=G.hold||p.t>=G.min&&!i.par){p.act=null;p.cool=G.cool}}
    else if(p.act==='pok'){p.vx*=Math.exp(-7*dt);p.vz*=Math.exp(-7*dt);if(p.t>=.46||m>.4&&p.t>.24)p.act=null}
    else if(p.act==='kime'){p.vx=p.vz=0;const K=CFG.kime;if(!p.done&&p.t>=K.snap){p.done=true;shatter()}if(p.t>=(p.cine?(p.kn<3?K.cineS:K.cine):K.d)){p.act=null;p.inv=1}}
    else if(p.act==='hit'){p.vx*=Math.exp(-6*dt);p.vz*=Math.exp(-6*dt);if(p.t>.42)p.act=null}
    else if(p.act==='down'){p.vx*=.9;p.vz*=.9}
    else{const ac=C.acc*dt,ex=tx-p.vx,ez=tz-p.vz,n=hyp(ex,ez);if(n<=ac){p.vx=tx;p.vz=tz}else{p.vx+=ex/n*ac;p.vz+=ez/n*ac}if(m>.15&&ok)p.face=Math.atan2(i.x,i.y)}
    p.x=cl(p.x+p.vx*dt,-HALF+.35,HALF-.35);p.z=cl(p.z+p.vz*dt,-HALF+.35,HALF-.35);p.yaw=wrap(p.yaw+wrap(p.face-p.yaw)*(1-Math.exp(-(p.act==='atk'||p.act==='par'?30:C.turn)*dt)));p.speed=hyp(p.vx,p.vz);p.idle=p.act||p.speed>.2?0:p.idle+dt}
  S.cont=()=>{p.hp=CFG.hero.hp;S.phase='play';act('kime',{list:[],cine:false,kn:0,ges:'jacket'});p.done=true;p.inv=2.5;S.st.cont++;S.score=Math.max(0,S.score-CFG.score.cont);for(const e of S.E)if(e.st!=='broken'&&e.st!=='spawn')stagger(e,1.2,Math.atan2(e.x-p.x,e.z-p.z),1);ev('cont')};
  function waves(dt){
    if(S.tutor){lesson(dt);return}
    if(S.phase!=='play')return;const al=S.E.filter(e=>e.st!=='broken');
    if(S.queue.length){S.spT-=dt;const fresh=al.filter(e=>!e.full).length;if(S.spT<=0&&(fresh<CFG.maxFresh)&&p.act!=='kime'){spawn(S.queue.shift());S.spT=al.length<2?.25:CFG.gap}}
    else if(!al.length){S.waveT-=dt;if(S.waveT<=0){if(S.wave>=0&&S.order&&S.order.k==='clean'&&!S.order.fail&&!S.order.ok)order('clean',0);
        if(S.wave===CFG.waves.length-1){S.phase='win';act('win');p.face=0;ev('win');return}
        S.wave++;const w=CFG.waves[S.wave];S.queue=[];let a=w[0],b=w[1];while(a+b)if(rnd()<a/(a+b)){S.queue.push('pawn');a--}else{S.queue.push('knight');b--}
        const tot=S.queue.length,c=ORDERS.filter(o=>o.k!=='multi'||o.n<=tot-1).filter(o=>!S.order||o.k!==S.order.k||o.n!==S.order.n);S.order={...c[Math.floor(rnd()*c.length)]};if(S.wave===CFG.waves.length-1)S.order={k:'multi',n:5};S.waveT=1.5;S.spT=.7;ev('wave',{n:S.wave,o:S.order})}}}
  // 練習：1 攻撃でヒビ → 2 カサをひらく → 3 キメ
  function lesson(dt){S.tutT+=dt;const e=S.E.find(e=>e.st!=='broken');
    if(S.tutor===1){if(!e){if(S.tutT>.4){spawn('pawn');ev('tut',{n:1})}return}if(e.dmg>=2){S.tutor=2;S.tutT=0;e.cd=.6;ev('tut',{n:2})}}
    else if(S.tutor===2){if(e&&!e.full&&e.dmg>=e.hp-1&&!S.st.parry)e.dmg=Math.min(e.dmg,e.hp-2);if(e&&e.full&&!S.st.parry){e.full=false;e.dmg=e.hp-2}if(S.st.parry){S.tutor=3;S.tutT=0;if(e){e.full=true;e.dmg=e.hp;e.cd=99;p.cnt=0;}ev('tut',{n:3})}}
    else if(S.tutor===3){if(e&&e.st!=='broken')e.cd=9;if(!e&&S.st.broke){S.tutor=0;S.waveT=1.6;S.score=0;S.chain=0;S.st={parry:0,just:0,max:0,broke:0,taken:0,time:0,orders:0,cont:0,maxChain:0};ev('tut',{n:0})}}}
  S.skip=()=>{if(S.tutor){S.tutor=0;S.E=[];S.waveT=.6;S.score=0;ev('tut',{n:0})}};
  S.step=dt0=>{const dt=Math.min(dt0,1/30);S.t+=dt;if(S.stop>0){S.stop-=dt;S.world=0;for(const k of['atk','par','kim'])if(S.input[k+'P']){p.buf[k]=.25;S.input[k+'P']=false}return}
    S.slow=Math.max(0,S.slow-dt);const K=CFG.kime;let w=1;if(p.act==='kime')w=p.t<K.snap?K.world:p.cine?.38:.6;else if(S.slow>0)w=CFG.guard.slow;else if(S.tutor===2&&p.act!=='par'&&S.E.some(e=>e.cued&&(e.st==='wind'||e.st==='strike')))w=.3;if(S.phase==='down')w=.12;S.world=w;
    if(S.phase==='play'&&!S.tutor){S.mT-=dt*w;if(S.mT<=0){S.mT=CFG.march*(.4+.6*L.cd);S.mN++;const n=S.E.filter(e=>e.st==='idle'&&!e.full).length;if(n)ev('march',{n})}}
    hero(p.act==='pok'&&S.slow>0?dt*.7:dt,dt);for(const e of S.E)foe(e,e.st==='broken'?dt:dt*w);if(S.phase==='play'&&!S.tutor)S.st.time+=dt;waves(dt);S.E=S.E.filter(e=>e.st!=='broken'||e.t<4)};
  return S}
export const rankOf=s=>{let r=0;CFG.ranks.forEach((q,i)=>{if(s>=q[1])r=i});return r};
