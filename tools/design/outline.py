# Prints a page's HTML with the large SVGs and repeated styling removed: py tools/design/outline.py <page.html>
import re, sys
sys.stdout.reconfigure(encoding='utf-8')
s = open(sys.argv[1], encoding='utf-8').read()
s = s[s.find('</style>'):]
out, depth, last, start = '', 0, 0, 0
for m in re.finditer(r'<svg\b|</svg>', s):
    if m.group(0) == '</svg>':
        depth -= 1
        if depth == 0:
            head = re.match(r'<svg[^>]*>', s[start:m.end()]).group(0)
            tag = '[icon]' if 'viewBox="0 0 24 24"' in head else '[svg ' + ' '.join(re.findall(r'(?:width|height|viewBox)="[^"]*"', head)) + ']'
            out += s[last:start] + tag
            last = m.end()
    else:
        if depth == 0:
            start = m.start()
        depth += 1
out += s[last:]
for a, b in [('class="a ', 'class="'), (' class="a"', ''), ('display:flex;align-items:center;justify-content:center;gap:10px;text-align:center', 'CENTER'),
             ('font-weight:400;', ''), ('position:', 'p:'), ('font-size', 'fs'), ('line-height', 'lh'), ('font-weight', 'fw'), ('background', 'bg'), ('border-radius', 'br')]:
    out = out.replace(a, b)
print(out)
