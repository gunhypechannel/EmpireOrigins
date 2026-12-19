"""v170 CHAT SAFETY and THE RULER PROFILE'S HONOURS (safety.js + _safewords.gen.js): UDF's blocked-word list and moderator
ladder on chat, names and alliance names; personal details blanked; the owner's Moderator desk; honours on every ruler's
profile card (title worn, finales held, Reader of Omens, Shared Realm, and rows later features add)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(170)
inject("_safewords.gen.js", "v170 blocked words (encoded)")
inject("safety.js", "v170 chat safety and profile honours")
rep('chatSend(e,t,i){if(i=String(i??"").trim().slice(0,240),!i)return{ok:!1,err:"Empty message"};',
    'chatSend(e,t,i){if(i=String(i??"").trim().slice(0,240),!i)return{ok:!1,err:"Empty message"};{const z=window.EOSAFE&&EOSAFE.chat(this,e,i);if(z&&z.err)return{ok:!1,err:z.err};if(z)i=z.text}')
rep('allianceCreate(e,t,i){if(e.allianceId)', 'allianceCreate(e,t,i){if(window.EOSAFE&&(!EOSAFE.okName(t)||!EOSAFE.okName(i)))return{ok:!1,err:"Please choose a kinder name"};if(e.allianceId)')
rep('case"rename":{const s=String(t.name??"").trim();', 'case"rename":{const s=String(t.name??"").trim();if(window.EOSAFE&&!EOSAFE.okName(s))return n("Please choose a kinder name");')
rep('createPlayer(e,t={}){const i=this.now()', 'createPlayer(e,t={}){if(window.EOSAFE)e=EOSAFE.name(e,"Chieftain");const i=this.now()')
rep('relics:(i.relics??[]).length,createdAt:i.createdAt', 'relics:(i.relics??[]).length,eo:window.EOPROF?EOPROF.extra(i):null,createdAt:i.createdAt')
rep('<div class="pc-foot">📍 X ${Math.floor(l)}', '${window.EOPROF&&s.eo?EOPROF.html(s):""}<div class="pc-foot">📍 X ${Math.floor(l)}')
save()
