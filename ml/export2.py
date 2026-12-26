import numpy as np,torch,json,os,sys
import torch.nn as nn
from efficientnet_lite_pytorch import EfficientNet
_l=torch.load
torch.load=lambda *a,**k:_l(*a,**{**k,'weights_only':False})
names=json.load(open('names2.json'));old=json.load(open('names.json'));K=len(names)
net=EfficientNet.from_name('efficientnet-lite0',num_classes=K);net.load_state_dict(torch.load('net3.pt'));net.eval()
X1,X2=np.load('/tmp/X1.npy',mmap_mode='r'),np.load('/tmp/X2.npy',mmap_mode='r');l1,l2=np.load('/tmp/L1.npz'),np.load('/tmp/L3.npz')
Y=np.concatenate([np.array([names.index(n) for n in old])[l1['Y']],l2['Y']]);T=np.concatenate([l1['T'],l2['T']])
get=lambda I:np.stack([(X1[i] if i<len(X1) else X2[i-len(X1)])[12:236,12:236] for i in I])
norm=lambda a:((a.astype(np.float32)-127.)/128.).transpose(0,3,1,2)
class W(nn.Module):
    def __init__(s,n):super().__init__();s.n=n
    def forward(s,image):
        f=s.n.extract_features(image);w=s.n._fc.weight;b=s.n._fc.bias
        return f.mean((2,3))@w.t()+b, torch.nn.functional.conv2d(f,w[:,:,None,None])
m=W(net).eval();crop=[n.split('_')[0] for n in names];sick=[i for i,n in enumerate(names) if n not in('other_plant','not_leaf')]
torch.onnx.export(m,torch.zeros(1,3,224,224),'leaf_f32.onnx',input_names=['image'],output_names=['logits','cam'],opset_version=17,dynamo=False)
from onnxruntime.quantization import quantize_static,CalibrationDataReader,QuantType,QuantFormat
from onnxruntime.quantization.shape_inference import quant_pre_process
import onnxruntime as ort
quant_pre_process('leaf_f32.onnx','leaf_pre.onnx')
class R(CalibrationDataReader):
    def __init__(s):
        r=np.random.RandomState(1);ii=np.r_[r.choice(np.where(T==0)[0],200,False),r.choice(np.where(T==2)[0],100,False)];s.it=iter([{'image':norm(get([i]))} for i in ii])
    def get_next(s):return next(s.it,None)
quantize_static('leaf_pre.onnx','leaf_q.onnx',R(),quant_format=QuantFormat.QDQ,per_channel=True,activation_type=QuantType.QUInt8,weight_type=QuantType.QInt8)
s=ort.InferenceSession('leaf_q.onnx');Z={}
for t in(1,3,4,5):
    I=np.where(T==t)[0];Z[t]=(np.concatenate([s.run(['logits'],{'image':norm(get([i]))})[0] for i in I]),Y[I])
np.savez('z2.npz',**{f'z{t}':v[0] for t,v in Z.items()},**{f'y{t}':v[1] for t,v in Z.items()})
def res(z,y):
    per={}
    for a,b in zip(z,y):
        if b in sick:
            k=[i for i in sick if crop[i]==crop[b]];per.setdefault(crop[b],[]).append(k[int(np.argmax(a[k]))]==b)
    v=sum(per.values(),[]);return round(float(np.mean(v)),3),len(v),{c:(round(float(np.mean(x)),2),len(x)) for c,x in per.items()}
print('size',os.path.getsize('leaf_q.onnx'))
for t,n in((1,'lab'),(3,'field'),(4,'same source'),(5,'other source')):print(n,'top1',round(float((Z[t][0].argmax(1)==Z[t][1]).mean()),3),'known',res(*Z[t]))
for t in(3,4,5):
    z,y=Z[t];c={}
    for a,b in zip(z,y):
        k=[i for i in sick if crop[i]==crop[b]]
        if b in sick:c.setdefault(names[b],{}).setdefault(names[k[int(np.argmax(a[k]))]],0);c[names[b]][names[k[int(np.argmax(a[k]))]]]+=1
    if t!=3:print(t,json.dumps(c))
# temperature on half of all outside photos (3 and 5), checked on the other half
P=[(a,b) for t in(3,5) for a,b in zip(*Z[t]) if b in sick];np.random.RandomState(0).shuffle(P) if False else None
o=np.random.RandomState(0).permutation(len(P));A,Bh=o[:len(o)//2],o[len(o)//2:]
def pr(a,b,t):
    k=[i for i in sick if crop[i]==crop[b]];p=np.exp((a[k]-a[k].max())/t);p/=p.sum();return p,k.index(b)
nll=lambda I,t:np.mean([-np.log(p[j]+1e-9) for p,j in(pr(*P[i],t) for i in I)])
Ts=np.arange(.6,5,.1);bt=float(Ts[np.argmin([nll(A,t) for t in Ts])]);print('T',round(bt,1),'heldout',nll(Bh,1),nll(Bh,bt))
q=[(p.max(),p.argmax()==j,crop[P[i][1]]) for i in range(len(P)) for p,j in[pr(*P[i],bt)]]
for lo,hi in((0,.5),(.5,.8),(.8,1.01)):
    v=[b for a,b,_ in q if lo<=a<hi];print('conf',lo,hi,len(v),np.mean(v) if v else None)
sm=lambda z:(lambda p:p/p.sum(1,keepdims=True))(np.exp((z-z.max(1,keepdims=True))/bt))
nl,ot=names.index('not_leaf'),names.index('other_plant')
for t in(1,3,4,5):
    p=sm(Z[t][0]);y=Z[t][1];print(t,'not_leaf catch',(p[y==nl][:,nl]>.5).mean() if (y==nl).any() else None,'false',(p[y!=nl][:,nl]>.5).mean())
    C=sorted({crop[i] for i in sick});M={c:p[:,[i for i in sick if crop[i]==c]].sum(1) for c in C}
    print('  gate .15 false',np.mean([M[crop[b]][i]<.15 for i,b in enumerate(y) if b in sick]),'wrong crop caught',np.mean([M[c][i]<.15 for i,b in enumerate(y) if b in sick for c in C if c!=crop[b]]))
