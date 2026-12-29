"""モデル置き場の ojisan-game.glb から、このゲーム用の model/man.glb を作る。 python3 man.py 元.glb 出力.glb
・腰から胸の重みを高さだけで決めなおし、体をひねっても上着の前とシャツがずれないようにする
・メガネ(glass)とネクタイ(tie)の骨を足す（直すしぐさ、乱れたときのずれ用）。使わない動きは はぶく"""
import sys,json,struct,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d=open(sys.argv[1],'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
TY={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32};CN={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=np.dtype(TY[a['componentType']]);c=CN[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',c*t.itemsize)
    return np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
P=j['meshes'][0]['primitives'][0];A=P['attributes'];p=acc(A['POSITION']);J=acc(A['JOINTS_0']).astype(int);w=acc(A['WEIGHTS_0']).astype(float);ix=acc(P['indices']).reshape(-1,3)
sk=j['skins'][0];jn=[j['nodes'][k]['name'] for k in sk['joints']];I={k:i for i,k in enumerate(jn)};n0=len(jn);W=np.zeros((len(p),n0+2))
for a in range(4):np.add.at(W,(np.arange(len(p)),J[:,a]),w[:,a])
W/=W.sum(1,keepdims=True);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
S=W[:,I['hips']]+W[:,I['spine']]+W[:,I['chest']];y=p[:,1];up=ss(.97,1.17,y);ch=ss(1.08,1.44,y);m=(y>.97)&(y<1.5)
W[m,I['hips']]=(S*(1-up))[m];W[m,I['spine']]=(S*up*(1-ch))[m];W[m,I['chest']]=(S*up*ch)[m]
_,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.ravel();e=np.concatenate([inv[ix[:,[0,1]]],inv[ix[:,[1,2]]]]);N=inv.max()+1
L=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(N,N)))[1][inv]
for c in np.unique(L):
    q=p[L==c];lo,hi=q.min(0),q.max(0)
    if lo[1]>1.655 and hi[1]<1.72 and hi[2]>.09 and len(q)<400:W[L==c]=0;W[L==c,n0]=1;print('glass',len(q),lo.round(3),hi.round(3))
    if abs(lo[0]+hi[0])<.02 and hi[0]<.05 and lo[1]>1.40 and hi[1]<1.52 and lo[2]>.02:W[L==c]=0;W[L==c,n0+1]=1;print('knot',len(q),lo.round(3),hi.round(3))
    if abs(lo[0]+hi[0])<.01 and hi[0]<.05 and lo[1]<1.1 and 1.4<hi[1]<1.5:
        k=L==c;t=ss(1.18,1.40,y[k]);W[k]*=(1-t)[:,None];W[k,n0+1]+=t;print('tie',len(q),lo.round(3),hi.round(3))
o=np.argsort(-W,1)[:,:4];v=np.take_along_axis(W,o,1);v/=v.sum(1,keepdims=True)
# 骨を足す
IB=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
def bone(name,par,pos):
    g=np.linalg.inv(IB[I[par]]);M=np.eye(4);M[:3,3]=pos;lo=np.linalg.inv(g)@M;R=lo[:3,:3];t=lo[:3,3]
    qw=np.sqrt(max(0,1+R[0,0]+R[1,1]+R[2,2]))/2;q=[(R[2,1]-R[1,2])/4/qw,(R[0,2]-R[2,0])/4/qw,(R[1,0]-R[0,1])/4/qw,qw]
    j['nodes'].append({'name':name,'translation':[float(x) for x in t],'rotation':[float(x) for x in q]});k=len(j['nodes'])-1;j['nodes'][sk['joints'][I[par]]].setdefault('children',[]).append(k);sk['joints'].append(k);return np.linalg.inv(M)
IB=np.concatenate([IB,[bone('glass','head',(0,1.688,.10))],[bone('tie','chest',(0,1.45,.09))]])
keep=['Idle','Walk','Run','Formal'];j['animations']=[a for a in j['animations'] if a['name'] in keep]
# 書き出し：使うものだけ つめなおす
out=bytearray();views=[];accs=[]
def view(b,target=None):
    while len(out)%4:out.append(0)
    q={'buffer':0,'byteOffset':len(out),'byteLength':len(b)};out.extend(b);views.append(q);return len(views)-1
def add(x,ct,ty,mm=False):
    x=np.ascontiguousarray(x,TY[ct]);a={'bufferView':view(x.tobytes()),'componentType':ct,'count':len(x),'type':ty}
    if mm:a['min']=[float(t) for t in np.atleast_1d(x.min(0))];a['max']=[float(t) for t in np.atleast_1d(x.max(0))]
    accs.append(a);return len(accs)-1
T=lambda i:j['accessors'][i]['type'];CT=lambda i:j['accessors'][i]['componentType']
P2={'POSITION':add(p,5126,'VEC3',True),'NORMAL':add(acc(A['NORMAL']),5126,'VEC3'),'TEXCOORD_0':add(acc(A['TEXCOORD_0']),5126,'VEC2') if CT(A['TEXCOORD_0'])==5126 else None,'JOINTS_0':add(o,5121,'VEC4'),'WEIGHTS_0':add(v,5126,'VEC4')};assert P2['TEXCOORD_0'] is not None
P['attributes']=P2;P['indices']=add(ix.ravel(),5123,'SCALAR');sk['inverseBindMatrices']=add(IB.transpose(0,2,1).reshape(-1,16),5126,'MAT4')
for a in j['animations']:
    c={}
    for s in a['samplers']:
        for k in('input','output'):
            i=s[k]
            if i not in c:c[i]=add(acc(i),CT(i),T(i),k=='input')
            s[k]=c[i]
for im in j['images']:
    q=j['bufferViews'][im['bufferView']];im['bufferView']=view(B[q.get('byteOffset',0):q.get('byteOffset',0)+q['byteLength']])
j['bufferViews']=views;j['accessors']=accs;j['buffers']=[{'byteLength':len(out)}]
while len(out)%4:out.append(0)
js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
open(sys.argv[2],'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out);print(len(out))
