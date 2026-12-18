"""v164 FIGHT SONGS (fightmusic.js) and THE ROYAL LOCKER (locker.js). A boss or titan battle fades the theme out and plays its
own song (titan, finale, boss or raid), made in code with Web Audio; leaving the battle brings the theme back. The Locker shows
the ruler's Standard in 3D, keeps six saved looks and compares any two pieces side by side."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(164)
rep('function mc(a){if(!Nt.me)return;br=!0,document.body.classList.add("in-battle"),di.closePanel();',
    'function mc(a){if(!Nt.me)return;br=!0,document.body.classList.add("in-battle"),di.closePanel();try{window.EOFIGHT&&EOFIGHT.start(a)}catch{}')
rep('function a0(){br=!1,document.body.classList.remove("in-battle"),',
    'function a0(){br=!1,document.body.classList.remove("in-battle");try{window.EOFIGHT&&EOFIGHT.stop()}catch{}')
inject("fightmusic.js", "v164 fight songs")
inject("locker.js", "v164 the Royal Locker")
save()
