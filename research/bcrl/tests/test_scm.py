import unittest,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import numpy as np
from scm import *
from evaluate import paired_rollout,run
from train import model
class Tests(unittest.TestCase):
    def test_supply_conservation_and_fifo(self):
        s=State(4);d,c=scenario(126,4,'stress')
        for t in range(T):
            stock=(s.I.sum(1)+s.P.sum((1,2))).copy()
            old_b=s.B[:,0].copy()
            q=np.full((4,3),24)
            _,served,_,ship=s.step(q,d[:,t],c[:,t])
            np.testing.assert_allclose(s.I.sum(1)+s.P.sum((1,2)),stock+ship[:,3]-ship[:,0])
            self.assertTrue((s.I>=0).all() and (s.B>=0).all() and (s.P>=0).all())
            self.assertTrue((ship[:,3]<=c[:,t]).all())
            np.testing.assert_allclose(served,np.minimum(d[:,t],np.maximum(0,ship[:,0]-old_b)))
    def test_pairing_zero(self):
        s=State(4);q=base(s,[15,10,10])
        gain,se,cp=paired_rollout(s,q,q,np.full(4,20),[15,10,10],np.random.default_rng(1),T)
        np.testing.assert_equal(gain,0); np.testing.assert_equal(se,0); np.testing.assert_equal(cp,0)
    def test_budget_and_zero_equivalence(self):
        d,c=scenario(81,8,'stress');m=model()
        a=run(m,d,c,[15,10,10],'robust',4,0);b=run(m,d,c,[15,10,10],'base',4)
        np.testing.assert_allclose(a,b)
        z=run(m,d,c,[15,10,10],'robust',4,3);self.assertTrue((z[:,2]<=3).all())
    def test_action_and_seed(self):
        d,c=scenario(6,5,'train');d2,c2=scenario(6,5,'train')
        np.testing.assert_equal(d,d2);np.testing.assert_equal(c,c2)
        s=State(5)
        for a in range(N_ACT):
            q=action(s,[15,10,10],np.full(5,a))
            self.assertTrue(((q>=0)&(q<=24)).all())
if __name__=='__main__':unittest.main()
