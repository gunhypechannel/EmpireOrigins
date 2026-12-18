"""v168 THE SHARED REALM (sharedworld.js): one world map for every tester, run by whichever player is online (host lease in
Supabase schema eo), players' commands relayed through eo_cmd and answered on their private eo:u channels; join brings your
empire along; raids between real players with shields. Hooks LocalConn.prepare / connect / cmd / start."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(168)
rep('async prepare(){this.cloud=await s0.open();', 'async prepare(){if(window.EOSW&&EOSW.on())return EOSW.prepare(this);this.cloud=await s0.open();')
rep('connect(){this.status="connecting",', 'connect(){if(window.EOSW&&EOSW.client())return EOSW.connect(this);this.status="connecting",')
rep('cmd(e){const t=this.game;if(!t||!this.sink.viewer)', 'cmd(e){if(window.EOSW&&EOSW.client())return EOSW.cmd(e);const t=this.game;if(!t||!this.sink.viewer)')
rep('this.onStatus(this.status),this.sink.snapshot(),this.sink.flush(),this.saveNow()}', 'this.onStatus(this.status),this.sink.snapshot(),this.sink.flush(),this.saveNow();try{window.EOSW&&EOSW.started(this)}catch(x){console.warn(x)}}')
inject("sharedworld.js", "v168 the Shared Realm")
save()
