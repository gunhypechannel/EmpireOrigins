"""v173 THE ARENA AND WEEKLY LEAGUES (arena.js), from UDF's Arena: attack and defence squads of up to 40 units of your
age, five fights a day on the War Room's tactical simulation, Elo ratings, six leagues paid out each Monday.
Adds Game.arenaFight(attacker, sqA, sqD, eraA, eraD, nameA, nameD, defenderId): runs the simulator and files the report."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(173)
rep("lastSkirmish=new Map;skirmish(e,t){",
    "lastSkirmish=new Map;arenaFight(e,a,d,ea,ed,an,dn,did){const s=$d(ea,a),r=$d(ed,d);if(!pe(s)||!pe(r))return null;"
    "const i=this.now(),o={seed:Math.floor(this.rand()*2**31),attacker:{troops:s,mods:{},formation:\"horde\"},defender:{troops:r,mods:{},formation:\"horde\"},terrain:O.PLAINS,wall:null,maxAgents:40},l=bh(o),"
    "c={id:this.id(\"rep_\"),at:i,kind:\"tactical\",title:`Arena · ${an} vs ${dn}`,x:e.x,y:e.y,terrain:O.PLAINS,targetKind:\"camp\",attacker:Rn(e.id,an,ea,\"horde\",s,l.attackerLosses,l.attackerSurvivors),"
    "defender:Rn(did||null,dn,ed,\"horde\",r,l.defenderLosses,l.defenderSurvivors),winner:l.winner,rounds:[],tactical:{input:o,duration:l.duration,era:ea},wall:null,loot:{},xp:0,seed:o.seed,arena:1},"
    "w=l.winner===\"attacker\",P=did&&this.players.get(did),ids=[e.id].concat(P&&!P.bot&&did!==e.id?[did]:[]),f={[e.id]:w};did&&(f[did]=!w);this.fileReport(c,ids,f);return c}"
    "skirmish(e,t){")
rep('l=e.kind==="tactical"?e.winner==="attacker"?"BLUE FORCE WINS"', 'l=e.kind==="tactical"&&!e.arena?e.winner==="attacker"?"BLUE FORCE WINS"')
rep('no.onRematch=a.kind==="tactical"?', 'no.onRematch=a.kind==="tactical"&&!a.arena?')
rep('warRoom:a.kind==="tactical"})', 'warRoom:a.kind==="tactical"&&!a.arena})')
inject("arena.js", "v173 arena and leagues")
save()
