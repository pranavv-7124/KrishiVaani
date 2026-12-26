import numpy as np,torch,json
import torch.nn as nn
from efficientnet_lite_pytorch import EfficientNet
names=json.load(open('names.json'));K=len(names)
net=EfficientNet.from_name('efficientnet-lite0',num_classes=K)
net.load_state_dict(torch.load('net.pt'));net.eval()
d=np.load('/tmp/ds.npz');X,Y,T=d['X'],d['Y'],d['T']
norm=lambda a:torch.from_numpy((a.astype(np.float32)-127.)/128.).permute(0,3,1,2)
class W(nn.Module):
    def __init__(s,n):super().__init__();s.n=n
    def forward(s,image):
        f=s.n.extract_features(image);w=s.n._fc.weight;b=s.n._fc.bias
        return f.mean((2,3))@w.t()+b, torch.nn.functional.conv2d(f,w[:,:,None,None])
m=W(net).eval()
def logits(t):
    ii=np.where(T==t)[0];o=[]
    with torch.no_grad():
        for i in range(0,len(ii),64):o.append(m(norm(X[ii[i:i+64]][:,12:236,12:236]))[0])
    return torch.cat(o).numpy(),Y[ii]
with torch.no_grad():
    x=norm(X[:2][:,12:236,12:236]);assert torch.allclose(m(x)[0],net(x),atol=1e-3)
crop=[n.split('_')[0] for n in names];sick=[i for i,n in enumerate(names) if n not in('other_plant','not_leaf')]
def met(z,y):
    top=(z.argmax(1)==y).mean();t3=np.mean([b in np.argsort(-a)[:3] for a,b in zip(z,y)])
    ok=[];per={}
    for a,b in zip(z,y):
        if b not in sick: continue
        k=[i for i in sick if crop[i]==crop[b]];r=k[int(np.argmax(a[k]))]==b;ok.append(r);per.setdefault(crop[b],[]).append(r)
    return dict(top1=float(top),top3=float(t3),known=float(np.mean(ok)),n=len(ok),per={k:(round(float(np.mean(v)),2),len(v)) for k,v in per.items()})
zl,yl=logits(1);zf,yf=logits(3);L,Fd=met(zl,yl),met(zf,yf);print('lab',L);print('field',Fd)
# not-leaf and wrong-crop gates used by the app
sm=lambda z,T:np.exp((z-z.max(1,keepdims=True))/T)/np.exp((z-z.max(1,keepdims=True))/T).sum(1,keepdims=True)
# temperature on field train photos is biased; fit on half of the field test, crop-restricted, and report on the other half
rng=np.random.RandomState(0);ix=[i for i in range(len(yf)) if yf[i] in sick];rng.shuffle(ix);h=len(ix)//2
def nll(I,T_):
    s=0
    for i in I:
        k=[j for j in sick if crop[j]==crop[yf[i]]];p=zf[i][k]/T_;p=np.exp(p-p.max());p/=p.sum();s-=np.log(p[k.index(yf[i])]+1e-9)
    return s/len(I)
Ts=np.arange(.6,4.05,.1);bt=float(Ts[np.argmin([nll(ix[:h],t) for t in Ts])]);print('T',bt,'heldout nll',nll(ix[h:],1),nll(ix[h:],bt))
conf=[];cor=[]
for i in ix:
    k=[j for j in sick if crop[j]==crop[yf[i]]];p=zf[i][k]/bt;p=np.exp(p-p.max());p/=p.sum();conf.append(p.max());cor.append(k[int(p.argmax())]==yf[i])
conf,cor=np.array(conf),np.array(cor)
for lo,hi in((0,.5),(.5,.8),(.8,1.01)):
    q=(conf>=lo)&(conf<hi);print('conf',lo,hi,'n',q.sum(),'acc',cor[q].mean() if q.any() else None)
pl=sm(zl,bt);nl=names.index('not_leaf');print('not_leaf gate: catches',(pl[yl==nl][:,nl]>.5).mean(),'false alarm lab',(pl[yl!=nl][:,nl]>.5).mean(),'field',(sm(zf,bt)[:,nl]>.5).mean())
ot=names.index('other_plant');fs=sm(zf,bt);print('other gate field false alarm',(fs[np.isin(yf,sick)][:,ot]>.75).mean(),'catch',(fs[yf==ot][:,ot]>.75).mean())
torch.onnx.export(m,torch.zeros(1,3,224,224),'leaf_f32.onnx',input_names=['image'],output_names=['logits','cam'],opset_version=17,dynamo=False)
from onnxruntime.quantization import quantize_static,CalibrationDataReader,QuantType,QuantFormat
from onnxruntime.quantization.shape_inference import quant_pre_process
import onnxruntime as ort,os
quant_pre_process('leaf_f32.onnx','leaf_pre.onnx')
class R(CalibrationDataReader):
    def __init__(s):
        ii=np.r_[np.random.RandomState(1).choice(np.where(T==0)[0],150,False),np.random.RandomState(2).choice(np.where(T==2)[0],100,False)];s.it=iter([{'image':norm(X[i:i+1][:,12:236,12:236]).numpy()} for i in ii])
    def get_next(s):return next(s.it,None)
quantize_static('leaf_pre.onnx','leaf_q.onnx',R(),quant_format=QuantFormat.QDQ,per_channel=True,activation_type=QuantType.QUInt8,weight_type=QuantType.QInt8)
def run(f):
    s=ort.InferenceSession(f);r=[]
    for t in(1,3):
        ii=np.where(T==t)[0];z=np.concatenate([s.run(['logits'],{'image':norm(X[i:i+1][:,12:236,12:236]).numpy()})[0] for i in ii]);r.append(met(z,Y[ii]))
    return r
q=run('leaf_q.onnx');print('quant',os.path.getsize('leaf_q.onnx'),[{k:v for k,v in a.items() if k!='per'} for a in q],'f32 size',os.path.getsize('leaf_f32.onnx'))
json.dump(dict(T=bt,f32=[L,Fd],q=q),open('metrics.json','w'))
