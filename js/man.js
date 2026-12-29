// おじさんの体と動き。走る・歩くは 元の動き、戦いとしぐさは 姿勢のキー＋手足の逆算（IK）で作る
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {CFG,VERSION} from './cfg.js?v=2026-12-29e';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),D=Math.PI/180,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=t=>t*t*(3-2*t);
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),m4=new T.Matrix4();
// 向き(d)と 横の基準(h)から 回転を作る
const a1=V(),a2=V(),a3=V();
const frame=(d,h,o=Q())=>{a1.copy(d).normalize();a2.copy(h).addScaledVector(a1,-h.dot(a1));if(a2.lengthSq()<1e-6)a2.set(a1.y,a1.z,a1.x).addScaledVector(a1,-(a1.y*a1.x+a1.z*a1.y+a1.x*a1.z));a2.normalize();a3.crossVectors(a2,a1);return o.setFromRotationMatrix(m4.makeBasis(a2,a1,a3))};
// ---- 姿勢 ---- hip=腰の位置 hr=腰の角度 ch=胸(腰から) hd=顔(正面から) f=足首[x,y,z,向き,つま先立ち] h=手首 e=ひじの向き u=傘の先の向き o=傘のひらき s=傘の回転 pl=傘を手からはなす l=左手の[指の向き,親指の向き] g=にぎり
const P0={hip:[0,-.015,0],hr:[0,0,0],ch:[0,0,0],hd:[0,0,0],fL:[.13,0,.02,12,0],fR:[-.13,0,-.02,-14,0],hL:[.265,.94,.03],hR:[-.33,.965,.13],eL:[.5,0,-1],eR:[-.6,0,-1],u:[.03,-1,.05],o:0,s:0,pl:0,ld:[-.32,-1,.12],lt:[-.25,.1,1],gL:.35,gR:1,cane:1};
const P=(o,b=P0)=>({...b,...o});
const stand=P({});
const guard=P({hip:[0,-.10,0],hr:[4,-14,0],ch:[6,-8,0],hd:[2,6,0],fL:[.17,0,.24,14,0],fR:[-.19,0,-.26,-38,0],hR:[-.30,1.13,.26],hL:[.26,1.18,.26],u:[.10,.42,.9],cane:0,ld:[-.15,.7,.7],lt:[.2,.7,-.6],gL:.8,eL:[.6,-.6,-.4],eR:[-.6,-.6,-.4]});
const K={ // それぞれ [時間, 姿勢]
 a0:[[0,P({hip:[-.04,-.10,-.05],hr:[2,-26,0],ch:[2,-34,3],hd:[0,40,0],hR:[-.52,1.30,-.10],u:[-.62,.55,-.55],hL:[.24,1.24,.34]},guard)],
  [.09,P({hip:[-.02,-.13,.04],hr:[4,-14,0],ch:[4,-18,2],hd:[0,24,0],hR:[-.52,1.29,.22],u:[-.85,.18,.5],hL:[.32,1.18,.16],fL:[.16,0,.34,10,0]},guard)],
  [.13,P({hip:[0,-.15,.10],hr:[6,6,0],ch:[6,8,0],hd:[0,-4,0],hR:[-.18,1.24,.53],u:[-.08,.02,1],hL:[.38,1.14,-.04],fL:[.15,0,.42,8,0]},guard)],
  [.19,P({hip:[.03,-.15,.12],hr:[6,22,0],ch:[6,30,-2],hd:[0,-34,0],hR:[.20,1.22,.50],u:[.93,.0,.36],hL:[.44,1.10,-.18],fL:[.15,0,.42,8,0]},guard)],
  [.38,P({hip:[.02,-.11,.08],hr:[4,18,0],ch:[4,26,0],hd:[0,-32,0],hR:[.26,1.20,.38],u:[.86,.10,-.18],hL:[.42,1.12,-.10],fL:[.15,0,.36,8,0]},guard)]],
 a1:[[0,P({hip:[.03,-.14,.02],hr:[8,24,0],ch:[10,30,-4],hd:[0,-38,0],hR:[.24,1.08,.38],u:[.80,-.45,-.1],hL:[.42,1.12,-.10]},guard)],
  [.09,P({hip:[.02,-.13,.06],hr:[6,14,0],ch:[6,14,0],hd:[0,-20,0],hR:[.14,1.12,.50],u:[.80,-.22,.6],hL:[.36,1.16,-.02],fR:[-.17,0,.10,-10,0]},guard)],
  [.14,P({hip:[0,-.09,.10],hr:[0,-8,0],ch:[-2,-10,3],hd:[0,12,0],hR:[-.24,1.32,.50],u:[-.10,.22,1],hL:[.30,1.18,.12],fR:[-.17,0,.34,-8,0],fL:[.17,0,-.08,24,0]},guard)],
  [.21,P({hip:[-.02,-.06,.12],hr:[-2,-26,0],ch:[-6,-34,6],hd:[0,44,0],hR:[-.55,1.52,.16],u:[-.72,.68,.12],hL:[.22,1.16,.26],fR:[-.17,0,.38,-8,0],fL:[.17,0,-.12,28,0]},guard)],
  [.40,P({hip:[-.02,-.07,.08],hr:[0,-24,0],ch:[-4,-30,4],hd:[0,42,0],hR:[-.50,1.44,.06],u:[-.60,.76,-.25],hL:[.22,1.16,.24],fR:[-.17,0,.32,-8,0],fL:[.17,0,-.10,28,0]},guard)]],
 a2:[[0,P({hip:[-.03,-.20,-.10],hr:[6,-34,0],ch:[4,-34,0],hd:[0,60,0],hR:[-.34,1.22,-.16],u:[.05,.05,1],hL:[.22,1.26,.46],ld:[-.1,.4,.9],gL:.1,fL:[.10,0,.22,4,0],fR:[-.18,0,-.32,-60,0]},guard)],
  [.13,P({hip:[-.03,-.24,-.06],hr:[6,-36,0],ch:[4,-36,0],hd:[0,64,0],hR:[-.36,1.24,-.24],u:[.04,.03,1],hL:[.20,1.28,.50],ld:[-.1,.4,.9],gL:.1,fL:[.10,0,.26,4,0],fR:[-.18,0,-.32,-60,0]},guard)],
  [.20,P({hip:[.0,-.30,.34],hr:[8,34,0],ch:[6,38,0],hd:[0,-62,0],hR:[-.07,1.22,.98],u:[.0,.02,1],hL:[.40,1.18,-.22],ld:[.4,.1,-.9],gL:.3,eL:[.4,.6,-.4],fR:[-.09,0,.78,0,0],fL:[.16,0,-.42,70,8]},guard)],
  [.36,P({hip:[.0,-.31,.36],hr:[8,36,0],ch:[6,38,0],hd:[0,-64,0],hR:[-.07,1.21,.99],u:[.0,.02,1],hL:[.42,1.24,-.24],ld:[.4,.1,-.9],gL:.3,eL:[.4,.6,-.4],fR:[-.09,0,.78,0,0],fL:[.16,0,-.42,70,8]},guard)],
  [.62,P({hip:[0,-.12,.16],hr:[4,10,0],ch:[4,10,0],hd:[0,-18,0],hR:[-.32,1.08,.42],u:[-.5,-.45,.6],hL:[.30,1.06,.05],fR:[-.15,0,.34,-8,0],fL:[.16,0,-.18,40,0]},guard)]],
 // 回転ぎり：体ごと 1回転（回すのは main.js）
 a3:[[0,P({hip:[-.02,-.20,0],hr:[6,-20,0],ch:[6,-26,0],hd:[0,20,0],hR:[-.50,1.16,.06],u:[-.75,.0,-.6],hL:[.20,1.18,.30]},guard)],
  [.09,P({hip:[0,-.27,.02],hr:[10,-6,0],ch:[8,-10,-4],hd:[0,16,0],hR:[-.60,1.18,.30],u:[-.92,.02,.38],hL:[.50,1.24,-.10],ld:[.8,.2,-.4],gL:.2,fL:[.22,0,.22,14,0],fR:[-.26,0,-.22,-38,0]},guard)],
  [.32,P({hip:[0,-.27,.02],hr:[10,6,0],ch:[8,8,-4],hd:[0,-6,0],hR:[-.58,1.20,.34],u:[-.90,.05,.42],hL:[.52,1.26,-.12],ld:[.8,.2,-.4],gL:.2,fL:[.24,0,.24,14,0],fR:[-.26,0,-.24,-38,0]},guard)],
  [.56,P({hip:[0,-.12,.02],hr:[4,16,0],ch:[2,18,0],hd:[0,-26,0],hR:[-.44,1.10,.36],u:[-.62,-.52,.58],hL:[.32,1.08,.02]},guard)]],
 // カサをひらく：ひらいて構えつづける。うまく はじくと ps（回して払う）
 pr:[[0,P({hip:[0,-.10,-.02],hr:[4,-10,0],hR:[-.20,1.14,.36],u:[.05,.25,1],o:.1,s:0},guard)],
  [.055,P({hip:[0,-.17,.02],hr:[8,-8,0],ch:[8,-6,0],hd:[-6,10,0],hR:[-.12,1.24,.52],hL:[.10,1.20,.44],ld:[-.5,.4,.7],lt:[.1,.9,-.3],gL:.9,u:[.02,.16,1],o:1,s:60,fL:[.20,0,.34,14,0],fR:[-.22,0,-.32,-42,0]},guard)],
  [.32,P({hip:[0,-.17,.0],hr:[8,-8,0],ch:[8,-6,0],hd:[-6,10,0],hR:[-.12,1.24,.50],hL:[.10,1.20,.42],ld:[-.5,.4,.7],lt:[.1,.9,-.3],gL:.9,u:[.02,.16,1],o:1,s:200,fL:[.20,0,.34,14,0],fR:[-.22,0,-.32,-42,0]},guard)],
  [1.2,P({hip:[0,-.17,.0],hr:[8,-8,0],ch:[8,-6,0],hd:[-6,10,0],hR:[-.12,1.24,.50],hL:[.10,1.20,.42],ld:[-.5,.4,.7],lt:[.1,.9,-.3],gL:.9,u:[.02,.16,1],o:1,s:420,fL:[.20,0,.34,14,0],fR:[-.22,0,-.32,-42,0]},guard)]],
 ps:[[0,P({hip:[0,-.18,-.06],hr:[8,-8,0],ch:[6,-6,0],hd:[-6,10,0],hR:[-.12,1.22,.44],hL:[.10,1.18,.36],ld:[-.5,.4,.7],lt:[.1,.9,-.3],gL:.9,u:[.02,.16,1],o:1,s:0,fL:[.20,0,.30,14,0],fR:[-.22,0,-.36,-42,0]},guard)],
  [.14,P({hip:[-.02,-.14,-.04],hr:[4,-24,0],ch:[0,-28,4],hd:[0,42,0],hR:[-.46,1.36,.34],hL:[.26,1.10,.28],u:[-.74,.36,.55],o:1,s:420,fL:[.20,0,.26,14,0],fR:[-.22,0,-.34,-42,0]},guard)],
  [.26,P({hip:[-.02,-.10,-.02],hr:[2,-26,0],ch:[-2,-30,4],hd:[0,44,0],hR:[-.58,1.20,.14],hL:[.28,1.02,.16],u:[-.80,-.30,.10],o:.75,s:720,fL:[.18,0,.18,14,0],fR:[-.20,0,-.28,-42,0]},guard)],
  [.46,P({hip:[0,-.05,0],hr:[0,-16,0],ch:[-2,-18,2],hd:[0,28,0],hR:[-.52,1.04,.10],hL:[.28,.98,.08],u:[-.55,-.78,.10],o:0,s:800,fL:[.15,0,.10,14,0],fR:[-.17,0,-.16,-30,0]},guard)]],
 hit:[[0,P({hip:[0,-.06,-.04],hr:[-6,0,0],ch:[-12,8,0],hd:[-10,-6,8]},guard)],[.09,P({hip:[.02,-.12,-.12],hr:[-10,10,4],ch:[-22,16,8],hd:[-16,-24,14],hR:[-.62,1.22,.10],u:[-.9,.2,.3],hL:[.56,1.24,.14],ld:[.8,.4,.3],gL:.1,fR:[-.20,0,-.44,-30,0],fL:[.18,.05,.16,14,0]},guard)],[.42,P({hip:[0,-.12,-.06],hr:[6,0,0],ch:[12,0,0],hd:[-4,0,0],hR:[-.38,1.06,.24],u:[-.3,-.5,.8],hL:[.30,1.04,.20]},guard)]],
 down:[[0,P({hip:[0,-.1,-.05],ch:[-10,0,0]},guard)],[.45,P({hip:[-.02,-.50,-.05],hr:[16,0,0],ch:[20,0,0],hd:[24,-6,0],fL:[.17,0,.26,8,0],fR:[-.13,.05,-.52,-6,52],hR:[-.34,.86,.36],u:[0,-1,.02],cane:1,hL:[.20,.62,.36],ld:[-.2,-.2,1],lt:[-1,.1,-.1],gL:.4})]],
 // ---- しぐさ（キメ）。.62 で ピシッと 決まる ----
 dust:[[0,stand],[.20,P({hip:[.02,-.015,0],ch:[0,-10,0],hd:[8,-26,-4],hL:[-.06,1.44,.25],ld:[-.75,.55,-.3],lt:[-.2,.4,.9],gL:.05,eL:[.7,-.5,.1],pl:0})],[.34,P({ch:[0,-10,0],hd:[8,-28,-4],hL:[-.16,1.47,.22],ld:[-.9,.3,-.25],lt:[-.2,.4,.9],gL:.05,eL:[.7,-.5,.1]})],[.44,P({ch:[0,-9,0],hd:[8,-26,-4],hL:[-.05,1.45,.26],ld:[-.75,.55,-.3],lt:[-.2,.4,.9],gL:.05,eL:[.7,-.5,.1]})],[.62,P({ch:[-2,6,0],hd:[-3,4,0],hL:[-.22,1.40,.30],ld:[-.9,.1,.2],lt:[-.1,.8,.5],gL:.05,eL:[.7,-.4,.1]})],[1.1,stand]],
 cuff:[[0,P({pl:1})],[.24,P({pl:1,ch:[2,8,0],hd:[16,14,0],hL:[.10,1.19,.31],ld:[-.75,.25,.55],lt:[.1,1,-.2],gL:.75,eL:[.8,-.8,-.1],hR:[-.10,1.17,.38],cane:0,u:[-.3,.95,.1],eR:[-.8,-.8,-.1],gR:.6})],[.46,P({pl:1,ch:[2,8,0],hd:[18,14,0],hL:[.10,1.20,.31],ld:[-.75,.25,.55],lt:[.1,1,-.2],gL:.75,eL:[.8,-.8,-.1],hR:[-.11,1.18,.38],cane:0,u:[-.3,.95,.1],eR:[-.8,-.8,-.1],gR:.9})],[.62,P({pl:1,ch:[-3,2,0],hd:[-3,0,0],hL:[.17,1.20,.32],ld:[-.6,.45,.55],lt:[.1,1,-.2],gL:.85,eL:[.8,-.8,-.1],hR:[-.20,1.15,.33],cane:0,u:[-.3,.95,.1],eR:[-.8,-.8,-.1],gR:.9})],[1.1,stand]],
 specs:[[0,stand],[.24,P({ch:[5,4,0],hd:[17,2,0],hL:[.105,1.545,.225],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[.48,P({ch:[5,4,0],hd:[17,2,0],hL:[.105,1.545,.225],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[.62,P({ch:[-3,2,0],hd:[-3,-2,0],hL:[.11,1.60,.205],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[.80,P({ch:[-3,2,0],hd:[-4,-2,0],hL:[.11,1.60,.21],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[1.1,stand]],
 tie:[[0,stand],[.22,P({hd:[-9,8,-3],hL:[.09,1.335,.255],ld:[-.60,.72,-.32],lt:[-.3,.3,.9],gL:.55,eL:[.9,-.8,.1]})],[.36,P({hd:[-9,-8,3],hL:[.085,1.345,.255],ld:[-.60,.72,-.32],lt:[-.3,.3,.9],gL:.6,eL:[.9,-.8,.1]})],[.50,P({hd:[-9,7,-3],hL:[.09,1.325,.26],ld:[-.60,.72,-.32],lt:[-.3,.3,.9],gL:.6,eL:[.9,-.8,.1]})],[.62,P({ch:[-5,0,0],hd:[2,0,0],hL:[.085,1.375,.25],ld:[-.60,.72,-.32],lt:[-.3,.3,.9],gL:.65,eL:[.9,-.8,.1]})],[.82,P({ch:[-4,0,0],hd:[2,0,0],hL:[.085,1.375,.25],ld:[-.60,.72,-.32],lt:[-.3,.3,.9],gL:.65,eL:[.9,-.8,.1]})],[1.1,stand]],
 jacket:[[0,P({pl:1})],[.26,P({pl:1,ch:[8,0,0],hd:[14,0,0],hL:[.135,1.335,.235],ld:[-.55,-.15,-.8],lt:[-.3,.95,0],gL:.85,eL:[1,-.45,-.1],hR:[-.135,1.335,.235],cane:0,u:[.3,.95,0],eR:[-1,-.45,-.1],gR:.85})],[.50,P({pl:1,ch:[9,0,0],hd:[15,0,0],hL:[.135,1.35,.235],ld:[-.55,-.15,-.8],lt:[-.3,.95,0],gL:.95,eL:[1,-.45,-.1],hR:[-.135,1.35,.235],cane:0,u:[.3,.95,0],eR:[-1,-.45,-.1],gR:.95})],[.62,P({pl:1,hip:[0,.0,.01],ch:[-10,0,0],hd:[-1,0,0],hL:[.165,1.215,.265],ld:[-.55,-.15,-.8],lt:[-.3,.95,0],gL:.95,eL:[1,-.1,0],hR:[-.165,1.215,.265],cane:0,u:[.3,.95,0],eR:[-1,-.1,0],gR:.95})],[.84,P({pl:1,hip:[0,.0,.01],ch:[-9,0,0],hd:[-2,0,0],hL:[.165,1.22,.265],ld:[-.55,-.15,-.8],lt:[-.3,.95,0],gL:.95,eL:[1,-.1,0],hR:[-.165,1.22,.265],cane:0,u:[.3,.95,0],eR:[-1,-.1,0],gR:.95})],[1.1,stand]],
 // 勝ち：メガネを直し、傘を ひらいて 降る かけらを よける
 win:[[0,stand],[.5,P({ch:[5,4,0],hd:[15,2,0],hL:[.105,1.545,.225],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[.85,P({ch:[-3,2,0],hd:[-3,-2,0],hL:[.11,1.60,.205],ld:[-.52,.80,-.22],lt:[-.6,-.25,.75],gL:.42,eL:[.75,-.9,.25]})],[1.2,stand],[1.5,P({hR:[-.36,1.20,.36],u:[-.35,.35,.9],cane:0})],[1.7,P({hR:[-.17,1.28,.27],u:[-.10,1,.08],cane:0,o:.05,eR:[-.7,-.8,.1]})],[1.86,P({hR:[-.16,1.29,.25],u:[-.12,1,-.04],cane:0,o:1,s:80,hd:[-6,6,0],eR:[-.7,-.8,.1]})],[6,P({hR:[-.16,1.29,.25],u:[-.12,1,-.04],cane:0,o:1,s:200,hd:[-2,10,0],eR:[-.7,-.8,.1]})]],
};
K.sway=[[0,stand],[1.6,P({hip:[-.012,-.018,0],ch:[1,3,0],hd:[1,-3,0]})],[3.2,stand]];
export const KEYS=K;
const mix=(a,b,t)=>typeof a==='number'?a+(b-a)*t:a.map((v,i)=>v+(b[i]-v)*t);
function sample(k,t){const L=K[k];if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const u=(t-L[i-1][0])/(L[i][0]-L[i-1][0]),e=sm(u),A=L[i-1][1],B=L[i][1],o={};for(const n in P0)o[n]=n==='pl'||n==='cane'?(u<.5?A[n]:B[n]):mix(A[n],B[n],e);if(A.cane!==B.cane)o.cm=e;return o}return L[L.length-1][1]}
// ---- 傘 ---- もとは にぎり、+Y が 先
export function makeUmbrella(){
  const g=new T.Group(),N=8,R=5,C=7;const mk=open=>{const p=[];for(let i=0;i<N;i++)for(let c=0;c<=C;c++)for(let r=0;r<=R;r++){const t=r/R,s=c/C,a=(i+s)/N*6.2832,sc=1-Math.sin(s*Math.PI)*.10*t;
      if(open){const b=t*1.12,q=.74*Math.sin(b)*(1-Math.sin(s*Math.PI)*.055*t);p.push(Math.sin(a)*q,.86-.62*(1-Math.cos(b))*.92+Math.sin(s*Math.PI)*.045*t,Math.cos(a)*q)}
      else{const w=Math.abs(s-.5)*2,q=(.008+.027*Math.sin(Math.min(1,t*1.25)*1.75))*(1-.30*(1-w));p.push(Math.sin(a+t*.9)*q,.86-.62*t,Math.cos(a+t*.9)*q)}}return new T.Float32BufferAttribute(p,3)};
  const ix=[],st=(C+1)*(R+1);for(let i=0;i<N;i++)for(let c=0;c<C;c++)for(let r=0;r<R;r++){const a=i*st+c*(R+1)+r,b=a+R+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',mk(false));geo.setIndex(ix);geo.computeVertexNormals();const go=new T.BufferGeometry();go.setAttribute('position',mk(true));go.setIndex(ix);go.computeVertexNormals();
  const d=(a,b)=>new T.Float32BufferAttribute(a.array.map((v,i)=>v-b.array[i]),3);geo.morphAttributes.position=[d(go.attributes.position,geo.attributes.position)];geo.morphAttributes.normal=[d(go.attributes.normal,geo.attributes.normal)];geo.morphTargetsRelative=true;
  const out=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x0b0c0f,roughness:.42,side:T.FrontSide})),inn=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x6d0d18,roughness:.6,side:T.BackSide}));
  for(const m of[out,inn]){m.morphTargetInfluences=[0];m.frustumCulled=false}out.castShadow=true;
  const bl=new T.MeshStandardMaterial({color:0x101114,roughness:.3,metalness:.6}),gd=new T.MeshStandardMaterial({color:0xc79a45,roughness:.25,metalness:1}),wd=new T.MeshStandardMaterial({color:0x3a1d10,roughness:.35});
  const cy=(r0,r1,y0,y1,m)=>{const q=new T.Mesh(new T.CylinderGeometry(r1,r0,y1-y0,10),m);q.position.y=(y0+y1)/2;q.castShadow=true;g.add(q);return q};
  cy(.0075,.0075,.0,.88,bl);cy(.009,.004,.86,.955,gd);cy(.015,.015,.075,.10,gd);const spin=new T.Group();spin.add(out,inn);g.add(spin);
  const hk=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.08,0),V(0,.0,0),V(0,-.055,0),V(0,-.088,.022),V(0,-.092,.055),V(0,-.066,.080),V(0,-.045,.083)]),24,.0125,8),wd);hk.castShadow=true;g.add(hk);
  g.userData.set=(o,s)=>{out.morphTargetInfluences[0]=inn.morphTargetInfluences[0]=o;spin.rotation.y=s*D};return g}
// ---- 本体 ----
export async function makeMan(){
  const f=await new GLTFLoader().loadAsync('model/man.glb?v='+VERSION),root=new T.Group(),B={},sc=f.scene;root.add(sc);sc.traverse(o=>{if(o.isBone||o.name in{glass:1,tie:1})B[o.name]=o;if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.material.metalness=.25;o.material.envMapIntensity=.9;root.userData.mesh=o}});
  const um=makeUmbrella();root.add(um);
  sc.updateMatrixWorld(true);const names=['hips','spine','chest','neck','head','clavL','armL','foreL','handL','fingL','clavR','armR','foreR','handR','fingR','legL','shinL','footL','toeL','legR','shinR','footR','toeR','coatFL','coatFR','coatBL','coatBR','glass','tie'];
  const R={};for(const n of names){const b=B[n];R[n]={q:b.getWorldQuaternion(Q()),p:b.getWorldPosition(V()),l:b.quaternion.clone(),lp:b.position.clone(),par:b.parent.isBone?b.parent.name:null}}
  const inv={};for(const n of names)inv[n]=R[n].q.clone().invert();
  const len={ua:R.foreL.p.distanceTo(R.armL.p),fa:R.handL.p.distanceTo(R.foreL.p),th:R.shinL.p.distanceTo(R.legL.p),sh:R.footL.p.distanceTo(R.shinL.p)};
  // 休めの わく：手足は「のびる向き」と「曲がる軸」
  const lim={};const dir=(a,b)=>R[b].p.clone().sub(R[a].p).normalize();
  for(const s of['L','R']){lim['arm'+s]=frame(dir('arm'+s,'fore'+s),X).invert();lim['fore'+s]=frame(dir('fore'+s,'hand'+s),X).invert();lim['leg'+s]=frame(dir('leg'+s,'shin'+s),X).invert();lim['shin'+s]=frame(dir('shin'+s,'foot'+s),X).invert();
    const pn=V(s==='L'?-.801:.801,-.356,-.481),hd=dir('hand'+s,'fing'+s);lim['hand'+s]=frame(hd,V().crossVectors(hd,pn).multiplyScalar(s==='L'?1:-1)).invert()} // 手：指の向き と 親指の向き
  const mixer=new T.AnimationMixer(sc),clip={};for(const a of f.animations){const c=mixer.clipAction(a);c.play();c.setEffectiveWeight(0);clip[a.name]=c}
  const moves=await(await fetch('model/moves.json?v='+VERSION)).json();for(const n in moves){const c=new T.AnimationClip(n,-1,moves[n].map(([k,t,v])=>new(k.endsWith('.position')?T.VectorKeyframeTrack:T.QuaternionKeyframeTrack)(k,t,v)));const a=mixer.clipAction(c);a.play();a.setEffectiveWeight(0);clip[n]=a}
  const A={},W={},PW={};for(const n of names){A[n]=Q();W[n]=Q();PW[n]=V()}const hipP=V(),e=new T.Euler(0,0,0,'YXZ'),q0=Q(),q1=Q(),v0=V(),v1=V(),v2=V(),v3=V(),v4=V();
  const eul=(r,o)=>o.setFromEuler(e.set(r[0]*D,r[1]*D,r[2]*D));
  const place=(n,wq)=>{const p=R[n].par;W[n].copy(wq);A[n].copy(p?W[p]:q1.identity()).invert().multiply(wq)};
  const fk=n=>{const p=R[n].par;PW[n].copy(R[n].lp).applyQuaternion(W[p]).add(PW[p])};
  const arr=(a,o)=>o.set(a[0],a[1],a[2]);
  function limb(a,b,c,L1,L2,tgt,pole,sgn){fk(a);const S=PW[a];v0.copy(tgt).sub(S);let d=v0.length();const mx=(L1+L2)*.997;if(d>mx)d=mx;v0.normalize();
    v1.copy(pole).addScaledVector(v0,-pole.dot(v0)).normalize();const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),sa=Math.sqrt(1-ca*ca);
    v2.copy(v0).multiplyScalar(ca).addScaledVector(v1,sa);                                    // 上うで/もも の向き
    v3.copy(v0).multiplyScalar(d).addScaledVector(v2,-L1).normalize();                        // 前うで/すね の向き
    v4.crossVectors(v0,v1).multiplyScalar(sgn).normalize();                                   // 曲がる軸
    place(a,frame(v2,v4,q0).multiply(lim[a]).multiply(R[a].q));fk(b);place(b,frame(v3,v4,q0).multiply(lim[b]).multiply(R[b].q));fk(c)}
  const grip=(s,k)=>{A['fing'+s].copy(R['fing'+s].l);q0.setFromAxisAngle(X,0);const hd=v0.set(0,1,0);// 指を まげる軸＝手の中で 親指の向き
    v1.copy(thumbL[s]);A['fing'+s].premultiply(q0.setFromAxisAngle(v1,(s==='L'?1:-1)*k*100*D))};
  const thumbL={};for(const s of['L','R'])thumbL[s]=V(1,0,0).applyQuaternion(lim['hand'+s].clone().invert()).applyQuaternion(inv['hand'+s]).normalize();
  const palm=V(),uq=Q(),Ud=V(),um2=Q();const pd=V(),pt=V();
  // 姿勢 → 骨
  function solve(p){
    for(const n of names)A[n].copy(R[n].l);
    hipP.set(R.hips.p.x+p.hip[0],R.hips.p.y+p.hip[1],R.hips.p.z+p.hip[2]);PW.hips.copy(hipP);
    const hq=eul(p.hr,Q());place('hips',hq.clone().multiply(R.hips.q));
    const c1=eul(p.ch.map(v=>v*.42),Q());place('spine',hq.clone().multiply(c1).multiply(R.spine.q));fk('spine');const cq=hq.clone().multiply(eul(p.ch,Q()));place('chest',cq.clone().multiply(R.chest.q));fk('chest');
    const hw=eul([p.hd[0]+p.hr[0]*.25,p.hr[1]+p.ch[1]+p.hd[1],p.hd[2]],Q()),nq=cq.clone().slerp(hw,.45);place('neck',nq.multiply(R.neck.q));fk('neck');place('head',hw.multiply(R.head.q));
    for(const s of['L','R']){const F=p['f'+s];place('leg'+s,W.hips);const g=s==='L'?1:-1;
      const an=v3.set(F[0],R.footL.p.y+F[1]+Math.sin(F[4]*D)*.13,F[2]+(1-Math.cos(F[4]*D))*.06).clone();const yaw=F[3]*D;limb('leg'+s,'shin'+s,'foot'+s,len.th,len.sh,an,V(Math.sin(yaw)+p.hr[1]*.004,.0,Math.cos(yaw)+.25),-1);
      const fy=(F[3]-(s==='L'?22:-22))*D;place('foot'+s,q0.setFromEuler(e.set(F[4]*D,fy,0)).multiply(R['foot'+s].q));if(F[4])A['toe'+s].premultiply(q1.identity());
      // 肩は 手の高さに 少し つられる
      const H=p['h'+s],up=cl((H[1]-1.38)*1.1,0,.42),fw=cl(H[2]*.45,-.2,.35);place('clav'+s,cq.clone().multiply(q0.setFromEuler(e.set(0,-g*fw*.55,g*up*.55))).multiply(R['clav'+s].q));fk('clav'+s)}
    // 傘と 右手
    arr(p.u,Ud).normalize();
    for(const s of['L','R']){const H=arr(p['h'+s],V());limb('arm'+s,'fore'+s,'hand'+s,len.ua,len.fa,H,arr(p['e'+s],V()),1);
      if(s==='L'){arr(p.ld,pd);arr(p.lt,pt)}
      else{ // 杖のとき：手は 前下、親指は前。振るとき：傘と 直角に にぎる
        const fa=v3.copy(PW.handR).sub(PW.foreR).normalize();const k=p.cm!==undefined?p.cm:0;
        const sw=v4.copy(fa).addScaledVector(Ud,-fa.dot(Ud));if(sw.lengthSq()<.02)sw.set(0,-1,0).addScaledVector(Ud,Ud.y);sw.normalize();
        if(p.cane){pd.set(-.05,-.55,.75);pt.set(.95,.1,.1)}else{pd.copy(sw).addScaledVector(fa,.25).normalize();pt.copy(Ud)}}
      const hq2=frame(pd,pt,Q());q0.copy(hq2).multiply(lim['hand'+s]).multiply(R['hand'+s].q);
      // 前うでも 手のねじれに 半分 つきあう
      const fq=W['fore'+s].clone(),ax=v0.copy(PW['hand'+s]).sub(PW['fore'+s]).normalize(),ta=v1.copy(thumbL[s]).applyQuaternion(q0),fa2=v2.copy(thumbL[s]).applyQuaternion(R['hand'+s].l).applyQuaternion(fq);ta.addScaledVector(ax,-ta.dot(ax));fa2.addScaledVector(ax,-fa2.dot(ax));
      if(ta.lengthSq()>.01&&fa2.lengthSq()>.01){ta.normalize();fa2.normalize();const th=Math.atan2(v3.crossVectors(fa2,ta).dot(ax),fa2.dot(ta));place('fore'+s,q1.setFromAxisAngle(ax,cl(th,-1.5,1.5)*.28).multiply(fq).clone())}
      place('hand'+s,q0);grip(s,p['g'+s])}
    return p}
  // ---- まぜる ----
  const cur={},snap={},S={q:{},hip:V(),u:V(0,-1,0),o:0,s:0};for(const n of names){cur[n]=R[n].l.clone();snap[n]=R[n].l.clone()}const cs={hip:R.hips.lp.clone(),u:V(0,-1,0),o:0,s:0},ss={hip:V(),u:V(0,-1,0),o:0,s:0};
  let key='',fade=1,fadeD=.1,ph=0;const coat={x:0,z:0,vx:0,vz:0,k:0};const runU=V(-.16,-.42,-.9).normalize(),base={};
  const M={root,um,B,bones:names,tip:V(),grip:V(),mess:0,messT:0,sil:0,planted:null,
    flare(v){coat.vz-=v;coat.k=1},
    // act=動きの名前（null なら 移動）、t=時間、sp=速さ、id=動きの通し番号
    pose(act,t,sp,id,dt,o={}){
      const kk=act?act+id:'mv';if(kk!==key){key=kk;for(const n of names)snap[n].copy(cur[n]);ss.hip.copy(cs.hip);ss.u.copy(cs.u);ss.o=cs.o;ss.s=cs.s%360;fade=0;fadeD=o.fade??(act?.07:.16)}
      fade=Math.min(1,fade+dt/fadeD);const F=sm(fade);
      // 移動：立つ → 歩く → 走る
      const mv=act?0:cl(sp/.9),run=cl((sp-1.6)/1.4);ph+=dt*(run>.5?sp/3.5/.667:sp/.97/1.333);const w={Formal:mv*(1-run),Run:mv*run,Walk:0,Idle:0};
      const P1=act?sample(act,t):sample('sway',(o.time||0)%3.2);solve(P1);
      // 斬る・たおれる は モーションキャプチャの 動き（threejs の おじさんから）
      const CL=act==='a2'?'Slash':act==='down'?'Down':null;
      if(CL){for(const n in clip)clip[n].setEffectiveWeight(n===CL?1:0);clip[CL].time=Math.min(o.ct??t,clip[CL].getClip().duration-.001);mixer.update(0);for(const n of names)if(n!=='glass'&&n!=='tie')A[n].copy(B[n].quaternion);hipP.copy(B.hips.position);solveGrip()}const pl=P1.pl;let hy=hipP;const u=cs.u,wantU=v4.copy(Ud);let op=P1.o,sn=P1.s;
      if(mv>.001){for(const n in clip)clip[n].setEffectiveWeight(w[n]||0);for(const n of['Formal','Run'])clip[n].time=(ph%1)*clip[n].getClip().duration;mixer.update(0);
        for(const n of names)if(n!=='glass'&&n!=='tie')A[n].slerp(B[n].quaternion,mv);A.fingR.slerp(A.fingR,0);hipP.lerp(B.hips.position,mv);solveGrip();wantU.lerp(runU,mv).normalize()}
      for(const n of names)cur[n].copy(snap[n]).slerp(A[n],F);cs.hip.lerpVectors(ss.hip,hipP,F);u.lerpVectors(ss.u,wantU,F);if(u.lengthSq()<.05)u.set(-1,0,.2);u.normalize();cs.o=ss.o+(op-ss.o)*Math.min(1,fade*1.4);cs.s=ss.s+(sn-ss.s)*F;
      // 上着のすそ・ネクタイ・メガネ
      const tx=cl(-(o.ax||0)*.05,-.5,.5),tz=cl((o.az||0)*.05+sp*.045,-.3,.75);const st=170,dm=15;coat.vx+=((tx-coat.x)*st-coat.vx*dm)*dt;coat.vz+=((tz-coat.z)*st-coat.vz*dm)*dt;coat.x+=coat.vx*dt;coat.z+=coat.vz*dt;
      M.messT+=(M.mess-M.messT)*(1-Math.exp(-14*dt));const ms=M.messT;
      for(const n of names)B[n].quaternion.copy(cur[n]);
      for(const[n,f,g]of[['coatFL',-.35,1],['coatFR',-.35,-1],['coatBL',1,1],['coatBR',1,-1]]){const b=B[n];b.quaternion.multiply(q0.setFromEuler(e.set(cl(f>0?-Math.max(0,coat.z)*f:-Math.min(0,coat.z)*f*1.2+Math.max(0,coat.z)*.2,-.9,.9),0,cl(coat.x*.7,-.35,.35))))}
      B.glass.quaternion.copy(R.glass.l).premultiply(q0.setFromEuler(e.set(ms*.10,ms*.05,-ms*.17)));B.glass.position.copy(R.glass.lp);B.glass.position.y-=ms*.013;
      B.tie.quaternion.copy(R.tie.l).premultiply(q0.setFromEuler(e.set(0,0,ms*.20)));B.tie.position.copy(R.tie.lp);B.tie.position.x+=ms*.012;B.tie.position.y-=ms*.02;B.tie.position.z+=ms*.022;
      B.hips.position.copy(cs.hip);root.updateMatrixWorld(true);
      // 傘を 手のひらに
      B.handR.getWorldQuaternion(q0);palm.set(0,.085,0);const pnl=v1.crossVectors(thumbL.R,v0.set(0,1,0)).normalize();palm.addScaledVector(pnl,.022);palm.applyMatrix4(B.handR.matrixWorld);root.worldToLocal(palm);
      if(pl){if(!M.planted)M.planted=um.position.clone().setY(.955);um.position.copy(M.planted);uq.setFromUnitVectors(Y,v0.set(0,-1,0));um.quaternion.slerp(uq,.5)}
      else{M.planted=null;um.position.copy(palm);if(CL){root.getWorldQuaternion(um2).invert();B.handR.getWorldQuaternion(q0).premultiply(um2);u.copy(thumbL.R).negate().applyQuaternion(q0).normalize()}uq.setFromUnitVectors(Y,u);um.quaternion.copy(uq)}
      um.userData.set(cl(cs.o),cs.s);um.updateMatrixWorld(true);M.tip.set(0,.95,0).applyMatrix4(um.matrixWorld);M.grip.set(0,.25,0).applyMatrix4(um.matrixWorld)}};
  function solveGrip(){A.fingR.copy(R.fingR.l).premultiply(q0.setFromAxisAngle(thumbL.R,-100*D))}
  return M}
