"""Held-out paired experiments; the advice gate never observes realised future demand."""
import os
os.environ['OMP_NUM_THREADS']='1'
os.environ['MKL_NUM_THREADS']='1'
import json, csv
from pathlib import Path
import numpy as np, torch
from scm import *
from train import model
torch.set_num_threads(1)
ROOT=Path(__file__).parent
BUDGET=10; M=32; H=8

def paired_rollout(s,q0,q1,cap,buffer,rng,remaining,m=M,h=H,scale=1.0,shock=0.0):
    """Same simulated future for each pair, baseline continuation, forecast-only model."""
    n=len(s.I); h=min(h,remaining)
    ids=np.repeat(np.arange(n),m)
    u=s.copy(ids); v=s.copy(ids)
    d=rng.poisson(np.repeat(np.maximum(s.f*scale,1),m)[:,None],size=(n*m,h))
    caps=np.full((n*m,h),20); caps[:,0]=np.repeat(cap,m)
    for k in range(1,h):
        # Forecast model: an observed shortage can persist; recovery chance 0.35.
        caps[:,k]=np.where((caps[:,k-1]<20)&(rng.random(n*m)>.35),caps[:,k-1],20)
        if shock: caps[:,k]=np.where((caps[:,k]==20)&(rng.random(n*m)<shock),3,caps[:,k])
    g=np.zeros(n*m); components=np.zeros((n*m,3))
    for k in range(h):
        a,b=(q0[ids],q1[ids]) if k==0 else (base(u,buffer),base(v,buffer))
        cu,_,pu,_=u.step(a,d[:,k],caps[:,k]); cv,_,pv,_=v.step(b,d[:,k],caps[:,k])
        g+=cu-cv; components+=pu-pv
    g=g.reshape(n,m)
    return g.mean(1),g.std(1,ddof=1)/np.sqrt(m),components.reshape(n,m,3).mean(1)

def run(net,d,c,buffer,policy,seed,budget=BUDGET):
    n=len(d); s=State(n); rng=np.random.default_rng(seed)
    used=np.zeros(n,int); total=np.zeros(n); service=np.zeros(n); order=np.zeros((n,T,3))
    comps=np.zeros((n,3)); advice=np.zeros(n); back=np.zeros(n)
    if policy=='random':
        timetable=np.argsort(rng.random((n,T)),axis=1)[:,:budget]; schedule=np.zeros((n,T),bool)
        np.put_along_axis(schedule,timetable,True,axis=1)
    for t in range(T):
        q0=base(s,buffer)
        with torch.no_grad(): values=net(torch.from_numpy(s.features(c[:,t],T-t))).numpy()
        a=values.argmax(1); q1=action(s,buffer,a)
        different=np.any(q0!=q1,axis=1); eligible=different&(used<budget)
        mask=np.zeros(n,bool)
        if policy=='dqn': mask=different
        elif policy=='random': mask=eligible&schedule[:,t]
        elif policy=='qgate': mask=eligible&((values.max(1)-values[:,13])>.025)
        elif policy in ('paired','mean','robust'):
            idx=np.flatnonzero(eligible)
            if len(idx):
                gain,se,_=paired_rollout(s.copy(idx),q0[idx],q1[idx],c[idx,t],buffer,rng,T-t)
                score=gain-(1.645*se if policy!='mean' else 0)
                if policy=='robust':
                    for scale,shock in [(0.8,0.0),(1.25,0.12)]:
                        g,z,_=paired_rollout(s.copy(idx),q0[idx],q1[idx],c[idx,t],buffer,rng,T-t,scale=scale,shock=shock)
                        score=np.minimum(score,g-1.645*z)
                mask[idx]=score>0
                advice[idx]+=1
        q=np.where(mask[:,None],q1,q0); used+=mask
        co,served,cp,_=s.step(q,d[:,t],c[:,t]); total+=co; service+=served; comps+=cp; order[:,t,:]=q
        back+=s.B[:,0]
    return np.column_stack([total,service/np.maximum(d.sum(1),1),used,comps,back,
                            order.var(1)[:,2]/np.maximum(d.var(1),1e-8),advice])

def main():
    import argparse
    p=argparse.ArgumentParser(); p.add_argument('--pilot',action='store_true'); a=p.parse_args()
    conf=json.loads((ROOT/'results'/'config.json').read_text()); buffer=conf['buffer']
    rows=[]
    for seed in conf['training_seeds']:
        net=model(); net.load_state_dict(torch.load(ROOT/'results'/f'weights_{seed}.pt',weights_only=True)); net.eval()
        for j,kind in enumerate(['nominal','shift','stress']):
            d,c=scenario((900000 if a.pilot else 1200000)+seed*100+j,100,kind)
            for i,policy in enumerate(['base','dqn','random','qgate','mean','paired'] if a.pilot else ['base','dqn','random','qgate','mean','paired','robust','robust5','robust20']):
                actual='robust' if policy.startswith('robust') else policy
                budget={'robust5':5,'robust20':20}.get(policy,BUDGET)
                out=run(net,d,c,buffer,actual,740000+seed*100+j,budget) # paired and mean use same RNG start
                rows.extend([[seed,kind,e,policy,*row] for e,row in enumerate(out)])
                print(seed,kind,policy,np.round(out[:,0].mean(),2),np.round(out[:,2].mean(),2),flush=True)
    with (ROOT/'results'/('pilot_episodes.csv' if a.pilot else 'episodes.csv')).open('w',newline='') as f:
        w=csv.writer(f); w.writerow(['train_seed','scenario','episode','policy','cost','fill','interventions','holding','backlog','ordering','customer_backlog','bullwhip','rollouts']); w.writerows(rows)

if __name__=='__main__': main()
