"""v177 LOOSE ENDS OF THE STORY FROM THE GROUND (aetherion.js, market.js): star-shards to gather from map caches in the Season of
the Waking Neighbour (sold at the Market Square), the black stone beside the pyramid (glowing teal through the Aetherion seasons),
and the Season of Dead Stars' dimmer days on the map."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(177)
rep('else{kind="relic";reward={gems:5+Math.floor(R()*11)}}e.caches.push(',
    'else{kind="relic";reward={gems:5+Math.floor(R()*11)}}try{if(window.EOAETH&&EOAETH.shardSeason(i)&&R()<.5){kind="shard";reward={items:{star_shard:1+Math.floor(R()*3)}}}}catch(_){}e.caches.push(')
rep('relic:["\\u{1F48E}","Relic"]}', 'relic:["\\u{1F48E}","Relic"],shard:["\\u2728","Star-shard"]}')
save()
