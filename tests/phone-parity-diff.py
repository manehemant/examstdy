#!/usr/bin/env python3
"""Compares tests/screenshots/phone-parity/old-* with new-*: size and share of differing pixels; writes diff-*.png."""
import glob, os
from PIL import Image, ImageChops
D = os.path.join(os.path.dirname(__file__), "screenshots", "phone-parity")
for old in sorted(glob.glob(os.path.join(D, "old-*.png"))):
    new = old.replace("/old-", "/new-")
    if not os.path.exists(new): print("missing", new); continue
    a, b = Image.open(old).convert("RGB"), Image.open(new).convert("RGB")
    name = os.path.basename(old)[4:]
    if a.size != b.size:
        print(f"{name:32s} size {a.size} -> {b.size}")
        h = min(a.size[1], b.size[1]); a, b = a.crop((0, 0, a.size[0], h)), b.crop((0, 0, b.size[0], h))
    diff = ImageChops.difference(a, b)
    px = sum(1 for p in diff.getdata() if max(p) > 24)
    tot = a.size[0] * a.size[1]
    print(f"{name:32s} {100*px/tot:6.2f}% pixels differ" + (f"  bbox {diff.getbbox()}" if px else ""))
    if px: diff.point(lambda v: 255 if v > 24 else 0).save(os.path.join(D, "diff-" + name))
