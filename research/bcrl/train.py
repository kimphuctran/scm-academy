import os
os.environ['OMP_NUM_THREADS']='1'
os.environ['MKL_NUM_THREADS']='1'
import numpy as np, torch, torch.nn as nn
from itertools import product
from pathlib import Path
from scm import *
torch.set_num_threads(1)
ROOT=Path(__file__).parent
def model():
    return nn.Sequential(nn.Linear(22,96),nn.ReLU(),nn.Linear(96,96),nn.ReLU(),nn.Linear(96,N_ACT))
def tune():
    d,c=scenario(5501,192,'train')
    results=[]
    for b in product([0,5,10,15,20],repeat=3):
        results.append((execute(d,c,b).mean(),b))
    return sorted(results)[0], sorted(results)
def train(seed,buffer,steps=4000,n=48):
    np.random.seed(seed); torch.manual_seed(seed)
    rng=np.random.default_rng(seed)
    net=model(); target=model(); target.load_state_dict(net.state_dict())
    opt=torch.optim.AdamW(net.parameters(),lr=7e-4)
    memory=100000
    X=np.zeros((memory,22),np.float32); Y=X.copy(); A=np.zeros(memory,int); R=np.zeros(memory,np.float32); D=np.zeros(memory,np.float32)
    size=0; pos=0
    history=[]
    for k in range(steps):
        t=k%T
        if t==0:
            s=State(n); d,c=scenario(seed*100000+k,n,'train'); episode=np.zeros(n)
        x=s.features(c[:,t],T-t)
        eps=max(.06,1-k/(steps*.75))
        with torch.no_grad(): a=net(torch.from_numpy(x)).argmax(1).numpy()
        a=np.where(rng.random(n)<eps,rng.integers(0,N_ACT,n),a)
        co,*_=s.step(action(s,buffer,a),d[:,t],c[:,t]); episode+=co
        y=s.features(c[:,min(t+1,T-1)],T-t-1)
        ix=(np.arange(n)+pos)%memory
        X[ix],Y[ix],A[ix],R[ix],D[ix]=x,y,a,-co/100,float(t==T-1)
        pos=(pos+n)%memory; size=min(memory,size+n)
        if size>=1024:
            j=rng.integers(0,size,256)
            xx,yy=torch.from_numpy(X[j]),torch.from_numpy(Y[j])
            with torch.no_grad():
                at=net(yy).argmax(1)
                z=torch.from_numpy(R[j])+.98*(1-torch.from_numpy(D[j]))*target(yy).gather(1,at[:,None])[:,0]
            pred=net(xx).gather(1,torch.from_numpy(A[j])[:,None])[:,0]
            loss=nn.functional.smooth_l1_loss(pred,z)
            opt.zero_grad(); loss.backward(); nn.utils.clip_grad_norm_(net.parameters(),5); opt.step()
            if k%120==0: target.load_state_dict(net.state_dict())
        if t==T-1: history.append([k,episode.mean()])
    torch.save(net.state_dict(),ROOT/'results'/f'weights_{seed}.pt')
    np.savetxt(ROOT/'results'/f'train_{seed}.csv',history,delimiter=',',header='iteration,training_cost',comments='')
    return net

if __name__=='__main__':
    import argparse,json
    p=argparse.ArgumentParser(); p.add_argument('--steps',type=int,default=4000); p.add_argument('--seeds',type=int,nargs='+',default=[11,22,33,44,55]); args=p.parse_args()
    best,all_=tune(); buffer=list(best[1]); print('Tuned buffer:',best,flush=True)
    (ROOT/'results'/'config.json').write_text(json.dumps({'buffer':buffer,'training_seeds':args.seeds,'steps':args.steps,'tuning_seed':5501},indent=2))
    np.savetxt(ROOT/'results'/'tuning.csv',[[*b,c] for c,b in all_],delimiter=',',header='buffer0,buffer1,buffer2,mean_cost',comments='')
    for seed in args.seeds:
        train(seed,buffer,args.steps); print('trained',seed,flush=True)
