"""v155 BRIDGE CODE v2+: the Continue-in-UDF code also carries what the new Realm systems did (titans fought, killing
blows, Codex relics, legendaries, beasts raised, the Season Road tier), read by UDF v1228. Also fixes the age in the
code: World War empires were sent as Stone Age ("ww" vs "worldwar")."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(155)
rep('e:Math.max(0,z.indexOf(e.era)),', 'e:Math.max(0,z.indexOf(e.era==="worldwar"?"ww":e.era)),x:(()=>{try{const L=(e.gear||[]).filter(g=>g.q===4).length,ps=e.psx&&window.EOPASS&&EOPASS.sea&&e.psx.k===EOPASS.sea(R()).k?Math.min(40,Math.floor(e.psx.x/400)):0;return{tf:(e.titans||[]).length,ts:e.tslay||0,cx:Object.keys(e.codex||{}).length,lg:L,bs:((e.sanct&&e.sanct.b)||[]).length,sr:Math.max(ps,e.srBest||0)}}catch{return{}}})(),')
# remember the best Season Road tier ever reached, so a new season doesn't lower the bridge value
rep('grantPlayerXp(e,t){try{window.EOPASS&&EOPASS.xp(e,t,this.now())}catch(_){}', 'grantPlayerXp(e,t){try{window.EOPASS&&EOPASS.xp(e,t,this.now());e.psx&&(e.srBest=Math.max(e.srBest||0,Math.min(40,Math.floor(e.psx.x/400))))}catch(_){}')
save()
