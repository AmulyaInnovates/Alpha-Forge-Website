#!/usr/bin/env python3
"""Lesson 29 companion: the pre-ship responsibility sweep, runnable.

Runs anywhere with Python 3.8+ - no installs, no accounts, no network.
Run it:   python3 secrets_sweep.py              # self-test on embedded fixtures
          python3 secrets_sweep.py /path/to/your/project

WHAT IT IS: a pattern scan for key-LOOKING strings, plus the lesson's
pre-ship checklists. Scope limits, stated up front:
- A hit is a prompt to INSPECT LOCALLY. Not every hit is a real secret,
  and a clean sweep is one check passed - not release readiness, not
  proof of no secrets. No tool can confirm a full release from a scan.
- Findings print path, line number, and pattern category ONLY. The
  matched text is never printed - do not paste a suspected secret into
  chat, tickets, or docs.
- Traversal limits: symlinked files and directories are skipped
  explicitly (a symlink could point outside the project), non-regular
  files such as FIFOs are skipped (opening one can hang), files over
  1 MB are skipped, binary-looking files are skipped. Skipped and
  unreadable items are counted, and any of them marks the sweep
  INCOMPLETE - a partial sweep is not a clean one. Directory read
  errors are counted too. These are per-item bounds; there is no
  total-scan limit, so a huge tree takes as long as it takes.

SELF-TEST (default mode): builds its own fake fixtures in a temporary
directory and checks that the scanner flags what it should and ignores
the correct env-var pattern. The fixture strings are FAKE teaching
values, invented for this lesson - not real, never valid.
Tested 2026-10-26, CPython 3.10.
"""
import os, re, stat, sys, tempfile

PATTERNS = [
    ("huggingface-token shape", re.compile(r"hf_[A-Za-z0-9]{20,}")),
    ("openai-key shape",        re.compile(r"sk-[A-Za-z0-9]{20,}")),
    ("aws-key-id shape",        re.compile(r"AKIA[0-9A-Z]{16}")),
    ("generic quoted assignment", re.compile(
        r"(?i)(api[_-]?key|token|secret|password)\s*=\s*[\"'][^\"']{8,}[\"']")),
]
MAX_FILE = 1_000_000

# embedded fake fixtures - invented strings, not real credentials
FIXTURES = {
    "config.py": 'HF_TOKEN = "hf_FAKELESSONFIXTURE1111111111111111111111"\n'
                 'MODEL = "club-bot-demo"\n',
    "app.py":    'import os\nAPI_KEY = os.environ.get("DEMO_API_KEY")\n',
    "mixed.py":  'import os\nKEY = os.environ.get("X") or "sk-FAKELESSONFIXTURE2222222222222"\n',
    "notes.txt": "the wifi password is written in the office notebook\n",
}

def scan(root):
    """Return (hits, skipped, unreadable, dir_errors).
    Hits carry NO matched text. Symlinks and non-regular files are
    skipped: a symlink can point outside the project, and opening a
    non-regular file (a FIFO, a device) can hang. Pruned symlinked
    directories are counted as skipped too."""
    hits, skipped, unreadable, dir_errors = [], 0, 0, 0
    def onerr(e):
        nonlocal dir_errors
        dir_errors += 1
    for dirpath, dirnames, files in os.walk(root, topdown=True,
                                            onerror=onerr, followlinks=False):
        kept = []
        for d in dirnames:
            if os.path.islink(os.path.join(dirpath, d)):
                skipped += 1          # pruned symlinked dirs count as skipped
            else:
                kept.append(d)
        dirnames[:] = kept
        for fn in files:
            p = os.path.join(dirpath, fn)
            try:
                st = os.lstat(p)
                if stat.S_ISLNK(st.st_mode) or not stat.S_ISREG(st.st_mode):
                    skipped += 1; continue
                if st.st_size > MAX_FILE:
                    skipped += 1; continue
                with open(p, "rb") as f:
                    raw = f.read(MAX_FILE + 1)
                if b"\x00" in raw[:4096]:
                    skipped += 1; continue          # binary-looking
                text = raw.decode("utf-8", errors="ignore")
            except OSError:
                unreadable += 1; continue
            for ln, line in enumerate(text.splitlines(), 1):
                for name, rx in PATTERNS:
                    if rx.search(line):
                        hits.append((p, ln, name))   # no line content kept
                        break                        # one report per line
    return hits, skipped, unreadable, dir_errors

def report(root, hits, skipped, unreadable, dir_errors):
    print(f"== secrets sweep: {root} ==")
    incomplete = skipped + unreadable + dir_errors
    for p, ln, name in hits:
        print(f"  HIT {p}:{ln} [{name}]")            # value deliberately absent
    if not hits and not incomplete:
        print("  no key-looking strings found - one check passed, not proof")
    elif not hits:
        print("  no key-looking strings found IN THE ITEMS SCANNED")
    if incomplete:
        print(f"  INCOMPLETE: {skipped} skipped (symlink/non-regular/oversized/"
              f"binary), {unreadable} unreadable, {dir_errors} directory error(s)")
        print("  - the sweep covered only part of the tree")
    if hits:
        print(f"\n  {len(hits)} hit(s) to inspect LOCALLY. Not every hit is a real")
        print("  secret. For each real one, IN THIS ORDER:")
        print("   1. revoke the exposed key immediately, not eventually")
        print("   2. issue a REPLACEMENT key and store THAT in the secret store")
        print("      or environment variable - never reuse the exposed value")
        print("   3. scrub the exposed value from the repo history -")
        print("      deleting the file is not enough")
        print("   4. never paste the suspected secret into chat or tickets")

def checklists():
    print("\n== pre-ship checklists (fill these in, with dated links) ==")
    print("  data-use terms per route: trained on inputs? | retention? |")
    print("    who can access? | do you have permission for this data? |")
    print("    lens check: would you send a friend's personal data through it?")
    print("  license pass per model/dataset: read the official artifact page,")
    print("    including what it says about derivatives; obligations vary -")
    print("    record the ones that apply to you. This is not legal advice.")
    print("  honesty label (two lines): what the app IS - say scripted when it")
    print("    is scripted, AI-generated when it is - and where its limits are.")

def selftest():
    checks = []
    with tempfile.TemporaryDirectory() as tmp, \
         tempfile.TemporaryDirectory() as outside:
        for fn, content in FIXTURES.items():
            with open(os.path.join(tmp, fn), "w") as f: f.write(content)
        with open(os.path.join(tmp, "blob.bin"), "wb") as f: f.write(b"\x00\x01\x02")
        # a symlink pointing OUTSIDE the scanned tree must be skipped.
        # Where the platform cannot create symlinks, mark the test SKIP,
        # never PASS - a skipped check is not evidence.
        try:
            target = os.path.join(outside, "outside_fixture.txt")
            with open(target, "x") as f:   # exclusive create, scoped cleanup
                f.write('AWS_KEY = "AKIAFAKELESSONFIXTURE0000"\n')
            os.symlink(target, os.path.join(tmp, "linked.txt"))
            link_case = True
        except OSError:
            link_case = None
        hits, skipped, unreadable, dir_errors = scan(tmp)
    byname = {(os.path.basename(p), cat) for p, _, cat in hits}
    checks = [
        ("fake hf token flagged",      any(b=="config.py" for b,_ in byname)),
        ("env-var read NOT flagged",   not any(b=="app.py" for b,_ in byname)),
        ("env read + hardcoded value on the SAME line IS flagged",
                                       any(b=="mixed.py" for b,_ in byname)),
        ("plain-text note not flagged",not any(b=="notes.txt" for b,_ in byname)),
        ("binary file skipped",        skipped >= 1),
    ]
    if link_case is True:
        checks.append(("outbound symlink skipped, not read",
                       not any(b=="linked.txt" for b,_ in byname) and skipped >= 2))
    ok = sum(1 for _, g in checks if g)
    print("== self-test on embedded fake fixtures ==")
    for label, good in checks:
        print(f"  [{'PASS' if good else 'FAIL'}] {label}")
    if link_case is None:
        print("  [SKIP] symlink test - this platform cannot create symlinks")
    print(f"  {ok}/{len(checks)} self-test checks passed"
          + (" (symlink test skipped)" if link_case is None else ""))
    return ok == len(checks) and all(g for _, g in checks)

if __name__ == "__main__":
    if len(sys.argv) > 1:
        root = sys.argv[1]
        if os.path.islink(root):
            sys.exit(f"error: refusing to scan a symlinked root: {root}")
        if not os.path.isdir(root):
            sys.exit(f"error: not a directory: {root}")   # nonzero, not 'clean'
        hits, skipped, unreadable, dir_errors = scan(root)
        report(root, hits, skipped, unreadable, dir_errors)
        checklists()
        sys.exit(0)
    if not selftest():
        sys.exit("self-test FAILED")
    print()
    # show the report rendering on the same fixtures, values never printed
    with tempfile.TemporaryDirectory() as tmp:
        for fn, content in FIXTURES.items():
            with open(os.path.join(tmp, fn), "w") as f: f.write(content)
        hits, skipped, unreadable, dir_errors = scan(tmp)
        report(tmp, hits, skipped, unreadable, dir_errors)
    checklists()
