"""Generate manuscript tables, paired hierarchical bootstrap and figures."""
import numpy as np,pandas as pd,matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from pathlib import Path
ROOT=Path(__file__).parent
d=pd.read_csv(ROOT/'results'/'episodes.csv')
order=['base','dqn','random','qgate','mean','paired','robust5','robust','robust20']
labels={'base':'Base stock','dqn':'Full DQN','random':'Random (10)','qgate':'Q gate (10)','mean':'Mean gate (10)','paired':'Paired gate (10)','robust5':'Robust (5)','robust':'Robust (10)','robust20':'Robust (20)'}
scenarios=['nominal','shift','stress']
rng=np.random.default_rng(12801)
rows=[]
for kind in scenarios:
    z=d[d.scenario==kind]; piv=z.pivot(index=['train_seed','episode'],columns='policy',values='cost')
    for policy in order:
        e=z[z.policy==policy]; diff=(piv[policy]-piv.base).to_numpy().reshape(5,100)
        ci=[]
        for _ in range(3000):
            seed=rng.integers(0,5,5); idx=rng.integers(0,100,(5,100))
            ci.append(diff[seed[:,None],idx].mean())
        lo,hi=np.quantile(ci,[.025,.975])
        cost=e.cost.to_numpy(); tail=np.sort(cost)[-int(.05*len(cost)):]
        rows.append(dict(scenario=kind,policy=policy,cost=cost.mean(),delta=diff.mean(),lo=lo,hi=hi,
           fill=e.fill.mean(),interventions=e.interventions.mean(),cvar95=tail.mean(),bullwhip=e.bullwhip.mean(),backlog=e.customer_backlog.mean(),rollouts=e.rollouts.mean()))
s=pd.DataFrame(rows); s.to_csv(ROOT/'results'/'summary.csv',index=False)
plt.rcParams.update({'font.size':9,'axes.spines.top':False,'axes.spines.right':False,'figure.dpi':150})
colors={'base':'#777777','dqn':'#c36e2c','random':'#9a9a9a','qgate':'#8c6a9c','mean':'#607e9a','paired':'#247a91','robust5':'#58a796','robust':'#006e66','robust20':'#134a43'}
fig,axs=plt.subplots(1,3,figsize=(10,3.8),sharey=True)
for ax,k in zip(axs,scenarios):
    q=s[s.scenario==k].set_index('policy').loc[order]
    for i,p in enumerate(order):
        r=q.loc[p]; ax.errorbar(r.delta,i,xerr=[[r.delta-r.lo],[r.hi-r.delta]],fmt='o',color=colors[p],capsize=3)
    ax.axvline(0,color='.55',lw=.8,ls='--');ax.set_title(k.capitalize());ax.set_xlabel('Cost difference vs. base stock')
    ax.grid(axis='x',alpha=.14);ax.set_yticks(range(len(order)),[labels[p] for p in order]);ax.invert_yaxis()
fig.tight_layout();fig.savefig(ROOT/'results'/'paired_differences.pdf',bbox_inches='tight');fig.savefig(ROOT/'results'/'paired_differences.png',bbox_inches='tight')
fig,axs=plt.subplots(1,3,figsize=(10,3.5))
for ax,k in zip(axs,scenarios):
    q=s[s.scenario==k].set_index('policy')
    for p in order:
        r=q.loc[p]; ax.scatter(r.interventions,r.cost,color=colors[p],s=35, label=labels[p])
    line=q.loc[['base','robust5','robust','robust20']];ax.plot(line.interventions,line.cost,color='#006e66',alpha=.5,lw=1)
    ax.set_title(k.capitalize());ax.set_xlabel('Accepted interventions / 60');ax.set_ylabel('Episode cost');ax.grid(alpha=.15)
handles,labs=axs[-1].get_legend_handles_labels()
fig.legend(handles,labs,loc='lower center',ncol=5,frameon=False,bbox_to_anchor=(.5,-.05));fig.tight_layout(rect=(0,.12,1,1));fig.savefig(ROOT/'results'/'tradeoff.pdf',bbox_inches='tight');fig.savefig(ROOT/'results'/'tradeoff.png',bbox_inches='tight')
print(s.round(3).to_string(index=False))
