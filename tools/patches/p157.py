"""v157 SEASON MAP ARCS (seasonarcs.js) + the Battle Lab's Seasons and Invasions tabs. Twelve season arcs change the world
map week by week (teaser + weeks 1-4), mirroring UDF's v880 arcs in EO's own ancient-world form; the owner previews any
season and week, and any invasion, from the Lab. Week captions are drafts (Lab only)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(157)
inject("seasonarcs.js", "v157 season map arcs")
save()
