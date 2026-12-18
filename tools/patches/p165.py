"""v165 EIGHT-WEEK SEASONS (season8.js), matching UDF's calendar: the Echo seasons last 56 days (same start, 9 Nov 2026), the
map arcs run eight weeks in four two-week stages with nine lines each (four new per arc, drafts), the finale is the last week,
the Season Road asks 800 XP a tier, the Battle Lab shows eight weeks; each ruler's season records move to the new numbers."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(165)
rep("const w=Date.UTC(2026,10,9),l=2,m=28*864e5,", "const w=Date.UTC(2026,10,9),l=2,m=56*864e5,")
inject("season8.js", "v165 eight-week seasons")
save()
