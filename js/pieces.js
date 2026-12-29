// 大理石の駒。はじめから割れ目で分けておき、砕けるときは GPU で飛ばす
import * as T from 'three';
import {VERSION} from './cfg.js?v=2026-12-29d';
const NS=16,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let sd=7;const rnd=()=>{sd=sd*16807%2147483647;return sd/2147483647};
const lathe=(p,n=36)=>{const c=new T.CatmullRomCurve3(p.map(q=>V(q[0],q[1],0)),false,'centripetal');return new T.LatheGeometry(p.length>40?p.map(q=>new T.Vector2(...q)):p.map(q=>new T.Vector2(q[0],q[1])),n)};
// 角を少し丸めた ろくろの線
const round=(P,k=.35)=>{const o=[P[0]];for(let i=1;i<P.length-1;i++){const[a,b,c]=[P[i-1],P[i],P[i+1]],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(la,lc,.09)*k;const u=[b[0]+(a[0]-b[0])/la*r,b[1]+(a[1]-b[1])/la*r],w=[b[0]+(c[0]-b[0])/lc*r,b[1]+(c[1]-b[1])/lc*r];for(let t=0;t<=4;t++){const s=t/4;o.push([(1-s)**2*u[0]+2*s*(1-s)*b[0]+s*s*w[0],(1-s)**2*u[1]+2*s*(1-s)*b[1]+s*s*w[1]])}}o.push(P[P.length-1]);return o};
const BASE=[[0,0],[.56,0],[.58,.05],[.58,.15],[.50,.20],[.51,.26],[.44,.33]];
const arc=(cx,cy,r,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.sin(a)*r,cy-Math.cos(a)*r]});
const PAWN=[...round(BASE),[.34,.42],[.25,.56],[.195,.72],[.17,.86],[.165,.93],[.175,.98],[.31,1.01],[.33,1.04],[.31,1.075],[.20,1.10],...arc(0,1.35,.285,.72,Math.PI,16)];PAWN[PAWN.length-1][0]=0;
const KB=[...round([...BASE,[.42,.40],[.47,.44],[.47,.49],[.40,.52]]),[0,.53]];
export const QUEEN=[...round(BASE),[.33,.45],[.24,.70],[.18,1.1],[.165,1.5],[.18,1.62],[.32,1.66],[.33,1.70],[.21,1.76],[.22,1.86],[.30,2.12],[.33,2.18],[.24,2.20],[.10,2.26],[.09,2.34],[0,2.40]];
export const latheOf=(P,n=28)=>lathe(P,n);
function fracture(geo,h){
  const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position.array,N=g.attributes.normal.array,S=[];for(let i=0;i<NS;i++){const y=(i+.5)/NS*h,r=y<.4?.36:.16,a=i*2.4+rnd();S.push(V(Math.cos(a)*r*(.4+.6*rnd()),y+(rnd()-.5)*.1,Math.sin(a)*r*(.4+.6*rnd())))}
  const op=[],on=[],oc=[],or=[],oi=[],near=(x,y,z)=>{let b=0,d=1e9;for(let i=0;i<NS;i++){const s=S[i],q=(x-s.x)**2+(y-s.y)**2+(z-s.z)**2;if(q<d){d=q;b=i}}return b};const R=S.map(()=>[rnd(),rnd(),rnd(),rnd()]);
  const put=(v,n,k,i)=>{op.push(v[0],v[1],v[2]);on.push(n[0],n[1],n[2]);oc.push(S[k].x,S[k].y,S[k].z);or.push(...R[k]);oi.push(i)};
  const pl=(k,m)=>{const a=S[k],b=S[m];return[b.x-a.x,b.y-a.y,b.z-a.z,(b.lengthSq()-a.lengthSq())/2]};const PL=S.map((_,k)=>S.map((_,m)=>pl(k,m)));
  for(let t=0;t<P.length;t+=9){const tri=[0,3,6].map(o=>[P[t+o],P[t+o+1],P[t+o+2],N[t+o],N[t+o+1],N[t+o+2]]),q=tri.map(v=>near(v[0],v[1],v[2]));
    if(q[0]===q[1]&&q[1]===q[2]){for(const v of tri)put(v,v.slice(3),q[0],0);continue}
    for(let k=0;k<NS;k++){let poly=tri;const used=[];for(let m=0;m<NS&&poly.length;m++){if(m===k)continue;const[a,b,c,d]=PL[k][m],f=poly.map(v=>v[0]*a+v[1]*b+v[2]*c-d);if(f.every(x=>x<=0))continue;const o=[];used.push(m);for(let i=0;i<poly.length;i++){const j=(i+1)%poly.length;if(f[i]<=0)o.push(poly[i]);if(f[i]<=0!==f[j]<=0){const s=f[i]/(f[i]-f[j]);o.push(poly[i].map((x,z)=>x+(poly[j][z]-x)*s))}}poly=o}
      if(poly.length<3)continue;for(let i=1;i<poly.length-1;i++)for(const v of[poly[0],poly[i],poly[i+1]])put(v,v.slice(3),k,0);
      const s=[S[k].x*.5,S[k].y,S[k].z*.5];for(let i=0;i<poly.length;i++){const A=poly[i],B=poly[(i+1)%poly.length];if(used.some(m=>{const[a,b,c,d]=PL[k][m];return Math.abs(A[0]*a+A[1]*b+A[2]*c-d)<1e-5&&Math.abs(B[0]*a+B[1]*b+B[2]*c-d)<1e-5})){
          const u=[B[0]-s[0],B[1]-s[1],B[2]-s[2]],w=[A[0]-s[0],A[1]-s[1],A[2]-s[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);put(B,n,k,1);put(A,n,k,1);put(s,n,k,1)}}}}
  const o=new T.BufferGeometry(),F=(n,a,k)=>o.setAttribute(n,new T.Float32BufferAttribute(a,k));F('position',op,3);F('normal',on,3);F('aC',oc,3);F('aR',or,4);F('aI',oi,1);return{geo:o,S}}
const VH=`attribute vec3 aC;attribute vec4 aR;attribute float aI;varying vec3 vO;varying float vI;uniform float uT,uP;uniform vec3 uO;vec3 gP;
mat3 rotA(vec3 a,float t){float c=cos(t),s=sin(t),k=1.-c;return mat3(c+a.x*a.x*k,a.x*a.y*k+a.z*s,a.x*a.z*k-a.y*s,a.x*a.y*k-a.z*s,c+a.y*a.y*k,a.y*a.z*k+a.x*s,a.x*a.z*k+a.y*s,a.y*a.z*k-a.x*s,c+a.z*a.z*k);}
mat3 shard(vec3 p){vO=p;vI=aI;gP=p;if(uT<=0.){if(aI>.5)gP=vec3(0.,.02,0.);return mat3(1.);}float t=max(0.,uT-aR.w*.05);vec3 d=normalize(aC-uO+vec3(aR.x-.5,.2,aR.y-.5)*.5);vec3 v=d*uP*(.35+aR.x*.9);v.y=abs(v.y)*.5+1.2+aR.y*2.6;float r=.09;float tg=(v.y+sqrt(v.y*v.y+19.6*max(.01,aC.y-r)))/9.8;float a=min(t,tg);float e=max(0.,t-tg);float h=max(0.,sin(min(e*7.,3.1416)))*.12;vec3 c=aC+vec3(v.x,0.,v.z)*(a+(1.-exp(-4.*e))*.16);c.y=t<tg?aC.y+v.y*t-4.9*t*t:r+h;mat3 m=rotA(normalize(vec3(aR.y-.5,aR.z-.5,aR.w-.5)+.01),(a+(1.-exp(-5.*e))*.12)*(3.+9.*aR.z));gP=m*(p-aC)*(1.-smoothstep(1.7,2.5+aR.x,uT))+c;return m;}
`;
const FH=`varying vec3 vO;varying float vI;uniform vec3 uS[${NS}];uniform float uK,uG,uF,uR,uTm,uA,uN,uC;
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec2 crk(vec3 p){p+=(vec3(n3(p*9.),n3(p*9.+7.),n3(p*9.+13.))-.5)*.075;float a=9.,b=9.;float ia=0.,ib=0.;for(int i=0;i<${NS};i++){float d=distance(p,uS[i]);if(d<a){b=a;ib=ia;a=d;ia=float(i);}else if(d<b){b=d;ib=float(i);}}float h=fract(sin((ia+ib)*12.9+ia*ib*7.7)*437.5);return vec2(b-a,h);}
`;
export async function loadPieces(){
  const b=await(await fetch('model/knight.bin?v='+VERSION)).arrayBuffer(),u=new Uint32Array(b,0,2),pos=new Float32Array(b.slice(8,8+u[0]*12)),ix=new Uint16Array(b.slice(8+u[0]*12));const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(pos,3));hg.setIndex(new T.BufferAttribute(ix,1));hg.computeVertexNormals();
  const cat=(a,b)=>{const g=new T.BufferGeometry();for(const n of['position','normal']){const x=a.toNonIndexed().attributes[n].array,y=b.toNonIndexed().attributes[n].array,z=new Float32Array(x.length+y.length);z.set(x);z.set(y,x.length);g.setAttribute(n,new T.BufferAttribute(z,3))}return g};
  const G={pawn:fracture(lathe(PAWN),1.6),knight:fracture(cat(lathe(KB),hg),2.3)};
  return kind=>{const{geo,S}=G[kind],U={uT:{value:0},uP:{value:5},uO:{value:V(0,.8,0)},uS:{value:S},uK:{value:0},uG:{value:0},uF:{value:0},uR:{value:0},uTm:{value:0},uA:{value:1},uN:{value:0},uC:{value:0}};
    const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.24,metalness:0,envMapIntensity:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH).replace('#include <beginnormal_vertex>','mat3 sM=shard(position);vec3 objectNormal=sM*normal;').replace('#include <begin_vertex>','vec3 transformed=gP;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+FH).replace('#include <color_fragment>',`if(uA<.99&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>uA)discard;if(vViewPosition.z<uN)discard;vec3 q=vO*2.2;float w=n3(q*1.3)+.5*n3(q*3.1)+.25*n3(q*7.);float ve=1.-abs(sin(vO.y*3.1+vO.x*2.3+w*6.5));ve=smoothstep(.80,1.,ve);float v2=smoothstep(.9,1.,1.-abs(sin(vO.z*5.+vO.y*1.7+w*8.)));
        diffuseColor.rgb=mix(vec3(.76,.74,.70),vec3(.47,.48,.50),ve*.55+v2*.28);diffuseColor.rgb*=.93+.1*n3(vO*26.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.60,.56)*(.75+.4*n3(vO*30.)),vI);
        vec2 ck=crk(vO);float on=step(ck.y,uK*1.02)*step(.001,uK)*(1.-vI);float ln=on*(1.-smoothstep(.012,.026,ck.x)),hl=on*(1.-smoothstep(.0,.11,ck.x));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.10,.085,.07),vec3(.85,.52,.14),uG),ln);`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.85,vI);').replace('#include <emissivemap_fragment>',`float pu=.8+.2*sin(uTm*6.+vO.y*5.);totalEmissiveRadiance+=vec3(1.,.56,.12)*(ln*2.4+hl*hl*.55)*uG*pu;totalEmissiveRadiance+=vec3(1.,.93,.8)*uF*.55;totalEmissiveRadiance+=vec3(1.,.10,.04)*uR*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.)*1.1;totalEmissiveRadiance+=vec3(1.,.66,.22)*uC*(.22+2.2*pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.6));totalEmissiveRadiance+=vec3(1.,.5,.1)*vI*uG*.10;`)};m.customProgramCacheKey=()=>'piece';
    const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VH).replace('#include <begin_vertex>','shard(position);vec3 transformed=gP;')};dm.customProgramCacheKey=()=>'pieceD';
    const h=new T.Mesh(geo,m);h.castShadow=h.receiveShadow=true;h.customDepthMaterial=dm;h.frustumCulled=false;const root=new T.Group();root.add(h);root.visible=false;return{root,mesh:h,U,kind,e:null,h:kind==='pawn'?1.6:2.3}}}
