#!/usr/bin/env python3
# SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
"""Pack the whole kit into one HTML file that works offline: styles, scripts, interface fonts and the PDF maker inside.
Usage:  python3 tools/make-standalone.py [out.html]      (default: chancery-cursive-v<version>-offline.html)
The page's Content Security Policy allows only the scripts packed here, by hash, and no network requests."""
import base64, hashlib, os, re, sys
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SITE, REPO = 'https://vonglurt.github.io/chancerycursive/', 'https://github.com/vonglurt/chancerycursive'


def read(p):
    with open(os.path.join(root, p), encoding='utf-8') as f:
        return f.read()


def once(s, old, new):
    if s.count(old) != 1:
        sys.exit('make-standalone: expected exactly one of: ' + old[:80])
    return s.replace(old, new)


html, kit = read('index.html'), read('js/kit.js')
version = re.search(r"const VERSION = '([\d.]+)'", kit).group(1)

# interface fonts: variable files, so the weights of one file share one face and one copy of its data
faces = {}
for body in re.findall(r'@font-face\s*{(.*?)}', read('assets/ui-fonts/fonts.css'), re.S):
    get = lambda k: re.search(k + r':\s*([^;]+);', body).group(1).strip()
    faces.setdefault((get('font-family'), get('font-style'), re.search(r'url\(([^)]+)\)', body).group(1), get('unicode-range')), []).append(int(get('font-weight')))
css = ''
for (family, style, url, rng), weights in faces.items():
    with open(os.path.join(root, 'assets/ui-fonts', url), 'rb') as f:
        data = base64.b64encode(f.read()).decode()
    css += "@font-face{font-family:%s;font-style:%s;font-weight:%d %d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n" % (
        family, style, min(weights), max(weights), data, rng)
html, n = re.subn(r'<link rel="stylesheet" href="assets/ui-fonts/fonts\.css[^>]*>', lambda m: '<style>\n' + css + '</style>', html)
if n != 1:
    sys.exit('make-standalone: the stylesheet link was not found')

# the PDF libraries are packed too, so the kit must not go looking for them
libs = re.findall(r"'(js/vendor/[^']+)'", re.search(r'const PDF_LIBS = \[(.*?)\];', kit, re.S).group(1))
kit = once(kit, 'const loading = {};', 'const loading = {' + ', '.join("'%s': Promise.resolve()" % p for p in libs) + '};   // packed in this file')
hashes = []


def inline(code, name):
    code = '\n/* ' + name + ' */\n' + code.replace('</script', '<\\/script') + '\n'
    hashes.append("'sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode() + "'")
    return '<script>' + code + '</script>'


def script(m):
    p = m.group(1)
    if p != 'js/kit.js':
        return inline(read(p), p)
    return '\n'.join([inline(read(q), q) for q in libs] + [inline(kit, p)])


html = re.sub(r'<script src="([^"?]+)[^"]*"></script>', script, html)
html, n = re.subn(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]*"', lambda m: m.group(1) +
                  "default-src 'none'; script-src " + ' '.join(hashes) + "; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; base-uri 'none'; form-action 'none'\"", html)
if n != 1:
    sys.exit('make-standalone: the Content Security Policy was not found')

# say what this copy is, and link home
html = once(html, '<footer class="wrap ui foot">', '<footer class="wrap ui foot">\n  <p><strong>This is the offline copy, version ' + version + '.</strong> '
            'It works with no internet connection. <a href="' + SITE + '">Open the newest version online</a> or <a href="' + REPO + '">visit the project on GitHub</a>.</p>')
notes = '\n\n'.join(['Chancery Cursive Practice Kit v' + version + ', offline copy\nOnline: ' + SITE + '\nProject: ' + REPO, read('LICENSE')] +
                    [p + '\n\n' + read(p) for p in ('js/vendor/LICENSE-jspdf.txt', 'js/vendor/LICENSE-svg2pdf.txt', 'js/vendor/LICENSE-clipper.txt',
                                                   'assets/ui-fonts/OFL-EBGaramond.txt', 'assets/ui-fonts/OFL-IBMPlexSans.txt')])
html = once(html, '<meta charset="utf-8">', '<meta charset="utf-8">\n<!--\n' + notes.replace('--', '- -') + '\n-->')
left = re.findall(r'(?:src|href)="(?:js|assets)/[^"]*"', html)
if left:
    sys.exit('make-standalone: still points outside the file: ' + ', '.join(left))

out = sys.argv[1] if len(sys.argv) > 1 else 'chancery-cursive-v%s-offline.html' % version
with open(out, 'w', encoding='utf-8') as f:
    f.write(html)
print('%s  %.1f MB' % (out, os.path.getsize(out) / 1e6))
