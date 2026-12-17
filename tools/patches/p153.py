"""v153 THE ROYAL ARCHIVES (archives.js): Annals of your empire built from real events, a Bestiary of beasts and titans
(existing game text only), Halls linking legends, the Codex, the Titan Record, the Sanctuary and the Echo Chronicle.
Hook: advancing an age logs it to the annals. Legendary gear now records when it was forged (forge.js)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(153)
rep('e.era=r.to,e.wallHp=is(e),this.track(e,"era")', 'e.era=r.to,e.wallHp=is(e),(window.EOARCH&&EOARCH.log(e,"era",se[e.era].name,typeof i==="number"?i:Date.now())),this.track(e,"era")')
inject("archives.js", "v153 the Royal Archives")
save()
