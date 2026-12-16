"""v146 THE REALM AND THE FESTIVALS.
- realm.js: the shared frame for the systems brought over from Ultra Deep Field (engine actions via EOOPS, the Realm page
  style, the Realm hub on the left rail).
- holidays.js: Empire Origins' festivals (Midwinter Feast, Lantern Festival, Blossom Festival, Night of Shades): the city
  and map dressed for each, a daily gift, keepsakes for the Royal Wardrobe.
- The engine's command switch now falls through to window.EOOPS[op](engine, player, cmd)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(146)
rep('default:return null}}reward(e,t){', 'default:return window.EOOPS&&EOOPS[t.op]?EOOPS[t.op](this,e,t):null}}reward(e,t){')
inject("realm.js", "v146 the Realm")
inject("holidays.js", "v146 the festivals")
save()
