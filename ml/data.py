import json,subprocess,random,os,collections,numpy as np,cv2,sys
random.seed(7)
# Expects three clones: PlantVillage at /tmp/pv, PlantDoc at /tmp/pdoc, imagenet-sample-images at /tmp/insample.
PV='/tmp/pv'
def git(*a,inp=None): return subprocess.run(['git','-C',PV,*a],capture_output=True,input=inp).stdout
C=[('apple_scab','Apple___Apple_scab'),('apple_black_rot','Apple___Black_rot'),('apple_rust','Apple___Cedar_apple_rust'),('apple_healthy','Apple___healthy'),
('maize_gray_leaf_spot','Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot'),('maize_common_rust','Corn_(maize)___Common_rust_'),('maize_northern_blight','Corn_(maize)___Northern_Leaf_Blight'),('maize_healthy','Corn_(maize)___healthy'),
('grape_black_rot','Grape___Black_rot'),('grape_esca','Grape___Esca_(Black_Measles)'),('grape_leaf_blight','Grape___Leaf_blight_(Isariopsis_Leaf_Spot)'),('grape_healthy','Grape___healthy'),
('pepper_bacterial_spot','Pepper,_bell___Bacterial_spot'),('pepper_healthy','Pepper,_bell___healthy'),
('potato_early_blight','Potato___Early_blight'),('potato_late_blight','Potato___Late_blight'),('potato_healthy','Potato___healthy'),
('tomato_bacterial_spot','Tomato___Bacterial_spot'),('tomato_early_blight','Tomato___Early_blight'),('tomato_late_blight','Tomato___Late_blight'),('tomato_leaf_mold','Tomato___Leaf_Mold'),('tomato_septoria','Tomato___Septoria_leaf_spot'),('tomato_spider_mites','Tomato___Spider_mites Two-spotted_spider_mite'),('tomato_target_spot','Tomato___Target_Spot'),('tomato_yellow_curl','Tomato___Tomato_Yellow_Leaf_Curl_Virus'),('tomato_mosaic','Tomato___Tomato_mosaic_virus'),('tomato_healthy','Tomato___healthy')]
names=[c for c,_ in C]+['other_plant','not_leaf']; ix={n:i for i,n in enumerate(names)}
OTH=['Blueberry___healthy','Cherry_(including_sour)___Powdery_mildew','Cherry_(including_sour)___healthy','Orange___Haunglongbing_(Citrus_greening)','Peach___Bacterial_spot','Peach___healthy','Raspberry___healthy','Soybean___healthy','Squash___Powdery_mildew','Strawberry___Leaf_scorch','Strawberry___healthy']
files=git('-c','core.quotepath=off','ls-tree','-r','-z','--name-only','HEAD','raw/color').decode().split('\0')
by=collections.defaultdict(list)
for f in files:
    p=f.split('/')
    if len(p)>3: by[p[2]].append(f)
lm=json.loads(git('show','HEAD:leaf-map.json'))
def gid(f,cls):
    b=f.split('/')[-1]; k=b.split('___')[-1].rsplit('.',1)[0].lower().replace('copy','').strip()
    v=lm.get(k); 
    if v:
        for x in v:
            if x.startswith(cls+':::'): return x
    return b
pick=[]; mapped=0;tot=0
def split(cls,ntr,nte,y):
    global mapped,tot
    g=collections.defaultdict(list)
    for f in by[cls]:
        i=gid(f,cls); mapped+=':::' in i; tot+=1; g[i].append(f)
    ks=sorted(g); random.shuffle(ks); te=[];tr=[]
    for k in ks:
        if len(te)<nte: te+=g[k]
        elif len(tr)<ntr: tr+=g[k]
    pick.extend((f,y,'te') for f in te[:nte]); pick.extend((f,y,'tr') for f in tr[:ntr])
for n,c in C: split(c,300,min(80,len(by[c])//5),ix[n])
for c in OTH: split(c,60,12,ix['other_plant'])
print('leaf-id mapped',mapped,'/',tot,'picked',len(pick),flush=True)
paths=sorted({f for f,_,_ in pick})
open('/tmp/pvpaths','w').write('\0'.join(paths))
# materialise only these blobs
subprocess.run(['git','-C',PV,'checkout','HEAD','--pathspec-from-file=/tmp/pvpaths','--pathspec-file-nul'],env={**os.environ,'GIT_LITERAL_PATHSPECS':'1'},check=True)
S=248
def load(p):
    im=cv2.imread(p,cv2.IMREAD_COLOR)
    if im is None: return None
    h,w=im.shape[:2]; s=min(h,w); im=im[(h-s)//2:(h-s)//2+s,(w-s)//2:(w-s)//2+s] if max(h,w)/s<1.9 else im
    return cv2.cvtColor(cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)
X=[];Y=[];T=[]   # T: 0 pv train,1 pv test,2 pd train,3 pd test
def add(p,y,t):
    im=load(p)
    if im is not None: X.append(im);Y.append(y);T.append(t)
for f,y,s in pick: add(f'{PV}/{f}',y,0 if s=='tr' else 1)
PDM={'Apple Scab Leaf':'apple_scab','Apple leaf':'apple_healthy','Apple rust leaf':'apple_rust','Bell_pepper leaf spot':'pepper_bacterial_spot','Bell_pepper leaf':'pepper_healthy','Corn Gray leaf spot':'maize_gray_leaf_spot','Corn leaf blight':'maize_northern_blight','Corn rust leaf':'maize_common_rust','Potato leaf early blight':'potato_early_blight','Potato leaf late blight':'potato_late_blight','Tomato Early blight leaf':'tomato_early_blight','Tomato Septoria leaf spot':'tomato_septoria','Tomato leaf bacterial spot':'tomato_bacterial_spot','Tomato leaf late blight':'tomato_late_blight','Tomato leaf mosaic virus':'tomato_mosaic','Tomato leaf yellow virus':'tomato_yellow_curl','Tomato leaf':'tomato_healthy','Tomato mold leaf':'tomato_leaf_mold','Tomato two spotted spider mites leaf':'tomato_spider_mites','grape leaf black rot':'grape_black_rot','grape leaf':'grape_healthy'}
for sp,t in(('train',2),('test',3)):
    for d in sorted(os.listdir(f'/tmp/pdoc/{sp}')):
        for f in sorted(os.listdir(f'/tmp/pdoc/{sp}/{d}')): add(f'/tmp/pdoc/{sp}/{d}/{f}',ix[PDM.get(d,'other_plant')],t)
nl=sorted(f for f in os.listdir('/tmp/insample') if f.lower().endswith(('jpeg','jpg'))); random.shuffle(nl)
for i,f in enumerate(nl): add(f'/tmp/insample/{f}',ix['not_leaf'],1 if i<150 else 0)
X=np.stack(X);Y=np.array(Y);T=np.array(T);np.savez('/tmp/ds.npz',X=X,Y=Y,T=T);json.dump(names,open('names.json','w'))
print(X.shape,collections.Counter(T.tolist()),flush=True)
