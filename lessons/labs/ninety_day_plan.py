#!/usr/bin/env python3
"""Lesson 30 companion: evidence review + one-page 90-day plan DRAFT.

Runs anywhere with Python 3.8+ - no installs, no accounts.
Run it:        python3 ninety_day_plan.py
Check it first: python3 ninety_day_plan.py --self-test

It asks questions, then writes a uniquely named DRAFT plan file
(mode 0600, owner-only) and NEVER overwrites an existing file.

The tool makes no network requests and creates no upload or calendar
entry. NOTE: a file written inside a cloud-synced folder may still
sync through your own sync settings - choose where you run it.

The generated plan is a DRAFT until YOU review it. The stranger test
(could someone check whether you did it?) is a manual instruction for
you; the tool asks nothing it can verify and verifies nothing itself.

Tested 2026-10-26, CPython 3.10.
"""
import datetime
import os
import re
import sys
import tempfile

ISO_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
SYNC_CAVEAT = ("Note: this tool makes no network requests, but a file in a "
               "cloud-synced folder may still sync through your own settings.")
DRAFT_NOTE = ("This plan is a DRAFT until you review it yourself. Stranger test "
              "per line: could someone check whether you did it? Sharpen any "
              "line that fails. That review is manual and yours - the tool "
              "cannot verify your commitments, sources, or community.")

def ask(prompt, hint="", allow_empty=False):
    while True:
        a = input(f"{prompt}{' [' + hint + ']' if hint else ''}: ").strip()
        if a or allow_empty:
            return a
        print("  (one honest line - empty plans help nobody)")

def _parse_iso(a):
    """Strict YYYY-MM-DD only; fromisoformat alone accepts basic/week
    forms on newer Pythons, so gate the shape first."""
    if not ISO_RE.match(a):
        print("  use exactly YYYY-MM-DD - e.g. 2027-01-24. Try again.")
        return None
    try:
        return datetime.date.fromisoformat(a)
    except ValueError:
        print("  not a real calendar date. Try again.")
        return None

def ask_future_date(prompt, today, default_days=90):
    """Strict YYYY-MM-DD, must be after today. Empty = today+90."""
    default = today + datetime.timedelta(days=default_days)
    while True:
        a = input(f"{prompt} [YYYY-MM-DD, empty = {default.isoformat()}]: ").strip()
        if not a:
            return default
        d = _parse_iso(a)
        if d is None:
            continue
        if d <= today:
            print("  that date is not in the future. Pick a date after today.")
            continue
        return d

def ask_checked_date(prompt, today):
    """Strict YYYY-MM-DD, cannot be in the future. Empty = today.
    Records the day the learner says they actually looked."""
    while True:
        a = input(f"{prompt} [YYYY-MM-DD, empty = today {today.isoformat()}]: ").strip()
        if not a:
            return today
        d = _parse_iso(a)
        if d is None:
            continue
        if d > today:
            print("  a checked date cannot be in the future - use the day you actually looked.")
            continue
        return d

def next_free_path(directory, today):
    """Unique owner-only file via exclusive create; never overwrites."""
    base = os.path.join(directory, f"plan-{today.isoformat()}")
    for n in range(1, 1000):
        path = base + ("" if n == 1 else f"-{n}") + ".md"
        try:
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            return path, fd
        except FileExistsError:
            continue
    raise RuntimeError("could not find a free plan filename")

def build_plan(today, labs, depth, recon, commitments):
    lines = [
        "# 90-day plan (DRAFT - pending my own review)",
        f"draft written {today.isoformat()}", "",
        "## evidence - labs I tried and wanted more of",
        *[f"- {l}: {w}" for l, w in labs], "",
        "## depth", depth, "",
        "## recon - links I actually visited, dated the day I looked",
    ]
    if recon:
        lines += [f"- {kind}: {url} (checked: {when.isoformat()})" for kind, url, when in recon]
    else:
        lines.append("- (none recorded - every candidate link was still unvisited)")
    lines += ["", "## commitments - NOT yet reviewed; draft until I check each one"]
    for label, text in commitments:
        lines.append(f"- [review pending] {label}: {text}")
    lines += ["", "Stranger test for me to apply manually per line:",
              "could someone check whether I did it? Where a line cannot",
              "be checked, sharpen it myself. The tool that wrote this",
              "file verified nothing; this is a draft until I do that review."]
    return "\n".join(lines) + "\n"

def main():
    today = datetime.date.today()
    print("== evidence review: your pattern is in your own history ==")
    labs = []
    for i in range(1, 4):
        lab = ask(f"favorite lab #{i} - one you ACTUALLY tried",
                  "or type 'not tried yet'")
        why = ask("  why - one sentence (or 'not tried yet')")
        labs.append((lab, why))

    print("\n== depth recon: look at the current frontier before writing ==")
    print("   (leave a link empty if you have not actually visited it - it gets no date)")
    depth = ask("your leading path", "vision / audio / training / applied / eval-safety / ...")
    recon = []
    for kind in ("a course or resource you rate", "a community you will actually learn in",
                 "a project you admire"):
        url = ask(kind, "link, or empty to skip", allow_empty=True)
        if not url:
            continue
        when = ask_checked_date(f"  date you actually looked at it", today)
        recon.append((kind, url, when))

    print("\n== the plan ==")
    goal = ask("one next goal sized to your real time and capacity",
               "bigger than the capstone is one option, not a requirement")
    artifact = ask("one artifact to produce", "a write-up, a demo, a dataset, a repo")
    vis = ask("visibility - private is the default; type 'public' only if YOU choose to share it",
              "private/public, empty = private", allow_empty=True).lower()
    visibility = "public - my explicit choice" if vis == "public" else "private"
    report_date = ask_future_date("your report-back date (a real future date you choose)", today)
    commitments = [("next goal (sized to my time)", goal),
                   (f"artifact ({visibility})", artifact),
                   ("report-back date", report_date.isoformat())]

    text = build_plan(today, labs, depth, recon, commitments)
    path, fd = next_free_path(".", today)
    with os.fdopen(fd, "w") as f:
        f.write(text)
    print(f"\n{path} written ({len(text.splitlines())} lines, new file, owner-only - nothing overwritten).")
    print("No upload, no share, no calendar entry was created.")
    print(SYNC_CAVEAT)
    print(DRAFT_NOTE)

def self_test():
    import builtins
    checks = []
    def check(name, ok):
        checks.append((name, bool(ok)))

    today = datetime.date.today()
    future = today + datetime.timedelta(days=90)
    orig_cwd = os.getcwd()
    with tempfile.TemporaryDirectory() as tmp:
        os.chdir(tmp)
        keep = builtins.input
        try:
            # 1. report-back date: garbage, basic format, past, today rejected; future accepted
            answers = iter(["not-a-date", "20270124", "2020-01-01", today.isoformat(), future.isoformat()])
            builtins.input = lambda p="": next(answers)
            d = ask_future_date("date", today)
            check("report date: reprompts garbage/basic-format/past/today, accepts future", d == future)

            # 2. empty report-back date = computed today+90 default
            builtins.input = lambda p="": ""
            check("empty report date defaults to today+90 (computed)",
                  ask_future_date("date", today) == future)

            # 3. checked date: today+1 and garbage rejected, past accepted
            answers = iter([(today + datetime.timedelta(days=1)).isoformat(), "garbage",
                            (today - datetime.timedelta(days=5)).isoformat()])
            builtins.input = lambda p="": next(answers)
            check("checked date rejects tomorrow/garbage, accepts past",
                  ask_checked_date("checked", today) == today - datetime.timedelta(days=5))
            builtins.input = lambda p="": ""
            check("empty checked date defaults to today", ask_checked_date("checked", today) == today)

            # 4. visibility: empty answer is allowed and means private
            builtins.input = lambda p="": ""
            check("empty visibility allowed (private default)", ask("visibility", allow_empty=True) == "")

            # 5. unique names + no overwrite; sentinel at the EXACT next candidate path
            commits = [("next goal", "g"), ("artifact (private)", "a"), ("report-back date", future.isoformat())]
            text1 = build_plan(today, [("L7 tokens", "fast")], "applied",
                               [("a course or resource you rate", "https://example.com/c", today)],
                               commits)
            p1, fd1 = next_free_path(".", today)
            with os.fdopen(fd1, "w") as f: f.write(text1)
            sentinel = os.path.join(".", f"plan-{today.isoformat()}-2.md")  # exact next candidate
            open(sentinel, "w").write("keep me")
            p2, fd2 = next_free_path(".", today)
            with os.fdopen(fd2, "w") as f: f.write(text1)
            check("writer skipped the exact colliding candidate path", p2 != sentinel)
            check("sentinel at candidate path untouched", open(sentinel).read() == "keep me")
            check("three distinct files now exist", len({p1, p2, sentinel}) == 3)
            check("plan file is owner-only (0600)",
                  oct(os.stat(p1).st_mode & 0o777) == "0o600")

            # 6. content: draft framing, per-link checked dates, no performed-review claim
            check("plan labeled DRAFT pending own review", "DRAFT - pending my own review" in text1)
            check("commitments marked review pending", "[review pending]" in text1)
            check("stranger test is a manual instruction, not claimed performed",
                  "for me to apply manually" in text1 and "I reviewed" not in text1)
            check("per-link checked-date field present", "(checked:" in text1)
            check("no calendar-entry claim", "calendar entry" not in text1)

            # 7. empty recon (all links skipped) renders honestly
            text_norecon = build_plan(today, [("L7", "x")], "vision", [], commits)
            check("empty recon renders without fabricated dates",
                  "none recorded" in text_norecon and "(checked:" not in text_norecon)

            # 8. public only when explicitly typed
            text_pub = build_plan(today, [("L7", "x")], "vision", [],
                                  [("artifact (public - my explicit choice)", "a")])
            check("public recorded only as explicit choice", "explicit choice" in text_pub)

            # 9. cloud-sync caveat present in runtime output constant
            check("cloud-sync caveat present", "cloud-synced folder may still sync" in SYNC_CAVEAT)
        finally:
            builtins.input = keep
            os.chdir(orig_cwd)

    passed = sum(1 for _, ok in checks if ok)
    for name, ok in checks:
        print(f"[{'PASS' if ok else 'FAIL'}] {name}")
    print(f"self-test: {passed}/{len(checks)} checks passed")
    sys.exit(0 if passed == len(checks) else 1)

if __name__ == "__main__":
    if "--self-test" in sys.argv:
        self_test()
    main()
