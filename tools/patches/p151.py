"""v151 THE BEAST SANCTUARY (sanctuary.js): orphaned cubs found after beast hunts, cared for in a paddock in the city;
bond and mood give small bonuses. Engine hooks: a beast defeat calls EOSANCT.post; the hero-bonus sum adds
EOSANCT.mods; ef.mkBeast builds a beast rig (same rigs and sculpts as the map)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(151)
rep('(window.EOCC&&EOCC.post(i,s,h,t,d,e,this)),', '(window.EOCC&&EOCC.post(i,s,h,t,d,e,this)),(window.EOSANCT&&EOSANCT.post(s,h,t,d,this)),')
rep('o&&t(o.mods,window.EOFORGE?EOFORGE.mult(r):1)}return e}', 'o&&t(o.mods,window.EOFORGE?EOFORGE.mult(r):1)}window.EOSANCT&&EOSANCT.mods(a,t);return e}')
rep('watchReport:mc,audio:Me}', 'watchReport:mc,audio:Me,beastDefs:()=>qs,mkBeast:(id,k)=>{const p=qs[id];if(!p)return null;const y=new Hg(p.rig,ic(hi.renderer,hi.q.level),p.scale*k);window.EOBOSS&&EOBOSS(y,p,"map");p.tint&&(y.hullMat.color.set(p.tint),y.hullMat.metalness=.05,y.hullMat.roughness=.85);return y}}')
inject("sanctuary.js", "v151 the Beast Sanctuary")
save()
