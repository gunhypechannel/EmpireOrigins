"""Helpers for Empire Origins patches. A patch: s = load(); rep(a, b); inject('file.js'); version(N); save()."""
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "index.html")
s = open(P, encoding="utf-8").read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (c, a[:90]); s = s.replace(a, b)
def inject(name, tag=None):
    """append tools/src/<name> as its own <script> just before </body>"""
    global s
    js = open(os.path.join(ROOT, "tools", "src", name), encoding="utf-8").read()
    assert "</script" not in js.lower(), name
    rep("</body>", "<script>/* " + (tag or name) + " */\n" + js + "\n</script>\n</body>")
def version(n):
    """the in-game version (feedback reports) and the service-worker cache are bumped by the release script; this sets the page's own"""
    global s
    s, k = re.subn(r'const l="v\d+",p=\(\)=>window\.ef', 'const l="v%d",p=()=>window.ef' % n, s); assert k == 1, "version marker"
def save():
    open(P, "w", encoding="utf-8").write(s); print(os.path.basename(sys.argv[0]), "ok")
