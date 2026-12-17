"""v150 THE GRAND BAZAAR + MASTER FORGE (bazaar.js, forge.js): caravan stalls every six hours and a material exchange;
quality rolls on every finished craft, named legendaries, reforging with Catacomb materials. Engine hooks: finishCraft
stamps quality, the hero-bonus sum scales by it, and the hero/forge panels show it."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(150)
rep('delete e.crafting,(e.gear??=[]).push({uid:this.game.id("gr_"),id:t.id})',
    'delete e.crafting;const _g={uid:this.game.id("gr_"),id:t.id};window.EOFORGE&&EOFORGE.made(e,_g);(e.gear??=[]).push(_g)')
rep('this.game.notice(e.id,"good",`The forge finished: ${Wi.get(t.id)?.name}`)',
    'this.game.notice(e.id,"good",`The forge finished: ${window.EOFORGE&&Wi.get(t.id)?EOFORGE.text(_g,Wi.get(t.id)):Wi.get(t.id)?.name}`)')
rep('o=r&&Wi.get(r.id);o&&t(o.mods)}return e}', 'o=r&&Wi.get(r.id);o&&t(o.mods,window.EOFORGE?EOFORGE.mult(r):1)}return e}')
rep('<b>${v?dt(v.name):`<span class="dim">No ${p.name.toLowerCase()}</span>`}</b>${v?`<small>${dt(Ul(v.mods))}</small>`:""}',
    '<b>${v?(window.EOFORGE?EOFORGE.label(x,v):dt(v.name)):`<span class="dim">No ${p.name.toLowerCase()}</span>`}</b>${v?`<small>${dt(Ul(window.EOFORGE?EOFORGE.mods(x,v):v.mods))}</small>`:""}')
rep('data-uid="${w.uid}">${A.icon} ${dt(A.name)}', 'data-uid="${w.uid}">${A.icon} ${window.EOFORGE?EOFORGE.label(w,A):dt(A.name)}')
rep('return`<li>${l.icon} ${dt(l.name)}', 'return`<li>${l.icon} ${window.EOFORGE?EOFORGE.label(o,l):dt(l.name)}')
inject("forge.js", "v150 the Master Forge")
inject("bazaar.js", "v150 the Grand Bazaar")
save()
