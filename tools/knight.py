"""ナイトの駒の頭（馬）を式で彫って model/knight.bin に出す。前は +z、足もとは y=.5。  python3 knight.py 出力"""
import sys,numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt,gaussian_filter
from scipy.interpolate import splprep,splev
import fast_simplification as fs
from matplotlib.path import Path
K=[(.36,.44),(.50,.72),(.42,.98),(.30,1.20),(.33,1.33),(.50,1.30),(.66,1.19),(.82,1.20),(.90,1.31),(.88,1.45),(.74,1.62),(.60,1.80),(.46,1.97),(.40,2.10),(.33,2.32),(.20,2.14),(.06,2.10),(-.14,2.02),(-.33,1.82),(-.46,1.52),(-.52,1.18),(-.50,.84),(-.38,.44)]
s=.02;X=np.arange(-.75,1.1,s);Y=np.arange(.40,2.5,s);Z=np.arange(-.6,.6001,s)
a=np.array(K);tk,_=splprep(a.T,s=0,k=3);q=np.array(splev(np.linspace(0,1,600),tk)).T;q=np.vstack([q,[-.48,.36],[.46,.36]])
gx,gy=np.meshgrid(X,Y,indexing='ij');ins=Path(q).contains_points(np.c_[gx.ravel(),gy.ravel()]).reshape(gx.shape)
D=distance_transform_edt(ins)*s;Do=distance_transform_edt(~ins)*s
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
H=(.44-.10*ss(.72,.46,gy))-.16*ss(.5,1.35,gy)-.02*ss(1.6,2.2,gy);H=H*(1-.32*ss(.38,.85,gx)*ss(1.05,1.2,gy))   # 厚み：首は太く、鼻先は細く
r=np.clip(D/.24,0,1);h=H*np.sqrt(1-(1-r)**2)
bump=lambda cx,cy,R,k:k*np.exp(-((gx-cx)**2+(gy-cy)**2)/R**2)
h+=bump(.40,1.50,.15,.07)*(D>0)                      # ほお
h+=bump(.86,1.40,.06,.03)*(D>0)
br=np.abs((gy-1.80)-(.62*(-(gx-.42))));h+=.065*np.exp(-(br/.045)**2)*ss(.24,.32,gx)*(1-ss(.54,.62,gx))*(D>0)   # まゆ
h-=bump(.44,1.735,.066,.12);h+=bump(.44,1.735,.034,.105)   # 目
h-=bump(.80,1.41,.036,.10)                         # 鼻のあな
mo=np.abs(gy-(1.285+.06*(.9-gx)));h-=.085*np.exp(-(mo/.018)**2)*ss(.60,.68,gx)   # 口
jw=np.abs(np.hypot(gx-.36,gy-1.52)-.235);h-=.05*np.exp(-(jw/.022)**2)*(gx<.42)*(gy<1.7)   # あごの線
# たてがみ：後ろがわに 波の みぞ
back=ss(.36,.10,gx+ .0)*0+np.clip((.30-D)/.30,0,1)*(gx<.12)*(gy>.72)
wv=np.sin((gy*1.0+gx*.75+.10*np.sin(gy*7))*30);h+=.045*wv*ss(.05,.5,back)-.0*back
ln=np.exp(-((D-.27)/.02)**2)*(gx<.1)*(gy>.8);h-=.035*ln
e=np.exp(-((gx-.30)/.05)**2)*(gy>2.06)
F=np.zeros((len(X),len(Y),len(Z)))
for k,z in enumerate(Z):
    sp=.0*z;F[:,:,k]=np.where(ins,h-abs(z),-Do*1.0-np.maximum(0,abs(z)-.02))
# 耳を2つに わける
g3=gy[:,:,None];z3=Z[None,None,:];cut=ss(2.02,2.10,g3)*np.maximum(0,.075-np.abs(z3))*1.6;F=F-cut
F=gaussian_filter(F,.6);F=np.pad(F,1,constant_values=-.2)
v,f,_,_=marching_cubes(F,0,spacing=(s,s,s));v+=np.array([X[0]-s,Y[0]-s,Z[0]-s]);f=f[:,::-1]
v,f=fs.simplify(v.astype(np.float32),f.astype(np.uint32),target_count=13000)
v=np.c_[-v[:,2],v[:,1],v[:,0]].astype('<f4')
n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);vol=(v[f[:,0]]*n).sum()
if vol<0:f=f[:,::-1]
print(len(v),len(f),v.min(0),v.max(0),vol)
open(sys.argv[1],'wb').write(np.array([len(v),len(f)],'<u4').tobytes()+v.tobytes()+f.astype('<u2').tobytes())
