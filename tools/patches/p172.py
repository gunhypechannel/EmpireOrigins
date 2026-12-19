"""v172 MARKET SQUARE (market.js): rulers sell materials and goods to rulers at their own price or by auction, paid in
resources; 5% market fee; AI tribes keep stalls and buy in single-player. From UDF's Exchange. Earn-only."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(172)
inject("market.js", "v172 market square")
save()
