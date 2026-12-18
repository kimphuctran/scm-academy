"""Generate self-contained interactive lab from trained seed 11."""
import json,sys
from pathlib import Path
import torch
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from train import model
net=model();net.load_state_dict(torch.load(ROOT/'results'/'weights_11.pt',weights_only=True))
layers=[]
for l in net:
    if isinstance(l,torch.nn.Linear):
        layers.append({'w':l.weight.tolist(),'b':l.bias.tolist()})
weights=json.dumps(layers,separators=(',',':'))
# Quantize to six significant digits for compactness; user-facing demo only.
def rounder(x):
    if isinstance(x,list):return [rounder(a) for a in x]
    if isinstance(x,float):return float(f'{x:.7g}')
    if isinstance(x,dict):return {k:rounder(v) for k,v in x.items()}
    return x
weights=json.dumps(rounder(layers),separators=(',',':'))
buffer=json.loads((ROOT/'results'/'config.json').read_text())['buffer']
src=(ROOT/'exercises'/'demo_template.html').read_text()
(ROOT/'exercises'/'interactive_rl.html').write_text(src.replace('__MODEL__',weights).replace('__BUFFER__',json.dumps(buffer)))
