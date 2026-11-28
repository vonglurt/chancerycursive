#!/usr/bin/env python3
# SPDX-License-Identifier: MIT · Copyright (c) 2026 vonglurt
"""Tag the scripts and stylesheet in index.html with a hash of their contents (js/kit.js?v=1a2b3c4d5e),
so browsers fetch the new file as soon as it changes instead of using a cached copy.
Run it after editing anything in js/ or assets/:  python3 tools/stamp-assets.py"""
import hashlib, os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
path = os.path.join(root, 'index.html')
html = open(path).read()
def stamp(m):
    attr, url = m.group(1), m.group(2)
    f = os.path.join(root, url)
    if not os.path.isfile(f):
        return m.group(0)
    v = hashlib.sha256(open(f, 'rb').read()).hexdigest()[:10]
    return '%s="%s?v=%s"' % (attr, url, v)
new = re.sub(r'(src|href)="((?:js|assets)/[^"?]+)(?:\?v=[0-9a-f]+)?"', stamp, html)
open(path, 'w').write(new)
print('\n'.join(re.findall(r'(?:src|href)="(?:js|assets)/[^"]+"', new)))
