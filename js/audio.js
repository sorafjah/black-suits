// 音はすべて その場で合成
let X=null,out,mus,mf,sfx,nb,on=true,intens=0,playing=false,slow=false,next=0,step=0,tm=null;
const mt=n=>440*Math.pow(2,(n-69)/12);
export function unlock(){if(!X){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;X=new C();const c=X.createDynamicsCompressor();c.threshold.value=-15;c.ratio.value=5;c.attack.value=.003;c.release.value=.18;out=X.createGain();out.gain.value=on?.85:0;c.connect(out);out.connect(X.destination);
    mus=X.createGain();mus.gain.value=.5;mf=X.createBiquadFilter();mf.type='lowpass';mf.frequency.value=16000;mus.connect(mf);mf.connect(c);sfx=X.createGain();sfx.gain.value=.95;sfx.connect(c);
    nb=X.createBuffer(1,X.sampleRate*1.5,X.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // 響き
    const ir=X.createBuffer(2,X.sampleRate*2.0,X.sampleRate);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.4)}
    rev=X.createConvolver();rev.buffer=ir;const rg=X.createGain();rg.gain.value=.42;rev.connect(rg);rg.connect(c);tm=setInterval(sched,60)}
  if(X.state!=='running')X.resume()}
let rev;
export const setOn=v=>{on=v;if(out)out.gain.setTargetAtTime(v?.85:0,X.currentTime,.02)},isOn=()=>on,suspend=h=>{if(X)h?X.suspend():X.resume()};
const env=(g,t,a,v,d,s=0)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(Math.max(.0001,s),t+a+d)};
function osc(ty,f0,f1,t,d,v,o={}){if(!X)return;const q=X.createOscillator(),g=X.createGain();q.type=ty;q.frequency.setValueAtTime(f0,t);if(f1!==f0)q.frequency.exponentialRampToValueAtTime(Math.max(10,f1),t+(o.sw||d));env(g,t,o.a||.002,v,d);let n=q;if(o.lp){const f=X.createBiquadFilter();f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(o.lp2,t+d);f.Q.value=o.q||.7;q.connect(f);n=f}n.connect(g);g.connect(o.to||sfx);if(o.rv){const r=X.createGain();r.gain.value=o.rv;g.connect(r);r.connect(rev)}q.start(t);q.stop(t+d+.08);return q}
function noi(t,d,v,ty,f0,f1,o={}){if(!X)return;const s=X.createBufferSource(),f=X.createBiquadFilter(),g=X.createGain();s.buffer=nb;s.playbackRate.value=o.r||1;f.type=ty;f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+d);f.Q.value=o.q||.8;env(g,t,o.a||.001,v,d);s.connect(f);f.connect(g);g.connect(o.to||sfx);if(o.rv){const r=X.createGain();r.gain.value=o.rv;g.connect(r);r.connect(rev)}s.start(t,Math.random()*.8);s.stop(t+d+.05)}
const T=()=>X?X.currentTime:0,R=(a,b)=>a+Math.random()*(b-a);
export const se={
  swing(n){if(!X)return;noi(T(),.15+.05*n,.30,'bandpass',500,2800-n*300,{q:1.3,a:.05})},
  // 石に当たる：かたい音＋石の鳴り
  hit(n,b){if(!X)return;const t=T(),f=R(.94,1.06)*(b?.7:1);noi(t,.05,.6,'highpass',1800,1200);noi(t,.12+.05*n,.6,'lowpass',2600*f,300,{rv:.4});osc('sine',(170-n*18)*f,46,t,.16+.06*n,.8);for(const[k,v,d]of[[1,.16,.16],[2.32,.10,.11],[4.1,.05,.07]])osc('triangle',620*f*k,600*f*k,t,d,v,{rv:.5});if(n===2)osc('sine',72,30,t,.4,.7)},
  // カサが当たった重み（低い どすん）
  heavy(n){if(!X)return;const t=T();osc('sine',n>1?95:135,30,t,n>1?.42:.2,n>1?.95:.6);noi(t,n>1?.3:.12,n>1?.55:.3,'lowpass',n>1?2000:1500,90,{rv:.7})},
  cue(){if(!X)return;const t=T();for(const[k,v]of[[1,.17],[1.5,.10],[2.99,.05]])osc('sine',1760*k,1760*k,t,.26,v,{rv:.7})},
  block(){if(!X)return;const t=T();osc('sine',170,60,t,.16,.7);noi(t,.09,.55,'bandpass',1500,500,{q:.7,rv:.4});osc('triangle',740,720,t,.18,.12,{rv:.6})},
  march(n){if(!X)return;const t=T(),v=Math.min(1,.45+n*.12);osc('sine',82,30,t,.3,v);noi(t,.18,.4*v,'lowpass',700,80,{rv:.8})},
  full(n){if(!X)return;const t=T(),b=74+[0,3,5,7,10,12,15,17][Math.min(7,n-1)];noi(t,.10,.3,'highpass',3500,6000);[0,7,12].forEach((k,i)=>osc('sine',mt(b+k),mt(b+k),t+.03+i*.05,.9,.10,{rv:1.2}))},
  open(){if(!X)return;const t=T();noi(t,.07,.75,'lowpass',1700,500,{rv:.4});noi(t+.01,.16,.35,'bandpass',900,2600,{q:.8});osc('sine',150,70,t,.1,.5)},
  parry(j,n){if(!X)return;const t=T(),b=mt(76+Math.min(n,8));osc('sine',110,40,t,.35,.9);noi(t,.08,.7,'highpass',2500,4000,{rv:.7});for(const[k,v]of[[1,.17],[2.76,.10],[5.4,.06]])osc('sine',b*k,b*k*.998,t,j?1.3:.7,v,{rv:1.3});if(j){osc('sine',900,60,t,.6,.4,{sw:.5});osc('sine',b*1.5,b*1.5,t+.05,1.2,.10,{rv:1.4})}},
  warn(k,d){if(!X)return;const t=T();osc('sine',k?330:520,k?440:700,t,.18,.13,{rv:.6});osc('triangle',k?165:260,k?220:350,t,d,.05,{a:d*.8,lp:1200})},
  lunge(){if(!X)return;noi(T(),.18,.38,'bandpass',500,1900,{q:1,a:.04})},
  thud(k){if(!X)return;const t=T();osc('sine',105,34,t,.1+.25*k,.5*k+.1);noi(t,.08+.15*k,.28*k+.04,'lowpass',900,110,{rv:k*.6});osc('triangle',R(380,460),360,t,.05,.10*k)},
  land(){if(!X)return;const t=T();osc('sine',90,28,t,.5,1);noi(t,.35,.6,'lowpass',1100,80,{rv:1})},
  hurt(){if(!X)return;const t=T();osc('sawtooth',190,60,t,.22,.3,{lp:800});noi(t,.18,.55,'lowpass',1600,200);osc('sine',90,34,t,.3,.8)},
  hush(){if(!X)return;const t=T();noi(t,.5,.25,'bandpass',4200,300,{q:.7,rv:.8});osc('sine',240,45,t,.5,.4)},
  cloth(){if(!X)return;const t=T();noi(t,.09,.20,'bandpass',2600,4200,{q:.7,a:.03});noi(t+.12,.07,.12,'bandpass',3200,2200,{q:.7,a:.02})},
  snap(){if(!X)return;const t=T();noi(t,.035,.7,'highpass',1700,2500,{rv:.5});noi(t+.02,.07,.35,'bandpass',2400,900,{q:.8});osc('sine',210,90,t,.05,.4)},
  shatter(n,big){if(!X)return;const t=T();osc('sine',big?80:120,26,t,big?1.2:.5,1);noi(t,big?.8:.4,.8,'lowpass',big?3200:2600,160,{rv:1.1});noi(t,.25,.4,'highpass',3000,5000);const N=Math.min(34,10+n*4);for(let i=0;i<N;i++){const s=t+.03+Math.pow(Math.random(),1.6)*(.5+n*.14),f=R(500,2600);osc('triangle',f,f*.97,s,R(.04,.13),R(.03,.10),{rv:.5});if(i%2)noi(s,.04,R(.05,.16),'bandpass',R(900,3500),700,{q:1.5})}if(big)[50,57,62,65,69].forEach((k,i)=>osc('sawtooth',mt(k),mt(k),t+.02,1.8,.05,{lp:2600,lp2:300,rv:1}))},
  no(){if(!X)return;osc('sine',240,200,T(),.12,.12)},ui(){if(!X)return;osc('sine',880,1180,T(),.08,.12)},
  order(){if(!X)return;const t=T();[74,78,81,86].forEach((k,i)=>osc('triangle',mt(k),mt(k),t+i*.07,.5,.12,{rv:.9}))},
  wave(){if(!X)return;const t=T();osc('sine',mt(38),mt(38),t,1.4,.5,{rv:.6});osc('sine',mt(50)*1.003,mt(50),t,1.6,.18,{rv:1});osc('sine',mt(57)*2.01,mt(57)*2,t,1,.05,{rv:1})},
  foot(r){if(!X)return;const t=T();noi(t,.035,.05+.05*r,'bandpass',R(1300,1700),700,{q:1.2,rv:.5});osc('sine',R(150,180),80,t,.04,.08+.05*r)},
};
// ---- 曲：ウォーキングベースの 渋いジャズ。駒を ためるほど 厚くなる ----
export const music={start(){if(!X)return;if(!playing){next=X.currentTime+.08;step=0}playing=true;mus.gain.setTargetAtTime(.5,X.currentTime,.1)},stop(){playing=false},level(v){intens=v},
  duck(v){if(!X)return;const t=X.currentTime;mus.gain.cancelScheduledValues(t);mus.gain.setTargetAtTime(v?.0001:.5,t,v?.03:.02)},hit(d=.42){if(!X||!playing)return;step=Math.ceil(step/64)*64;next=X.currentTime+d;music.duck(false)},
  slow(v){if(!X||slow===v)return;slow=v;mf.frequency.cancelScheduledValues(X.currentTime);mf.frequency.setTargetAtTime(v?320:16000,X.currentTime,v?.03:.12)}};
const CH=[[50,[60,65,69,76]],[43,[59,65,69,74]],[48,[59,64,67,74]],[45,[61,67,70,77]]],WK=[[0,3,7,9],[0,4,7,10],[0,4,7,11],[0,4,7,1]];
function sched(){if(!X||!playing||X.state!=='running')return;if(next<X.currentTime-.3)next=X.currentTime+.05;const s=60/112/4;
  while(next<X.currentTime+.17){const i=step%16,bar=Math.floor(step/16),c=bar%4,t=next+(i%4===2?s*.62:0),[r,ch]=CH[c],L=intens;
    if(i%4===0){const n=r-12+WK[c][i/4]+(bar%8>3&&i===8?12:0);osc('triangle',mt(n),mt(n)*.995,t,s*3.7,.52,{to:mus,lp:800,lp2:220});osc('sine',mt(n),mt(n),t,s*3.4,.34,{to:mus});noi(t,.02,.05,'bandpass',1400,900,{to:mus})}
    if(i===14&&bar%2)osc('triangle',mt(CH[(bar+1)%4][0]-13),mt(CH[(bar+1)%4][0]-13),t,s*1.6,.34,{to:mus,lp:700,lp2:220});
    if(i%4===0||i%8===6)noi(t,.16,i%8===4?.085:.055,'highpass',6500,8500,{to:mus,a:.004});if(i%8===4)noi(t,.16,.10,'bandpass',2600,3400,{to:mus,q:.5,a:.03});
    if(i===6||(i===0&&bar%4===0)||(L>.35&&i===12&&bar%2))for(const n of ch)osc('sine',mt(n),mt(n),t,.85,.050,{to:mus,rv:.6}),osc('triangle',mt(n)*2.002,mt(n)*2,t,.25,.012,{to:mus});
    if(L>.3&&(i===0||i===10)){osc('sine',120,42,t,.18,.6,{to:mus})}if(L>.3&&(i===4||i===12)){noi(t,.13,.22,'bandpass',1900,1500,{to:mus,q:.6,rv:.3});osc('triangle',200,150,t,.08,.18,{to:mus})}
    if(L>.55&&i%2===0)noi(t,.03,.07,'highpass',8500,9000,{to:mus});
    if(L>.65&&(bar%4===3?[2,6,12]:[6,14]).includes(i))for(const n of ch.slice(1))osc('sawtooth',mt(n),mt(n)*1.004,t,.17,.045,{to:mus,lp:900,lp2:3000,q:1.4,rv:.5,a:.015});
    if(bar%8>=4&&[0,3,6,10].includes(i)&&(bar+i)%3){const n=ch[(i*2+bar)%4]+12;osc('triangle',mt(n),mt(n)*.997,t,.42,.055,{to:mus,lp:1900,rv:1,a:.02})}
    next+=s;step++}}
