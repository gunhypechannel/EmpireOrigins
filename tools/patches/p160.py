"""v160 SCULPTED INVASION UNITS (unitmodels.js) + the Battle Lab STRESS TEST. The Continuum and the Hollow Choir get their own
textured models (replacing the borrowed rigs' meshes on the map and in battle); the Stress test tab runs every boss, titan,
beast and invasion unit against a Space Age stress army through the real simulator and builds each model, like UDF's."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(160)
inject("unitmodels.js", "v160 sculpted invasion units")
save()
