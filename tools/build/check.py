import re, subprocess, sys, os, tempfile
p = sys.argv[1]; s = open(p, encoding="utf-8").read()
blocks = re.findall(r'<script(?![^>]*src)[^>]*>(.*?)</script>', s, re.S); bad = 0
for i, b in enumerate(blocks):
    f = tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8"); f.write(b); f.close()
    r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True); os.unlink(f.name)
    if r.returncode: bad += 1; print("SCRIPT", i, r.stderr[:400])
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.makedirs(os.path.join(root, "tools", "test"), exist_ok=True)
open(os.path.join(root, "t.html"), "w", encoding="utf-8").write(s.replace("<head>", "<head><script>window.__E=c=>eval(c)</script>", 1))
print("scripts", len(blocks), "bad", bad, "size", len(s)); sys.exit(1 if bad else 0)
