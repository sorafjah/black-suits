// 夕方の大広間に うかぶ 大きなチェス盤
import * as T from 'three';
import {CFG} from './cfg.js?v=2026-12-29a';
import {QUEEN,latheOf} from './pieces.js?v=2026-12-29a';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const FOG=0x577277;
function marble(s,N){ // N×N マスの 石もよう
  const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d'),q=s/N;let r=5;const R=()=>{r=r*16807%2147483647;return r/2147483647};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const w=(i+j)%2===0,x=i*q,y=j*q;g.save();g.beginPath();g.rect(x,y,q,q);g.clip();const b=R()*8-4;g.fillStyle=w?`rgb(${176+b},${164+b},${144+b})`:`rgb(${50+b},${66+b},${72+b})`;g.fillRect(x,y,q,q);
    for(let k=0;k<26;k++){g.fillStyle=w?`rgba(${R()<.5?'255,250,240':'160,150,138'},.07)`:`rgba(${R()<.5?'130,150,156':'34,44,50'},.10)`;g.beginPath();g.ellipse(x+R()*q,y+R()*q,q*(.05+R()*.22),q*(.03+R()*.10),R()*3,0,7);g.fill()}
    for(let k=0;k<7;k++){g.strokeStyle=w?`rgba(118,108,100,${.10+R()*.22})`:`rgba(196,208,208,${.08+R()*.22})`;g.lineWidth=q*(.003+R()*.008);let px=x+R()*q,py=y+R()*q,a=R()*6.3;g.beginPath();g.moveTo(px,py);for(let t=0;t<14;t++){a+=(R()-.5)*.9;px+=Math.cos(a)*q*.08;py+=Math.sin(a)*q*.08;g.lineTo(px,py)}g.stroke()}
    g.strokeStyle='rgba(20,22,24,.55)';g.lineWidth=q*.012;g.strokeRect(x,y,q,q);g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export function buildStage(scene,R){
  scene.fog=new T.Fog(FOG,16,62);scene.background=new T.Color(FOG);
  const S=CFG.board.n*CFG.board.tile,tx=marble(2048,4);tx.repeat.set(2,2);
  const top=new T.Mesh(new T.PlaneGeometry(S,S),new T.MeshPhysicalMaterial({map:tx,roughness:.34,metalness:0,specularIntensity:.45,envMapIntensity:1.3}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;scene.add(top);
  const wood=new T.MeshStandardMaterial({color:0x23292c,roughness:.28,metalness:.1}),gold=new T.MeshStandardMaterial({color:0xc2924a,roughness:.28,metalness:1});
  const rim=(a,b,y,h,m)=>{const s=new T.Shape();s.moveTo(-b,-b);s.lineTo(b,-b);s.lineTo(b,b);s.lineTo(-b,b);const k=new T.Path();k.moveTo(-a,-a);k.lineTo(-a,a);k.lineTo(a,a);k.lineTo(a,-a);s.holes.push(k);const q=new T.Mesh(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),m);q.rotation.x=-Math.PI/2;q.position.y=y;q.receiveShadow=true;scene.add(q)};
  const H=S/2;rim(H,H+.07,-.2,.215,gold);rim(H+.07,H+.95,-1.1,1.1,wood);rim(H+.95,H+1.02,-1.0,1.0,gold);rim(H+.4,H+1.5,-1.9,.8,wood);
  const fl=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x2c3f43,roughness:.62,envMapIntensity:.6}));fl.rotation.x=-Math.PI/2;fl.position.y=-1.9;scene.add(fl);
  // 空気：上が明るい もや
  const dome=new T.Mesh(new T.SphereGeometry(90,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=v.y;vec3 a=vec3(.095,.165,.18),b=vec3(.13,.20,.205),c=vec3(.40,.29,.16);vec3 k=mix(a,b,smoothstep(-.02,.45,h));float s=pow(max(0.,dot(v,normalize(vec3(-.55,.32,-.8)))),5.);k+=c*s*.75;gl_FragColor=vec4(k,1.);}'}));dome.renderOrder=-2;scene.add(dome);
  // 柱と 窓あかり
  const cp=[[0,-1.9],[1.15,-1.9],[1.15,-1.3],[.95,-1.2],[.98,-1.0],[.80,-.8],[.76,4],[.70,13],[.86,13.3],[1.05,13.8],[1.2,14.1],[1.2,14.6],[0,14.6]],cg=latheOf(cp,20),cm=new T.MeshStandardMaterial({color:0x73857f,roughness:.7}),N=26,col=new T.InstancedMesh(cg,cm,N),m=new T.Matrix4();
  for(let i=0;i<N;i++){const a=i/N*6.283+.12,r=21;col.setMatrixAt(i,m.makeTranslation(Math.sin(a)*r,0,Math.cos(a)*r))}col.frustumCulled=false;scene.add(col);
  const wm=new T.MeshBasicMaterial({color:new T.Color(.95,.72,.42),fog:false}),ws=new T.Shape();ws.moveTo(-1.5,0);ws.lineTo(1.5,0);ws.lineTo(1.5,8);ws.absarc(0,8,1.5,0,Math.PI);const wg=new T.ShapeGeometry(ws,10);const bar=new T.MeshBasicMaterial({color:0x5d6a64,fog:false});
  const sh=new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float t;void main(){float a=smoothstep(0.,.3,v.x)*smoothstep(1.,.7,v.x)*smoothstep(0.,.55,v.y);gl_FragColor=vec4(vec3(1.,.74,.42)*a*(.055+.01*sin(t*.6+v.x*5.)),1.);}'});
  for(let i=0;i<11;i++){const a=Math.PI+(i-5)*.2417+.0,r=26,g=new T.Group();g.position.set(Math.sin(a)*r,1.2,Math.cos(a)*r);g.lookAt(0,1.2,0);const w=new T.Mesh(wg,wm);g.add(w);for(const y of[2.4,5.2,8]){const b=new T.Mesh(new T.PlaneGeometry(3,.12),bar);b.position.set(0,y,.02);g.add(b)}const b=new T.Mesh(new T.PlaneGeometry(.12,9.4),bar);b.position.set(0,4.7,.02);g.add(b);scene.add(g);
    if(i<6&&i%2===0){const L=new T.Mesh(new T.PlaneGeometry(3.4,24),sh);L.position.set(Math.sin(a)*14,4.2,Math.cos(a)*14);L.lookAt(0,30,40);L.rotation.set(-.95,.45,.35);scene.add(L)}}
  // 盤の外に 眠る 大きな駒の影
  const qg=latheOf(QUEEN,24),qm=new T.MeshStandardMaterial({color:0x5b7071,roughness:.6});for(const[x,z,s,r]of[[-14,-13,3.6,0],[13.5,-14.5,4.1,0],[17,-2,3,.0],[-17.5,1,3.2,0]]){const q=new T.Mesh(qg,qm);q.position.set(x,-1.9,z);q.scale.setScalar(s);scene.add(q)}
  // 光
  const key=new T.DirectionalLight(0xffdcae,2.5);key.position.set(-6,10,5);key.castShadow=true;key.shadow.mapSize.set(1536,1536);Object.assign(key.shadow.camera,{left:-9.5,right:9.5,top:9.5,bottom:-9.5,near:1,far:28});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=3;scene.add(key,key.target);
  scene.add(new T.HemisphereLight(0xd4ecee,0x5a574e,.72));const rl=new T.DirectionalLight(0xffc98a,2.2);rl.position.set(-7,5,-9);scene.add(rl);const r2=new T.DirectionalLight(0xa8e4f0,1.5);r2.position.set(8,4,-7);scene.add(r2);
  // 映りこみ
  const es=new T.Scene();es.background=new T.Color(0x55686b);const pn=(x,y,z,w,h,c,k)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2}));q.position.set(x,y,z);q.lookAt(0,0,0);es.add(q)};pn(-6,5,-6,3,9,0xffd6a0,7);pn(0,6,-8,2,8,0xffe2ba,6);pn(6,5,-5,3,8,0xc8f0f8,4);pn(0,9,0,8,8,0xe6f4f4,1.3);pn(-7,3,5,3,6,0xffe8cc,3);const pm=new T.PMREMGenerator(R);scene.environment=pm.fromScene(es,.03).texture;scene.environmentIntensity=.42;pm.dispose();
  // 赤いマス＝次に 攻撃される場所。わくが マスに重なった時が 当たる時
  const tm=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{u:{value:0},m:{value:0},k:{value:0}},vertexShader:'varying vec2 v;void main(){v=(uv-.5)*2.4;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float u,m,k;void main(){float d=max(abs(v.x),abs(v.y));float a=0.;vec3 c=vec3(1.,.055,.02);float s=.47;a+=step(d,s)*(.26+.42*u*u);a+=smoothstep(.05,.0,abs(d-s+.03))*.85;if(k>.5)a*=.55+.45*step(.5,fract((v.x+v.y)*5.));float q=mix(1.16,s,u);float f=m*smoothstep(.035,.012,abs(d-q));c=mix(c,vec3(1.,.95,.86),f);a=max(a,f*(.5+.5*u));gl_FragColor=vec4(c*(1.+f*.8+u*.35),min(1.,a));}'});
  const TP=Array.from({length:26},(_,i)=>{const q=new T.Mesh(new T.PlaneGeometry(CFG.board.tile*2.4,CFG.board.tile*2.4),tm());q.rotation.x=-Math.PI/2;q.position.y=.012+i*.0004;q.visible=false;q.renderOrder=1;scene.add(q);return q});
  return{key,sh,tiles:TP}}
