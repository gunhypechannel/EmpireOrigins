"""v159 TWO MORE INVASION SEASONS (invx.js): the Continuum (Season of Ruin, cycle 7) and the Hollow Choir (Season of Stone
Eyes, cycle 9), mirroring UDF's third and fourth invasions, on the existing invasion engine. Hooks: unit choice, rebuilt
machines / choir echoes, the Resurrection Ark doubling wave speed like the Mirror Gate, raid-boss credit, names, icons and
descriptions. The Battle Lab's Seasons and Invasions tabs list them."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(159)
rep('function C(t,e,a){const r=B(e),o=r<1?1:Math.max(1,Math.min(18,2+Math.round(r*1.6)));',
    'function C(t,e,a){const r=B(e),o=r<1?1:Math.max(1,Math.min(18,2+Math.round(r*1.6)));{const X=window.EOINVX&&EOINVX.unit(t,r,o,a);if(X)return X}')
rep('function N(t){for(const e of t.world.entities.values())if(e.bossType==="mirrorgate"&&(e.hp??0)>0)return!0;return!1}',
    'function N(t,k){for(const e of t.world.entities.values())if((k==="cont"?e.bossType==="resark":e.bossType==="mirrorgate")&&(e.hp??0)>0)return!0;return!1}')
rep('const i=r.kind==="mirror"&&N(e)?', 'const i=(r.kind==="mirror"||r.kind==="cont")&&N(e,r.kind)?')
rep('if(e&&(e.bossType==="shellmatriarch"||e.bossType==="mirrorgate"))return W(t,e);', 'if(e&&(e.bossType==="shellmatriarch"||e.bossType==="mirrorgate"||e.bossType==="resark"||e.bossType==="cantor"))return W(t,e);')
rep('l.name=r.small?"Mirror Shard":n.name', 'l.name=r.small?(window.EOINVX?EOINVX.small(e.kind,n.name):"Mirror Shard"):n.name')
rep('if(e.inv==="mirror"&&!/Shard/.test(e.name||"")&&Math.random()<.35){',
    'if((e.inv==="cont"&&!/^Rebuilt/.test(e.name||"")&&N(n,"cont")&&Math.random()<.3)||(e.inv==="choir"&&!/Echo/.test(e.name||"")&&Math.random()<.2)){const c=k();if(c){const l=n.players.get(e.invFor)||r;E(c,{kind:e.inv,k:e.invK,end:e.expires||s.end},l,{at:{x:e.x,y:e.y},small:!0,type:e.bossType,cap:(e.maxHp||600)*.5})}}if(e.inv==="mirror"&&!/Shard/.test(e.name||"")&&Math.random()<.35){')
rep('const F=t=>!!t&&(!!t.inv||', 'const F=t=>!!t&&(!!t.inv||(window.EOINVX&&EOINVX.isX(t))||')
rep('desc:t=>D[t.name]||', 'desc:t=>D[t.name]||(window.EOINVX&&EOINVX.desc(t))||')
rep('icon:t=>/^(Shell|Matriarch)/.test(t.name||"")?', 'icon:t=>window.EOINVX&&EOINVX.icon(t)?EOINVX.icon(t):/^(Shell|Matriarch)/.test(t.name||"")?')
inject("invx.js", "v159 the Continuum and the Hollow Choir")
save()
