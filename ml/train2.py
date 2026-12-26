import numpy as np,torch,json,cv2,time,sys,random
import torch.nn as nn,torch.nn.functional as F
from efficientnet_lite_pytorch import EfficientNet
from efficientnet_lite0_pytorch_model import EfficientnetLite0ModelFile
_l=torch.load
torch.load=lambda *a,**k:_l(*a,**{**k,'weights_only':False})
torch.manual_seed(1);np.random.seed(1);random.seed(1);cv2.setNumThreads(1);torch.set_num_threads(2)
names=json.load(open('names2.json'));old=json.load(open('names.json'));K=len(names)
X1,X2=np.load('/tmp/X1.npy',mmap_mode='r'),np.load('/tmp/X2.npy',mmap_mode='r');l1,l2=np.load('/tmp/L1.npz'),np.load('/tmp/L3.npz')
Y=np.concatenate([np.array([names.index(n) for n in old])[l1['Y']],l2['Y']]);T=np.concatenate([l1['T'],l2['T']])
class Both:
    def __getitem__(s,k):
        if np.ndim(k): return np.stack([s[i] for i in k])
        return np.array(X1[k]) if k<len(X1) else np.array(X2[k-len(X1)])
X=Both()
net=EfficientNet.from_pretrained('efficientnet-lite0',weights_path=EfficientnetLite0ModelFile.get_model_file_path(),num_classes=K)
# start from the 29-class model; copy the rows of the classes it already knows
net.load_state_dict(torch.load('net2_e1.pt'))
print(sum(p.numel() for p in net.parameters())/1e6,'M',flush=True)
for n,p in net.named_parameters():
    if n.startswith('_conv_stem') or n.startswith('_bn0') or any(n.startswith(f'_blocks.{i}.') for i in range(5)): p.requires_grad=False
def aug(im):
    S=im.shape[0]; a=random.uniform(-35,35); sc=random.uniform(.85,1.7) if random.random()<.6 else random.uniform(.75,2.6); M=cv2.getRotationMatrix2D((S/2,S/2),a,sc*224/S)
    M[:,2]+=112-S/2+np.array([random.uniform(-25,25),random.uniform(-25,25)])
    o=cv2.warpAffine(im,M,(224,224),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    if random.random()<.5:o=o[:,::-1]
    if random.random()<.3:o=o[::-1]
    o=o.astype(np.float32)
    o=(o-128)*random.uniform(.65,1.35)+128+random.uniform(-35,35); o*=np.array([random.uniform(.88,1.12) for _ in range(3)],np.float32)
    o=np.ascontiguousarray(o)
    if random.random()<.25:o=cv2.GaussianBlur(o,(0,0),random.uniform(.5,1.8))
    if random.random()<.25:
        x,y,w=random.randrange(170),random.randrange(170),random.randrange(20,55);o[y:y+w,x:x+w]=random.uniform(0,255)
    return np.clip(o,0,255)
norm=lambda a:torch.from_numpy((a-127.)/128.).permute(0,3,1,2).float()
def ev(idx):
    net.eval();o=[]
    with torch.no_grad():
        for i in range(0,len(idx),64): o.append(net(norm(X[idx[i:i+64]][:,12:236,12:236].astype(np.float32))))
    return torch.cat(o)
tr0=np.where(T==0)[0];tr2=np.r_[np.where(T==2)[0],np.repeat(np.where(T==6)[0],2)];E=int(sys.argv[1]);B=48
cnt=np.bincount(Y[np.r_[tr0,np.repeat(tr2,2)]],minlength=K);w=torch.tensor((cnt.mean()/np.maximum(cnt,1))**.5,dtype=torch.float32)
steps=E*((len(tr0)+2*len(tr2))//B);opt=torch.optim.AdamW([{'params':[p for n,p in net.named_parameters() if p.requires_grad and not n.startswith('_fc')],'lr':4e-4},{'params':net._fc.parameters(),'lr':3e-3}],weight_decay=2e-2)
sch=torch.optim.lr_scheduler.OneCycleLR(opt,[5e-4,2.5e-3],total_steps=steps+2,pct_start=.08)
s=0;t0=time.time()
for e in range(E):
    order=np.random.permutation(np.r_[tr0,np.repeat(tr2,2)]);net.train()
    for i in range(0,len(order)-B+1,B):
        j=order[i:i+B];x=norm(np.stack([aug(X[k]) for k in j]));y=torch.from_numpy(Y[j]).long()
        l=F.cross_entropy(net(x),y,weight=w,label_smoothing=.08);opt.zero_grad();l.backward();opt.step();sch.step();s+=1
        if s%40==0:print(s,steps,round(l.item(),3),round(time.time()-t0),flush=True)
    for nm,t in(('lab',1),('field',3),('new-own',4),('other-half',5)):
        ii=np.where(T==t)[0];p=ev(ii).numpy();print('EPOCH',e,nm,'top1',(p.argmax(1)==Y[ii]).mean().round(4),'top3',np.mean([Y[k] in np.argsort(-q)[:3] for k,q in zip(ii,p)]).round(4),flush=True)
    torch.save(net.state_dict(),'net3.pt')
