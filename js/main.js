import * as T from 'three';
import {CFG,VERSION} from './cfg.js?v=2026-12-29d';
import {makeSim,rankOf,cx,TL} from './sim.js?v=2026-12-29d';
import {makeMan} from './man.js?v=2026-12-29d';
import {loadPieces} from './pieces.js?v=2026-12-29d';
import {buildStage} from './stage.js?v=2026-12-29d';
import {makePost} from './post.js?v=2026-12-29d';
import {makeFx} from './fx.js?v=2026-12-29d';
import * as au from './audio.js?v=2026-12-29d';
const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ex=(k,d)=>1-Math.exp(-k*d),qs=new URLSearchParams(location.search);
const GOLD=0xffb347,WARM=0xffe2b0,RED=0xff2a12,WHITE=0xffffff;
// ---- 画質（重いときは 自動で下げる） ----
const TIER=[{px:2.0e6,dpr:2,msaa:4},{px:1.1e6,dpr:1.6,msaa:4},{px:.6e6,dpr:1.25,msaa:0}];let tier=qs.has('q')?+qs.get('q'):0;
const cv=$('c'),R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(CFG.cam.fov,1,.1,160),post=makePost(R,TIER[tier]);
const st=buildStage(scene,R),fx=makeFx(scene),lamp=new T.PointLight(0xffd9a0,0,7,1.8);scene.add(lamp);
const [man,mk]=await Promise.all([makeMan(),loadPieces()]);scene.add(man.root);
const pool=[...Array(14)].map(()=>mk('pawn')).concat([...Array(7)].map(()=>mk('knight')));for(const q of pool)scene.add(q.root);
let S=makeSim(1),lv=1,mode='how',paused=false,time=0,frames=0,manual=false,learned=false,best=[0,0,0],seed=(Date.now()%99991)+1;
// ---- カメラ ----
const C={pos:V(0,5,9),look:V(),fov:34,sh:0,cut:true,kind:'',yaw:0,z:1},tp=V(),tl=V(),bl=V();let W=1,H=1;
function camera(real){
  const p=S.p,c=CFG.cam,asp=W/H,far=asp<1.6?1+(1.6-asp)*1.0:1;let k='play',f=c.fov;
  if(mode==='how')k='front';else if(p.act==='kime'&&p.cine)k='cine';else if(S.phase==='win')k='win';
  if(k==='play'){let ax=0,az=0,n=0;for(const e of S.E)if(e.st!=='broken'){ax+=e.x-p.x;az+=e.z-p.z;n++}if(n){ax=cl(ax/n*.28,-1.5,1.5);az=cl(az/n*.30,-1.6,1.9)}
    const g=p.act==='kime'?.62:S.slow>0?.88:1;C.z+=(g-C.z)*ex(g<C.z?9:4,real);const b=C.z*far;tl.set(p.x*.80+ax*C.z,c.look+(1-C.z)*.35,p.z*.86-c.ahead*C.z+az*C.z);tp.set(tl.x,tl.y+(c.up-c.look)*b*(C.z<.95?C.z*1.0:1),tl.z+(c.back+c.ahead)*b)}
  else if(k==='front'){const a=.42;tl.set(p.x+(asp>1.3?1.05:0),1.02,p.z);tp.set(p.x+Math.sin(a)*4.6+.5,1.25,p.z+Math.cos(a)*4.6*(asp<1.5?1.15:1));f=30}
  else if(k==='cine'){const u=cl(p.t/CFG.kime.cine),d=(4.5-.75*Math.min(1,p.t/CFG.kime.snap)+.9*Math.max(0,u-.38))*far,y=C.yaw,sx=Math.cos(y),sz=-Math.sin(y);tl.set(p.x+sx*.12,1.12,p.z+sz*.12);tp.set(p.x+Math.sin(y)*d+sx*.25,1.45+.15*u,p.z+Math.cos(y)*d+sz*.25);f=40}
  else{const u=Math.min(1,p.t/4),sx=(C.sx=(C.sx||0)+((mode==='end'?(asp<1.5?.70:.74)*Math.tan(.314)*asp*(asp<1.5?7.3:5.05):.35)-(C.sx||0))*ex(3,real));tl.set(p.x+sx,1.25,p.z);tp.set(p.x+sx+.35,1.05+u*.3,p.z+(3.3+u*1.7)*(asp<1.5?1.45:1));f=36}
  if(k!==C.kind){if(!(C.kind===''||k==='play'&&C.kind==='front')||mode==='how')C.cut=true;C.kind=k}
  const a=C.cut?1:ex(k==='play'?(C.z<.95?11:7):10,real);C.pos.lerp(tp,a);C.look.lerp(tl,a);C.fov+=(f-C.fov)*(C.cut?1:ex(6,real));C.cut=false;C.sh*=Math.exp(-9*real);
  cam.position.copy(C.pos);if(C.sh>.02){const q=C.sh*.05;cam.position.x+=Math.sin(time*83)*q;cam.position.y+=Math.sin(time*97+1)*q}bl.copy(C.look);fk*=Math.exp(-13*real);lamp.intensity*=Math.exp(-11*real);cam.fov=C.fov-fk*2.6;cam.lookAt(bl);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
let rot=false;
function fit(){const q=TIER[tier];W=innerWidth;H=cv.clientHeight||innerHeight;const d=Math.min(devicePixelRatio||1,q.dpr,Math.sqrt(q.px/(W*H)));R.setPixelRatio(1);const w=Math.max(2,W*d|0),h=Math.max(2,H*d|0);R.setSize(w,h,false);if(post.A.samples!==q.msaa){post.A.samples=q.msaa;post.A.dispose()}post.size(w,h);cam.aspect=W/H;C.cut=true;rot=H>W*1.02&&(matchMedia('(pointer:coarse)').matches||W<700);$('rot').hidden=!rot}
// ---- 操作 ----
const I={x:0,y:0},keys={};let sid=null,ox=0,oy=0;const pad=$('pad'),nub=$('nub');
const home=()=>{pad.style.left=pad.style.top=pad.style.bottom='';nub.style.transform='';I.x=I.y=0};
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||sid!==null||e.clientX>innerWidth*.52)return;sid=e.pointerId;try{cv.setPointerCapture(sid)}catch{}const s=pad.offsetWidth;ox=cl(e.clientX,s/2+4,innerWidth);oy=cl(e.clientY,s/2,innerHeight-s/2-6);pad.style.left=ox-s/2+'px';pad.style.top=oy-s/2+'px';pad.style.bottom='auto';mv(e)});
function mv(e){let x=e.clientX-ox,y=e.clientY-oy;const r=pad.offsetWidth*.36,m=Math.hypot(x,y);if(m>r){x*=r/m;y*=r/m}nub.style.transform=`translate(${x}px,${y}px)`;const k=Math.min(1,m/r);if(k<.18){I.x=I.y=0;return}const g=Math.min(1,k*1.12),q=Math.hypot(x,y);I.x=x/q*g;I.y=y/q*g}
cv.addEventListener('pointermove',e=>{if(e.pointerId===sid)mv(e)});for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,e=>{if(e.pointerId===sid){sid=null;home()}});
let heldA=0;let heldP=0;const FL={A:'atkP',P:'parP',K:'kimP'};
function press(k){au.unlock();if(mode!=='play'||paused||rot)return;S.input[FL[k]]=true;if(k==='A')heldA=1;if(k==='P')heldP=1;$('b'+k).classList.add('dn')}
function release(k){if(k==='A')heldA=0;if(k==='P')heldP=0;$('b'+k).classList.remove('dn')}
for(const k of['A','P','K']){const b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}press(k)});for(const u of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(u,()=>release(k))}
const KM={KeyZ:'A',KeyJ:'A',KeyX:'P',KeyK:'P',ShiftLeft:'P',ShiftRight:'P',Space:'K',KeyC:'K',KeyL:'K'};
addEventListener('keydown',e=>{if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;keys[e.code]=true;if(mode==='play'&&!paused&&KM[e.code]){e.preventDefault();press(KM[e.code])}if(e.code==='Escape'&&mode==='play')openHow(true)});
addEventListener('keyup',e=>{keys[e.code]=false;if(KM[e.code])release(KM[e.code])});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;heldA=heldP=0});
let tst=null;
function feed(){let x=I.x,y=I.y;const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);if(kx||ky){const m=Math.hypot(kx,ky);x=kx/m;y=ky/m}const i=S.input;i.x=x;i.y=y;i.atk=!!heldA;i.par=!!heldP;if(tst){i.par=!!tst.par;i.x=tst.x||0;i.y=tst.y||0;i.atk=!!tst.atk}}
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!(e.target.closest&&e.target.closest('.ov'))||e.touches.length>1)e.preventDefault()},{passive:false});
let lt=0;document.addEventListener('touchend',e=>{const n=Date.now();if(n-lt<300&&!e.target.closest('button,a'))e.preventDefault();lt=n},{passive:false});document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
// ---- 文字 ----
const rb=(a,b)=>`<ruby>${a}<rt>${b}</rt></ruby>`,TAI=rb('体','たい'),KIME=`<b class="kK">キメ</b>`,PAR=`<b class="kP">カサをひらく</b>`,ATK=`<b class="kA">${rb('攻撃','こうげき')}</b>`;
const oTxt=o=>o.k==='multi'?`${o.n}${TAI}まとめて ${rb('砕','くだ')}く`:o.k==='chain'?`カサで ${o.n}${rb('回','かい')}つづけて ふせぐ`:o.k==='just'?`${rb('光','ひか')}った ${rb('瞬間','しゅんかん')}に カサをひらく`:`${rb('一度','いちど')}も くらわない`;
const pop=(t,c='')=>{const p=$('pop');p.className='';void p.offsetWidth;p.innerHTML=t;p.className='pp '+c};
const tip=(h,on=true)=>{const t=$('tip');if(on)t.innerHTML=h;t.classList.toggle('on',on)};let tipT=0;
function ordHud(){const o=S.order;$('ord').hidden=!o||!!S.tutor;if(!o)return;$('ord').className=o.ok?'ok':o.fail?'ng':'';$('ordT').innerHTML=oTxt(o);$('wv').innerHTML=CFG.waves.map((_,i)=>`<i class="${i<S.wave?'d':i===S.wave?'n':''}"></i>`).join('')}
// ---- 演出 ----
const v0=V(),v1=V(),v2=V();const POSE=['そでを ととのえる','ほこりを はらう','メガネを なおす','ネクタイを しめる',`${rb('上着','うわぎ')}を ピシッと`];let fk=0,arcId=-1,cntOn=false,warnOn=false,whiteF=0,bw=0,wob=0,hurtF=0,redL=0,gx=0,trail=[],endT=0,contT=0,noK=0,lastE=null;
const of=e=>pool.find(q=>q.e===e);
function bind(e){const q=pool.find(q=>!q.e&&q.kind===e.kind)||pool.find(q=>q.kind===e.kind&&q.e.st==='broken');if(!q)return;q.e=e;q.stage=null;q.c=0;q.br=0;q.root.visible=true;q.U.uT.value=0;q.U.uK.value=0;q.U.uG.value=0;q.U.uR.value=0;q.k=0;q.g=0;q.sq=0}
function camYaw(){const p=S.p;return Math.hypot(p.x,p.z)<1?0:Math.atan2(p.x,p.z)}
// キメの間、砕ける駒を おじさんの後ろに 並べて 見せる（画面は切りかわるので 気づかない）
const SLOT=[[1.55,1.5],[-1.6,1.7],[2.55,3.0],[-2.7,3.2],[.85,3.9],[-.95,4.3],[3.7,4.6],[-3.9,4.8],[1.9,5.6],[-2.0,5.9]];
function stage(list){const p=S.p,fy=C.yaw,fx_=Math.sin(fy),fz=Math.cos(fy),rx=Math.cos(fy),rz=-Math.sin(fy),k=cl(cam.aspect/2.1,.62,1);
  const L=list.slice().sort((a,b)=>((a.x-p.x)*rx+(a.z-p.z)*rz)-((b.x-p.x)*rx+(b.z-p.z)*rz));const used=SLOT.slice(0,L.length).sort((a,b)=>a[0]-b[0]);
  L.forEach((e,i)=>{const q=of(e);if(!q)return;const[u,v]=used[i%used.length],x=p.x+rx*u*k-fx_*v,z=p.z+rz*u*k-fz*v;q.stage={x,z,yaw:Math.atan2(p.x+fx_*4-x,p.z+fz*4-z)}})}
function events(){for(const e of S.ev){const p=S.p,q=e.e;switch(e.k){
  case'spawn':bind(q);fx.puff(v0.set(q.x,.1,q.z),8,{r:.4,s:.7,sp:1.6,d:.9,al:.6});break;
  case'thud':au.se.thud(q.kind==='knight'?1.1:.7);{const kn=q.kind==='knight',near=Math.hypot(q.x-p.x,q.z-p.z)<5;fx.puff(v0.set(q.x,.06,q.z),kn?9:5,{r:q.c.r,s:kn?.7:.5,sp:kn?2:1.3,d:.7,al:.6});if(near)C.sh=Math.max(C.sh,kn?1.1:.55)}{const k=q.kind==='knight'?1:.5;for(let i=0;i<4*k+2;i++)fx.spark(v0.set(q.x,.05,q.z),1,2.2,WARM,{d:.35,w:.010});const o=of(q);if(o)o.sq=.10}break;
  case'wave':pop(e.n===CFG.waves.length-1?`<small>さいごの ${rb('一手','いって')}</small>チェックメイト`:`<small>ラウンド</small> ${e.n+1}`,'wave');au.se.wave();ordHud();$('ord').classList.add('new');break;
  case'swing':au.se.swing(e.n);trail=[];break;
  case'hit':{const h=q.kind==='pawn'?.95:1.15,hx=Math.sin(e.a),hz=Math.cos(e.a),par=e.kind==='parry'||e.kind==='push',n=par?0:+e.kind[1],big=n>=2;v0.set(q.x-hx*q.c.r*.7,h+q.y,q.z-hz*q.c.r*.7);v1.set(-hx,.5,-hz);if(!par){au.se.hit(Math.min(2,n),q.kind==='knight');au.se.heavy(n)}
    // 当たった重み：石が飛ぶ・光が走る・駒が押される・画面が一瞬よる
    fx.chips(v0,par?5:big?20:10,v2.set(hx,0,hz),big?7:4.6);fx.spark(v0,big?20:11,big?9:6.5,WHITE,{dir:v1,k:.5,d:.4,w:.010});fx.spark(v0,big||q.full?14:7,6,GOLD,{dir:v1,k:.4,d:.6,w:.012});
    if(!par){lamp.position.copy(v0).addScaledVector(v1,.5);lamp.intensity=big?34:18;fx.puff(v0,big?7:3,{r:.1,s:big?.62:.4,sp:big?2.2:1.3,d:.55,al:.7});if(big){fx.puff(v2.set(q.x,.08,q.z),8,{r:.5,s:.8,sp:2.4,d:.8});v2.set(hx,0,hz)}fk=Math.max(fk,big?1:.45);const o=of(q);if(o){o.kx=hx*(big?.30:.20);o.kz=hz*(big?.30:.20)}}C.sh=Math.max(C.sh,par?.6:big?2:1.1);break}
  case'full':au.se.full(e.n);v0.set(q.x,.9,q.z);fx.dust(v0,16,GOLD,1.2,.5);$('bK').classList.remove('bump');void $('bK').offsetWidth;$('bK').classList.add('bump');if(e.n===2&&!S.tutor&&!tip.a){tip.a=1;tip(`ヒビの${rb('駒','こま')}を ためるほど ${rb('高得点','こうとくてん')}。ポーズも ${rb('変','か')}わる。${KIME}は いつ？`);tipT=4.5}break;
  case'cue':au.se.cue();{const o=of(q);if(o)o.c=1}lamp.position.set(q.x,1.8,q.z+.5);lamp.intensity=22;break;
  case'march':au.se.march(e.n);for(const q of S.E)if(q.st==='hop')fx.puff(v0.set(q.x,.05,q.z),2,{r:.4,s:.4,sp:.8,d:.5,al:.45});C.sh=Math.max(C.sh,Math.min(.9,.25+e.n*.13));break;
  case'push':fx.puff(v0.set(p.x,.06,p.z),12,{r:.8,s:.5,sp:3,d:.5,al:.6});break;
  case'wind':au.se.warn(q.kind==='knight',e.d);break;
  case'lunge':au.se.lunge();break;
  case'land':{const kn=q.kind==='knight',hx=Math.sin(q.yaw),hz=Math.cos(q.yaw),x=q.x+(kn?0:hx*1.25),z=q.z+(kn?0:hz*1.25);v0.set(x,.1,z);
    if(kn){au.se.land();C.sh=2.2;const o=of(q);if(o)o.sq=.24}else{au.se.land();C.sh=Math.max(C.sh,1.3)}
    fx.floorCrack(x,z,kn?3.6:2.3);fx.puff(v0,kn?16:9,{r:kn?.7:.35,s:kn?.95:.65,sp:kn?3.4:2.2,d:.9});for(let i=0;i<(kn?6:3);i++){const a=Math.random()*6.28;fx.chips(v0,kn?5:4,v2.set(Math.sin(a),0,Math.cos(a)),kn?5.5:4)}fx.spark(v0,kn?16:8,4.5,e.h?RED:WARM,{d:.35,w:.012});break}
  case'guard':au.se.open();trail=[];break;
  case'parry':{if(e.just){au.se.parry(true,e.chain);au.music.slow(true)}else au.se.block();whiteF=e.just?.12:.04;wob=e.just?.7:.15;v0.set(p.x+Math.sin(p.yaw)*1.0,1.25,p.z+Math.cos(p.yaw)*1.0);lamp.position.copy(v0);lamp.intensity=e.just?18:10;fx.chips(v0,e.just?16:7,v2.set(Math.sin(p.yaw),0,Math.cos(p.yaw)),e.just?7:4.5);fx.spark(v0,e.just?46:16,8,GOLD,{d:.6,rt:true});C.sh=e.just?1.4:.9;if(!S.tutor&&!tip.c){tip.c=1;tip(`いま ${ATK}で <b>${rb('回転','かいてん')}ぎり</b>。まわりの ${rb('駒','こま')}を ぜんぶ たたく`);tipT=4}
    pop(`${e.just?'おみごと':'ふせいだ'}${e.chain>1?` <small>×${e.chain}</small>`:''}`,e.just?'just':'just sm');break}
  case'hurt':au.se.hurt();man.mess=Math.min(1,man.mess+.4);hurtF=1;C.sh=2.2;man.flare(4);fx.spark(v0.set(p.x,1.2,p.z),14,5,WHITE,{d:.35});navigator.vibrate&&navigator.vibrate(40);if(S.tutor===2){tip(`${rb('敵','てき')}が <b>キラッ</b>と ${rb('光','ひか')}ったら ${PAR}`)}break;
  case'nokime':au.se.no();if(!tip.b||time-tip.b>6){tip.b=time;tip(`まだ ヒビの ${rb('駒','こま')}が ない。${ATK}で ヒビを ${rb('入','い')}れる`);tipT=2.6}break;
  case'kime':$('pop').className='';au.music.duck(true);au.se.hush();bw=1;C.yaw=e.cine?camYaw():0;p.face=C.yaw;if(e.cine){p.yaw=C.yaw;stage(p.list)}$('hud').classList.add('cine');setTimeout(()=>au.se.cloth(),260);break;
  case'shatter':{const n=e.n,big=n>=3;au.se.snap();au.se.shatter(n,big);au.music.hit(1.3);man.flare(p.ges==='jacket'?-7:-3.5);whiteF=big?.14:.08;bw=0;C.sh=big?2.4:1.3;
    for(const q of e.list){const o=of(q),x=o&&o.stage?o.stage.x:q.x,z=o&&o.stage?o.stage.z:q.z;v0.set(x,.9,z);fx.spark(v0,10,6,GOLD,{d:.8,w:.014});fx.puff(v2.set(x,.1,z),5,{r:.5,s:.7,sp:1.8,d:1,al:.5});for(let i=0;i<3;i++){const a=Math.random()*6.28;fx.chips(v0,4,v1.set(Math.sin(a),0,Math.cos(a)),5)}}
    pop((n>=5?'チェックメイト':n>=3?`${n}${TAI}まとめて`:n===2?`2${TAI}まとめて`:'チェック')+`<small class="ps">${POSE[Math.min(n,5)-1]}</small><small class="sc">＋${e.sc.toLocaleString()}</small>`,p.cine?'mate':'kime');break}
  case'order':au.se.order();ordHud();$('ord').classList.add('hit');break;
  case'tut':if(e.n===1)tip(`${ATK} ボタンで ${rb('駒','こま')}を たたいて ヒビを ${rb('入','い')}れよう`);else if(e.n===2)tip(`${rb('敵','てき')}が <b>キラッ</b>と ${rb('光','ひか')}ったら ${PAR}`);else if(e.n===3)tip(`${rb('金色','きんいろ')}の ヒビが そろった。${KIME} で ${rb('仕上','しあ')}げ`);else{learned=true;tip('',false)}$('hud').dataset.t=e.n;$('skip').hidden=!e.n;break;
  case'down':au.music.slow(true);contT=10;$('cont').hidden=false;$('hud').classList.add('off');break;
  case'cont':au.se.cloth();man.flare(-6);$('hud').classList.remove('off');break;
  case'win':au.music.level(.15);endT=4.2;p.yaw=0;$('hud').classList.add('off');tip('',false);setTimeout(()=>{if(S.phase==='win')au.se.open()},1780);break;
 }}S.ev.length=0}
man.tipW=V();
function hud(real){const p=S.p,n=S.cracked().length;let h='';if(hud.hp!==p.hp){hud.hp=p.hp;for(let i=0;i<CFG.hero.hp;i++)h+=`<svg class="${i<p.hp?'':'x'}"><use href="#i-tie"/></svg>`;$('hp').innerHTML=h}
  if(hud.sc!==S.score){hud.s=(hud.s||0)+(S.score-(hud.s||0))*ex(9,real);if(Math.abs(hud.s-S.score)<3){hud.s=S.score;hud.sc=S.score}$('score').textContent=Math.round(hud.s).toLocaleString()}
  if(hud.n!==n){hud.n=n;$('bK').classList.toggle('rdy',n>0);$('kn').textContent=n||''}
  if(hud.of!==(S.order&&S.order.fail)){hud.of=S.order&&S.order.fail;ordHud()}
  const wn=S.E.some(e=>e.cued&&(e.st==='wind'||e.st==='strike')&&S.inRed(e))&&p.act!=='par';if(wn!==warnOn){warnOn=wn;$('bP').classList.toggle('now',wn)}const cn=p.cnt>0;if(cn!==cntOn){cntOn=cn;$('bA').classList.toggle('now',cn)}
  if(tipT>0){tipT-=real;if(tipT<=0&&!S.tutor)tip('',false)}
  if(contT>0&&S.phase==='down'){contT-=real;$('cN').textContent=Math.max(0,Math.ceil(contT));if(contT<=0){$('cont').hidden=true;result()}}
  if(endT>0){endT-=real;if(endT<=0)result()}
  if(!n&&S.world>0)noK=0;}
const RT=['まだまだ、これから。','なかなかの みのこなし。','ななめ うえの できばえ。','どっしり、かっこいい。','うつくしい。ほぼ かんぺき。','ふりかえる ひつようも ない。'];
function result(){mode='end';const s=S.st,r=S.phase==='win'?rankOf(S.score):Math.min(1,rankOf(S.score)),nb=S.score>best[lv];const nx=CFG.ranks[r+1];if(nb)best[lv]=S.score;$('eR').textContent=CFG.ranks[r][0];$('eS').innerHTML=S.score.toLocaleString()+(nb?`<em>さいこう！</em>`:'');$('eC').textContent=RT[r];
  $('eL').innerHTML=[[`まとめて ${rb('砕','くだ')}いた`,`${s.max}${TAI}`],[`カサで ふせいだ`,`${s.parry}${rb('回','かい')}`],[`${rb('注文','ちゅうもん')}`,`${s.orders} / ${CFG.waves.length}`],[`くらった`,`${s.taken}${rb('回','かい')}`]].map(a=>`<li><span>${a[0]}</span><b>${a[1]}</b></li>`).join('');
  $('eN').innerHTML=nx&&S.phase==='win'?`つぎの ${nx[0]}まで あと <b>${(nx[1]-S.score).toLocaleString()}</b>`:`むずかしさ：${['かんたん','ふつう','ほんき'][lv]}`;$('end').hidden=false;$('hud').classList.add('off')}
// ---- 1こま ----
const pv=V();let foot=0;
function visuals(dt,real){
  const p=S.p,wd=dt*S.world;const mv=!p.act;const ac=1/Math.max(real,.004);const sy=Math.sin(p.yaw),cy=Math.cos(p.yaw),axw=(p.vx-pv.x)*ac,azw=(p.vz-pv.z)*ac;pv.set(p.vx,0,p.vz);const ax=cl(axw*cy-azw*sy,-40,40)*.12,az=cl(axw*sy+azw*cy,-40,40)*.12;
  man.root.position.set(p.x,0,p.z);man.root.rotation.y=p.yaw+(p.act==='atk'&&p.n===3?6.2832*(u=>u*u*(3-2*u))(cl((p.t-.05)/.30)):0);
  // カサの 太い軌跡
  if(p.act==='atk'&&arcId!==p.id&&p.t>CFG.atk.step[p.n].hit-[.05,.05,.03,.10][p.n]){arcId=p.id;const x=p.x,z=p.z,y=p.yaw;if(p.n===0)fx.arc(x,1.25,z,y,-.34,2.0,.30,WARM,1);else if(p.n===1)fx.arc(x,1.30,z,y,-.42,2.05,.32,WARM,-1,.42);else if(p.n===3){fx.arc(x,1.15,z,y,0,2.7,.34,GOLD,1);fx.arc(x,1.15,z,y+Math.PI,0,2.7,.34,GOLD,1);fx.puff(v0.set(x,.06,z),18,{r:1.6,s:.55,sp:2.8,d:.6,al:.55})}
    else{const s=Math.sin(y),c=Math.cos(y);fx.arc(x,1.1,z,y,-.15,2.25,.34,WARM,1,1.15);fx.puff(v0.set(x+s*.8,.06,z+c*.8),5,{r:.3,s:.5,sp:1.6,d:.45,al:.5});fx.spark(v1.set(x+s*2.3,1.24,z+c*2.3),7,3,WARM,{dir:v2.set(s,0,c),k:2,d:.25,w:.008})}}
  if(p.act==='kime'&&p.t>.55||S.phase==='win'&&p.t>.7)man.mess=0;
  let a={atk:'a'+p.n,par:'pr',pok:'ps',hit:'hit',down:'down',win:'win',kime:p.ges}[p.act]||null,t=p.t,ct;
  // キメ：ポーズを 決めて 止まる（ためる）→ 砕ける → しばらく そのまま
  if(p.act==='kime'){const s=CFG.kime.snap+1.2;t=p.t<.62?p.t:p.t<s?.62:.62+(p.t-s)}
  if(p.act==='down')ct=p.t*1.3;
  if(a==='a2'){const{hit:h,d}=CFG.atk.step[2];ct=t<h?.12+t/h*.45:t<h+.24?.57+(t-h)/.24*.2:.77+(t-h-.24)/(d-h-.24)*.45}const act2=S.stop>0?0:dt;
  if(!a&&p.idle>3.5&&mode==='play'){const c=Math.floor((p.idle-3.5)/5),u=(p.idle-3.5)%5;if(u<1.1){a=['specs','cuff','dust'][c%3];t=u}}
  if(mode==='how'){const u=time%6.5;if(u>2&&u<3.1){a=['specs','cuff','tie'][Math.floor(time/6.5)%3];t=u-2}}
  man.pose(a,t,mv?p.speed:0,p.act?p.id:9999,act2,{ax,az,time,ct,fade:p.act==='atk'?(p.n===3?.03:.05):p.act==='par'?.04:a&&!p.act?.2:p.act==='kime'?.14:undefined});man.tipW.copy(man.tip);
  if(mv&&p.speed>.6&&mode==='play'){foot+=dt*(p.speed>1.9?p.speed*.86:p.speed*1.55);if(foot>1){foot-=1;au.se.foot(p.speed/5);if(p.speed>3)fx.spark(v0.set(p.x,.03,p.z),1,1,WARM,{d:.25,w:.008})}}
  // 傘の あと
  if(p.act==='atk'&&p.t<CFG.atk.step[p.n].hit+.10&&S.stop<=0){trail.push([man.grip.clone(),man.tip.clone(),time]);}else if(trail.length&&time-trail[0][2]>.12)trail.shift();
  for(let i=1;i<trail.length;i++){const k=i/trail.length;for(let j=0;j<4;j++){const w=.55+j*.15;v0.lerpVectors(trail[i-1][0],trail[i-1][1],w);v1.lerpVectors(trail[i][0],trail[i][1],w);fx.frame.push([v0.clone(),v1.clone(),WARM,.012+.010*j,k*k*(.25+j*.28)*1.5])}}
  // 駒
  for(const q of pool){const e=q.e;if(!e)continue;const U=q.U;U.uTm.value=time;if(!S.E.includes(e)){q.e=null;q.root.visible=false;continue}
    if(e.st==='broken'){const t=Math.max(0,e.t-e.delay);if(!q.br&&t>0){q.br=1;U.uP.value=4.2+Math.random()*1.5;v0.set(e.hx||0,.5,e.hz||1);U.uO.value.set(0,.55,.5);U.uP.value=3.0+Math.random()*1.2;q.root.visible=true;if(q.stage){q.root.position.set(q.stage.x,0,q.stage.z);q.root.rotation.y=q.stage.yaw}q.mesh.rotation.set(0,0,0);q.mesh.scale.setScalar(1)}U.uT.value=t;U.uA.value=1;U.uN.value=p.act==='kime'&&p.cine?Math.hypot(cam.position.x-p.x,cam.position.z-p.z)-.25:0; // キメの間は おじさんの手前の かけらを 消す
      U.uG.value*=Math.exp(-1.2*dt);U.uF.value=Math.max(0,.9-t*7)*(t>0?1:0);U.uR.value=0;if(e.t>3.4){q.root.visible=false}continue}
    {const hx=e.x-p.x,hz=e.z-p.z,hd=mode==='play'&&p.act!=='kime'&&hz>.35&&hz<(q.kind==='knight'?3.2:1.9)&&Math.abs(hx-hz*(cam.position.x-p.x)/Math.max(3,cam.position.z-p.z))<.95;U.uA.value+=((hd?.34:1)-U.uA.value)*ex(10,real)}q.br=0;U.uN.value=0;U.uT.value=0;let y=e.y;if(e.st==='spawn'){const u=cl(e.t/.55);y=(1-u*u)*7}{const k=Math.exp(-11*real);q.kx=(q.kx||0)*k;q.kz=(q.kz||0)*k}const g=p.act==='kime'&&p.cine?q.stage:null;if(g){q.root.position.set(g.x,0,g.z);q.root.rotation.y=g.yaw}else q.root.position.set(e.x+q.kx,y,e.z+q.kz);
    q.root.visible=!(p.act==='kime'&&p.cine&&!g); // キメの間は 砕けない駒を かくす
    if(!(p.act==='kime'&&p.cine&&q.stage))q.root.rotation.y=e.yaw;
    const tk=e.dmg/e.hp;q.k+=(tk-q.k)*ex(14,real);q.g+=((e.full?1:.25*tk)-q.g)*ex(8,real);U.uK.value=e.full?1:q.k*.8;U.uG.value=q.g;U.uF.value=e.flash*e.flash;
    // たたかれた傾き、予備動作
    q.c=(q.c||0)*Math.exp(-4*real);U.uC.value=Math.max(q.c,e.cued&&(e.st==='wind'||e.st==='strike')?.3:0);
    // たたかれた傾き、予備動作。ポーンは のけぞって 頭から たたきつける。ナイトは 前足を上げて ふみつける
    let lean=0,sq=0,fast=16;const pw=e.kind==='pawn';q.sq=(q.sq||0)*Math.exp(-9*wd);
    if(e.st==='wind'){const u=cl(e.t/(e.c.wind));lean=pw?-.55*Math.sin(Math.min(1,u*1.25)*1.57):-.62*Math.sin(Math.min(1,u*1.3)*1.57);sq=.06*u;U.uR.value+=(.8+.2*Math.sin(time*22)-U.uR.value)*ex(12,real)}
    else{if(e.st==='strike'){const u=cl(e.t/e.c.hit);lean=pw?(e.mid?.62:-.55+1.95*u*u*u):-.62+1.45*u*u;fast=45}else if(e.st==='rec'){lean=pw?(e.t<.24?1.38:0):(e.t<.3?.7:0);fast=e.t<.3?45:9}U.uR.value*=Math.exp(-8*real)}
    if(e.st==='hop')lean=.16*Math.sin(cl(e.t/e.d)*Math.PI);if(e.st==='stag')lean=Math.sin(e.t*13)*.12*Math.max(0,1-e.t/e.d);
    if(e.mid&&e.st==='strike'&&S.world>0){fx.puff(v0.set(e.x,.05,e.z),1,{r:.3,s:.55,sp:.6,d:.5,al:.6});fx.spark(v0.set(e.x,.06,e.z),3,3.5,GOLD,{d:.25,w:.010})}
    q.ln=(q.ln||0)+(lean-(q.ln||0))*ex(fast,real);const m=q.mesh,la=e.tiltA-e.yaw,ti=e.tilt;m.rotation.set(q.ln+Math.cos(la)*ti,0,-Math.sin(la)*ti);const jit=(e.st==='wind'?Math.sin(time*55)*.028*cl(e.t/e.c.wind):0)+(e.full&&S.world>.5?Math.sin(time*40+e.id)*.008:0);const th=cl(q.ln,-.8,1.5),R0=e.c.r*.9;m.position.set(jit,R0*Math.abs(Math.sin(th)),R0*(th>0?1:-1)*(1-Math.cos(th)));const s=sq+q.sq;m.scale.set(1+s*.5,1-s,1+s*.5);
    if(e.full&&Math.random()<real*7)fx.spark(v0.set(e.x+(Math.random()-.5)*.6,.4+Math.random(),e.z+(Math.random()-.5)*.6),1,.7,GOLD,{g:-1.4,d:.8,w:.012})}
  // 赤いマス
  let i=0;for(const e of S.E){if(p.act==='kime'||!e.red.length||e.st!=='wind'&&e.st!=='strike')continue;const u=e.st==='strike'?1:cl(e.t/.12),cu=e.cued?.65+.35*Math.cos(time*40):0;const put=(r,m,k)=>{const q=st.tiles[i++];if(!q)return;q.visible=true;q.position.x=cx(r[0]);q.position.z=cx(r[1]);const U=q.material.uniforms;U.u.value=u*(m?1:.7);U.m.value=cu;U.k.value=k};e.red.forEach((r,j)=>put(r,j===0||e.kind==='knight'?1:0,0));if(e.path)for(const r of e.path)if(!e.red.some(q=>q[0]===r[0]&&q[1]===r[1]))put(r,0,1)}for(;i<st.tiles.length;i++)st.tiles[i].visible=false;
  st.key.position.set(p.x*.3-6,10,p.z*.3+5);st.key.target.position.set(p.x*.3,0,p.z*.3);st.sh.uniforms.t.value=time;
  if(S.phase==='win'&&p.t>1.2&&Math.random()<real*26)fx.spark(v0.set(p.x+(Math.random()-.5)*7,4.5,p.z+(Math.random()-.6)*6),1,.3,Math.random()<.5?GOLD:WARM,{g:2.2,d:2.4,w:.016,dr:.4});
  if(!p.act||p.act!=='kime')$('hud').classList.remove('cine');if(S.slow<=0&&S.phase==='play')au.music.slow(false)}
function decay(real){const U=post.U;whiteF*=Math.exp(-7*real);hurtF*=Math.exp(-4*real);wob*=Math.exp(-5*real);U.uS.value+=((bw?.88:0)-U.uS.value)*ex(bw?16:9,real)}
function draw(){const U=post.U;U.uW.value=wob;U.uH.value=hurtF*.8+(S.phase==='down'?.35:0);U.uF.value=whiteF;U.uT.value=time%7;U.uV.value=.75;R.setRenderTarget(post.A);R.render(scene,cam);post.run()}
function step(real){const run=mode==='play'&&!paused&&!rot;time+=real;let dt=real;if(run){feed();S.step(dt)}else if(mode==='end'){S.p.t+=real}events();
  if(run)au.music.level(cl(.2+S.cracked().length*.17+S.chain*.05));visuals(run?dt:mode==='play'?0:dt,real);if(!paused||mode!=='play')fx.update(run?dt*Math.max(S.world,.25)*(S.world===0?0:1):dt,real,cam);decay(real);camera(real);if(mode==='play')hud(paused?0:real);frames++}
let last=0,acc=0,cnt=0;
function loop(t){requestAnimationFrame(loop);const d=(t-last)/1000;last=t;if(manual||document.hidden||d>1)return;const real=Math.min(d,1/30);step(real);draw(real);
  if(mode==='play'&&!paused&&!qs.has('q')){acc+=d;cnt++;if(cnt>=90){if(acc/cnt>1/40&&tier<2){tier++;fit()}acc=cnt=0}}}
// ---- 画面の ながれ ----
function setLv(i){lv=i;[...$('lv').children].forEach((b,k)=>b.classList.toggle('on',k===i))}[...$('lv').children].forEach((b,i)=>b.addEventListener('click',()=>{au.unlock();au.se.ui();setLv(i)}));setLv(1);
function clear(){man.mess=0;arcId=-1;fk=0;for(const q of pool){q.e=null;q.stage=null;q.root.visible=false}fx.clear();trail=[];bw=0;hud.hp=hud.sc=hud.n=hud.of=-1;hud.s=0;contT=endT=0;tip('',false);tipT=0;$('ord').hidden=true;$('hud').classList.remove('cine');$('pop').className=''}
function openHow(p=false){paused=p;$('how').hidden=false;$('lvR').hidden=p;$('start').textContent=p?'つづける':'はじめる';$('hud').classList.add('off');if(!p){mode='how';S=makeSim(1);S.phase='idle';S.p.yaw=S.p.face=0;clear();C.cut=true}au.suspend(p)}
function begin(){au.unlock();au.se.ui();$('how').hidden=$('end').hidden=$('cont').hidden=true;$('hud').classList.remove('off');if(paused){paused=false;au.suspend(false);return}clear();S=makeSim(lv,seed++,{tutor:!learned});S.p.yaw=PI_;S.p.face=PI_;mode='play';$('skip').hidden=learned;$('hud').dataset.t=0;au.music.slow(false);au.music.start();C.cut=true}const PI_=Math.PI;
$('start').addEventListener('click',begin);$('again').addEventListener('click',begin);$('back').addEventListener('click',()=>{$('end').hidden=true;au.music.stop();openHow()});$('help').addEventListener('click',()=>{if(mode==='play'&&S.phase==='play')openHow(true)});$('skip').addEventListener('click',()=>S.skip());
$('snd').addEventListener('click',()=>{au.unlock();au.setOn(!au.isOn());$('snd').classList.toggle('mute',!au.isOn())});$('cY').addEventListener('click',()=>{$('cont').hidden=true;contT=0;S.cont()});
document.addEventListener('visibilitychange',()=>{au.suspend(document.hidden||paused)});addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));
fit();openHow();$('load').hidden=true;
// テスト用。駒の位置は sim.js の i,j（マスの番号）が元で、x,z は そこから計算している
window.__game={get state(){return{mode,phase:S.phase,score:S.score,hp:S.p.hp,wave:S.wave,cracked:S.cracked().length,act:S.p.act,paused,tier}},get entities(){return S.E},get S(){return S},get frames(){return frames},camera:cam,man,fx,C,CFG,R,pool,
  api:{tick(n=1,dt=1/60){manual=true;for(let i=0;i<n;i++)step(dt)},draw(){draw(1/60)},auto(){manual=false},input(o){tst=o},press(k){S.input[FL[k]]=true},begin,setLv,learn(v=true){learned=v},result,set(s){S=s}}};
requestAnimationFrame(loop);
