"""v174 THRONE OF THE PYRAMID (throne.js) + THE SHOWCASE, LIKES AND FRIEND CODES (showcase.js), from UDF's Throne,
Showcase and referral codes. The weekly crown goes to the alliance that held the Ancient Pyramid longest; likes are
worth a few Starshards; friend codes reward both rulers once. Earn-only."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(174)
inject("throne.js", "v174 throne of the pyramid")
inject("showcase.js", "v174 showcase, likes and friend codes")
save()
