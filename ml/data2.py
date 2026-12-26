"""Adds rice, wheat, cotton, soybean and sugarcane to the set made by data.py. Expects shallow, blobless clones in /tmp/sc/<owner>__<repo>."""
import subprocess,random,os,json,collections,re,numpy as np,cv2
random.seed(11); R='/tmp/sc/'; S=248
A='ai-agriculture-circuits-and-systems__paddy_disease_classification';P='data/origin/train_images/'
B='bvsteja117__Rice-Disease-Detection-';H='hariompatil47__Wheat_disease_classification';W='awadhks97__Wheat-Leaf-Diseases-Classification-';J='Jack-2486__ACSE';JB='Build your own wheat dataset/'
D='DiyaSapra__cotton-leaf-disease-detection';C='sarabatool483-spec__CottonDiseaseDetection';Y='yang-QAQ__gaoqiang_yangyubin_dongyanyan_Soybean-Leaf-Disease-Identification';G='jonathan8538__SugarcaneLeafDiseaseDetection'
# class, repo, folder, train count, test count, kind: 'own' is a split of the same source, 'other' is a different source from training
J_=[]
def a(c,r,f,tr=0,te=0,k='own'):J_.append((c,r,f,tr,te,k))
for c,f in(('rice_blast','blast'),('rice_brown_spot','brown_spot'),('rice_blight','bacterial_leaf_blight'),('rice_tungro','tungro'),('rice_hispa','hispa'),('rice_borer','dead_heart'),('rice_healthy','normal')):a(c,A,P+f,320,70)
for c,f in(('rice_blast','Leaf Blast'),('rice_brown_spot','Brown Spot'),('rice_blight','Bacterial Leaf Blight'),('rice_healthy','Healthy Rice Leaf')):a(c,B,'Rice_Leaf_AUG/'+f,0,70,'other')
for c,f in(('wheat_healthy','Healthy'),('wheat_yellow_rust','Yellow_rust'),('wheat_brown_rust','Brown_rust')):a(c,H,'Datasets/'+f,260,60)
a('wheat_healthy',J,JB+'Healthy-1693',80,0);a('wheat_mildew',J,JB+'Powdery mildew-1471',320,60);a('wheat_blight',J,JB+'Blight-1457',320,60)
for c,f in(('wheat_yellow_rust','Rusts/valid/yellow_rust_valid'),('wheat_brown_rust','Rusts/valid/brown_rust_valid'),('wheat_healthy','Rusts/valid/healthy_valid'),('wheat_mildew','other/valid/mildew_valid'),('wheat_blight','other/valid/leaf_blight_valid')):a(c,W,f,0,70,'other')
for c,f in(('cotton_bacterial_blight','bacterial_blight'),('cotton_healthy','healthy'),('cotton_leaf_curl','curl_virus'),('cotton_wilt','fussarium_wilt')):a(c,D,'dataset/train/'+f,320,0);a(c,D,'dataset/test/'+f,0,70)
for c,f in(('cotton_leaf_curl','Curl Virus'),('cotton_bacterial_blight','Bactarial Blight'),('cotton_healthy','Healthy')):a(c,C,'Splitted Dataset/test/'+f,0,70,'other')
for c,f in(('soy_healthy','healthy'),('soy_rust','Rust'),('soy_frogeye','Frogeye Leaf Spot'),('soy_pustule','Bacterial Pustule')):a(c,Y,'ALST/dataset/train/'+f,320,0);a(c,Y,'ALST/dataset/test/'+f,0,70)
for c,f in(('cane_healthy','Healthy'),('cane_redrot','RedRot'),('cane_rust','Rust'),('cane_yellow','Yellow'),('cane_mosaic','Mosaic')):a(c,G,'dataset/'+f,320,70)
old=json.load(open('names.json'));new=sorted({j[0] for j in J_},key=lambda n:(n.split('_')[0],n));names=[n for n in old if n not in('other_plant','not_leaf')]+new+['other_plant','not_leaf']
g=lambda r,*x,**k:subprocess.run(['git','-C',R+r,*x],capture_output=True,**k).stdout
tree={r:[(l.split('\t')[0].split()[2],l.split('\t')[1]) for l in g(r,'ls-tree','-r','-z','HEAD').decode('utf8','replace').split('\0') if l] for r in {j[1] for j in J_}}
want=[];need=collections.defaultdict(set)
for c,r,f,tr,te,k in J_:
    fs=sorted((o,p) for o,p in tree[r] if p.rsplit('/',1)[0]==f and re.search(r'\.(jpe?g|png)$',p,re.I));fs=list({o:(o,p) for o,p in fs}.values())
    # whole runs of consecutive photos go to one side, because neighbours often show the same plant
    fs.sort(key=lambda x:x[1]);n=min(tr+te,len(fs));step=len(fs)/max(n,1);sel=[fs[int(i*step)] for i in range(n)];te_=min(te,n//5 if tr else te)
    for i,(o,p) in enumerate(sel):want.append((c,r,o,'te' if i<te_ else 'tr',k));need[r].add(o)
for r,os_ in need.items():
    g(r,'config','gc.auto','0');have=set(subprocess.run(['git','-C',R+r,'cat-file','--batch-all-objects','--batch-check=%(objectname)'],capture_output=True,text=True).stdout.split());m=[o for o in os_ if o not in have];print(r,len(m),flush=True)
    if m:subprocess.run(['git','-C',R+r,'-c','fetch.negotiationAlgorithm=noop','fetch','origin','--no-tags','--no-write-fetch-head','--recurse-submodules=no','--filter=blob:none','--stdin'],input='\n'.join(m)+'\n',text=True,capture_output=True)
def dh(im):
    x=cv2.resize(cv2.cvtColor(im,cv2.COLOR_RGB2GRAY),(9,8),interpolation=cv2.INTER_AREA).astype(int);return np.packbits((x[:,1:]>x[:,:-1]).ravel())
X=[];Yy=[];T=[];HS=[];kind={('tr','own'):0,('tr','other'):0,('te','own'):4,('te','other'):5};proc={}
for c,r,o,s,k in want:
    p=proc.get(r) or proc.setdefault(r,subprocess.Popen(['git','-C',R+r,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE))
    p.stdin.write((o+'\n').encode());p.stdin.flush();h=p.stdout.readline().split()
    if h[1]!=b'blob':continue
    b=p.stdout.read(int(h[2]));p.stdout.read(1);im=cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_COLOR)
    if im is None:continue
    H_,W_=im.shape[:2];q=min(H_,W_);im=im[(H_-q)//2:(H_-q)//2+q,(W_-q)//2:(W_-q)//2+q];im=cv2.cvtColor(cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)
    X.append(im);Yy.append(names.index(c));T.append(kind[(s,k)]);HS.append(dh(im))
n_=len(X);A_=np.empty((n_,S,S,3),np.uint8)
for i in range(n_):A_[i]=X[i];X[i]=None
X=A_;Yy=np.array(Yy);T=np.array(T);HS=np.stack(HS);bits=np.array([bin(i).count('1') for i in range(256)])
tr=np.where(T==0)[0];drop=[i for i in np.where(T>0)[0] if bits[HS[tr]^HS[i]].sum(1).min()<=5];keep=np.setdiff1d(np.arange(len(X)),drop);print('test photos dropped as near copies of training photos:',collections.Counter((names[Yy[i]].split('_')[0],int(T[i])) for i in drop))
X,Yy,T=X[keep],Yy[keep],T[keep]
np.save('/tmp/X2.npy',X);np.savez('/tmp/L2.npz',Y=Yy,T=T);json.dump(names,open('names2.json','w'))
print(len(names),collections.Counter((names[y],int(t)) for y,t in zip(Yy,T)))
