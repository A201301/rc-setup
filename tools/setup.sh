#!/bin/sh
# Create the Python virtualenv used by tools/pdftool.py (run once, from anywhere).
set -e
cd "$(dirname "$0")"
python3 -m venv .venv
.venv/bin/pip install -q --upgrade pip
.venv/bin/pip install -q -r requirements.txt
.venv/bin/python -c "import pymupdf; print('Ready: PyMuPDF', pymupdf.VersionBind)"
