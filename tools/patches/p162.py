"""v162 SEASON FINALES, THE FINALE RECORD and THE CARVED SIGILS (finale.js). In a season's last week the weekly boss is the
season's finale titan (EOFIN.weekType is asked before the Chronicle and the invasions); EOFIN.mark makes it the finale. The
Battle Lab's Seasons tab gets a Finale film button per season for the owner's preview."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(162)
rep("const r=window.EODEEP&&EODEEP.weekType&&EODEEP.weekType(m+i*g,",
    "const r=window.EOFIN&&EOFIN.weekType&&EOFIN.weekType(m+i*g)||window.EODEEP&&EODEEP.weekType&&EODEEP.weekType(m+i*g,")
rep("c.weekly=i,c.expires=x(i);try{n.saveEntity(c)}catch{}t.wk={w:i,id:c.id,type:r}",
    "c.weekly=i,c.expires=x(i);try{n.saveEntity(c)}catch{}try{window.EOFIN&&EOFIN.mark(c,m+i*g)}catch{}t.wk={w:i,id:c.id,type:r}")
inject("finale.js", "v162 Season Finales, the Finale Record and the carved sigils")
# the owner's preview: a finale film button on each season of the Battle Lab
rep("""<div class="bl-map"><span>🗺️ Map: ${R.esc(D ? D.kick : "—")}</span>""",
    """<div class="bl-map"><button data-a="finfilm" data-k="${s.k}" data-i="${id}">🎬 Finale</button><span>🗺️ Map: ${R.esc(D ? D.kick : "—")}</span>""")
rep("""    if (a === "arc") { const w = +el.dataset.w,""", """    if (a === "finfilm") { R.close(); const i = el.dataset.i; window.EOFIN && EOFIN.film(+k, /^p/.test(i) ? i : +i); return; }
    if (a === "arc") { const w = +el.dataset.w,""")
save()
