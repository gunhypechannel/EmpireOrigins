"""v161 THE REALM HERALD and THE SEASON LOG (herald.js): one news page for the week (the hero's line, the season's end or
finale, the titan of the moment, recent results, festivals, invasions, Catacombs, Bazaar, Season Road) and a log of every
weekly line said so far, season by season. EO's take on UDF's Galactic News and "Read the whole season"."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(161)
inject("herald.js", "v161 Realm Herald and Season Log")
save()
