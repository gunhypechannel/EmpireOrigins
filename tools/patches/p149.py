"""v149 THE CATACOMBS (catacombs.js): twenty weekly floors beneath the Ancient Pyramid fought in the battle simulation
with the player's own troops (never lost), Wardens every fifth floor guarding Codex relics, the Alliance Descent.
Also: the Realm's age list spelled World War as "ww" (fixed in realm.js)."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(149)
inject("catacombs.js", "v149 the Catacombs")
save()
