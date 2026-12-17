"""v152 THE TITAN WAR ROOM + LAST STAND (titans.js): a War Room page for the world's current titan, a Last Stand banner
below 10% health, killing-blow honours and a live finale card for everyone who fought. Hook: bossDefeated -> EOTITAN.slain."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(152)
rep('bossDefeated(e,t,i,n){try{window.EODEEP&&EODEEP.slain(this,e,t,i,n)}catch(_){}', 'bossDefeated(e,t,i,n){try{window.EOTITAN&&EOTITAN.slain(this,e,t,i,n)}catch(_){}try{window.EODEEP&&EODEEP.slain(this,e,t,i,n)}catch(_){}')
inject("titans.js", "v152 the Titan War Room")
save()
