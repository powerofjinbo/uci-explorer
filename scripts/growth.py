"""Select general canopy shapes for sites without a matching inventory record.

This is a model of visible crown structure. It never infers the presence of
ornamental blooms. No field identifiers or surveyed coordinates are features.
"""

from collections import Counter

import numpy as np

from terrain import TOP, LEFT, WIDTH, DEPTH
from fetch import TILES
from crowns import vegetation, WORK, returns


def layers(terrain):
    # Maximum, vertical scatter and laser penetration can look quite
    # different on adjacent trees whose highest returns coincide.
    n=(DEPTH+1)*(WIDTH+1)
    total=np.zeros(n,'f')
    moment=np.zeros(n,'f')
    second=np.zeros(n,'f')
    peak=np.zeros(n,'f')
    for tile in TILES:
        data=returns(tile,terrain)
        if not len(data): continue
        i=np.rint(data[:,0]-LEFT).astype('i')
        j=np.rint(data[:,1]-TOP).astype('i')
        idx=i+j*(WIDTH+1)
        height=data[:,2]
        np.add.at(total,idx,1.)
        np.add.at(moment,idx,height)
        np.add.at(second,idx,height**2)
        np.maximum.at(peak,idx,height)
    moment/=np.maximum(1,total)
    second=np.sqrt(np.maximum(0,second/np.maximum(total,1)-moment**2))
    return np.stack([a.reshape(DEPTH+1,WIDTH+1) for a in (peak,total,moment,second)])


def features(trees,context):
    terrain,dem,_,roofs,_=context
    color=vegetation()
    surface=layers(terrain)
    # Sample annuli and wedges about every stem, using a height-dependent
    # radius independent of the incoming placeholder tree's species or width.
    px=np.array([[t.x-LEFT,t.z-TOP,t.h] for t in trees])
    results=[]
    theta=np.arange(24)*(np.pi/12.)
    radius=np.array([0,.074,.145,.242,.349,.448,.577,.721,.879])
    X=np.outer(radius,np.cos(theta))
    Z=np.outer(radius,np.sin(theta))
    for i in range(0,len(px),512):
        x,z,h=px[i:i+512].T[:,:,None,None]
        extent=np.clip(h,4.6,15.)
        a=np.clip(np.rint(x+extent*X).astype('i'),0,WIDTH)
        b=np.clip(np.rint(z+extent*Z).astype('i'),0,DEPTH)
        peak,count,avg,sd=surface[:,b,a]
        r,g,blue,nir=color[:,b,a].astype('f')
        valid=~roofs[b,a]
        high=np.where(valid,peak/h,0)
        target=(high>.38)&(high<1.34)
        usable=target&(g>32)&(r>22)
        normalized=(nir-r)/(nir+r+1.)
        green=(2*g-r-blue)/(g+r+blue+1.)
        row=[h[:,0]]
        def add(*parts):
            row.extend(np.reshape(k,(len(x),-1)) for k in parts)
        for y in (high,np.where(valid,dem[b,a]/h,0),count*valid,avg*valid/h,sd*valid/h,target,normalized,green):
            add(np.mean(y,axis=2),np.std(y,axis=2))
        for band in (r,g,blue,nir,normalized,green,(r-blue)/(g+5.),nir/(g+8.)):
            for mask in (usable&(X**2+Z**2<.084),usable&(X**2+Z**2<.276)):
                k=np.maximum(1,np.sum(mask,axis=(1,2)))
                m=np.sum(mask*band,axis=(1,2))/k
                std=np.sum(mask*(band-m[:,None,None])**2,axis=(1,2))/k
                add(m,std)
        for lower in (.25,.45,.68,.845):
            weights=(high>lower)&(high<1.27)
            edge=np.max(weights*radius[None,:,None],axis=1)
            add(np.percentile(edge,[10,25,50,75,90],axis=1).T,np.std(edge,axis=1),
                np.mean(np.abs(edge-np.roll(edge,12,axis=1)),axis=1))
        results.append(np.concatenate(row,axis=1).astype('f'))
    return np.vstack(results)


def shape_probabilities(trees,context,audit=False):
    from sklearn.ensemble import ExtraTreesClassifier
    from sklearn.model_selection import GroupKFold

    # Group broadleaf, conifer, gum and palm silhouettes. The last class
    # is deliberately never assigned by the classifier (few examples).
    forms=np.array([t.form for t in trees])
    known=np.array([t.source in ('infill','paired') for t in trees])
    y=np.select([np.isin(forms,c) for c in [[6,8,9,14,15,16],[2,17],[7]]],
                [1,2,3],default=0)
    x=features(trees,context)
    y,X=y[known],x[known]
    clf=ExtraTreesClassifier(n_estimators=192,max_features=.33,min_samples_leaf=2,n_jobs=5,random_state=83717)
    if audit:
        # Withhold whole 120 m blocks, avoiding close pairs in the same
        # street or planting bed leaking labels into the held-out set.
        blocks=np.array([np.floor(t.x/120)*512+np.floor(t.z/120) for t in trees])[known]
        p=np.zeros((len(y),4))
        for train,test in GroupKFold(n_splits=4).split(X,y,blocks):
            p[test]=clf.fit(X[train],y[train]).predict_proba(X[test])
        print('Validation on',len(y),'inventory matches. Overall:',round(float(np.mean(y==p.argmax(1))),4))
        for j,limit in [(1,.61),(2,.39),(3,.5)]:
            subset=p[:,j]>=limit
            if np.any(subset):
                print('Group',j,int(subset.sum()),'votes over',limit,'precision',round(float(np.mean(y[subset]==j)),4))
            else:
                print('Group',j,'no confident votes')
    return clf.fit(X,y).predict_proba(x)


def choose_shapes(trees,context,proportions,audit=False):
    counts=Counter()
    p=shape_probabilities(trees,context,audit)
    for (broad,conifer,gum,_),t in zip(p,trees):
        if t.source in ('infill','paired','plan'):continue
        if t.source=='grove' and t.form not in (4,5,7,13,19,20,21):continue
        # Select from families with credible held-out precision. Preserve
        # the radial fit (calculated after this pass) even if uncertain.
        w,h=t.width,t.h
        if conifer>=.61:
            target=9 if w/h<.665 else 6
        elif gum>=.39:
            target=2
        elif broad>.6 and w>.972*h:
            target=0
        else:
            target=1
        counts[target]+=1
        if t.form==target:continue
        t.form=target
        t.dbh,prior=proportions(target,h)
        if target in (2,6,9) or h>14.7:
            t.width=float(np.clip(w,.685*prior,1.224*prior))
            t.depth=float(np.clip(t.depth,.62*prior,1.178*prior))
    print('Envelope estimates',counts,flush=True)

