"""v156 THE BATTLE LAB (battlelab.js), the owner's mirror of UDF's Boss Lab: every super titan with where it is or when
it returns, Go / Summon / Test fight, and the Celestial Convergence controls. Adds EOALIEN.labBoss: the same boss
simulator (sE) and report as a real attack, on a copy of the titan, with nothing written back."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(156)
rep('fightBoss(e,t,i,n){if(window.EOCC&&EOCC.blocked(i,t,e,n,this))return this.finish(e,n);',
    'labBoss(t,i,a,f){let s;try{s=window.EOCC?EOCC.def({...i},qs[i.bossType],this):qs[i.bossType]}catch(_){s=qs[i.bossType]}if(!s||!s.phases)return null;const r=(i.maxHp??s.hp)/s.hp,o=Math.floor(Math.random()*2**31),h=sE({seed:o,army:{troops:{...a},mods:It(t),formation:f||"horde"},def:s,hp:i.hp??s.hp,scale:r}),d=this.baseReport(t,i,"boss",`Battle Lab · ${s.name}`,a);d.id="lab_"+o;d.test=1;d.attacker.losses=h.armyLosses;d.attacker.survivors={...h.survivors};d.winner=h.defeated?"attacker":"defender";d.seed=o;d.boss={type:s.id,name:i.name||s.name,hpStart:Math.round(i.hp??s.hp),hpEnd:h.hpEnd,maxHp:i.maxHp??s.hp,phaseStart:h.phaseStart,phaseEnd:h.phaseEnd,defeated:h.defeated,rounds:h.rounds,damage:h.damage};return d}fightBoss(e,t,i,n){if(window.EOCC&&EOCC.blocked(i,t,e,n,this))return this.finish(e,n);')
inject("battlelab.js", "v156 the Battle Lab")
save()
