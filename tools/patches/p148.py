"""v148 THE SEASON ROAD (pass.js): a 40-tier road per Echo Season, fed by ruler XP counted in the engine as it is granted;
season keepsakes for the Royal Wardrobe; engine action "pass"."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(148)
rep('grantPlayerXp(e,t){const i=Ya(e,this.now());', 'grantPlayerXp(e,t){try{window.EOPASS&&EOPASS.xp(e,t,this.now())}catch(_){}const i=Ya(e,this.now());')
inject("pass.js", "v148 the Season Road")
save()
