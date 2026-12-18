"""v167 THE SEASON OF THE SIGNAL and the calendar matched to UDF: three opening seasons like UDF (Omens, the Signal, the
Countdown), so EOECHO's prologue count goes from 2 to 3; the Signal's map arc (seasonarcs.js, ARCS.ps) and finale (finale.js);
the weekly hunts and skies rotate over eight-week seasons; the Eclipse, the Chronicle chapters and the UDF finale dates move to
the last week of each eight-week season, where UDF has them."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(167)
rep("const w=Date.UTC(2026,10,9),l=2,m=56*864e5,", "const w=Date.UTC(2026,10,9),l=3,m=56*864e5,")
# season names: the Signal is the second prologue season
rep('"Season of the Petrified Star","Season of Omens","Season of the Countdown"],W=e=>',
    '"Season of the Petrified Star","Season of Omens","Season of the Signal","Season of the Countdown"],W=e=>')
rep('"The Season of Stone Eyes","The Season of Omens","The Countdown"];function Y(e)',
    '"The Season of Stone Eyes","The Season of Omens","The Season of the Signal","The Countdown"];function Y(e)')
# weekly hunts and skies: eight weeks a season (the season's own echo in weeks 4 and 8)
rep("const D=e=>e<0?null:A(Math.floor((e+1)/4),!1)[(e+1)%4],x=e=>e<0?null:A(Math.floor((e+1)/4),!0)[(e+1)%4],",
    "const D8=[0,1,2,3,1,2,0,3],D=e=>e<0?null:A(Math.floor((e+1)/8),!1)[D8[(e+1)%8]],x=e=>e<0?null:A(Math.floor((e+1)/8),!0)[D8[(e+1)%8]],")
# the yearly Eclipse: the last week of the cycle's last season
rep("function P(e){return F+(4*(l+9+10*e)+2)*6048e5+864e5}", "function P(e){return y+(l+9+10*e)*m+49*864e5}")
# UDF's finales: the last week of each eight-week season
rep('function $(e,t){const o=l+e-1+10*t,n=4*o+2,', 'function $(e,t){const o=l+e-1+10*t;return y+o*m+49*864e5;const n=4*o+2,')
rep("const I=y+l*m+14*864e5;", "const I=y+l*m+49*864e5;")
# the Echo Chronicle: one chapter in the last week of each cycle season, from the Serpent Season's finale week
rep("w=Date.UTC(2027,0,18),$=28*b,j=10*$,", "w=Date.UTC(2026,10,9)+(3*56+49)*b,$=56*b,j=10*$,")
rep("each the week before Ultra Deep Field's own Ten Seals finale.", "each in the same week as Ultra Deep Field's own Ten Seals finale.")
save()
