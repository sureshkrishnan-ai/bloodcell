#!/usr/bin/env python3
"""Reads every docs picture with OCR (tesseract) and lists any that show personal data: home folders, user or
host names, e-mail addresses. Exit 1 when one does.

    python3 tools/site/shots-check.py [more words to look for ...]
"""
import getpass
import os
import re
import socket
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
words = [getpass.getuser(), socket.gethostname().split(".")[0], "/home/", "/zorin/", "/data/", "/tmp/"] + sys.argv[1:]
email = re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")
env = dict(os.environ, OMP_THREAD_LIMIT="1")
bad = 0
pics = sorted(p for d in ("site/assets", "apps") for p in (ROOT / d).rglob("*") if p.suffix in (".png", ".webp"))
for p in pics:
    text = subprocess.run(["tesseract", str(p), "-", "--psm", "11"], capture_output=True, text=True, env=env).stdout
    low = text.lower()
    hits = [w for w in words if w and w.lower() in low] + [m for m in email.findall(text) if not m.endswith((".invalid", "example.com", "example.org", "example.net"))]
    if hits:
        bad += 1
        print("%s: %s" % (p.relative_to(ROOT), ", ".join(sorted(set(hits)))))
print("checked %d pictures, %d with personal data" % (len(pics), bad))
sys.exit(1 if bad else 0)
