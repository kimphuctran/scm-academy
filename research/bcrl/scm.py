"""Vectorised three-echelon supply-chain simulator; all decisions precede demand."""
import numpy as np
from itertools import product
L=np.array([2,2,3])
HOLD=np.array([1.0,0.65,0.4])
BACK=np.array([8.0,0.25,0.25,0.25])
ADJ=np.array(list(product([-4,0,4],repeat=3)))
N_ACT=len(ADJ)
QMAX=24
T=60

def scenario(seed,n=1,kind="train",T=T):
    r=np.random.default_rng(seed)
    t=np.arange(T)
    phase=r.uniform(0,2*np.pi,(n,1))
    mean=8+2*np.sin(t[None,:]*2*np.pi/18+phase)
    if kind=="nominal": mean=np.full((n,T),8.)
    elif kind=="stress":
        mean+=5*((t>=15)&(t<34))[None,:]
    elif kind=="shift":
        mean+=3*((t>=24))[None,:]
    elif kind=="train":
        change=r.uniform(-2,4,(n,1))
        mean+=change*((t>=18)&(t<40))[None,:]
    demand=r.poisson(np.maximum(mean,1))
    caps=np.full((n,T),20,dtype=int)
    if kind!="nominal":
        starts=r.integers(10,36,n)
        dur=8 if kind=="stress" else 4
        for i,k in enumerate(starts):
            caps[i,k:k+dur]=3 if kind=="stress" else 7
    return demand,caps

class State:
    def __init__(self,n):
        self.I=np.tile([16.,16.,20.],(n,1))
        self.B=np.zeros((n,4))
        self.P=np.zeros((n,3,3))
        self.P[:,0,:2]=8; self.P[:,1,:2]=8; self.P[:,2,:3]=8
        self.f=np.full(n,8.)
        self.prev=np.full((n,3),8.)
    def copy(self,idx=None):
        out=State.__new__(State)
        for k,v in vars(self).items(): setattr(out,k,v.copy() if idx is None else v[idx].copy())
        return out
    def pos(self):
        return self.I+self.P.sum(axis=2)+self.B[:,1:]-self.B[:,:3]
    def features(self,cap,remaining):
        n=len(self.I)
        return np.column_stack([self.I/32,self.B/32,self.P.reshape(n,-1)/24,
             self.f/12,self.prev/24,np.asarray(cap)/24,np.full(n,remaining/T)]).astype(np.float32)
    def step(self,q,d,cap):
        q=np.clip(np.rint(q),0,QMAX)
        prior_i=self.I.sum(axis=1)+self.P.sum((1,2))
        received=self.P[:,:,0].copy()
        self.P[:,:,:-1]=self.P[:,:,1:]; self.P[:,:,-1]=0
        self.I+=received
        need=self.B+np.column_stack([d,q])
        ship=np.minimum(np.column_stack([self.I,cap]),need)
        self.I-=ship[:,:3]; self.B=need-ship
        for j,l in enumerate(L): self.P[:,j,l-1]+=ship[:,j+1]
        self.f=.72*self.f+.28*d
        self.prev=q
        holding=self.I@HOLD; backlog=self.B@BACK; ordering=.06*q.sum(axis=1)
        cost=holding+backlog+ordering
        immediate=np.minimum(np.maximum(ship[:,0]-(need[:,0]-d),0),d)
        assert np.allclose(self.I.sum(1)+self.P.sum((1,2)),prior_i+ship[:,3]-ship[:,0])
        return cost,immediate,np.column_stack([holding,backlog,ordering]),ship

def base(s,buffer):
    return np.clip(np.rint(s.f[:,None]*(L+1)+np.asarray(buffer)-s.pos()),0,QMAX)
def action(s,buffer,a): return np.clip(base(s,buffer)+ADJ[a],0,QMAX)
def execute(d,c,buffer):
    s=State(len(d)); costs=np.zeros(len(d))
    for t in range(d.shape[1]):
        co,*_=s.step(base(s,buffer),d[:,t],c[:,t]); costs+=co
    return costs
